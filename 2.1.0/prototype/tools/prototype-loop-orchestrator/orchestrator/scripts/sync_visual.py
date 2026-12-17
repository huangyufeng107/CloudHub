#!/usr/bin/env python3
"""把模板里的视觉层同步到已有项目（解决「项目与模板漂移」）。

只做追加/覆盖共享层，不动项目自己的业务样式与页面代码：

  覆盖：assets/css/{global,components,workbench,version-history}.css
  追加：assets/css/app.css 里 `visual-spec v1.0` 之后的基础设施块
  补建：assets/js/a11y.js，并在 index.html 引入

用法：python3 tools/sync_visual.py <项目根目录> [--dry-run]
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

SHARED_CSS = ("global.css", "components.css", "workbench.css", "version-history.css")
MARKER = "/* ===== visual-spec v1.0：业务组件（对齐 DccLead） ===== */"


def template_dir(root: Path) -> Path:
    # 项目内常带一份运行副本，优先用它；其次向上找技能包
    candidates = [
        root / "tools" / "prototype-loop-orchestrator" / "skill-library" / "loop-project-scaffolder" / "assets" / "templates",
        root / "tools" / "prototype-loop-orchestrator" / "assets" / "templates",
    ]
    for candidate in candidates:
        if candidate.is_dir():
            return candidate
    here = Path(__file__).resolve()
    for parent in here.parents:
        candidate = parent / "skill-library" / "loop-project-scaffolder" / "assets" / "templates"
        if candidate.is_dir():
            return candidate
        candidate = parent / "assets" / "templates"
        if candidate.is_dir():
            return candidate
    raise SystemExit("找不到模板目录")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="同步模板视觉层到项目")
    ap.add_argument("root", nargs="?", default=".")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--template", default="", help="显式指定模板目录（默认用项目内运行副本或向上查找）")
    args = ap.parse_args(argv)
    root = Path(args.root).expanduser().resolve()
    tpl = Path(args.template).expanduser().resolve() if args.template else template_dir(root)
    changed: list[str] = []

    for name in SHARED_CSS:
        src = tpl / "assets" / "css" / name
        dst = root / "assets" / "css" / name
        if not src.is_file():
            continue
        if dst.is_file() and dst.read_bytes() == src.read_bytes():
            continue
        changed.append(f"assets/css/{name}")
        if not args.dry_run:
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)

    app_src = (tpl / "assets" / "css" / "app.css").read_text(encoding="utf-8")
    app_dst = root / "assets" / "css" / "app.css"
    current = app_dst.read_text(encoding="utf-8") if app_dst.is_file() else ""
    if MARKER in app_src and MARKER not in current:
        changed.append("assets/css/app.css（追加视觉基础层）")
        if not args.dry_run:
            app_dst.parent.mkdir(parents=True, exist_ok=True)
            block = app_src[app_src.index(MARKER):]
            app_dst.write_text(current.rstrip() + "\n\n" + block, encoding="utf-8")

    a11y_src = tpl / "assets" / "js" / "a11y.js"
    a11y_dst = root / "assets" / "js" / "a11y.js"
    if a11y_src.is_file() and (not a11y_dst.is_file() or a11y_dst.read_bytes() != a11y_src.read_bytes()):
        changed.append("assets/js/a11y.js")
        if not args.dry_run:
            a11y_dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(a11y_src, a11y_dst)

    index = root / "index.html"
    if index.is_file():
        html = index.read_text(encoding="utf-8")
        if "assets/js/a11y.js" not in html:
            changed.append("index.html（引入 a11y.js）")
            if not args.dry_run:
                html = html.replace('<script src="js/common.js"></script>',
                                    '<script src="js/common.js"></script>\n  <script src="assets/js/a11y.js"></script>')
                index.write_text(html, encoding="utf-8")

    print(("将同步" if args.dry_run else "已同步") + f" {len(changed)} 项：" + ("、".join(changed) if changed else "无"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
