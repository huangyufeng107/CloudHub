#!/usr/bin/env python3
"""需求体检器：在写原型之前，把"研发迟早会问的问题"提前列出来。

两种模式：
  python3 requirement_lint.py --doc <需求文件.md|html|txt>
  python3 requirement_lint.py --project <原型项目目录>

只读不改；默认 warn，`--strict` 有 error 时返回 1。

检查项（RQ-01 ~ RQ-12）都对应真实返工：
  RQ-01 功能无验收      写了功能但没有可验收的标准
  RQ-02 验收不可测      验收里是"良好/合理/友好"这类主观词
  RQ-03 枚举未定义      出现"字典/枚举/类型"却没列取值
  RQ-04 字段无来源      字段没说来源、默认值或取值范围
  RQ-05 规则冲突        同一对象的互斥描述（默认启用 vs 默认关闭）
  RQ-06 权限缺失        有页面但没有查看/编辑权限说明
  RQ-07 状态机缺口      提到"状态"但没有状态列表或流转
  RQ-08 异常缺失        提到失败/异常但没有兜底说明
  RQ-09 数值无边界      数量/金额/次数没有范围
  RQ-10 时间口径含糊    当日/最近/本月没有起止或时区
  RQ-11 接口缺异常      有接口清单但缺异常处理
  RQ-12 未决未登记      文档里有待定/TBD 却没汇总成未决项
"""

from __future__ import annotations

import argparse
import html as html_lib
import json
import re
import sys
from pathlib import Path

SUBJECTIVE = ("良好", "合理", "友好", "尽快", "适当", "尽量", "较好", "完善", "丰富", "美观")
OBSERVABLE = ("可", "能", "显示", "提示", "拦截", "置灰", "跳转", "生成", "记录",
              "等于", "不少于", "不超过", "≥", "≤", "=", "保存", "禁止", "允许")
PENDING = ("待定", "待确认", "TBD", "TODO", "待补充")
ENUM_WORDS = ("字典", "枚举", "类型", "状态值", "多选", "单选")


def extract_text(path: Path) -> str:
    raw = path.read_text(encoding="utf-8", errors="replace")
    if path.suffix.lower() in {".html", ".htm"}:
        raw = re.sub(r"<(script|style)[\s\S]*?</\1>", "", raw, flags=re.I)
        raw = re.sub(r"<br\s*/?>", "\n", raw, flags=re.I)
        raw = re.sub(r"</(p|div|li|tr|h[1-6]|table|td|th)>", "\n", raw, flags=re.I)
        raw = re.sub(r"<[^>]+>", " ", raw)
        raw = html_lib.unescape(raw)
    return raw


def lines_of(text: str) -> list[str]:
    return [l.strip() for l in text.splitlines() if l.strip()]


def finding(rule: str, severity: str, message: str, evidence: str = "", question: str = "") -> dict:
    item = {"rule": rule, "severity": severity, "message": message}
    if evidence:
        item["evidence"] = evidence[:120]
    if question:
        item["question"] = question
    return item


def check_acceptance(lines: list[str]) -> list[dict]:
    out = []
    ac_lines = [l for l in lines if re.search(r"AC[-\s]?\d|验收标准|验收口径", l)]
    func_lines = [l for l in lines if re.search(r"FUNC[-\s]?\d|功能点|功能清单", l)]
    if func_lines and not ac_lines:
        out.append(finding("RQ-01", "error", "写了功能但没有验收标准",
                           func_lines[0], "每个功能的验收标准是什么？"))
    for line in ac_lines:
        if any(w in line for w in SUBJECTIVE) and not any(w in line for w in OBSERVABLE):
            out.append(finding("RQ-02", "error", "验收标准不可测（主观词，无判定依据）",
                               line, "这条验收怎么判定通过？请改成可观测的结果。"))
    return out


def check_enum(lines: list[str]) -> list[dict]:
    out = []
    reported = False
    for idx, line in enumerate(lines):
        if not re.search(r"字典|枚举", line):
            continue
        if re.search(r"[（(]\s*\d+\s*项|/\s*\S+\s*/|枚举[:：]|取值[:：]|字典[:：]", line):
            continue
        window = " ".join(lines[max(0, idx - 2): idx + 3])
        if len(re.findall(r"[、/]", window)) >= 2:
            continue
        if re.search(r"(多选|单选|状态值|字典|枚举)", line) and not reported:
            reported = True
            out.append(finding("RQ-03", "warn", "提到字典/枚举但没有列出取值",
                               line, "这些字典的完整取值是什么？谁来维护？"))
    return out


