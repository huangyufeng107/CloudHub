#!/usr/bin/env python3
"""工时估算器：把功能清单换算成人天区间，公式透明、可调系数。

用法：
  python3 effort_estimate.py --project ./原型
  python3 effort_estimate.py --project ./原型 --json
  python3 effort_estimate.py --project ./原型 --coefficient 1.2   # 团队效率系数

模型（全部可解释，不做黑盒）：

  功能成本 = Σ 单功能基准（按功能类型判定）
      查询/列表/查看        0.5 人天
      新增/编辑/保存        1.0
      审批/流转/退款/结算   1.5
      导入/导出/报表        1.2
      非 UI（回调/校验）    0.5
  页面成本 = 页面数 × 0.5
  字段成本 = 字段数 × 0.03
  规则成本 = 规则数 × 0.2
  联调成本 = 接口数 × 0.5
  测试成本 = 开发小计 × 0.25
  风险系数 = 1.0 + min(未决项数 × 0.05, 0.3)

  区间 = 中值 × [0.8, 1.3] × 团队系数
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

TYPE_RULES = (
    (("脱敏", "校验", "权限", "数据范围", "一致性", "幂等", "快照", "日志"), 0.5, "非 UI 能力"),
    (("查询", "列表", "查看", "检索", "详情", "下钻", "筛选", "搜索"), 0.5, "查询类"),
    (("新增", "编辑", "保存", "配置", "设置"), 1.0, "编辑类"),
    (("审批", "流转", "退款", "结算", "对账", "派单"), 1.5, "流程类"),
    (("导入", "导出", "报表", "统计", "看板"), 1.2, "数据类"),
    (("回调", "校验", "幂等", "快照", "日志"), 0.5, "非 UI 能力"),
)
PAGE_COST = 0.5
FIELD_COST = 0.03
RULE_COST = 0.2
API_COST = 0.5
TEST_RATIO = 0.25


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def table_rows(text: str, prefix: str) -> list[list[str]]:
    rows = []
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not cells or not any(c.startswith(prefix) for c in cells):
            continue
        rows.append(cells)
    return rows


def classify(name: str) -> tuple[str, float]:
    for keywords, cost, label in TYPE_RULES:
        if any(k in name for k in keywords):
            return label, cost
    return "其他", 0.8


def estimate(root: Path, coefficient: float = 1.0) -> dict:
    features = table_rows(read(root / "memory" / "feature-list.md"), "FUNC-")
    rules = [l for l in read(root / "memory" / "business-rules.md").splitlines() if l.strip().startswith("- **BR-")]
    fields = table_rows(read(root / "memory" / "field-map.md"), "FLD-")
    steps = read(root / "memory" / "execution-steps.md")
    pages = len(set(re.findall(r"##\s*Step\s*0*(\d+)", steps))) or 1
    open_items = [l for l in read(root / "memory" / "open-items.md").splitlines() if l.strip().startswith("- ")]
    interfaces = len(re.findall(r"data-related-system=", read(root / "related-systems" / "index.html"))) or 0

    items, func_total = [], 0.0
    for row in features:
        name = row[5] if len(row) > 5 else ""
        label, cost = classify(name)
        func_total += cost
        items.append({"id": row[0], "name": name, "type": label, "days": cost})

    page_total = pages * PAGE_COST
    field_total = len(fields) * FIELD_COST
    rule_total = len(rules) * RULE_COST
    api_total = interfaces * API_COST
    dev_subtotal = func_total + page_total + field_total + rule_total + api_total
    test_total = dev_subtotal * TEST_RATIO
    risk = 1.0 + min(len(open_items) * 0.05, 0.3)
    base = (dev_subtotal + test_total) * risk * coefficient

    return {
        "project": root.name,
        "counts": {"features": len(features), "pages": pages, "fields": len(fields),
                   "rules": len(rules), "interfaces": interfaces, "openItems": len(open_items)},
        "breakdown": {
            "功能": round(func_total, 1), "页面": round(page_total, 1), "字段": round(field_total, 1),
            "规则": round(rule_total, 1), "联调": round(api_total, 1),
            "测试": round(test_total, 1), "风险系数": round(risk, 2), "团队系数": coefficient,
        },
        "days": {"low": round(base * 0.8, 1), "mid": round(base, 1), "high": round(base * 1.3, 1)},
        "items": items,
        "formula": "开发小计 = 功能 + 页面 + 字段 + 规则 + 联调；含测试 = ×1.25；风险 ×(1+未决×0.05)；区间 ×[0.8,1.3]",
    }


def format_report(result: dict) -> str:
    c, b, d = result["counts"], result["breakdown"], result["days"]
    lines = [f"工时估算：{result['project']}",
             f"  功能 {c['features']} · 页面 {c['pages']} · 字段 {c['fields']} · 规则 {c['rules']} · 接口 {c['interfaces']} · 未决 {c['openItems']}",
             f"  功能 {b['功能']} + 页面 {b['页面']} + 字段 {b['字段']} + 规则 {b['规则']} + 联调 {b['联调']} = 开发小计",
             f"  含测试（×1.25）× 风险 {b['风险系数']} × 团队系数 {b['团队系数']}",
             f"  估算区间：{d['low']} ~ {d['high']} 人天（中值 {d['mid']}）",
             "",
             "  分模块："]
    by_type: dict[str, float] = {}
    for item in result["items"]:
        by_type[item["type"]] = by_type.get(item["type"], 0) + item["days"]
    for label, days in sorted(by_type.items(), key=lambda x: -x[1]):
        lines.append(f"    {label}: {round(days, 1)} 人天")
    lines.append("")
    lines.append(f"  公式：{result['formula']}")
    lines.append("  说明：系数来自历史项目校准，可用 --coefficient 调整；估算用于排期与报价区间，不是承诺。")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="工时估算（透明公式）")
    ap.add_argument("--project", required=True, help="原型项目目录")
    ap.add_argument("--coefficient", type=float, default=1.0, help="团队效率系数，默认 1.0")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}", file=sys.stderr)
        return 2
    result = estimate(root, args.coefficient)
    print(json.dumps(result, ensure_ascii=False, indent=2) if args.json else format_report(result))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
