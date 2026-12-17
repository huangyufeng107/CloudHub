#!/usr/bin/env python3
"""把项目记忆确定性渲染成 docs/ 下的说明文档集。

设计原则：
1. **只搬运事实**：FUNC / FLD / AC / BR 全部来自 memory/，缺依据就写缺口标记，不推断。
2. **确定性**：同样的 memory/ 输入必须产出逐字节相同的文件（无时间戳、无随机序）。
3. **可自检**：`--check` 重新渲染并与磁盘比对，不一致即失败（用于 S9 收尾与 CI）。
4. **不越界**：interactionDoc 开关为 false 时拒绝生成；不写 memory/、不改原型。

用法：
    python3 tools/build_docs.py .                 # 渲染目录、兼容入口与功能清单到 docs/
    python3 tools/build_docs.py . --check         # 只核对，不写文件
    python3 tools/build_docs.py . --force         # 忽略开关（仅供本地演示/测试）
"""

from __future__ import annotations

import argparse
import html
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parents[1]


def template_dir() -> Path:
    """模板目录：既支持在技能目录内直接运行，也支持复制到项目 tools/ 后运行。"""
    here = Path(__file__).resolve().parent
    candidates = [
        here.parent / "assets" / "templates",                       # skill-library/doc-generator/scripts -> ../assets
        here / "prototype-loop-orchestrator" / "skill-library" / "doc-generator" / "assets" / "templates",
        here.parent / "prototype-loop-orchestrator" / "skill-library" / "doc-generator" / "assets" / "templates",
        here.parent / "skill-library" / "doc-generator" / "assets" / "templates",
    ]
    for candidate in candidates:
        if (candidate / "doc-center.html").is_file():
            return candidate
    return candidates[0]



# 与 preflight 的占位规则刻意错开：这里统一用「缺口」，避免被当成未完成占位。
GAP = "缺口：未在冻结事实中找到依据"
NAV_ITEMS = [
    ("doc-center.html", "文档中心"),
    ("interaction.html", "功能说明"),
    ("feature-list.html", "功能清单"),
]
OUTPUTS = {name: f"docs/{name}" for name in ("doc-center.html", "feature-doc.html", "feature-list.html")}

RETIRED_OUTPUTS = ("page-interaction.html", "version-log.html")

FUNC_ID_RE = re.compile(r"FUNC-[0-9A-Za-z_-]+")
FIELD_ID_RE = re.compile(r"FLD-[0-9A-Za-z_-]+")


# ---------------------------------------------------------------- 读取与解析


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig", errors="replace")


def load_json(path: Path) -> dict:
    try:
        data = json.loads(read_text(path))
    except (OSError, json.JSONDecodeError):
        return {}
    return data if isinstance(data, dict) else {}


def normalize_header(value: str) -> str:
    # The memory template uses "Page / Area" and "API / Data Field";
    # older projects use "Page Area" and "Data Field".
    return re.sub(r"[\s/_-]+", "", value.strip().lower())


def markdown_rows(path: Path) -> list[dict[str, str]]:
    """把 Markdown 表格解析成 [{表头: 单元格}]，跳过说明段落。"""
    if not path.is_file():
        return []
    rows: list[dict[str, str]] = []
    headers: list[str] = []
    fence = 0
    for raw in read_text(path).splitlines():
        line = raw.strip()
        if line.startswith(("```", "~~~")):
            fence = 0 if fence else 1
            continue
        if fence or not line.startswith("|"):
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if cells and all(re.fullmatch(r":?-{3,}:?", cell) for cell in cells if cell):
            continue
        if not headers:
            headers = [normalize_header(cell) for cell in cells]
            continue
        rows.append({headers[i]: cells[i] for i in range(min(len(headers), len(cells)))})
    return rows


def pick(row: dict[str, str], *names: str, default: str = "") -> str:
    for name in names:
        value = row.get(normalize_header(name))
        if value:
            return value
    return default


