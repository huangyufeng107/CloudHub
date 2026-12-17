#!/usr/bin/env python3
"""Deterministic structure-quality lint for prototype projects.

补 loop_preflight 的缺口：preflight 只查“文件在不在、内容是不是占位”，
不查“结构脏不脏”。本模块检查原型工程的工程卫生：

- 重复 DOM id（同一 HTML 文档内）
- 跨文件重名的全局函数（后加载覆盖前加载）
- 全局符号数量（window 污染程度）
- !important 总密度与单文件密度
- CSS 变量采用率（var(--) vs 硬编码色值）
- 断点离散度（@media 的 max/min-width 取值种类）
- 超大单文件（行数）
- HTML 内联事件处理器数量

只读，不写任何文件。判定策略由 orchestrator/gates.yaml 的 structure_lint 段控制，
默认 mode=warn（只报告、不阻断阶段）。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from bisect import bisect_right
from pathlib import Path

SCHEMA_VERSION = 1

DEFAULT_INCLUDE_SUFFIXES = (".html", ".htm", ".css", ".js")
DEFAULT_EXCLUDED_DIRS = {
    ".git",
    "node_modules",
    "tools",
    "memory",
    "backups",
    "backup",
    "docs",
    "dist",
    "build",
    "vendor",
}
DEFAULT_EXCLUDED_GLOBS = ("*.min.js", "*.min.css", "*-lock.json")
MAX_FILE_BYTES = 8 * 1024 * 1024

DEFAULT_LIMITS = {
    "duplicate_id": 0,
    "duplicate_global_function": 0,
    "important_total_error": 400,
    "important_per_file_warn": 50,
    "css_var_adoption_min": 0.25,
    "distinct_breakpoints_max": 8,
    "file_lines_warn": 3000,
    "global_symbols_warn": 300,
    "inline_handlers_warn": 50,
}

ID_RE = re.compile(r"""\bid\s*=\s*(?:"([^"]*)"|'([^']*)')""")
GLOBAL_FN_RE = re.compile(r"^function\s+([A-Za-z_$][\w$]*)\s*\(", re.MULTILINE)
GLOBAL_WINDOW_RE = re.compile(r"^window\.([A-Za-z_$][\w$]*)\s*=", re.MULTILINE)
# 只把真正的“定义”算作重名来源：`window.x = function () {}` 是定义，
# `window.x = x;` 是对已声明函数的导出别名，不能重复计数（否则每条导出都成假阳性）。
GLOBAL_FN_ASSIGN_RE = re.compile(
    r"^window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\()", re.MULTILINE
)
GLOBAL_VAR_RE = re.compile(r"^(?:var|let|const)\s+([A-Za-z_$][\w$]*)", re.MULTILINE)
IMPORTANT_RE = re.compile(r"!\s*important", re.IGNORECASE)
VAR_USE_RE = re.compile(r"var\(\s*--")
HEX_COLOR_RE = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b")
BREAKPOINT_RE = re.compile(
    r"@media[^{]*?\(\s*(?:max|min)-width\s*:\s*(\d+(?:\.\d+)?)\s*px", re.IGNORECASE
)
CUSTOM_PROPERTY_DECL_RE = re.compile(r"--[A-Za-z0-9_-]+\s*:[^;{}]*;?")
INLINE_HANDLER_RE = re.compile(
    r"\son(?:click|change|input|submit|keydown|keyup|focus|blur|mouseover|mouseout)\s*=",
    re.IGNORECASE,
)


class LineIndex:
    """Map a character offset to a 1-based line number in O(log n)."""

    def __init__(self, text: str) -> None:
        self._starts = [0]
        for match in re.finditer(r"\n", text):
            self._starts.append(match.end())

    def line_of(self, position: int) -> int:
        return bisect_right(self._starts, position)


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig", errors="replace")


def relative_to(path: Path, root: Path) -> str:
    try:
        return path.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


def iter_source_files(
    root: Path,
    include_suffixes: tuple[str, ...] = DEFAULT_INCLUDE_SUFFIXES,
    excluded_dirs: set[str] | None = None,
    excluded_globs: tuple[str, ...] = DEFAULT_EXCLUDED_GLOBS,
) -> list[Path]:
    """列出需要检查的源文件；跳过排除目录、min 产物与超大文件。"""
    excluded = DEFAULT_EXCLUDED_DIRS if excluded_dirs is None else excluded_dirs
    files: list[Path] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in excluded for part in path.relative_to(root).parts[:-1]):
            continue
        if path.suffix.lower() not in include_suffixes:
            continue
        if any(path.match(pattern) for pattern in excluded_globs):
            continue
        try:
            if path.stat().st_size > MAX_FILE_BYTES:
                continue
        except OSError:
            continue
        files.append(path)
    return files


