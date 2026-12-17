"""AI external-service seam: verify the local demo through real HTTP and SQLite."""
import json
import os
from pathlib import Path
import secrets
import sqlite3
import tempfile
import threading
import unittest
from unittest.mock import patch

from test_http import Client
from platform_server import make_server
from platform_ai_integration import LocalAiFixtureAdapter

API = '/api/platform/nurture'
DEMO = API + '/ai-integration'


class AiIntegrationRegression(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(20)})
        env.start()
        self.addCleanup(env.stop)
        tmp = tempfile.TemporaryDirectory(prefix='platform-ai-demo-')
        self.addCleanup(tmp.cleanup)
        self.db = Path(tmp.name) / 'simulation.sqlite3'
        self.server = make_server(port=0, db_path=self.db, ai_integration_demo=True)
        self.server.RequestHandlerClass.log_message = lambda *a: None
        self.addCleanup(self.server.server_close)
        thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(thread.join, 5)
        self.addCleanup(self.server.shutdown)
        self.origin = f'http://127.0.0.1:{self.server.server_port}'
        self.admin = Client(self.origin)
        self.admin.login('admin')

    def dispatch(self, task, fixture='connected'):
        catalog = self.admin.ok('GET', DEMO + '/catalog')
        target = catalog['tasks'][0]
        reply = self.admin.ok('POST', DEMO + '/dispatch/' + task['nurture_task_id'],
                              dict(round_id=task['current_round'], scene_id=target['scene_id'],
                                   target_task_id=target['task_id'], fixture=fixture))
        self.assertFalse(reply['external_sent'])
        return reply

    def poll(self, dispatch):
        entry = dispatch['execution']
        return self.admin.ok('POST', DEMO + '/poll/' + dispatch['nurture_task_id'],
                             dict(round_id=entry['round_id'], execution_id=entry['id']))

    def detail(self, task):
        return self.admin.ok('GET', API + '/tasks/' + task['nurture_task_id'])['task']

    def test_connected_uses_original_round_and_bound_delivery_rules(self):
        task = self.admin.ok('POST', DEMO + '/leads', {})
        self.assertEqual(task['status'], '待AI外呼')
        dispatch = self.dispatch(task)
        self.assertEqual(dispatch['status'], '等待AI话单')
        replay = self.dispatch(task)
        self.assertTrue(replay['duplicate'])
        self.assertEqual(dispatch['execution']['id'], replay['execution']['id'])
        self.assertEqual(self.poll(dispatch)['execution']['status'], 'pending')
        self.assertEqual(self.detail(task)['calls'], [])
        closed = self.poll(dispatch)
        self.assertEqual((closed['current_round'], closed['status']), ('R1', '待下发'))
        cdr = self.detail(task)['calls'][0]
        self.assertEqual((cdr['round_id'], cdr['duration_seconds'], cdr['mode']),
                         ('R1', 32, 'local-simulation'))
        self.assertEqual(self.detail(task)['delivery']['resolved_fields'], {'AI通话秒数': 32})
        self.assertTrue(self.poll(dispatch)['duplicate'])
        self.assertEqual(len(self.detail(task)['calls']), 1)
        self.assertEqual(self.admin.ok('GET', API + '/delivery-records')['total'], 0)

    def test_zero_duration_and_late_replay_cannot_finish_next_round(self):
        task = self.admin.ok('POST', DEMO + '/leads', {})
        first = self.dispatch(task, 'unanswered')
        self.poll(first)
        nxt = self.poll(first)
        self.assertEqual((nxt['current_round'], nxt['status']), ('R2', '待AI外呼'))
        self.assertEqual(self.detail(task)['calls'][0]['duration_seconds'], 0)
        second = self.dispatch(nxt)
        stale = self.poll(first)
        self.assertTrue(stale['duplicate'])
        self.assertEqual((stale['current_round'], stale['status']), ('R2', '等待AI话单'))
        self.poll(second)
        self.poll(second)
        self.assertEqual([x['round_id'] for x in self.detail(task)['calls']], ['R1', 'R2'])

    def test_forbidden_unsafe_payload_wrong_scope_and_mislinked_result(self):
        agent = Client(self.origin)
        agent.login('agent')
        self.assertEqual(agent.request('GET', DEMO + '/catalog')[0], 403)
        anonymous = Client(self.origin)
        self.assertEqual(anonymous.request('GET', DEMO + '/catalog')[0], 401)
        self.assertEqual(self.admin.request('POST', DEMO + '/leads', {'phone': 'forbidden'})[0], 422)
        task = self.admin.ok('POST', DEMO + '/leads', {})
        other = self.admin.ok('POST', DEMO + '/leads', {})
        dispatch = self.dispatch(task)
        entry = dispatch['execution']
        wrong = {'round_id': 'R1', 'execution_id': entry['id']}
        self.assertEqual(self.admin.request('POST', DEMO + '/poll/' + other['nurture_task_id'], wrong)[0], 409)
        self.assertEqual(self.admin.request('POST', API + '/tasks/' + task['nurture_task_id'] + '/call', {})[0], 409)
        superuser = Client(self.origin)
        superuser.login('super', 't2')
        self.assertEqual(superuser.request('POST', DEMO + '/poll/' + task['nurture_task_id'], wrong)[0], 404)
        with patch.object(LocalAiFixtureAdapter, 'poll', return_value={'id': entry['id'], 'tenant_id': 't2'}):
            code, result = self.admin.request('POST', DEMO + '/poll/' + task['nurture_task_id'], wrong)
        self.assertEqual((code, result['error']['code']), (409, 'AI_RESULT_MISMATCH'))
        self.assertEqual(self.detail(task)['calls'], [])
        self.assertEqual(self.poll(dispatch)['execution']['status'], 'pending')

    def test_canonical_read_model_is_the_same_tenant_scoped_sqlite_record(self):
        owner = self.admin
        root = Client(self.origin)
        root.login('super', 't2')
        root.ok('POST','/api/platform/resources/accounts', dict(username='ai-qa-second',
            name='AI 验证二店管理员', role='ADMIN', tenant_ids=['t2'],
            password=os.environ['CLOUD_DEMO_PASSWORD']))
        second = Client(self.origin)
        second.login('ai-qa-second', 't2')
        a = owner.ok('POST', DEMO + '/leads?expected_tenant_id=t1', {})
        b = second.ok('POST', DEMO + '/leads?expected_tenant_id=t2', {})
        xid = self.dispatch(a)
        self.poll(xid)
        self.poll(xid)
        read = lambda t: f'?view=ai-simulation&expected_tenant_id={t}'
        for actor, mine, other, tid, outside in (
            (owner,a,b,'t1','t2'), (second,b,a,'t2','t1'),
        ):
            listed = actor.ok('GET', API + '/tasks' + read(tid))
            self.assertEqual([r['id'] for r in listed['items']], [mine['nurture_task_id']])
            actual = actor.ok('GET', API + '/tasks/' + mine['nurture_task_id'] + read(tid))['task']
            with sqlite3.connect(self.db) as db:
                rows = db.execute("SELECT data FROM platform_nurture WHERE tenant_id=? AND kind='nurture_task' AND id=?",
                    (tid, f'{tid}:nurture_task:{mine["nurture_task_id"]}')).fetchall()
                self.assertEqual(len(rows), 1)
                self.assertEqual(actual, json.loads(rows[0][0]))
                self.assertEqual(db.execute("SELECT count(*) FROM platform_nurture WHERE kind='prototype_kv'").fetchone()[0], 0)
            foreign_id = other['nurture_task_id']
            self.assertEqual(actor.request('GET', API + '/tasks/' + foreign_id + read(tid))[0], 404)
            self.assertEqual(actor.request('GET', API + '/tasks/' + foreign_id)[0], 404)
            self.assertEqual(actor.request('POST', DEMO + '/dispatch/' + foreign_id, {})[0], 404)
            self.assertEqual(actor.request('POST', DEMO + '/poll/' + foreign_id, {})[0], 404)
            self.assertEqual(actor.request('POST','/api/context', {'platform':'cloud','tenant_id':outside})[0], 403)
            denied = actor.request('POST', DEMO + '/leads?expected_tenant_id=' + outside, {})
            self.assertEqual((denied[0], denied[1]['error']['code']), (409,'TENANT_CONTEXT_CHANGED'))
        self.assertEqual(owner.request('GET','/api/platform/prototype-storage')[0], 404)
        self.assertEqual(owner.request('POST','/api/platform/prototype-storage', {})[0], 404)
        self.assertEqual(owner.ok('GET', API + '/tasks/' + a['nurture_task_id'])['task']['calls'][0]['duration_seconds'],32)
        self.assertEqual(second.ok('GET', API + '/tasks/' + b['nurture_task_id'])['task']['calls'],[])

    def test_customer_profiles_only_show_current_business_for_current_tenant(self):
        profiles=API+'/customer-profiles'
        self.assertEqual(self.admin.ok('GET',profiles)['items'],[])
        other=Client(self.origin)
        other.login('super','t2')
        foreign=other.ok('POST',DEMO+'/leads',{})
        local=self.admin.ok('POST',DEMO+'/leads',{})
        second=self.admin.ok('POST',DEMO+'/leads',{})
        sent=self.dispatch(local)
        self.poll(sent)
        self.poll(sent)
        with self.server.service.database.transaction() as db:
            current=self.server.service._n_get(db,'t1','nurture_task',local['nurture_task_id'])
            current['calls'].append(dict(mode='legacy',call_id='old-fixture'))
            self.server.service._n_put(db,'t1','nurture_task',current)
            legacy=dict(current,id='legacy-history',source_app_id='LEGACY',name='旧话单样例')
            self.server.service._n_put(db,'t1','nurture_task',legacy)
        items=self.admin.ok('GET',profiles)['items']
        self.assertEqual(len(items),1)  # r15: same authorized phone, separate tasks
        self.assertEqual(items[0]['task_count'],2)
        self.assertEqual(self.admin.request('GET',profiles+'/legacy-history')[0],404)
        self.assertEqual(self.admin.request('GET',profiles+'/'+foreign['nurture_task_id'])[0],404)
        self.assertEqual(other.request('GET',profiles+'/'+local['nurture_task_id'])[0],404)
        self.assertEqual(self.admin.request('GET',profiles+'?expected_tenant_id=t2')[0],409)
        self.assertEqual(self.admin.ok('GET',profiles+'/'+second['nurture_task_id'])['profile']['id'],items[0]['id'])
        recent=self.admin.ok('GET',profiles+'/'+local['nurture_task_id'])['profile']
        self.assertEqual(recent['last_contact_status'],'已接通')
        self.assertEqual({t['id'] for t in recent['tasks']},{local['nurture_task_id'],second['nurture_task_id']})
        self.assertEqual(next(t['state'] for t in recent['tasks'] if t['id']==local['nurture_task_id']),'待下发')
        self.assertEqual([r['duration_seconds'] for r in recent['contacts']],[32])
        self.assertEqual(self.detail(local)['calls'][-1]['call_id'],'old-fixture')

    def test_r15_profile_latest_single_visit_and_actual_dispatch(self):
        case=self.admin.ok('POST',DEMO+'/leads',{})
        tid=case['nurture_task_id']
        profile=API+'/customer-profiles/'+tid
        service=self.server.service
        with service.database.transaction() as db:
            t=service._n_get(db,'t1','nurture_task',tid)
            t['followups']=[dict(id='fu-old',round_id='R1',submitted_at='2026-11-27T11:00:00+08:00',
                       values={'intentLevel':'A','intentCar':'N7','intentStore':'A0906'}),
                       dict(id='fu-new',round_id='R1',submitted_at='2026-11-27T12:00:00+08:00',
                       values={'intentLevel':'B','visitDesc':'0007'},field_labels={'visitDesc':'原填写标签'})]
            service._n_put(db,'t1','nurture_task',t)
            service._n_put(db,'t1','delivery_record',dict(id='R15-DELIVERY',task_id=tid,
               sender_tenant_id='t1',target_type='externalSystem',target_id='TEST-TARGET',
               round_id='R1',attempt=1,status='awaitingReceipt',fields={'批次':'0007'},
               template_version='1.0',history=[],request_id='R15-REQUEST',lead_code=t['lead_code'],sent_at=t['created_at']))
        a=self.admin.ok('GET',profile)['profile']
        self.assertEqual(a['latest_followup'],dict(at='2026-11-27T12:00:00+08:00',intent='B',series=None,store=None))
        self.assertEqual((a['tasks'][0]['round_count'],a['tasks'][0]['followup_count']),(1,2))
        self.assertEqual(a['tasks'][0]['deliveries'],[])
        self.admin.ok('POST',API+'/delivery-records/R15-DELIVERY/update-receipt',dict(outcome='failed'))
        self.assertEqual(self.admin.ok('GET',profile)['profile']['tasks'][0]['deliveries'],[])
        sent=self.admin.ok('POST',API+'/delivery-records/R15-DELIVERY/retry',dict(outcome='accepted'))
        z=self.admin.ok('GET',profile)['profile']['tasks'][0]
        self.assertEqual(z['followup_count'],2)
        self.assertEqual(len(z['deliveries']),1)
        self.assertEqual((z['deliveries'][0]['receipt_id'],z['deliveries'][0]['fields']),(sent['receipt_id'],{'批次':'0007'}))

    def test_profile_latest_intake_does_not_replace_saved_visit_or_call(self):
        profiles = API + '/customer-profiles'
        with patch('platform_nurture.now', return_value='2026-12-08T09:00:00+08:00'):
            initial = self.admin.ok('POST', DEMO + '/leads', {})
        task_id = initial['nurture_task_id']
        with patch('platform_ai_integration.now', return_value='2026-12-08T09:05:00+08:00'):
            sent = self.dispatch(initial)
            self.poll(sent)
            self.poll(sent)
        self.assertEqual(self.admin.ok('GET', profiles)['items'][0].get('recent_source_type'), '外部应用')
        with self.server.service.database.transaction() as db:
            service = self.server.service
            task = service._n_get(db, 't1', 'nurture_task', task_id)
            task['followups'] = [dict(id='profile-visit', round_id='R1', submitted_at='2026-12-08T09:10:00+08:00',
                values={'visitResult':'完成本轮', 'intentLevel':'A'})]
            service._n_put(db, 't1', 'nurture_task', task)
        with patch('platform_nurture.now', return_value='2026-12-08T10:30:00+08:00'):
            preview = self.admin.ok('POST', API + '/batch-import/preview', dict(
                category_id='sub_nurture', assignment_rule_id='AI-INTEGRATION-DEMO',
                rows=[dict(hclueid='000007', name='手工模拟', phone='13900000000')]))
            self.admin.ok('POST', API + '/batch-import/commit', dict(preview_id=preview['id']))
        rows = self.admin.ok('GET', profiles)['items']
        self.assertEqual(len(rows),1)
        row = rows[0]
        self.assertEqual((row['recent_source_type'], row['external_lead_count'], row['import_batch_count']), ('手工导入', 2, 2))
        self.assertEqual((row['call_count'], row['last_contact_at'], row['last_contact_status']),
                         (1, '2026-12-08T09:05:00+08:00', '已接通'))
        self.assertEqual((row['latest_followup_result'], row['updated_at']), ('完成本轮', '2026-12-08T10:30:00+08:00'))
        profile = self.admin.ok('GET', profiles + '/' + task_id)['profile']
        self.assertEqual((profile['task_count'], profile['latest_followup']['intent']), (2, 'A'))

        with self.server.service.database.transaction() as db:
            service = self.server.service
            manual = next(r for r in service._n_rows(db,'t1','intake_receipt') if r['source_app_id']=='MANUAL-BATCH')
            manual['received_at'] = '2026-12-08T09:00:00+08:00'
            service._n_put(db, 't1','intake_receipt',manual)
        self.assertIsNone(self.admin.ok('GET', profiles)['items'][0]['recent_source_type'])


    def test_resume_keeps_business_records_and_rejects_ordinary_db(self):
        row = self.admin.ok('POST', DEMO + '/leads', {})
        submitted = self.dispatch(row)
        self.poll(submitted)
        self.poll(submitted)
        resumed = make_server(port=0, db_path=self.db, ai_integration_demo=True, resume_ai_simulation=True)
        try:
            with resumed.service.database.transaction() as db:
                saved = resumed.service._n_get(db, 't1', 'nurture_task', row['nurture_task_id'])
                self.assertEqual(saved['status'], '待下发')
                self.assertEqual(saved['calls'][0]['duration_seconds'], 32)
                catalog = resumed.service._n_get(db, 't1', 'ai_integration_catalog', 'simulation')
                self.assertEqual(catalog['catalog']['tasks'][0]['task_id'], 'SIM-AI-TASK-001')
        finally:
            resumed.server_close()
        normal_db = self.db.with_name('ordinary.sqlite3')
        ordinary = make_server(port=0, db_path=normal_db)
        ordinary.server_close()
        with self.assertRaises(ValueError):
            make_server(port=0, db_path=normal_db, ai_integration_demo=True, resume_ai_simulation=True)

    def test_requires_new_explicit_db_and_disabled_without_flag(self):
        with self.assertRaises(ValueError):
            make_server(port=0, ai_integration_demo=True)
        with self.assertRaises(ValueError):
            make_server(port=0, db_path=self.db, ai_integration_demo=True)
        self.server.service.ai_integration_demo = False
        self.assertEqual(self.admin.request('GET', DEMO + '/catalog')[0], 404)


if __name__ == '__main__':
    unittest.main()
