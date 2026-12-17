"""Independent real HTTP DCC ledger regression with isolated synthetic SQLite files."""
import http.cookiejar
import json
import os
from pathlib import Path
import secrets
import sys
import tempfile
import threading
import unittest
from unittest import mock
import urllib.error
import urllib.request
from datetime import timedelta

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
from platform_common import dump,load,now,json_get,json_put
from platform_dcc import DccMixin,AUTO_REASONS,MANUAL_REASONS,_clock
from platform_service import PlatformService
from platform_server import PlatformHTTPServer


class Client:
    def __init__(self,base):
        self.base=base
        self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def request(self,method,path,body=None):
        req=urllib.request.Request(self.base+path,None if body is None else json.dumps(body,ensure_ascii=False).encode(),{'Content-Type':'application/json'},method=method)
        try:r=self.opener.open(req,timeout=15)
        except urllib.error.HTTPError as e:r=e
        return r.status,json.loads(r.read())
    def ok(self,method,path,body=None):
        status,value=self.request(method,path,body)
        if status>=400:raise AssertionError((method,path,status,value))
        return value
    def login(self,name='operator',tenant='t1'):
        self.ok('POST','/api/login',dict(username=name,password=os.environ['CLOUD_DEMO_PASSWORD']))
        self.ok('POST','/api/context',dict(platform='cloud',tenant_id=tenant))
        return self


# Exercise the production composition and dispatcher, not a test-only route shim.
DccTestService=PlatformService


