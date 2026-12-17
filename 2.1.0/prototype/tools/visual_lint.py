#!/usr/bin/env python3
"""视觉规范检查（对应 docs/visual-spec.md）。

四条规则，只读不改，默认报告提示；`--strict` 时有任何发现即返回 1。

VL-01 令牌使用率   业务 CSS 硬编码颜色占比过高（应走 var(--color-*)）
VL-02 标题阶梯     缺少 >=22px 且 >=600 字重的标题
VL-03 卡片层级     卡片仅有边框时提示核对视觉层级
VL-04 表格交互     表格缺少行 hover 态

用法：
  python3 tools/visual_lint.py <项目根目录>
  python3 tools/visual_lint.py <项目根目录> --strict --json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SKIP_CSS = {"delivery-diagrams.css", "version-history.css", "global.css", "components.css", "workbench.css", "project-theme.css"}
TEMPLATE_MARKER = "visual-spec v1.0：业务组件（对齐 DccLead）"


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def business_css(root: Path) -> str:
    parts = []
    for path in sorted(root.rglob("*.css")):
        if path.name in SKIP_CSS:
            continue
        if any(part in {".git", "node_modules", "tools"} for part in path.relative_to(root).parts[:-1]):
            continue
        text = read(path)
        if path.name == "app.css" and TEMPLATE_MARKER in text:
            text = text.split(TEMPLATE_MARKER, 1)[0]
        parts.append(text)
    return "\n".join(parts)


def finding(rule: str, severity: str, message: str, path: str = "") -> dict:
    item = {"rule": rule, "severity": severity, "message": message}
    if path:
        item["path"] = path
    return item


def check_tokens(css: str) -> list[dict]:
    hexes = re.findall(r"#[0-9a-fA-F]{3,8}\b", css)
    vars_used = re.findall(r"var\(--[a-zA-Z0-9-]+\)", css)
    total = len(hexes) + len(vars_used)
    if total < 20:
        return []
    ratio = len(hexes) / total
    if ratio > 0.7:
        return [finding("VL-01", "warn",
                        f"业务 CSS 硬编码颜色占比 {ratio:.0%}，建议改用 var(--color-*) 令牌",
                        "assets/css")]
    return []


def check_heading(css: str) -> list[dict]:
    if not css.strip():
        return []
    big = re.search(r"(?:font-size|--font-size-h1):\s*(2[2-9]|[3-9]\d)px", css)
    bold = re.search(r"(?:font-weight|--weight-heading):\s*(600|700|800|900|bold)", css)
    if big and bold:
        return []
    return [finding("VL-02", "warn",
                    "缺少大标题层级：至少需要一个 ≥22px 且 ≥600 字重的标题（见 visual-spec 第二节）",
                    "assets/css/app.css")]


def check_card(css: str, root: Path | None = None) -> list[dict]:
    if root is not None and re.search(r"--shadow-card\s*:\s*none\b", read(root / "assets/css/project-theme.css"), re.I):
        return []  # 项目样板明确采用扁平卡片；层级由 S8 实测。
    blocks = re.findall(r"\.(?:card|config-card|result-panel|panel)[^{]*\{([^}]*)\}", css)
    if not blocks:
        return []
    lacking = [b for b in blocks if "box-shadow" not in b and "border" in b]
    if lacking and len(lacking) == len(blocks):
        return [finding("VL-03", "warn",
                        "卡片仅声明边框，请按样板核对视觉层级（见 visual-spec 第三节）",
                        "assets/css/app.css")]
    return []


def check_table_hover(css: str) -> list[dict]:
    if ".data-table" not in css and "<table" not in css:
        return []
    if re.search(r"tr:hover|tbody tr:hover|:hover\s+td", css):
        return []
    return [finding("VL-04", "warn",
                    "表格没有行 hover 态，长表阅读体验差",
                    "assets/css/app.css")]


def all_css(root: Path) -> str:
    parts = []
    for path in sorted(root.rglob("*.css")):
        if any(part in {".git", "node_modules", "tools"} for part in path.relative_to(root).parts[:-1]):
            continue
        parts.append(read(path))
    return "\n".join(parts)


def run(root: Path) -> dict:
    css = business_css(root)
    full = all_css(root)
    findings: list[dict] = []
    findings.extend(check_tokens(css))
    findings.extend(check_heading(full))
    findings.extend(check_card(full, root))
    findings.extend(check_table_hover(full))
    errors = [f for f in findings if f["severity"] == "error"]
    return {"root": str(root), "passed": not errors,
            "findings": findings, "counts": {"error": len(errors), "warn": len(findings) - len(errors)}}


def format_report(report: dict) -> str:
    lines = [f"视觉规范检查: {'PASS' if not report['findings'] else 'WARN'}  {report['root']}"]
    for item in report["findings"]:
        label = "ERROR" if item["severity"] == "error" else "WARN "
        lines.append(f"  - {label} [{item['rule']}] {item['message']}")
    if not report["findings"]:
        lines.append("  未发现问题")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="视觉规范检查（docs/visual-spec.md）")
    parser.add_argument("root", nargs="?", default=".", help="原型项目根目录")
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--strict", action="store_true", help="有 finding 时返回 1")
    args = parser.parse_args(argv)

    root = Path(args.root).expanduser().resolve()
    if not root.is_dir():
        print(f"目标目录不存在：{root}", file=sys.stderr)
        return 2
    report = run(root)
    print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else format_report(report))
    if args.strict:
        return 0 if not report["findings"] else 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
