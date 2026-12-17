#!/usr/bin/env python3
"""Loopback-only, standard-library HTTP server for the local verification app.

Default CLI: python3 src/server.py --port 8788 (complete platform 2.2.0).
Legacy-only CLI: python3 src/server.py --legacy --port 8787.
The make_server factory remains the schema-1 compatibility test fixture.
No production server or real integrations are provided.
"""
from __future__ import annotations

import argparse
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import sqlite3
import sys
from urllib.parse import unquote, urlsplit

try:
    from .database import ROOT, dump
    from .service import APIError, Service
except ImportError:
    from database import ROOT, dump
    from service import APIError, Service

COOKIE_NAME = 'cloud_session'
MAX_BODY = 1024 * 1024


class CloudHTTPServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, address, service):
        self.service = service
        self.static_root = (ROOT / 'src' / 'static').resolve()
        super().__init__(address, Handler)


class Handler(BaseHTTPRequestHandler):
    server_version = 'CloudLocal/2.1.1'
    sys_version = ''
    protocol_version = 'HTTP/1.1'
    max_body = MAX_BODY

    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def log_message(self, fmt, *args):
        # Do not log request bodies, query strings, credentials, or cookies.
        sys.stderr.write(f'{self.address_string()} {self.command} {urlsplit(self.path).path[:100]}\n')

    def _headers(self, status, content_type, size, replacement=None):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(size))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'same-origin')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; frame-src 'self' data: blob:; connect-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'")
        if replacement is not None:
            value = f'{COOKIE_NAME}={replacement}; Path=/; HttpOnly; SameSite=Strict'
            if not replacement:
                value += '; Max-Age=0'
            self.send_header('Set-Cookie', value)
        self.end_headers()

    def _json(self, status, value, replacement=None):
        data = dump(value).encode('utf-8')
        self._headers(status, 'application/json; charset=utf-8', len(data), replacement)
        if self.command != 'HEAD':
            self.wfile.write(data)

    def _guard(self):
        host = self.headers.get('Host', '')
        try:
            parsed = urlsplit('http://' + host)
            port = parsed.port or 80
        except ValueError:
            raise APIError(400, 'INVALID_HOST', 'Host不合法')
        if parsed.hostname not in ('127.0.0.1', 'localhost') or port != self.server.server_port or parsed.username or parsed.password:
            raise APIError(403, 'INVALID_HOST', '仅允许本地同源访问')
        origin = self.headers.get('Origin')
        if origin and origin not in ('http://' + host,):
            raise APIError(403, 'CROSS_ORIGIN', '拒绝跨源请求')
        if self.headers.get('Sec-Fetch-Site') == 'cross-site':
            raise APIError(403, 'CROSS_ORIGIN', '拒绝跨站请求')

    def _token(self):
        jar = cookies.SimpleCookie()
        try:
            jar.load(self.headers.get('Cookie', ''))
        except cookies.CookieError:
            return None
        return jar[COOKIE_NAME].value if COOKIE_NAME in jar else None

    def _body(self):
        if self.headers.get('Transfer-Encoding'):
            raise APIError(400, 'INVALID_BODY', '不支持传输编码')
        raw_length = self.headers.get('Content-Length', '0')
        if not raw_length.isdigit() or int(raw_length) > self.max_body:
            raise APIError(400, 'INVALID_BODY', '请求体过大或长度不合法')
        length = int(raw_length)
        content_type = self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower()
        if content_type != 'application/json':
            raise APIError(400, 'INVALID_CONTENT_TYPE', '请使用application/json请求')
        data = self.rfile.read(length)
        try:
            result = json.loads(data.decode('utf-8'), parse_constant=lambda value: (_ for _ in ()).throw(ValueError('nonfinite')))
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError, RecursionError):
            raise APIError(400, 'INVALID_JSON', 'JSON请求不合法')
        if not isinstance(result, dict):
            raise APIError(400, 'INVALID_JSON', 'JSON请求必须为对象')
        return result

    def _static(self):
        raw = unquote(urlsplit(self.path).path)
        if '\x00' in raw or '\\' in raw:
            raise APIError(404, 'NOT_FOUND', '资源不存在')
        relative = 'index.html' if raw == '/' else raw.lstrip('/')
        if relative.startswith('static/'):
            relative = relative[len('static/'):]
        target = (self.server.static_root / relative).resolve()
        try:
            target.relative_to(self.server.static_root)
        except ValueError:
            raise APIError(404, 'NOT_FOUND', '资源不存在')
        if not target.is_file() or target.suffix.lower() not in {'.html', '.js', '.css', '.svg', '.png', '.jpg', '.jpeg', '.ico', '.webp', '.woff', '.woff2', '.json', '.md', '.txt', '.csv'}:
            raise APIError(404, 'NOT_FOUND', '资源不存在')
        data = target.read_bytes()
        content_type = mimetypes.guess_type(str(target))[0] or 'application/octet-stream'
        if target.suffix.lower() in {'.html', '.js', '.css', '.svg', '.json', '.md', '.txt', '.csv'}:
            content_type += '; charset=utf-8'
        self._headers(200, content_type, len(data))
        if self.command != 'HEAD':
            self.wfile.write(data)

    def _run(self):
        try:
            self._guard()
            if urlsplit(self.path).path.startswith('/api/'):
                body = self._body() if self.command in ('POST', 'PUT', 'DELETE', 'PATCH') else None
                status, result, replacement = self.server.service.handle(self.command, self.path, body, token=self._token())
                self._json(status, result, replacement)
            elif self.command in ('GET', 'HEAD'):
                self._static()
            else:
                raise APIError(404, 'NOT_FOUND', '接口不存在')
        except APIError as error:
            self._json(error.status, error.as_json())
        except sqlite3.IntegrityError:
            self._json(409, dict(error=dict(code='DATA_CONFLICT', message='数据已变化或存在引用冲突，请刷新核对')))
        except sqlite3.OperationalError:
            self._json(409, dict(error=dict(code='DATABASE_UNAVAILABLE', message='本地数据库暂不可用，请稍后重试')))
        except (TypeError, ValueError, OverflowError, RecursionError):
            self._json(422, dict(error=dict(code='VALIDATION_ERROR', message='请求数据类型、长度或范围不合法')))
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception:
            # Never send stack traces, SQL, paths, or secret request data to clients.
            self._json(500, dict(error=dict(code='INTERNAL_ERROR', message='本地服务异常；未宣称操作完成')))
        finally:
            # Closing avoids unread malformed request bodies becoming another request.
            self.close_connection = True

    do_GET = _run
    do_HEAD = _run
    do_POST = _run
    do_PUT = _run
    do_DELETE = _run
    do_PATCH = _run
    do_OPTIONS = _run


def make_server(host='127.0.0.1', port=8787, db_path=None):
    if host not in ('127.0.0.1', 'localhost'):
        raise ValueError('此本地验证工程只允许监听127.0.0.1')
    return CloudHTTPServer(('127.0.0.1', int(port)), Service(db_path))


def legacy_main():
    parser = argparse.ArgumentParser(description='旧版兼容验证服务2.1.1（非完整平台；所有集成模拟）')
    parser.add_argument('--port', type=int, default=8787)
    parser.add_argument('--db', default=None)
    args = parser.parse_args()
    server = make_server(port=args.port, db_path=args.db)
    if server.service.database.initial_passphrase is not None:
        print('首次创建本地库，四个演示账号的随机初始口令（仅显示一次）：' + server.service.database.initial_passphrase, flush=True)
        server.service.database.initial_passphrase = None
    print(f'Cloud local verification 2.1.1 http://127.0.0.1:{server.server_port} (all integrations simulated)', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


def main():
    if '--legacy' in sys.argv:
        sys.argv.remove('--legacy')
        return legacy_main()
    try:
        from .platform_server import main as platform_main
    except ImportError:
        from platform_server import main as platform_main
    return platform_main()


if __name__ == '__main__':
    main()
