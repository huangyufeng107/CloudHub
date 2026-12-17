"""Real HTTP + SQLite regression for CHG-001 (isolated synthetic databases)."""
import concurrent.futures
import copy
import http.cookiejar
import importlib.util
import json
import os
import secrets
from unittest import mock
import pathlib
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))


class Client:
    def __init__(self, base):
        self.base = base
        self.passphrase = os.environ['CLOUD_DEMO_PASSWORD']
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self, method, path, data=None, headers=None):
        body = None if data is None else json.dumps(data, ensure_ascii=False).encode()
        req = urllib.request.Request(self.base + path, body, {'Content-Type': 'application/json', **(headers or {})}, method=method)
        try:
            response = self.opener.open(req, timeout=10)
        except urllib.error.HTTPError as error:
            response = error
        raw = response.read()
        try:
            result = json.loads(raw)
        except (ValueError, UnicodeDecodeError):
            result = raw
        return response.status, result

    def ok(self, method, path, data=None):
        status, result = self.request(method, path, data)
        if status >= 400:
            raise AssertionError(f'{method} {path} returned {status}: {result}')
        return result

    def login(self, username='agent', tenant='t1'):
        self.ok('POST', '/api/login', {'username': username, 'password': os.environ.get('CLOUD_DEMO_PASSWORD')})
        self.ok('POST', '/api/context', {'platform': 'cloud'})
        return self.ok('POST', '/api/context', {'platform': 'cloud', 'tenant_id': tenant})