def check_field_source(lines: list[str]) -> list[dict]:
    out = []
    for line in lines:
        if not re.search(r"字段|取值|默认", line):
            continue
        if re.search(r"默认\s*[:：]?\s*\S+|来源|取自|由.+带入|字典", line):
            continue
        if re.match(r"^\|.*\|", line) and line.count("|") >= 4:
            out.append(finding("RQ-04", "warn", "字段未说明来源/默认值/取值范围",
                               line, "这个字段的默认值和取值范围是什么？"))
    return out


def check_conflict(lines: list[str]) -> list[dict]:
    """只有同一行里同时出现互斥词才算冲突——分字段描述（A 只读、B 可编辑）是合法的。"""
    out = []
    pairs = [("默认启用", "默认关闭"), ("必填", "选填"), ("允许叠加", "不可叠加")]
    for idx, line in enumerate(lines):
        for left, right in pairs:
            if left in line and right in line:
                out.append(finding("RQ-05", "error", f"同一句里存在互斥描述：{left} / {right}",
                                   line, "这两处是否描述同一对象？以哪个为准？"))
        # 「只读 / 可编辑」：只有同一个字段名紧邻两种描述时才判冲突
        if "只读" in line and "可编辑" in line:
            ro_names = {n.replace("固定", "") for n in
                        re.findall(r"([\u4e00-\u9fa5]{2,8}?)(?:固定)?只读", line)}
            ed_names = set(re.findall(r"([\u4e00-\u9fa5]{2,8})可编辑", line))
            ed_names |= set(re.findall(r"可编辑[^。；]{0,8}?([\u4e00-\u9fa5]{2,8})", line))
            common = ro_names & ed_names
            if common:
                name = sorted(common)[0]
                out.append(finding("RQ-05", "error", f"字段「{name}」被同时描述为只读与可编辑",
                                   line, f"{name} 到底能不能改？"))
    return out


def check_permission(lines: list[str]) -> list[dict]:
    out = []
    page_lines = [l for l in lines if re.search(r"页面|菜单", l)]
    perm_lines = [l for l in lines if re.search(r"权限|可见|可编辑|角色", l)]
    if page_lines and not perm_lines:
        out.append(finding("RQ-06", "warn", "有页面但没有权限/可见性说明",
                           page_lines[0], "这个页面谁能看、谁能改？"))
    return out


def check_state(lines: list[str]) -> list[dict]:
    out = []
    state_lines = [l for l in lines if "状态" in l]
    if not state_lines:
        return out
    has_enum = any(re.search(r"状态[:：].*(待|已|进行|完成|关闭)", l) for l in state_lines)
    has_flow = any(re.search(r"→|->|流转|变为", l) for l in lines)
    if not has_enum and not has_flow:
        out.append(finding("RQ-07", "warn", "提到状态但没有状态列表或流转关系",
                           state_lines[0], "有哪几个状态？谁可以改成谁？"))
    return out


def check_exception(lines: list[str]) -> list[dict]:
    out = []
    for line in lines:
        if not re.search(r"失败|异常|超时|错误", line):
            continue
        if re.search(r"不阻塞|重试|保持原状态|提示|回滚|降级|告警|幂等", line):
            continue
        stripped = re.sub(r"失败处理|异常|错误|超时", "", line).strip(" ：:|｜-—")
        if len(re.sub(r"[\s|：:\-—]", "", stripped)) < 6:
            continue
        if re.match(r"^\s*\|\s*接口\s*\|", line):   # 接口表头
            continue
        out.append(finding("RQ-08", "warn", "提到失败/异常但没有兜底说明",
                           line, "失败时用户看到什么？数据怎么处理？"))
    return out


def check_numeric(lines: list[str]) -> list[dict]:
    """按字段分组判断：只要文档任何一处给了范围/单位，就不重复报。"""
    out = []
    keywords = ("数量", "金额", "次数", "人数", "张数")
    full = "\n".join(lines)
    checked = set()
    for idx, line in enumerate(lines):
        hits = [k for k in keywords if k in line]
        if not hits:
            continue
        has_range = False
        for key in hits:
            pattern = rf"{key}[^\n]{{0,20}}(\d+\s*[~～-]\s*\d+|范围|上限|不超过|最多|至少|正整数)"
            if re.search(pattern, full) or re.search(rf"(范围|正整数|上限)[^\n]{{0,10}}{key}", full):
                has_range = True
                break
        for key in hits:
            if key in checked or has_range:
                checked.add(key)
                continue
            checked.add(key)
            out.append(finding("RQ-09", "warn", f"「{key}」没有范围或单位",
                               line, f"{key}的上下限是多少？超限怎么提示？"))
    return out


