"""Real local HTTP/SQLite schedule, expiry, and IVR deduplication regression."""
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
from datetime import datetime,timedelta,timezone

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
from platform_common import TZ,dump,load,now,json_get,json_put,APIError
from platform_task_execution import TaskExecutionMixin,execution_datetime
from platform_task_settings import BASE_DEFAULTS
from platform_service import PlatformService
from platform_server import PlatformHTTPServer


class Client:
    def __init__(self,base):
        self.base=base;self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def request(self,method,path,body=None):
        req=urllib.request.Request(self.base+path,None if body is None else json.dumps(body,ensure_ascii=False).encode(),{'Content-Type':'application/json'},method=method)
        try:response=self.opener.open(req,timeout=15)
        except urllib.error.HTTPError as error:response=error
        return response.status,json.loads(response.read())
    def ok(self,method,path,body=None):
        status,response=self.request(method,path,body)
        if status>=400:raise AssertionError((method,path,status,response))
        return response
    def login(self,name='operator',tenant='t1'):
        self.ok('POST','/api/login',dict(username=name,password=os.environ['CLOUD_DEMO_PASSWORD']))
        self.ok('POST','/api/context',dict(platform='cloud',tenant_id=tenant));return self


# Main now mounts the mixin and routes: test the actual production composition.
ExecutionService=PlatformService


