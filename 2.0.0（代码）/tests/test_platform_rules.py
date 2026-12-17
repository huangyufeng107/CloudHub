"""Production-MRO HTTP/SQLite combinations; all data and clocks remain local.

Only bounded synthetic persisted facts/assignment timestamps are backdated.  No
program clock, vendor request, scheduler, runtime database, or route shim is used.
"""
from __future__ import annotations

from contextlib import contextmanager
from copy import deepcopy
import csv
from datetime import datetime, timedelta
import io
import os
from pathlib import Path
import secrets
import sys
import tempfile
import threading
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))
from test_http import Client
from platform_common import TZ, dump, load, json_get, json_put
from platform_server import make_server


class PlatformRulesRegression(unittest.TestCase):
    def setUp(self):
        self.env = mock.patch.dict(os.environ, {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(24)})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.temp = tempfile.TemporaryDirectory(prefix='platform-rules-http-')
        self.addCleanup(self.temp.cleanup)
        self.db_path = Path(self.temp.name) / 'rules.sqlite3'
        self.server = make_server(port=0, db_path=self.db_path)
        self.addCleanup(self.server.server_close)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.close_server)
        self.base = 'http://127.0.0.1:' + str(self.server.server_port)
        self.database = self.server.service.database
        self.super = self.client('super')
        self.admin = self.client('admin')
        self.operator = self.client('operator')
        self.agent = self.client('agent')
        self.serial = 0

    def close_server(self):
        try:
            self.server.shutdown()
        finally:
            self.thread.join(5)
            self.assertFalse(self.thread.is_alive(), 'isolated HTTP thread did not stop')

    def client(self, name='agent', tenant='t1'):
        client = Client(self.base)
        client.login(name, tenant)
        return client

    def request(self, method, path, body=None, client=None):
        return (client or self.super).ok(method, '/api/platform' + path, body)

    def reject(self, method, path, body=None, code=None, status=409, client=None, core=False):
        actual, value = (client or self.super).request(method, ('' if core else '/api/platform') + path, body)
        self.assertEqual(actual, status, (method, path, actual, value))
        self.assertIn('error', value)
        if code:
            self.assertEqual(value['error']['code'], code, value)
        return value['error']

    def task(self, task):
        return self.request('GET', '/tasks/' + task['id'])['task']

    def create_task(self, kind='predictive', client=None, **changes):
        self.serial += 1
        body = dict(type=kind, name='组合规则-' + str(self.serial), category_id='cat_simple',
                    number_pool_id='pool_t1', retry_count=0, retry_interval_seconds=0)
        body.update(dict(group_id='group_t1', min_available_agents=1) if kind == 'predictive' else dict(ivr_flow_id='ivr_t1'))
        body.update(changes)
        return self.request('POST', '/tasks', body, client)

    def action(self, task, action, client=None):
        task = self.task(task)
        return self.request('POST', '/tasks/' + task['id'] + '/actions', dict(revision=task['revision'], action=action), client)

    def edit_task(self, task, client=None, **changes):
        task = self.task(task)
        return self.request('PUT', '/tasks/' + task['id'], dict(revision=task['revision'], **changes), client)

    def simulate(self, task, outcome='connected', count=1, request_id=None, client=None):
        task = self.task(task)
        return self.request('POST', '/tasks/' + task['id'] + '/simulate', dict(
            revision=task['revision'], request_id=request_id or secrets.token_hex(12), outcome=outcome, count=count), client)

    def online(self, client=None, aid='agent_t1', action='online'):
        client = client or self.agent
        seat = next(x for x in self.request('GET', '/seats', client=client)['items'] if x['id'] == aid)
        return self.request('POST', '/seats/' + aid + '/presence', dict(revision=seat['revision'], action=action), client)

    def row(self, **changes):
        self.serial += 1
        row = dict(name='合成客户-' + str(self.serial), phone='1386000' + str(self.serial).zfill(4),
                   external_document_id='00000' + str(self.serial), lead_code='RULE-' + str(self.serial),
                   priority=0, R=False, series_code='00001', note='')
        row.update(changes)
        return row

    def import_dcc(self, task, rows=None, scenario='success', client=None, request_id=None):
        task = self.task(task)
        body = dict(revision=task['revision'], request_id=request_id or secrets.token_hex(12),
                    batch_name='独立DCC合成批次', rows=rows if rows is not None else [self.row()])
        if scenario is not None:
            body['scenario'] = scenario
        return self.request('POST', '/tasks/' + task['id'] + '/import-manual', body, client)

    def dcc(self, task, record, client=None):
        return self.request('GET', '/tasks/' + task['id'] + '/dcc-records/' + record['id'], client=client)

    def dcc_action(self, task, record, action, client=None, **changes):
        record = self.dcc(task, record)
        return self.request('POST', '/tasks/' + task['id'] + '/dcc-records/' + record['id'] + '/' + action,
                            dict(revision=record['revision'], request_id=secrets.token_hex(12), **changes), client)

    def import_batch(self, phone='13870000001', name='合成原行', category_id='cat_simple'):
        preview = self.request('POST', '/import/preview', dict(filename='原始组合名单.csv',
            category_id=category_id, csv_text='姓名,手机号,线索编码\n' + name + ',' + phone + ',00001\n'))
        return self.request('POST', '/import/' + preview['id'] + '/commit', dict(revision=preview['revision']))['batch']

    def assign_ivr(self, task, batch):
        return self.request('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=batch['customer_ids'], mode='ivr', task_id=task['id']))

    def persisted_customer(self, cid):
        with self.database.transaction() as db:
            row = db.execute('SELECT owner_id,data FROM customers WHERE id=?', (cid,)).fetchone()
            return row['owner_id'], load(row['data']), row['data']

    def fixture_customer(self, cid, *, age=0, owner=None, **changes):
        """Adjust only this test's synthetic original/assignment, never server time."""
        with self.database.transaction() as db:
            row = db.execute('SELECT owner_id,data FROM customers WHERE id=?', (cid,)).fetchone()
            value = load(row['data'])
            if age:
                stamp = (datetime.now(TZ) - timedelta(days=age)).isoformat()
                value.update(created_at=stamp, task_assigned_at=stamp)
            value.update(changes)
            db.execute('UPDATE customers SET owner_id=?,data=? WHERE id=?',
                       (owner or row['owner_id'], dump(value), cid))
        return value

    def backdate_fact(self, fact, seconds=180):
        """Persist explicit synthetic provenance; leave result/file/epoch untouched."""
        with self.database.transaction() as db:
            saved = json_get(db, 'platform_call_facts', fact['id'], 't1')
            self.assertTrue(saved['synthetic'] and saved['simulation'])
            self.assertIsNone(saved['call_id'], 'never rewrite an actual agent call clock')
            stamp = (datetime.now(TZ) - timedelta(seconds=seconds)).isoformat()
            saved.update(started_at=stamp, ended_at=stamp,
                         fixture_provenance='isolated synthetic supplier retry fact explicitly backdated')
            json_put(db, 'platform_call_facts', saved)

    def finish(self, client=None, handling_result='continue'):
        client = client or self.agent
        call = client.ok('GET', '/api/session')['active_call']
        self.assertIsNotNone(call)
        call = client.ok('POST', '/api/calls/' + call['id'] + '/transition', dict(revision=call['revision'], action='connect'))
        call = client.ok('POST', '/api/calls/' + call['id'] + '/transition', dict(
            revision=call['revision'], action='hangup', hangup_party='agent'))
        saved = client.ok('POST', '/api/calls/' + call['id'] + '/save', dict(
            revision=call['revision'], handling_result=handling_result, values={'f_note': 'HTTP真实话后保存'}))
        return call, saved

    def resource(self, kind, rid):
        return self.request('GET', '/resources/' + kind + '/' + rid)

    def edit_resource(self, kind, rid, **changes):
        row = self.resource(kind, rid)
        return self.request('PUT', '/resources/' + kind + '/' + rid, dict(revision=row['revision'], **changes))

    def second_agent(self):
        account = self.request('POST', '/resources/accounts', dict(name='第二合成坐席', username='rules-agent',
            role='AGENT', tenant_ids=['t1'], password=os.environ['CLOUD_DEMO_PASSWORD']))
        extension = self.request('POST', '/resources/extensions', dict(name='第二合成分机', extension_number='1002'))
        agent = self.request('POST', '/resources/agents', dict(name='第二合成坐席', user_id=account['id'],
            extension_id=extension['id'], cno='002'))
        group = self.edit_resource('outbound-groups', 'group_t1', agent_ids=['agent_t1', agent['id']])
        self.assertEqual(set(group['agent_ids']), {'agent_t1', agent['id']})
        return agent, self.client('rules-agent')

    def sqlite_bytes(self, table, object_id=None):
        self.assertIn(table, ('customers', 'calls', 'records', 'platform_tasks', 'platform_imports',
                              'platform_batches', 'platform_operations', 'platform_audit',
                              'platform_resources', 'platform_call_facts', 'platform_config_records'))
        with self.database.transaction() as db:
            query = 'SELECT id,CAST(data AS BLOB) FROM ' + table
            args = ()
            if object_id is not None:
                query += ' WHERE id=?'
                args = (object_id,)
            return dict(db.execute(query + ' ORDER BY id', args))

    def assert_resource_guard(self, kind, rid, *, change, task=None):
        """A failed maintenance request must not even rewrite persisted JSON bytes."""
        before = {table: self.sqlite_bytes(table) for table in (
            'platform_resources', 'platform_tasks', 'customers', 'calls', 'records',
            'platform_call_facts', 'platform_operations', 'platform_audit', 'platform_config_records')}
        resource = self.resource(kind, rid)
        for method, changes in (('PUT', change), ('PUT', dict(enabled=False)), ('DELETE', {})):
            with self.subTest(resource=kind, id=rid, method=method, changes=changes):
                error = self.reject(method, '/resources/' + kind + '/' + rid,
                    dict(revision=resource['revision'], **changes), 'RESOURCE_IN_USE')
                if task is not None:
                    self.assertEqual(error['details']['task_id'], task['id'])
                self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)

    @contextmanager
    def synthetic_resource_fixture(self, kind, rid, *, provenance='isolated synthetic persisted unavailable resource regression', **changes):
        """Defensive legacy/corrupt-state fixture in this server's own temp DB only.

        Normal maintenance cannot create these invalid bindings, duplicate defaults,
        or old duplicate provider names. Keep guards intact; restore exact bytes.
        """
        self.assertEqual(self.db_path.parent, Path(self.temp.name))
        with self.database.transaction() as db:
            row = db.execute('SELECT data FROM platform_resources WHERE kind=? AND id=?', (kind, rid)).fetchone()
            original = row['data']
            resource = load(original)
            self.assertIs(resource.get('simulation'), True)
            resource.update(changes, fixture_provenance=provenance)
            db.execute('UPDATE platform_resources SET data=? WHERE kind=? AND id=?', (dump(resource), kind, rid))
        try:
            yield
        finally:
            with self.database.transaction() as db:
                db.execute('UPDATE platform_resources SET data=? WHERE kind=? AND id=?', (original, kind, rid))

    def category(self, **changes):
        self.serial += 1
        values = dict(name='组合分类-' + str(self.serial), code='RULE_META_' + str(self.serial),
                      code_label='工单编码', prefix='RULE', enabled=True, refs=[])
        values.update(changes)
        return self.super.ok('POST', '/api/categories', values)

    def csv_text(self, rows, bom=False):
        output = io.StringIO(newline='')
        csv.writer(output).writerows(rows)
        return ('\ufeff' if bom else '') + output.getvalue()

    def preview_csv(self, text, category_id='cat_simple', client=None):
        return self.request('POST', '/import/preview', dict(filename='正式CSV边界合成.csv',
            category_id=category_id, csv_text=text), client)

    def commit_csv(self, preview, client=None, **changes):
        return self.request('POST', '/import/' + preview['id'] + '/commit',
            dict(revision=preview['revision'], **changes), client)

    def assert_no_calls(self, task):
        detail = self.request('GET', '/tasks/' + task['id'])
        self.assertEqual(detail['calls'], [])
        with self.database.transaction() as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM calls WHERE json_extract(data,'$.task_id')=?", (task['id'],)).fetchone()[0], 0)
            self.assertEqual(db.execute("SELECT COUNT(*) FROM platform_call_facts WHERE json_extract(data,'$.task_id')=?", (task['id'],)).fetchone()[0], 0)

    def test_01_predictive_real_phone_dcc_result_and_save_are_stable(self):
        self.online()
        task = self.create_task(auto_complete=False)
        receipt = self.import_dcc(task)
        self.assertEqual((receipt['saved_count'], receipt['rejected_count']), (1, 0))
        record = self.dcc(task, receipt['items'][0])
        raw = record['responses'][0]['responses'][0]['raw']
        self.assertEqual(type(raw['result']), int)
        self.assertEqual(raw['result'], 0)
        self.assertEqual((raw['data']['import_total'], raw['data']['success_total'], raw['data']['invalid_total']), (1, 1, 0))
        self.assertEqual(raw['data']['file_id'], record['current_file_id'])
        self.assertEqual(record['priority_raw'], 0)
        self.assertIs(record['R'], False)
        self.action(task, 'start')
        task = self.task(task)
        body = dict(revision=task['revision'], request_id='stable-real-call', outcome='connected', count=1)
        first = self.request('POST', '/tasks/' + task['id'] + '/simulate', body)
        replay = self.request('POST', '/tasks/' + task['id'] + '/simulate', body)
        self.assertEqual(first, replay)
        call = self.agent.ok('GET', '/api/session')['active_call']
        self.assertEqual(call['id'], first['calls'][0]['id'])
        for key, value in dict(dcc_record_id=record['id'], supplier_file_id=record['current_file_id'],
                               dcc_execution_id=record['current_execution_id'], dcc_attempt_id=record['current_execution_id']).items():
            self.assertEqual(call[key], value)
        self.assertTrue(call['awaiting_accept'])
        call, saved = self.finish()
        before = self.dcc(task, record)
        self.assertEqual(len(before['results']), 1)
        result = before['results'][0]
        self.assertEqual(result['call_id'], call['id'])
        self.assertEqual(type(result['finish_retry_flag']), int)
        self.assertEqual(result['finish_retry_flag'], 1)
        self.assertIs(result['customer_answered'], True)
        self.assertIs(result['agent_answered'], True)
        self.assertEqual(result['hangup_party'], 'agent')
        self.assertIs(result['short_hangup'], False)
        self.assertEqual(result['short_hangup_state'], 'not_short')
        self.assertEqual(before['review_reasons'], [])
        self.assertEqual(before['retry_plans'], [])
        self.assertEqual(before['quota'], dict(limit=2, used=0, occupied=0, remaining=2))
        again = self.agent.ok('POST', '/api/calls/' + call['id'] + '/save', dict(revision=call['revision']))
        self.assertEqual(saved['record']['id'], again['record']['id'])
        repeated = self.dcc(task, record)
        self.assertEqual(repeated['results'], before['results'])
        self.assertEqual(repeated['quota'], before['quota'])
        self.assertEqual(repeated['review_reasons'], [])
        self.assertEqual(self.request('POST', '/tasks/' + task['id'] + '/simulate', body), first)
        detail = self.request('GET', '/tasks/' + task['id'])
        self.assertEqual((detail['task']['status'], detail['task']['pause_reason']), ('paused', 'list_finished'))
        self.assertEqual((detail['task']['attempt_count'], detail['task']['completed']), (1, 1))
        self.assertEqual(detail['customers'][0]['status'], 'pending', 'continue is not business completion')
        with self.database.transaction() as db:
            self.assertEqual(db.execute('SELECT COUNT(*) FROM records WHERE call_id=?', (call['id'],)).fetchone()[0], 1)
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0], 'ok')
            self.assertEqual(db.execute('PRAGMA foreign_key_check').fetchall(), [])

    def test_02_unaccepted_dcc_states_cannot_dispatch_or_legacy_assign(self):
        self.online()
        for scenario, expected in ((None, 'pending'), ('pending', 'unknown'), ('error', 'rejected')):
            with self.subTest(state=expected):
                task = self.create_task()
                receipt = self.import_dcc(task, scenario=scenario)
                record = self.dcc(task, receipt['items'][0])
                self.assertEqual(record['import_state'], expected)
                self.action(task, 'start')
                stopped = self.simulate(task)
                self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason']), ([], 0, 'waiting_for_eligible_customer'))
                batch = self.request('GET', '/batches/' + receipt['batch_id'])['batch']
                self.reject('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
                    customer_ids=batch['customer_ids'], mode='manual', agent_id='agent_t1'), 'LEGACY_TASK')
                self.fixture_customer(record['customer_id'], owner='agent')
                self.reject('POST', '/api/calls', dict(customer_id=record['customer_id']), 'DCC_MANAGED_CUSTOMER', client=self.agent, core=True)
                self.assert_no_calls(task)
                self.assertEqual(self.dcc(task, record)['quota']['used'], 0)
                self.action(task, 'terminate')

    def test_03_old_assignment_is_atomic_and_import_makes_new_precise_copy(self):
        batch = self.import_batch(name='0')
        cid = batch['customer_ids'][0]
        self.fixture_customer(cid, imported=dict(series_code='00001', zero=0, flag=False), values={'original': False})
        _, original, original_bytes = self.persisted_customer(cid)
        task = self.create_task()
        task_before = self.task(task)
        self.reject('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=[cid], mode='predictive', task_id=task['id']), 'DCC_IMPORT_REQUIRED')
        self.assertEqual(self.persisted_customer(cid)[2], original_bytes)
        self.assertEqual(self.task(task)['revision'], task_before['revision'])
        self.assertEqual(self.request('GET', '/batches/' + batch['id'])['batch']['revision'], batch['revision'])
        bad = self.row(source_customer_id=cid)
        bad.pop('priority')
        receipt = self.import_dcc(task, [bad])
        self.assertEqual((receipt['saved_count'], receipt['rejected_count']), (0, 1))
        row = self.row(name='0', priority=0, source_customer_id=cid, external_document_id='000000', lead_code='0')
        record = self.import_dcc(task, [row])['items'][0]
        self.assertNotEqual(record['customer_id'], cid)
        self.assertEqual(record['source_customer_id'], cid)
        self.assertEqual(record['source_snapshot']['imported'], original['imported'])
        self.assertEqual(record['priority_raw'], 0)
        self.assertEqual((record['lead_code'], record['external_document_id'], record['name']), ('0', '000000', '0'))
        self.assertEqual(self.persisted_customer(cid)[2], original_bytes)
        self.assert_no_calls(task)

    def test_04_expired_dcc_still_blocks_manual_dial_and_reassignment(self):
        self.online()
        task = self.create_task(retry_today='all', confirm_cleanup=True)
        receipt = self.import_dcc(task)
        record = receipt['items'][0]
        original = self.fixture_customer(record['customer_id'], age=2, owner='agent', values={'false': False},
                                         imported=dict(code='00001', zero=0, flag=False))
        result = self.simulate(task)
        self.assertEqual((result['calls'], result['created_count']), ([], 0))
        _, customer, before_bytes = self.persisted_customer(record['customer_id'])
        self.assertIsNone(customer['task_id'])
        self.assertTrue(customer['dcc_managed'])
        self.assertEqual(customer['dcc_record_id'], record['id'])
        self.assertEqual(customer['imported'], original['imported'])
        self.assertEqual(customer['values'], original['values'])
        self.reject('POST', '/api/calls', dict(customer_id=record['customer_id']), 'DCC_MANAGED_CUSTOMER', client=self.agent, core=True)
        batch = self.request('GET', '/batches/' + receipt['batch_id'])['batch']
        self.reject('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=batch['customer_ids'], mode='manual', agent_id='agent_t1'), 'LEGACY_TASK')
        self.assertEqual(self.persisted_customer(record['customer_id'])[2], before_bytes)
        self.assert_no_calls(task)
        # Synthetic post-expiry pending projections isolate each marker from the
        # normal status filter: task_id is gone, but these are never manual leads.
        for managed, record_id in ((True, record['id']), (True, None), (False, record['id'])):
            with self.subTest(dcc_managed=managed, dcc_record_id=record_id):
                self.fixture_customer(record['customer_id'], owner='agent', status='pending',
                    dcc_managed=managed, dcc_record_id=record_id,
                    fixture_provenance='isolated synthetic post-expiry pending DCC marker projection')
                before = self.persisted_customer(record['customer_id'])[2]
                pending = self.agent.ok('GET', '/api/customers?status=pending&page_size=100')['items']
                history = self.agent.ok('GET', '/api/customers?status=all&page_size=100')['items']
                self.assertNotIn(record['customer_id'], [item['id'] for item in pending])
                self.assertIn(record['customer_id'], [item['id'] for item in history])
                self.reject('POST', '/api/calls', dict(customer_id=record['customer_id']),
                    'DCC_MANAGED_CUSTOMER', client=self.agent, core=True)
                self.assertEqual(self.persisted_customer(record['customer_id'])[2], before)
        self.assert_no_calls(task)

    def test_05_supplier_advanced_time_codes_and_rounds_do_not_use_dcc_quota(self):
        self.online()
        for time_type in ('first', 'last'):
            with self.subTest(time_type=time_type):
                policy = dict(version=1, mode='advanced', time_type=time_type, codes=[711],
                              rounds=[dict(days=0, hours=0, minutes=1), dict(days=0, hours=0, minutes=2)])
                task = self.create_task(retry_policy=policy, retry_count=10, retry_interval_seconds=0)
                record = self.import_dcc(task)['items'][0]
                self.action(task, 'start')
                first = self.simulate(task, 'unanswered')['calls'][0]
                self.assertEqual((first['sip_cause'], first['finish_retry_flag']), (711, 0))
                early = self.simulate(task, 'unanswered')
                self.assertEqual((early['calls'], early['created_count'], early['reason']), ([], 0, 'waiting_for_eligible_customer'))
                self.backdate_fact(first, seconds=70)
                second = self.simulate(task, 'unanswered')['calls'][0]
                self.assertEqual(second['finish_retry_flag'], 0)
                self.assertEqual(self.simulate(task, 'unanswered')['created_count'], 0)
                self.backdate_fact(first if time_type == 'first' else second, seconds=130)
                third = self.simulate(task, 'unanswered')['calls'][0]
                self.assertEqual((third['finish_retry_flag'], self.task(task)['status']), (1, 'paused'))
                detail = self.dcc(task, record)
                self.assertEqual(len(detail['results']), 3)
                self.assertEqual({x['file_id'] for x in detail['results']}, {detail['current_file_id']})
                self.assertEqual(detail['quota'], dict(limit=2, used=0, occupied=0, remaining=2))
                self.assertEqual(detail['review_reasons'], [])
                self.assertEqual(len(detail['submissions']), 1)
                self.action(task, 'terminate')
        mismatch = self.create_task(retry_policy=policy)
        record = self.import_dcc(mismatch)['items'][0]
        self.action(mismatch, 'start')
        failed = self.simulate(mismatch, 'failed')['calls'][0]
        self.assertEqual((failed['sip_cause'], failed['finish_retry_flag']), (724, 1))
        self.assertEqual(self.dcc(mismatch, record)['quota']['used'], 0)

    def test_06_compensation_has_new_supplier_epoch_and_independent_wait(self):
        self.online()
        policy = dict(version=1, mode='advanced', time_type='first', codes=[711], rounds=[dict(days=0, hours=0, minutes=1)])
        task = self.create_task(retry_policy=policy)
        record = self.import_dcc(task)['items'][0]
        self.action(task, 'start')
        old_fact = self.simulate(task, 'failed')['calls'][0]
        self.backdate_fact(old_fact, seconds=300)
        self.request('POST', '/tasks/' + task['id'] + '/dcc-settings', dict(revision=self.task(task)['revision'],
            request_id='confirm-compensation-only', confirmed=True, native_retry_excluded=True))
        record = self.dcc_action(task, record, 'result', result=dict(event_id='explicit-local-no-cdr-failure',
            kind='no_cdr_failure', file_id=record['current_file_id'], phone=record['phone'], lead_code=record['lead_code'],
            batch_id=record['batch_id'], evidence_trusted=True, source='isolated synthetic failure fixture',
            customer_answered=False, failure_reason='bad tel', finish_retry_flag=1))
        old_epoch, old_file = record['current_execution_id'], record['current_file_id']
        record = self.dcc_action(task, record, 'retry', confirmed=True, scenario='success')
        self.assertEqual(record['quota']['used'], 1)
        self.assertNotEqual(record['current_execution_id'], old_epoch)
        self.assertNotEqual(record['current_file_id'], old_file)
        self.action(task, 'resume')
        fresh = self.simulate(task, 'unanswered')['calls'][0]
        self.assertEqual((fresh['dcc_execution_id'], fresh['supplier_file_id']), (record['current_execution_id'], record['current_file_id']))
        self.assertEqual(fresh['finish_retry_flag'], 0)
        self.assertEqual(self.simulate(task, 'unanswered')['created_count'], 0, 'old epoch timestamp must not unlock new supplier round')
        self.backdate_fact(fresh, seconds=70)
        last = self.simulate(task, 'unanswered')['calls'][0]
        self.assertEqual(last['finish_retry_flag'], 1)
        self.assertEqual(self.dcc(task, record)['quota'], dict(limit=2, used=1, occupied=0, remaining=1))
        self.assertEqual(len(self.request('GET', '/tasks/' + task['id'])['calls']), 3)

    def test_07_minimum_seats_pause_can_edit_then_explicitly_resume(self):
        self.online()
        task = self.create_task(min_available_agents=2)
        record = self.import_dcc(task)['items'][0]
        self.action(task, 'start')
        result = self.simulate(task)
        self.assertEqual((result['created_count'], result['calls'], result['task']['status']), (0, [], 'paused'))
        self.assertEqual(result['task']['pause_reason'], 'insufficient_agents')
        self.assert_no_calls(task)
        edited = self.edit_task(task, min_available_agents=1, customer_timeout=40)
        self.assertEqual((edited['status'], edited['min_available_agents']), ('paused', 1))
        stopped = self.simulate(task)
        self.assertEqual((stopped['created_count'], stopped['reason']), (0, 'explicit_start_or_resume_required'))
        self.action(task, 'resume')
        self.assertEqual(self.simulate(task)['created_count'], 1)
        self.finish()
        self.assertEqual(len(self.dcc(task, record)['results']), 1)

    def test_08_concurrency_limits_actual_live_calls_not_requested_count(self):
        second, second_client = self.second_agent()
        self.online()
        self.online(second_client, second['id'])
        task = self.create_task(concurrency=1)
        self.import_dcc(task, [self.row(), self.row()])
        self.action(task, 'start')
        first = self.simulate(task, count=100)
        self.assertEqual(first['created_count'], 1)
        self.reject('POST', '/tasks/' + task['id'] + '/simulate', dict(revision=self.task(task)['revision'],
            request_id='concurrency-block', outcome='connected', count=1), 'TASK_CONCURRENCY')
        self.assertIsNone(second_client.ok('GET', '/api/session')['active_call'])
        self.reject('GET', '/api/calls/' + first['calls'][0]['id'], code='NOT_FOUND', status=404, client=second_client, core=True)
        self.reject('POST', '/api/calls/' + first['calls'][0]['id'] + '/transition', dict(
            revision=first['calls'][0]['revision'], action='hangup'), 'NOT_FOUND', 404, second_client, core=True)
        self.reject('GET', '/call-records/' + first['calls'][0]['id'], code='NOT_FOUND', status=404, client=second_client)
        self.finish()
        next_result = self.simulate(task, count=100)
        self.assertEqual(next_result['created_count'], 1)
        self.assertNotEqual(first['calls'][0]['customer_id'], next_result['calls'][0]['customer_id'])
        self.finish()
        self.assertEqual(self.task(task)['attempt_count'], 2)

    def test_09_four_seat_strategies_route_real_sessions_with_stable_nonrandom_order(self):
        second, other = self.second_agent()
        self.online()
        self.online(other, second['id'])
        for strategy in ('sequential', 'last_call', 'longest_idle', 'random'):
            with self.subTest(strategy=strategy):
                with self.database.transaction() as db:
                    for aid, age in (('agent_t1', 10), (second['id'], 100)):
                        state = json_get(db, 'platform_agent_state', aid, 't1')
                        stamp = (datetime.now(TZ) - timedelta(seconds=age)).isoformat()
                        state.update(last_call_ended_at=stamp, ready_since=stamp,
                                     fixture_provenance='isolated persisted synthetic seat history')
                        json_put(db, 'platform_agent_state', state)
                task = self.create_task(call_strategy=strategy)
                self.import_dcc(task)
                self.action(task, 'start')
                fact = self.simulate(task)['calls'][0]
                expected = 'agent_t1' if strategy == 'sequential' else second['id']
                if strategy != 'random':
                    self.assertEqual(fact['agent_id'], expected)
                else:
                    self.assertIn(fact['agent_id'], ('agent_t1', second['id']))
                selected = self.agent if fact['agent_id'] == 'agent_t1' else other
                unselected = other if selected is self.agent else self.agent
                self.assertEqual(selected.ok('GET', '/api/session')['active_call']['id'], fact['id'])
                self.assertIsNone(unselected.ok('GET', '/api/session')['active_call'])
                self.finish(selected)
                self.action(task, 'terminate')

    def test_10_allowed_and_forbidden_time_refs_are_live_at_simulate(self):
        allowed = self.request('POST', '/resources/time-conditions', dict(name='合成允许全天', priority=2, weekdays=[1, 2, 3, 4, 5, 6, 7], time_start='00:00', time_end='23:59'))
        forbidden = self.request('POST', '/resources/time-conditions', dict(name='合成未来禁止', priority=3, mode='date', date_start='2099-01-01', date_end='2099-12-31', time_start='00:00', time_end='23:59'))
        task = self.create_task('ivr', time_mode='limited', allowed_time_ids=[allowed['id']], forbidden_time_ids=[forbidden['id']])
        self.assign_ivr(task, self.import_batch())
        self.action(task, 'start')
        for resource in (allowed, forbidden):
            self.assert_resource_guard('time-conditions', resource['id'], change=dict(time_start='00:01'), task=task)
        # Future configuration is a new resource + a task-ref PUT, not a bypass
        # that mutates a time condition already held by a running/paused task.
        future_allowed = self.request('POST', '/resources/time-conditions', dict(name='新建未来允许', priority=4,
            mode='date', date_start='2099-01-01', date_end='2099-12-31', time_start='00:00', time_end='23:59'))
        self.edit_task(task, allowed_time_ids=[future_allowed['id']])
        stopped = self.simulate(task)
        self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason'], stopped['task']['status']),
                         ([], 0, 'outside_allowed_time_window', 'paused'))
        self.assert_resource_guard('time-conditions', future_allowed['id'], change=dict(time_start='00:01'), task=task)
        self.assert_no_calls(task)
        self.edit_task(task, allowed_time_ids=['time_t1'])
        self.action(task, 'resume')
        now_forbidden = self.request('POST', '/resources/time-conditions', dict(name='新建全天禁止', priority=5,
            weekdays=[1, 2, 3, 4, 5, 6, 7], time_start='00:00', time_end='23:59'))
        self.edit_task(task, forbidden_time_ids=[now_forbidden['id']])
        stopped = self.simulate(task)
        self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason'], stopped['task']['status']),
                         ([], 0, 'forbidden_time_window', 'paused'))
        self.assert_resource_guard('time-conditions', now_forbidden['id'], change=dict(time_start='00:01'), task=task)
        self.assert_no_calls(task)
        self.edit_task(task, forbidden_time_ids=[])
        self.assertEqual(self.simulate(task)['created_count'], 0, 'editing must not resume a paused task')
        self.action(task, 'resume')
        fact = self.simulate(task)['calls'][0]
        self.assertEqual([item['id'] for item in fact['resource_snapshot']['allowed_times']], ['time_t1'])
        self.assertEqual(fact['resource_snapshot']['forbidden_times'], [])
        self.assertEqual(self.resource('time-conditions', allowed['id']), allowed)
        self.assertEqual(self.resource('time-conditions', forbidden['id']), forbidden)

    def test_11_direct_caller_live_guard_and_historical_snapshots_are_immutable(self):
        self.online()
        number = self.request('POST', '/resources/numbers', dict(name='独立指定外显', phone='02155508888', alicti_account_id='alicti_t1'))
        task = self.create_task(caller_mode='number', caller_number_id=number['id'], number_pool_id=None, customer_timeout=31)
        record = self.import_dcc(task, [self.row(priority=9), self.row(priority=0)])['items'][0]
        self.edit_resource('numbers', number['id'], local_outbound_enabled=False)
        self.reject('POST', '/tasks/' + task['id'] + '/actions', dict(revision=self.task(task)['revision'], action='start'), 'RESOURCE_UNAVAILABLE')
        self.assert_no_calls(task)
        self.edit_resource('numbers', number['id'], local_outbound_enabled=True)
        self.action(task, 'start')
        self.edit_resource('numbers', number['id'], local_outbound_enabled=False)
        self.assertEqual(self.task(task)['status'], 'paused')
        stopped = self.simulate(task, request_id='direct-caller-live-ref')
        self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason']),
                         ([], 0, 'explicit_start_or_resume_required'))
        self.assert_no_calls(task)
        self.edit_resource('numbers', number['id'], local_outbound_enabled=True)
        self.assertEqual(self.task(task)['status'], 'paused', 'restoring a caller never resumes its task')
        self.assertEqual(self.simulate(task)['created_count'], 0)
        self.action(task, 'resume')
        fact = self.simulate(task)['calls'][0]
        self.assertEqual((fact['number_id'], fact['number_pool_id']), (number['id'], None))
        snapshots = deepcopy((fact['resource_snapshot'], fact['task_settings_snapshot']))
        # The second customer keeps this task running while the first call is live.
        self.assertEqual(self.task(task)['status'], 'running')
        live_before = self.sqlite_bytes('calls', fact['id'])
        self.edit_resource('numbers', number['id'], local_outbound_enabled=False)
        self.assertEqual(self.task(task)['status'], 'paused')
        self.assertEqual(self.sqlite_bytes('calls', fact['id']), live_before, 'local stop must not hang up an in-flight call')
        self.assertEqual(self.agent.ok('GET', '/api/session')['active_call']['id'], fact['id'])
        self.finish()  # connect/hangup/after-call save all remain legal while caller is off
        self.edit_resource('numbers', number['id'], local_outbound_enabled=True)
        self.assertEqual(self.task(task)['status'], 'paused')
        stopped = self.simulate(task)
        self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason']),
                         ([], 0, 'explicit_start_or_resume_required'))
        self.action(task, 'resume')
        self.assertEqual(self.simulate(task)['created_count'], 1)
        self.finish()
        self.edit_task(task, customer_timeout=55, name='后续配置不能改历史')
        self.action(task, 'terminate')
        self.edit_resource('numbers', number['id'], name='外显已改名')
        after = self.request('GET', '/call-records/' + fact['id'])
        self.assertEqual((after['resource_snapshot'], after['task_settings_snapshot']), snapshots)
        self.assertEqual(after['task_settings_snapshot']['customer_timeout'], 31)
        self.assertEqual(self.dcc(task, record)['review_reasons'], [])
        with self.database.transaction() as db:
            core = load(db.execute('SELECT data FROM calls WHERE id=?', (fact['id'],)).fetchone()[0])
            self.assertEqual((core['resource_snapshot'], core['task_settings_snapshot']), snapshots)

    def test_12_internal_extension_and_direct_manual_permission_have_separate_guards(self):
        batch = self.import_batch()
        self.request('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=batch['customer_ids'], mode='manual', agent_id='agent_t1'))
        self.edit_resource('extensions', 'extension_t1', direct_outbound=False)
        self.online()
        self.reject('POST', '/api/calls', dict(customer_id=batch['customer_ids'][0]), 'RESOURCE_UNAVAILABLE', client=self.agent, core=True)
        task = self.create_task()
        self.import_dcc(task)
        self.action(task, 'start')
        self.assertEqual(self.simulate(task)['created_count'], 1, 'no direct manual permission does not disable task routing')
        self.finish()
        self.action(task, 'terminate')
        self.online(action='offline')
        self.edit_resource('extensions', 'extension_t1', direct_outbound=True, call_scope='internal')
        self.online()
        self.reject('POST', '/api/calls', dict(customer_id=batch['customer_ids'][0]), 'RESOURCE_UNAVAILABLE', client=self.agent, core=True)
        blocked = self.create_task()
        self.import_dcc(blocked)
        self.reject('POST', '/tasks/' + blocked['id'] + '/actions', dict(revision=self.task(blocked)['revision'], action='start'), 'RESOURCE_UNAVAILABLE')
        self.assert_no_calls(blocked)

    def test_13_ivr_dedup_final_save_start_simulate_never_fakes_business_completion(self):
        invalid = dict(type='ivr', name='未经确认去重', category_id='cat_simple', number_pool_id='pool_t1', ivr_flow_id='ivr_t1', duplicate_policy='task')
        self.reject('POST', '/tasks', invalid, 'CLEANUP_CONFIRM_REQUIRED')
        task = self.create_task('ivr', duplicate_policy='task', confirm_cleanup=True)
        originals = {}
        for _ in range(3):
            batch = self.import_batch(phone='13870008888')
            cid = batch['customer_ids'][0]
            originals[cid] = self.fixture_customer(cid, imported=dict(code='00001', zero=0, flag=False), values={'original': False})
            self.assign_ivr(task, batch)
        self.action(task, 'start')
        result = self.simulate(task, outcome='unanswered', count=100)
        self.assertEqual(result['created_count'], 1)
        summary = result['task']['execution_summary']
        self.assertEqual((summary['skipped'], summary['completed'], summary['actual_calls']), (2, 1, 1))
        for cid, original in originals.items():
            _, customer, _ = self.persisted_customer(cid)
            self.assertEqual(customer['imported'], original['imported'])
            self.assertEqual(customer['values'], original['values'])
            self.assertEqual(customer['status'], 'pending', 'execution complete/skip is not a business result')
            self.assertEqual(customer['task_id'], task['id'])
        detail = self.request('GET', '/tasks/' + task['id'])
        self.assertEqual(len(detail['calls']), 1)
        self.assertFalse(detail['calls'][0]['business_saved'])
        self.assertEqual(self.request('GET', '/reports/outbound?task_id=' + task['id'])['summary']['calls']['value'], 1)

    def test_14_paused_simulate_commits_cross_day_cleanup_without_reviving(self):
        task = self.create_task('ivr')
        old_batch = self.import_batch(phone='13870009990')
        new_batch = self.import_batch(phone='13870009991')
        self.assign_ivr(task, old_batch)
        self.assign_ivr(task, new_batch)
        self.action(task, 'start')
        self.action(task, 'pause')
        self.reject('PUT', '/tasks/' + task['id'], dict(revision=self.task(task)['revision'], retry_today='all'), 'CLEANUP_CONFIRM_REQUIRED')
        self.edit_task(task, retry_today='all', confirm_cleanup=True)
        cid = old_batch['customer_ids'][0]
        original = self.fixture_customer(cid, age=2, imported=dict(code='00001', zero=0, flag=False), values={'original': False})
        batch_revision = self.request('GET', '/batches/' + old_batch['id'])['batch']['revision']
        task = self.task(task)
        body = dict(revision=task['revision'], request_id='paused-cleanup-once', outcome='connected', count=100)
        stopped = self.request('POST', '/tasks/' + task['id'] + '/simulate', body)
        self.assertEqual((stopped['calls'], stopped['created_count'], stopped['reason'], stopped['task']['status']),
                         ([], 0, 'explicit_start_or_resume_required', 'paused'))
        self.assertEqual(self.request('POST', '/tasks/' + task['id'] + '/simulate', body), stopped)
        _, customer, _ = self.persisted_customer(cid)
        self.assertIsNone(customer['task_id'])
        self.assertEqual(customer['status'], 'unassigned')
        self.assertEqual((customer['imported'], customer['values']), (original['imported'], original['values']))
        self.assertEqual(self.request('GET', '/batches/' + old_batch['id'])['batch']['revision'], batch_revision + 1)
        self.assert_no_calls(task)
        self.action(task, 'resume')
        result = self.simulate(task, count=100)
        self.assertEqual([x['customer_id'] for x in result['calls']], new_batch['customer_ids'])
        self.assertEqual(result['task']['execution_summary']['removed'], 1)
        self.assertEqual(result['task']['execution_summary']['completed'], 1)

    def test_15_operator_published_scope_agent_ownership_tenant_and_delete_rules(self):
        task = self.create_task()
        record, unowned = self.import_dcc(task, [self.row(priority=9), self.row(priority=0)])['items']
        self.assertNotEqual(task['created_by'], 'operator')
        edited = self.edit_task(task, client=self.operator, name='运营可维护租户正式任务')
        self.assertTrue(edited['can_edit'])
        self.online()
        self.action(task, 'start', client=self.operator)
        fact = self.simulate(task, client=self.operator)['calls'][0]
        self.assertEqual(fact['customer_id'], record['customer_id'])
        self.assertEqual(self.dcc(task, record, self.agent)['id'], record['id'])
        self.reject('GET', '/tasks/' + task['id'] + '/dcc-records/' + unowned['id'], code='FORBIDDEN', status=403, client=self.agent)
        own_list = self.request('GET', '/tasks/' + task['id'] + '/dcc-records', client=self.agent)
        self.assertEqual([r['id'] for r in own_list['items']], [record['id']])
        self.reject('POST', '/tasks/' + task['id'] + '/dcc-records/' + record['id'] + '/submit', dict(
            revision=self.dcc(task, record)['revision'], request_id='agent-write', scenario='success'), 'FORBIDDEN', 403, self.agent)
        self.reject('GET', '/tasks/' + task['id'], code='FORBIDDEN', status=403, client=self.agent)
        other = self.client('super', 't2')
        self.reject('GET', '/tasks/' + task['id'], code='NOT_FOUND', status=404, client=other)
        self.reject('GET', '/tasks/' + task['id'] + '/dcc-records', code='NOT_FOUND', status=404, client=other)
        self.reject('GET', '/api/calls/' + fact['id'], code='NOT_FOUND', status=404, client=self.client('other', 't2'), core=True)
        self.finish()
        draft = self.create_task('ivr', ivr_flow_id=None)
        self.assertEqual(draft['status'], 'draft')
        self.assertFalse(self.request('GET', '/tasks/' + draft['id'], client=self.operator)['task']['can_edit'])
        self.reject('PUT', '/tasks/' + draft['id'], dict(revision=draft['revision'], name='不能修改他人草稿'), 'FORBIDDEN', 403, self.operator)
        self.reject('POST', '/tasks/' + draft['id'] + '/actions', dict(revision=draft['revision'], action='copy'), 'FORBIDDEN', 403, self.operator)
        empty = self.create_task('ivr')
        self.reject('DELETE', '/tasks/' + empty['id'], dict(revision=empty['revision']), 'FORBIDDEN', 403, self.operator)
        self.assertTrue(self.request('DELETE', '/tasks/' + empty['id'], dict(revision=empty['revision']), self.admin)['ok'])
        for scenario in (None, 'pending', 'error', 'success'):
            protected = self.create_task()
            self.import_dcc(protected, scenario=scenario)
            for client in (self.super, self.admin):
                self.reject('DELETE', '/tasks/' + protected['id'], dict(revision=self.task(protected)['revision']), 'TASK_IN_USE', client=client)
            self.assert_no_calls(protected)

    def test_16_explicit_draft_is_transient_strict_bool_publish_before_start(self):
        task = self.create_task('ivr', save_as_draft=True)
        self.assertEqual(task['status'], 'draft')
        self.assertNotIn('save_as_draft', task)
        before = self.sqlite_bytes('platform_tasks')
        for value in (0, 1, 'true', 'false', None, [], {}):
            with self.subTest(invalid_boolean=value):
                self.reject('POST', '/tasks', dict(type='ivr', name='非法草稿布尔', category_id='cat_simple',
                    number_pool_id='pool_t1', ivr_flow_id='ivr_t1', save_as_draft=value), 'VALIDATION_ERROR', 422)
                self.reject('PUT', '/tasks/' + task['id'], dict(revision=task['revision'], save_as_draft=value), 'VALIDATION_ERROR', 422)
                self.assertEqual(self.sqlite_bytes('platform_tasks'), before)
        self.assign_ivr(task, self.import_batch())
        self.reject('POST', '/tasks/' + task['id'] + '/actions', dict(revision=task['revision'], action='start'), 'INVALID_TASK_STATE')
        self.assert_no_calls(task)
        published = self.edit_task(task, save_as_draft=False)
        self.assertEqual(published['status'], 'ready')
        self.assertNotIn('save_as_draft', published)
        with self.database.transaction() as db:
            self.assertNotIn('save_as_draft', json_get(db, 'platform_tasks', task['id'], 't1'))
        self.action(task, 'start')
        for state in ('running', 'paused'):
            with self.subTest(active_state=state):
                if state == 'paused':
                    self.action(task, 'pause')
                saved = self.task(task)
                before = self.sqlite_bytes('platform_tasks', task['id'])
                self.reject('PUT', '/tasks/' + task['id'], dict(revision=saved['revision'], save_as_draft=True), 'TASK_LOCKED')
                self.assertEqual(self.sqlite_bytes('platform_tasks', task['id']), before)
                self.assertEqual(self.task(task)['status'], state)
        self.action(task, 'resume')
        self.assertEqual(self.simulate(task)['created_count'], 1)

    def test_17_copy_is_new_draft_without_customers_calls_or_dcc_and_cleanup_is_explicit(self):
        self.online()
        task = self.create_task(customer_timeout=43, description='复制配置不是复制业务历史')
        self.import_dcc(task)
        self.action(task, 'start')
        self.simulate(task)
        self.finish()
        source = self.task(task)
        source_bytes = self.sqlite_bytes('platform_tasks', task['id'])
        customers_before = self.sqlite_bytes('customers')
        calls_before = self.sqlite_bytes('calls')
        ledger_before = self.sqlite_bytes('platform_operations')
        copy = self.action(task, 'copy')
        self.assertNotEqual(copy['id'], task['id'])
        self.assertEqual((copy['status'], copy['total'], copy['attempt_count'], copy['attempts']), ('draft', 0, 0, {}))
        self.assertNotIn('save_as_draft', copy)
        for key in ('type', 'category_id', 'group_id', 'number_pool_id', 'import_source', 'customer_timeout', 'description'):
            self.assertEqual(copy[key], source[key], key)
        self.assertEqual(self.sqlite_bytes('customers'), customers_before)
        self.assertEqual(self.sqlite_bytes('calls'), calls_before)
        self.assertEqual(self.sqlite_bytes('platform_operations'), ledger_before)
        self.assertEqual(self.sqlite_bytes('platform_tasks', task['id']), source_bytes)
        detail = self.request('GET', '/tasks/' + copy['id'])
        self.assertEqual((detail['customers'], detail['calls']), ([], []))
        self.assertEqual(self.request('GET', '/tasks/' + copy['id'] + '/dcc-records')['total'], 0)
        self.reject('POST', '/tasks/' + copy['id'] + '/actions', dict(revision=copy['revision'], action='start'), 'INVALID_TASK_STATE')
        dangerous = self.create_task('ivr', duplicate_policy='task', retry_today='all', confirm_cleanup=True)
        before = {table: self.sqlite_bytes(table) for table in ('platform_tasks', 'platform_operations', 'platform_audit')}
        for confirmation in ({}, dict(confirm_cleanup=False)):
            self.reject('POST', '/tasks/' + dangerous['id'] + '/actions', dict(
                revision=dangerous['revision'], action='copy', **confirmation), 'CLEANUP_CONFIRM_REQUIRED')
            self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
        copied = self.request('POST', '/tasks/' + dangerous['id'] + '/actions', dict(
            revision=dangerous['revision'], action='copy', confirm_cleanup=True))
        self.assertEqual((copied['status'], copied['duplicate_policy'], copied['retry_today']), ('draft', 'task', 'all'))
        self.assertEqual(copied['execution_cleanup_confirmation']['confirmed_by'], 'super')
        self.assertEqual(copied['total'], 0)
        self.assert_no_calls(copied)

    def test_18_generic_csv_no_header_dynamic_aliases_six_raw_fields_and_quoted_note(self):
        category = self.category()
        note = '首行\n' + '注' * 497
        self.assertEqual(len(note), 500)
        raw = dict(store_code=' 00001 ', store_name=' 门店 甲 ', series_code='00002',
                   series_name=' 车系乙 ', smart_code='0', lead_created_at=' 2026-11-07 08:00:00 ')
        row = ['字' * 40, '138 1234-5678', note, '000001', *raw.values()]
        preview = self.preview_csv(self.csv_text([row], bom=True), category['id'])
        self.assertEqual((preview['total'], preview['valid_count'], preview['error_count']), (1, 1, 0))
        saved = self.commit_csv(preview)['batch']
        _, customer, _ = self.persisted_customer(saved['customer_ids'][0])
        self.assertEqual((customer['name'], customer['phone'], customer['lead_code'], customer['note']),
                         ('字' * 40, '13812345678', '000001', note))
        self.assertEqual({key: customer['imported'][key] for key in raw}, raw)
        self.assertEqual(customer['imported']['contact_note'], note)
        headers = ['客户称呼', '客户号码', '联系备注', category['code_label'], '意向门店编码', '意向门店名称',
                   '意向车系编码', '意向车系', 'smartCode', '留资时间']
        preview = self.preview_csv(self.csv_text([headers,
            ['固定电话', '021-5555 0001', 'quoted, note\n下一行', '001', *raw.values()]], bom=True), category['id'])
        self.assertEqual((preview['valid_count'], preview['error_count']), (1, 0))
        batch = self.commit_csv(preview)['batch']
        _, customer, _ = self.persisted_customer(batch['customer_ids'][0])
        self.assertEqual((customer['phone'], customer['lead_code']), ('02155550001', '001'))
        self.assertEqual({key: customer['imported'][key] for key in raw}, raw)
        self.assertEqual(customer['note'], 'quoted, note\n下一行')
        external_alias = self.preview_csv('客户称呼,客户号码,外部单据标识\n别名客户,13912345678,000099\n', category['id'])
        self.assertEqual(external_alias['rows'][0]['lead_code'], '000099')
        self.assertEqual(external_alias['valid_count'], 1)

    def test_19_generic_csv_exact_customer_and_one_megabyte_http_boundaries(self):
        rows = [['name', 'phone']] + [['客户' + str(index), '138' + str(index).zfill(8)] for index in range(2000)]
        text = self.csv_text(rows) + '\n\n'
        preview = self.preview_csv(text)
        self.assertEqual((preview['total'], preview['valid_count'], preview['error_count']), (2000, 2000, 0))
        committed = self.commit_csv(preview)
        self.assertEqual(committed['imported_count'], 2000)
        with self.database.transaction() as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM customers WHERE json_extract(data,'$.batch_id')=?",
                (committed['batch']['id'],)).fetchone()[0], 2000)
        before = {table: self.sqlite_bytes(table) for table in ('platform_imports', 'platform_batches', 'customers')}
        self.reject('POST', '/import/preview', dict(category_id='cat_simple', csv_text=self.csv_text(rows + [['第2001位', '13999999999']])), 'VALIDATION_ERROR', 422)
        self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
        small = 'name,phone\nOne,13811112222\n'
        exact = small + '\n' * (1024 * 1024 - len(small.encode('utf-8')))
        self.assertEqual(len(exact.encode('utf-8')), 1024 * 1024)
        body = dict(category_id='cat_simple', csv_text=exact)
        self.assertLess(len(dump(body).encode('utf-8')), 3 * 1024 * 1024)
        boundary = self.preview_csv(exact)
        self.assertEqual((boundary['total'], boundary['valid_count']), (1, 1))
        before = self.sqlite_bytes('platform_imports')
        self.reject('POST', '/import/preview', dict(category_id='cat_simple', csv_text=exact + '\n'), 'VALIDATION_ERROR', 422)
        self.assertEqual(self.sqlite_bytes('platform_imports'), before)

    def test_20_generic_csv_invalid_first_does_not_claim_phone_and_unknown_header_is_atomic(self):
        text = self.csv_text([['客户称呼', '客户号码', '线索编码'], ['', '13812345678', 'BAD'],
                             ['首条有效', '138 1234-5678', '00001'], ['重复有效号', '13812345678', 'LATER']])
        preview = self.preview_csv(text)
        self.assertEqual((preview['valid_count'], preview['error_count']), (1, 2))
        self.assertFalse(preview['rows'][0]['valid'])
        self.assertFalse(any('重复' in error for error in preview['rows'][0]['errors']))
        self.assertTrue(preview['rows'][1]['valid'])
        self.assertEqual(preview['rows'][1]['errors'], [])
        self.assertTrue(any('重复' in error for error in preview['rows'][2]['errors']))
        batch = self.commit_csv(preview, allow_partial=True)['batch']
        self.assertEqual(len(batch['customer_ids']), 1)
        _, customer, _ = self.persisted_customer(batch['customer_ids'][0])
        self.assertEqual((customer['name'], customer['phone'], customer['lead_code']), ('首条有效', '13812345678', '00001'))
        before = {table: self.sqlite_bytes(table) for table in ('platform_imports', 'platform_batches', 'customers')}
        error = self.reject('POST', '/import/preview', dict(category_id='cat_simple',
            csv_text='客户称呼,客户号码,未知原始资料\n不能静默丢弃,13912345678,KEEP-ME\n'), 'VALIDATION_ERROR', 422)
        self.assertIn('未注册', error['message'])
        self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)

    def test_21_generic_csv_typed_business_code_name_note_and_phone_validation(self):
        category = self.category()
        text = self.csv_text([['客户称呼', '客户号码', '联系备注', category['code_label']],
            ['字' * 40, '13812345670', '注' * 500, '0' * 100], ['缺业务码', '13812345671', '', ''],
            ['字' * 41, '13812345672', '注' * 501, 'B' * 101], ['号码缺区号', '55550001', '', '001']])
        preview = self.preview_csv(text, category['id'])
        self.assertEqual((preview['valid_count'], preview['error_count']), (1, 3))
        self.assertTrue(any(category['code_label'] in reason and '必填' in reason for reason in preview['rows'][1]['errors']))
        self.assertEqual(len(preview['rows'][2]['errors']), 3)
        self.assertTrue(any('国内手机号' in reason for reason in preview['rows'][3]['errors']))
        batch = self.commit_csv(preview, allow_partial=True)['batch']
        _, customer, _ = self.persisted_customer(batch['customer_ids'][0])
        self.assertEqual((len(customer['name']), len(customer['note']), customer['lead_code']), (40, 500, '0' * 100))
        valid = self.preview_csv('客户称呼,客户号码,工单编码\n前导零,13912345678,001\n', category['id'])
        batch = self.commit_csv(valid)['batch']
        self.assertEqual(self.persisted_customer(batch['customer_ids'][0])[1]['lead_code'], '001')
        legacy = self.preview_csv('客户称呼,客户号码\n旧分类无业务码,13712345678\n')
        self.assertEqual(legacy['valid_count'], 1)
        batch = self.commit_csv(legacy)['batch']
        self.assertEqual(self.persisted_customer(batch['customer_ids'][0])[1]['lead_code'], '')

    def test_22_generic_import_is_admin_only_but_operator_can_import_formal_dcc_task(self):
        text = '客户称呼,客户号码\n权限原行,13812345678\n'
        preview = self.preview_csv(text)
        before = {table: self.sqlite_bytes(table) for table in ('platform_imports', 'platform_batches', 'customers')}
        for client in (self.operator, self.agent):
            self.reject('POST', '/import/preview', dict(category_id='cat_simple', csv_text=text), 'FORBIDDEN', 403, client)
            self.reject('POST', '/import/' + preview['id'] + '/commit', dict(revision=preview['revision']), 'FORBIDDEN', 403, client)
            self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
        self.reject('POST', '/import/' + preview['id'] + '/commit', dict(revision=preview['revision']), 'FORBIDDEN', 403, self.admin)
        self.assertEqual(self.commit_csv(preview)['imported_count'], 1)
        admin_preview = self.preview_csv(text, client=self.admin)
        self.assertEqual(self.commit_csv(admin_preview, self.admin)['imported_count'], 1)
        task = self.create_task()
        self.assertEqual((task['created_by'], task['status']), ('super', 'ready'))
        receipt = self.import_dcc(task, client=self.operator)
        self.assertEqual((receipt['saved_count'], receipt['rejected_count']), (1, 0))
        self.assertEqual(receipt['items'][0]['import_state'], 'accepted')
        self.reject('POST', '/tasks/' + task['id'] + '/import-manual', dict(revision=self.task(task)['revision'],
            request_id='agent-cannot-import-dcc', batch_name='禁止坐席导入', rows=[self.row()], scenario='success'), 'FORBIDDEN', 403, self.agent)
        self.assert_no_calls(task)

    def test_23_disabled_category_refuses_new_business_but_preserves_live_and_saved_work(self):
        category = self.category(refs=[dict(field_id='f_note')])
        batch = self.import_batch(category_id=category['id'])
        self.request('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=batch['customer_ids'], mode='manual', agent_id='agent_t1'))
        self.online()
        self.agent.ok('POST', '/api/calls', dict(customer_id=batch['customer_ids'][0]))
        ended, saved = self.finish()
        live = self.agent.ok('POST', '/api/calls', dict(customer_id=batch['customer_ids'][0]))
        live = self.agent.ok('POST', '/api/calls/' + live['id'] + '/transition', dict(revision=live['revision'], action='connect'))
        task = self.create_task('ivr', category_id=category['id'])
        self.assign_ivr(task, self.import_batch(phone='13912345678', category_id=category['id']))
        self.action(task, 'start')
        pending = self.preview_csv('客户称呼,客户号码,工单编码\n待提交,13712345678,00003\n', category['id'])
        before = {table: self.sqlite_bytes(table) for table in ('calls', 'records', 'customers', 'platform_tasks')}
        disabled = self.super.ok('PUT', '/api/categories/' + category['id'], dict(revision=category['revision'],
            enabled=False, code_label='停用后的编码名', prefix='LATER', name='停用后分类名'))
        self.assertIs(disabled['enabled'], False)
        self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
        self.reject('POST', '/tasks', dict(type='ivr', name='禁止新任务', category_id=category['id'],
            number_pool_id='pool_t1', ivr_flow_id='ivr_t1'), 'CATEGORY_DISABLED')
        self.reject('POST', '/import/preview', dict(category_id=category['id'],
            csv_text='客户称呼,客户号码,lead_code\n禁止新导入,13612345678,00004\n'), 'CATEGORY_DISABLED')
        self.reject('POST', '/import/' + pending['id'] + '/commit', dict(revision=pending['revision']), 'CATEGORY_DISABLED')
        self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
        fetched = self.agent.ok('GET', '/api/calls/' + live['id'])
        self.assertEqual(fetched['snapshot']['category'], category)
        self.assertEqual(fetched['phase'], 'connected')
        self.assertEqual(saved['record']['snapshot']['category'], category)
        live = self.agent.ok('POST', '/api/calls/' + live['id'] + '/transition', dict(
            revision=live['revision'], action='hangup', hangup_party='agent'))
        completed = self.agent.ok('POST', '/api/calls/' + live['id'] + '/save', dict(
            revision=live['revision'], values={'f_note': '停用后保存既有通话'}, handling_result='continue'))
        self.assertEqual(completed['record']['snapshot']['category'], category)
        self.assertEqual(self.simulate(task)['created_count'], 1, 'already accepted task uses its existing category history')
        with self.database.transaction() as db:
            old = load(db.execute('SELECT data FROM records WHERE id=?', (saved['record']['id'],)).fetchone()[0])
            self.assertEqual(old, saved['record'])

    def test_24_manual_default_pool_live_resources_snapshots_and_last_assignment(self):
        batch = self.import_batch()
        cid = batch['customer_ids'][0]
        self.request('POST', '/batches/' + batch['id'] + '/assign', dict(revision=batch['revision'],
            customer_ids=[cid], mode='manual', agent_id='agent_t1'))
        self.fixture_customer(cid, imported=dict(code='00001', zero=0, flag=False), values={'original': False},
            fixture_provenance='isolated synthetic manual source with exact zero and false')
        self.online()

        def unavailable(code='RESOURCE_UNAVAILABLE', status=409):
            before = {table: self.sqlite_bytes(table) for table in ('calls', 'customers', 'records', 'platform_call_facts')}
            with self.database.transaction() as db:
                seat_before = db.execute('SELECT CAST(data AS BLOB) FROM platform_agent_state WHERE agent_id=?', ('agent_t1',)).fetchone()[0]
            self.reject('POST', '/api/calls', dict(customer_id=cid), code, status, client=self.agent, core=True)
            self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)
            with self.database.transaction() as db:
                self.assertEqual(db.execute('SELECT CAST(data AS BLOB) FROM platform_agent_state WHERE agent_id=?', ('agent_t1',)).fetchone()[0], seat_before)
            self.assertIsNone(self.agent.ok('GET', '/api/session')['active_call'])

        with self.subTest(resource='no enabled default pool'):
            self.edit_resource('number-pools', 'pool_t1', enabled=False)
            unavailable()
            self.edit_resource('number-pools', 'pool_t1', enabled=True)
        other_pool = self.request('POST', '/resources/number-pools', dict(name='非默认人工合成池', number_ids=['number_t1']))
        with self.subTest(resource='ambiguous persisted defaults'):
            with self.synthetic_resource_fixture('number-pools', other_pool['id'], is_default=True):
                unavailable()
        with self.subTest(resource='all local caller switches off'):
            self.edit_resource('numbers', 'number_t1', local_outbound_enabled=False)
            unavailable()
            self.edit_resource('numbers', 'number_t1', local_outbound_enabled=True)
        with self.subTest(resource='persisted disabled provider'):
            with self.synthetic_resource_fixture('alicti-accounts', 'alicti_t1', enabled=False):
                # get_resource's specific dependency error is deliberately retained.
                unavailable('RESOURCE_DISABLED')
        provider = self.resource('alicti-accounts', 'alicti_t1')
        with self.subTest(resource='missing caller navigation'):
            self.edit_resource('alicti-accounts', 'alicti_t1', caller_navigations=[])
            unavailable()
            self.edit_resource('alicti-accounts', 'alicti_t1', caller_navigations=provider['caller_navigations'])
        with self.subTest(resource='persisted provider binding lost'):
            with self.synthetic_resource_fixture('alicti-accounts', 'alicti_t1', tenant_ids=[]):
                # Lost tenant visibility fails before resource readiness and must
                # not be converted into a cross-tenant resource-information leak.
                unavailable('NOT_FOUND', status=404)

        # Explicit old-schema-2 synthetic rows, never a runtime DB or reseed.
        # Their historical duplicate display names are not new name collisions.
        other_provider = self.resource('alicti-accounts', 'alicti_t2')
        self.assertNotEqual(provider['name'], other_provider['name'], 'new synthetic seeds must have unique global provider names')
        legacy_name = '旧schema2同名AliCti合成账号'
        provenance = 'isolated legacy synthetic provider duplicate-name compatibility fixture; no reseed'
        with self.synthetic_resource_fixture('alicti-accounts', 'alicti_t1', name=legacy_name, provenance=provenance), \
             self.synthetic_resource_fixture('alicti-accounts', 'alicti_t2', name=legacy_name, provenance=provenance):
            other_bytes = self.sqlite_bytes('platform_resources', 'alicti_t2')
            legacy_nav = [dict(name='历史同名安全导航维护', customer_clids_group='LEGACY-NAV')]
            updated = self.edit_resource('alicti-accounts', 'alicti_t1', caller_navigations=legacy_nav)
            self.assertEqual((updated['name'], updated['caller_navigations']), (legacy_name, legacy_nav))
            updated = self.edit_resource('alicti-accounts', 'alicti_t1', remark='历史同名安全备注维护')
            self.assertEqual((updated['name'], updated['remark']), (legacy_name, '历史同名安全备注维护'))
            self.assertIn(dump(legacy_name).encode('utf-8'), self.sqlite_bytes('platform_resources', 'alicti_t1')['alicti_t1'])
            self.assertEqual(self.sqlite_bytes('platform_resources', 'alicti_t2'), other_bytes, 'maintenance must not backfill a different old provider')

            def collision(method, path, body, field='name'):
                before = {table: self.sqlite_bytes(table) for table in (
                    'platform_resources', 'platform_audit', 'platform_config_records', 'customers', 'calls')}
                error = self.reject(method, path, body, 'DUPLICATE')
                self.assertEqual(error['details']['field'], field)
                self.assertEqual({table: self.sqlite_bytes(table) for table in before}, before)

            collision('POST', '/resources/alicti-accounts', dict(name=legacy_name, code='LEGACY_NEW_COLLISION',
                enterprise_id='9000401', brand_customer_name='新建同名应拒绝的合成品牌'))
            occupied = self.request('POST', '/resources/alicti-accounts', dict(name='新建已占用合成厂商名',
                code='LEGACY_RENAME_TARGET', enterprise_id='9000402', brand_customer_name='改名目标合成品牌'))
            current = self.resource('alicti-accounts', 'alicti_t1')
            collision('PUT', '/resources/alicti-accounts/alicti_t1', dict(revision=current['revision'], name=occupied['name']))
            collision('PUT', '/resources/alicti-accounts/alicti_t1', dict(revision=current['revision'], code=other_provider['code']), field='code')
            self.assertEqual(self.resource('alicti-accounts', 'alicti_t1')['name'], legacy_name)
            self.assertEqual(self.sqlite_bytes('platform_resources', 'alicti_t2'), other_bytes)
        self.assertEqual(self.resource('alicti-accounts', 'alicti_t1')['name'], provider['name'])
        self.assertEqual(self.resource('alicti-accounts', 'alicti_t2')['name'], other_provider['name'])

        call = self.agent.ok('POST', '/api/calls', dict(customer_id=cid))
        self.assertEqual((call['number_id'], call['number_pool_id'], call['extension_id'], call['agent_id']),
                         ('number_t1', 'pool_t1', 'extension_t1', 'agent_t1'))
        self.assertEqual(call['caller_number'], self.resource('numbers', 'number_t1')['phone'])
        self.assertEqual(call['caller_navigation_group'], provider['caller_navigations'][0]['customer_clids_group'])
        snapshot = deepcopy(call['resource_snapshot'])
        self.assertEqual(snapshot['number_pool']['id'], 'pool_t1')
        self.assertEqual([item['id'] for item in snapshot['numbers']], ['number_t1'])
        self.assertEqual([item['id'] for item in snapshot['providers']], ['alicti_t1'])
        self.assertEqual((snapshot['agent']['id'], snapshot['extension']['id']), ('agent_t1', 'extension_t1'))
        with self.database.transaction() as db:
            state = json_get(db, 'platform_agent_state', 'agent_t1', 't1')
            self.assertEqual(state['last_assigned_at'], call['started_at'])
        call = self.agent.ok('POST', '/api/calls/' + call['id'] + '/transition', dict(revision=call['revision'], action='connect'))
        live_bytes = self.sqlite_bytes('calls', call['id'])
        self.edit_resource('numbers', 'number_t1', local_outbound_enabled=False)
        self.assertEqual(self.sqlite_bytes('calls', call['id']), live_bytes)
        self.assertEqual(self.agent.ok('GET', '/api/calls/' + call['id'])['phase'], 'connected')
        call = self.agent.ok('POST', '/api/calls/' + call['id'] + '/transition', dict(revision=call['revision'], action='hangup'))
        saved = self.agent.ok('POST', '/api/calls/' + call['id'] + '/save', dict(revision=call['revision'],
            handling_result='continue', values={'f_note': '号码停用后的合法话后保存'}))
        self.assertEqual(saved['record']['call_id'], call['id'])
        calls_before = self.sqlite_bytes('calls', call['id'])
        facts_before = self.sqlite_bytes('platform_call_facts', call['id'])
        records_before = self.sqlite_bytes('records', saved['record']['id'])
        self.online(action='offline')
        self.edit_resource('numbers', 'number_t1', name='未来新号码名称')
        self.edit_resource('number-pools', 'pool_t1', comment='未来新池备注')
        self.edit_resource('alicti-accounts', 'alicti_t1', remark='未来新厂商备注',
            caller_navigations=[dict(name='未来导航', customer_clids_group='FUTURE-NAV')])
        self.edit_resource('agents', 'agent_t1', name='未来新坐席名称')
        self.edit_resource('extensions', 'extension_t1', codec='myopus,alaw,ulaw')
        self.assertEqual(self.agent.ok('GET', '/api/calls/' + call['id'])['resource_snapshot'], snapshot)
        self.assertEqual(self.request('GET', '/call-records/' + call['id'])['resource_snapshot'], snapshot)
        self.assertEqual(self.sqlite_bytes('calls', call['id']), calls_before)
        self.assertEqual(self.sqlite_bytes('platform_call_facts', call['id']), facts_before)
        self.assertEqual(self.sqlite_bytes('records', saved['record']['id']), records_before)

    def test_25_all_task_reference_shapes_guard_ready_running_paused_and_live(self):
        voice = self.request('POST', '/resources/ivr-flows', dict(name='仅voice_flow引用的合成流程', script='原始流程'))
        number = self.request('POST', '/resources/numbers', dict(name='仅caller_number引用的合成号码', phone='02155507777', alicti_account_id='alicti_t1'))
        allowed = self.request('POST', '/resources/time-conditions', dict(name='仅allowed数组引用', priority=2,
            weekdays=[1, 2, 3, 4, 5, 6, 7], time_start='00:00', time_end='23:59'))
        forbidden = self.request('POST', '/resources/time-conditions', dict(name='仅forbidden数组引用', priority=3,
            mode='date', date_start='2099-01-01', date_end='2099-12-31', time_start='00:00', time_end='23:59'))
        task = self.create_task(assignment_mode='agents', group_id=None, agent_ids=['agent_t1'],
            caller_mode='number', number_pool_id=None, caller_number_id=number['id'], voice_flow_id=voice['id'],
            time_mode='limited', allowed_time_ids=[allowed['id']], forbidden_time_ids=[forbidden['id']])
        self.import_dcc(task, [self.row(), self.row()])
        refs = [('ivr-flows', voice['id'], dict(script='不能改写引用中的流程')),
                ('numbers', number['id'], dict(name='不能改写引用中的号码')),
                ('agents', 'agent_t1', dict(name='不能改写引用中的坐席')),
                ('time-conditions', allowed['id'], dict(time_start='00:01')),
                ('time-conditions', forbidden['id'], dict(time_start='00:01'))]
        # Even a ready task holds a live reference against physical deletion.
        for kind, rid, _ in refs:
            before = self.sqlite_bytes('platform_resources')
            error = self.reject('DELETE', '/resources/' + kind + '/' + rid,
                dict(revision=self.resource(kind, rid)['revision']), 'RESOURCE_IN_USE')
            self.assertEqual(error['details']['task_id'], task['id'])
            self.assertEqual(self.sqlite_bytes('platform_resources'), before)
        self.action(task, 'start')  # offline seats make task-ref, not online-seat, guard decisive
        for state in ('running', 'paused'):
            if state == 'paused':
                self.action(task, 'pause')
            self.assertEqual(self.task(task)['status'], state)
            for kind, rid, changes in refs:
                self.assert_resource_guard(kind, rid, change=changes, task=task)
        self.online()
        self.action(task, 'resume')
        fact = self.simulate(task)['calls'][0]
        snapshot = deepcopy(fact['resource_snapshot'])
        self.action(task, 'pause')
        live_before = self.sqlite_bytes('calls', fact['id'])
        for kind, rid, changes in refs:
            self.assert_resource_guard(kind, rid, change=changes, task=None if kind == 'agents' else task)
        self.assertEqual(self.sqlite_bytes('calls', fact['id']), live_before)
        self.assertEqual(self.agent.ok('GET', '/api/session')['active_call']['id'], fact['id'])
        self.finish()
        self.assertEqual(self.request('GET', '/call-records/' + fact['id'])['resource_snapshot'], snapshot)

    def test_26_ready_start_commits_all_expired_cleanup_without_losing_history(self):
        manual_batch = self.import_batch(phone='13870006000')
        self.request('POST', '/batches/' + manual_batch['id'] + '/assign', dict(revision=manual_batch['revision'],
            customer_ids=manual_batch['customer_ids'], mode='manual', agent_id='agent_t1'))
        self.online()
        self.agent.ok('POST', '/api/calls', dict(customer_id=manual_batch['customer_ids'][0]))
        self.finish()
        history = {table: self.sqlite_bytes(table) for table in ('calls', 'records', 'platform_call_facts')}
        for kind in ('ivr', 'predictive'):
            with self.subTest(kind=kind):
                task = self.create_task(kind, retry_today='all', confirm_cleanup=True)
                if kind == 'ivr':
                    batch = self.import_batch(phone='13870006001')
                    self.assign_ivr(task, batch)
                    cids = batch['customer_ids']
                else:
                    receipt = self.import_dcc(task, [self.row(), self.row()])
                    dcc_before = [self.dcc(task, record) for record in receipt['items']]
                    batch = self.request('GET', '/batches/' + receipt['batch_id'])['batch']
                    cids = [record['customer_id'] for record in receipt['items']]
                originals = {}
                for cid in cids:
                    originals[cid] = self.fixture_customer(cid, age=2, owner='agent',
                        imported=dict(code='00001', zero=0, flag=False), values={'original': False},
                        fixture_provenance='isolated synthetic accepted customer assignment explicitly backdated two days')
                batch_before = self.request('GET', '/batches/' + batch['id'])['batch']
                ready = self.task(task)
                self.assertEqual(ready['status'], 'ready')
                status, result = self.super.request('POST', '/api/platform/tasks/' + task['id'] + '/actions',
                    dict(revision=ready['revision'], action='start'))
                self.assertEqual(status, 200, result)
                self.assertEqual((result['status'], result['pause_reason'], result['reason'], result['calls'], result['created_count']),
                                 ('paused', 'no_effective_customers', 'no_effective_customers', [], 0))
                self.assertEqual(result['execution_summary']['effective'], 0)
                self.assertEqual(result['execution_summary']['removed'], len(cids))
                self.assertEqual(result['total'], 0)
                persisted = self.task(task)
                self.assertEqual((persisted['status'], persisted['pause_reason']), ('paused', 'no_effective_customers'))
                self.assertEqual(set(persisted['removed_customer_ids']), set(cids))
                for cid, original in originals.items():
                    owner, customer, _ = self.persisted_customer(cid)
                    self.assertEqual(owner, 'agent')
                    self.assertIsNone(customer['task_id'])
                    self.assertIsNone(customer['assignment_mode'])
                    self.assertEqual(customer['status'], 'unassigned')
                    for key in ('name', 'phone', 'lead_code', 'category_id', 'batch_id', 'imported', 'values'):
                        self.assertEqual(customer[key], original[key], key)
                    self.assertIs(type(customer['imported']['zero']), int)
                    self.assertIs(customer['imported']['flag'], False)
                    self.assertIs(customer['values']['original'], False)
                    if kind == 'predictive':
                        self.assertTrue(customer['dcc_managed'])
                        self.assertEqual(customer['dcc_record_id'], original['dcc_record_id'])
                self.assertEqual(self.request('GET', '/batches/' + batch['id'])['batch']['revision'], batch_before['revision'] + 1)
                self.assert_no_calls(task)
                self.assertEqual({table: self.sqlite_bytes(table) for table in history}, history)
                removed_bytes = self.sqlite_bytes('customers')
                batch_revision = self.request('GET', '/batches/' + batch['id'])['batch']['revision']
                again = self.action(task, 'resume')
                self.assertEqual((again['status'], again['reason'], again['created_count']), ('paused', 'no_effective_customers', 0))
                self.assertEqual(self.sqlite_bytes('customers'), removed_bytes)
                self.assertEqual(self.request('GET', '/batches/' + batch['id'])['batch']['revision'], batch_revision)
                if kind == 'predictive':
                    for record in dcc_before:
                        current = self.dcc(task, record)
                        self.assertEqual(current['responses'], record['responses'])
                        self.assertEqual(current['results'], record['results'])


if __name__ == '__main__':
    unittest.main()