def check_time_scope(lines: list[str]) -> list[dict]:
    out = []
    for line in lines:
        if not re.search(r"当日|今日|最近|本月|近\s*\d+\s*天", line):
            continue
        if re.search(r"\d{1,2}:\d{2}|时区|自然日|起止|00:00", line):
            continue
        out.append(finding("RQ-10", "warn", "时间口径含糊（未定义起止或时区）",
                           line, "「当日」按自然日还是 24 小时？以哪个时区为准？"))
    return out


def check_interface(lines: list[str]) -> list[dict]:
    out = []
    table_rows = [l for l in lines if l.startswith("|") and "接口" in l]
    if not table_rows:
        return out
    header = table_rows[0]
    if "异常" not in header and "兜底" not in header:
        out.append(finding("RQ-11", "warn", "接口清单缺少异常/兜底列",
                           header, "每个接口失败时前端怎么表现？"))
    return out


def check_pending(lines: list[str]) -> list[dict]:
    out = []
    hits = [l for l in lines if any(w in l for w in PENDING)]
    if hits and not any(re.search(r"未决|open items|待确认清单|风险", l) for l in lines):
        out.append(finding("RQ-12", "warn", f"文档有 {len(hits)} 处待定但未汇总成未决项",
                           hits[0], "这些待定项由谁在什么时候确认？"))
    return out


CHECKS = (check_acceptance, check_enum, check_field_source, check_conflict, check_permission,
          check_state, check_exception, check_numeric, check_time_scope, check_interface, check_pending)


def run_text(text: str) -> dict:
    lines = lines_of(text)
    findings: list[dict] = []
    seen = set()
    for check in CHECKS:
        for item in check(lines):
            key = (item["rule"], item.get("evidence", ""), item.get("question", ""))
            if key in seen:
                continue
            seen.add(key)
            findings.append(item)
    errors = [f for f in findings if f["severity"] == "error"]
    warnings = [f for f in findings if f["severity"] == "warn"]
    return {"passed": not errors, "errors": errors, "warnings": warnings,
            "counts": {"error": len(errors), "warn": len(warnings)},
            "questions": [f["question"] for f in findings if f.get("question")]}


def run_project(root: Path) -> dict:
    parts = []
    for name in ("feature-list.md", "business-rules.md", "field-map.md", "acceptance-map.md", "project.md"):
        path = root / "memory" / name
        if path.is_file():
            parts.append(path.read_text(encoding="utf-8", errors="replace"))
    text = "\n".join(parts) if parts else (root / "index.html").read_text(encoding="utf-8", errors="replace")
    return run_text(text)


def format_report(report: dict, source: str) -> str:
    head = f"需求体检: {'通过' if report['passed'] else '需补充'}  {source}"
    lines = [head, f"  阻断 {report['counts']['error']} 条 · 提示 {report['counts']['warn']} 条"]
    for item in report["errors"]:
        lines.append(f"  - ERROR [{item['rule']}] {item['message']}")
        if item.get("evidence"):
            lines.append(f"      原文：{item['evidence']}")
        if item.get("question"):
            lines.append(f"      要问：{item['question']}")
    for item in report["warnings"]:
        lines.append(f"  - WARN  [{item['rule']}] {item['message']}")
        if item.get("question"):
            lines.append(f"      要问：{item['question']}")
    if report["questions"]:
        lines.append("")
        lines.append("建议一次问清的问题：")
        for q in dict.fromkeys(report["questions"]):
            lines.append(f"  · {q}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="需求体检：把研发会问的问题提前列出来")
    group = ap.add_mutually_exclusive_group(required=True)
    group.add_argument("--doc", help="需求文件（md/html/txt）")
    group.add_argument("--project", help="原型项目目录")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--strict", action="store_true", help="有 error 时返回 1")
    args = ap.parse_args(argv)

    if args.doc:
        path = Path(args.doc).expanduser().resolve()
        if not path.is_file():
            print(f"文件不存在：{path}", file=sys.stderr)
            return 2
        report = run_text(extract_text(path))
        source = str(path)
    else:
        root = Path(args.project).expanduser().resolve()
        if not root.is_dir():
            print(f"目录不存在：{root}", file=sys.stderr)
            return 2
        report = run_project(root)
        source = str(root)

    print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else format_report(report, source))
    if args.strict:
        return 0 if report["passed"] else 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