def finding(rule: str, severity: str, message: str, path: str = "", line: int | None = None,
            detail: dict | None = None) -> dict:
    item: dict = {"rule": rule, "severity": severity, "message": message}
    if path:
        item["path"] = path
    if line is not None:
        item["line"] = int(line)
    if detail:
        item["detail"] = detail
    return item


def scan_duplicate_ids(html_files: list[tuple[Path, str, str]], limit: int) -> list[dict]:
    """同一 HTML 文档内重复的 id。不同文档之间不算冲突。"""
    results: list[dict] = []
    for path, relative, text in html_files:
        index = LineIndex(text)
        seen: dict[str, list[int]] = {}
        for match in ID_RE.finditer(text):
            value = match.group(1) if match.group(1) is not None else (match.group(2) or "")
            value = value.strip()
            if not value:
                continue
            seen.setdefault(value, []).append(index.line_of(match.start()))
        for value, lines in seen.items():
            # limit=0 的含义是“不允许任何重复”，判定基数始终是出现次数 > 1。
            if len(lines) <= max(1, limit):
                continue
            results.append(
                finding(
                    "duplicate-id",
                    "error",
                    f"同一文档内 id 出现 {len(lines)} 次：{value}",
                    relative,
                    lines[0],
                    {"id": value, "count": len(lines), "lines": lines[:10]},
                )
            )
    return results


def scan_duplicate_global_functions(js_files: list[tuple[Path, str, str]]) -> list[dict]:
    """跨文件重名的全局函数；后加载会静默覆盖前加载。"""
    sites: dict[str, list[tuple[str, int]]] = {}
    for _path, relative, text in js_files:
        index = LineIndex(text)
        for pattern in (GLOBAL_FN_RE, GLOBAL_FN_ASSIGN_RE):
            for match in pattern.finditer(text):
                sites.setdefault(match.group(1), []).append((relative, index.line_of(match.start())))
    results: list[dict] = []
    for name, occurrences in sorted(sites.items()):
        if len(occurrences) <= 1:
            continue
        files = sorted({item[0] for item in occurrences})
        results.append(
            finding(
                "duplicate-global-function",
                "error",
                f"全局函数重名 {len(occurrences)} 处（{len(files)} 个文件）：{name}",
                occurrences[0][0],
                occurrences[0][1],
                {"name": name, "occurrences": [{"path": p, "line": l} for p, l in occurrences[:10]]},
            )
        )
    return results


def scan_global_symbols(js_files: list[tuple[Path, str, str]]) -> tuple[int, list[dict]]:
    """统计全局作用域符号数量（function 声明 + 顶层 var/let/const + window.x=）。"""
    total = 0
    per_file: list[tuple[str, int]] = []
    for _path, relative, text in js_files:
        # 同一文件内按名字去重：`function x()` 后面再 `window.x = x;` 只算一个全局符号。
        names = set(GLOBAL_FN_RE.findall(text)) | set(GLOBAL_VAR_RE.findall(text)) | set(
            GLOBAL_WINDOW_RE.findall(text)
        )
        count = len(names)
        total += count
        if count:
            per_file.append((relative, count))
    per_file.sort(key=lambda item: item[1], reverse=True)
    return total, [
        finding("global-symbols", "warn", f"全局符号偏多：{relative} 有 {count} 个",
                relative, None, {"count": count})
        for relative, count in per_file[:3]
    ]


