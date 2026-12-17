#!/usr/bin/env python3
"""验收用例生成器：把验收表变成可执行的 Playwright 用例。

产出：
  docs/tests/acceptance-plan.md   每条验收：类型 / 目标页面 / 断言要点（人工确认用）
  tests/e2e/acceptance.spec.js    可执行的 Playwright 用例，标题带 AC 编号
  tests/e2e/README.md             怎么跑

两条底线：
  1. 不许假通过——页面打不开、元素为空、文案对不上，都必须 fail；
  2. 半自动——生成后先看 plan.md 确认断言，再进回归集。
"""

from __future__ import annotations

import argparse
import json
import re
from datetime import datetime
from pathlib import Path

OUT_DOCS = Path("docs") / "tests"
OUT_TESTS = Path("tests") / "e2e"

QUOTED = re.compile(r"[「『“\"]([^」』”\"]{2,20})[」』”\"]")


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def rows(text: str, prefix: str, min_cells: int = 2) -> list[list[str]]:
    out = []
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < min_cells or not any(c.startswith(prefix) for c in cells):
            continue
        out.append(cells)
    return out


def surfaces(root: Path) -> list[dict]:
    config = read(root / "config" / "surfaces.js")
    pages = []
    for key, label, mode, menu in re.findall(
            r"key:\s*'([^']+)'[^}]*?label:\s*'([^']+)'[^}]*?mode:\s*'([^']+)'[\s\S]*?menu:\s*\[([\s\S]*?)\]", config):
        for pkey, plabel in re.findall(r"key:\s*'([^']+)'[^}]*?label:\s*'([^']+)'", menu):
            pages.append({"surface": key, "surfaceLabel": label, "mode": mode,
                          "key": pkey, "label": plabel})
    return pages


def classify(requirement: str) -> str:
    if re.search(r"拦截|不允许|禁止|不能|拒绝|报错", requirement):
        return "拦截类"
    if re.search(r"提示|toast|提醒|文案", requirement):
        return "提示类"
    if re.search(r"等于|一致|合计|净额|汇总|计算|四舍五入", requirement):
        return "数值类"
    if re.search(r"跳转|进入|返回|导航", requirement):
        return "导航类"
    return "渲染类"


def quoted_texts(requirement: str) -> list[str]:
    return QUOTED.findall(requirement)


def pick_page(requirement: str, pages: list[dict]) -> dict | None:
    """按页面标签做最长匹配；匹配不上返回 None（宁可标 TODO 也不硬凑页面）。"""
    best, best_score = None, 0
    for page in pages:
        label = page["label"]
        if not label:
            continue
        if label in requirement:
            return page
        score = 0
        for size in (4, 3, 2):
            for i in range(len(label) - size + 1):
                if label[i:i + size] in requirement:
                    score = max(score, size)
        if score > best_score:
            best, best_score = page, score
    return best if best_score >= 2 else None


def load_page_map(root: Path, custom: str = "") -> dict[str, str]:
    """验收编号 → 页面 key/标签。支持 memory/page-map.md 或 --page-map 指定文件。

    每行：| R-001 | bStat | 备注 |
    """
    path = Path(custom).expanduser() if custom else root / "memory" / "page-map.md"
    if not path.is_file():
        return {}
    mapping: dict[str, str] = {}
    for row in rows(read(path), "R-", 2):
        rid, target = row[0], row[1] if len(row) > 1 else ""
        if target and target not in {"—", "-", "none"}:
            mapping[rid] = target
    return mapping


def resolve_page(target: str, pages: list[dict]) -> dict | None:
    for page in pages:
        if target in {page["key"], page["label"]}:
            return page
    for page in pages:
        if target and (target in page["label"] or page["label"] in target):
            return page
    return None


def build_cases(root: Path, page_map: dict[str, str] | None = None) -> list[dict]:
    acceptance = rows(read(root / "memory" / "acceptance-map.md"), "R-", 6)
    pages = surfaces(root)
    page_map = page_map or {}
    cases = []
    for row in acceptance:
        rid = row[0]
        requirement = row[1] if len(row) > 1 else ""
        source = row[6] if len(row) > 6 else ""
        kind = classify(requirement)
        mapped = page_map.get(rid, "")
        page = resolve_page(mapped, pages) if mapped else None
        source_of_page = "映射" if page else ""
        if not page:
            page = pick_page(requirement, pages)
            source_of_page = "关键词" if page else "未匹配"
        cases.append({
            "id": rid,
            "requirement": requirement,
            "kind": kind,
            "source": source,
            "page": page,
            "pageSource": source_of_page,
            "texts": quoted_texts(requirement) or [requirement[:12]],
        })
    return cases


