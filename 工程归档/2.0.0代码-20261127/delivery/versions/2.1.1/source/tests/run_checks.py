"""Reproducible verification command, with optional existing Playwright tooling."""
import argparse
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def cold_start():
    """Start a disconnected copy, from a different CWD, with a fresh isolated DB."""
    with tempfile.TemporaryDirectory(prefix='cloud-cold-copy-') as temporary:
        copied = Path(temporary) / 'moved-source'
        copied.mkdir()
        for relative in ('src', 'db'):
            shutil.copytree(ROOT / relative, copied / relative, ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
        environment = dict(os.environ)
        environment['CLOUD_DEMO_PASSWORD'] = secrets.token_urlsafe(24)
        process = subprocess.Popen([sys.executable, str(copied / 'src' / 'server.py'), '--port', '0'], cwd=temporary, env=environment, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        try:
            line = process.stdout.readline()
            match = re.search(r'http://127\.0\.0\.1:\d+', line)
            if not match:
                raise AssertionError('Cold copy did not provide its loopback URL')
            base = match.group()
            with urllib.request.urlopen(base + '/api/health', timeout=5) as response:
                health = json.load(response)
            assert health['version'] == '2.1.1' and health['schema_version'] == 1
            for resource in ('/', '/app.js', '/api.js', '/styles.css'):
                with urllib.request.urlopen(base + resource, timeout=5) as response:
                    assert response.status == 200 and len(response.read()) > 0
            assert (copied / 'runtime' / 'cloud.sqlite3').is_file()
            assert not (Path(temporary) / 'runtime' / 'cloud.sqlite3').exists()
            print('PASS COLD-001 relocated source / different CWD / fresh schema / all static assets', flush=True)
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--playwright')
    parser.add_argument('--output', default='evidence/browser-verification')
    args = parser.parse_args()
    commands = [
        ['node', '--check', str(ROOT / 'src' / 'static' / 'app.js')],
        ['node', '--check', str(ROOT / 'src' / 'static' / 'api.js')],
        ['node', '--check', str(ROOT / 'tests' / 'browser.cjs')],
        [sys.executable, '-m', 'unittest', 'discover', '-s', 'tests', '-p', 'test_*.py', '-v'],
    ]
    for command in commands:
        print('RUN', ' '.join(command), flush=True)
        result = subprocess.run(command, cwd=ROOT, check=False)
        if result.returncode:
            return result.returncode
    cold_start()
    if args.playwright:
        return subprocess.run([sys.executable, 'tests/browser_runner.py', '--playwright', args.playwright, '--output', args.output], cwd=ROOT, check=False).returncode
    print('NOT EXECUTED: browser checks (supply --playwright)', flush=True)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
