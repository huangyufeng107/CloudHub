"""Real HTTP/SQLite CHG-003 workflows and shared-fact regressions (isolated data)."""
from __future__ import annotations
import csv
import io
import json
import os
from pathlib import Path
import secrets
import sys
import tempfile
import threading
import unittest
from unittest import mock

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
from test_http import Client


class PlatformRegression(unittest.TestCase):
    def setUp(self):
        from platform_server import make_server
        self.env=mock.patch.dict(os.environ,{'CLOUD_DEMO_PASSWORD':secrets.token_urlsafe(20)});self.env.start()
        self.addCleanup(self.env.stop)
        self.temp=tempfile.TemporaryDirectory(prefix='platform-http-')
        self.addCleanup(self.temp.cleanup)
        self.db=Path(self.temp.name)/'platform.sqlite3'
        self.server=make_server(port=0,db_path=self.db)
        self.addCleanup(self.server.server_close)
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True);self.thread.start()
        self.addCleanup(self.close_server)
        self.base=f'http://127.0.0.1:{self.server.server_port}'
        self.super=Client(self.base);self.super.login('super')
        self.admin=Client(self.base);self.admin.login('admin')
        self.operator=Client(self.base);self.operator.login('operator')
        self.agent=Client(self.base);self.agent.login('agent')

    def close_server(self):
        try:
            self.server.shutdown()
        finally:
            self.thread.join(5)
            self.assertFalse(self.thread.is_alive(),'isolated HTTP thread did not stop')

    def request(self,method,path,body=None,client=None):
        return (client or self.super).ok(method,'/api/platform'+path,body)

    def reject(self,method,path,body=None,client=None,statuses=(400,401,403,404,409,422)):
        status,value=(client or self.super).request(method,'/api/platform'+path,body)
        self.assertIn(status,statuses,(path,value));self.assertIn('error',value)
        return value['error']

    def batch(self,text='姓名,手机号,线索编码\n测试客户,13812345678,L001\n',allow_partial=False,category_id='cat_simple'):
        preview=self.request('POST','/import/preview',dict(filename='合成导入.csv',csv_text=text,category_id=category_id))
        result=self.request('POST','/import/'+preview['id']+'/commit',dict(revision=preview['revision'],allow_partial=allow_partial))
        return preview,result['batch']

    def online(self,client=None,aid='agent_t1'):
        seats=self.request('GET','/seats',client=client or self.agent)['items']
        seat=next(x for x in seats if x['id']==aid)
        return self.request('POST','/seats/'+aid+'/presence',dict(revision=seat['revision'],action='online'),client or self.agent)

    def new_task(self,kind='predictive',**extra):
        values=dict(type=kind,name='合成验证任务',category_id='cat_simple',number_pool_id='pool_t1',retry_count=0,retry_interval_seconds=0)
        values.update(dict(group_id='group_t1',min_available_agents=1) if kind=='predictive' else dict(ivr_flow_id='ivr_t1'))
        values.update(extra)
        return self.request('POST','/tasks',values)

    def assigned_task(self,kind='predictive',**extra):
        _,batch=self.batch();task=self.new_task(kind,**extra)
        if kind=='predictive':
            source=self.request('GET','/batches/'+batch['id'])['items'][0]
            receipt=self.request('POST','/tasks/'+task['id']+'/import-manual',dict(
                revision=task['revision'],request_id=secrets.token_hex(12),batch_name='DCC独立批次',scenario='success',
                rows=[dict(name=source['name'],phone=source['phone'],external_document_id='000001',
                    lead_code=source['lead_code'],priority=0,source_customer_id=source['id'])]))
            self.assertEqual((receipt['saved_count'],receipt['rejected_count']),(1,0))
            record=self.request('GET','/tasks/'+task['id']+'/dcc-records/'+receipt['items'][0]['id'])
            self.assertEqual(record['import_state'],'accepted')
            acceptance=record['responses'][0]['responses'][0]['raw']['data']
            self.assertEqual((acceptance['import_total'],acceptance['success_total'],acceptance['invalid_total']),(1,1,0))
            self.assertEqual(acceptance['file_id'],record['current_file_id'])
            task=self.request('GET','/tasks/'+task['id'])['task']
        else:
            self.request('POST','/batches/'+batch['id']+'/assign',dict(revision=batch['revision'],customer_ids=batch['customer_ids'],mode=kind,task_id=task['id']))
        return task,batch

    def test_health_full_navigation_role_and_isolated_cookie(self):
        health=self.super.ok('GET','/api/health')
        self.assertEqual((health['version'],health['schema_version']),('2.2.0',2))
        bootstrap=self.request('GET','/bootstrap')
        def keys(nodes):
            return {n['key'] for n in nodes}|set().union(*(keys(n.get('children',[])) for n in nodes)) if nodes else set()
        found=keys(bootstrap['navigation'])
        self.assertTrue({'home','customer-directory','customer-tasks','business-categories','predictive-tasks','ivr-tasks','inbound-service','cloud-call-records','accounts','tenants','agent-maintenance','skill-mappings','outbound-group-management','queue-management','sync-records','numbers','number-pools','extensions','time-conditions','alicti-accounts','application-access','event-callbacks','audit'}<=found,found)
        self.assertEqual(len([k for k in found if k.startswith('cloud-') and k.endswith('-report')]),7)
        agent_boot=self.request('GET','/bootstrap',client=self.agent)
        self.assertIn('seat-workbench',keys(agent_boot['navigation']))
        self.assertNotIn('accounts',keys(agent_boot['navigation']))
        self.assertEqual(self.request('GET','/bootstrap',client=self.operator)['session']['user']['role'],'OPERATOR')
        self.reject('POST','/tasks',dict(type='ivr',name='非法任务'),self.agent,statuses=(403,))
        self.assertTrue(any(c.name=='cloud_platform_v2' for h in self.super.opener.handlers if hasattr(h,'cookiejar') for c in h.cookiejar))

    def test_import_preview_partial_idempotence_and_owner_boundary(self):
        data='\ufeff姓名,手机号,线索编码\n零值,13812340001,0\n重复,13812340001,L2\n坏号码,nope,L3\n'
        p=self.request('POST','/import/preview',dict(filename='混合.csv',csv_text=data,category_id='cat_simple'))
        self.assertEqual((p['valid_count'],p['error_count']),(1,2))
        self.reject('POST','/import/'+p['id']+'/commit',dict(revision=1),statuses=(422,))
        self.reject('POST','/import/'+p['id']+'/commit',dict(revision=1,allow_partial=True),self.operator,statuses=(403,))
        first=self.request('POST','/import/'+p['id']+'/commit',dict(revision=1,allow_partial=True))
        again=self.request('POST','/import/'+p['id']+'/commit',dict(revision=1,allow_partial=True))
        self.assertEqual(first['batch']['id'],again['batch']['id']);self.assertTrue(again['duplicate'])
        detail=self.request('GET','/batches/'+first['batch']['id'])
        self.assertEqual(len(detail['items']),1);self.assertEqual(detail['items'][0]['lead_code'],'0')
        self.assertEqual(detail['items'][0]['status'],'unassigned')
        self.reject('POST','/import/preview',dict(csv_text='姓名,手机号,phone\na,13812340001,13812340001',category_id='cat_simple'))

    def test_import_assign_manual_call_record_report_closure(self):
        _,batch=self.batch()
        assigned=self.request('POST','/batches/'+batch['id']+'/assign',dict(revision=batch['revision'],customer_ids=batch['customer_ids'],mode='manual',agent_id='agent_t1'))
        self.assertEqual(assigned['assigned_count'],1)
        self.reject('POST','/batches/'+batch['id']+'/assign',dict(revision=batch['revision'],customer_ids=batch['customer_ids'],mode='manual',agent_id='agent_t1'),statuses=(409,))
        self.assertEqual(self.agent.request('POST','/api/calls',dict(customer_id=batch['customer_ids'][0]))[0],409)
        self.online()
        call=self.agent.ok('POST','/api/calls',dict(customer_id=batch['customer_ids'][0]))
        call=self.agent.ok('POST','/api/calls/'+call['id']+'/transition',dict(revision=call['revision'],action='connect'))
        self.reject('POST','/seats/agent_t1/presence',dict(revision=2,action='offline'),self.agent,statuses=(409,))
        call=self.agent.ok('POST','/api/calls/'+call['id']+'/transition',dict(revision=call['revision'],action='hangup'))
        before=self.request('GET','/call-records/'+call['id'])
        self.assertFalse(before['business_saved']);self.assertIsNotNone(before['ended_at'])
        result=self.agent.ok('POST','/api/calls/'+call['id']+'/save',dict(revision=call['revision'],values={'f_note':'合成跟进'},handling_result='completed',note='验证闭环'))
        after=self.request('GET','/call-records/'+call['id'])
        self.assertTrue(after['business_saved']);self.assertEqual(after['business_result'],'completed')
        self.assertEqual(after['values']['f_note'],'合成跟进')
        repeated=self.agent.ok('POST','/api/calls/'+call['id']+'/save',dict(revision=call['revision']))
        self.assertEqual(result['record']['id'],repeated['record']['id'])
        report=self.request('GET','/reports/customers?batch_id='+batch['id'])
        self.assertEqual(report['summary']['completed']['value'],1)
        self.assertEqual(self.request('GET','/batches/'+batch['id'])['batch']['completed_count'],1)
        self.assertTrue(any(r['kind']=='calls' for r in self.request('GET','/audit?page_size=200')['items']))

    def test_task_revisions_empty_start_and_assignment_boundaries(self):
        task=self.new_task()
        self.reject('POST','/tasks/'+task['id']+'/actions',dict(revision=task['revision'],action='start'),statuses=(409,))
        self.reject('PUT','/tasks/'+task['id'],dict(revision=0,name='过期'),statuses=(409,422))
        self.reject('PUT','/tasks/'+task['id'],dict(revision=task['revision'],tenant_id='t2'))
        _,batch=self.batch()
        self.reject('POST','/batches/'+batch['id']+'/assign',dict(revision=batch['revision'],customer_ids=[],mode='predictive',task_id=task['id']))
        self.reject('POST','/batches/'+batch['id']+'/assign',dict(revision=batch['revision'],customer_ids=batch['customer_ids'],mode='ivr',task_id=task['id']))
        copy=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=task['revision'],action='copy'))
        self.assertNotEqual(copy['id'],task['id']);self.assertEqual(copy['total'],0)
        self.assertEqual(copy['status'],'draft')
        error=self.reject('POST','/tasks/'+copy['id']+'/actions',dict(revision=copy['revision'],action='start'),statuses=(409,))
        self.assertEqual(error['code'],'INVALID_TASK_STATE')
        self.request('DELETE','/tasks/'+copy['id'],dict(revision=copy['revision']))
        self.reject('GET','/tasks/'+copy['id'],statuses=(404,))

    def test_predictive_routes_to_online_agent_and_preserves_idempotence(self):
        task,batch=self.assigned_task()
        task=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=task['revision'],action='start'))
        stopped=self.request('POST','/tasks/'+task['id']+'/simulate',dict(revision=task['revision'],request_id='offline-no-dial',outcome='connected',count=1))
        self.assertEqual((stopped['calls'],stopped['created_count'],stopped['task']['status']),([],0,'paused'))
        self.assertEqual(stopped['task']['pause_reason'],'insufficient_agents')
        self.assertEqual(self.request('GET','/tasks/'+task['id'])['calls'],[])
        self.online()
        task=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=stopped['task']['revision'],action='resume'))
        payload=dict(revision=task['revision'],request_id='attempt-a',outcome='connected',count=1)
        result=self.request('POST','/tasks/'+task['id']+'/simulate',payload)
        again=self.request('POST','/tasks/'+task['id']+'/simulate',payload)
        self.assertEqual(result['calls'][0]['id'],again['calls'][0]['id'])
        self.reject('POST','/tasks/'+task['id']+'/simulate',dict(payload,count=2),statuses=(409,))
        call=self.agent.ok('GET','/api/session')['active_call']
        self.assertEqual(call['call_type'],'predictive');self.assertTrue(call['awaiting_accept'])
        call=self.agent.ok('POST','/api/calls/'+call['id']+'/transition',dict(revision=call['revision'],action='connect'))
        self.assertFalse(call['awaiting_accept'])
        call=self.agent.ok('POST','/api/calls/'+call['id']+'/transition',dict(revision=call['revision'],action='hangup'))
        self.agent.ok('POST','/api/calls/'+call['id']+'/save',dict(revision=call['revision'],handling_result='continue'))
        detail=self.request('GET','/tasks/'+task['id'])
        self.assertEqual(detail['task']['attempt_count'],1)
        self.assertEqual(detail['task']['connected'],1)
        self.assertTrue(detail['calls'][0]['business_saved'])
        self.reject('DELETE','/tasks/'+task['id'],dict(revision=detail['task']['revision']),statuses=(409,))

    def test_ivr_task_control_and_fact_based_reports(self):
        task,batch=self.assigned_task('ivr')
        task=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=task['revision'],action='start'))
        task=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=task['revision'],action='pause'))
        stopped=self.request('POST','/tasks/'+task['id']+'/simulate',dict(revision=task['revision'],request_id='paused',outcome='connected',count=1))
        self.assertEqual((stopped['calls'],stopped['created_count'],stopped['reason']),([],0,'explicit_start_or_resume_required'))
        persisted=self.request('GET','/tasks/'+task['id'])
        self.assertEqual(persisted['calls'],[]);self.assertEqual(persisted['task']['status'],'paused')
        self.assertEqual(persisted['customers'][0]['status'],'pending')
        task=self.request('POST','/tasks/'+task['id']+'/actions',dict(revision=persisted['task']['revision'],action='resume'))
        executed=self.request('POST','/tasks/'+task['id']+'/simulate',dict(revision=task['revision'],request_id='ivr-a',outcome='connected',count=1))
        self.assertEqual(executed['task']['status'],'completed')
        self.assertFalse(executed['calls'][0]['business_saved'])
        report=self.request('GET','/reports/outbound?task_id='+task['id'])
        self.assertEqual(report['summary']['calls']['value'],1)
        self.assertEqual(report['summary']['connected']['value'],1)
        self.assertEqual(self.request('GET','/batches/'+batch['id'])['batch']['completed_count'],0)

    def test_inbound_matches_rule_routes_call_and_no_agent_is_explicit(self):
        payload=dict(number_id='number_t1',phone='13819990001',name='合成呼入',outcome='connected',request_id='inbound-a')
        failed=self.request('POST','/inbound/simulate',payload)
        self.assertEqual(failed['call']['result'],'no_agent')
        self.online()
        result=self.request('POST','/inbound/simulate',dict(payload,request_id='inbound-b'))
        call=self.agent.ok('GET','/api/session')['active_call']
        self.assertEqual(call['direction'],'inbound');self.assertEqual(call['call_type'],'inbound')
        self.assertTrue(call['awaiting_accept'])
        replay=self.request('POST','/inbound/simulate',dict(payload,request_id='inbound-b'))
        self.assertEqual(result['call']['id'],replay['call']['id'])
        self.reject('POST','/inbound/simulate',dict(payload,request_id='inbound-b',phone='13819990002'),statuses=(409,))

    def test_all_seven_reports_drill_filter_and_reject_invalid_date(self):
        for view in ('overview','leads','customers','outbound','agents','inbound','skills'):
            with self.subTest(view=view):
                report=self.request('GET','/reports/'+view)
                self.assertIn('summary',report);self.assertIn('columns',report)
                for key in report['summary']:
                    detail=self.request('GET','/reports/'+view+'?drill='+key)
                    self.assertIsInstance(detail['items'],list)
                exported=self.request('POST','/export',dict(dataset='report:'+view,filters={}))
                self.assertEqual(exported['count'],report['total'])
        self.reject('GET','/reports/overview?from=2026-11-08&to=2026-11-01',statuses=(422,))
        self.reject('GET','/reports/overview?period=whatever',statuses=(422,))
        self.reject('GET','/reports/overview?drill=not-a-metric',statuses=(422,))
        self.reject('GET','/reports/overview',client=self.agent,statuses=(403,))

    def test_issue_recheck_three_scenarios_do_not_change_business_result(self):
        issue=self.request('GET','/issues/demo_issue_fact')
        for scenario,expected in [('error','error'),('pending','pending'),('success','resolved')]:
            issue=self.request('POST','/issues/'+issue['id']+'/recheck',dict(revision=issue['revision'],scenario=scenario))
            self.assertEqual(issue['status'],expected)
        fact=self.request('GET','/call-records/demo_issue_fact')
        self.assertIs(fact['answered'],False);self.assertEqual(fact['business_result'],None)
        self.assertEqual(len(issue['trace']),3)
        self.reject('POST','/issues/'+issue['id']+'/recheck',dict(revision=1,scenario='success'),statuses=(409,))
        self.reject('GET','/issues',client=self.agent,statuses=(403,))

    def test_media_authenticated_synthetic_range_and_no_fabricated_recording(self):
        status,audio=self.super.request('GET','/api/platform/call-records/demo_media_fact/recording')
        self.assertEqual(status,200);self.assertTrue(audio.startswith(b'RIFF'))
        status,part=self.super.request('GET','/api/platform/call-records/demo_media_fact/recording',headers={'Range':'bytes=0-15'})
        self.assertEqual(status,206);self.assertEqual(len(part),16)
        status,_=Client(self.base).request('GET','/api/platform/call-records/demo_media_fact/recording')
        self.assertEqual(status,401)
        self.reject('GET','/call-records/demo_issue_fact/recording',statuses=(404,))

    def test_csv_exports_all_filtered_rows_escape_formulas_and_audit(self):
        _,batch=self.batch('姓名,手机号,线索编码\n=1+1,13812345670,00001\n另一个,13812345671,00002\n',category_id='cat_sales')
        result=self.request('POST','/export',dict(dataset='batches',filters={'q':batch['name'],'page':99,'page_size':1}))
        self.assertEqual(result['count'],1)
        report=self.request('POST','/export',dict(dataset='report:leads',filters={'batch_id':batch['id'],'page':99,'page_size':1}))
        self.assertEqual(report['count'],2)
        rows=list(csv.DictReader(io.StringIO(report['csv_text'].lstrip('\ufeff'))))
        self.assertEqual(len(rows),2)
        self.assertEqual({row['线索编码'] for row in rows},{'00001','00002'})
        self.assertIn("'=1+1",report['csv_text'])
        _,nonlead=self.batch('姓名,手机号,线索编码\n非线索,13812345672,NOT-LEAD\n')
        excluded=self.request('POST','/export',dict(dataset='report:leads',filters={'batch_id':nonlead['id']}))
        self.assertEqual(excluded['count'],0)
        self.reject('POST','/export',dict(dataset='audit',filters={}),self.agent,statuses=(403,))
        exports=[r for r in self.request('GET','/audit?page_size=200')['items']
            if r['action']=='export' and r['kind']=='report:leads' and r['after']['filters'].get('batch_id')==batch['id']]
        self.assertEqual(len(exports),1)
        self.assertEqual(exports[0]['after'],dict(count=2,filters={'batch_id':batch['id']}))

    def test_tenant_isolation_for_batches_tasks_facts_and_request_ids(self):
        task,batch=self.assigned_task('ivr')
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t2'))
        for path in ('/tasks/'+task['id'],'/batches/'+batch['id'],'/call-records/demo_issue_fact'):
            self.reject('GET',path,statuses=(404,))
        first=self.request('POST','/inbound/simulate',dict(number_id='number_t2',phone='13819995555',request_id='same-cross-tenant',outcome='timeout'))
        self.super.ok('POST','/api/context',dict(platform='cloud',tenant_id='t1'))
        second=self.request('POST','/inbound/simulate',dict(number_id='number_t1',phone='13819995555',request_id='same-cross-tenant',outcome='timeout'))
        self.assertNotEqual(first['call']['id'],second['call']['id'])

    def test_restart_persistence_and_old_database_remains_schema1(self):
        from platform_service import PlatformService
        from database import Database
        _,batch=self.batch()
        restarted=PlatformService(self.db)
        with restarted.database.transaction() as db:
            self.assertIsNotNone(db.execute('SELECT 1 FROM platform_batches WHERE id=?',(batch['id'],)).fetchone())
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0],'ok')
            self.assertEqual(len(db.execute('PRAGMA foreign_key_check').fetchall()),0)
        old=Database(Path(self.temp.name)/'old.sqlite3')
        with self.assertRaises(RuntimeError):PlatformService(old.path)
        with old.transaction() as db:self.assertEqual(db.execute('PRAGMA user_version').fetchone()[0],1)


if __name__=='__main__':unittest.main()