def render_plan(cases: list[dict], project: str) -> str:
    lines = [f"# {project} · 验收用例计划", "",
             f"生成时间：{datetime.now().strftime('%Y-%m-%d %H:%M')} · 共 {len(cases)} 条", "",
             "| 验收 | 类型 | 目标页面 | 来源 | 断言要点 |", "| --- | --- | --- | --- | --- |"]
    for case in cases:
        page = case["page"]["label"] if case["page"] else "（未匹配，需人工指定）"
        origin = case.get("pageSource") or "未匹配"
        quoted = [x for x in case["texts"] if x != case["requirement"][:12]]
        target = "页面标题" if not quoted else "「" + "」「".join(quoted[:2]) + "」"
        lines.append(f"| {case['id']} | {case['kind']} | {page} | {origin} | 渲染非空 + 出现{target} |")
    lines += ["", "> 先确认这张表的断言是否符合业务，再让它在 CI 里跑。", ""]
    return "\n".join(lines)


SPEC_HEAD = """// 由 acceptance_tests.py 生成，请勿手改；改请改 memory/acceptance-map.md 后重新生成。
// 每条用例标题带验收编号，失败能直接定位到 AC。
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  page.on('console', (msg) => {
    if (msg.type() === 'error') throw new Error('控制台报错: ' + msg.text());
  });
});

"""

SPEC_CASE = """test('[%s] %s', async ({ page }) => {
  await page.goto(%s + '?page=' + %s);
  await page.waitForSelector('#app > *', { timeout: 5000 });
  // 页面必须真的渲染出内容，不能空壳
  const text = await page.locator('#app').innerText();
  expect(text.trim().length, '页面内容为空').toBeGreaterThan(0);
%s});
"""

SPEC_SKIP = """test.skip('[%s] %s', async ({ page }) => {
  // 未在验收里写明可断言的文案，先标 TODO，避免生成"假通过"的断言
  await page.goto(%s + '?page=' + %s);
});
"""


def render_spec(cases: list[dict]) -> str:
    body = SPEC_HEAD
    for case in cases:
        page = case["page"]
        title = case["requirement"].replace("'", "\\'")
        if not page:
            body += SPEC_SKIP % (case["id"], title, json.dumps("index.html", ensure_ascii=False), json.dumps("", ensure_ascii=False))
            continue
        quoted = [t for t in case["texts"] if t != case["requirement"][:12]]
        lines = [f"  await expect(page.locator('#app')).toContainText({json.dumps(page['label'], ensure_ascii=False)});"]
        for text in quoted[:2]:
            lines.append(f"  await expect(page.locator('#app')).toContainText({json.dumps(text, ensure_ascii=False)});")
        if case["kind"] in {"拦截类", "提示类"} and not quoted:
            body += SPEC_SKIP % (case["id"], title, json.dumps("index.html", ensure_ascii=False),
                                 json.dumps(page["key"], ensure_ascii=False))
            continue
        body += SPEC_CASE % (case["id"], title, json.dumps("index.html", ensure_ascii=False),
                             json.dumps(page["key"], ensure_ascii=False), "\n".join(lines) + "\n")
    return body


def render_readme(project: str) -> str:
    return f"""# {project} · 验收用例

由 `tools/acceptance_tests.py` 生成，**不要手改**：改断言请改 `memory/acceptance-map.md` 后重新生成。

## 运行

```bash
npm i -D @playwright/test
npx playwright install chromium
npx playwright test tests/e2e/acceptance.spec.js
```

## 约定

- 用例标题形如 `[R-001] xxx`，失败时直接对应验收编号；
- 页面必须渲染出内容，空壳直接 fail；
- 控制台有 error 直接 fail（避免"看起来过了"）。
"""


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="生成验收用例（Playwright）")
    ap.add_argument("--project", required=True)
    ap.add_argument("--page-map", default="", help="验收编号→页面的映射文件")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}")
        return 2
    page_map = load_page_map(root, args.page_map)
    cases = build_cases(root, page_map)
    if not (root / "memory" / "page-map.md").is_file():
        template = ["# 验收 → 页面映射（填写后重新生成，可显著减少 TODO）", "",
                    "| 验收 | 页面 key 或名称 | 备注 |", "| --- | --- | --- |"]
        for case in cases:
            template.append(f"| {case['id']} |  |  |")
        (root / "memory" / "page-map.md").write_text("\n".join(template) + "\n", encoding="utf-8")
    project = root.name
    (root / OUT_DOCS).mkdir(parents=True, exist_ok=True)
    (root / OUT_TESTS).mkdir(parents=True, exist_ok=True)
    (root / OUT_DOCS / "acceptance-plan.md").write_text(render_plan(cases, project), encoding="utf-8")
    (root / OUT_TESTS / "acceptance.spec.js").write_text(render_spec(cases), encoding="utf-8")
    (root / OUT_TESTS / "README.md").write_text(render_readme(project), encoding="utf-8")
    if args.json:
        print(json.dumps(cases, ensure_ascii=False, indent=2))
    else:
        kinds: dict[str, int] = {}
        for case in cases:
            kinds[case["kind"]] = kinds.get(case["kind"], 0) + 1
        summary = "、".join(f"{k} {v}" for k, v in sorted(kinds.items()))
        print(f"验收用例已生成：{len(cases)} 条（{summary}）→ {OUT_TESTS}/acceptance.spec.js")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