def load_features(root: Path) -> list[dict[str, str]]:
    features = []
    for row in markdown_rows(root / "memory" / "feature-list.md"):
        func_id = pick(row, "feature id", "功能 id", "功能编号")
        if not FUNC_ID_RE.fullmatch(func_id or ""):
            continue
        features.append(
            {
                "id": func_id,
                "version": pick(row, "version", "版本"),
                "module_l1": pick(row, "一级模块", default="").strip(),
                "module_l2": pick(row, "二级模块", default="").strip(),
                "module_l3": pick(row, "三级模块", default="").strip(),
                "name": pick(row, "功能名称", "name").strip(),
                "description": pick(row, "功能说明", "description").strip(),
                "notes": pick(row, "备注", "notes").strip(),
                "change_type": pick(row, "修改类型", "change type").strip(),
                "sources": pick(row, "source ids", "来源").strip(),
            }
        )
    return sorted(features, key=lambda item: item["id"])


def load_fields(root: Path) -> list[dict[str, str]]:
    fields = []
    for row in markdown_rows(root / "memory" / "field-map.md"):
        field_id = pick(row, "field id", "字段 id")
        if not FIELD_ID_RE.fullmatch(field_id or ""):
            continue
        fields.append(
            {
                "id": field_id,
                "source": pick(row, "source id"),
                "page_area": pick(row, "page area", "页面区域"),
                "data_field": pick(row, "data field", "api / data field", "数据字段"),
                "display_name": pick(row, "display name", "展示名"),
                "definition": pick(row, "business definition", "业务定义"),
                "value_logic": pick(row, "value logic", "取值逻辑"),
                "display_format": pick(row, "display format", "展示格式"),
                "enum_mapping": pick(row, "enum / mapping", "枚举"),
                "empty_rule": pick(row, "empty / error rule", "空值规则"),
                "used_in": pick(row, "used in", "使用位置"),
            }
        )
    return sorted(fields, key=lambda item: item["id"])


def load_pages(root: Path) -> list[dict[str, str]]:
    nav = load_json(root / "config" / "nav.json")
    pages = []
    for item in nav.get("menu", []) if isinstance(nav.get("menu"), list) else []:
        if not isinstance(item, dict):
            continue
        key = str(item.get("key") or "").strip()
        label = str(item.get("label") or key).strip()
        if not key or key in {"versions", "index"}:
            continue
        pages.append({"key": key, "label": label})
    return pages


def load_iteration(root: Path) -> tuple[str, dict]:
    workflow = load_json(root / "config" / "workflow.json")
    iteration = workflow.get("currentIteration") if isinstance(workflow.get("currentIteration"), dict) else {}
    return str(iteration.get("name") or "").strip(), iteration


# ---------------------------------------------------------------- 渲染工具


def esc(value: object) -> str:
    return html.escape(str(value if value is not None else ""), quote=True)


def tag(change_type: str) -> str:
    label = change_type or "未标注"
    css = "new" if label in {"new", "新增"} else ("iteration" if label in {"iteration", "迭代"} else "")
    return f'<span class="tag {css}">{esc(label)}</span>'


def module_path(feature: dict[str, str]) -> str:
    parts = [feature["module_l1"], feature["module_l2"], feature["module_l3"]]
    return " / ".join(part for part in parts if part and part != "none") or "—"


def nav_html(root: Path, active: str) -> str:
    if active == "doc-center.html":
        return ""
    links = []
    for filename, label in NAV_ITEMS:
        cls = "active" if filename == active else ""
        links.append(f'<a class="{cls}" href="{filename}">{esc(label)}</a>')
    links.append('<a href="../index.html" data-delivery-switch="prototype">原型入口</a>')
    return "".join(links)


def render(template_name: str, root: Path, title: str, meta: str, content: str) -> str:
    template = read_text(template_dir() / template_name)
    return (
        template.replace("{{TITLE}}", esc(title))
        .replace("{{META}}", esc(meta))
        .replace("{{NAV}}", nav_html(root, template_name))
        .replace("<!--CONTENT-->", content)
        .replace("{{CONTENT}}", content)
        .replace("{{FOOT}}", "本文件由 doc-generator 从 project memory 确定性生成；要改内容请回到 memory/ 事实源，不要直接编辑本文件。")
    )