class DccHTTPRegression(unittest.TestCase):
    def setUp(self):
        self.env=mock.patch.dict(os.environ,{'CLOUD_DEMO_PASSWORD':secrets.token_urlsafe(24)});self.env.start()
        self.temp=tempfile.TemporaryDirectory(prefix='platform-dcc-http-')
        self.db_path=Path(self.temp.name)/'dcc.sqlite3';self.service=DccTestService(self.db_path)
        self.server=PlatformHTTPServer(('127.0.0.1',0),self.service)
        self.server.RequestHandlerClass.log_message=lambda *a:None
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True);self.thread.start()
        self.base='http://127.0.0.1:'+str(self.server.server_port)
        self.client=Client(self.base).login();self.super=Client(self.base).login('super');self.agent=Client(self.base).login('agent')
        self.s=dict(user_id='operator',role='OPERATOR',tenant_id='t1',platform='cloud')
        self.task_id='dcc-task'
        self.task=dict(id=self.task_id,tenant_id='t1',type='predictive',status='ready',name='DCC合成任务',created_by='operator',
            import_source='manual',dcc_managed=True,category_id='cat_simple',number_pool_id='pool_t1',group_id='group_t1',caller_mode='pool',
            revision=1,created_at=now(),updated_at=now(),attempts={})
        with self.service.database.transaction() as db:json_put(db,'platform_tasks',self.task)
    def tearDown(self):
        self.server.shutdown();self.server.server_close();self.thread.join(5);self.temp.cleanup();self.env.stop()
    def path(self,suffix=''):
        return '/api/platform/tasks/'+self.task_id+'/'+suffix
    def listing(self):return self.client.ok('GET',self.path('dcc-records'))
    def row(self,**changes):
        return dict(name='合成客户',phone='13800009999',external_document_id='000012',lead_code='LEAD-0001',priority='0',note='',R=False,series_code='0001',series_name='',planned_store='',**changes)
    def import_rows(self,rows=None,source='manual',scenario=None,request=None):
        body=dict(revision=self.listing()['task_revision'],request_id=request or secrets.token_hex(10),batch_name='独立导入批次',rows=rows if rows is not None else [self.row()])
        if scenario is not None:body['scenario']=scenario
        return self.client.ok('POST',self.path('import-'+source),body)
    def detail(self,id):return self.client.ok('GET',self.path('dcc-records/'+id))
    def action(self,record,action,**body):
        return self.client.ok('POST',self.path('dcc-records/'+record['id']+'/'+action),dict(revision=record['revision'],request_id=secrets.token_hex(10),**body))
    def settings(self):
        return self.client.ok('POST',self.path('dcc-settings'),dict(revision=self.listing()['task_revision'],request_id=secrets.token_hex(10),confirmed=True,native_retry_excluded=True))
    def event(self,record,reason='bad tel',**changes):
        data=dict(event_id=secrets.token_hex(8),kind='no_cdr_failure',file_id=record['current_file_id'],phone=record['phone'],lead_code=record['lead_code'],batch_id=record['batch_id'],evidence_trusted=True,failure_reason=reason,finish_retry_flag=1,customer_answered=False)
        data.update(changes);return self.action(record,'result',result=data)
    def rejected(self,method,path,body,code=None,client=None):
        status,value=(client or self.client).request(method,path,body);self.assertIn(status,(400,403,404,409,422),value)
        if code:self.assertEqual(value['error']['code'],code,value)
        return value
    def set_source(self,source):
        with self.service.database.transaction() as db:
            task=json_get(db,'platform_tasks',self.task_id,'t1');task['import_source']=source;json_put(db,'platform_tasks',task)
    def test_01_manual_import_originals_partial_validation_and_idempotency(self):
        invalid=self.row();invalid.pop('priority')
        receipt=self.import_rows([self.row(),invalid],request='same-request')
        self.assertEqual((receipt['saved_count'],receipt['rejected_count']),(1,1))
        record=receipt['items'][0];self.assertEqual(record['priority_raw'],'0');self.assertFalse(record['R']);self.assertEqual(record['external_document_id'],'000012');self.assertEqual(record['imported']['series_code'],'0001')
        self.assertEqual(record['submission_state'],'pending');self.assertIn('submit',record['allowed_actions'])
        body=dict(revision=1,request_id='same-request',batch_name='独立导入批次',rows=[self.row(),invalid])
        replay=self.client.ok('POST',self.path('import-manual'),body);self.assertTrue(replay['replayed']);self.assertEqual(replay['batch_id'],receipt['batch_id'])
        body['rows']=[self.row()];self.rejected('POST',self.path('import-manual'),body,'IDEMPOTENCY_CONFLICT')
        self.assertEqual(self.listing()['summary']['total'],1)
        accepted=self.action(record,'submit',scenario='success');self.assertEqual(accepted['import_state'],'accepted');self.assertTrue(accepted['current_file_id'].startswith('DEMO-FILE-'))
        self.assertEqual(accepted['responses'][0]['responses'][0]['raw']['data']['import_total'],1)
        self.assertEqual(accepted['responses'][0]['responses'][0]['raw']['data']['success_total'],1)
        with self.service.database.transaction() as db:
            customer=load(db.execute('SELECT data FROM customers WHERE id=?',(record['customer_id'],)).fetchone()[0]);task=json_get(db,'platform_tasks',self.task_id,'t1')
            self.assertTrue(self.service.dcc_can_dial(db,self.s,task,customer));self.assertEqual(self.service.dcc_call_context(db,self.s,task,customer)['dcc_execution_id'],accepted['current_execution_id'])
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/submit'),dict(revision=accepted['revision'],request_id='no-double',scenario='success'),'DCC_ALREADY_SUBMITTED')
    def test_02_source_lock_application_and_lineage_preserve_repeated_imports(self):
        self.set_source('api')
        self.rejected('POST',self.path('import-manual'),dict(revision=1,request_id='wrong-source',batch_name='x',rows=[self.row()]),'LOCKED_SOURCE')
        self.rejected('POST',self.path('import-api'),dict(revision=1,request_id='no-route',batch_name='x',rows=[self.row()]),'CALLBACK_NOT_CONFIGURED')
        self.super.ok('PUT','/api/platform/resources/applications/app_t1',dict(revision=1,callback_url='https://example.invalid/local-only'))
        first=self.import_rows(source='api',scenario='success')['items'][0]
        second=self.import_rows(source='api',scenario='success')['items'][0]
        self.assertNotEqual(first['import_batch_id'],second['import_batch_id']);self.assertNotEqual(first['batch_id'],second['batch_id']);self.assertEqual(second['root_batch_id'],first['batch_id']);self.assertEqual(second['batch_kind'],'child')
        row=self.row();row['is_new_batch']=True
        third=self.import_rows([row],source='api')['items'][0];self.assertEqual(third['batch_kind'],'main');self.assertEqual(third['root_batch_id'],third['batch_id'])
        row=self.row();row['phone']='13800009998'
        rejected=self.import_rows([row],source='api');self.assertEqual(rejected['saved_count'],0);self.assertEqual(rejected['failures'][0]['stage'],'association_review')
        delivered=self.action(first,'callback',scenario='error');self.assertTrue(any(d['state']=='error' for d in delivered['deliveries']))
        delivered=self.action(delivered,'callback',scenario='success');self.assertTrue(all(d['state']=='success' for d in delivered['deliveries']))
        self.assertEqual(len(self.detail(first['id'])['submissions']),1)
    def test_03_unknown_acceptance_reconcile_never_resubmits_and_conflict_blocks(self):
        record=self.import_rows(scenario='pending')['items'][0]
        self.assertEqual(record['import_state'],'unknown');self.assertIn('reconcile',record['allowed_actions'])
        detail=self.detail(record['id']);submission=detail['submissions'][0]['id']
        known=self.action(detail,'reconcile',submission_id=submission,scenario='success');self.assertEqual(known['import_state'],'accepted');self.assertEqual(len(known['submissions']),1)
        conflict=self.action(known,'reconcile',submission_id=submission,scenario='error');self.assertEqual(conflict['import_state'],'unknown');self.assertTrue(conflict['review_reasons'])
        with self.service.database.transaction() as db:
            customer=load(db.execute('SELECT data FROM customers WHERE id=?',(record['customer_id'],)).fetchone()[0]);task=json_get(db,'platform_tasks',self.task_id,'t1');self.assertFalse(self.service.dcc_can_dial(db,self.s,task,customer))
        self.assertEqual(len(conflict['submissions']),1)
    def test_04_three_automatic_reasons_wait_120_seconds_unknown_occupies_quota(self):
        self.assertEqual(len(AUTO_REASONS),3);self.assertEqual(len(MANUAL_REASONS),8)
        self.settings();record=self.import_rows(scenario='success')['items'][0]
        result=self.event(record,'运营商禁呼');plan=result['retry_plans'][0]
        self.assertEqual(plan['mode'],'automatic');self.assertEqual((_clock(plan['next_at'])-_clock(plan['created_at'])).total_seconds(),120)
        before=(_clock(plan['next_at'])-timedelta(seconds=1)).isoformat()
        value=self.client.ok('POST',self.path('dcc-evaluate'),dict(revision=self.listing()['task_revision'],request_id='too-early',confirmed=True,scenario='success',simulated_now=before));self.assertFalse(value['items'])
        due=plan['next_at'];body=dict(revision=self.listing()['task_revision'],request_id='due-once',confirmed=True,scenario='pending',simulated_now=due)
        executed=self.client.ok('POST',self.path('dcc-evaluate'),body);self.assertEqual(len(executed['items']),1)
        replay=self.client.ok('POST',self.path('dcc-evaluate'),body);self.assertTrue(replay['replayed'])
        detail=self.detail(record['id']);self.assertEqual(detail['quota']['occupied'],1);self.assertEqual(len(detail['submissions']),2)
        again=self.client.ok('POST',self.path('dcc-evaluate'),dict(body,request_id='not-another-attempt'));self.assertFalse(again['items'])
        reconciled=self.action(detail,'reconcile',submission_id=executed['items'][0]['attempt_id'],scenario='success');self.assertEqual(reconciled['quota']['used'],1);self.assertEqual(reconciled['quota']['occupied'],0)
    def test_05_manual_retries_share_two_beyond_first_and_short_hangup_never_retries(self):
        self.settings();record=self.import_rows(scenario='success')['items'][0]
        for index in range(2):
            record=self.event(record,'bad tel')
            self.assertIn('retry',record['allowed_actions'])
            record=self.action(record,'retry',confirmed=True,scenario='success')
            self.assertEqual(record['quota']['used'],index+1)
        record=self.event(record,'bad tel');self.assertNotIn('retry',record['allowed_actions']);self.assertEqual(record['quota']['remaining'],0)
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/retry'),dict(revision=record['revision'],request_id='third-forbidden',confirmed=True,scenario='success'),'DCC_RETRY_BLOCKED')
        fresh=self.row();fresh['lead_code']='LEAD-0002';fresh['phone']='13800009998'
        short=self.import_rows([fresh],scenario='success')['items'][0]
        short=self.event(short,'bad tel',kind='call',call_id='short-call',customer_answered=True,hangup_party='customer',duration_is_trusted=True,customer_bridge_duration=2)
        self.assertTrue(short['short_hangup']);self.assertFalse(short['retry_plans']);self.assertNotIn('retry',short['allowed_actions'])
    def test_06_supplier_retry_independent_context_and_hook_persisted_provenance(self):
        record=self.import_rows(scenario='success')['items'][0]
        with self.service.database.transaction() as db:
            customer=load(db.execute('SELECT data FROM customers WHERE id=?',(record['customer_id'],)).fetchone()[0]);task=json_get(db,'platform_tasks',self.task_id,'t1');context=self.service.dcc_call_context(db,self.s,task,customer)
            fact=dict(id='persisted-core-call',tenant_id='t1',task_id=task['id'],customer_id=customer['id'],answered=False,phase='ended',ended_at=now(),customer_answered=False,finish_retry_flag=0,**context)
            json_put(db,'platform_call_facts',fact);self.service.dcc_call_updated(db,self.s,fact);self.service.dcc_call_updated(db,self.s,fact)
            self.assertFalse(self.service.dcc_can_dial(db,self.s,task,customer));self.assertTrue(self.service.dcc_can_dial(db,self.s,task,customer,supplier_retry=True))
        detail=self.detail(record['id']);self.assertEqual(len(detail['results']),1);self.assertEqual(detail['quota']['used'],0)
        with self.service.database.transaction() as db:
            self.service.dcc_call_updated(db,self.s,dict(id='not-persisted',task_id=self.task_id,customer_id=record['customer_id'],failure_reason='bad tel'))
        self.assertEqual(len(self.detail(record['id'])['results']),1)
    def test_07_precise_delete_pending_reconcile_history_and_restart(self):
        record=self.import_rows(scenario='success')['items'][0]
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/delete'),dict(revision=record['revision'],request_id='bad-target',scenario='success',file_id=record['current_file_id'],batch_id='wrong',phone=record['phone']),'DELETION_TARGET_CONFLICT')
        pending=self.action(record,'delete',scenario='pending',file_id=record['current_file_id'],batch_id=record['batch_id'],phone=record['phone']);self.assertFalse(pending['supplier_deleted']);self.assertEqual(pending['deletion_state'],'pending_review')
        deleted=self.action(pending,'reconcile-delete',scenario='success');self.assertTrue(deleted['supplier_deleted']);self.assertEqual(self.listing()['summary']['total'],1)
        DccTestService(self.db_path)
        self.assertTrue(self.detail(record['id'])['supplier_deleted'])
        with self.service.database.transaction() as db:
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0],'ok');self.assertFalse(db.execute('PRAGMA foreign_key_check').fetchall())
    def test_08_owner_tenant_agent_revision_and_strict_manual_assignment_hook(self):
        record=self.import_rows()['items'][0]
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/submit'),dict(revision=record['revision'],request_id='agent-forbidden',scenario='success'),'FORBIDDEN',self.agent)
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/submit'),dict(revision=999,request_id='stale',scenario='success'),'REVISION_CONFLICT')
        other=Client(self.base).login('super','t2');self.rejected('GET',self.path('dcc-records'),None,'NOT_FOUND',other)
        with self.service.database.transaction() as db:
            task=json_get(db,'platform_tasks',self.task_id,'t1')
            with self.assertRaises(Exception):self.service.dcc_register_assignment(db,self.s,task,[dict(id='c2',tenant_id='t1',task_id=task['id'],batch_id='new-copy',name='旧资料不得伪造补足',phone='13800000002',category_id='cat_simple')])
        self.assertNotIn('_fingerprints',json.dumps(self.detail(record['id'])))

    def test_09_real_failure_filters_document_search_and_source_snapshot_isolation(self):
        with self.service.database.transaction() as db:
            row=db.execute("SELECT id,data FROM customers WHERE tenant_id='t1' LIMIT 1").fetchone();source_id=row['id'];source_bytes=row['data'];source=load(source_bytes)
            foreign=db.execute("SELECT id FROM customers WHERE tenant_id='t2' LIMIT 1").fetchone()['id']
        copied=self.row();copied.update(source_customer_id=source_id,external_document_id='DOCUMENT-00000009')
        record=self.import_rows([copied],scenario='success')['items'][0]
        self.assertNotEqual(record['customer_id'],source_id);self.assertEqual(record['source_customer_id'],source_id);self.assertEqual(record['source_snapshot']['phone'],source['phone'])
        with self.service.database.transaction() as db:self.assertEqual(db.execute('SELECT data FROM customers WHERE id=?',(source_id,)).fetchone()['data'],source_bytes)
        self.assertEqual(self.client.ok('GET',self.path('dcc-records?q=DOCUMENT-00000009'))['total'],1)
        self.assertEqual(self.client.ok('GET',self.path('dcc-records?view=failures'))['total'],0)
        record=self.event(record,'bad tel')
        self.assertEqual(self.client.ok('GET',self.path('dcc-records?view=failures&failure_reason=bad%20tel'))['total'],1)
        self.assertEqual(self.client.ok('GET',self.path('dcc-records?view=failures&failure_reason=bad%20tel%20other'))['total'],0)
        rejected=self.row();rejected.update(source_customer_id=foreign,lead_code='cross-tenant',phone='13800009990')
        receipt=self.import_rows([rejected]);self.assertEqual(receipt['saved_count'],0);self.assertIn('不属于当前租户',receipt['failures'][0]['reason'])
        guarded=self.row();guarded['source_customer_id']=record['customer_id']
        receipt=self.import_rows([guarded]);self.assertEqual(receipt['saved_count'],0);self.assertIn('旧名单',receipt['failures'][0]['reason'])
    def test_10_strict_manual_fields_private_payload_and_trusted_short_hangup_boundary(self):
        missing=self.row();missing.pop('name')
        receipt=self.import_rows([missing]);self.assertEqual(receipt['saved_count'],0)
        record=self.import_rows(scenario='success')['items'][0]
        payload=dict(event_id='unknown-duration',call_id='unknown-duration-call',kind='call',file_id=record['current_file_id'],phone=record['phone'],lead_code=record['lead_code'],batch_id=record['batch_id'],evidence_trusted=True,customer_answered=True,hangup_party='customer',customer_bridge_duration='0',duration_is_trusted=True,failure_reason='bad tel',finish_retry_flag=1)
        unknown=self.action(record,'result',result=payload);self.assertFalse(unknown['short_hangup']);self.assertEqual(unknown['short_hangup_state'],'pending_review');self.assertFalse(unknown['retry_plans'])
        before=unknown['revision'];payload['customer_bridge_duration']=0
        conflict=self.action(unknown,'result',result=payload);self.assertTrue(conflict['review_reasons']);self.assertGreater(conflict['revision'],before)
        self.rejected('POST',self.path('dcc-records/'+record['id']+'/reconcile'),dict(revision=conflict['revision'],request_id='arbitrary-message-denied',response=dict(result=0,message={'password':'not-stored'})))
        self.assertNotIn('not-stored',json.dumps(self.detail(record['id'])))

    def test_11_assignment_hook_validates_new_batch_and_registers_only_new_customer(self):
        with self.service.database.transaction() as db:
            source=db.execute("SELECT id,data FROM customers WHERE tenant_id='t1' LIMIT 1").fetchone();original=source['data']
            task=json_get(db,'platform_tasks',self.task_id,'t1')
            customer=dict(id='new-assigned-copy',tenant_id='t1',task_id=task['id'],batch_id='new-assignment-batch',category_id='cat_simple',source_customer_id=source['id'],**self.row())
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(customer['id'],'t1','agent',dump(customer)))
            json_put(db,'platform_batches',dict(id=customer['batch_id'],tenant_id='t1',name='本次分配新副本',customer_ids=[customer['id']],revision=1))
            self.service.dcc_register_assignment(db,self.s,task,[customer]);self.service.dcc_register_assignment(db,self.s,task,[customer])
            self.assertEqual(db.execute('SELECT data FROM customers WHERE id=?',(source['id'],)).fetchone()['data'],original)
            saved=load(db.execute('SELECT data FROM customers WHERE id=?',(customer['id'],)).fetchone()['data']);self.assertTrue(saved['dcc_managed']);self.assertTrue(saved['dcc_record_id'])
        listing=self.listing();self.assertEqual(listing['total'],1);record=listing['items'][0];self.assertEqual(record['submission_state'],'pending')
        accepted=self.action(record,'submit',scenario='success');self.assertEqual(accepted['import_state'],'accepted')

    def test_12_stable_call_identity_cannot_be_reassigned_to_another_record(self):
        first=self.import_rows(scenario='success')['items'][0]
        row=self.row();row.update(phone='13800009997',lead_code='another-lead')
        second=self.import_rows([row],scenario='success')['items'][0]
        first=self.event(first,'',kind='call',call_id='globally-stable-call',customer_answered=False)
        second=self.event(second,'',kind='call',call_id='globally-stable-call',customer_answered=False)
        self.assertEqual(len(first['results']),1);self.assertFalse(second['results']);self.assertTrue(second['review_reasons']);self.assertEqual(self.listing()['summary']['calls'],1)


if __name__=='__main__':unittest.main()
