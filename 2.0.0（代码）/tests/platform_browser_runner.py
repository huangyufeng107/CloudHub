"""Isolated real-Chrome regression for the 2.2.0 platform; never touch runtime DBs.

Example:
    python3 tests/platform_browser_runner.py
    python3 tests/platform_browser_runner.py --cases B20
    python3 tests/platform_browser_runner.py --cases B01,B20 --headed

Every run is development evidence, not a final acceptance claim. Focused cases
include their declared dependencies; B20 is independent and authenticates AGENT.
The passphrase lives only in memory/environment, never in evidence or stdout.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone, timedelta
import json
import hashlib
import os
import re
from copy import deepcopy
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True  # Imports must not modify any source-adjacent cache.
sys.path.insert(0, str(ROOT))
DEFAULT_PLAYWRIGHT = '/Users/huhaowen/.npm/_npx/e41f203b7505f1fb/node_modules/playwright'
DEFAULT_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SOURCE_PATHS = [
    'tests/platform_browser.cjs', 'tests/platform_browser_runner.py',
    *('src/platform_static/' + name for name in
      ('api.js', 'app.js', 'modules.js', 'dcc.js', 'index.html', 'styles.css')),
    *('src/' + name for name in (
        'service.py', 'database.py', 'server.py', 'platform_common.py',
        'platform_fields.py', 'platform_analytics.py', 'platform_resources.py',
        'platform_task_settings.py', 'platform_database.py', 'platform_server.py',
        'platform_service.py', 'platform_task_execution.py', 'platform_workflows.py',
        'platform_dcc.py', 'platform_business_reports.py')),
]


def seed_report_fixture(service):
    """Explicit synthetic persisted facts in THIS temporary DB, never UI provenance.

    All browser requests still use the formal production HTTP service and real
    read model. No route/response mock or clock override is involved.
    """
    from src.platform_common import TZ, dump, load, json_put
    at = datetime.now(TZ)
    imported_at = (at - timedelta(minutes=10)).isoformat()
    plan_day = (at + timedelta(days=1)).date().isoformat()
    batch_id = 'chrome_report_fixture_batch'
    brand = 'CHROME-REPORT-BRAND'
    session = dict(user_id='operator', role='OPERATOR', tenant_id='t1', platform='cloud')
    sources = []
    facts = []
    with service.database.transaction() as db:
        category = load(db.execute('SELECT data FROM categories WHERE id=?', ('cat_lead_t1',)).fetchone()[0])
        snapshot = service._snapshot(db, session, category)
        fields = {field.get('business_key'): field for field in snapshot['fields'] if field.get('business_key')}
        for index, label in enumerate(('high', 'low', 'typed'), 1):
            customer = dict(id='chrome_report_fixture_' + label, name='Chrome报表夹具' + label,
                            phone='1386666080' + str(index), category_id=category['id'],
                            lead_code='CHROME-REPORT-' + label, brand_code=brand,
                            status='pending', created_at=imported_at, updated_at=imported_at,
                            batch_id=batch_id, task_id=None, agent_id='agent_t1', assignment_mode='agent')
            db.execute('INSERT INTO customers VALUES(?,?,?,?)', (customer['id'], 't1', 'agent', dump(customer)))
            sources.append(customer)
            values = dict(leadLevel='A级' if label == 'high' else 'B级',
                          intentionLevel='高意向' if label == 'high' else '低意向',
                          visitIntention='有意向' if label == 'high' else '无意向',
                          testDriveIntention='无意向', plannedVisitAt=plan_day + 'T12:00:00+08:00',
                          plannedStoreName='000Chrome甲店' if label == 'high' else 'Chrome乙店')
            frozen = deepcopy(snapshot)
            if label == 'typed':
                values.update(intentionLevel=0, visitIntention=False)
                for field in frozen['fields']:
                    if field.get('business_key') == 'intentionLevel':
                        field.update(kind='number', options=[])
                    if field.get('business_key') == 'visitIntention':
                        field.update(kind='checkbox', options=[])
            saved_values = {fields[key]['id']: value for key, value in values.items() if key in fields}
            for ordinal in range(1, 3 if label == 'high' else 2):
                identity = 'chrome_report_fact_' + label + '_' + str(ordinal)
                stamp = (at - timedelta(minutes=5) + timedelta(seconds=ordinal)).isoformat()
                fact = dict(id=identity, call_id=identity, tenant_id='t1', customer_id=customer['id'],
                            customer_name=customer['name'], phone=customer['phone'], category_id=category['id'],
                            batch_id=batch_id, agent_id='agent_t1', user_id='agent', skill_ids=['skill_t1'],
                            type='predictive', direction='outbound', started_at=stamp, ended_at=stamp,
                            answered=True, result='connected', business_saved=True, business_result='continue',
                            saved_at=stamp, snapshot=deepcopy(frozen), values=deepcopy(saved_values), revision=1)
                json_put(db, 'platform_call_facts', fact)
                facts.append(fact)
        json_put(db, 'platform_batches', dict(id=batch_id, tenant_id='t1', name='Chrome报表夹具批次',
                 category_id=category['id'], customer_ids=[source['id'] for source in sources],
                 revision=1, created_at=imported_at))
    return dict(provenance='Synthetic persisted frozen report fixtures seeded directly into this isolated TemporaryDirectory DB; NOT created through browser controls and NOT real telephone calls',
                batch_id=batch_id, brand_code=brand, category_id=category['id'], plan_day=plan_day,
                sources={source['id'].rsplit('_', 1)[-1]: dict(id=source['id'], phone=source['phone']) for source in sources},
                call_ids={label: [fact['call_id'] for fact in facts if fact['customer_id'].endswith('_' + label)]
                          for label in ('high', 'low', 'typed')})


def source_hashes():
    return {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
            for name in SOURCE_PATHS if (ROOT / name).is_file()}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--playwright', default=DEFAULT_PLAYWRIGHT)
    parser.add_argument('--chrome', default=DEFAULT_CHROME)
    parser.add_argument('--node', default=shutil.which('node') or 'node')
    parser.add_argument('--output', help='A NEW directory under evidence/browser-2.2.0-development/; never overwritten')
    parser.add_argument('--timeout', type=int, default=1200, help='Whole child-process timeout, seconds')
    parser.add_argument('--headed', action='store_true')
    parser.add_argument('--cases', '--only', dest='cases',
                        help='Comma-separated case ids; includes declared dependencies. B20 runs independently; not full acceptance')
    args = parser.parse_args()
    requested_cases = list(dict.fromkeys(value.strip().upper() for value in (args.cases or '').split(',') if value.strip()))
    if args.cases is not None and not requested_cases:
        parser.error('--cases requires at least one id, e.g. B20')
    known_cases = set(re.findall(r"\btest\('([^']+)'", (ROOT / 'tests/platform_browser.cjs').read_text(encoding='utf-8')))
    unknown_cases = [value for value in requested_cases if value not in known_cases]
    if unknown_cases:
        parser.error('Unknown case ids: ' + ', '.join(unknown_cases))
    args.cases = ','.join(requested_cases) or None
    if args.timeout < 30:
        parser.error('--timeout must be at least 30 seconds')
    if not Path(args.playwright).is_dir() or not Path(args.chrome).is_file():
        parser.error('Existing Playwright module and Google Chrome executable are required; no install is performed')
    run = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ') + '-' + secrets.token_hex(3)
    development_root = (ROOT / 'evidence' / 'browser-2.2.0-development').resolve()
    output = (ROOT / args.output).resolve() if args.output else development_root / run
    if output == development_root or not output.is_relative_to(development_root):
        parser.error('--output must be a new directory under evidence/browser-2.2.0-development/')
    output.mkdir(parents=True, exist_ok=False)
    password = secrets.token_urlsafe(32)
    previous = os.environ.get('CLOUD_DEMO_PASSWORD')
    os.environ['CLOUD_DEMO_PASSWORD'] = password
    server = thread = child = None
    started = time.monotonic()
    code = 1
    stdout = stderr = ''
    runner_error = None
    metadata = dict(mode='development',
                    started_at=datetime.now(timezone.utc).isoformat(),
                    output=str(output.relative_to(ROOT)),
                    browser_executable=args.chrome,
                    playwright_module=args.playwright,
                    viewport=[1280, 900],
                    timezone='Asia/Shanghai',
                    database='isolated TemporaryDirectory; runtime database untouched',
                    only=args.cases,
                    requested_cases=requested_cases,
                    human_acceptance='pending',
                    real_external_integrations=False,
                    source_start_sha256=source_hashes())
    print('Real Chrome development evidence: ' + str(output.relative_to(ROOT)), flush=True)
    try:
        from src.platform_server import make_server
        with tempfile.TemporaryDirectory(prefix='platform-browser-2.2.0-') as temp:
            target = Path(temp).resolve()
            assert target.parent == Path(tempfile.gettempdir()).resolve()
            assert target.name.startswith('platform-browser-2.2.0-')
            try:
                server = make_server(host='127.0.0.1', port=0, db_path=str(target / 'isolated.sqlite3'))
                report_fixture = seed_report_fixture(server.service) if not requested_cases or 'B21' in requested_cases else None
                metadata['report_fixture'] = report_fixture
                # Request bodies and credentials are never logged. The child records safe URLs/statuses.
                server.RequestHandlerClass.log_message = lambda *unused: None
                thread = threading.Thread(target=server.serve_forever, daemon=True, name='isolated-platform-browser-http')
                thread.start()
                origin = f'http://127.0.0.1:{server.server_port}'
                metadata['origin'] = origin
                environment = dict(os.environ, PLAYWRIGHT_MODULE=str(Path(args.playwright).resolve()),
                                   CHROMIUM_PATH=str(Path(args.chrome).resolve()),
                                   CLOUD_TEST_URL=origin, CLOUD_TEST_OUTPUT=str(output),
                                   CLOUD_TEST_HEADED='1' if args.headed else '0',
                                   CLOUD_TEST_CASES=args.cases or '', CLOUD_TEST_ONLY=args.cases or '',
                                   CLOUD_REPORT_FIXTURE=json.dumps(report_fixture) if report_fixture else '',
                                   PYTHONDONTWRITEBYTECODE='1')
                child = subprocess.Popen([args.node, str(ROOT / 'tests' / 'platform_browser.cjs')],
                                         env=environment, cwd=ROOT, text=True,
                                         stdout=subprocess.PIPE, stderr=subprocess.PIPE)
                try:
                    stdout, stderr = child.communicate(timeout=args.timeout)
                    code = child.returncode
                except subprocess.TimeoutExpired:
                    runner_error = f'Browser regression exceeded {args.timeout} seconds; failure evidence retained'
                    child.terminate()  # Child SIGTERM handler first calls browser.close().
                    try:
                        stdout, stderr = child.communicate(timeout=20)
                    except subprocess.TimeoutExpired:
                        child.kill()
                        stdout, stderr = child.communicate(timeout=10)
                    code = 124
            finally:
                if child is not None and child.poll() is None:
                    child.terminate()
                    try:
                        child.communicate(timeout=20)
                    except subprocess.TimeoutExpired:
                        child.kill()
                        child.communicate(timeout=10)
                if server is not None:
                    server.shutdown()
                    server.server_close()
                if thread is not None:
                    thread.join(timeout=10)
                    if thread.is_alive():
                        runner_error = 'HTTP server thread did not exit after shutdown/server_close'
                        code = 1
                # Verify the exact temporary directory before its context manager removes it.
                assert target.parent == Path(tempfile.gettempdir()).resolve()
                assert target.name.startswith('platform-browser-2.2.0-')
    except Exception as error:
        runner_error = str(error).replace(password, '[REDACTED]')
        code = 1
    finally:
        if previous is None:
            os.environ.pop('CLOUD_DEMO_PASSWORD', None)
        else:
            os.environ['CLOUD_DEMO_PASSWORD'] = previous
        stdout = stdout.replace(password, '[REDACTED]')
        stderr = stderr.replace(password, '[REDACTED]')
        (output / 'runner.stdout.log').write_text(stdout, encoding='utf-8')
        (output / 'runner.stderr.log').write_text(stderr, encoding='utf-8')
        metadata['source_end_sha256'] = source_hashes()
        metadata['source_changed_during_run'] = metadata['source_start_sha256'] != metadata['source_end_sha256']
        metadata['source_changed_paths'] = [name for name, digest in metadata['source_start_sha256'].items()
                                            if metadata['source_end_sha256'].get(name) != digest]
        metadata.update(exit_code=code, child_exit_code=child.returncode if child is not None else None,
                        elapsed_seconds=round(time.monotonic() - started, 3),
                        finished_at=datetime.now(timezone.utc).isoformat(), error=runner_error,
                        cleanup='child terminated/collected; HTTP shutdown/server_close/thread.join; temporary DB removed')
        (output / 'runner.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding='utf-8')
        result_path = output / 'result.json'
        if not result_path.exists():
            result_path.write_text(json.dumps(dict(status='failed', tests=[],
                error=runner_error or 'Browser child exited before it wrote results', human_acceptance='pending'),
                ensure_ascii=False, indent=2), encoding='utf-8')
        else:
            partial = json.loads(result_path.read_text(encoding='utf-8'))
            partial.update(runner_exit_code=code, source_changed_during_run=metadata['source_changed_during_run'],
                           source_manifest='runner.json')
            if code:
                # Never leave a partial/in-progress checkpoint labelled as a final PASS.
                partial.update(status='failed',
                               runner_error=runner_error or 'Browser child exited nonzero; see preserved stderr',
                               coverage_complete=False)
            result_path.write_text(json.dumps(partial, ensure_ascii=False, indent=2), encoding='utf-8')
    if stdout:
        print(stdout, end='' if stdout.endswith('\n') else '\n')
    if stderr:
        print(stderr, end='' if stderr.endswith('\n') else '\n', file=sys.stderr)
    if runner_error:
        print(runner_error, file=sys.stderr)
    print('Evidence retained: ' + str(output.relative_to(ROOT)), flush=True)
    return int(code or 0)


if __name__ == '__main__':
    raise SystemExit(main())
