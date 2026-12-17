#!/usr/bin/env python3
"""原型自检器：把「渲染出来了但看不了/点不动」的几类问题变成可自动判定的规则。

这些规则都来自真实踩坑，每一条对应一次线上/评审返工：

PS-01 资源断链      HTML 引用的本地 js/css 不存在（404）
PS-02 外壳未初始化  页面用了 renderMobileShell/renderAdminShell，但 app.js 没有 Workbench.init/bindStage
PS-03 规则卡片缺正文 specs 数据项只有 title，没有任何正文键 → 卡片是空壳
PS-04 关联系统页缺骨架 缺 data-related-systems 声明，或未引入 delivery-diagrams.css
PS-05 版本投影断链  index.html 引用 ./版本清单.js 但文件不存在
PS-06 样式类未定义  页面用到 system-* / doc-main 却没有对应 CSS 定义（布局塌陷的典型成因）
PS-07 缓存未打戳    script/link 引用本地资源但没带 ?v=（改动可能不生效）

只读，不写文件。默认 warn；`--strict` 时有 fail 返回 1。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from difflib import SequenceMatcher
from pathlib import Path

SCHEMA_VERSION = 2
SPEC_BODY_KEYS = ("rule", "body", "desc", "formula", "interaction", "exception", "source")
EXT_RE = re.compile(r'(?:src|href)="([^"?#]+\.(?:js|css))(?:\?[^"]*)?"')
SCRIPT_TAG_RE = re.compile(r"<script\b[^>]*>", re.IGNORECASE)
LINK_TAG_RE = re.compile(r"<link\b[^>]*>", re.IGNORECASE)


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def finding(rule: str, severity: str, message: str, path: str = "", detail: dict | None = None) -> dict:
    item = {"rule": rule, "severity": severity, "message": message}
    if path:
        item["path"] = path
    if detail:
        item["detail"] = detail
    return item


def html_files(root: Path) -> list[Path]:
    skip = {".git", "node_modules", "tools", "memory", "backups", "dist", "build"}
    out = []
    for path in sorted(root.rglob("*.html")):
        if any(part in skip for part in path.relative_to(root).parts[:-1]):
            continue
        out.append(path)
    return out


def js_files(root: Path) -> list[Path]:
    skip = {".git", "node_modules", "tools", "memory", "backups"}
    return [p for p in sorted(root.rglob("*.js")) if not any(x in skip for x in p.relative_to(root).parts[:-1])]


def css_text(root: Path) -> str:
    parts = []
    for page in html_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        for block in re.findall(r"<style[^>]*>([\s\S]*?)</style>", text, re.IGNORECASE):
            parts.append(block)
    for path in root.rglob("*.css"):
        if any(x in {".git", "node_modules", "tools"} for x in path.relative_to(root).parts[:-1]):
            continue
        parts.append(read_text(path))
    return "\n".join(parts)


def check_resources(root: Path) -> list[dict]:
    out = []
    for page in html_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        for ref in EXT_RE.findall(text):
            if ref.startswith(("http:", "https:", "//", "data:")):
                continue
            target = (page.parent / ref).resolve()
            if not target.is_file():
                out.append(finding("PS-01", "error",
                                   f"引用了不存在的资源：{ref}", page.relative_to(root).as_posix()))
    return out


def check_workbench_lifecycle(root: Path) -> list[dict]:
    out = []
    app = root / "js" / "app.js"
    pages = [p for p in js_files(root) if "pages" in p.parts]
    if not pages:
        return out
    text_all = ""
    for page in pages:
        try:
            text_all += read_text(page)
        except OSError:
            continue
    uses_shell = "renderMobileShell(" in text_all or "renderAdminShell(" in text_all
    if not uses_shell:
        return out
    app_text = read_text(app) if app.is_file() else ""
    missing = [k for k in ("Workbench.init", "bindStage") if k not in app_text]
    if missing:
        out.append(finding("PS-02", "error",
                           "页面使用了 Workbench 外壳，但 js/app.js 缺少：" + "、".join(missing),
                           "js/app.js"))
    return out


def check_spec_cards(root: Path) -> list[dict]:
    out = []
    pattern = re.compile(r"specs?\s*:\s*\[([\s\S]*?)\]\s*[,}]")
    for page in js_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        for block in pattern.findall(text):
            for item in re.findall(r"\{([^{}]*)\}", block):
                if "title:" not in item:
                    continue
                if not any(f"{key}:" in item for key in SPEC_BODY_KEYS):
                    title = re.search(r"title:\s*'([^']*)'", item)
                    out.append(finding("PS-03", "error",
                                       f"规则卡片只有标题没有正文：{title.group(1) if title else '?'}",
                                       page.relative_to(root).as_posix()))
    return out


def check_related_systems(root: Path) -> list[dict]:
    out = []
    page = root / "related-systems" / "index.html"
    if not page.is_file():
        return out
    text = read_text(page)
    if "data-related-systems" not in text:
        out.append(finding("PS-04", "error",
                           "关联系统页缺少 data-related-systems 页面声明", "related-systems/index.html"))
    if "delivery-diagrams.css" not in text and "system-card" in text:
        out.append(finding("PS-04", "warn",
                           "关联系统页使用了 system-card 等骨架类，但没有引入 delivery-diagrams.css",
                           "related-systems/index.html"))
    return out


def check_version_projection(root: Path) -> list[dict]:
    out = []
    for page in html_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        if 'data-project-version-index' not in text:
            continue
        match = re.search(r'<script[^>]*src="([^"]+)"[^>]*data-project-version-index', text)
        if not match:
            continue
        ref = match.group(1).split("?")[0]
        if ref.startswith(("http:", "https:", "//")):
            continue
        target = (page.parent / ref).resolve()
        if not target.is_file():
            out.append(finding("PS-05", "error",
                               f"版本投影脚本不存在：{ref}", page.relative_to(root).as_posix()))
    return out


def check_style_classes(root: Path) -> list[dict]:
    out = []
    css = css_text(root)
    used: dict[str, str] = {}
    for page in html_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        for cls in re.findall(r'class="([^"]+)"', text):
            for name in cls.split():
                if (name.startswith(("system-", "doc-")) or name == "systems-grid") and name not in used:
                    used[name] = page.relative_to(root).as_posix()
    for name, where in sorted(used.items()):
        if f".{name}" not in css:
            out.append(finding("PS-06", "error",
                               f"样式类未定义，可能导致布局塌陷：.{name}", where))
    return out


def check_cache_busting(root: Path) -> list[dict]:
    out = []
    for page in html_files(root):
        try:
            text = read_text(page)
        except OSError:
            continue
        bare = []
        for tag in SCRIPT_TAG_RE.findall(text) + LINK_TAG_RE.findall(text):
            ref = re.search(r'(?:src|href)="([^"]+)"', tag)
            if not ref:
                continue
            value = ref.group(1)
            if value.startswith(("http:", "https:", "//", "data:")) or not value.endswith((".js", ".css")):
                continue
            if "?" not in value:
                bare.append(value)
        if bare:
            out.append(finding("PS-07", "warn",
                               "本地 js/css 未带版本戳（改动可能被浏览器缓存）：" + "、".join(bare[:4]),
                               page.relative_to(root).as_posix()))
    return out




def _table_rows(path: Path) -> list[list[str]]:
    if not path.is_file():
        return []
    rows = []
    for line in read_text(path).splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not cells or set(cells[0]) <= {"-", " "}:
            continue
        rows.append(cells)
    return rows


DESCOPED_MARKERS = ("本期不做", "Not in scope", "不在本期")


def _feature_rows(root: Path) -> list[list[str]]:
    return [row for row in _table_rows(root / "memory" / "feature-list.md")
            if row and row[0].startswith("FUNC-")]


def _feature_ids(root: Path) -> list[str]:
    """返回需要覆盖的功能点：备注里显式写「本期不做」的不算。"""
    ids = []
    for row in _feature_rows(root):
        remark = row[7] if len(row) > 7 else ""
        if any(marker in remark for marker in DESCOPED_MARKERS):
            continue
        ids.append(row[0])
    return ids


def check_descoped_declared(root: Path) -> list[dict]:
    """PS-17 降级必须留痕：备注写「本期不做」的功能点，必须在 open-items 里说明。"""
    out = []
    path = root / "memory" / "open-items.md"
    open_text = read_text(path) if path.is_file() else ""
    for row in _feature_rows(root):
        remark = row[7] if len(row) > 7 else ""
        if any(marker in remark for marker in DESCOPED_MARKERS) and row[0] not in open_text:
            out.append(finding("PS-17", "error",
                               f"{row[0]} 标记为本期不做，但 open-items 里没有记录，降级需留痕",
                               "memory/feature-list.md"))
    return out




def _name_mentioned(name: str, text: str) -> bool:
    """按字符覆盖率判断近似写法：「配置券模板」与「券模板配置页」应视为同一个功能。"""
    if len(name) < 3:
        return name in text
    chars = [c for c in name if not c.isspace()]
    for line in text.splitlines():
        if len(line.strip()) < 2:
            continue
        hit = sum(1 for c in chars if c in line)
        if hit / len(chars) >= 0.8:
            return True
    return False


def check_feature_coverage(root: Path) -> list[dict]:
    """PS-08 功能点可追溯：每个 FUNC 至少要在执行步骤或验收映射里出现。

    真实返工：清单 40 条，步骤只写 3 条，剩余无人实现却照样过验收。
    注意：一个实现步骤覆盖多个功能点是合法的，所以「步骤里点名」只做提示（PS-16），
    真正阻断的是「任何地方都找不到这个功能点」。
    """
    out = []
    features = _feature_ids(root)
    if not features:
        return out
    steps_path = root / "memory" / "execution-steps.md"
    map_path = root / "memory" / "acceptance-map.md"
    steps_text = read_text(steps_path) if steps_path.is_file() else ""
    map_text = read_text(map_path) if map_path.is_file() else ""
    rows = {row[0]: row for row in _table_rows(root / "memory" / "feature-list.md")
            if row and row[0].startswith("FUNC-")}

    missing, named_in_steps = [], 0
    for fid in features:
        if fid in steps_text or fid in map_text:
            if fid in steps_text:
                named_in_steps += 1
            continue
        name = rows.get(fid, [])[5] if len(rows.get(fid, [])) > 5 else ""
        if name and (name in steps_text or name in map_text or _name_mentioned(name, steps_text)):
            named_in_steps += 1
            continue
        missing.append(fid)

    if missing:
        out.append(finding("PS-08", "error",
                           f"有 {len(missing)}/{len(features)} 个功能点在步骤与验收映射里都找不到：" + "、".join(missing[:5]),
                           "memory/execution-steps.md"))
    elif features and named_in_steps * 2 < len(features):
        out.append(finding("PS-16", "warn",
                           f"仅 {named_in_steps}/{len(features)} 个功能点在执行步骤里被点名，建议在步骤 Goal 里列出 FUNC 编号以便追溯",
                           "memory/execution-steps.md"))
    return out


def check_acceptance_refs(root: Path) -> list[dict]:
    """PS-09 验收映射引用完整性：映射里的 FUNC 必须真实存在。"""
    out = []
    features = set(_feature_ids(root))
    if not features:
        return out
    for row in _table_rows(root / "memory" / "acceptance-map.md"):
        for cell in row:
            for ref in re.findall(r"FUNC-\d+", cell):
                if ref not in features:
                    out.append(finding("PS-09", "error",
                                       f"验收映射引用了不存在的功能点：{ref}",
                                       "memory/acceptance-map.md"))
    return out


def check_rules_landed(root: Path) -> list[dict]:
    """PS-10 规则落地：每条 BR 至少要在页面或 js 里被引用一次。

    真实返工：业务规则写得很全，页面上一条都没体现，评审时才发现。
    """
    out = []
    rules_path = root / "memory" / "business-rules.md"
    if not rules_path.is_file():
        return out
    rules = re.findall(r"BR-\d+", read_text(rules_path))
    if not rules:
        return out
    haystack = ""
    for path in js_files(root):
        haystack += read_text(path)
    for page in html_files(root):
        haystack += read_text(page)
    missing = [r for r in rules if r not in haystack]
    if missing:
        out.append(finding("PS-10", "warn",
                           f"有 {len(missing)} 条业务规则未在页面出现：" + "、".join(missing[:5]),
                           "memory/business-rules.md"))
    return out


def check_menu_pages(root: Path) -> list[dict]:
    """PS-11 菜单一致性：surfaces.js 里的 page key 必须有对应 Pages 定义。"""
    out = []
    config = root / "config" / "surfaces.js"
    if not config.is_file():
        return out
    config_text = read_text(config)
    menu_blocks = re.findall(r"menu:\s*\[([\s\S]*?)\]", config_text)
    keys = []
    for block in menu_blocks:
        keys.extend(re.findall(r"key:\s*'([A-Za-z0-9_-]+)'", block))
    js_text = "".join(read_text(p) for p in js_files(root))
    defined = set(re.findall(r"Pages\.([A-Za-z0-9_]+)\s*=", js_text))
    defined |= set(re.findall(r"Pages\[\s*'([A-Za-z0-9_-]+)'\s*\]\s*=", js_text))
    for block in re.findall(r"window\.Pages\s*=\s*\{([^}]*)\}", js_text):
        defined |= set(re.findall(r"([A-Za-z0-9_]+)\s*:", block))
    defaults = re.findall(r"defaultPage:\s*'([A-Za-z0-9_-]+)'", read_text(config))
    menu_keys = [k for k in keys if k not in {"admin", "client"}] + defaults
    missing = [k for k in menu_keys if k not in defined]
    if missing:
        out.append(finding("PS-11", "error",
                           "菜单指向未定义的页面：" + "、".join(missing),
                           "config/surfaces.js"))
    return out


def check_truncated_render(root: Path) -> list[dict]:
    """PS-12 渲染截断：遍历数据时写 slice(0, 小数字) 往往意味着只做了前几条。

    真实返工：清单 40 条，页面只渲染前 2 条，看起来功能齐全。
    """
    out = []
    pattern = re.compile(r"\.(?:features|items|rows|list)\s*\.\s*slice\(\s*0\s*,\s*(\d+)\s*\)")
    for path in js_files(root):
        text = read_text(path)
        for match in pattern.finditer(text):
            limit = int(match.group(1))
            total = len(_feature_ids(root))
            if 0 < limit <= 5 and total > limit:
                out.append(finding("PS-12", "error",
                                   f"渲染时截断为前 {limit} 条，但功能清单有 {total} 条，疑似只实现了一部分",
                                   path.relative_to(root).as_posix()))
            elif 0 < limit <= 5:
                out.append(finding("PS-12", "warn",
                                   f"渲染时截断了列表（slice(0, {limit})），确认不是只实现前几条",
                                   path.relative_to(root).as_posix()))
    return out


def check_duplicate_features(root: Path) -> list[dict]:
    """PS-13 功能描述重复度：40 条描述雷同＝凑数量。"""
    out = []
    rows = _table_rows(root / "memory" / "feature-list.md")
    descriptions = []
    for row in rows:
        if row and row[0].startswith("FUNC-") and len(row) > 6:
            descriptions.append(row[6])
    if len(descriptions) < 6:
        return out
    unique = set(descriptions)
    if len(unique) * 2 <= len(descriptions):
        out.append(finding("PS-13", "error",
                           f"功能说明重复度过高：{len(descriptions)} 条里只有 {len(unique)} 条不同",
                           "memory/feature-list.md"))
    return out


def check_rule_fields(root: Path) -> list[dict]:
    """PS-14 规则字段可追溯：规则里点名的字段必须出现在字段表。"""
    out = []
    rules_path = root / "memory" / "business-rules.md"
    fields_path = root / "memory" / "field-map.md"
    if not rules_path.is_file() or not fields_path.is_file():
        return out
    rules_text = read_text(rules_path)
    fields_text = read_text(fields_path)
    identifiers = set(re.findall(r"\b([a-z][a-z0-9]*(?:_[a-z0-9]+)+)\b", rules_text))
    missing = [name for name in identifiers if name not in fields_text]
    if missing:
        out.append(finding("PS-14", "error",
                           "规则引用的字段不在字段表中：" + "、".join(missing[:5]),
                           "memory/business-rules.md"))
    return out


def check_specs_present(root: Path) -> list[dict]:
    """PS-15 规则卡片缺失：页面调用外壳却没有 specs，规则栏会是空的。"""
    out = []
    rules_path = root / "memory" / "business-rules.md"
    has_rules = rules_path.is_file() and "BR-" in read_text(rules_path)
    if not has_rules:
        return out
    for path in js_files(root):
        if "pages" not in path.parts:
            continue
        text = read_text(path)
        if "renderAdminShell(" not in text and "renderMobileShell(" not in text:
            continue
        if "specs: []" in text or ("specs:" not in text):
            out.append(finding("PS-15", "error",
                               "页面调用了外壳但没有配置规则卡片（specs），右侧规则栏会是空的",
                               path.relative_to(root).as_posix()))
    return out




TEMPLATE_MARKER = "visual-spec v1.0：业务组件（对齐 DccLead）"
SHARED_CSS_NAMES = {"global.css", "components.css", "workbench.css",
                    "delivery-diagrams.css", "version-history.css", "project-theme.css"}


def _business_css(root: Path) -> str:
    """只统计项目自写的 CSS：共享视觉层（模板提供）不计入令牌使用率等指标。"""
    parts = []
    for path in root.rglob("*.css"):
        if path.name in SHARED_CSS_NAMES:
            continue
        parts.append(read_text(path))
    return "\n".join(parts)


def check_visual_tokens(root: Path) -> list[dict]:
    """PS-18 设计令牌使用率：业务 CSS 里硬编码颜色不能过多。"""
    out = []
    css = _business_css(root)
    if not css.strip():
        return out
    hexes = re.findall(r"#[0-9a-fA-F]{3,8}\b", css)
    vars_used = re.findall(r"var\(--[a-zA-Z0-9-]+\)", css)
    total = len(hexes) + len(vars_used)
    if total < 20:
        return out
    hardcoded_ratio = len(hexes) / total
    if hardcoded_ratio > 0.7:
        out.append(finding("PS-18", "warn",
                           f"业务 CSS 硬编码颜色占比 {hardcoded_ratio:.0%}，建议改用 var(--color-*) 令牌",
                           "assets/css"))
    return out


def check_heading_scale(root: Path) -> list[dict]:
    """PS-19 标题阶梯：页面必须有一处 >=22px 且 >=600 字重的标题。"""
    out = []
    css = css_text(root)
    if not css.strip():
        return out
    has_big = re.search(r"(?:font-size|--font-size-h1):\s*(2[2-9]|[3-9]\d)px", css)
    has_bold = re.search(r"(?:font-weight|--weight-heading):\s*(600|700|800|900|bold)", css)
    if not (has_big and has_bold):
        out.append(finding("PS-19", "warn",
                           "缺少大标题层级：至少需要一个 ≥22px 且 ≥600 字重的标题",
                           "assets/css/app.css"))
    return out


def check_card_elevation(root: Path) -> list[dict]:
    """PS-20 卡片层级：卡片类必须同时有边界与阴影，只有边框会显得扁平。"""
    out = []
    theme = root / "assets/css/project-theme.css"
    if theme.is_file() and re.search(r"--shadow-card\s*:\s*none\b", read_text(theme), re.I):
        return out  # 已记录的项目扁平样板优先于 DccLead 后备阴影。
    css = css_text(root)
    if not css.strip():
        return out
    blocks = re.findall(r"\.(?:card|config-card|result-panel|panel)[^{]*\{([^}]*)\}", css)
    if not blocks:
        return out
    lacking = [b for b in blocks if "box-shadow" not in b and "border" in b]
    if lacking and len(lacking) == len(blocks):
        out.append(finding("PS-20", "warn",
                           "卡片仅声明边框，请按样板核对视觉层级（见 docs/visual-spec.md 第三节）",
                           "assets/css/app.css"))
    return out


def check_table_hover(root: Path) -> list[dict]:
    """PS-21 表格交互：表格行需要 hover 底色。"""
    out = []
    css = css_text(root)
    if not css.strip():
        return out
    if ".data-table" not in css and "table" not in css:
        return out
    if not re.search(r"tr:hover|tbody tr:hover|:hover\s+td", css):
        out.append(finding("PS-21", "warn",
                           "表格没有行 hover 态，长表阅读体验差",
                           "assets/css/app.css"))
    return out




def check_mobile_safe_area(root: Path) -> list[dict]:
    """PS-22 移动壳安全区：用手机壳就必须处理安全区与内容滚动，否则底部按钮会被裁切。"""
    out = []
    js_text = "".join(read_text(p) for p in js_files(root))
    if "renderMobileShell(" not in js_text:
        return out
    wb = root / "assets" / "css" / "workbench.css"
    css = _business_css(root) + (read_text(wb) if wb.is_file() else "")
    problems = []
    if "safe-area-inset" not in css:
        problems.append("缺少 safe-area-inset")
    if not re.search(r"max-height:\s*(min\([^)]*100vh|calc\(\s*100vh)", css) and "100vh" not in css:
        problems.append("手机壳没有按视口限制高度（整体超出可视区，底部按钮会被裁切）")
    if problems:
        out.append(finding("PS-22", "error",
                           "移动壳交付风险：" + "；".join(problems),
                           "assets/css/workbench.css"))
    return out


def check_state_coverage(root: Path) -> list[dict]:
    """PS-23 状态覆盖：至少要有 加载/空/错误 三种状态样式，否则前端要自己补。"""
    out = []
    css = css_text(root)
    if not css.strip():
        return out
    missing = []
    for label, pattern in (("加载", r"\.is-loading|skeleton|shimmer"),
                           ("空态", r"\.c-empty|\.empty-state"),
                           ("错误", r"\.is-error|\.c-alert--danger|\.field-error")):
        if not re.search(pattern, css):
            missing.append(label)
    if missing:
        out.append(finding("PS-23", "warn",
                           "缺少状态样式：" + "、".join(missing) + "（加载/空态/错误是前端交付底线）",
                           "assets/css"))
    return out


def check_breakpoints(root: Path) -> list[dict]:
    """PS-24 响应式断点：少于 3 个断点视为没做响应式。"""
    out = []
    css = css_text(root)
    if not css.strip():
        return out
    points = set(re.findall(r"@media[^{]*?(\d+)px", css))
    if len(points) < 3:
        out.append(finding("PS-24", "warn",
                           f"响应式断点只有 {len(points)} 个，建议至少覆盖 480/768/1280",
                           "assets/css"))
    return out




def check_a11y(root: Path) -> list[dict]:
    """PS-25 可访问性：必须有 lang、role/aria、以及 focus-visible 样式。"""
    out = []
    pages = html_files(root)
    if not pages:
        return out
    index = read_text(root / "index.html") if (root / "index.html").is_file() else ""
    js_text = "".join(read_text(p) for p in js_files(root))
    problems = []
    if 'lang=' not in index:
        problems.append("html 缺少 lang 属性")
    if not re.search(r'role=', js_text + index) and "aria-" not in js_text + index:
        problems.append("页面没有 role/aria 语义")
    css = css_text(root)
    if "focus-visible" not in css:
        problems.append("没有 :focus-visible 焦点样式")
    if problems:
        out.append(finding("PS-25", "warn", "可访问性缺口：" + "；".join(problems), "index.html"))
    return out


def check_handoff_docs(root: Path) -> list[dict]:
    """PS-26 交付物料：前端交付需要标注、接口契约、切图清单、组件清单。"""
    out = []
    handoff = root / "docs" / "handoff"
    if not handoff.is_dir():
        return [finding("PS-26", "warn",
                        "缺少前端交付物料：docs/handoff/（标注/接口契约/切图/组件清单），可运行 tools/handoff_doc.py 生成",
                        "docs/handoff")]
    missing = [name for name in ("annotations.html", "api-contract.md", "cutlist.md", "components.md")
               if not (handoff / name).is_file()]
    if missing:
        out.append(finding("PS-26", "warn", "交付物料缺失：" + "、".join(missing), "docs/handoff"))
    return out




def check_api_contract(root: Path) -> list[dict]:
    """PS-27 接口契约内容：文件在不算数，必须有字段行、接口行与通用约定。"""
    out = []
    path = root / "docs" / "handoff" / "api-contract.md"
    if not path.is_file():
        return out  # 缺文件由 PS-26 负责
    text = read_text(path)
    problems = []
    if len(re.findall(r"^\|\s*FLD-\d+", text, re.M)) < 5:
        problems.append("字段契约少于 5 行")
    if not re.search(r"^\|\s*(?:[^|]+)\s*\|\s*见契约页", text, re.M):
        problems.append("没有接口清单行")
    for key in ("分页", "错误", "时间", "鉴权"):
        if key not in text:
            problems.append(f"缺少「{key}」约定")
    if problems:
        out.append(finding("PS-27", "warn",
                           "接口契约不完整：" + "；".join(problems),
                           "docs/handoff/api-contract.md"))
    return out




def check_undefined_classes(root: Path) -> list[dict]:
    """PS-28 未定义样式类：页面 class 里用了 m-* / c-* 但 CSS 没定义 → 组件裸奔。

    真实返工：C 端页面样式整套丢失，文字挤成一坨、按钮退化成默认样式，
    而 PS-06 只查 system-*/doc-* 前缀，没覆盖移动端与组件库前缀。
    """
    out = []
    css = css_text(root)
    if not css.strip():
        return out
    # 只查项目自建页面：导入的图表/文档可能带外部系统的类，不属于本项目 CSS 的责任
    sources = [p for p in html_files(root)
               if p.name in {"index.html"} or p.parent.name == "related-systems"]
    sources += [p for p in js_files(root) if "pages" in p.parts]
    used: dict[str, str] = {}
    # 状态类与工具类不要求独立定义
    skip = {"is-active", "is-open", "is-on", "is-off", "is-in", "is-out", "is-full",
            "is-disabled", "is-picked", "is-light", "is-dark", "is-current", "is-error",
            "is-readonly", "is-loading", "is-hidden", "is-required", "is-done", "muted",
            "active", "disabled", "hidden", "wrap", "nowrap"}
    for path in sources:
        text = read_text(path)
        for attr in re.findall(r'class="([^"]*)"', text):
            cleaned = re.sub(r"'\s*\+.*", "", attr)      # 去掉拼接后半段
            cleaned = re.sub(r"\+\s*'", " ", cleaned)      # 保留拼接前的固定部分
            for token in re.findall(r"\b([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b", cleaned):
                if token in skip:
                    continue
                if token.startswith(("wb-", "c-")) and token not in used:
                    continue
                used.setdefault(token, path.relative_to(root).as_posix())
    missing = {name: where for name, where in used.items() if f".{name}" not in css}
    for name, where in sorted(missing.items()):
        out.append(finding("PS-28", "error",
                           f"样式类未定义（组件会裸奔）：.{name}", where))
    return out




def check_device_frame(root: Path) -> list[dict]:
    """PS-29 移动壳设备规格：必须按 iPhone 级视口（402×874 附近）渲染，不能随手定宽。"""
    out = []
    js_text = "".join(read_text(p) for p in js_files(root))
    if "renderMobileShell(" not in js_text:
        return out
    wb = root / "assets" / "css" / "workbench.css"
    css = read_text(wb) if wb.is_file() else ""
    if not css.strip():
        return out
    width = re.search(r"--m-viewport-width:\s*(\d+)px", css)
    height = re.search(r"--m-viewport-height:\s*(\d+)px", css)
    if not width or not height:
        out.append(finding("PS-29", "warn",
                           "移动壳未声明设备视口令牌（--m-viewport-width/height），外框比例可能失真",
                           "assets/css/workbench.css"))
        return out
    w, h = int(width.group(1)), int(height.group(1))
    ratio = w / h
    if not (0.42 <= ratio <= 0.50):
        out.append(finding("PS-29", "warn",
                           f"移动壳宽高比 {ratio:.2f} 不像手机（建议 402×874 ≈ 0.46）",
                           "assets/css/workbench.css"))
    if "aspect-ratio" not in css:
        out.append(finding("PS-29", "warn",
                           "移动壳未用 aspect-ratio 锁定设备比例，窗口变矮时会被压扁",
                           "assets/css/workbench.css"))
    if "wb-phone-island" not in css:
        out.append(finding("PS-29", "warn",
                           "移动壳缺少灵动岛/状态栏元素，外框观感不真实",
                           "assets/css/workbench.css"))
    return out


DELIVERY_SIBLING = re.compile(r"(?:\.\./)?(?:index\.html|related-systems/|version-history\.html|docs/|flowcharts/)")


def check_delivery_links(root: Path) -> list[dict]:
    """PS-30 交付导航一致性：文档页/关联系统页里的跨视图链接必须带 data-delivery-switch。

    否则链接让 iframe 直接换页、父页面页签仍停在旧位置——内容变了、页签没变。
    """
    out = []
    if not (root / "js" / "delivery-nav.js").is_file():
        return out
    offenders = []
    for page in html_files(root):
        rel = page.relative_to(root).as_posix()
        if not (rel.startswith("docs/") or rel.startswith("related-systems/")
                or rel == "version-history.html"):
            continue
        for tag in re.findall(r"<a\b[^>]*>", read_text(page), re.IGNORECASE):
            href_match = re.search(r'href="([^"]+)"', tag)
            if not href_match:
                continue
            href = href_match.group(1)
            if href.startswith(("http:", "https:", "//", "#", "mailto:")):
                continue
            if "data-delivery-switch" in tag:
                continue
            if DELIVERY_SIBLING.search(href):
                offenders.append(f"{href}（{rel}）")
    if offenders:
        out.append(finding("PS-30", "error",
                           "跨交付视图链接缺少 data-delivery-switch，点击后页签会失配：" +
                           "、".join(sorted(set(offenders))[:5]),
                           "docs/ related-systems/"))
    return out


TEMPLATE_PLACEHOLDERS = ("{name}", "{include_interaction_doc}", "{include_business_flow}",
                         "{include_sequence_flow}", "{project_name}", "{version_label}")


def check_template_placeholders(root: Path) -> list[dict]:
    """PS-31 模板占位符：脚手架占位符没被替换会让整页脚本直接报错（白屏）。"""
    out = []
    hits = []
    for path in list(html_files(root)) + list(js_files(root)):
        rel = path.relative_to(root).as_posix()
        if rel.startswith(("tools/", "memory/", "node_modules/")):
            continue
        text = read_text(path)
        for placeholder in TEMPLATE_PLACEHOLDERS:
            if placeholder == "{name}":
                found = path.suffix.lower() == ".html" and re.search(
                    r"<title\b[^>]*>\s*\{name\}(?:\s*[-·][^<]*)?\s*</title>",
                    text, re.IGNORECASE,
                )
            else:
                found = placeholder in text
            if found:
                hits.append(f"{placeholder}（{rel}）")
    if hits:
        out.append(finding("PS-31", "error",
                           "检测到未替换的脚手架占位符：" + "、".join(sorted(set(hits))[:5]),
                           "js/"))
    return out


def check_surface_wiring(root: Path) -> list[dict]:
    """PS-32 多端接线：声明了多个端却没加载 surfaces.js / 没有端切换宿主 → 端切换器不出现。"""
    out = []
    config = root / "config" / "surfaces.js"
    index = root / "index.html"
    if not config.is_file() or not index.is_file():
        return out
    text = read_text(config)
    surface_count = len(re.findall(r"key:\s*['\"]", text)) and text.count("mode:")
    index_html = read_text(index)
    if surface_count >= 2 and "config/surfaces.js" not in index_html:
        out.append(finding("PS-32", "error",
                           f"声明了 {surface_count} 个端但没有加载 config/surfaces.js，端切换器不会出现",
                           "index.html"))
    if "config/surfaces.js" in index_html and 'id="wb-surface-bar"' not in index_html:
        out.append(finding("PS-32", "error",
                           "加载了多端配置但缺少 #wb-surface-bar 宿主，端切换栏无处挂载",
                           "index.html"))
    return out


def check_route_sync(root: Path) -> list[dict]:
    """PS-33 路由回写：navigateTo 不写 URL，刷新/分享/后退都会回到默认页。"""
    out = []
    nav = root / "js" / "nav.js"
    if not nav.is_file():
        return out
    text = read_text(nav)
    if "window.navigateTo" not in text:
        return out
    if not re.search(r"(pushState|replaceState)", text):
        out.append(finding("PS-33", "error",
                           "navigateTo 没有回写 URL（缺 pushState/replaceState），刷新会丢当前页",
                           "js/nav.js"))
    return out


def run(root: Path) -> dict:
    checks = [
        check_resources,
        check_delivery_links,
        check_template_placeholders,
        check_surface_wiring,
        check_route_sync,
        check_workbench_lifecycle,
        check_spec_cards,
        check_related_systems,
        check_version_projection,
        check_style_classes,
        check_cache_busting,
        check_feature_coverage,
        check_acceptance_refs,
        check_rules_landed,
        check_menu_pages,
        check_truncated_render,
        check_duplicate_features,
        check_rule_fields,
        check_specs_present,
        check_descoped_declared,
        check_visual_tokens,
        check_heading_scale,
        check_card_elevation,
        check_table_hover,
        check_mobile_safe_area,
        check_state_coverage,
        check_breakpoints,
        check_a11y,
        check_handoff_docs,
        check_api_contract,
        check_undefined_classes,
        check_device_frame,
    ]
    findings: list[dict] = []
    for check in checks:
        findings.extend(check(root))
    errors = [f for f in findings if f["severity"] == "error"]
    warnings = [f for f in findings if f["severity"] == "warn"]
    return {
        "schemaVersion": SCHEMA_VERSION,
        "root": str(root),
        "passed": not errors,
        "errors": errors,
        "warnings": warnings,
        "counts": {"error": len(errors), "warn": len(warnings)},
    }


def format_report(report: dict) -> str:
    lines = [f"原型自检: {'PASS' if report['passed'] else 'FAIL'}  {report['root']}"]
    for item in report["errors"]:
        lines.append(f"  - ERROR [{item['rule']}] {item['message']}" + (f"（{item['path']}）" if item.get("path") else ""))
    for item in report["warnings"]:
        lines.append(f"  - WARN  [{item['rule']}] {item['message']}" + (f"（{item['path']}）" if item.get("path") else ""))
    if report["passed"] and not report["warnings"]:
        lines.append("  未发现问题")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="原型自检（资源/外壳/卡片/关联系统/投影/样式/缓存）")
    parser.add_argument("root", nargs="?", default=".", help="原型项目根目录")
    parser.add_argument("--json", action="store_true", help="输出 JSON")
    parser.add_argument("--strict", action="store_true", help="有 error 时返回 1")
    args = parser.parse_args(argv)

    root = Path(args.root).expanduser().resolve()
    if not root.is_dir():
        print(f"目标目录不存在：{root}", file=sys.stderr)
        return 2
    report = run(root)
    print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else format_report(report))
    if args.strict:
        return 0 if report["passed"] else 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
