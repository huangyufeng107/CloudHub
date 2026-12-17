#!/usr/bin/env python3
"""`tools/build_docs.py` 的稳定入口。

真正的渲染器在 `skill-library/doc-generator/scripts/build_docs.py`：模板与脚本放在同一个
技能目录里，才能被独立分发、独立预览、独立替换；项目 `tools/` 下只保留这条固定路径。

本文件不实现任何逻辑，只做定位与转发，保证以下三种布局都能跑：
  1. 仓库内：      02_prototype-loop/orchestrator/scripts/build_docs.py
  2. 生成项目：    <project>/tools/build_docs.py
  3. 运行副本：    <project>/tools/prototype-loop-orchestrator/orchestrator/scripts/build_docs.py
"""

from __future__ import annotations

import runpy
import sys
from pathlib import Path


def find_implementation() -> Path | None:
    here = Path(__file__).resolve().parent
    candidates = [
        # 1) 仓库内：orchestrator/scripts -> skill-library/doc-generator/scripts
        here.parent.parent / "skill-library" / "doc-generator" / "scripts" / "build_docs.py",
        # 2) 生成项目：tools/ -> tools/prototype-loop-orchestrator/skill-library/...
        here / "prototype-loop-orchestrator" / "skill-library" / "doc-generator" / "scripts" / "build_docs.py",
        # 3) 运行副本：tools/prototype-loop-orchestrator/orchestrator/scripts -> 同级 skill-library
        here.parent / "prototype-loop-orchestrator" / "skill-library" / "doc-generator" / "scripts" / "build_docs.py",
        # 4) 兜底：同级 skill-library（非常规布局）
        here.parent / "skill-library" / "doc-generator" / "scripts" / "build_docs.py",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None




def main() -> int:
    implementation = find_implementation()
    if implementation is None:
        print(
            "找不到 doc-generator 实现：skill-library/doc-generator/scripts/build_docs.py 缺失。"
            "请同步完整技能包（create_project.py --sync-runtime）。",
            file=sys.stderr,
        )
        return 2
    sys.argv[0] = str(implementation)
    runpy.run_path(str(implementation), run_name="__main__")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
