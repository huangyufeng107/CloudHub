"""云培育中心 2.0.0（r13 冻结基线）真实 HTTP 与 SQLite 全链路集成测试。"""
from __future__ import annotations

from datetime import datetime, timedelta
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
from platform_common import TZ
from test_http import Client


class PlatformNurtureV2Regression(unittest.TestCase):
    def setUp(self):
        from platform_server import make_server
        self.env = mock.patch.dict(os.environ, {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(20)})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.temp = tempfile.TemporaryDirectory(prefix='platform-nurture-v2-')
        self.addCleanup(self.temp.cleanup)
        self.db = Path(self.temp.name) / 'platform.sqlite3'
        self.server = make_server(port=0, db_path=self.db)
        self.server.RequestHandlerClass.log_message = lambda *a: None
        self.addCleanup(self.server.server_close)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.close_server)
        self.base = f'http://127.0.0.1:{self.server.server_port}'
        self.super = Client(self.base); self.super.login('super')
        self.admin = Client(self.base); self.admin.login('admin')
        self.operator = Client(self.base); self.operator.login('operator')
        self.agent = Client(self.base); self.agent.login('agent')

    def close_server(self):
        try:
            self.server.shutdown()
        finally:
            self.thread.join(5)
            self.assertFalse(self.thread.is_alive())

    def req(self, method, path, body=None, client=None):
        if body is None and method in ('POST', 'PUT', 'DELETE', 'PATCH'):
            body = {}
        return (client or self.super).ok(method, '/api/platform/nurture' + path, body)

    def rej(self, method, path, body=None, client=None, statuses=(400, 401, 403, 404, 409, 422)):
        if body is None and method in ('POST', 'PUT', 'DELETE', 'PATCH'):
            body = {}
        status, value = (client or self.super).request(method, '/api/platform/nurture' + path, body)
        self.assertIn(status, statuses, (path, status, value))
        self.assertIn('error', value)
        return value['error']

    def test_predictive_task_enterprise_voice_and_scope(self):
        import sqlite3,json
        tasks='/api/platform/tasks'
        def req(method, suffix='', body=None, client=None):
            return (client or self.super).ok(method,tasks+suffix,body)
        def reject(method,suffix,body,code,client=None):
            status,payload=(client or self.super).request(method,tasks+suffix,body)
            self.assertIn(status,(403,404,409,422),payload)
            self.assertEqual(payload['error']['code'],code,payload)
        second=Client(self.base);second.login('super','t2')
        options=req('GET','/predictive-options')
        self.assertTrue(options['simulation'])
        voice=options['voice_options'][0]
        other=req('GET','/predictive-options',client=second)['voice_options'][0]
        self.assertNotEqual(voice['id'],other['id'])
        create=dict(name='隔离预外呼',type='predictive',import_source='rules',category_id='sub_nurture',
                    number_pool_id='pool_t1',group_id='group_t1',customer_voice_type='enterprise')
        reject('POST','',{**create,'customer_voice_id':other['id']},'INVALID_ENTERPRISE_VOICE')
        reject('POST','',{**create,'customer_voice_type':'public'},'INVALID_ENTERPRISE_VOICE')
        task=req('POST','',{**create,'customer_voice_id':voice['id'],'customer_voice_name':'不会保存这个名字'})
        suffix='/'+task['id']
        self.assertEqual(task['customer_voice_name'],voice['name'])
        self.assertEqual(req('GET',suffix)['task']['customer_voice_id'],voice['id'])
        self.assertEqual(req('GET','?type=predictive')['total'],1)
        reject('GET',suffix,None,'NOT_FOUND',second)
        reject('GET','/predictive-options?expected_tenant_id=t1',None,'TENANT_CONTEXT_CHANGED',second)
        reject('POST',suffix+'/simulate',{},'LOCKED_SOURCE')
        with sqlite3.connect(self.db) as db:
            val=json.loads(db.execute('SELECT data FROM platform_tasks WHERE id=? AND tenant_id=?',(task['id'],'t1')).fetchone()[0])
            self.assertEqual(val['customer_voice_id'],voice['id'])
            val.update(customer_voice_type='public',customer_voice_id='old-choice',customer_voice_name='旧公共提示音')
            db.execute('UPDATE platform_tasks SET data=? WHERE id=?',(json.dumps(val),task['id']))
        kept=req('PUT',suffix,dict(revision=task['revision'],name='改名不改旧语音'))
        self.assertEqual(kept['customer_voice_type'],'public')
        self.assertEqual(kept['customer_voice_id'],'old-choice')
        cleared=req('PUT',suffix,dict(revision=kept['revision'],customer_voice_type='none'))
        self.assertEqual((cleared['customer_voice_id'],cleared['customer_voice_name']),('',''))

    def test_r16_rule_business_codes_http_sqlite_and_legacy(self):
        import sqlite3,json
        config='/configs/assignment-rules'
        cat=self.req('GET','/category-tree')['subcategories']
        cid='sub_nurture'; category=next(x for x in cat if x['id']==cid)
        add_path=f'/category-tree/subcategories/{cid}/import-fields'
        self.assertEqual(self.rej('POST',add_path,dict(revision=category['revision'],label='批次',key='old'))['code'],'IMPORT_FIELD_ID_MANAGED')
        added=self.req('POST',add_path,dict(revision=category['revision'],label='活动批次'))
        fid=added['field']['id']
        self.assertEqual(added['field']['key'],fid)
        rules=[self.req('POST',config,dict(category_id=cid,name=f'r16 rule {i}')) for i in range(3)]
        paths=[config+'/'+r['id']+'/business-codes' for r in rules]
        def body(d,codes):return dict(version=d['version'],revision=d['revision'],category_revision=d['category_revision'],codes=codes)
        a=self.req('GET',paths[0]); b=self.req('GET',paths[1])
        self.assertEqual(self.rej('PUT',paths[0],body(a,{'phone':'name'}))['code'],'DUPLICATE_INTAKE_CODE')
        self.assertEqual(self.rej('PUT',paths[0],body(a,{'phone':'mobile'}),client=self.operator)['code'],'FORBIDDEN')
        for d,p,alias in [(a,paths[0],'mobile'),(b,paths[1],'customerTel')]:
            changed=self.req('PUT',p,body(d,{'phone':alias,fid:'batchKey'}))
            self.assertNotEqual(changed['version'],d['version'])
            self.assertEqual(changed,self.req('PUT',p,body(changed,{'phone':alias,fid:'batchKey'})))
            self.assertEqual(self.rej('PUT',p,body(d,{}))['code'],'REVISION_CONFLICT')
        def put(i,ref,values,**extra):
            return self.req('POST','/intake',dict(source_app_id='R16-TEST',request_id=ref,
              assignment_rule_id=rules[i]['id'],category_id=cid,values={'name':'模拟客户','hclueid':ref,**values},**extra))
        aa=put(0,'R16-X',{'mobile':'13900007101','batchKey':'0007'})
        bb=put(1,'R16-Y',{'customerTel':'13900007102','batchKey':'0008'})
        self.assertEqual((aa['task']['phone'],bb['task']['phone']),('13900007101','13900007102'))
        self.assertEqual(aa['task']['imported_snapshot'][fid],'0007')
        wrong=put(0,'R16-W',{'customerTel':'13900007103','phone':'13900007103'})
        self.assertNotIn('task',wrong)
        self.assertIn('手机号码缺失',wrong['receipt']['reason'])
        self.assertTrue(put(1,'R16-X',{'customerTel':'13900007104'})['duplicate'])
        old=put(2,'R16-OLD',{'phone':'13900007105'})
        self.assertEqual(old['receipt']['phone'],'13900007105')
        new=self.req('GET',paths[0])
        later=self.req('PUT',paths[0],body(new,{'phone':'newMobile',fid:'batchKey'}))
        self.assertNotEqual(later['version'],aa['receipt']['assignment_rule_version'])
        preview=self.req('POST','/batch-import/preview',dict(category_id=cid,assignment_rule_id=rules[0]['id'],
              rows=[dict(name='模拟文件',hclueid='R16-M',phone='13900007106')]))
        batch=self.req('POST','/batch-import/commit',dict(preview_id=preview['id']))
        self.assertTrue(batch.get('created_tasks') or batch.get('batch',{}).get('created_task_ids') or
                        any(x['phone']=='13900007106' for x in self.req('GET','/intake')['items']))
        with sqlite3.connect(self.db) as db:
            rows=[json.loads(r[0]) for r in db.execute("SELECT data FROM platform_nurture WHERE kind='intake_receipt' AND tenant_id='t1'")]
        self.assertEqual(next(x for x in rows if x['request_id']=='R16-X')['assignment_rule_version'],aa['receipt']['assignment_rule_version'])
        other=Client(self.base);other.login('super','t2')
        self.assertEqual(self.rej('GET',paths[0]+'?expected_tenant_id=t1',client=other)['code'],'TENANT_CONTEXT_CHANGED')
        self.assertEqual(self.rej('GET',paths[0],client=other)['code'],'NOT_FOUND')

    def test_ai_blacklist_keeps_manual_add_but_rejects_call_source(self):
        for source in (dict(source_type='ai'), dict(sourceType='AI'),
                       dict(source_call_id='SIM-REFUSAL'),
                       dict(sourceCallId='SIM-REFUSAL')):
            error = self.rej('POST', '/ai-blacklist', dict(phone='13900008882', **source),
                             client=self.admin, statuses=(422,))
            self.assertEqual(error['code'], 'AI_REFUSAL_REMOVED')
        self.assertEqual(self.req('GET', '/ai-blacklist', client=self.admin)['total'], 0)
        added = self.req('POST', '/ai-blacklist', dict(phone='13900008883',
                         reason='本地测试手工新增'), client=self.admin)
        self.assertEqual(self.req('GET', '/ai-blacklist', client=self.admin)['items'][0]['id'], added['id'])
        self.assertEqual(added['phone'], '13900008883')

    def test_01_member_external_identities_work_capabilities_and_tenant_uniqueness(self):
        # 运营/坐席只能读本人外部身份，不能修改 (FUNC-21001, BR-21002)
        agent_list = self.req('GET', '/member-identities', client=self.agent)['items']
        self.assertEqual([m['user_id'] for m in agent_list], ['agent'])
        self.rej('GET', '/member-identities/admin', client=self.agent, statuses=(403,))
        self.rej('PUT', '/member-identities/agent', dict(e3s_account='E3S-01'), client=self.agent, statuses=(403,))

        # 管理员首次设置、换绑、清空 e3sPlus 与企微员工号并留痕 (FUNC-21002~21007)
        res1 = self.req('PUT', '/member-identities/agent', dict(
            e3s_account='E3S-T1-001',
            wecom_account='WECOM-T1-001',
            account_type='operational',
            work_capabilities=['cloud', 'ai'],
        ), client=self.admin)
        self.assertEqual((res1['e3s_account'], res1['wecom_account']), ('E3S-T1-001', 'WECOM-T1-001'))
        self.assertEqual(res1['work_capabilities'], ['cloud', 'ai'])

        # 同租户内外部身份唯一，跨租户可重复 (BR-21003)
        err = self.rej('PUT', '/member-identities/operator', dict(e3s_account='e3s-t1-001'), client=self.admin, statuses=(409,))
        self.assertEqual(err['code'], 'DUPLICATE_IDENTITY')

        # 单独更新 e3sPlus 不影响企微员工号，清空留痕
        res2 = self.req('PUT', '/member-identities/agent', dict(e3s_account='E3S-T1-002'), client=self.admin)
        self.assertEqual((res2['e3s_account'], res2['wecom_account']), ('E3S-T1-002', 'WECOM-T1-001'))
        res3 = self.req('PUT', '/member-identities/agent', dict(e3s_account=''), client=self.admin)
        self.assertEqual(res3['e3s_status'], 'unbound')
        self.assertEqual([h['operation'] for h in res3['history']], ['set', 'set', 'replace', 'clear'])

        # 作业账号未选任何作业能力时拒绝保存 (AC-011)
        self.rej('PUT', '/member-identities/agent', dict(account_type='operational', work_capabilities=[]), client=self.admin, statuses=(422,))

    def test_02_seat_score_work_mode_schedule_and_daily_quota_workload(self):
        today = datetime.now(TZ).strftime('%Y-%m-%d')
        yesterday = (datetime.now(TZ) - timedelta(days=1)).strftime('%Y-%m-%d')
        tomorrow = (datetime.now(TZ) + timedelta(days=1)).strftime('%Y-%m-%d')

        # 1. 坐席人工评分 0..100 与清空、企微账号、作业方式 (FUNC-007, FUNC-060, FUNC-21025)
        seat = self.req('PUT', '/seats/agent_t1', dict(
            manual_score=88, wecom_account='WC-SEAT-01', work_mode='predictive'
        ), client=self.admin)
        self.assertEqual((seat['manual_score'], seat['score_source'], seat['wecom_account'], seat['work_mode']),
                         (88, 'manual', 'WC-SEAT-01', 'predictive'))
        cleared = self.req('PUT', '/seats/agent_t1', dict(manual_score=None, work_mode='manual'), client=self.admin)
        self.assertIsNone(cleared['manual_score'])
        self.assertEqual(cleared['work_mode'], 'manual')

        # 2. 排班管理：历史日期只读，今天和未来可改，班次时段更新保留历史 (FUNC-21008~21010, W12)
        self.rej('PUT', '/schedules/assign', dict(agent_id='agent_t1', date=yesterday, shift='早班'), client=self.admin, statuses=(409,))
        assigned = self.req('PUT', '/schedules/assign', dict(agent_id='agent_t1', date=tomorrow, shift='早班'), client=self.admin)
        self.assertEqual(assigned['shift'], '早班')
        shifts_updated = self.req('PUT', '/schedules/shifts', dict(
            shifts={'早班': ['08:30', '17:30'], '中班': ['12:00', '21:00'], '晚班': ['14:00', '23:00']},
            work_hours=['08:30', '18:30'],
        ), client=self.admin)
        self.assertEqual(shifts_updated['shifts']['早班'], ['08:30', '17:30'])
        self.assertGreaterEqual(len(shifts_updated['shift_history']), 2)

        # 3. 每日接收量配额 M/m 与 N/C/T/R/G/O 计量、撤回退量 (FUNC-21011~21021)
        unconf = self.req('GET', '/seats/agent_t1')['workload']
        self.assertFalse(unconf['quota_configured'])
        self.assertIsNone(unconf['M'])

        q = self.req('PUT', '/seats/agent_t1/quota', dict(max_daily=2, min_guaranteed=1), client=self.admin)
        self.assertEqual((q['M'], q['m'], q['N'], q['C'], q['T'], q['R'], q['G'], q['O']), (2, 1, 0, 0, 0, 2, 1, 0))

        # 登记新增 N1、N2 -> 满额暂停新增；旧事项继续跟进 C1 仍允许并形成超量 O=1 (AC-21033~21034)
        w1 = self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='record_new', task_id='T1'))
        self.assertEqual((w1['N'], w1['G'], w1['R'], w1['paused_new']), (1, 0, 1, False))
        w2 = self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='record_new', task_id='T2'))
        self.assertEqual((w2['N'], w2['T'], w2['R'], w2['paused_new']), (2, 2, 0, True))
        self.rej('POST', '/seats/agent_t1/workload-events', dict(date=today, event='record_new', task_id='T3'), statuses=(409,))

        w_cont = self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='record_continue', task_id='T-OLD'))
        self.assertEqual((w_cont['N'], w_cont['C'], w_cont['T'], w_cont['O']), (2, 1, 3, 1))

        # 撤回未实际办理的当日新增 T2 -> 归还 N；已办理的 T1 撤回不退量 (FUNC-21020)
        self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='mark_worked', task_id='T1'))
        w_wd1 = self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='withdraw', task_id='T1'))
        self.assertEqual(w_wd1['N'], 2)
        w_wd2 = self.req('POST', '/seats/agent_t1/workload-events', dict(date=today, event='withdraw', task_id='T2'))
        self.assertEqual(w_wd2['N'], 1)

    def test_r19_manual_assignment_window_queue_and_offline_roster(self):
        from unittest.mock import patch
        import platform_nurture
        class Clock(datetime):
            minute = 8 * 60 + 59
            @classmethod
            def now(cls, tz=None):
                return datetime(2026, 12, 9, cls.minute // 60, cls.minute % 60, 59, tzinfo=TZ)
        def intake(n):
            return self.req('POST','/intake',dict(source_app_id='SKYNET',request_id=f'R19-{n}',
                assignment_rule_id='TW-RULE-001',values=dict(hclueid=f'R19-{n}',name='排班回归',
                phone=f'139000180{n:02d}',preRating='40')))['task']
        with patch.object(platform_nurture,'datetime',Clock):
            self.assertEqual(self.req('GET','/schedules')['work_hours'],['09:00','20:55'])
            self.req('PUT','/schedules/assign',dict(agent_id='agent_t1',date='2026-12-09',shift='晚班'))
            early=intake(1)
            self.assertEqual(early['status'],'待分配')
            self.assertIn('非工作时间',early['pending_reason'])
            path='/tasks/'+early['id']+'/assign'
            self.assertEqual(self.rej('POST',path,dict(agent_id='agent_t1'))['code'],'MANUAL_WORK_WINDOW')
            self.assertEqual(self.req('GET','/allocation-todos?tab=manual_pending')['total'],1)
            self.assertEqual(self.rej('GET','/allocation-todos',client=self.agent)['code'],'FORBIDDEN')
            self.assertEqual(self.req('GET','/seats/agent_t1?date=2026-12-09')['workload']['N'],0)
            Clock.minute=9*60
            assigned=self.req('POST',path,dict(agent_id='agent_t1',round_id=early['round_id'],revision=early['revision']))
            self.assertEqual((assigned['status'],assigned['owner_agent_id']),('待跟进','agent_t1'))
            self.assertEqual(self.rej('POST',path,dict(agent_id='agent_t1'))['code'],'ASSIGNMENT_STATE_CHANGED')
            Clock.minute=20*60+55
            self.assertEqual(intake(2)['owner_agent_id'],'agent_t1')
            Clock.minute=20*60+56
            self.assertEqual(intake(3)['status'],'待分配')
            self.assertEqual(self.req('GET','/seats/agent_t1?date=2026-12-09')['workload']['N'],2)
            Clock.minute=10*60
            self.req('PUT','/schedules/assign',dict(agent_id='agent_t1',date='2026-12-09',shift='休息'))
            rest=intake(4)
            self.assertEqual(rest['status'],'待分配')
            self.assertIn('排班',rest['pending_reason'])

    def test_r19_combines_delivery_and_manual_without_moving_other_queues(self):
        src=self.req('POST','/intake',dict(source_app_id='SKYNET', request_id='R19-MERGE',
            assignment_rule_id='TW-RULE-001',values=dict(hclueid='R19-MERGE',phone='13900018008',name='统一待分配')))['task']
        model=self.server.service
        with model.database.transaction() as db:
            for id_, status in [('R19-DEL','下发坐席待指派'),('R19-WC','企微待指定')]:
                model._n_put(db,'t1','nurture_task',{**src,'id':id_,'status':status})
        queue=self.req('GET','/allocation-todos?tab=manual_pending')
        self.assertEqual({(r['id'],r['assignment_kind']) for r in queue['items']},
                         {(src['id'],'manual'),('R19-DEL','delivery')})
        self.assertEqual(queue['tabs'],dict(manual_pending=2,wecom_assign=1,wecom_reassign=0,handoff_admin=0))
        self.assertEqual(self.req('GET','/allocation-todos?tab=manual_pending&keyword=R19-DEL')['total'],1)
        self.assertEqual(self.rej('GET','/allocation-todos?expected_tenant_id=t2')['code'],'TENANT_CONTEXT_CHANGED')
        assigned=self.req('POST','/tasks/R19-DEL/assign',dict(agent_id='agent_t1'))
        self.assertEqual(assigned['status'],'待下发')
        self.assertEqual(assigned['round_id'],src['round_id'])
        self.assertEqual(self.req('GET','/allocation-todos?tab=manual_pending')['total'],1)
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        self.assertEqual(self.req('GET','/allocation-todos?tab=manual_pending')['total'],0)

    def test_r19_batch_drilldown_filters_original_rows_and_failures(self):
        def batch(rows):
            preview=self.req('POST','/batch-import/preview',dict(category_id='sub_nurture',
                assignment_rule_id='TW-RULE-001',rows=rows))
            return self.req('POST','/batch-import/commit',dict(preview_id=preview['id']))
        first=batch([dict(name='甲',hclueid='BATCH-A',phone='13900018021',remark='原始填写'),
                     dict(name='错误甲',hclueid='BAD-A',phone='123')])
        second=batch([dict(name='错误乙',hclueid='BAD-B',phone='bad')])
        batches=self.req('GET','/batch-import')['items']
        self.assertEqual([r['id'] for r in batches],[second['id'],first['id']])
        info=self.req('GET',f"/batch-import/{first['id']}")
        self.assertEqual([r['lead_code'] for r in info['items']],['BATCH-A'])
        self.assertEqual([r['lead_code'] for r in info['failures']],['BAD-A'])
        self.assertEqual(info['failures'][0]['line'],2)
        rid=info['items'][0]['id']
        from urllib.parse import quote
        path=f"/batch-import/{first['id']}/receipts/{quote(rid,safe='')}"
        detail=self.req('GET',path)
        self.assertEqual(detail['raw_fields']['remark'],'原始填写')
        self.assertEqual(detail['status'],'已建任务')
        self.assertNotIn('trace',detail)
        self.rej('GET',path.replace(first['id'],second['id']),statuses=(404,))
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        self.rej('GET',path,statuses=(404,))

    def test_r18_missing_store_holds_round_and_external_receipt_has_one_target(self):
        from unittest.mock import patch
        import platform_nurture
        fixture=self.req('GET','/configs/delivery-templates/TW-DELIVERY-001')
        channels=fixture['channels']
        channels['intent'].update(dispatch_scope='roundIntentStores',target_type='externalSystem',
                                  audit_enabled=False,target_id='dep_delivery_1')
        self.req('PUT','/configs/delivery-templates/TW-DELIVERY-001',dict(channels=channels))
        now=datetime.now(TZ).replace(hour=10,minute=0)
        with patch.object(platform_nurture,'datetime',wraps=datetime) as clock:
            clock.now.return_value=now
            self.req('PUT','/schedules/assign',dict(agent_id='agent_t1',date=now.date().isoformat(),shift='早班'))
            task=self.req('POST','/intake',dict(source_app_id='SKYNET',request_id='R18-EMPTY',
                assignment_rule_id='TW-RULE-001',values=dict(hclueid='R18-EMPTY',
                phone='13900018029',name='原轮空门店',dealer='A0906',preRating='80')))['task']
            if task['status']=='待分配':
                task=self.req('POST',f"/tasks/{task['id']}/assign",dict(agent_id='agent_t1'))
        path=f"/tasks/{task['id']}"
        self.req('POST',path+'/followup',dict(save_as_draft=True,values={'visitDesc':'草稿'}),client=self.agent)
        values=dict(contactStatus='已接通',intentLevel='A',visitResult='意向线索下发',visitDesc='正式回访')
        result=self.req('POST',path+'/followup',dict(values=values),client=self.agent)['task']
        self.assertEqual(result['status'],'下发待确认')
        self.assertEqual(result['round_id'],task['round_id'])
        self.assertEqual(self.req('GET','/delivery-records')['total'],0)
        self.rej('POST',path+'/delivery',dict(store_codes=['A0906','不存在']),client=self.agent,statuses=(422,))
        self.assertEqual(self.rej('POST',path+'/delivery',dict(store_codes=['A0906','A0910']),
                            client=self.agent)['code'],'DELIVERY_STORE_INVALID')
        cat=next(x for x in self.req('GET','/category-tree')['subcategories'] if x['id']=='sub_nurture')
        fields=[{**f,'kind':'multiselect'} if f['key']=='intentStore' else f for f in cat['followup_fields']]
        self.req('PUT','/category-tree/subcategories/sub_nurture',dict(followup_fields=fields))
        saved=self.req('POST',path+'/delivery',dict(store_codes=['A0906','A0910','A0906']),client=self.agent)
        rec,=saved['delivery_records']
        self.assertEqual(rec['store_codes'],['A0906','A0910'])
        self.assertEqual(rec['status'],'awaitingReceipt')
        self.assertIsNone(rec['receipt_id'])
        self.assertEqual(rec['round_id'],task['round_id'])
        again=self.req('POST',path+'/delivery',dict(store_codes=['A0906','A0910']),client=self.agent)
        self.assertEqual([r['id'] for r in again['delivery_records']],[rec['id']])

    def test_r19_ai_rules_bind_dictionary_and_use_same_round_result(self):
        channels=self.req('GET','/configs/delivery-templates/TW-DELIVERY-001')['channels']
        cfg=channels['intent']['ai']
        cfg['criteria']=[dict(field='round.aiIntentLevel',operator='equal',value='HIGH'),
                         dict(field='round.aiLeadStatus',operator='equal',value='HQ_HIGH_INTENT'),
                         dict(field='ai.duration',operator='equal',value=0)]
        path='/configs/delivery-templates/TW-DELIVERY-001'
        self.req('PUT',path,dict(channels=channels))
        snapshot=self.req('GET',path)['channels']['intent']['ai']
        self.assertEqual(snapshot['criteria'][0]['dictionary_snapshot']['高'],'HIGH')
        self.assertEqual(snapshot['criteria'][1]['dictionary_snapshot']['总部_高意向'],'HQ_HIGH_INTENT')
        task=self.req('POST','/intake',dict(source_app_id='SKYNET',request_id='AI-R19',
            assignment_rule_id='TW-RULE-001',values=dict(hclueid='AI-R19',
            phone='13900018081',name='模拟预外呼转 AI')))['task']
        model=self.server.service
        with model.database.transaction() as db:
            row=model._n_get(db,'t1','nurture_task',task['id'])
            row.update(channel='预外呼',status='待预外呼')
            model._n_put(db,'t1','nurture_task',row)
        route=f"/tasks/{task['id']}/predictive-result"
        self.req('POST',route,dict(round_id='R1',call_id='P1',callback_id='P1-cb',ivrName='转AI'))
        ignored=self.req('POST',route,dict(kind='ai',round_id='R2',call_id='AI-WRONG',
                  predictive_call_id='P1',final=True,ai_intent_level='高',ai_lead_status='总部_高意向',duration_seconds=0))
        self.assertTrue(ignored['ignored'])
        result=self.req('POST',route,dict(kind='ai',round_id='R1',call_id='AI-R19-FINAL',
                  predictive_call_id='P1',final=True,ai_call_status='已接通',ai_intent_level='高',
                  ai_lead_status='总部_高意向',duration_seconds=0))
        self.assertEqual(result['task']['status'],'待下发')
        self.assertEqual(result['task']['delivery']['resolved_fields']['AI通话秒数'],0)
        self.assertEqual(self.req('GET','/delivery-records')['total'],0)

    def test_r17_wecom_directory_selection_is_scoped_unique_and_durable(self):
        path='/member-identities/wecom-directory'
        d=self.req('GET',path+'?q=%E9%99%88')
        self.assertTrue(d['simulated'])
        person,=d['items']
        self.assertNotIn('corp_id',person)
        self.assertEqual(self.rej('GET',path,client=self.agent)['code'],'FORBIDDEN')
        link='/member-identities/agent/wecom-binding'
        bound=self.req('PUT',link,dict(revision=1,user_id=person['user_id']),client=self.admin)
        self.assertEqual(bound['wecom_binding']['user_id'],person['user_id'])
        self.assertEqual(self.req('GET','/member-identities/agent')['wecom_account'],person['user_id'])
        self.assertEqual(self.rej('PUT','/member-identities/operator/wecom-binding',
            dict(revision=1,user_id=person['user_id']))['code'],'DUPLICATE_IDENTITY')
        self.assertEqual(self.rej('PUT',link,dict(revision=bound['revision'],user_id='arbitrary'))['code'],'WECOM_USER_UNAVAILABLE')
        self.assertEqual(self.rej('PUT','/member-identities/agent',dict(wecom_account='manual'))['code'],'WECOM_DIRECTORY_REQUIRED')
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        self.assertNotIn(person['user_id'],[item['user_id'] for item in self.req('GET',path)['items']])

    def test_report_and_workbench_share_round_fact_with_role_and_tenant_scope(self):
        from unittest.mock import patch
        import platform_nurture
        d=datetime.now(TZ).date().isoformat()
        fixture=datetime.now(TZ).replace(hour=10,minute=0)
        def intake(number):
            return self.req('POST','/intake',dict(source_app_id='REPORT-CHECK',request_id=f'RW-{number}',
                assignment_rule_id='TW-RULE-001',values=dict(hclueid=f'RW-{number}',
                name='验证报表',phone=f'139000189{number:02}',preRating='80')))['task']
        with patch.object(platform_nurture,'datetime',wraps=datetime) as clock:
            clock.now.return_value=fixture
            self.req('PUT','/schedules/assign',dict(agent_id='agent_t1',date=d,shift='晚班'))
            a=intake(11); b=intake(12)
            self.assertEqual(a['status'],'待分配')
            self.assertEqual(self.req('GET','/tasks',client=self.agent)['total'],0)
            self.rej('GET',f"/tasks/{a['id']}",client=self.agent,statuses=(404,))
            self.rej('POST',f"/tasks/{a['id']}/call",dict(connected=True),client=self.agent,statuses=(404,))
            self.req('POST',f"/tasks/{a['id']}/assign",dict(agent_id='agent_t1'))
        route=f"/tasks/{a['id']}"
        self.assertEqual(self.req('GET','/tasks',client=self.agent)['total'],1)
        self.rej('GET',route,client=self.operator,statuses=(404,))
        self.assertEqual(self.rej('POST',route+'/call',dict(call_mode='AI 外呼'),client=self.agent)['code'],'INVALID_TASK_STATE')
        self.assertEqual(self.rej('GET','/delivery-records',client=self.agent)['code'],'FORBIDDEN')
        self.assertEqual(self.rej('GET','/smart-fill-reviews',client=self.operator)['code'],'FORBIDDEN')
        self.req('POST',route+'/call',dict(connected=True,call_mode='人工外呼',duration_seconds=32),client=self.agent)
        self.req('POST',route+'/call',dict(connected=False,call_mode='人工外呼',duration_seconds=0),client=self.agent)
        data=self.req('POST',route+'/followup',dict(values=dict(contactStatus='已接通',
            visitResult='战败',visitDesc='已购其他品牌',intentLevel='A')),client=self.agent)
        self.assertEqual(data['followup']['operator_id'],'agent')
        url=f'/reports/cultivation?from={d}&to={d}'
        report=self.req('GET',url,client=self.admin)
        counts=report['daily']['total']
        self.assertEqual((counts['dailyTasks'],counts['dailyEntered'],counts['dailyRounds']), (2,2,1))
        self.assertEqual((counts['dailyManual'],counts['dailyManualConnected'],counts['dailyManualRate']),(2,1,50))
        self.assertEqual(report['seats']['total']['seatAverage'],32)
        self.assertEqual(report['business'][-1]['lost']['numerator'],1)
        self.assertEqual(report['business'][-1]['high']['numerator'],0) # A is rating, not intent.
        self.assertEqual(report['business'][-1]['pendingOutcome']['numerator'],1)
        self.assertEqual(self.req('GET',url,client=self.operator)['daily']['total']['dailyTasks'],0)
        self.assertEqual(self.rej('GET',url,client=self.agent)['code'],'FORBIDDEN')
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        self.assertEqual(self.req('GET',url)['daily']['total']['dailyTasks'],0)

    def test_central_tags_use_saved_supplier_aliases_and_keep_unknown_pending(self):
        endpoint='/configs/central-tag-mappings/sub_nurture'
        rules='/configs/delivery-templates/TW-DELIVERY-001'
        aliases=[dict(supplier_id='VENDOR-A',alias='同名',central_tag='HIGH'),
                 dict(supplier_id='VENDOR-B',alias='同名',central_tag='OTHER'),
                 dict(supplier_id='VENDOR-A',alias='已知未映射',central_tag=None)]
        self.req('PUT',endpoint,dict(revision=0,aliases=aliases))
        channels=self.req('GET',rules)['channels']
        channels['intent']['ai']['criteria']=[dict(field='round.aiCentralTags',operator='equal',value='HIGH')]
        channels['lowQuality']['ai']['criteria']=[]
        saved=self.req('PUT',rules,dict(channels=channels))
        scope=saved['channels']['intent']['ai']['criteria'][0]['supplier_snapshot']
        self.assertEqual(scope['VENDOR-A']['同名'],'HIGH')
        self.assertIsNone(scope['VENDOR-A']['已知未映射'])
        self.req('PUT',endpoint,dict(revision=1,aliases=[{**aliases[0],'central_tag':'OTHER'}]))
        report=self.server.service._n_eval_delivery_template
        task=dict(bound_versions=dict(delivery_channels_snapshot=saved['channels']))
        for supplier, tags, expected in [
            ('VENDOR-A',['未知','同名'],'matched'),('VENDOR-B',['同名'],'unmatched'),
            ('VENDOR-A',['已知未映射'],'unmatched'),('VENDOR-A',['未知'],'pending'),
            ('UNLISTED',['同名'],'pending')]:
            found=report(task,'ai',{'ai.supplier':supplier,'ai.tag':tags})
            self.assertEqual('matched' if found.get('matched') else 'pending' if found.get('pending') else 'unmatched',expected)
        self.assertEqual(self.rej('PUT',endpoint,dict(revision=2,aliases=aliases),client=self.operator)['code'],'FORBIDDEN')

    def test_formal_call_history_uses_original_round_callback_and_scoped_detail(self):
        task=self.req('POST','/intake',dict(source_app_id='HISTORY-TEST',request_id='HISTORY-R1',
            assignment_rule_id='TW-RULE-001',values=dict(hclueid='HISTORY-R1',
            phone='13900019811',name='回调投影验证')))['task']
        model=self.server.service
        tid='t1'; original=task['id']
        at=datetime.now(TZ).isoformat()
        with model.database.transaction() as db:
            t=model._n_get(db,tid,'nurture_task',original)
            t.update(channel='预外呼',status='待预外呼',owner_user_id='agent',owner_agent_id='agent_t1')
            t['calls']=[dict(call_id=cid,round_id='R1',call_mode='预外呼',at=at,
                operator_id='agent',connected=True,duration_seconds=0,ivrId=1234) for cid in ('PRE-YES','PRE-NO','PRE-UNKNOWN')]
            t['predictive_results']=[
                dict(kind='predictive',round_id='R1',call_id='PRE-YES',callback_id='CB-YES',
                    navigation={'ivrName':'转 AI'},transferred=True),
                dict(kind='predictive',round_id='R1',call_id='PRE-NO',callback_id='CB-NO',
                    navigation={'ivrId':0,'ivrName':''},transferred=False),
                dict(kind='predictive',round_id='R2',call_id='PRE-UNKNOWN',callback_id='CB-OTHER',
                    navigation={'ivrName':'其他轮次'},transferred=True),
                dict(kind='ai',round_id='R1',call_id='FOLLOW-AI',predictive_call_id='PRE-YES',
                    received_at=at,facts={'ai.callStatus':'未接听','ai.duration':0}),
                dict(kind='ai',round_id='R2',call_id='OTHER-ROUND-AI',predictive_call_id='PRE-YES',
                    received_at=at,facts={'ai.callStatus':'已接通','ai.duration':15})]
            model._n_put(db,tid,'nurture_task',t)
            from platform_common import json_put
            # Unrelated supplier record with the same raw ID cannot steal original-round evidence.
            json_put(db,'platform_call_facts',dict(id='NATIVE-PRE',call_id='PRE-YES',type='predictive',
                direction='outbound',phone=t['phone'],started_at=at,ivrName='查询回显',tenant_id=tid,user_id='admin'))
            json_put(db,'platform_call_facts',dict(id='BOUND-DUP',call_id='PRE-NO',type='predictive',
                direction='outbound',phone=t['phone'],started_at=at,tenant_id=tid,user_id='agent',
                nurture_task_id=original, round_id='R1'))
        path='/call-history?mode=predictive&q=PRE-'
        result=self.req('GET',path,client=self.admin)
        self.assertEqual(result['total'],4)
        business={x['call_id']:x for x in result['items'] if x['task_id']==original}
        self.assertEqual({k:v['transferred_to_ai'] for k,v in business.items()},
                         {'PRE-YES':True,'PRE-NO':False,'PRE-UNKNOWN':None})
        pre=business['PRE-YES']
        self.assertEqual(pre['duration_seconds'],0)
        detail=self.req('GET','/call-history/'+pre['id'],client=self.agent)
        self.assertEqual((detail['attempt']['round_id'],detail['attempt']['callback_id']),('R1','CB-YES'))
        self.assertIsNone(detail['attempt']['media']['url'])
        ai,=self.req('GET','/call-history?mode=ai',client=self.admin)['items']
        self.assertEqual(ai['call_id'],'FOLLOW-AI')
        self.assertEqual(ai['parent_call_id'],'PRE-YES')
        self.assertIsNone(ai['started_at'])
        self.assertEqual(ai['result_received_at'],at)
        self.assertEqual(self.req('GET','/call-history?mode=ai',client=self.agent)['total'],0)
        self.assertEqual(self.req('GET',path,client=self.agent)['total'],3)
        self.assertEqual(self.req('GET',path,client=self.operator)['total'],0)
        self.rej('GET','/call-history/'+pre['id'],client=self.operator,statuses=(404,))
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        self.rej('GET','/call-history/'+pre['id'],statuses=(404,))

    def test_03_foundation_dictionaries_and_two_level_categories(self):
        # 1. 十类基础数据字典、前导零编码保留、引用删除保护、导入与导出 (FUNC-091~096, AC-517)
        dicts = self.req('GET', '/foundation-dictionaries')['items']
        self.assertEqual(len(dicts), 10)
        created = self.req('POST', '/foundation-dictionaries/NEV_TEST_DRIVE_DEALER/items', dict(
            code='00789', name='前导零深圳店', province='广东', city='深圳', region='南山区',
            relatedGroup='王者队', scheduleScore='92'
        ), client=self.admin)
        self.assertEqual(created['code'], '00789')
        # 已有编码固定不可改 (AC-292)
        self.rej('PUT', '/foundation-dictionaries/NEV_TEST_DRIVE_DEALER/items/00789', dict(code='00790'), client=self.admin, statuses=(409,))
        # refs > 0 禁止删除 (AC-293)
        self.rej('DELETE', '/foundation-dictionaries/CONTACT_STATUS/items/CONNECTED', client=self.admin, statuses=(409,))
        # refs == 0 允许删除
        self.req('DELETE', '/foundation-dictionaries/NEV_TEST_DRIVE_DEALER/items/00789', client=self.admin)
        exported = self.req('GET', '/foundation-dictionaries/NEV_TEST_DRIVE_DEALER/export')
        self.assertIn('A0906', exported['csv_text'])

        # 2. 一级分类与二级分类、15项回访字段、存在二级分类阻止删除一级分类 (FUNC-008~009, FUNC-024, FUNC-21210~21213)
        tree = self.req('GET', '/category-tree')
        self.assertEqual(len(tree['followup_specs']), 15)
        sub_names = {s['name'] for s in tree['subcategories']}
        self.assertTrue({'培育线索', '留资线索'} <= sub_names)
        self.assertFalse({'留资未满', '三无忧'} & sub_names)
        # 存在二级分类时不可删除一级分类 (AC-21150)
        self.rej('DELETE', '/category-tree/families/fam_lead', client=self.admin, statuses=(409,))

    def test_04_three_state_configs_r13_delivery_channels_linkage_and_racing_stores(self):
        # 1. r13 分渠道下发模板：同一渠道目标字段重复被拒 (AC-542)
        bad_channels = dict(
            intent=dict(
                human=dict(
                    criteria=[],
                    delivery_fields=[
                        dict(field_key='intentLevel', target_field='重复目标字段', required=True),
                        dict(field_key='intentStore', target_field='重复目标字段', required=False),
                    ],
                ),
                ai=dict(criteria=[], delivery_fields=[]),
                delivery_mode='oneToOne',
                audit_enabled=True,
                target_type='internalTenant',
            ),
            lowQuality=dict(human=dict(criteria=[], delivery_fields=[]), ai=dict(criteria=[], delivery_fields=[])),
        )
        err = self.rej('POST', '/configs/delivery-templates', dict(
            name='重复字段模板', category_id='sub_nurture', channels=bad_channels
        ), client=self.admin, statuses=(422,))
        self.assertEqual(err['code'], 'DUPLICATE_DELIVERY_FIELD')

        # 2. 草稿保存、复制、停用普通保存仍停用、启用 (FUNC-072~076, FUNC-165~167)
        draft_rule = self.req('POST', '/configs/assignment-rules', dict(
            name='草稿分配规则', category_id='sub_nurture', save_as_draft=True
        ), client=self.admin)
        self.assertEqual(draft_rule['status'], 'draft')
        copied = self.req('POST', f'/configs/assignment-rules/{draft_rule["id"]}/actions', dict(action='copy'), client=self.admin)
        self.assertEqual(copied['version'], '1.0')
        disabled = self.req('POST', f'/configs/assignment-rules/{draft_rule["id"]}/actions', dict(action='disable'), client=self.admin)
        self.assertEqual(disabled['status'], 'disabled')
        saved_while_disabled = self.req('PUT', f'/configs/assignment-rules/{draft_rule["id"]}', dict(name='停用下修改名称'), client=self.admin)
        self.assertEqual(saved_while_disabled['status'], 'disabled')
        enabled = self.req('POST', f'/configs/assignment-rules/{draft_rule["id"]}/actions', dict(action='enable'), client=self.admin)
        self.assertEqual(enabled['status'], 'enabled')

        # 3. 赛马门店排序：按原导入意向门店匹配组并集，按分数降序稳定排序 (FUNC-174~175, AC-519~520)
        ranked = self.req('POST', '/racing-store-rules/rank', dict(
            imported_codes=['A0906'],
            stores=[
                dict(code='B0104', name='北京亮马（非同组90分）'),
                dict(code='A0902', name='沈阳新世纪（王者队78分）'),
                dict(code='A0937', name='沈阳辽沈（王者队88分）'),
                dict(code='A0906', name='沈阳沈大（王者队85分）'),
            ],
        ))
        self.assertEqual(ranked['matched_groups'], ['王者队'])
        self.assertEqual([s['code'] for s in ranked['stores']], ['A0937', 'A0906', 'A0902', 'B0104'])

    def test_05_skynet_intake_reflow_nurture_lifecycle_r13_delivery_review_and_wecom(self):
        # 1. 天网来件接入、重送幂等、同源在途回流合并 (FUNC-010, FUNC-015~016, AC-105)
        intake1 = self.req('POST', '/intake', dict(
            source_app_id='SKYNET',
            request_id='REQ-001',
            assignment_rule_id='TW-RULE-001',
            values=dict(
                hclueid='HCLUE-1001',
                name='李女士',
                phone='13911112222',
                dealer='A0906',
                series='N6',
                leadStatus='总部_高意向',
                preRating='80',
            ),
        ))
        self.assertFalse(intake1['duplicate'])
        task_id = intake1['task']['id']
        self.assertEqual(intake1['task']['status'], '待分配')

        # 同次请求重送幂等
        replay = self.req('POST', '/intake', dict(
            source_app_id='SKYNET', request_id='REQ-001', assignment_rule_id='TW-RULE-001'
        ))
        self.assertTrue(replay['duplicate'])
        self.assertEqual(replay['receipt']['task_id'], task_id)

        # 同源同 hclueid 新请求 -> 唯一命中在途任务，回流合并保留原轮次与绑定版本 (AC-105)
        reflow = self.req('POST', '/intake', dict(
            source_app_id='SKYNET',
            request_id='REQ-002',
            assignment_rule_id='TW-RULE-001',
            values=dict(hclueid='HCLUE-1001', name='李女士', phone='13911112222'),
        ))
        self.assertEqual(reflow['receipt']['status'], '回流合并')
        self.assertEqual(reflow['task']['id'], task_id)

        # 2. 分配审核指派坐席、拨打通话、智能填单（仅接通可用且不覆盖人工值）(FUNC-037, FUNC-040, AC-227)
        todos = self.req('GET', '/allocation-todos?tab=manual_pending')
        self.assertTrue(any(t['id'] == task_id for t in todos['items']))
        from unittest.mock import patch
        import platform_nurture
        assignment_time = datetime.now(TZ).replace(hour=10,minute=0)
        with patch.object(platform_nurture,'datetime',wraps=datetime) as business_clock:
            business_clock.now.return_value=assignment_time
            self.req('PUT','/schedules/assign',dict(agent_id='agent_t1',date=assignment_time.date().isoformat(),shift='早班'),client=self.admin)
            self.req('POST', f'/tasks/{task_id}/assign', dict(agent_id='agent_t1'), client=self.admin)

        # 未接通接触状态时禁止智能填单
        self.rej('POST', f'/tasks/{task_id}/smart-fill', dict(values=dict(contactStatus='未接听')), client=self.agent, statuses=(409,))
        self.req('POST', f'/tasks/{task_id}/call', dict(connected=True, call_mode='人工外呼', duration_seconds=150), client=self.agent)
        sf = self.req('POST', f'/tasks/{task_id}/smart-fill', dict(
            values=dict(contactStatus='已接通', visitDesc='人工已填描述不覆盖')
        ), client=self.agent)
        self.assertEqual(sf['draft_values']['visitDesc'], '人工已填描述不覆盖')
        self.assertEqual(sf['draft_values']['intentCar'], 'N6')

        # 3. 提交首轮回访为「下次回访」-> 未命中下发，沿策略树 R1 进入第二轮 R1-A「企微培育」(FUNC-017, AC-108, AC-248)
        r1_done = self.req('POST', f'/tasks/{task_id}/followup', dict(
            values=dict(
                contactStatus='已接通',
                visitResult='下次回访',
                intentLevel='B',
                intentStore='A0906',
                visitDesc='约定二轮企微跟进',
            ),
        ), client=self.agent)
        self.assertEqual(r1_done['task']['round_id'], 'R2')
        self.assertEqual(r1_done['task']['channel'], '企微培育')
        self.assertEqual(r1_done['task']['current_node_id'], 'R1-A')

        # 4. 第二轮企微培育：好友核验 -> 移交包推送 -> 进展回包 -> 7天超期提醒 -> 完成回包触发下发优先判定 (FUNC-029~035)
        self.req('POST', f'/tasks/{task_id}/wecom', dict(operation='verify_friend', result='friend'), client=self.agent)
        self.req('POST', f'/tasks/{task_id}/wecom', dict(operation='push_package', result='success'), client=self.agent)
        self.req('POST', f'/tasks/{task_id}/wecom', dict(operation='callback', callback_type='progress', values=dict(note='已发车型资料')), client=self.agent)
        ov1 = self.req('POST', f'/tasks/{task_id}/wecom', dict(operation='check_overdue', elapsed_days=8), client=self.agent)
        self.assertTrue(ov1['overdue'] and ov1['newly_alerted'])
        ov2 = self.req('POST', f'/tasks/{task_id}/wecom', dict(operation='check_overdue', elapsed_days=9), client=self.agent)
        self.assertFalse(ov2['newly_alerted'])

        # 企微完成回包：携带本轮意向下发字段，命中下发模板（若缺必填字段 intentStore 则阻断，补齐后进入待下发）(AC-543~544)
        wc_done = self.req('POST', f'/tasks/{task_id}/wecom', dict(
            operation='callback',
            callback_type='complete',
            values=dict(
                contactStatus='正常接通',
                visitResult='意向线索下发',
                intentLevel='A',
                intentStore='A0906',
                visitDesc='企微完成高意向确认',
            ),
        ), client=self.agent)
        self.assertEqual(wc_done['task']['status'], '待下发')

        # 5. 提交下发审核 -> 驳回 -> 重新提审 -> 通过并下发 -> 接收租户确认接收并建本地培育任务 (FUNC-044~047, FUNC-078~081, AC-547~548)
        sub_rev = self.req('POST', f'/tasks/{task_id}/delivery', dict(
            targets=[dict(type='internalTenant', id='t2', store_code='A0906')]
        ), client=self.agent)
        self.assertFalse(sub_rev['sent'])
        rev_id = sub_rev['review']['id']
        self.assertEqual(sub_rev['task']['status'], '待下发审核')

        # 管理员驳回 -> 退回坐席原任务待下发
        rejected = self.req('POST', f'/delivery-reviews/{rev_id}/reject', dict(reason='请核对意向门店'), client=self.admin)
        self.assertEqual(rejected['task']['status'], '待下发')

        # 坐席重新提审，管理员通过审核并发起内部移交
        sub_rev2 = self.req('POST', f'/tasks/{task_id}/delivery', dict(
            targets=[dict(type='internalTenant', id='t2', store_code='A0906')]
        ), client=self.agent)
        approved = self.req('POST', f'/delivery-reviews/{sub_rev2["review"]["id"]}/approve', {}, client=self.admin)
        self.assertEqual(approved['task']['status'], '已结束')
        drec_id = approved['delivery_records'][0]['id']

        # 切换到接收租户 t2 确认接收并建立接收租户的本地培育任务（幂等）(FUNC-045~047)
        t2_super = Client(self.base); t2_super.login('super', tenant='t2')
        incoming = self.req('GET', '/delivery-records?direction=incoming', client=t2_super)['items']
        self.assertTrue(any(r['id'] == drec_id for r in incoming))
        self.req('POST', f'/delivery-records/{drec_id}/confirm-receive', {}, client=t2_super)
        rcv_task1 = self.req('POST', f'/delivery-records/{drec_id}/create-receiver-task', {}, client=t2_super)
        rcv_task2 = self.req('POST', f'/delivery-records/{drec_id}/create-receiver-task', {}, client=t2_super)
        self.assertFalse(rcv_task1['duplicate'])
        self.assertTrue(rcv_task2['duplicate'])
        self.assertEqual(rcv_task1['task']['id'], rcv_task2['task']['id'])

    def test_06_agent_bindings_ai_scenes_and_quality_inspection_two_step_appeals(self):
        # 1. 智能体关联、自定义智能体、AI场景与AI任务三页签 (FUNC-036, FUNC-123~124)
        custom = self.req('POST', '/custom-agents', dict(
            name='日产车型顾问智能体', interface_key='BL_KEY_SCRIPT', remarks='仅登记不替代内置'
        ), client=self.admin)
        self.assertFalse(custom['participates_in_business'])

        scene = self.req('POST', '/ai-scenes', dict(
            name='新车上市AI场景', category_id='sub_nurture', ai_task_id='AI-TASK-NEW', ai_task_name='新车AI外呼任务'
        ), client=self.admin)
        ai_detail = self.req('GET', f'/ai-tasks/{scene["ai_task_id"]}')
        self.assertEqual(ai_detail['tabs']['overview']['metrics']['total_calls'], '未取得')
        self.assertEqual(ai_detail['tabs']['call_list']['state'], 'empty')

        # 2. 外呼敏感词库与客户问句库 CRUD (FUNC-137~144)
        sw = self.req('POST', '/quality/sensitive-words', dict(
            code='TEST_SW', category='不尊重客户', keywords='爱买不买', score=25, cap=50
        ), client=self.admin)
        self.assertEqual(sw['score'], 25)
        faq = self.req('POST', '/quality/customer-questions', dict(
            code='Q999', question='置换补贴怎么申请？'
        ), client=self.admin)
        self.assertEqual(faq['code'], 'Q999')
        # 问句编码不区分大小写唯一 (AC-416)
        self.rej('POST', '/quality/customer-questions', dict(code='q999', question='重复编码'), client=self.admin, statuses=(409,))

        # 3. 质检对话标签检核 + 质检申诉两步审批（先存回复草稿不改分，审批通过后回补重算，支持重新提交审核）(FUNC-105~108, FUNC-135~136)
        rec_before = self.req('GET', '/quality/records/QI-REC-001')
        self.assertEqual(rec_before['score'], 75)  # 20+30+35 - 10 = 75
        self.req('POST', '/quality/records/QI-REC-001/tag-review', dict(passed=True, reason='标签准确'), client=self.admin)

        appeal = self.req('POST', '/quality/appeals', dict(
            record_id='QI-REC-001',
            item_ids=['item_need', 'rl_sensitive'],
            reason='客户当时主动打断，并非未询问预算或态度不耐烦',
        ), client=self.agent)
        self.assertEqual(appeal['status'], 'pending')

        # 第一步：管理员提交审核回复草稿 -> 状态变为 reviewing，原通话得分保持 75 不变 (FUNC-135, AC-404)
        draft_res = self.req('POST', f'/quality/appeals/{appeal["id"]}/review-draft', dict(
            reply='核实录音，预算扣分回补，敏感词维持原判',
            decisions=[
                dict(item_id='item_need', approve=True),
                dict(item_id='rl_sensitive', approve=False),
            ],
        ), client=self.admin)
        self.assertEqual(draft_res['appeal']['status'], 'reviewing')
        self.assertEqual(draft_res['record']['score'], 75)

        # 第二步：管理员正式审批 -> 部分通过 (partial)，item_need 回补 +10 分，得分变为 85 (FUNC-108, AC-346)
        app_res = self.req('POST', f'/quality/appeals/{appeal["id"]}/approve', {}, client=self.admin)
        self.assertEqual(app_res['appeal']['status'], 'partial')
        self.assertEqual(app_res['record']['score'], 85)

        # 重新提交已完成申诉审核 -> 新审批前保持 85 分，新审批全通过后变为 95 分且保留历史 (FUNC-136, AC-406)
        resub = self.req('POST', f'/quality/appeals/{appeal["id"]}/resubmit', dict(
            reply='复核后敏感词亦属于误判，全部通过',
            decisions=[
                dict(item_id='item_need', approve=True),
                dict(item_id='rl_sensitive', approve=True),
            ],
        ), client=self.admin)
        self.assertEqual(resub['record']['score'], 85)
        app_res2 = self.req('POST', f'/quality/appeals/{appeal["id"]}/approve', {}, client=self.admin)
        self.assertEqual(app_res2['appeal']['status'], 'approved')
        self.assertEqual(app_res2['record']['score'], 95)
        self.assertEqual(len(app_res2['appeal']['review_history']), 1)

    def test_07_prototype_frontend_assets_and_sqlite_storage_sync(self):
        import re
        from urllib.parse import quote
        from urllib.request import urlopen

        # 1. 验证首页直接托管 2.0.0 完整页面及全部 CSS/JS 模块（不含评审原型顶栏与变更对比演示说明）
        with urlopen(self.base + '/', timeout=10) as resp:
            self.assertEqual(resp.status, 200)
            html = resp.read().decode('utf-8')
        self.assertIn('<title>云培育中心</title>', html)
        self.assertNotIn('2.0.0 评审原型', html)
        self.assertNotIn('原型变更对比', html)
        self.assertIn('js/backend-storage-sync.js', html)

        refs = re.findall(r'(?:href|src)="([^"]+)"', html)
        checked = 0
        for ref in refs:
            if ref.startswith(('http://', 'https://', '../', '#')):
                continue
            clean = ref.split('?', 1)[0].lstrip('./').lstrip('/')
            encoded = '/'.join(quote(seg) for seg in clean.split('/'))
            with urlopen(f'{self.base}/{encoded}', timeout=10) as asset_resp:
                self.assertEqual(asset_resp.status, 200, ref)
                self.assertGreater(len(asset_resp.read()), 0, ref)
            checked += 1
        self.assertGreaterEqual(checked, 100)

        # 2. 验证 2.0.0 原型 localStorage 状态在后端 SQLite 的实时持久化与恢复
        unauth = Client(self.base)
        init_store = unauth.ok('GET', '/api/platform/prototype-storage')
        self.assertEqual(init_store['count'], 0)

        unauth.ok('POST', '/api/platform/prototype-storage', dict(
            upserts={
                'd-contact-cloud-v210-review:positions': '{"version":1,"accounts":{"ACC-SUPER-001":{"lastScope":"TEN-NISSAN-HQ"}}}',
                'd-contact-210-integrated-review-v1:TEN-NISSAN-HQ': '{"tenant":"TEN-NISSAN-HQ","records":[]}',
            }
        ))
        loaded = unauth.ok('GET', '/api/platform/prototype-storage')
        self.assertEqual(loaded['count'], 2)
        self.assertIn('TEN-NISSAN-HQ', loaded['items']['d-contact-210-integrated-review-v1:TEN-NISSAN-HQ'])

        unauth.ok('POST', '/api/platform/prototype-storage', dict(
            deletes=['d-contact-cloud-v210-review:positions']
        ))
        after_del = unauth.ok('GET', '/api/platform/prototype-storage')
        self.assertEqual(after_del['count'], 1)


    def test_08_r14_direct_bailian_config_and_workspace_without_plaintext(self):
        first=self.req('PUT','/agent-bindings/scriptRecommend',dict(app_id='QA-R14-APP',
            api_key='synthetic-r14-credential',workspace_id='workspace-1'),client=self.admin)
        self.assertTrue(first['credential_configured'])
        self.assertEqual(first['workspace_id'],'workspace-1')
        self.assertNotIn('api_key',first)
        self.rej('PUT','/agent-bindings/scriptRecommend',dict(app_id='OTHER-APP'),client=self.admin,statuses=(422,))
        second=self.req('PUT','/agent-bindings/scriptRecommend',dict(app_id='QA-R14-APP',
            workspace_id='workspace-2',revision=first['revision']),client=self.admin)
        self.assertEqual(second['workspace_id'],'workspace-2')
        created=self.req('POST','/custom-agents',dict(name='r14 测试智能体',app_id='APP-CUSTOM',
            api_key='synthetic-custom-credential'),client=self.admin)
        listed=self.req('GET','/custom-agents',client=self.admin)['items']
        self.assertIn(created['id'],{row['id'] for row in listed})
        self.assertNotIn('synthetic-custom-credential',str(listed))
        self.assertEqual(created['workspace_id'],'')

    def test_09_r14_predictive_callback_before_call_record_and_admin_routing(self):
        task=self.req('POST','/intake',dict(source_app_id='SKYNET',request_id='REQ-R14-PRED',
            assignment_rule_id='TW-RULE-001', values=dict(
            hclueid='HCLUE-R14-PRED',name='QA 回调链路',phone='13911113335',leadStatus='总部_高意向',
            dealer='A0906',preRating='80')))['task']
        tid, task_id, rid='t1',task['id'],task['round_id']
        model=self.server.service
        with model.database.transaction() as db:
            state=model._n_get(db,tid,'nurture_task',task_id)
            state['channel']='预外呼'; state['status']='待预外呼'
            for ch in state['bound_versions']['delivery_channels_snapshot'].values():
                ch['ai']['criteria']=[]
            model._n_put(db,tid,'nurture_task',state)
        cb=dict(round_id=rid,call_id='CALL-R14',callback_id='RESULT-R14',ivrId=345,ivrName='')
        wrong=self.req('POST',f'/tasks/{task_id}/predictive-result',{**cb,'round_id':'NOT-THIS-ROUND'},client=self.admin)
        self.assertTrue(wrong['ignored'])
        saved=self.req('POST',f'/tasks/{task_id}/predictive-result',cb,client=self.admin)['task']
        self.assertTrue(saved['predictive_handoff']['transferred'])
        self.assertEqual(saved['predictive_handoff']['stage'],'admin')
        self.assertEqual(saved['round_id'],rid)
        self.assertTrue(self.req('POST',f'/tasks/{task_id}/predictive-result',cb,client=self.admin)['duplicate'])
        cdr=self.req('POST',f'/tasks/{task_id}/call',dict(call_id='CALL-R14',call_mode='预外呼',connected=True),client=self.admin)
        self.assertTrue(cdr['calls'][-1]['transferred_to_ai'])
        self.assertEqual(cdr['status'],'待处理')
        self.assertEqual([x['id'] for x in self.req('GET','/allocation-todos?tab=handoff_admin',client=self.admin)['items']],[task_id])
        self.assertEqual(self.req('GET','/delivery-reviews',client=self.admin)['items'],[])

    def test_10_r14_delivery_missing_zero_and_cold_window_state(self):
        model=self.server.service
        spec=[dict(field_key='ai.duration',target_field='时长',required=True),
            dict(field_key='ai.callStatus',target_field='状态',required=True)]
        self.assertEqual(model._n_resolve_delivery_fields({},'ai',spec,{}),({},['时长','状态']))
        self.assertEqual(model._n_resolve_delivery_fields({},'ai',spec,
            {'ai.duration':0,'ai.callStatus':'已接通'}),({'时长':0,'状态':'已接通'},[]))
        for op in ('atLeast','atMost'):
            self.assertEqual(model._n_eval_condition(dict(field='ai.duration',operator=op,value=30),{'ai.duration':30}),'matched')
        task=self.req('POST','/intake',dict(source_app_id='SKYNET',request_id='REQ-R14-COLD',
            assignment_rule_id='TW-RULE-001',values=dict(hclueid='HCLUE-R14-COLD',name='QA 冷线索',
                phone='13912112222',dealer='A0906',leadStatus='总部_高意向',preRating='80')))['task']
        with model.database.transaction() as db:
            source=model._n_get(db,'t1','nurture_task',task['id'])
            source['bound_versions']['delivery_channels_snapshot']={}
            source['bound_versions']['nurture_rules_snapshot']=[dict(id=source['current_node_id'],
                children=[dict(id='COLD',actions=['转冷线索'],cold_rule_id='TW-RULE-COLD',cold_window_days=2)])]
            model._n_advance_after_round(db,dict(tenant_id='t1'),source,'human',{})
            self.assertEqual(source['status'],'待处理')
            self.assertEqual(source['cold_transfer']['status'],'scheduled')
            model._n_put(db,'t1','nurture_task',source)
        self.assertTrue(self.req('POST',f'/tasks/{task["id"]}/cold-transfer',{},client=self.admin)['waiting'])
        # Emulate a due schedule in the same isolated database, not a wall-clock override.
        with model.database.transaction() as db:
            source=model._n_get(db,'t1','nurture_task',task['id'])
            source['cold_transfer']['due_at']=(datetime.now(TZ)-timedelta(seconds=5)).isoformat()
            model._n_put(db,'t1','nurture_task',source)
        done=self.req('POST',f'/tasks/{task["id"]}/cold-transfer',{},client=self.admin)
        self.assertEqual(done['task']['status'],'已结束')
        self.assertNotEqual(done['target_task_id'],task['id'])
        self.assertTrue(self.req('POST',f'/tasks/{task["id"]}/cold-transfer',{},client=self.admin)['duplicate'])


if __name__ == '__main__':
    unittest.main()
