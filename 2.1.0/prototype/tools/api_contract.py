#!/usr/bin/env python3
"""契约生成器：字段表 + 服务契约 → OpenAPI / TypeScript 类型 / 请求封装。

用法：
  python3 api_contract.py --project ./原型

产出 docs/api/：
  openapi.yaml     接口定义（按服务分组，schema 来自字段表）
  types.ts         TypeScript 接口与通用类型
  api.ts           fetch 封装，按接口生成函数
  README.md        推断假设与待确认项（⚠️ 标记）

设计取舍：字段表没有显式类型列，类型由字段名与说明推断，
每条推断都写进 README，避免"生成的类型悄悄错了"。
"""

from __future__ import annotations

import argparse
import json
import re
from datetime import datetime
from pathlib import Path

OUT = Path("docs") / "api"

MONEY = ("金额", "余额", "费用", "价格", "应付", "优惠", "净额", "充值", "消费", "退款金额")
COUNT = ("数量", "次数", "人数", "张数", "条数", "笔数", "库存")
DATE = ("时间", "日期", "at", "At", "截止", "开始")
BOOL = ("是否", "开关", "启用", "可叠加", "允许")
ENUM_HINT = ("状态", "类型", "等级", "级别", "方式", "种类")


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


def to_pascal(text: str) -> str:
    ascii_part = re.sub(r"[^a-zA-Z0-9]+", " ", text).strip()
    if not ascii_part:
        return "Item"
    return "".join(part.capitalize() for part in ascii_part.split())


def infer_type(name: str, definition: str, format_hint: str) -> tuple[str, str, bool]:
    """返回 (tsType, openapiType, inferred)。"""
    text = f"{name}{definition}{format_hint}"
    if any(h in name for h in BOOL):
        return "boolean", "boolean", True
    if any(h in text for h in MONEY):
        return "number", "number", True
    if any(h in text for h in COUNT):
        return "number", "integer", True
    if any(h in text for h in DATE):
        return "string", "string", True
    if any(h in text for h in ENUM_HINT):
        return "string", "string", True
    return "string", "string", False


def enum_values(row: list[str]) -> list[str]:
    for cell in row[7:10]:
        if "/" in cell and not cell.startswith("none"):
            return [v.strip() for v in cell.split("/") if v.strip()]
    return []


def field_models(root: Path) -> list[dict]:
    models = []
    for row in rows(read(root / "memory" / "field-map.md"), "FLD-", 6):
        fid = row[0]
        name = row[4] if len(row) > 4 else fid
        definition = row[5] if len(row) > 5 else ""
        format_hint = row[7] if len(row) > 7 else ""
        used_in = row[11] if len(row) > 11 else ""
        ts_type, api_type, inferred = infer_type(name, definition, format_hint)
        raw_key = row[3] if len(row) > 3 else ""
        key = re.sub(r"[^a-zA-Z0-9]", "", raw_key)
        if not key or not key[0].isalpha():
            key = fid.replace("FLD-", "field")
        models.append({
            "id": fid, "key": key, "name": name, "definition": definition,
            "tsType": ts_type, "apiType": api_type, "inferred": inferred,
            "enum": enum_values(row), "usedIn": used_in,
        })
    return models


def services(root: Path) -> list[dict]:
    html = read(root / "related-systems" / "index.html")
    out = []
    for key, title in re.findall(r'data-related-system="([^"]+)"[\s\S]*?<h2>([^<]+)</h2>', html):
        out.append({"key": key, "title": title.strip()})
    return out


def render_openapi(models: list[dict], svcs: list[dict]) -> str:
    props = []
    required = []
    for m in models:
        key = m["key"]
        if m["apiType"] == "integer":
            spec = f"    {key}:\n      type: integer\n"
        elif m["apiType"] == "number":
            spec = f"    {key}:\n      type: number\n      format: double\n"
        elif m["apiType"] == "boolean":
            spec = f"    {key}:\n      type: boolean\n"
        else:
            spec = f"    {key}:\n      type: string\n"
            if m["enum"] and m["tsType"] == "string":
                spec += "      enum:\n" + "".join(f"        - {v}\n" for v in m["enum"])
        spec += f"      description: \"{m['name']}：{m['definition'][:40] or '—'}\"\n"
        props.append(spec)
        required.append(f"    - {key}\n")

    paths = []
    for svc in svcs or [{"key": "config-service", "title": "配置服务"}]:
        paths.append(f"  /api/{svc['key']}:\n"
                     f"    get:\n      summary: {svc['title']}查询\n      operationId: get_{svc['key'].replace('-', '_')}\n"
                     f"      responses:\n        '200':\n          description: OK\n"
                     f"          content:\n            application/json:\n              schema:\n"
                     f"                $ref: '#/components/schemas/Record'\n"
                     f"    post:\n      summary: {svc['title']}提交\n      operationId: post_{svc['key'].replace('-', '_')}\n"
                     f"      requestBody:\n        required: true\n        content:\n"
                     f"          application/json:\n            schema:\n"
                     f"              $ref: '#/components/schemas/Record'\n"
                     f"      responses:\n        '200':\n          description: OK\n")

    return ("openapi: 3.0.3\n"
            "info:\n  title: 原型接口契约\n  version: 0.1.0\n"
            f"  description: 由 api_contract.py 生成于 {datetime.now():%Y-%m-%d %H:%M}\n"
            "paths:\n" + "".join(paths) +
            "components:\n  schemas:\n    Record:\n      type: object\n"
            "      properties:\n" + "".join(props) +
            "      required:\n" + "".join(required) +
            "    Error:\n      type: object\n      properties:\n"
            "        code:\n          type: integer\n        message:\n          type: string\n"
            "        field:\n          type: string\n")