def scan_css(css_files: list[tuple[Path, str, str]], limits: dict) -> tuple[dict, list[dict]]:
    """CSS 层的 !important、变量采用率与断点离散度。"""
    results: list[dict] = []
    important_total = 0
    var_uses = 0
    hex_colors = 0
    breakpoints: set[float] = set()
    per_file: list[tuple[str, int, int]] = []

    for _path, relative, text in css_files:
        important = len(IMPORTANT_RE.findall(text))
        variables = len(VAR_USE_RE.findall(text))
        # token 定义（--x: #fff）本身就是设计系统的载体，不计入“硬编码色值”，
        # 否则 token 越多反而显得采用率越低。
        without_token_defs = CUSTOM_PROPERTY_DECL_RE.sub(" ", text)
        hexes = len(HEX_COLOR_RE.findall(without_token_defs))
        important_total += important
        var_uses += variables
        hex_colors += hexes
        per_file.append((relative, important, len(text.splitlines())))
        for match in BREAKPOINT_RE.finditer(text):
            try:
                breakpoints.add(float(match.group(1)))
            except ValueError:
                continue

    error_limit = int(limits.get("important_total_error", DEFAULT_LIMITS["important_total_error"]))
    warn_limit = int(limits.get("important_per_file_warn", DEFAULT_LIMITS["important_per_file_warn"]))
    if important_total >= error_limit:
        results.append(
            finding(
                "important-density",
                "error",
                f"全站 !important 共 {important_total} 处，超过上限 {error_limit}，样式层已靠强制覆盖维持",
                detail={"total": important_total, "limit": error_limit},
            )
        )
    for relative, important, lines in sorted(per_file, key=lambda item: item[1], reverse=True)[:5]:
        if important > warn_limit:
            results.append(
                finding(
                    "important-density",
                    "warn",
                    f"单文件 !important {important} 处（阈值 {warn_limit}），文件 {lines} 行：{relative}",
                    relative,
                    None,
                    {"count": important, "lines": lines},
                )
            )

    adoption = var_uses / (var_uses + hex_colors) if (var_uses + hex_colors) else 1.0
    min_adoption = float(limits.get("css_var_adoption_min", DEFAULT_LIMITS["css_var_adoption_min"]))
    if hex_colors and adoption < min_adoption:
        results.append(
            finding(
                "css-var-adoption",
                "warn",
                f"CSS 变量采用率仅 {adoption * 100:.1f}%（var 使用 {var_uses} 次 / 硬编码色值 {hex_colors} 个），"
                f"低于阈值 {min_adoption * 100:.0f}%：设计 token 未真正落地",
                detail={"var_uses": var_uses, "hex_colors": hex_colors, "ratio": round(adoption, 4)},
            )
        )

    max_breakpoints = int(limits.get("distinct_breakpoints_max", DEFAULT_LIMITS["distinct_breakpoints_max"]))
    if len(breakpoints) > max_breakpoints:
        values = sorted(breakpoints)
        results.append(
            finding(
                "breakpoint-sprawl",
                "warn",
                f"响应式断点取值 {len(breakpoints)} 种（阈值 {max_breakpoints}），没有断点体系",
                detail={"count": len(breakpoints), "values": values[:20]},
            )
        )

    metrics = {
        "important_total": important_total,
        "var_uses": var_uses,
        "hex_colors": hex_colors,
        "var_adoption": round(adoption, 4),
        "breakpoints_distinct": len(breakpoints),
    }
    return metrics, results


def scan_oversized(files: list[tuple[Path, str, str]], limits: dict) -> list[dict]:
    warn_lines = int(limits.get("file_lines_warn", DEFAULT_LIMITS["file_lines_warn"]))
    results: list[dict] = []
    sized = [(relative, len(text.splitlines())) for _p, relative, text in files]
    for relative, lines in sorted(sized, key=lambda item: item[1], reverse=True)[:5]:
        if lines > warn_lines:
            results.append(
                finding("oversized-file", "warn", f"单文件 {lines} 行（阈值 {warn_lines}）：{relative}",
                        relative, None, {"lines": lines})
            )
    return results


def scan_inline_handlers(html_files: list[tuple[Path, str, str]], limits: dict) -> tuple[int, list[dict]]:
    warn_count = int(limits.get("inline_handlers_warn", DEFAULT_LIMITS["inline_handlers_warn"]))
    total = sum(len(INLINE_HANDLER_RE.findall(text)) for _p, _r, text in html_files)
    if total <= warn_count:
        return total, []
    offenders = sorted(
        ((relative, len(INLINE_HANDLER_RE.findall(text))) for _p, relative, text in html_files),
        key=lambda item: item[1],
        reverse=True,
    )[:3]
    return total, [
        finding(
            "inline-handlers",
            "warn",
            f"HTML 内联事件处理器共 {total} 处（阈值 {warn_count}），与声明式绑定长期并存",
            detail={
                "total": total,
                "limit": warn_count,
                "top_files": [{"path": p, "count": c} for p, c in offenders if c],
            },
        )
    ]


