#!/usr/bin/env python3
"""Mock Server 生成器：字段表 → 可直接跑的 Node 服务（零依赖）。

用法：
  python3 mock_server.py --project ./原型            # 生成 mock/server.js 与数据
  python3 mock_server.py --project ./原型 --run      # 生成并前台启动

产出 mock/：
  server.js            零依赖 Node HTTP 服务（GET/POST /api/<service>、/health）
  data.generated.json  按字段类型生成的样例数据
  README.md            启动方式与接口清单

设计取舍：不引入 json-server / prism 依赖，保证任何机器 node 一装就能跑；
数据按字段类型生成（枚举取首值、金额两位小数、布尔真假交替）。
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

OUT = Path("mock")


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


def enum_values(row: list[str]) -> list[str]:
    for cell in row[7:10]:
        if "/" in cell and not cell.startswith("none"):
            return [v.strip() for v in cell.split("/") if v.strip()]
    return []


def infer_kind(name: str, definition: str) -> str:
    text = name + definition
    if any(k in text for k in ("金额", "余额", "应付", "优惠", "净额", "价格")):
        return "money"
    if any(k in text for k in ("数量", "次数", "人数", "张数", "库存")):
        return "int"
    if any(k in text for k in ("时间", "日期", "截止")):
        return "datetime"
    if any(k in text for k in ("是否", "开关", "启用", "可叠加")):
        return "bool"
    return "string"


def fields(root: Path) -> list[dict]:
    out = []
    for row in rows(read(root / "memory" / "field-map.md"), "FLD-", 6):
        key = re.sub(r"[^a-zA-Z0-9]", "", row[3] if len(row) > 3 else "") or row[0].replace("FLD-", "field")
        name = row[4] if len(row) > 4 else key
        definition = row[5] if len(row) > 5 else ""
        out.append({"key": key, "name": name, "kind": infer_kind(name, definition),
                    "enum": enum_values(row)})
    return out


def services(root: Path) -> list[dict]:
    html = read(root / "related-systems" / "index.html")
    return [{"key": k, "title": t.strip()}
            for k, t in re.findall(r'data-related-system="([^"]+)"[\s\S]*?<h2>([^<]+)</h2>', html)]


def sample(fields: list[dict], index: int) -> dict:
    row = {}
    for f in fields:
        if f["kind"] == "bool":
            row[f["key"]] = index % 2 == 0
        elif f["enum"] and f["kind"] == "string":
            row[f["key"]] = f["enum"][index % len(f["enum"])]
        elif f["kind"] == "money":
            row[f["key"]] = round(100 + index * 37.5, 2)
        elif f["kind"] == "int":
            row[f["key"]] = index + 1
        elif f["kind"] == "datetime":
            row[f["key"]] = f"2026-11-{29 + index % 2:02d} 10:00"
        elif f["kind"] == "bool":
            row[f["key"]] = index % 2 == 0
        else:
            row[f["key"]] = f"示例{f['name']}{index + 1}"
    return row


def build(root: Path) -> dict:
    fs = fields(root)
    svcs = services(root) or [{"key": "config-service", "title": "配置服务"}]
    data = {svc["key"]: [sample(fs, i) for i in range(3)] for svc in svcs}
    return {"fields": fs, "services": svcs, "data": data}


def render_server(payload: dict, port: int) -> str:
    data_json = json.dumps(payload["data"], ensure_ascii=False, indent=2)
    services = [s["key"] for s in payload["services"]]
    return f"""// 由 mock_server.py 生成，零依赖：node mock/server.js
const http = require('http');
const DATA = {data_json};
const SERVICES = {json.dumps(services)};
const PORT = process.env.PORT || {port};

const send = (res, code, body) => {{
  const text = JSON.stringify(body);
  res.writeHead(code, {{ 'Content-Type': 'application/json; charset=utf-8',
                         'Access-Control-Allow-Origin': '*',
                         'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                         'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' }});
  res.end(text);
}};

const server = http.createServer((req, res) => {{
  if (req.method === 'OPTIONS') return send(res, 204, {{}});
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') return send(res, 200, {{ ok: true, services: SERVICES }});
  const match = url.pathname.match(/^\\/api\\/([a-z0-9-]+)$/);
  if (!match) return send(res, 404, {{ code: 404, message: 'not found' }});
  const key = match[1];
  if (!SERVICES.includes(key)) return send(res, 404, {{ code: 404, message: 'unknown service: ' + key }});
  if (req.method === 'GET') return send(res, 200, {{ total: DATA[key].length, items: DATA[key] }});
  if (req.method === 'POST') {{
    let body = '';
    req.on('data', (c) => {{ body += c; }});
    req.on('end', () => {{
      let parsed = {{}};
      try {{ parsed = JSON.parse(body || '{{}}'); }}
      catch (e) {{ return send(res, 400, {{ code: 400, message: 'invalid json', field: '' }}); }}
      DATA[key].unshift(parsed);
      return send(res, 200, {{ ok: true, item: parsed }});
    }});
    return;
  }}
  send(res, 405, {{ code: 405, message: 'method not allowed' }});
}});

server.listen(PORT, () => console.log('mock server on http://127.0.0.1:' + PORT));
"""


def render_readme(payload: dict, port: int) -> str:
    lines = ["# Mock 服务", "", "```bash", "node mock/server.js", f"# 或 PORT=9000 node mock/server.js", "```", "",
             f"默认端口 {port}。", "", "## 接口", "", "| 方法 | 路径 | 说明 |", "| --- | --- | --- |",
             "| GET | /health | 健康检查，返回服务清单 |"]
    for svc in payload["services"]:
        lines.append(f"| GET | /api/{svc['key']} | {svc['title']}列表 |")
        lines.append(f"| POST | /api/{svc['key']} | {svc['title']}提交（写入内存） |")
    lines += ["", "## 字段与样例", "", "| 字段 | 名称 | 类型 | 枚举 |", "| --- | --- | --- | --- |"]
    for f in payload["fields"]:
        lines.append(f"| {f['key']} | {f['name']} | {f['kind']} | {'/'.join(f['enum']) or '—'} |")
    lines += ["", "## 注意", "",
              "- 数据存在内存里，重启即还原；",
              "- 这是**联调用的假数据**，不要拿来验证业务规则；",
              "- 真实错误码、分页、鉴权由后端实现，这里只覆盖正常路径。", ""]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="生成/启动 Mock 服务")
    ap.add_argument("--project", required=True)
    ap.add_argument("--port", type=int, default=4010)
    ap.add_argument("--run", action="store_true", help="生成后前台启动（需 node）")
    args = ap.parse_args(argv)
    root = Path(args.project).expanduser().resolve()
    if not root.is_dir():
        print(f"目录不存在：{root}")
        return 2
    payload = build(root)
    out = root / OUT
    out.mkdir(parents=True, exist_ok=True)
    (out / "server.js").write_text(render_server(payload, args.port), encoding="utf-8")
    (out / "data.generated.json").write_text(json.dumps(payload["data"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out / "README.md").write_text(render_readme(payload, args.port), encoding="utf-8")
    print(f"Mock 服务已生成：{out}/server.js（服务 {len(payload['services'])} 个，字段 {len(payload['fields'])} 个，端口 {args.port}）")
    if args.run:
        return subprocess.call(["node", str(out / "server.js")], cwd=root)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
