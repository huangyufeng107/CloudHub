"""Run legacy/full-platform regressions and relocated, credential-safe CLI checks."""
from __future__ import annotations
import argparse
from datetime import datetime, timezone
import hashlib
import http.cookiejar
import json
import os
from pathlib import Path
import queue
import re
import secrets
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def stop_process(process, reader):
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)
    reader.join(timeout=5)
    if process.stdout:
        process.stdout.close()
    assert not reader.is_alive(), 'Owned CLI stdout reader did not stop'


def start_process(source, cwd, password, legacy=False):
    environment = dict(os.environ, CLOUD_DEMO_PASSWORD=password, PYTHONDONTWRITEBYTECODE='1')
    command = [sys.executable, str(source / 'src' / 'server.py'), '--port', '0']
    if legacy:
        command.append('--legacy')
    process = subprocess.Popen(command, cwd=cwd, env=environment, stdout=subprocess.PIPE,
                               stderr=subprocess.DEVNULL, text=True)
    lines = queue.Queue()
    def read_stdout():
        try:
            for line in process.stdout:
                lines.put(line)
        finally:
            lines.put(None)
    reader = threading.Thread(target=read_stdout, daemon=True)
    reader.start()
    try:
        deadline = time.monotonic() + 20
        while True:
            line = lines.get(timeout=max(0.01, deadline-time.monotonic()))
            if line is None:
                raise AssertionError('Relocated CLI stopped before announcing its loopback URL')
            match = re.search(r'http://127\.0\.0\.1:\d+', line)
            if match:
                return process, reader, match.group()
            if time.monotonic() >= deadline:
                raise AssertionError('Relocated CLI startup exceeded its deadline')
    except BaseException:
        stop_process(process, reader)
        raise


