#!/usr/bin/env python3
"""生成前端交付物料（D）。

产出 `docs/handoff/`：
  annotations.html   标注页：色板 / 字级 / 间距 / 圆角 / 阴影 / 组件类清单
  api-contract.md    接口契约模板：从字段表与关联系统页推导
  cutlist.md         切图与图标清单
  components.md      组件 Props 与状态清单

只读项目文件，写 docs/handoff/，不改业务代码。
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

OUT = Path("docs") / "handoff"


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def tokens(css: str) -> dict[str, list[tuple[str, str]]]:
    groups: dict[str, list[tuple[str, str]]] = {}
    for name, value in re.findall(r"(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);", css):
        if name.startswith("--color"):
            key = "颜色"
        elif name.startswith("--font"):
            key = "字体"
        elif name.startswith("--spacing"):
            key = "间距"
        elif name.startswith("--radius"):
            key = "圆角"
        elif name.startswith("--shadow"):
            key = "阴影"
        else:
            key = "其他"
        groups.setdefault(key, []).append((name, value.strip()))
    return groups


def component_classes(css: str) -> list[str]:
    names = set(re.findall(r"\.(c-[a-zA-Z0-9_-]+)", css))
    return sorted(names)


def field_rows(root: Path) -> list[list[str]]:
    rows = []
    for line in read(root / "memory" / "field-map.md").splitlines():
        if line.strip().startswith("|") and not set(line.replace("|", "").strip()) <= {"-", " "}:
            rows.append([c.strip() for c in line.strip().strip("|").split("|")])
    return rows[2:] if len(rows) > 2 else []


def render_annotations(groups: dict, classes: list[str], project: str) -> str:
    blocks = []
    for group, items in groups.items():
        rows = "".join(f"<tr><td><code>{n}</code></td><td>{v}</td></tr>" for n, v in items)
        blocks.append(f"<section><h2>{group}</h2><table><tr><th>令牌</th><th>值</th></tr>{rows}</table></section>")
    chips = "".join(f'<span class="chip">{c}</span>' for c in classes)
    return f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><title>{project} · 前端标注</title>
<style>
body{{font-family:-apple-system,"PingFang SC",sans-serif;background:#eef3f8;color:#1f2937;margin:0;padding:28px 32px 60px}}
h1{{font-size:22px;font-weight:800;margin:0 0 6px}}
p.sub{{color:#64748b;font-size:13px;margin:0 0 18px}}
section{{background:#fff;border:1px solid #e4eaf3;border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,.06);padding:16px 20px;margin-bottom:14px}}
h2{{font-size:15px;margin:0 0 10px}}
table{{width:100%;border-collapse:collapse;font-size:12px}}
th,td{{border:1px solid #e2e8f0;padding:6px 8px;text-align:left}}
th{{background:#f8fafc;font-weight:600}}
code{{background:#f1f5f9;padding:1px 6px;border-radius:4px}}
.chip{{display:inline-block;margin:3px 4px;padding:3px 10px;border-radius:99px;background:#eff6ff;color:#2563eb;font-size:12px}}
</style></head><body>
<h1>{project} · 前端标注</h1>
<p class="sub">由 handoff_doc.py 从项目令牌生成 · 色值/字号/间距以令牌为准，不要硬编码</p>
{''.join(blocks)}
<section><h2>组件类清单（共 {len(classes)} 个）</h2><div>{chips}</div></section>
</body></html>
"""


