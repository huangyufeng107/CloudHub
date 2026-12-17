#!/usr/bin/env python3
"""从项目记忆生成「版本与变更」页的公开投影（未开版也能有内容）。

背景：版本页只认 `版本清单.js`（台账导出的投影）。未开版时页面必然空，
于是每个新项目打开都是空表 + 一句"暂未登记版本"，看起来像坏了。

这里的做法：用 `config/workflow.json` 的当前迭代名当版本标签，用
`memory/change-log.md` 的日期小节当变更条目，生成一份**草稿投影**：

- 它明确标注「草稿（未开版）」，不冒充已批准的版本；
- 真正的台账开版后，`project_versions export-index` 会覆盖这两个文件；
- 页面因此始终有内容：版本号、修订内容、备注、修订人、日期。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone, timedelta
from pathlib import Path

CST = timezone(timedelta(hours=8))
INDEX_JSON = "版本清单.json"
INDEX_JS = "版本清单.js"
DRAFT_VERSION_ID = "VERSION-DRAFT"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace") if path.exists() else ""


def load_json(path: Path) -> dict:
    text = read_text(path)
    if not text.strip():
        return {}
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {}


def iteration_info(root: Path) -> tuple[str, str]:
    workflow = load_json(root / "config" / "workflow.json")
    current = workflow.get("currentIteration") or {}
    label = (current.get("name") or "").strip()
    version_id = (current.get("id") or "").strip() or DRAFT_VERSION_ID
    if not label:
        label = "v1.0.0 原型草稿"
    return version_id, label


def change_entries(root: Path) -> list[dict]:
    """把 change-log 的日期小节转成变更条目；没有就返回空列表。"""
    text = read_text(root / "memory" / "change-log.md")
    entries: list[dict] = []
    current_date = ""
    for line in text.splitlines():
        heading = re.match(r"^##\s+(.+?)\s*$", line)
        if heading:
            current_date = heading.group(1).strip()
            continue
        bullet = re.match(r"^[-*]\s+(.+?)\s*$", line)
        if not bullet:
            continue
        summary = bullet.group(1).strip()
        if len(summary) < 6:
            continue
        entries.append({
            "change_id": f"CHANGE-{len(entries) + 1:03d}",
            "summary": summary[:160],
            "impact_ids": [],
            "status": "proposed",
            "public_pages": [],
            "date": current_date,
        })
    return entries


def build(root: Path) -> dict:
    version_id, label = iteration_info(root)
    changes = change_entries(root)
    stages = [
        {"name": name, "status": "draft", "snapshot_id": None,
         "approvals": {key: {"status": "pending"} for key in keys}}
        for name, keys in (
            ("analysis", ["baseline"]),
            ("product", ["business", "operations"]),
            ("development", ["joint"]),
        )
    ]
    payload = {
        "schema": "project-version-index@1",
        "generated_at": datetime.now(CST).isoformat(timespec="seconds"),
        "project": {"id": "", "name": label},
        "current_version_id": version_id,
        "versions": [{
            "version_id": version_id,
            "label": label + "（草稿，未开版）",
            "stages": stages,
            "changes": changes,
            "snapshots": [],
        }],
    }
    canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    payload["content_id"] = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    return payload


def render_js(payload: dict) -> str:
    data = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    return (
        "/* Generated from project memory (draft projection); "
        "project_versions export-index overrides it after opening a version. */\n"
        "(() => {\n"
        "  'use strict';\n"
        "  const script = document.currentScript;\n"
        "  if (!script || !script.hasAttribute('data-project-version-index')) return;\n"
        "  const data = JSON.parse(" + json.dumps(data, ensure_ascii=False) + ");\n"
        "  Object.defineProperty(window, 'ProjectVersionIndex', {\n"
        "    value: Object.freeze({ schema: 'project-version-script@1', data, content_id: data.content_id }),\n"
        "    writable: false, configurable: false\n"
        "  });\n"
        "})();\n"
    )


def write_projection(root: Path) -> tuple[Path, Path, dict]:
    payload = build(root)
    json_path = root / INDEX_JSON
    js_path = root / INDEX_JS
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    js_path.write_text(render_js(payload), encoding="utf-8")
    return json_path, js_path, payload


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="从项目记忆生成版本与变更页的公开投影（草稿）")
    parser.add_argument("root", nargs="?", default=".", help="原型项目根目录")
    parser.add_argument("--check", action="store_true", help="只校验是否与当前记忆一致")
    args = parser.parse_args(argv)

    root = Path(args.root).expanduser().resolve()
    if not root.is_dir():
        print(f"目标目录不存在：{root}")
        return 2
    # 已经开版的project以台账为准：这里不覆盖正式投影。
    if (root / "project-version.json").exists() and not args.check:
        print("项目已开版（存在 project-version.json），请用 project_versions export-index 更新投影；本次未覆盖。")
        return 3

    expected = build(root)
    json_path = root / INDEX_JSON
    if args.check:
        actual = load_json(json_path)
        same = (actual.get("versions") == expected["versions"]
                and actual.get("current_version_id") == expected["current_version_id"])
        print("版本投影: " + ("一致" if same else "与项目记忆不一致，请重新生成"))
        return 0 if same else 1
    _, _, payload = write_projection(root)
    version = payload["versions"][0]
    print(f"版本投影已生成：{version['label']}，变更 {len(version['changes'])} 条")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