def cold_start():
    """No caller runtime is opened: both copies and their databases live in one temp root."""
    results = []
    with tempfile.TemporaryDirectory(prefix='cloud-2.2-cold-') as temporary:
        temporary = Path(temporary).resolve()
        copies = {}
        for legacy in (True, False):
            copied = temporary / ('旧版 compatibility source' if legacy else '新版 relocated source')
            copied.mkdir()
            for relative in ('src', 'db'):
                shutil.copytree(ROOT / relative, copied / relative,
                                ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
            copies[legacy] = copied
            password = secrets.token_urlsafe(24)
            process, reader, base = start_process(copied, temporary, password, legacy)
            try:
                with urllib.request.urlopen(base + '/api/health', timeout=5) as response:
                    health = json.load(response)
                expected_version, schema, filename = ('2.1.1', 1, 'cloud.sqlite3') if legacy else ('2.2.0', 2, 'cloud-2.2.0.sqlite3')
                assert health['version'] == expected_version and health['schema_version'] == schema
                assets = ['/', '/app.js', '/api.js', '/styles.css'] + ([] if legacy else ['/modules.js', '/dcc.js'])
                for asset in assets:
                    with urllib.request.urlopen(base + asset, timeout=5) as response:
                        assert response.status == 200 and response.read(), 'Relocated static asset unavailable'
                assert (copied / 'runtime' / filename).is_file()
                assert not (temporary / 'runtime').exists(), 'Runtime incorrectly follows caller CWD'
                if not legacy:
                    jar = http.cookiejar.CookieJar()
                    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
                    def request(method, path, body=None):
                        data = json.dumps(body).encode() if body is not None else None
                        req = urllib.request.Request(base+path, data=data, method=method,
                            headers={'Content-Type':'application/json', 'Origin':base})
                        with opener.open(req, timeout=5) as response:
                            return json.load(response)
                    request('POST', '/api/login', {'username':'super', 'password':password})
                    request('POST', '/api/context', {'platform':'cloud', 'tenant_id':'t1'})
                    bootstrap = request('GET', '/api/platform/bootstrap')
                    assert bootstrap['navigation'] and len(bootstrap['forms']) >= 14
                    assert {c.name for c in jar} == {'cloud_platform_v2'}
                    created = request('POST', '/api/platform/resources/skills',
                                      {'name':'冷启动明确合成技能', 'code':'COLD_LOCAL_ONLY'})
                    resource_id = created['id']
            finally:
                stop_process(process, reader)
            results.append({'id':'COLD-001' if legacy else 'COLD-002', 'status':'PASS',
                            'version':expected_version, 'schema_version':schema,
                            'different_cwd':True, 'unicode_space_path':True,
                            'source_relative_runtime':True, 'static_assets':assets})
            if not legacy:
                # A new environment passphrase must not silently reseed an existing database.
                process, reader, base = start_process(copied, temporary, secrets.token_urlsafe(24))
                try:
                    jar = http.cookiejar.CookieJar()
                    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
                    request('POST', '/api/login', {'username':'super', 'password':password})
                    request('POST', '/api/context', {'platform':'cloud', 'tenant_id':'t1'})
                    persisted = request('GET', '/api/platform/resources/skills/'+resource_id)
                    assert persisted['code'] == 'COLD_LOCAL_ONLY'
                finally:
                    stop_process(process, reader)
                results.append({'id':'COLD-003','status':'PASS','restart_retains_credentials_and_written_resource':True})
        old_database = copies[True] / 'runtime' / 'cloud.sqlite3'
        before = hashlib.sha256(old_database.read_bytes()).hexdigest()
        result = subprocess.run([sys.executable, str(copies[False]/'src'/'server.py'),
            '--port','0','--db',str(old_database)], cwd=temporary,
            env=dict(os.environ,CLOUD_DEMO_PASSWORD=secrets.token_urlsafe(24),PYTHONDONTWRITEBYTECODE='1'),
            capture_output=True, text=True, timeout=20)
        assert result.returncode == 2, 'Full CLI did not reject a schema-1 database'
        assert hashlib.sha256(old_database.read_bytes()).hexdigest() == before, 'Rejected old database was modified'
        assert 'http://127.0.0.1:' not in result.stdout
        results.append({'id':'COLD-004','status':'PASS','schema1_rejected_without_modification':True})
    return results


def main():
    parser = argparse.ArgumentParser(description='Legacy and complete 2.2.0 verification; human acceptance stays pending')
    parser.add_argument('--playwright', help='Existing local Playwright module, no automatic installation')
    parser.add_argument('--node', default=shutil.which('node') or 'node')
    parser.add_argument('--output', help='New, unused evidence directory under this source tree')
    parser.add_argument('--require-browser', action='store_true')
    parser.add_argument('--final-browser', action='store_true', help='Require the platform browser runner final mode')
    args = parser.parse_args()
    if args.require_browser and not args.playwright:
        parser.error('--require-browser requires --playwright')
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ')
    output = (Path(args.output) if args.output else ROOT/'evidence'/('verification-2.2.0-'+stamp)).resolve()
    if not output.is_relative_to(ROOT/'evidence'):
        parser.error('--output must be under this source tree evidence/')
    if output.exists():
        parser.error('--output must be new; previous success/failure evidence is never overwritten')
    output.mkdir(parents=True)
    summary = dict(version='2.2.0',started_at=datetime.now(timezone.utc).isoformat(),
                   python=sys.version.split()[0],sqlite=sqlite3.sqlite_version,
                   human_acceptance='pending',integrations='local_simulation_only',stages=[],
                   coverage_complete=False,status='FAIL')
    def run(name, command):
        print('RUN',name,flush=True)
        started=time.monotonic()
        result=subprocess.run(command,cwd=ROOT,capture_output=True,text=True,
                              env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1'),timeout=1200)
        (output/(name+'.stdout.log')).write_text(result.stdout,encoding='utf-8')
        (output/(name+'.stderr.log')).write_text(result.stderr,encoding='utf-8')
        record=dict(name=name,exit_code=result.returncode,duration_seconds=round(time.monotonic()-started,3))
        match=re.search(r'Ran (\d+) tests? in',result.stderr)
        if match:record['test_count']=int(match.group(1))
        summary['stages'].append(record)
        print(('PASS ' if result.returncode==0 else 'FAIL ')+name+
              (' · '+str(record['test_count'])+' tests' if 'test_count' in record else ''),flush=True)
        if result.returncode:
            print(result.stderr[-4000:],file=sys.stderr,flush=True)
            raise RuntimeError(name+' exited '+str(result.returncode))
    try:
        syntax = {'legacy-app':'src/static/app.js','legacy-api':'src/static/api.js',
                  'legacy-browser':'tests/browser.cjs','platform-app':'src/platform_static/app.js',
                  'platform-api':'src/platform_static/api.js','platform-modules':'src/platform_static/modules.js',
                  'platform-dcc':'src/platform_static/dcc.js','platform-browser':'tests/platform_browser.cjs'}
        for name,path in syntax.items():run('syntax-'+name,[args.node,'--check',str(ROOT/path)])
        run('http-all',[sys.executable,'-m','unittest','discover','-s','tests','-p','test_*.py','-v'])
        summary['cold_start']=cold_start()
        print('PASS COLD-001..004 · isolated relocated legacy/full CLI, restart and schema protection',flush=True)
        if args.playwright:
            run('legacy-browser',[sys.executable,'tests/browser_runner.py','--playwright',args.playwright,
                                  '--output',str(output/'legacy-browser')])
            command=[sys.executable,'tests/platform_browser_runner.py','--playwright',args.playwright,
                     '--node',args.node,'--timeout','1200']
            if args.final_browser:
                command+=['--final','--output',str(output/'platform-browser')]
            run('platform-browser',command)
            summary['coverage_complete']=True
        else:
            summary['browser_status']='NOT_EXECUTED; supply --playwright for genuine Chrome coverage'
        summary['status']='PASS'
        return 0
    except Exception as error:
        # Exception text contains no request bodies or credentials.
        summary['error']=str(error)
        print('FAIL',str(error),file=sys.stderr,flush=True)
        return 1
    finally:
        summary['finished_at']=datetime.now(timezone.utc).isoformat()
        (output/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        print('Evidence:',output,flush=True)


if __name__=='__main__':
    raise SystemExit(main())