def run(
    root: Path,
    limits: dict | None = None,
    max_findings_per_rule: int = 10,
    include_suffixes: tuple[str, ...] = DEFAULT_INCLUDE_SUFFIXES,
    excluded_dirs: set[str] | None = None,
) -> dict:
    """执行全部结构检查，返回可序列化报告。"""
    root = Path(root)
    merged = dict(DEFAULT_LIMITS)
    if limits:
        merged.update({key: value for key, value in limits.items() if value is not None})

    files = iter_source_files(root, include_suffixes, excluded_dirs)
    loaded: list[tuple[Path, str, str]] = []
    for path in files:
        try:
            loaded.append((path, relative_to(path, root), read_text(path)))
        except OSError:
            continue

    html_files = [item for item in loaded if item[0].suffix.lower() in {".html", ".htm"}]
    css_files = [item for item in loaded if item[0].suffix.lower() == ".css"]
    js_files = [item for item in loaded if item[0].suffix.lower() == ".js"]

    findings: list[dict] = []
    findings.extend(scan_duplicate_ids(html_files, int(merged["duplicate_id"])))
    findings.extend(scan_duplicate_global_functions(js_files))

    global_symbols, symbol_findings = scan_global_symbols(js_files)
    if global_symbols > int(merged["global_symbols_warn"]):
        findings.append(
            finding(
                "global-symbols",
                "warn",
                f"全局符号共 {global_symbols} 个（阈值 {merged['global_symbols_warn']}），全局命名空间已被污染",
                detail={"total": global_symbols, "top_files": [
                    {"path": item["path"], "count": (item.get("detail") or {}).get("count")}
                    for item in symbol_findings
                ]},
            )
        )

    css_metrics, css_findings = scan_css(css_files, merged)
    findings.extend(css_findings)
    findings.extend(scan_oversized(loaded, merged))
    inline_total, inline_findings = scan_inline_handlers(html_files, merged)
    findings.extend(inline_findings)

    counts: dict[str, int] = {}
    for rule_findings in _group_by_rule(findings).values():
        counts[rule_findings[0]["rule"]] = len(rule_findings)
    # 每条规则最多输出 N 条，避免刷屏；被截断的数量记在 truncated 里。
    truncated: dict[str, int] = {}
    limited: list[dict] = []
    grouped = _group_by_rule(findings)
    for rule_name, rule_findings in grouped.items():
        ordered = sorted(rule_findings, key=lambda item: item.get("severity") != "error")
        limited.extend(ordered[:max_findings_per_rule])
        if len(ordered) > max_findings_per_rule:
            truncated[rule_name] = len(ordered) - max_findings_per_rule

    errors = [item for item in limited if item["severity"] == "error"]
    warnings = [item for item in limited if item["severity"] == "warn"]
    return {
        "schemaVersion": SCHEMA_VERSION,
        "root": str(root),
        "metrics": {
            "files_scanned": len(loaded),
            "html_files": len(html_files),
            "css_files": len(css_files),
            "js_files": len(js_files),
            "total_lines": sum(len(text.splitlines()) for _p, _r, text in loaded),
            "global_symbols": global_symbols,
            "inline_handlers": inline_total,
            **css_metrics,
        },
        "counts": counts,
        "truncated": truncated,
        "passed": not errors,
        "errors": errors,
        "warnings": warnings,
    }


def _group_by_rule(findings: list[dict]) -> dict[str, list[dict]]:
    grouped: dict[str, list[dict]] = {}
    for item in findings:
        grouped.setdefault(item["rule"], []).append(item)
    return grouped


def format_report(report: dict) -> str:
    metrics = report["metrics"]
    lines = [
        f"结构检查: {'PASS' if report['passed'] else 'FAIL'}  {report['root']}",
        f"  文件 {metrics['files_scanned']}（html {metrics['html_files']} / css {metrics['css_files']} / js {metrics['js_files']}），"
        f"共 {metrics['total_lines']} 行",
        f"  全局符号 {metrics['global_symbols']} · 内联事件 {metrics['inline_handlers']} · "
        f"!important {metrics['important_total']} · CSS 变量采用率 {metrics['var_adoption'] * 100:.1f}% · "
        f"断点 {metrics['breakpoints_distinct']} 种",
    ]
    for item in report["errors"]:
        lines.append(f"  - ERROR [{item['rule']}] {item['message']}")
    for item in report["warnings"]:
        lines.append(f"  - WARN  [{item['rule']}] {item['message']}")
    if report["truncated"]:
        lines.append("  - 另有未展开项：" + ", ".join(f"{k} 类 {v} 条" for k, v in report["truncated"].items()))
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="原型工程结构质量检查（只读）")
    parser.add_argument("root", nargs="?", default=".", help="原型项目根目录")
    parser.add_argument("--json", action="store_true", help="输出 JSON 报告")
    parser.add_argument("--mode", choices=["warn", "block"], default="block",
                        help="warn 只报告；block 有 error 时返回 1（默认 block，供 CI 使用）")
    parser.add_argument("--max-findings", type=int, default=10, help="每条规则最多输出条数")
    parser.add_argument("--limit", action="append", default=[],
                        metavar="KEY=VALUE", help="覆盖默认阈值，例如 important_total_error=800")
    args = parser.parse_args(argv)

    limits = dict(DEFAULT_LIMITS)
    for raw in args.limit:
        if "=" not in raw:
            parser.error(f"--limit 需要 KEY=VALUE 形式：{raw}")
        key, value = raw.split("=", 1)
        key = key.strip()
        if key not in DEFAULT_LIMITS:
            parser.error(f"未知阈值：{key}")
        limits[key] = float(value) if key.endswith("_min") else int(float(value))

    root = Path(args.root).expanduser()
    if not root.is_dir():
        print(f"目标目录不存在：{root}", file=sys.stderr)
        return 2

    report = run(root, limits=limits, max_findings_per_rule=args.max_findings)
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(format_report(report))
    if args.mode == "warn":
        return 0
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
