"""Run browser verification against a temporary real server, without logging credentials."""
import argparse
import os
from pathlib import Path
import secrets
import subprocess
import sys
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--playwright', required=True, help='Existing Playwright module directory')
    parser.add_argument('--output', required=True, help='New evidence directory')
    args = parser.parse_args()
    output = Path(args.output).resolve()
    output.mkdir(parents=True, exist_ok=False)
    os.environ['CLOUD_DEMO_PASSWORD'] = secrets.token_urlsafe(24)
    from server import make_server
    with tempfile.TemporaryDirectory(prefix='cloud-browser-') as temp:
        server = make_server('127.0.0.1', 0, str(Path(temp) / 'isolated.sqlite3'))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        environment = dict(os.environ, PLAYWRIGHT_MODULE=str(Path(args.playwright).resolve()), CLOUD_TEST_URL=f'http://127.0.0.1:{server.server_port}', CLOUD_TEST_OUTPUT=str(output))
        try:
            return subprocess.run(['node', str(ROOT / 'tests' / 'browser.cjs')], env=environment, cwd=ROOT, check=False, timeout=180).returncode
        finally:
            server.shutdown()
            server.server_close()
            thread.join(5)
            os.environ.pop('CLOUD_DEMO_PASSWORD', None)


if __name__ == '__main__':
    raise SystemExit(main())