class TaskExecutionHTTPRegression(unittest.TestCase):
    def setUp(self):
        self.env=mock.patch.dict(os.environ,{'CLOUD_DEMO_PASSWORD':secrets.token_urlsafe(24)});self.env.start()
        self.temp=tempfile.TemporaryDirectory(prefix='task-execution-http-');self.db_path=Path(self.temp.name)/'execution.sqlite3'
        self.service=ExecutionService(self.db_path);self.server=PlatformHTTPServer(('127.0.0.1',0),self.service)
        self.server.RequestHandlerClass.log_message=lambda *args:None
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True);self.thread.start()
        self.base='http://127.0.0.1:'+str(self.server.server_port);self.client=Client(self.base).login()
        self.s=dict(user_id='operator',role='OPERATOR',tenant_id='t1',platform='cloud');self.counter=0
    def tearDown(self):
        self.server.shutdown();self.server.server_close();self.thread.join(5);self.temp.cleanup();self.env.stop()
    def make_task(self,**changes):
        self.counter+=1;stamp=now()
        task=dict(BASE_DEFAULTS,id='execution-'+str(self.counter),tenant_id='t1',type='ivr',status='ready',name='执行合成任务',created_by='operator',category_id='cat_simple',number_pool_id='pool_t1',ivr_flow_id='ivr_t1',auto_complete=True,dcc_managed=False,concurrency=1,retry_count=0,retry_interval_seconds=0,revision=1,created_at=stamp,updated_at=stamp,attempts={})
        task.update(changes)
        with self.service.database.transaction() as db:
            self.service.task_validate_configuration(db,self.s,task,None,dict(confirm_cleanup=True));json_put(db,'platform_tasks',task)
        return task
    def add_customer(self,task,id,phone='00001234',batch='batch-a',assignment='import-a',age=0,**changes):
        stamp=(datetime.now(TZ)-timedelta(days=age)).isoformat()
        customer=dict(id=id,name='保留原客户',phone=phone,category_id='cat_simple',task_id=task['id'],batch_id=batch,task_import_id=assignment,task_assigned_at=stamp,assignment_mode=task['type'],agent_id=None,status='pending',created_at=stamp,updated_at=stamp,imported=dict(code='00001',quantity=0,enabled=False),values=dict(original=False))
        customer.update(changes)
        with self.service.database.transaction() as db:
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(id,'t1','operator',dump(customer)))
            b=json_get(db,'platform_batches',batch,'t1') or dict(id=batch,tenant_id='t1',name=batch,customer_ids=[],revision=1,created_at=stamp)
            b['customer_ids'].append(id);json_put(db,'platform_batches',b)
        return customer
    def add_fact(self,task,customer,id='fact-old',age=1,**changes):
        stamp=(datetime.now(TZ)-timedelta(days=age)).isoformat()
        fact=dict(id=id,tenant_id='t1',task_id=task['id'],customer_id=customer['id'],call_id=None,phase='ended',started_at=stamp,ended_at=stamp,answered=False,result='unanswered',sip_cause=711,simulation=True)
        fact.update(changes)
        with self.service.database.transaction() as db:
            json_put(db,'platform_call_facts',fact);saved=json_get(db,'platform_tasks',task['id'],'t1');saved.setdefault('attempts',{}).setdefault(customer['id'],[]).append(id);json_put(db,'platform_tasks',saved)
        return fact
    def task(self,task):
        with self.service.database.transaction() as db:return json_get(db,'platform_tasks',task['id'],'t1')
    def customer(self,id):
        with self.service.database.transaction() as db:return load(db.execute('SELECT data FROM customers WHERE id=?',(id,)).fetchone()[0])
    def endpoint(self,task,suffix):return '/api/platform/tasks/'+task['id']+'/'+suffix
    def evaluate(self,task,request=None,**extra):
        task=self.task(task)
        return self.client.ok('POST',self.endpoint(task,'evaluate-schedule'),dict(revision=task['revision'],request_id=request or secrets.token_hex(10),confirmed=True,**extra))
    def rejected(self,method,path,body,code=None,client=None):
        status,value=(client or self.client).request(method,path,body);self.assertIn(status,(403,404,409,422),value)
        if code:self.assertEqual(value['error']['code'],code,value)
        return value
    def test_01_wallclock_scheduled_start_idempotency_never_dials(self):
        task=self.make_task(schedule_at=(datetime.now(TZ)-timedelta(seconds=3)).isoformat());self.add_customer(task,'one')
        result=self.evaluate(task,request='once');self.assertEqual(result['task']['status'],'running');self.assertFalse(result['stopped']);self.assertEqual(result['reason'],'scheduled_started');self.assertEqual(result['summary']['actual_calls'],0)
        replay=self.client.ok('POST',self.endpoint(task,'evaluate-schedule'),dict(revision=1,request_id='once',confirmed=True));self.assertTrue(replay['replayed']);self.assertEqual(replay['task']['started_at'],result['task']['started_at'])
        self.rejected('POST',self.endpoint(task,'evaluate-schedule'),dict(revision=result['task_revision'],request_id='future-forbidden',confirmed=True,simulated_now='2099-01-01T00:00:00+08:00'),'UNKNOWN_FIELD')
        future=self.make_task(schedule_at=(datetime.now(TZ)+timedelta(hours=1)).isoformat());self.add_customer(future,'two');value=self.evaluate(future);self.assertEqual(value['task']['status'],'ready');self.assertEqual(value['reason'],'schedule_not_due')
    def test_02_force_stop_preserves_live_call_and_normal_stop_pauses(self):
        task=self.make_task(status='running',stop_at=(datetime.now(TZ)-timedelta(seconds=1)).isoformat(),force_end=True)
        customer=self.add_customer(task,'active')
        call=dict(id='call-live',tenant_id='t1',user_id='agent',customer_id=customer['id'],task_id=task['id'],phase='wrapup',started_at=now(),ended_at=now(),imported={'zero':0},values={'false':False})
        with self.service.database.transaction() as db:db.execute('INSERT INTO calls VALUES(?,?,?,?,?,?)',(call['id'],'t1','agent',customer['id'],'wrapup',dump(call)))
        with self.service.database.transaction() as db:before=db.execute('SELECT data FROM calls WHERE id=?',(call['id'],)).fetchone()[0]
        result=self.evaluate(task);self.assertEqual(result['task']['status'],'terminated');self.assertEqual(result['reason'],'scheduled_force_end')
        with self.service.database.transaction() as db:self.assertEqual(db.execute('SELECT data FROM calls WHERE id=?',(call['id'],)).fetchone()[0],before)
        again=self.evaluate(task);self.assertFalse(again['changed']);self.assertEqual(again['reason'],'task_ended')
        normal=self.make_task(status='running',stop_at=(datetime.now(TZ)-timedelta(seconds=1)).isoformat(),force_end=False);self.add_customer(normal,'normal')
        value=self.evaluate(normal);self.assertEqual(value['task']['status'],'paused');self.assertEqual(value['reason'],'scheduled_stop');self.assertTrue(value['task']['stop_new_dialing'])
    def test_03_current_allowed_forbidden_and_no_implicit_resume(self):
        task=self.make_task(status='running',forbidden_time_ids=['time_t1']);self.add_customer(task,'forbidden')
        value=self.evaluate(task);self.assertEqual(value['reason'],'forbidden_time_window');self.assertEqual(value['task']['status'],'paused')
        with self.service.database.transaction() as db:
            saved=json_get(db,'platform_tasks',task['id'],'t1');saved['forbidden_time_ids']=[];json_put(db,'platform_tasks',saved)
        value=self.evaluate(task);self.assertEqual(value['task']['status'],'paused');self.assertEqual(value['reason'],'explicit_start_or_resume_required')
        held=self.make_task(schedule_at=(datetime.now(TZ)-timedelta(seconds=1)).isoformat(),control_pending=True);self.add_customer(held,'pending-control');self.assertEqual(self.evaluate(held)['reason'],'task_held_or_pending')
    def test_04_retry_today_modes_release_only_selected_associations_preserve_history(self):
        for index,mode in enumerate(('none','all','retries','first')):
            task=self.make_task(retry_today=mode,retry_count=2)
            first=self.add_customer(task,'first-'+mode,age=1,batch='b-'+mode)
            retry=self.add_customer(task,'retry-'+mode,phone='00005678',age=1,batch='b-'+mode)
            fact=self.add_fact(task,retry,id='history-'+mode)
            with self.service.database.transaction() as db:
                before_fact=db.execute('SELECT data FROM platform_call_facts WHERE id=?',(fact['id'],)).fetchone()[0];before_batch=json_get(db,'platform_batches','b-'+mode,'t1')['revision']
            value=self.evaluate(task);expected=2 if mode=='all' else 0 if mode=='none' else 1
            self.assertEqual(value['summary']['removed'],expected,mode);self.assertEqual(value['summary']['completed'],0)
            for customer,should_remove in ((first,mode in ('all','first')),(retry,mode in ('all','retries'))):
                saved=self.customer(customer['id']);self.assertEqual(saved['task_id'] is None,should_remove);self.assertEqual(saved['imported'],customer['imported']);self.assertEqual(saved['values'],customer['values'])
            with self.service.database.transaction() as db:
                self.assertEqual(db.execute('SELECT data FROM platform_call_facts WHERE id=?',(fact['id'],)).fetchone()[0],before_fact)
                self.assertEqual(json_get(db,'platform_batches','b-'+mode,'t1')['revision'],before_batch+(1 if expected else 0))
            second=self.evaluate(task);self.assertEqual(second['summary']['removed'],expected)
    def test_05_ivr_keep_task_import_batch_are_distinct_and_never_fake_completed(self):
        expected={'keep':0,'task':3,'import':1,'batch':2}
        for policy in expected:
            task=self.make_task(duplicate_policy=policy)
            for suffix,batch,import_id in (('a','b1','i1'),('b','b1','i1'),('c','b1','i2'),('d','b2','i3')):
                self.add_customer(task,policy+'-'+suffix,batch=policy+batch,assignment=policy+import_id)
            value=self.evaluate(task);self.assertEqual(value['summary']['skipped'],expected[policy],policy);self.assertEqual(value['summary']['actual_calls'],0);self.assertEqual(value['summary']['completed'],0)
            self.assertEqual(len(value['excluded_customer_ids']),expected[policy]);self.assertTrue(all(self.customer(policy+'-'+s)['task_id']==task['id'] for s in 'abcd'))
        unknown=self.make_task(status='running',duplicate_policy='import');self.add_customer(unknown,'scope-missing',task_import_id=None)
        value=self.evaluate(unknown);self.assertEqual(value['task']['status'],'paused');self.assertEqual(value['reason'],'execution_configuration_pending');self.assertEqual(value['summary']['skipped'],0)
    def test_06_executed_duplicate_is_preserved_and_wins_against_unexecuted(self):
        task=self.make_task(duplicate_policy='task');first=self.add_customer(task,'first-unexecuted');executed=self.add_customer(task,'second-executed');fact=self.add_fact(task,executed,id='actual-simulated-call',age=0,answered=True,result='connected')
        value=self.evaluate(task);self.assertEqual(value['task']['skipped_customer_ids'],[first['id']]);self.assertEqual(value['summary']['actual_calls'],1);self.assertEqual(value['summary']['completed'],1)
        detail=self.client.ok('GET',self.endpoint(task,'execution-summary'));self.assertEqual(detail['items'][0]['duplicate_of'],executed['id'])
        with self.service.database.transaction() as db:
            saved=json_get(db,'platform_tasks',task['id'],'t1');self.assertFalse(self.service.task_customer_finished(db,saved,first['id']));self.assertTrue(self.service.task_customer_finished(db,saved,executed['id']))
    def test_07_dangerous_configuration_confirmation_and_datetime_validation(self):
        task=self.make_task();old=self.task(task)
        with self.service.database.transaction() as db:
            for changes in (dict(retry_today='all'),dict(duplicate_policy='task'),dict(force_end=True,stop_at=(datetime.now(TZ)+timedelta(hours=1)).isoformat())):
                value=dict(old,**changes)
                with self.assertRaises(APIError) as raised:self.service.task_validate_configuration(db,self.s,value,old,{})
                self.assertEqual(raised.exception.code,'CLEANUP_CONFIRM_REQUIRED')
                self.service.task_validate_configuration(db,self.s,value,old,dict(confirm_cleanup=True));self.assertTrue(value['execution_cleanup_confirmation']['confirmed_by'])
        for value in ('2026-02-30T10:00','2026-11-06','2099-01-01T99:30','2099-01-01T00:00+25:00'):
            with self.assertRaises(APIError):execution_datetime(value)
        self.assertEqual(execution_datetime('2026-11-06T00:30:00Z').hour,8)
        self.assertEqual(execution_datetime('2026-11-06T08:30').utcoffset().total_seconds(),28800)
    def test_08_dcc_unknown_and_live_or_unknown_facts_never_expire(self):
        task=self.make_task(retry_today='all',retry_count=2)
        live=self.add_customer(task,'fact-active',age=1);self.add_fact(task,live,id='unended',ended_at=None,answered=None,phase='connected')
        unknown=self.add_customer(task,'fact-unknown',age=1);self.add_fact(task,unknown,id='ambiguous',answered=None,result='unknown')
        value=self.evaluate(task);self.assertEqual(value['summary']['removed'],0);self.assertEqual(len(value['blocked_customers']),2)
        dcc=self.make_task(type='predictive',dcc_managed=True,group_id='group_t1',ivr_flow_id=None,concurrency=0,min_available_agents=1,retry_today='all')
        receipt=self.client.ok('POST',self.endpoint(dcc,'import-manual'),dict(revision=1,request_id='dcc-pending',batch_name='DCC待核批次',scenario='pending',rows=[dict(name='DCC原行',phone='13800009999',lead_code='DCC-LEAD',external_document_id='0001',priority=0)]))
        customer=self.customer(receipt['items'][0]['customer_id'])
        with self.service.database.transaction() as db:
            customer['task_assigned_at']=(datetime.now(TZ)-timedelta(days=2)).isoformat();db.execute('UPDATE customers SET data=? WHERE id=?',(dump(customer),customer['id']))
        value=self.evaluate(dcc);self.assertEqual(value['summary']['removed'],0);self.assertIn('DCC',value['blocked_customers'][0]['reason']);self.assertEqual(self.customer(customer['id'])['task_id'],dcc['id'])
    def test_09_permissions_revision_terminal_and_read_only_summary(self):
        task=self.make_task(status='completed');self.add_customer(task,'terminal')
        value=self.evaluate(task);self.assertFalse(value['changed']);self.assertEqual(value['task']['status'],'completed')
        agent=Client(self.base).login('agent');self.rejected('POST',self.endpoint(task,'evaluate-schedule'),dict(revision=1,request_id='agent',confirmed=True),'FORBIDDEN',agent)
        other=Client(self.base).login('super','t2');self.rejected('GET',self.endpoint(task,'execution-summary'),None,'NOT_FOUND',other)
        self.rejected('POST',self.endpoint(task,'evaluate-schedule'),dict(revision=999,request_id='stale',confirmed=True),'REVISION_CONFLICT')
        with self.service.database.transaction() as db:before=db.execute('SELECT COUNT(*) FROM platform_operations').fetchone()[0]
        self.client.ok('GET',self.endpoint(task,'execution-summary'))
        with self.service.database.transaction() as db:
            self.assertEqual(db.execute('SELECT COUNT(*) FROM platform_operations').fetchone()[0],before);self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0],'ok');self.assertFalse(db.execute('PRAGMA foreign_key_check').fetchall())
        ExecutionService(self.db_path);self.assertEqual(self.task(task)['status'],'completed')

    def test_10_beijing_day_anchor_new_assignment_and_unknown_never_counts_complete(self):
        task=self.make_task(retry_today='first')
        today=datetime.now(TZ).replace(hour=0,minute=30,second=0,microsecond=0)
        customer=self.add_customer(task,'fresh-assignment-old-source',age=10,task_assigned_at=today.astimezone(timezone.utc).isoformat())
        value=self.evaluate(task);self.assertEqual(value['summary']['removed'],0);self.assertEqual(self.customer(customer['id'])['task_id'],task['id'])
        unknown=self.make_task(retry_count=0,retry_today='all');c=self.add_customer(unknown,'unknown-terminal-must-not-complete',age=1)
        self.add_fact(unknown,c,id='unknown-final-fact',answered=None,result='unknown')
        value=self.evaluate(unknown);self.assertEqual(value['summary']['completed'],0);self.assertEqual(value['summary']['removed'],0);self.assertTrue(value['blocked_customers'])
        terminal=self.make_task(status='terminated');forged=dict(terminal,status='running')
        with self.service.database.transaction() as db:
            result=self.service.task_prepare_execution(db,self.s,forged);self.assertEqual(forged['status'],'terminated');self.assertFalse(result['changed']);self.assertTrue(result['stopped'])
    def test_11_cleanup_commits_when_only_remaining_retry_is_not_due(self):
        task=self.make_task(status='running',retry_today='all',retry_count=2,retry_interval_seconds=86400)
        expired=self.add_customer(task,'expired-pending-first',age=1)
        waiting=self.add_customer(task,'not-due-retry',phone='00008765',age=0);self.add_fact(task,waiting,id='retry-wait-fact',age=0)
        value=self.evaluate(task);self.assertEqual(value['summary']['removed'],1);self.assertTrue(value['stopped']);self.assertEqual(value['reason'],'waiting_for_eligible_customer');self.assertIsNone(self.customer(expired['id'])['task_id'])
        self.assertEqual(self.customer(waiting['id'])['task_id'],task['id']);self.assertEqual(value['summary']['completed'],0)
        all_removed=self.make_task(status='running',retry_today='all');self.add_customer(all_removed,'only-expired',age=1)
        result=self.evaluate(all_removed);self.assertEqual(result['task']['status'],'paused');self.assertEqual(result['reason'],'no_effective_customers');self.assertEqual(result['summary']['completed'],0)


if __name__=='__main__':unittest.main()