class HTTPRegression(unittest.TestCase):
    def setUp(self):
        from server import make_server
        self.env = mock.patch.dict(os.environ, {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(18)})
        self.env.start()
        self.temp = tempfile.TemporaryDirectory(prefix='cloud-tests-')
        self.db = pathlib.Path(self.temp.name) / 'cloud.sqlite3'
        self.server = make_server('127.0.0.1', 0, str(self.db))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f'http://127.0.0.1:{self.server.server_address[1]}'
        self.agent = Client(self.base)
        self.agent.login()
        self.super = Client(self.base)
        self.super.login('super')
        self.admin = Client(self.base)
        self.admin.login('admin')

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(5)
        self.temp.cleanup()
        self.env.stop()

    def fail_request(self, client, method, path, data=None, statuses=(400, 403, 409, 422)):
        status, result = client.request(method, path, data)
        self.assertIn(status, statuses, (path, result))
        self.assertIn('error', result)
        return result

    def bootstrap(self):
        return self.super.ok('GET', '/api/bootstrap')

    def field(self, field_id):
        return next(x for x in self.bootstrap()['fields'] if x['id'] == field_id)

    def category(self, category_id):
        return next(x for x in self.bootstrap()['categories'] if x['id'] == category_id)

    def dictionary(self, dict_id):
        return next(x for x in self.bootstrap()['dictionaries'] if x['id'] == dict_id)

    def update_field(self, field_id, **changes):
        row = self.field(field_id)
        row.update(changes)
        return self.super.ok('PUT', '/api/fields/' + field_id, row)

    def update_category(self, category_id, **changes):
        row = self.category(category_id)
        row.update(changes)
        return self.super.ok('PUT', '/api/categories/' + category_id, row)

    def dict_update(self, dict_id, **changes):
        row = self.dictionary(dict_id)
        row.update(changes)
        return self.super.ok('PUT', '/api/dictionaries/' + dict_id, row)

    def create_field(self, label='联动选项', **changes):
        row = {'label': label, 'kind': 'interface', 'selection_mode': 'single', 'dictionary_id': 'dict_generic', 'options': [], 'enabled': True, 'bindings': []}
        row.update(changes)
        return self.super.ok('POST', '/api/fields', row)

    def start(self, customer='c2', connected=True):
        call = self.agent.ok('POST', '/api/calls', {'customer_id': customer})
        if connected:
            call = self.agent.ok('POST', f"/api/calls/{call['id']}/transition", {'revision': call['revision'], 'action': 'connect'})
        return call

    def draft(self, call, values, **changes):
        body = {'revision': call['revision'], 'values': values, 'handling_result': 'continue', 'note': ''}
        body.update(changes)
        return self.agent.ok('PUT', f"/api/calls/{call['id']}/draft", body)

    def query(self, call, field_id='f_series', **changes):
        body = {'field_id': field_id, 'values': call.get('draft', {}).get('values', {}), 'scenario': 'success'}
        body.update(changes)
        return self.agent.ok('POST', f"/api/calls/{call['id']}/query", body)

    def select(self, call, query, codes, field_id='f_series'):
        return self.agent.ok('POST', f"/api/calls/{call['id']}/selection", {'revision': call['revision'], 'field_id': field_id, 'query_id': query.get('query_id'), 'codes': codes})

    def hangup(self, call):
        return self.agent.ok('POST', f"/api/calls/{call['id']}/transition", {'revision': call['revision'], 'action': 'hangup'})

    def save(self, call, **changes):
        body = {'revision': call['revision'], 'handling_result': 'continue', 'note': '', 'values': call.get('draft', {}).get('values', {})}
        body.update(changes)
        return self.agent.ok('POST', f"/api/calls/{call['id']}/save", body)

    def test_CHECK_AUTH_explicit_platform_and_tenant(self):
        client = Client(self.base)
        self.fail_request(client, 'GET', '/api/bootstrap', statuses=(401,))
        client.ok('POST', '/api/login', {'username': 'agent', 'password': os.environ.get('CLOUD_DEMO_PASSWORD')})
        self.fail_request(client, 'GET', '/api/bootstrap', statuses=(400, 403, 409))
        client.ok('POST', '/api/context', {'platform': 'cloud'})
        self.fail_request(client, 'GET', '/api/bootstrap', statuses=(400, 403, 409))
        self.fail_request(client, 'POST', '/api/context', {'platform': 'cloud', 'tenant_id': 't2'})
        result = client.ok('POST', '/api/context', {'platform': 'cloud', 'tenant_id': 't1'})
        self.assertEqual(result['tenant']['id'], 't1')

    def test_CHECK_AUTH_login_and_cross_tenant(self):
        bad = Client(self.base)
        self.fail_request(bad, 'POST', '/api/login', {'username': 'agent', 'password': secrets.token_urlsafe(18)}, statuses=(401,))
        self.fail_request(self.agent, 'GET', '/api/customers/c_t2', statuses=(403, 404))
        self.fail_request(self.agent, 'POST', '/api/calls', {'customer_id': 'c_t2'}, statuses=(403, 404))
        self.fail_request(self.agent, 'POST', '/api/fields', {'label': '越权', 'kind': 'text'})

    def test_CHECK_105_dictionary_trim_unique_and_limits(self):
        row = self.super.ok('POST', '/api/dictionaries', {'name': '  Unique Alpha  ', 'capability': 'mapping_series', 'tenant_ids': [], 'enabled': True})
        self.assertEqual(row['name'], 'Unique Alpha')
        self.fail_request(self.super, 'POST', '/api/dictionaries', {'name': 'unique alpha', 'capability': 'mapping_series', 'tenant_ids': []})
        for name in (' ', '字' * 61):
            self.fail_request(self.super, 'POST', '/api/dictionaries', {'name': name, 'capability': 'mapping_series', 'tenant_ids': []})
        self.super.ok('POST', '/api/dictionaries', {'name': '字' * 60, 'capability': 'mapping_series', 'tenant_ids': []})

    def test_CHECK_156_private_shared_and_lost_permission(self):
        row = self.admin.ok('POST', '/api/dictionaries', {'name': '本租户专用测试', 'capability': 'generic_options', 'tenant_ids': ['t1']})
        self.assertEqual(row['tenant_ids'], ['t1'])
        self.fail_request(self.admin, 'POST', '/api/dictionaries', {'name': '伪造跨租户', 'capability': 'generic_options', 'tenant_ids': ['t1', 't2']})
        shared = self.dictionary('dict_mapping')
        self.fail_request(self.admin, 'PUT', '/api/dictionaries/dict_mapping', {**shared, 'name': '不许改共享'})
        expanded = self.super.ok('PUT', '/api/dictionaries/' + row['id'], {**row, 'tenant_ids': ['t1', 't2']})
        self.fail_request(self.admin, 'PUT', '/api/dictionaries/' + row['id'], {**expanded, 'name': '旧管理员不许改'})

    def test_CHECK_128_referenced_capability_and_stable_rename(self):
        old = self.dictionary('dict_mapping')
        renamed = self.dict_update('dict_mapping', name='Mapping改名保留ID')
        self.assertEqual(old['id'], renamed['id'])
        self.assertEqual(self.field('f_series')['dictionary_id'], old['id'])
        self.fail_request(self.super, 'PUT', '/api/dictionaries/dict_mapping', {**renamed, 'capability': 'generic_options'})
        self.fail_request(self.super, 'DELETE', '/api/dictionaries/dict_mapping', {'revision': renamed['revision']})
        self.fail_request(self.super, 'PUT', '/api/dictionaries/dict_mapping', {**old, 'name': '过期覆盖'}, statuses=(409,))

    def test_CHECK_140_unused_dictionary_can_delete_and_remains_deleted(self):
        row = self.super.ok('POST', '/api/dictionaries', {'name': '可删除来源', 'capability': 'generic_options', 'tenant_ids': ['t1']})
        self.super.ok('DELETE', '/api/dictionaries/' + row['id'], {'revision': row['revision']})
        self.assertNotIn(row['id'], [x['id'] for x in self.bootstrap()['dictionaries']])

    def test_CHECK_110_mapping_validation(self):
        field = self.create_field()
        base = {**field, 'bindings': [{'source_field_id': 'f_budget', 'source_property': 'value', 'target_param': 'budget', 'required': False}]}
        valid = self.super.ok('PUT', '/api/fields/' + field['id'], base)
        invalid_bindings = [
            [{'source_field_id': field['id'], 'source_property': 'code', 'target_param': 'self', 'required': False}],
            [{'source_field_id': 'f_budget', 'source_property': 'nope', 'target_param': 'budget', 'required': False}],
            [{'source_field_id': 'f_series', 'source_property': '__proto__', 'target_param': 'bad', 'required': False}],
            [{'source_field_id': 'f_series', 'source_property': 'name', 'target_param': 'foo.bar', 'required': False}],
            [{'source_field_id': 'f_series', 'source_property': 'name', 'target_param': 'x', 'required': False}, {'source_field_id': 'f_series', 'source_property': 'code', 'target_param': 'x', 'required': True}],
            [{'source_field_id': 'f_budget', 'source_property': 'value', 'target_param': 'a', 'required': False}, {'source_field_id': 'f_store', 'source_property': 'value', 'target_param': 'b', 'required': False}],
        ]
        for bindings in invalid_bindings:
            with self.subTest(bindings=bindings):
                self.fail_request(self.super, 'PUT', '/api/fields/' + field['id'], {**valid, 'bindings': bindings})

    def test_CHECK_110_cycle_and_unknown_safe_property(self):
        a = self.create_field('接口A')
        b = self.create_field('接口B', bindings=[{'source_field_id': a['id'], 'source_property': 'unknown_property', 'target_param': 'p', 'required': False}])
        self.fail_request(self.super, 'PUT', '/api/fields/' + a['id'], {**a, 'bindings': [{'source_field_id': b['id'], 'source_property': 'code', 'target_param': 'p', 'required': False}]})

    def test_CHECK_121_required_upstream_must_be_visible(self):
        field = self.create_field(bindings=[{'source_field_id': 'f_budget', 'source_property': 'value', 'target_param': 'budget', 'required': True}])
        category = self.category('cat_simple')
        self.fail_request(self.super, 'PUT', '/api/categories/cat_simple', {**category, 'refs': [{'field_id': field['id'], 'visible': True, 'required': False, 'order': 1}]})
        self.update_category('cat_simple', refs=[{'field_id': 'f_budget', 'visible': True, 'required': False, 'order': 1}, {'field_id': field['id'], 'visible': True, 'required': False, 'order': 2}])

    def test_CHECK_153_zero_mapped_not_dropped(self):
        field = self.create_field(bindings=[{'source_field_id': 'f_budget', 'source_property': 'value', 'target_param': 'budget', 'required': True}])
        self.update_category('cat_simple', refs=[{'field_id': 'f_budget', 'visible': True, 'required': False, 'order': 1}, {'field_id': field['id'], 'visible': True, 'required': False, 'order': 2}])
        call = self.draft(self.start(), {'f_budget': 0})
        result = self.query(call, field['id'])
        self.assertEqual(result['params']['budget'], 0)

    def test_CHECK_154_multi_source_full_arrays(self):
        self.update_field('f_series', selection_mode='multiple')
        field = self.create_field(bindings=[{'source_field_id': 'f_series', 'source_property': 'code', 'target_param': 'codes', 'required': True}, {'source_field_id': 'f_series', 'source_property': 'name', 'target_param': 'names', 'required': True}])
        cat = self.category('cat_sales')
        self.update_category('cat_sales', refs=cat['refs'] + [{'field_id': field['id'], 'visible': True, 'required': False, 'order': 99}])
        call = self.start('c1')
        result = self.query(call)
        codes = [x['code'] for x in result['items'][:2]]
        self.assertEqual(len(codes), 2)
        call = self.select(call, result, codes)
        result = self.query(call, field['id'])
        self.assertEqual(result['params']['codes'], codes)
        self.assertEqual(len(result['params']['names']), 2)

    def test_CHECK_133_frozen_mode_and_rules(self):
        call = self.start('c1')
        self.update_field('f_series', selection_mode='multiple', label='新名称不影响本通')
        self.update_category('cat_sales', refs=[])
        query = self.query(call)
        self.assertEqual(query['selection_mode'], 'single')
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/selection", {'revision': call['revision'], 'field_id': 'f_series', 'query_id': query['query_id'], 'codes': [x['code'] for x in query['items'][:2]]})
        call = self.hangup(call)
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/save", {'revision': call['revision'], 'values': {}, 'handling_result': 'continue'})

    def test_CHECK_152_picker_cancel_and_selection_confirmation(self):
        call = self.start('c1')
        q = self.query(call)
        after_query = self.agent.ok('GET', f"/api/calls/{call['id']}")
        self.assertFalse(after_query.get('draft', {}).get('values', {}).get('f_series'))
        call = self.select(call, q, [q['items'][0]['code']])
        self.assertEqual(call['draft']['values']['f_series']['code'], q['items'][0]['code'])
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/selection", {'revision': call['revision'], 'field_id': 'f_series', 'query_id': q['query_id'], 'codes': ['FORGED-CODE']})

    def test_CHECK_115_query_empty_error_timeout_conflict(self):
        call = self.start('c1')
        self.assertEqual(self.query(call, scenario='empty')['items'], [])
        for scenario in ('error', 'timeout', 'conflict'):
            self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/query", {'field_id': 'f_series', 'values': {}, 'scenario': scenario}, statuses=(400, 409, 422, 502, 504))
        self.assertTrue(self.query(call)['items'])

    def test_CHECK_135_same_condition_query_failure_preserves_valid_selection(self):
        call = self.start('c1')
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        values = copy.deepcopy(call['draft']['values'])
        values['f_store'] = '上海体验中心'
        call = self.draft(call, values)
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/query", {'field_id': 'f_series', 'values': values, 'scenario': 'timeout'}, statuses=(502, 504))
        self.save(self.hangup(call))

    def test_CHECK_122_revoke_restore_requires_reconfirmation(self):
        call = self.start('c1')
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        call = self.draft(call, {**call['draft']['values'], 'f_store': '本通原门店文本'})
        self.dict_update('dict_mapping', enabled=False)
        call = self.hangup(call)
        body = {'revision': call['revision'], 'handling_result': 'continue', 'values': call['draft']['values']}
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/save", body)
        self.dict_update('dict_mapping', enabled=True)
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/save", body)
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        self.save(call)

    def test_CHECK_123_optional_unavailable_selection_can_clear(self):
        cat = self.category('cat_sales')
        self.update_category('cat_sales', refs=[{**x, 'required': False} for x in cat['refs']])
        call = self.start('c1')
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        self.dict_update('dict_mapping', enabled=False)
        call = self.select(call, {}, [])
        self.assertFalse(call['draft']['values'].get('f_series'))
        self.save(self.hangup(call))

    def test_CHECK_QUERY_RACE_upstream_change_rejects_old_query(self):
        field = self.create_field(bindings=[{'source_field_id': 'f_budget', 'source_property': 'value', 'target_param': 'budget', 'required': True}])
        self.update_category('cat_simple', refs=[{'field_id': 'f_budget', 'visible': True, 'required': False, 'order': 1}, {'field_id': field['id'], 'visible': True, 'required': False, 'order': 2}])
        call = self.draft(self.start(), {'f_budget': 10})
        old_query = self.query(call, field['id'])
        call = self.draft(call, {'f_budget': 20})
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/selection", {'revision': call['revision'], 'field_id': field['id'], 'query_id': old_query['query_id'], 'codes': [old_query['items'][0]['code']]})

    def test_CHECK_DRAFT_RESULT_draft_revision_and_refresh(self):
        call = self.start()
        saved_draft = self.draft(call, {'f_note': '刷新后仍存在'}, note='未保存沟通备注')
        self.fail_request(self.agent, 'PUT', f"/api/calls/{call['id']}/draft", {'revision': call['revision'], 'values': {'f_note': '旧请求'}}, statuses=(409,))
        session = self.agent.ok('GET', '/api/session')
        self.assertEqual(session['active_call']['draft']['values']['f_note'], '刷新后仍存在')
        self.assertEqual(saved_draft['draft']['note'], '未保存沟通备注')
        self.fail_request(self.agent, 'POST', '/api/context', {'platform': 'ai'})
        self.fail_request(self.agent, 'POST', '/api/logout', {})

    def test_CHECK_155_continue_and_completed_count_once(self):
        call = self.hangup(self.start())
        first = self.save(call)
        again = self.save(call)
        self.assertEqual(first['record']['id'], again['record']['id'])
        customer = self.agent.ok('GET', '/api/customers/c2')['customer']
        self.assertEqual(customer['status'], 'pending')
        self.assertEqual(customer['followup_count'], 1)
        call2 = self.hangup(self.start())
        self.save(call2, handling_result='completed')
        customer = self.agent.ok('GET', '/api/customers/c2')['customer']
        self.assertEqual(customer['status'], 'completed')
        self.assertEqual(customer['followup_count'], 2)

    def test_CHECK_UNCONNECTED_independent_status_and_empty_required_exemption(self):
        call = self.hangup(self.start('c1', connected=False))
        self.assertIs(call['answered'], False)
        body = {'revision': call['revision'], 'values': {}, 'handling_result': 'continue', 'note': ''}
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/save", body)
        self.save(call, agent_call_status={'code': 711, 'description': '暂时无人接听'})

    def test_CHECK_UNCONNECTED_nonempty_bad_value_not_exempt(self):
        call = self.hangup(self.start('c1', connected=False))
        self.fail_request(self.agent, 'POST', f"/api/calls/{call['id']}/save", {'revision': call['revision'], 'values': {'f_series': {'code': 'x', 'name': '伪造'}}, 'handling_result': 'continue', 'agent_call_status': {'code': 711, 'description': '暂时无人接听'}})

    def test_CHECK_145_field_current_refs_block_but_snapshot_does_not(self):
        call = self.start('c1')
        field = self.field('f_series')
        self.fail_request(self.super, 'DELETE', '/api/fields/f_series', {'revision': field['revision']})
        self.update_category('cat_sales', refs=[])
        self.super.ok('DELETE', '/api/fields/f_series', {'revision': field['revision']})
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        call = self.draft(call, {**call['draft']['values'], 'f_store': '旧版门店'})
        self.save(self.hangup(call))
        dictionary = self.dictionary('dict_mapping')
        self.fail_request(self.super, 'DELETE', '/api/dictionaries/dict_mapping', {'revision': dictionary['revision']})

    def test_CHECK_147_category_archive_old_customer_can_continue(self):
        category = self.category('cat_sales')
        self.super.ok('DELETE', '/api/categories/cat_sales', {'revision': category['revision']})
        call = self.start('c1')
        self.assertTrue(call['snapshot']['fields'])
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        call = self.draft(call, {**call['draft']['values'], 'f_store': '归档分类仍可保存'})
        self.save(self.hangup(call))
        self.fail_request(self.super, 'PUT', '/api/categories/cat_sales', {**category, 'deleted': False})

    def test_CHECK_157_filter_zero_count_pagination_and_saved_only(self):
        initial = self.agent.ok('GET', '/api/customers?status=pending&page=1&page_size=10&max_count=0')
        self.assertGreaterEqual(initial['total'], 21)
        self.assertEqual(len(initial['items']), 10)
        self.assertTrue(all(x['followup_count'] == 0 for x in initial['items']))
        call = self.start()
        still_zero = self.agent.ok('GET', '/api/customers?status=pending&name=&min_count=0&max_count=0')
        self.assertEqual(initial['total'], still_zero['total'])
        self.save(self.hangup(call))
        result = self.agent.ok('GET', '/api/customers?status=pending&min_count=1&max_count=1&page_size=10')
        self.assertEqual(result['total'], 1)
        self.assertEqual(result['items'][0]['id'], 'c2')
        self.assertEqual(result['items'][0]['followup_count'], 1)
        self.assertEqual(self.super.ok('GET', '/api/customers?status=pending&min_count=1')['total'], 0)

    def test_CHECK_158_invalid_filter_does_not_mutate_records(self):
        before = self.agent.ok('GET', '/api/customers?status=pending')
        queries = ('min_count=-1', 'min_count=1.1', 'min_count=no', 'min_count=9007199254740992', 'min_count=2&max_count=1', 'from=2026-02-30T12:00', 'from=2026-11-06T13:00&to=2026-11-06T12:00')
        for query in queries:
            with self.subTest(query=query):
                self.fail_request(self.agent, 'GET', '/api/customers?status=pending&' + query, statuses=(400, 422))
        after = self.agent.ok('GET', '/api/customers?status=pending')
        self.assertEqual(before['total'], after['total'])
        self.assertEqual([x['id'] for x in before['items']], [x['id'] for x in after['items']])

    def test_CHECK_AUTH_manager_cannot_contact_another_owner(self):
        self.assertTrue(self.super.ok('GET', '/api/customers/c1')['customer'])
        self.fail_request(self.super, 'POST', '/api/calls', {'customer_id': 'c1'}, statuses=(403, 404))

    def test_CHECK_138_history_keeps_original_definition_and_values(self):
        call = self.draft(self.start(), {'f_note': '当通业务值'})
        result = self.save(self.hangup(call))
        self.update_field('f_note', label='后来改名', kind='text')
        records = self.agent.ok('GET', '/api/records')['items']
        record = next(x for x in records if x['id'] == result['record']['id'])
        field = next(x for x in record['snapshot']['fields'] if x['id'] == 'f_note')
        self.assertEqual(field['label'], '业务补充')
        self.assertEqual(field['kind'], 'textarea')
        self.assertEqual(record['values']['f_note'], '当通业务值')
        self.assertEqual(record['imported'], call['imported'])

    def test_CHECK_154_false_and_zero_interface_properties(self):
        field = self.create_field(bindings=[{'source_field_id': 'f_series', 'source_property': 'active', 'target_param': 'active_flag', 'required': True}, {'source_field_id': 'f_series', 'source_property': 'zero', 'target_param': 'zero_value', 'required': True}])
        cat = self.category('cat_sales')
        self.update_category('cat_sales', refs=cat['refs'] + [{'field_id': field['id'], 'visible': True, 'required': False, 'order': 99}])
        call = self.start('c1')
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        result = self.query(call, field['id'])
        self.assertIs(result['params']['active_flag'], False)
        self.assertEqual(result['params']['zero_value'], 0)

    def test_CHECK_153_required_missing_property_blocks_optional_omits_only_it(self):
        field = self.create_field(bindings=[{'source_field_id': 'f_series', 'source_property': 'not_supplied', 'target_param': 'missing', 'required': False}, {'source_field_id': 'f_series', 'source_property': 'code', 'target_param': 'series_code', 'required': True}])
        cat = self.category('cat_sales')
        self.update_category('cat_sales', refs=cat['refs'] + [{'field_id': field['id'], 'visible': True, 'required': False, 'order': 99}])
        call = self.start('c1')
        q = self.query(call)
        call = self.select(call, q, [q['items'][0]['code']])
        result = self.query(call, field['id'])
        self.assertNotIn('missing', result['params'])
        self.assertEqual(result['params']['series_code'], q['items'][0]['code'])

    def test_CHECK_DRAFT_RESULT_concurrent_save_exactly_once(self):
        call = self.hangup(self.start())
        body = {'revision': call['revision'], 'handling_result': 'completed', 'values': {}}
        def submit():
            return self.agent.request('POST', f"/api/calls/{call['id']}/save", body)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(lambda _: submit(), range(2)))
        self.assertTrue(all(status == 200 for status, _ in results), results)
        self.assertEqual(results[0][1]['record']['id'], results[1][1]['record']['id'])
        import sqlite3
        with sqlite3.connect(self.db) as db:
            self.assertEqual(db.execute('SELECT COUNT(*) FROM records WHERE call_id=?', (call['id'],)).fetchone()[0], 1)
            self.assertEqual(db.execute('SELECT COUNT(*) FROM simulated_events WHERE call_id=?', (call['id'],)).fetchone()[0], 1)

    def test_CHECK_158_minute_endpoints_and_no_followup_excluded(self):
        result = self.save(self.hangup(self.start()))
        import sqlite3
        with sqlite3.connect(self.db) as db:
            record = result['record']
            record['saved_at'] = '2026-11-06T12:34:59.999000+08:00'
            db.execute('UPDATE records SET saved_at=?,data=? WHERE id=?', (record['saved_at'], json.dumps(record, ensure_ascii=False), record['id']))
        result = self.agent.ok('GET', '/api/customers?status=pending&from=2026-11-06T12:34&to=2026-11-06T12:34')
        self.assertEqual([x['id'] for x in result['items']], ['c2'])
        self.assertEqual(self.agent.ok('GET', '/api/customers?status=pending&to=2026-11-06T12:33')['total'], 0)
        self.assertEqual(self.agent.ok('GET', '/api/customers?status=pending&from=2026-11-06T12:35')['total'], 0)

    def test_CHECK_EMPTY_CATALOG_restart_preserves_deleted_and_disabled(self):
        field = self.create_field('重启不补回字段', kind='text', dictionary_id=None)
        self.super.ok('DELETE', '/api/fields/' + field['id'], {'revision': field['revision']})
        self.dict_update('dict_generic', enabled=False)
        from server import make_server
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(5)
        self.server = make_server('127.0.0.1', 0, str(self.db))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f'http://127.0.0.1:{self.server.server_address[1]}'
        self.super = Client(self.base)
        self.super.login('super')
        self.assertNotIn(field['id'], [x['id'] for x in self.bootstrap()['fields']])
        self.assertIs(self.dictionary('dict_generic')['enabled'], False)

    def test_BUG_002_empty_optional_upstream_unavailable_does_not_block(self):
        field = self.create_field('空可选上游的独立下游', bindings=[{'source_field_id': 'f_series', 'source_property': 'code', 'target_param': 'series_code', 'required': False}])
        self.update_category('cat_simple', refs=[{'field_id': field['id'], 'visible': True, 'required': True, 'order': 1}])
        call = self.start()
        query = self.query(call, field['id'])
        self.assertNotIn('series_code', query['params'])
        call = self.select(call, query, [query['items'][0]['code']], field['id'])
        self.dict_update('dict_mapping', enabled=False)
        query2 = self.query(call, field['id'])
        self.assertEqual(query['params'], query2['params'])
        self.save(self.hangup(call))

    def test_CHECK_137_other_tenant_revoke_does_not_invalidate_current(self):
        call = self.start('c1')
        query = self.query(call)
        call = self.select(call, query, [query['items'][0]['code']])
        call = self.draft(call, {**call['draft']['values'], 'f_store': '本租户继续有效'})
        self.dict_update('dict_mapping', tenant_ids=['t1'])
        self.save(self.hangup(call))

    def test_ENGINEERING_return_to_platform_choice_persists(self):
        session = self.agent.ok('POST', '/api/context', {'platform': None})
        self.assertIsNone(session['platform'])
        self.assertIsNone(session['tenant'])
        fresh = self.agent.ok('GET', '/api/session')
        self.assertIsNone(fresh['platform'])
        self.fail_request(self.agent, 'GET', '/api/bootstrap', statuses=(400, 403, 409))

    def test_ENGINEERING_origin_protection(self):
        status, _ = self.super.request('POST', '/api/dictionaries', {'name': '跨站拒绝', 'capability': 'generic_options', 'tenant_ids': []}, {'Origin': 'https://evil.example'})
        self.assertIn(status, (400, 403))

    def test_ENGINEERING_health_static_and_db_integrity(self):
        health = Client(self.base).ok('GET', '/api/health')
        self.assertEqual(health['version'], '2.1.0')
        self.assertEqual(health['mode'], 'local')
        status, body = Client(self.base).request('GET', '/')
        self.assertEqual(status, 200)
        self.assertIn(b'<html', body.lower())
        import sqlite3
        with sqlite3.connect(self.db) as db:
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0], 'ok')
            self.assertEqual(db.execute('PRAGMA foreign_key_check').fetchall(), [])


if __name__ == '__main__':
    unittest.main(verbosity=2)
