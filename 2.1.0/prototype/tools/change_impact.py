#!/usr/bin/env python3
"""变更影响分析：一句变更，回答"改哪些、要不要回流、加多少工"。

三种用法：

  # 1) 打基线（改之前跑一次，存成 JSON）
  python3 change_impact.py --project ./原型 --snapshot baseline.json

  # 2) 对比基线，列出增删改
  python3 change_impact.py --project ./原型 --diff-from baseline.json

  # 3) 只有一句话变更，用关键词命中
  python3 change_impact.py --project ./原型 --change "退款增加原路退回，需要店长二次审批"

退出码：0 正常；--strict 时"需要回流"返回 1。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
try:
    from effort_estimate import classify
except Exception:                                     # pragma: no cover
    def classify(name: str):                          # type: ignore
        return "其他", 0.8

KEYWORD_STOP = {"增加", "新增", "修改", "调整", "支持", "需要", "可以", "以及", "并且", "同时", "如果", "那么"}


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def table_rows(text: str, prefix: str, min_cells: int = 2) -> list[list[str]]:
    out = []
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < min_cells or not any(c.startswith(prefix) for c in cells):
            continue
        out.append(cells)
    return out


def snapshot(root: Path) -> dict:
    features = {}
    for row in table_rows(read(root / "memory" / "feature-list.md"), "FUNC-", 6):
        features[row[0]] = {"name": row[5] if len(row) > 5 else "", "module": row[2] if len(row) > 2 else ""}
    rules = {}
    for line in read(root / "memory" / "business-rules.md").splitlines():
        m = re.match(r"-\s*\*\*(BR-\d+)[^*]*\*\*\s*[:：]?\s*(.+)", line.strip())
        if m:
            rules[m.group(1)] = m.group(2).strip()
    acceptance = {}
    for row in table_rows(read(root / "memory" / "acceptance-map.md"), "R-", 6):
        acceptance[row[0]] = {"requirement": row[1] if len(row) > 1 else "",
                              "source": row[6] if len(row) > 6 else ""}
    steps = {}
    current = None
    for line in read(root / "memory" / "execution-steps.md").splitlines():
        m = re.match(r"##\s*Step\s*0*(\d+)", line)
        if m:
            current = f"step-{int(m.group(1)):02d}"
            steps[current] = []
        elif current and re.search(r"FUNC-\d+", line):
            steps[current].extend(re.findall(r"FUNC-\d+", line))
    surfaces = []
    config = read(root / "config" / "surfaces.js")
    for label, menu in re.findall(r"label:\s*'([^']+)'[\s\S]*?menu:\s*\[([\s\S]*?)\]", config):
        for item in re.findall(r"label:\s*'([^']+)'", menu):
            surfaces.append(f"{label}/{item}")
    return {"features": features, "rules": rules, "acceptance": acceptance,
            "steps": {k: sorted(set(v)) for k, v in steps.items()}, "pages": sorted(surfaces)}


def diff(before: dict, after: dict) -> dict:
    def delta(a: dict, b: dict):
        added = sorted(set(b) - set(a))
        removed = sorted(set(a) - set(b))
        changed = sorted(k for k in set(a) & set(b) if a[k] != b[k])
        return {"added": added, "removed": removed, "changed": changed}

    return {"features": delta(before["features"], after["features"]),
            "rules": delta(before["rules"], after["rules"]),
            "acceptance": delta(before["acceptance"], after["acceptance"]),
            "pages": delta({p: p for p in before["pages"]}, {p: p for p in after["pages"]})}


def keywords_of(text: str) -> list[str]:
    """中文没有空格，用 2~4 字滑窗补充召回，保证「退款二次审批」能命中「退款」。"""
    runs = re.findall(r"[\u4e00-\u9fa5]{2,}", text)
    out: list[str] = []
    for run in runs:
        for size in (2, 3, 4):
            for i in range(len(run) - size + 1):
                token = run[i:i + size]
                if token in KEYWORD_STOP or token in out:
                    continue
                out.append(token)
    return out


def keyword_hits(facts: dict, change: str) -> dict:
    kws = keywords_of(change)
    hit_features = [fid for fid, info in facts["features"].items()
                    if any(k in info["name"] for k in kws)]
    hit_rules = [rid for rid, text in facts["rules"].items()
                 if any(k in text for k in kws)]
    hit_pages = [p for p in facts["pages"] if any(k in p for k in kws)]
    hit_acceptance = [aid for aid, info in facts["acceptance"].items()
                      if any(k in info["requirement"] for k in kws)]
    return {"keywords": kws, "features": hit_features, "rules": hit_rules,
            "pages": hit_pages, "acceptance": hit_acceptance}


STAGE_ORDER = ("S3", "S6", "S7", "S8", "S9")


def impact_stage(hits: dict, d: dict | None) -> tuple[str, list[str]]:
    """判断要回流到哪个阶段：取最早受影响的阶段（回去晚了会漏改上游）。"""
    needed: list[str] = []
    reasons: list[str] = []
    if d and d["rules"]["added"]:
        needed.append("S3")
        reasons.append("新增业务规则 → 需回到记忆物化（S3）复核")
    if d and (d["features"]["added"] or d["features"]["removed"]):
        needed.append("S6")
        reasons.append("功能清单有增删 → 需重做拆分（S6）")
    if d and d["acceptance"]["added"]:
        needed.append("S6")
        reasons.append("验收项变化 → 需更新验收映射与步骤（S6）")
    if hits.get("features") or hits.get("rules"):
        needed.append("S7")
        reasons.append("按关键词命中功能/规则 → 相关页面需改（S7）并重跑验证")
    if not needed:
        reasons.append("仅文案或文档调整 → 更新说明与版本记录即可（S9）")
        return "S9", reasons
    stage = min(needed, key=STAGE_ORDER.index)
    return stage, reasons


def extra_days(hits: dict, facts: dict, d: dict | None = None) -> tuple[float, list[dict]]:
    items = []
    total = 0.0
    feature_ids = list(dict.fromkeys(list(hits.get("features", [])) +
                                     list((d or {}).get("features", {}).get("added", []))))
    rule_ids = list(dict.fromkeys(list(hits.get("rules", [])) +
                                  list((d or {}).get("rules", {}).get("added", []))))
    for fid in feature_ids:
        name = facts["features"].get(fid, {}).get("name", "")
        label, cost = classify(name)
        items.append({"item": f"{fid} {name}", "type": label, "days": cost})
        total += cost
    for rid in rule_ids:
        items.append({"item": f"{rid} {facts['rules'].get(rid, '')[:20]}", "type": "规则调整", "days": 0.3})
        total += 0.3
    total = total * 1.25 * 1.1 if total else 0.0
    return round(total, 1), items


def compact_keywords(words: list[str], limit: int = 8) -> list[str]:
    """去掉被更长词包含的碎片，只留最多 limit 个，避免输出一长串无效切片。"""
    kept: list[str] = []
    for word in sorted(words, key=len, reverse=True):
        if any(word in k for k in kept):
            continue
        kept.append(word)
        if len(kept) >= limit:
            break
    return kept


def format_report(root: Path, hits: dict, d: dict | None, stage: str, reasons: list[str],
                  days: float, items: list[dict]) -> str:
    lines = [f"变更影响分析：{root.name}"]
    if hits.get("keywords"):
        lines.append("  命中关键词：" + "、".join(compact_keywords(hits["keywords"])))
    if d:
        for key, label in (("features", "功能"), ("rules", "规则"), ("acceptance", "验收"), ("pages", "页面")):
            part = d[key]
            if any(part.values()):
                lines.append(f"  {label}：新增 {len(part['added'])}、删除 {len(part['removed'])}、修改 {len(part['changed'])}")
                for chunk in (part["added"], part["removed"], part["changed"]):
                    if chunk:
                        lines.append("    " + "、".join(chunk[:8]))
    if hits.get("features"):
        lines.append("  关键词命中功能：" + "、".join(hits["features"][:10]))
    if hits.get("rules"):
        lines.append("  关键词命中规则：" + "、".join(hits["rules"][:10]))
    lines.append("")
    lines.append(f"  建议回流阶段：{stage}")
    for reason in reasons:
        lines.append(f"    · {reason}")
    if days:
        lines.append("")
        lines.append(f"  工时增量：约 {days} 人天（含测试与风险）")
        for item in items:
            lines.append(f"    · {item['item']}（{item['type']}）{item['days']} 天")
    else:
        lines.append("")
        lines.append("  工时增量：≈0（仅文档/文案层面）")
    lines.append("")
    lines.append("  下一步：按建议阶段执行，例如 python3 tools/loop_run.py reopen . --stage "
                 + stage + " --reason \"" + (reasons[0] if reasons else "变更") + "\"")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="变更影响分析")
    ap.add_argument("--project", required=True)
    ap.add_argument("--snapshot", help="写入基线 JSON")
    ap.add_argument("--diff-from", help="与基线 JSON 对比")
    ap.add_argument("--change", help="一句话变更描述（关键词命中）")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--strict", action="store_true", help="需要回流时返回 1")
    args = ap.parse_args(argv)

    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}", file=sys.stderr)
        return 2

    facts = snapshot(root)
    if args.snapshot:
        Path(args.snapshot).write_text(json.dumps(facts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"基线已写入：{args.snapshot}（功能 {len(facts['features'])} / 规则 {len(facts['rules'])} / 页面 {len(facts['pages'])}）")
        return 0

    d = None
    if args.diff_from:
        before = json.loads(Path(args.diff_from).read_text(encoding="utf-8"))
        d = diff(before, facts)

    hits = keyword_hits(facts, args.change or "")
    stage, reasons = impact_stage(hits, d)
    days, items = extra_days(hits, facts, d)

    result = {"project": root.name, "keywords": hits["keywords"], "diff": d, "hits": hits,
              "stage": stage, "reasons": reasons, "extraDays": days, "items": items}
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(format_report(root, hits, d, stage, reasons, days, items))
    if args.strict and stage != "S9":
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
