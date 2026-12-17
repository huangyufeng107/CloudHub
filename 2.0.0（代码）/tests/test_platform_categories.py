"""Production schema-2 category metadata over real HTTP and isolated SQLite.

No runtime paths, service.handle shortcuts, telephony, Node or browser are used.
The legacy schema-1 HTTP suite remains a separate compatibility gate.
"""
from __future__ import annotations

import http.cookiejar
import json
import os
from pathlib import Path
import secrets
import sqlite3
import sys
import tempfile
import threading
import unittest
from unittest import mock
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from src.platform_fields import PRESETS
from src.platform_server import make_server
from src.platform_service import PlatformService


class CategoryClient:
    def __init__(self, base):
        self.base = base
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self, method, path, body=None):
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode()
        request = urllib.request.Request(self.base + path, data,
            {'Content-Type': 'application/json'}, method=method)
        try:
            response = self.opener.open(request, timeout=15)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            return response.status, json.loads(response.read())

    def ok(self, method, path, body=None):
        status, value = self.request(method, path, body)
        if status >= 400:
            raise AssertionError((method, path, status, value))
        return value

    def login(self, user, tenant='t1'):
        self.ok('POST', '/api/login', dict(username=user,
            password=os.environ['CLOUD_DEMO_PASSWORD']))
        self.ok('POST', '/api/context', dict(platform='cloud', tenant_id=tenant))
        return self