def render_types(models: list[dict]) -> str:
    lines = ["// 由 api_contract.py 生成，请勿手改。", "",
             "export interface ApiError { code: number; message: string; field?: string; }",
             "export interface Page<T> { total: number; items: T[]; }", "",
             "export interface RecordItem {"]
    for m in models:
        key = m["key"]
        if m["enum"] and m["tsType"] == "string":
            union = " | ".join(f"'{v}'" for v in m["enum"])
            lines.append(f"  /** {m['name']}：{m['definition'][:40] or '—'} */")
            lines.append(f"  {key}: {union};")
        else:
            lines.append(f"  /** {m['name']}：{m['definition'][:40] or '—'} */")
            lines.append(f"  {key}: {m['tsType']};")
    lines += ["}", ""]
    return "\n".join(lines)


def render_api(svcs: list[dict]) -> str:
    lines = ["// 由 api_contract.py 生成，请勿手改。",
             "import type { RecordItem, ApiError } from './types';", "",
             "const BASE = '/api';", "",
             "async function request<T>(path: string, init?: RequestInit): Promise<T> {",
             "  const res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...init });",
             "  if (!res.ok) {",
             "    const err = (await res.json().catch(() => ({ code: res.status, message: res.statusText }))) as ApiError;",
             "    throw err;",
             "  }",
             "  return (await res.json()) as T;",
             "}", ""]
    for svc in svcs or [{"key": "config-service", "title": "配置服务"}]:
        camel = "".join(p.capitalize() if i else p for i, p in enumerate(re.split(r"[-_]", svc["key"])))
        lines += [f"/** {svc['title']} */",
                  f"export const get{camel[0].upper() + camel[1:]} = () => request<RecordItem>('/{svc['key']}');",
                  f"export const post{camel[0].upper() + camel[1:]} = (body: RecordItem) =>",
                  f"    request<RecordItem>('/{svc['key']}', {{ method: 'POST', body: JSON.stringify(body) }});", ""]
    return "\n".join(lines)


def render_readme(models: list[dict], svcs: list[dict]) -> str:
    inferred = [m for m in models if m["inferred"]]
    lines = ["# 接口契约产物", "",
             f"由 `tools/api_contract.py` 生成于 {datetime.now():%Y-%m-%d %H:%M}。", "",
             "| 文件 | 用途 |", "| --- | --- |",
             "| `openapi.yaml` | 接口定义，可导入 Apifox / Postman / 代码生成器 |",
             "| `types.ts` | TypeScript 类型 |",
             "| `api.ts` | fetch 封装 |", "",
             f"## 覆盖情况", "",
             f"- 字段 {len(models)} 个（其中 {len(inferred)} 个类型是推断的，见下）",
             f"- 服务 {len(svcs)} 个：{('、'.join(s['title'] for s in svcs) if svcs else '（未在关联系统页找到，已生成示例）')}",
             "", "## ⚠️ 推断的类型（需研发确认）", ""]
    if inferred:
        lines += ["| 字段 | 名称 | 推断类型 | 依据 |", "| --- | --- | --- | --- |"]
        for m in inferred:
            lines.append(f"| {m['id']} | {m['name']} | {m['tsType']} | 字段名/说明关键词 |")
    else:
        lines.append("无。")
    lines += ["", "## 未覆盖", "",
              "- 分页入参、筛选条件、鉴权头：这些不在字段表里，需要研发按项目约定补；",
              "- 金额统一用 number，若要求精度请改成 string（两位小数）；",
              "- 生成的接口路径为 `/api/<服务key>`，与真实网关前缀可能不同。", ""]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="生成 OpenAPI / TS 类型 / 请求封装")
    ap.add_argument("--project", required=True)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}")
        return 2
    models = field_models(root)
    svcs = services(root)
    out = root / OUT
    out.mkdir(parents=True, exist_ok=True)
    (out / "openapi.yaml").write_text(render_openapi(models, svcs), encoding="utf-8")
    (out / "types.ts").write_text(render_types(models), encoding="utf-8")
    (out / "api.ts").write_text(render_api(svcs), encoding="utf-8")
    (out / "README.md").write_text(render_readme(models, svcs), encoding="utf-8")
    if args.json:
        print(json.dumps({"fields": models, "services": svcs}, ensure_ascii=False, indent=2))
    else:
        print(f"接口契约已生成：字段 {len(models)} · 服务 {len(svcs)} → {out}/")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