def render_api(root: Path, project: str) -> str:
    rows = field_rows(root)
    lines = [f"# {project} · 接口契约模板", "",
             "> 从字段表与关联系统页推导；标注 ⚠️ 的字段需与后端确认类型与枚举。", "",
             "## 一、字段契约", "",
             "| 字段 | 名称 | 业务定义 | 类型建议 | 必填 | 来源 |",
             "| --- | --- | --- | --- | --- | --- |"]
    for row in rows[:40]:
        fid = row[0] if row else ""
        if len(row) < 6 or not fid.startswith("FLD-"):
            continue
        name = row[4] if len(row) > 4 else ""
        definition = row[5] if len(row) > 5 else ""
        used = row[11] if len(row) > 11 else ""
        lines.append(f"| {fid} | {name} | {definition} | string/number ⚠️ | 是 | {used} |")
    lines += ["", "## 二、接口清单", "",
              "| 接口 | 方向 | 关键字段 | 异常约定 |", "| --- | --- | --- | --- |"]
    rs = read(root / "related-systems" / "index.html")
    for m in re.finditer(r'data-related-system="([^"]+)"[\s\S]*?<h2>([^<]+)</h2>', rs):
        key, title = m.group(1), m.group(2).strip()
        lines.append(f"| {title} | 见契约页 | {key} | 失败保持原状态并返回错误码 |")
    lines += ["", "## 三、通用约定", "",
              "- 分页：`page` / `pageSize`，返回 `total` 与 `items`",
              "- 错误：HTTP 状态码 + `{ code, message, field }`，`field` 用于前端定位",
              "- 时间：ISO 8601（`2026-11-29T20:00:00+08:00`），金额：字符串两位小数",
              "- 鉴权：`Authorization: Bearer <token>`；越权返回 403 并记录审计", ""]
    return "\n".join(lines)


def render_cutlist(groups: dict) -> str:
    colors = groups.get("颜色", [])
    lines = ["# 切图与图标清单", "",
             "## 图标", "",
             "> 本项目使用内联 SVG（stroke 1.8 / currentColor），无需切图；如需位图导出，按 24×24 与 48×48 两档。", "",
             "| 图标 | 用途 | 格式 |", "| --- | --- | --- |",
             "| copy | 复制引用 | 内联 SVG |", "| refresh | 重置筛选 | 内联 SVG |",
             "| arrow-left | 返回 | 内联 SVG |", "", "## 位图与插画", "",
             "| 资源 | 尺寸 | 格式 | 备注 |", "| --- | --- | --- | --- |",
             "| 空态插画 | 160×160 | SVG | 可选，缺省用 `.c-empty__icon` |", "",
             "## 颜色导出", "", "| 令牌 | 值 |", "| --- | --- |"]
    for name, value in colors:
        lines.append(f"| {name} | {value} |")
    return "\n".join(lines) + "\n"


def render_components(classes: list[str]) -> str:
    groups = {"按钮": "c-btn", "表单": "c-input/c-field/c-check/c-switch", "容器": "c-drawer/c-modal/c-card",
              "状态": "c-empty/c-skeleton/c-alert", "导航": "c-tabs/c-breadcrumb/c-pager/c-steps"}
    lines = ["# 组件清单与 Props", "", "| 组件组 | 类名 | 必填状态 |", "| --- | --- | --- |",
             "| 按钮 | c-btn + 变体/尺寸 | 默认/悬停/焦点/按下/禁用/加载 |",
             "| 输入 | c-input + c-field | 默认/焦点/错误/禁用/只读 |",
             "| 选择 | c-check / c-switch | 选中/未选/禁用 |",
             "| 容器 | c-drawer / c-modal | 打开/关闭/遮罩/Esc |",
             "| 状态 | c-empty / c-skeleton / c-alert | 空/加载/错误/成功 |",
             "| 导航 | c-tabs / c-pager / c-steps / c-breadcrumb | 默认/选中/禁用 |", ""]
    lines += ["## 全部类名（%d 个）" % len(classes), "", ", ".join(f"`{c}`" for c in classes), ""]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="生成前端交付物料")
    ap.add_argument("root", nargs="?", default=".")
    ap.add_argument("--project-name", default="")
    args = ap.parse_args(argv)
    root = Path(args.root).expanduser().resolve()
    css = ""
    for name in ("global.css", "app.css", "components.css"):
        css += read(root / "assets" / "css" / name)
    groups = tokens(css)
    classes = component_classes(css)
    project = args.project_name or (json.loads(read(root / "config/workflow.json") or "{}")
                                    .get("currentIteration", {}).get("name") or "原型项目")
    out = root / OUT
    out.mkdir(parents=True, exist_ok=True)
    (out / "annotations.html").write_text(render_annotations(groups, classes, project), encoding="utf-8")
    (out / "api-contract.md").write_text(render_api(root, project), encoding="utf-8")
    (out / "cutlist.md").write_text(render_cutlist(groups), encoding="utf-8")
    (out / "components.md").write_text(render_components(classes), encoding="utf-8")
    print(f"交付物料已生成：{out}（令牌 {sum(len(v) for v in groups.values())} 个，组件类 {len(classes)} 个）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