def feature_doc_alias() -> str:
    """Compatibility URL only; never maintain a second functional specification."""
    return read_text(template_dir() / "feature-doc.html")


def feature_list(root: Path, features: list[dict[str, str]]) -> str:
    if not features:
        return f'<p class="gap">{GAP}：memory/feature-list.md 中没有有效 FUNC 行。</p>'
    rows = []
    for feature in features:
        rows.append(
            f'<tr data-func="{esc(feature["id"])}" data-module="{esc(feature["module_l1"])}" '
            f'data-change="{esc(feature["change_type"])}">'
            f'<td>{esc(feature["id"])}</td>'
            f'<td>{esc(feature["version"] or "—")}</td>'
            f'<td>{esc(module_path(feature))}</td>'
            f'<td><a href="interaction.html#{esc(feature["id"])}">{esc(feature["name"])}</a></td>'
            f'<td>{esc(feature["description"])}</td>'
            f'<td>{tag(feature["change_type"])}</td>'
            f'<td>{esc(feature["sources"] or "—")}</td>'
            "</tr>"
        )
    modules = sorted({feature["module_l1"] for feature in features if feature["module_l1"]})
    return (
        f'<p class="muted">共 {len(features)} 个功能，覆盖 {len(modules)} 个一级模块。'
        "筛选、计数与列表使用同一范围，不隐藏行也不导出全量。</p>"
        "<table><thead><tr><th>编号</th><th>版本</th><th>模块</th><th>功能名称</th>"
        "<th>功能说明</th><th>修改类型</th><th>来源</th></tr></thead>"
        f'<tbody>{"".join(rows)}</tbody></table>'
    )


def doc_center(root: Path, iteration_name: str, features: list[dict[str, str]],
               fields: list[dict[str, str]], pages: list[dict[str, str]]) -> str:
    # Index only. Do not embed standalone pages (or the center itself).
    links = "".join(
        f'<li><a href="{filename}">{esc(label)}</a></li>'
        for filename, label in NAV_ITEMS if filename != "doc-center.html"
    )
    return (
        f'<p>版本：{esc(iteration_name or "—")} · 功能 {len(features)} · 字段 {len(fields)} · 页面 {len(pages)}</p>'
        f'<ul class="steps">{links}</ul>'
        '<p><a href="../index.html" data-delivery-switch="prototype">查看原型</a></p>'
    )


# ---------------------------------------------------------------- 主流程


def build(root: Path) -> dict[str, str]:
    iteration_name, iteration = load_iteration(root)
    features = load_features(root)
    fields = load_fields(root)
    pages = load_pages(root)
    meta = f"项目目录 {root.name} · 迭代 {iteration_name or '未记录'} · 事实来源 memory/"

    return {
        "doc-center.html": render("doc-center.html", root, "文档中心", meta,
                                  doc_center(root, iteration_name, features, fields, pages)),
        "feature-doc.html": feature_doc_alias(),
        "feature-list.html": render("feature-list.html", root, "功能清单", meta,
                                    feature_list(root, features)),
    }


def validate_inputs(root: Path) -> list[str]:
    errors = []
    if not (root / "docs/interaction.html").is_file():
        errors.append("缺少唯一功能说明正文 docs/interaction.html；先完成 S9 正文")
    if not load_features(root):
        errors.append("memory/feature-list.md 没有有效功能；不能生成空文档交付")
    for field in load_fields(root):
        if not field["data_field"] or not field["display_name"] or not field["page_area"]:
            errors.append(f"{field['id']} 缺少页面区域、数据字段或展示名；检查 field-map 表头与事实")
    return errors


