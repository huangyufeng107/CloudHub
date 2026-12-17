#!/usr/bin/env python3
"""评审包生成器：把 memory 里已有的东西拼成一份可直接评审的材料。

用法：
  python3 review_pack.py --project ./原型

产出：
  docs/review/review-pack.html   可打印、可投屏的评审页
  docs/review/review-pack.md     可直接贴进飞书/邮件的正文

不做判断，只做汇总：事实全部来自 memory 与版本投影，避免"评审材料和实际不一致"。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path

OUT = Path("docs") / "review"


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def rows(text: str, prefix: str, min_cells: int = 2) -> list[list[str]]:
    out = []
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < min_cells or not any(c.startswith(prefix) for c in cells):
            continue
        out.append(cells)
    return out


def bullets(text: str) -> list[str]:
    return [l.strip()[2:].strip() for l in text.splitlines() if l.strip().startswith("- ")]


def pages_from_config(text: str) -> list[tuple[str, list[str]]]:
    surfaces = []
    for block in re.findall(r"label:\s*'([^']+)'[\s\S]*?menu:\s*\[([\s\S]*?)\]\s*\}", text):
        label, menu = block
        items = re.findall(r"label:\s*'([^']+)'", menu)
        surfaces.append((label, items))
    return surfaces


def project_name(root: Path) -> str:
    first = read(root / "memory" / "project.md").splitlines()
    for line in first[:3]:
        m = re.search(r"当前迭代\s*(.+?)\s*[）)]\s*$", line)
        if m:
            return m.group(1)
    return root.name


def collect(root: Path) -> dict:
    feats = rows(read(root / "memory" / "feature-list.md"), "FUNC-", 6)
    acs = rows(read(root / "memory" / "acceptance-map.md"), "R-", 6)
    rules = bullets(read(root / "memory" / "business-rules.md"))
    opens = bullets(read(root / "memory" / "open-items.md"))
    changes = bullets(read(root / "memory" / "change-log.md"))
    surfaces = pages_from_config(read(root / "config" / "surfaces.js"))
    index = json.loads(read(root / "版本清单.json") or "{}")
    version = (index.get("versions") or [{}])[0]
    return {
        "name": project_name(root),
        "goal": "\n".join(l for l in read(root / "memory" / "project.md").splitlines()
                          if l.strip() and not l.startswith("#") and "当前迭代" not in l)[:400],
        "features": feats, "acceptance": acs, "rules": rules,
        "open_items": opens, "changes": changes, "surfaces": surfaces,
        "version": version.get("label", "—"),
        "change_count": len(version.get("changes", []) or []),
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
    }


def render_md(data: dict) -> str:
    lines = [f"# {data['name']} · 评审包", "",
             f"- 版本：{data['version']}（变更 {data['change_count']} 条）",
             f"- 生成时间：{data['generated_at']}",
             f"- 规模：{len(data['features'])} 个功能点 · {len(data['acceptance'])} 条验收 · {len(data['rules'])} 条规则",
             "", "## 一、目标与范围", "", data["goal"] or "（见项目记忆）", "",
             "## 二、页面结构", ""]
    for label, items in data["surfaces"]:
        lines.append(f"- **{label}**：" + "、".join(items))
    lines += ["", "## 三、功能清单", "", "| 编号 | 功能 | 说明 |", "| --- | --- | --- |"]
    for row in data["features"]:
        lines.append(f"| {row[0]} | {row[5]} | {row[6] if len(row) > 6 else ''} |")
    lines += ["", "## 四、业务规则", ""] + [f"- {r}" for r in data["rules"]]
    lines += ["", "## 五、验收标准", ""] + [f"- {r[1] if len(r) > 1 else r}" for r in data["acceptance"][:30]]
    lines += ["", "## 六、风险与未决", ""] + ([f"- {o}" for o in data["open_items"]] or ["- 无"])
    lines += ["", "## 七、本轮变更", ""] + ([f"- {c}" for c in data["changes"][:10]] or ["- 无"])
    lines += ["", "## 八、附件", "- 原型入口：`index.html`（双端切换在顶部）",
              "- 说明文档：`docs/interaction.html`", "- 交付物料：`docs/handoff/`", ""]
    return "\n".join(lines)


def render_html(data: dict) -> str:
    feat_rows = "".join(f"<tr><td>{r[0]}</td><td>{r[5]}</td><td>{r[6] if len(r) > 6 else ''}</td></tr>" for r in data["features"])
    rule_items = "".join(f"<li>{r}</li>" for r in data["rules"]) or "<li>无</li>"
    ac_items = "".join(f"<li>{r[1] if len(r) > 1 else r}</li>" for r in data["acceptance"][:30])
    open_items = "".join(f"<li>{o}</li>" for o in data["open_items"]) or "<li>无</li>"
    change_items = "".join(f"<li>{c}</li>" for c in data["changes"][:10]) or "<li>无</li>"
    surface_items = "".join(f"<li><b>{label}</b>：{'、'.join(items)}</li>" for label, items in data["surfaces"])
    return f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><title>{data['name']} · 评审包</title>
<style>
body{{font-family:-apple-system,"PingFang SC",sans-serif;background:#eef3f8;color:#1f2937;margin:0;padding:32px}}
.wrap{{max-width:1080px;margin:0 auto}}
h1{{font-size:26px;font-weight:800;margin:0 0 6px}}
.meta{{color:#64748b;font-size:13px;margin-bottom:20px}}
section{{background:#fff;border:1px solid #e4eaf3;border-radius:12px;box-shadow:0 12px 28px rgba(15,23,42,.06);padding:18px 22px;margin-bottom:16px}}
h2{{font-size:17px;font-weight:700;margin:0 0 12px;color:#111827}}
table{{width:100%;border-collapse:collapse;font-size:13px}}
th,td{{border:1px solid #e2e8f0;padding:8px 10px;text-align:left}}
th{{background:#f8fafc;font-weight:600}}
ul{{margin:0;padding-left:18px;font-size:13px;line-height:1.9}}
.tag{{display:inline-block;padding:2px 10px;border-radius:99px;background:#eff6ff;color:#2563eb;font-size:12px;font-weight:600}}
</style></head><body><div class="wrap">
<h1>{data['name']} · 评审包</h1>
<div class="meta"><span class="tag">{data['version']}</span> · 变更 {data['change_count']} 条 · 生成于 {data['generated_at']} ·
{len(data['features'])} 功能点 / {len(data['acceptance'])} 验收 / {len(data['rules'])} 规则</div>
<section><h2>一、目标与范围</h2><p>{data['goal'] or '见项目记忆'}</p></section>
<section><h2>二、页面结构</h2><ul>{surface_items}</ul></section>
<section><h2>三、功能清单</h2><table><tr><th>编号</th><th>功能</th><th>说明</th></tr>{feat_rows}</table></section>
<section><h2>四、业务规则</h2><ul>{rule_items}</ul></section>
<section><h2>五、验收标准</h2><ul>{ac_items}</ul></section>
<section><h2>六、风险与未决</h2><ul>{open_items}</ul></section>
<section><h2>七、本轮变更</h2><ul>{change_items}</ul></section>
<section><h2>八、附件</h2><ul><li>原型入口：index.html</li><li>说明文档：docs/interaction.html</li><li>交付物料：docs/handoff/</li></ul></section>
</div></body></html>
"""


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="生成评审包")
    ap.add_argument("--project", required=True)
    args = ap.parse_args(argv)
    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}", file=sys.stderr)
        return 2
    data = collect(root)
    out = root / OUT
    out.mkdir(parents=True, exist_ok=True)
    (out / "review-pack.md").write_text(render_md(data), encoding="utf-8")
    (out / "review-pack.html").write_text(render_html(data), encoding="utf-8")
    print(f"评审包已生成：{out}（{len(data['features'])} 功能点 / {len(data['acceptance'])} 验收 / {len(data['open_items'])} 未决）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