class PlatformCategoryRegression(unittest.TestCase):
    def setUp(self):
        environment = mock.patch.dict(os.environ,
            {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(24)})
        environment.start()
        self.addCleanup(environment.stop)
        self.temp = tempfile.TemporaryDirectory(prefix='platform-category-http-')
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / 'isolated-schema2.sqlite3'
        self.server = make_server(port=0, db_path=self.path)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.addCleanup(self.close_server)
        self.thread.start()
        self.base = 'http://127.0.0.1:' + str(self.server.server_port)
        self.super = CategoryClient(self.base).login('super')
        self.admin = CategoryClient(self.base).login('admin')
        self.operator = CategoryClient(self.base).login('operator')
        self.agent = CategoryClient(self.base).login('agent')

    def close_server(self):
        try:
            if self.thread.is_alive():
                self.server.shutdown()
        finally:
            try:
                self.server.server_close()
            finally:
                self.thread.join(5)
                self.assertFalse(self.thread.is_alive(), 'HTTP thread did not stop')

    def raw(self, table, object_id=None):
        self.assertIn(table, ('categories', 'fields', 'calls', 'records', 'customers',
                             'platform_tasks', 'platform_operations', 'platform_audit'))
        connection = sqlite3.connect(self.path)
        try:
            query = 'SELECT id,CAST(data AS BLOB) FROM ' + table
            args = ()
            if object_id is not None:
                query += ' WHERE id=?'
                args = (object_id,)
            return dict(connection.execute(query + ' ORDER BY id', args))
        finally:
            connection.close()

    def categories(self, client=None):
        return (client or self.super).ok('GET', '/api/categories')['items']

    def category(self, category_id, client=None):
        return next(c for c in self.categories(client) if c['id'] == category_id)

    def create(self, client=None, **changes):
        body = dict(name='元数据分类', code='METADATA', code_label='工单编码',
                    prefix='CASE', enabled=True, refs=[])
        body.update(changes)
        status, value = (client or self.super).request('POST', '/api/categories', body)
        self.assertEqual(status, 201, value)
        return value

    def update(self, category, client=None, **changes):
        return (client or self.super).ok('PUT', '/api/categories/' + category['id'],
            dict(revision=category['revision'], **changes))

    def reject(self, method, path, body, status=422, code='VALIDATION_ERROR', client=None):
        actual, value = (client or self.super).request(method, path, body)
        self.assertEqual(actual, status, value)
        self.assertEqual(value['error']['code'], code, value)
        return value['error']

    def batch(self, category, phone='13812345678'):
        preview = self.super.ok('POST', '/api/platform/import/preview', dict(
            filename='合成分类名单.csv', category_id=category['id'],
            csv_text='姓名,手机号,lead_code\n合成客户,' + phone + ',000001\n'))
        result = self.super.ok('POST', '/api/platform/import/' + preview['id'] + '/commit',
                               dict(revision=preview['revision']))
        return result['batch']

    def assign(self, batch, **target):
        return self.super.ok('POST', '/api/platform/batches/' + batch['id'] + '/assign',
            dict(revision=batch['revision'], customer_ids=batch['customer_ids'], **target))

    def online(self):
        seat = self.agent.ok('GET', '/api/platform/seats')['items'][0]
        self.agent.ok('POST', '/api/platform/seats/' + seat['id'] + '/presence',
                      dict(revision=seat['revision'], action='online'))

    def call(self, category):
        batch = self.batch(category)
        self.assign(batch, mode='manual', agent_id='agent_t1')
        self.online()
        return self.agent.ok('POST', '/api/calls', dict(customer_id=batch['customer_ids'][0]))

    def test_01_source_defaults_keep_all_thirteen_fields_and_legacy_rows(self):
        expected = [
            ('leadLevel', '线索等级', 'select', ['A级', 'B级', 'C级', 'D级']),
            ('intentionLevel', '意向等级', 'select', ['高意向', '中意向', '低意向', '无意向']),
            ('visitIntention', '到店意向', 'select', ['有意向', '暂不确定', '无意向']),
            ('testDriveIntention', '试驾意向', 'select', ['有意向', '暂不确定', '无意向']),
            ('plannedVisitAt', '计划到店时间', 'datetime', []),
            ('plannedStoreName', '计划到店门店', 'text', []),
            ('serviceConcern', '服务反馈', 'textarea', []),
            ('serviceSatisfaction', '服务满意度', 'select', ['满意', '一般', '不满意']),
            ('nextServiceDate', '计划保养日期', 'date', []),
            ('activityInterest', '参与意向', 'select', ['愿意参加', '待考虑', '不参加']),
            ('participantCount', '参加人数', 'number', []),
            ('interestedItems', '感兴趣的活动', 'multiselect', ['到店体验', '试驾体验', '车主活动'])]
        self.assertEqual(PRESETS, expected)
        for tenant in ('t1', 't2'):
            with self.subTest(tenant=tenant):
                self.super.ok('POST', '/api/context', dict(platform='cloud', tenant_id=tenant))
                bootstrap = self.super.ok('GET', '/api/bootstrap')
                fields = {f['id']: f for f in bootstrap['fields']}
                for key, label, kind, options in expected:
                    field = fields['bp_' + tenant + '_' + key]
                    self.assertEqual((field['label'], field['kind'], field['options'],
                                      field['business_key']), (label, kind, options, key))
                    self.assertTrue(field['enabled'])
                    self.assertEqual(field['bindings'], [])
                ids = ['bp_' + tenant + '_' + row[0] for row in expected]
                series = 'f_series' if tenant == 't1' else 'f2_series'
                self.assertEqual(fields[series]['kind'], 'interface')
                self.assertEqual(fields[series]['semantic'], 'intention_series')
                self.assertEqual(fields[ids[5]]['semantic'], 'planned_store')
                categories = {c['id']: c for c in bootstrap['categories']}
                for suffix, code, label, prefix, refs in (
                    ('lead', 'LEAD', '线索编码', 'LEAD', ids[:6] + [series]),
                    ('aftersales', 'AFTERSALES', '售后单号', 'AS', ids[6:9]),
                    ('activity', 'ACTIVITY', '活动编码', 'ACT', ids[9:])):
                    category = categories['cat_' + suffix + '_' + tenant]
                    self.assertEqual((category['code'], category['code_label'], category['prefix']),
                                     (code, label, prefix))
                    self.assertIs(category['enabled'], True)
                    self.assertFalse(category['deleted'])
                    self.assertEqual(category['revision'], 1)
                    self.assertEqual(category['refs'], [dict(field_id=f, visible=True,
                        required=False, order=i + 1) for i, f in enumerate(refs)])
                legacy_ids = ('cat_sales', 'cat_simple') if tenant == 't1' else ('cat_t2',)
                for category_id in legacy_ids:
                    self.assertFalse({'code_label', 'prefix', 'enabled'} & categories[category_id].keys())

    def test_02_admin_super_maintain_operator_agent_cannot_but_read_disabled(self):
        category = self.create(client=self.admin, enabled=False)
        self.assertIs(category['enabled'], False)
        for client in (self.operator, self.agent):
            self.reject('POST', '/api/categories', dict(name='无权', code='DENIED'),
                        status=403, code='FORBIDDEN', client=client)
            self.reject('PUT', '/api/categories/' + category['id'],
                        dict(revision=1, enabled=True), status=403, code='FORBIDDEN', client=client)
            self.assertIs(self.category(category['id'], client)['enabled'], False)
        enabled = self.update(category, enabled=True, prefix='LOCAL')
        disabled = self.update(enabled, client=self.admin, enabled=False)
        self.assertIs(disabled['enabled'], False)
        self.assertEqual(disabled['revision'], 3)
        self.assertEqual(json.loads(self.raw('categories', category['id'])[category['id']]), disabled)
        status, _ = CategoryClient(self.base).request('GET', '/api/categories')
        self.assertEqual(status, 401)

    def test_03_tenant_isolation_for_metadata_refs_and_code_uniqueness(self):
        first = self.create()
        before = self.raw('categories', first['id'])
        other = CategoryClient(self.base).login('super', 't2')
        self.assertNotIn(first['id'], {c['id'] for c in self.categories(other)})
        self.reject('PUT', '/api/categories/' + first['id'], dict(revision=1, enabled=False),
                    status=404, code='NOT_FOUND', client=other)
        second = self.create(client=other)
        self.assertNotEqual(first['id'], second['id'])
        self.reject('POST', '/api/categories', dict(name='越租户字段', code='FOREIGN',
            refs=[dict(field_id='f_note')]), status=404, code='NOT_FOUND', client=other)
        self.reject('PUT', '/api/categories/' + second['id'], dict(revision=1, prefix='STOLEN'),
                    status=404, code='NOT_FOUND', client=self.admin)
        self.assertEqual(self.raw('categories', first['id']), before)
        self.assertIs(self.category(second['id'], other)['enabled'], True)

    def test_04_revision_atomicity_partial_metadata_and_safe_new_defaults(self):
        category = self.create(refs=[dict(field_id='f_note', visible=True, required=False, order=4)])
        changed = self.update(category, code_label='  售后工单号  ', enabled=False)
        self.assertEqual(changed['code_label'], '售后工单号')
        self.assertEqual(changed['refs'], category['refs'])
        self.assertEqual(changed['prefix'], category['prefix'])
        self.assertEqual(changed['name'], category['name'])
        self.assertEqual(changed['code'], category['code'])
        before = self.raw('categories', category['id'])
        self.reject('PUT', '/api/categories/' + category['id'], dict(revision=1, enabled=True),
                    status=409, code='REVISION_CONFLICT')
        for revision in (None, True, '2', 2.0):
            self.reject('PUT', '/api/categories/' + category['id'],
                        dict(revision=revision, enabled=True), code='REVISION_REQUIRED')
        self.assertEqual(self.raw('categories', category['id']), before)
        default = self.super.ok('POST', '/api/categories', dict(name='使用新建缺省', code='DEFAULT'))
        self.assertEqual((default['code_label'], default['prefix'], default['enabled']),
                         ('业务编码', 'BIZ', True))
        legacy = self.category('cat_simple')
        updated = self.update(legacy, name='旧分类仍可维护')
        self.assertFalse({'code_label', 'prefix', 'enabled'} & updated.keys())
        preview = self.super.ok('POST', '/api/platform/import/preview', dict(
            category_id='cat_simple', csv_text='姓名,手机号\n旧无编码,13812340000\n'))
        self.assertEqual(preview['valid_count'], 1)

    def test_05_invalid_metadata_types_lengths_boolean_enum_and_immutable_code(self):
        category = self.create()
        before = self.raw('categories')
        invalid = [('code_label', value) for value in (None, 42, True, [], {}, '', '  ', '字' * 41)]
        invalid += [('prefix', value) for value in (None, 42, True, [], {}, 'P' * 21)]
        invalid += [('enabled', value) for value in (None, 0, 1, 'true', 'false', 'disabled', [], {})]
        for key, value in invalid:
            with self.subTest(key=key, value=value):
                self.reject('PUT', '/api/categories/' + category['id'],
                            dict(revision=category['revision'], **{key: value}))
                body = dict(name='非法不写入', code='INVALID', **{key: value})
                self.reject('POST', '/api/categories', body)
                self.assertEqual(self.raw('categories'), before)
        self.reject('PUT', '/api/categories/' + category['id'],
                    dict(revision=1, code='OTHER'), status=409, code='IMMUTABLE_FIELD')
        self.assertEqual(self.raw('categories'), before)
        changed = self.update(category, code=' METADATA ', code_label='字' * 40,
                              prefix='汉字- lower 0123456789')
        self.assertEqual(changed['code'], 'METADATA')
        self.assertEqual(changed['prefix'], '汉字- lower 0123456789')
        self.assertEqual(len(changed['code_label']), 40)
        changed = self.update(changed, prefix='')
        self.assertEqual(changed['prefix'], 'BIZ')

    def test_06_disable_and_metadata_edits_never_rewrite_call_record_or_accepted_task(self):
        category = self.create(refs=[dict(field_id='f_note')])
        first = self.call(category)
        first = self.agent.ok('POST', '/api/calls/' + first['id'] + '/transition',
                              dict(revision=first['revision'], action='connect'))
        first = self.agent.ok('POST', '/api/calls/' + first['id'] + '/transition',
                              dict(revision=first['revision'], action='hangup'))
        saved = self.agent.ok('POST', '/api/calls/' + first['id'] + '/save',
            dict(revision=first['revision'], values={'f_note': '原始冻结记录'}, handling_result='continue'))
        active = self.agent.ok('POST', '/api/calls', dict(customer_id=first['customer_id']))
        active = self.agent.ok('POST', '/api/calls/' + active['id'] + '/transition',
                               dict(revision=active['revision'], action='connect'))
        task = self.super.ok('POST', '/api/platform/tasks', dict(type='ivr', name='已受理历史任务',
            category_id=category['id'], number_pool_id='pool_t1', ivr_flow_id='ivr_t1'))
        batch = self.batch(category, phone='13812345679')
        self.assign(batch, mode='ivr', task_id=task['id'])
        task = self.super.ok('POST', '/api/platform/tasks/' + task['id'] + '/actions',
                             dict(revision=task['revision'], action='start'))
        self.assertEqual(task['status'], 'running')
        tables = ('calls', 'records', 'customers', 'platform_tasks')
        before = {table: self.raw(table) for table in tables}
        disabled = self.update(category, enabled=False, code_label='后来显示名', prefix='LATER', name='后来分类名')
        self.assertIs(disabled['enabled'], False)
        self.assertFalse(disabled['deleted'])
        self.assertEqual({table: self.raw(table) for table in tables}, before)
        detail = self.agent.ok('GET', '/api/calls/' + active['id'])
        self.assertEqual(detail['phase'], 'connected')
        self.assertEqual(detail['snapshot']['category'], category)
        self.assertEqual(saved['record']['snapshot']['category'], category)
        records = self.agent.ok('GET', '/api/records')['items']
        self.assertEqual(next(r for r in records if r['id'] == saved['record']['id']), saved['record'])
        # Existing inflight work may still hang up and save its own frozen schema.
        active = self.agent.ok('POST', '/api/calls/' + active['id'] + '/transition',
                               dict(revision=active['revision'], action='hangup'))
        result = self.agent.ok('POST', '/api/calls/' + active['id'] + '/save',
            dict(revision=active['revision'], values={'f_note': '停用后完成原通话'}, handling_result='continue'))
        self.assertEqual(result['record']['snapshot']['category'], category)
        before = {table: self.raw(table) for table in tables}
        enabled = self.update(disabled, enabled=True)
        self.assertIs(enabled['enabled'], True)
        self.assertEqual({table: self.raw(table) for table in tables}, before)
        self.assertEqual(self.category(enabled['id']), enabled)

    def test_07_ordinary_date_datetime_multiselect_validation_and_frozen_values(self):
        fields = []
        for label, kind, options in (('普通日期', 'date', []), ('普通日期时间', 'datetime', []),
                                      ('普通多选', 'multiselect', ['甲', '乙'])):
            fields.append(self.super.ok('POST', '/api/fields', dict(label=label,
                kind=kind, options=options, enabled=True, bindings=[])))
        category = self.create(refs=[dict(field_id=f['id']) for f in fields])
        call = self.call(category)
        values = {fields[0]['id']: '2028-02-29', fields[1]['id']: '2028-02-29T10:20:30+08:00',
                  fields[2]['id']: ['乙', '甲']}
        call = self.agent.ok('PUT', '/api/calls/' + call['id'] + '/draft',
                             dict(revision=call['revision'], values=values))
        self.assertEqual(call['values'], values)
        before = self.raw('calls')
        invalid = [(0, '2027-02-29'), (0, '2028-2-29'), (0, 20280229),
                   (1, '2028-02-29'), (1, '2028-13-01T12:00'), (1, False),
                   (2, '甲'), (2, ['甲', '甲']), (2, ['未配置']), (2, [42])]
        for index, bad in invalid:
            with self.subTest(index=index, bad=bad):
                altered = dict(values, **{fields[index]['id']: bad})
                self.reject('PUT', '/api/calls/' + call['id'] + '/draft',
                    dict(revision=call['revision'], values=altered), client=self.agent)
                self.assertEqual(self.raw('calls'), before)
        self.update(category, enabled=False)
        self.assertEqual(self.agent.ok('GET', '/api/calls/' + call['id'])['values'], values)
        self.assertEqual([f['kind'] for f in call['snapshot']['fields']],
                         ['date', 'datetime', 'multiselect'])

    def test_08_core_refs_bindings_archive_and_existing_seed_bytes_are_preserved(self):
        dependent = self.super.ok('POST', '/api/fields', dict(label='保留必需映射', kind='interface',
            dictionary_id='dict_generic', enabled=True, bindings=[dict(source_field_id='f_note',
                source_property='value', target_param='query', required=True)]))
        self.reject('POST', '/api/categories', dict(name='缺上游', code='MISSING',
            refs=[dict(field_id=dependent['id'])]), code='UPSTREAM_NOT_VISIBLE')
        category = self.create(refs=[dict(field_id='f_note', order=0),
            dict(field_id=dependent['id'], required=True, order=1)])
        self.reject('POST', '/api/categories', dict(name='元数据分类', code='DISTINCT'),
                    status=409, code='DUPLICATE_NAME')
        self.reject('POST', '/api/categories', dict(name='另一分类', code='metadata'),
                    status=409, code='DUPLICATE_CODE')
        before = self.raw('categories')
        self.reject('PUT', '/api/categories/' + category['id'], dict(revision=1,
            refs=[dict(field_id=dependent['id'])]), code='UPSTREAM_NOT_VISIBLE')
        self.assertEqual(self.raw('categories'), before)
        updated = self.update(category, enabled=False)
        self.assertEqual(updated['refs'], category['refs'])
        self.super.ok('DELETE', '/api/categories/' + updated['id'], dict(revision=updated['revision']))
        archived = self.category(category['id'])
        self.assertTrue(archived['deleted'])
        self.assertIs(archived['enabled'], False)
        self.reject('PUT', '/api/categories/' + archived['id'],
            dict(revision=archived['revision'], enabled=True), status=409, code='CATEGORY_ARCHIVED')
        connection = sqlite3.connect(self.path)
        try:
            archive = json.loads(connection.execute('SELECT archive FROM categories WHERE id=?',
                (category['id'],)).fetchone()[0])
            self.assertEqual(archive['category'], updated)
            # Simulate an earlier schema-2 seed or intentional administrator edit.
            # The unchanged one-time marker must prevent metadata backfill.
            old_seed = self.category('cat_lead_t1')
            for key in ('code_label', 'prefix', 'enabled'):
                old_seed.pop(key)
            connection.execute('UPDATE categories SET data=? WHERE id=?',
                (json.dumps(old_seed, ensure_ascii=False), old_seed['id']))
            connection.commit()
        finally:
            connection.close()
        before = {table: self.raw(table) for table in ('categories', 'fields', 'platform_operations')}
        PlatformService(self.path)
        self.assertEqual({table: self.raw(table) for table in before}, before)
        self.assertFalse({'code_label', 'prefix', 'enabled'} & self.category('cat_lead_t1').keys())
        connection = sqlite3.connect(self.path)
        try:
            self.assertEqual(connection.execute('PRAGMA integrity_check').fetchone()[0], 'ok')
            self.assertFalse(connection.execute('PRAGMA foreign_key_check').fetchall())
        finally:
            connection.close()


if __name__ == '__main__':
    unittest.main()