def validate_links(root: Path, rendered: dict[str, str]) -> list[str]:
    """Check the actual planned files, not yesterday's generated output."""
    errors = []
    class Links(HTMLParser):
        def handle_starttag(self, tag, attrs):
            for key, value in attrs:
                if key not in {"href", "src"} or not value:
                    continue
                url = urlsplit(value)
                if url.scheme or url.netloc or not url.path:
                    continue
                target = (root / "docs" / unquote(url.path)).resolve()
                if target in {(root / "docs" / old).resolve() for old in RETIRED_OUTPUTS}:
                    errors.append(f"文档仍引用已停用页面：{name} -> {value}")
                elif not target.is_relative_to(root):
                    errors.append(f"本地链接越界：{name} -> {value}")
                elif not target.is_file() and target not in planned:
                    errors.append(f"本地链接不存在：{name} -> {value}")
    planned = {(root / "docs" / filename).resolve() for filename in rendered}
    for name, content in rendered.items():
        Links().feed(content)
    return sorted(set(errors))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="把项目记忆渲染成说明文档集")
    parser.add_argument("root", nargs="?", default=".", help="原型项目根目录")
    parser.add_argument("--check", action="store_true", help="只核对磁盘产物是否与重新渲染一致")
    parser.add_argument("--force", action="store_true", help="忽略 interactionDoc 开关（仅供本地演示/测试）")
    args = parser.parse_args(argv)

    root = Path(args.root).expanduser().resolve()
    if not root.is_dir():
        print(f"目标目录不存在：{root}", file=sys.stderr)
        return 2
    if not (template_dir() / "doc-center.html").is_file():
        print(f"模板目录缺失：{template_dir()}", file=sys.stderr)
        return 2

    _, iteration = load_iteration(root)
    requested = iteration.get("requestedDeliverables") if isinstance(iteration.get("requestedDeliverables"), dict) else {}
    if requested.get("interactionDoc") is not True and not args.force:
        print("未请求 interactionDoc：本技能不生成文档（如需强制渲染用 --force，仅限本地演示）")
        return 3

    # Do not expose a broken functional-specification link.
    canonical = root / "docs/interaction.html"
    if not canonical.is_file():
        print("缺失唯一功能说明正文 docs/interaction.html：先完成 S9 正文，再生成文档索引", file=sys.stderr)
        return 2
    errors = validate_inputs(root)
    if errors:
        print("文档输入检查失败：\n" + "\n".join(errors), file=sys.stderr)
        return 2
    rendered = build(root)
    errors = validate_links(root, {**rendered, "interaction.html": read_text(canonical)})
    if errors:
        print("文档链接检查失败：\n" + "\n".join(errors), file=sys.stderr)
        return 2
    if args.check:
        problems = [f"旧版文档仍在交付目录：docs/{name}；先运行生成命令迁移" for name in RETIRED_OUTPUTS if (root / "docs" / name).exists()]
        for name, content in rendered.items():
            path = root / OUTPUTS[name]
            if not path.is_file():
                problems.append(f"缺失 {OUTPUTS[name]}")
            elif read_text(path) != content:
                problems.append(f"内容与项目记忆不一致 {OUTPUTS[name]}")
        if problems:
            print("文档自检失败：")
            for item in problems:
                print(f"  - {item}")
            return 4
        print(f"文档自检通过：{len(rendered)} 个文件与项目记忆一致")
        return 0

    # Retire legacy generated pages outside the active docs directory without losing content.
    for name in RETIRED_OUTPUTS:
        old = root / "docs" / name
        if not old.exists():
            continue
        archive = root / "tools/retired-documents" / name
        if old.is_symlink() or any(p.is_symlink() for p in [archive, *archive.parents]):
            print(f"拒绝迁移符号链接：{name}", file=sys.stderr)
            return 2
        archive.parent.mkdir(parents=True, exist_ok=True)
        if archive.exists() and archive.read_bytes() != old.read_bytes():
            digest = hashlib.sha256(old.read_bytes()).hexdigest()
            archive = archive.with_name(archive.stem + "-" + digest + archive.suffix)
        old.replace(archive)
        print(f"已归档停用文档：docs/{name} -> {archive.relative_to(root)}")
    (root / "docs").mkdir(parents=True, exist_ok=True)
    for name, content in rendered.items():
        (root / OUTPUTS[name]).write_text(content, encoding="utf-8")
    print("已生成：" + "、".join(OUTPUTS[name] for name in rendered))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
