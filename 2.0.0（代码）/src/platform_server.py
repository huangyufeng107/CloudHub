#!/usr/bin/env python3
"""2.2.0 local full-platform entry; independent database, cookie, and static root."""
from __future__ import annotations
import argparse
import errno
from http import cookies
from http.server import ThreadingHTTPServer
from pathlib import Path
import re
import sqlite3
from urllib.parse import urlsplit,unquote

try:
    from .database import ROOT
    from .server import Handler
    from .service import APIError
    from .platform_service import PlatformService,VERSION
except ImportError:
    from database import ROOT
    from server import Handler
    from service import APIError
    from platform_service import PlatformService,VERSION

COOKIE_NAME='cloud_platform_v2'


class PlatformHandler(Handler):
    server_version='CloudLocal/'+VERSION
    max_body=16*1024*1024

    def _token(self):
        jar=cookies.SimpleCookie()
        try:jar.load(self.headers.get('Cookie',''))
        except cookies.CookieError:return None
        return jar[COOKIE_NAME].value if COOKIE_NAME in jar else None

    def _headers(self,status,content_type,size,replacement=None,extra_headers=None):
        self.send_response(status)
        for key,value in {'Content-Type':content_type,'Content-Length':str(size),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; frame-src 'self' data: blob:; connect-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'"}.items():self.send_header(key,value)
        if replacement is not None:
            value=f'{COOKIE_NAME}={replacement}; Path=/; HttpOnly; SameSite=Strict'
            if not replacement:value+='; Max-Age=0'
            self.send_header('Set-Cookie',value)
        for key,value in (extra_headers or {}).items():self.send_header(key,value)
        self.end_headers()

    def _platform_read(self):
        path=urlsplit(self.path).path
        match=re.fullmatch(r'/api/platform/call-records/([^/]+)/recording',path)
        if not match:return super()._run()
        try:
            self._guard()
            data=self.server.service.recording_bytes(unquote(match[1]),self._token())
            status=200;headers={'Accept-Ranges':'bytes','X-Audio-Provenance':'synthetic-local-tone-not-customer-recording'}
            selected=data
            if self.headers.get('Range'):
                ranges=re.fullmatch(r'bytes=(\d*)-(\d*)',self.headers['Range'])
                if not ranges or not any(ranges.groups()) or any(len(v)>20 for v in ranges.groups()):raise APIError(416,'INVALID_RANGE','音频范围不合法')
                start=int(ranges[1]) if ranges[1] else max(0,len(data)-int(ranges[2]))
                end=min(int(ranges[2]),len(data)-1) if ranges[1] and ranges[2] else len(data)-1
                if start>=len(data) or start>end:raise APIError(416,'INVALID_RANGE','音频范围超出长度')
                selected=data[start:end+1];status=206;headers['Content-Range']=f'bytes {start}-{end}/{len(data)}'
            self._headers(status,'audio/wav',len(selected),extra_headers=headers)
            if self.command!='HEAD':self.wfile.write(selected)
        except APIError as error:self._json(error.status,error.as_json())
        except (BrokenPipeError,ConnectionResetError):pass
        except sqlite3.Error:self._json(409,dict(error=dict(code='DATABASE_UNAVAILABLE',message='本地数据库暂不可用')))
        except (ValueError,OverflowError):self._json(416,dict(error=dict(code='INVALID_RANGE',message='音频范围不合法')))
        except Exception:self._json(500,dict(error=dict(code='INTERNAL_ERROR',message='本地媒体服务异常；未声称取得真实录音')))
        finally:self.close_connection=True

    do_GET=_platform_read
    do_HEAD=_platform_read


class PlatformHTTPServer(ThreadingHTTPServer):
    daemon_threads=True
    allow_reuse_address=True

    def __init__(self,address,service):
        self.service=service
        self.static_root=(ROOT/'src'/'platform_static').resolve()
        super().__init__(address,PlatformHandler)


def _is_ai_simulation_db(path):
    try:
        with sqlite3.connect(path.as_uri()+'?mode=ro',uri=True) as db:
            row=db.execute('SELECT mode FROM local_ai_simulation WHERE marker=1').fetchone()
            return row == ('cloud-nurture-ai-simulation',)
    except sqlite3.Error:
        return False


def make_server(host='127.0.0.1',port=8788,db_path=None,*,ai_integration_demo=False,resume_ai_simulation=False):
    if host not in ('127.0.0.1','localhost'):raise ValueError('此本地平台只允许监听127.0.0.1')
    if resume_ai_simulation and not ai_integration_demo:
        raise ValueError('恢复模拟库只能与 --demo-ai 一起使用')
    path=Path(db_path).expanduser().resolve() if db_path is not None else None
    if ai_integration_demo and (path is None or (path.exists() and not
            (resume_ai_simulation and _is_ai_simulation_db(path)))):
        raise ValueError('AI 外呼须使用全新独立库，或用 --resume-demo-ai 打开有模拟标识的旧模拟库')
    # Bind before creating a new random-password database. A busy port must not
    # consume the one-time passphrase before the CLI has a chance to show it.
    server=PlatformHTTPServer(('127.0.0.1',int(port)),None)
    try:
        server.service=PlatformService(db_path)
        server.service.ai_integration_demo=ai_integration_demo
        if ai_integration_demo:
            with server.service.database.transaction() as db:
                db.execute('CREATE TABLE IF NOT EXISTS local_ai_simulation(marker INTEGER PRIMARY KEY CHECK(marker=1),mode TEXT NOT NULL)')
                db.execute("INSERT OR IGNORE INTO local_ai_simulation VALUES (1,'cloud-nurture-ai-simulation')")
    except BaseException:
        server.server_close()
        raise
    return server


def main():
    parser=argparse.ArgumentParser(description='统一外呼完整本地平台2.2.0（所有供方集成模拟）')
    parser.add_argument('--port',type=int,default=8788)
    parser.add_argument('--db',default=None)
    parser.add_argument('--demo-ai',action='store_true',help='启用模拟 AI 外呼验证，须指定全新的 --db')
    parser.add_argument('--resume-demo-ai',action='store_true',help='重用带模拟标识的 AI 演示库')
    args=parser.parse_args()
    try:server=make_server(port=args.port,db_path=args.db,ai_integration_demo=args.demo_ai,resume_ai_simulation=args.resume_demo_ai)
    except OSError as error:
        if error.errno == errno.EADDRINUSE:
            parser.exit(2,f'启动失败：本机端口 {args.port} 已被占用。请确认占用者后关闭原进程，或用 --port 指定未占用端口。本次未打开数据库。\n')
        parser.exit(2,'启动失败：'+str(error)+'\n')
    except (RuntimeError,ValueError) as error:
        parser.exit(2,'启动失败：'+str(error)+'\n旧版仍使用原库；不要把旧库指定给本版本。\n')
    initial=server.service.database.initial_passphrase
    if initial is not None:
        print('首次新建2.2.0独立库，super/admin/operator/agent/other初始口令（仅显示一次）：'+initial,flush=True)
        server.service.database.initial_passphrase=None
    print(f'统一外呼 {VERSION} http://127.0.0.1:{server.server_port} · 独立schema2 · 供方/电话仅本地模拟 · 待人工验收',flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()


if __name__=='__main__':main()
