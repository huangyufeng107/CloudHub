"""HTTP business-report inheritance regression; independent synthetic SQLite files."""
import csv
import http.cookiejar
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
import urllib.error
import urllib.parse
import urllib.request

ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'))
from platform_common import dump,load,json_get,json_put
from platform_business_reports import BusinessReportMixin
from platform_service import PlatformService
from platform_server import PlatformHTTPServer


class Client:
    def __init__(self,base):
        self.base=base;self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def request(self,method,path,body=None):
        req=urllib.request.Request(self.base+path,None if body is None else json.dumps(body,ensure_ascii=False).encode(),{'Content-Type':'application/json'},method=method)
        try:response=self.opener.open(req,timeout=20)
        except urllib.error.HTTPError as error:response=error
        return response.status,json.loads(response.read())
    def ok(self,method,path,body=None):
        status,value=self.request(method,path,body)
        if status>=400:raise AssertionError((method,path,status,value))
        return value
    def login(self,name='operator',tenant='t1'):
        self.ok('POST','/api/login',dict(username=name,password=os.environ['CLOUD_DEMO_PASSWORD']))
        self.ok('POST','/api/context',dict(platform='cloud',tenant_id=tenant));return self


# Exercise the formal production MRO, never a report-only dispatch shim.
ReportService=PlatformService


class BusinessReportHTTPRegression(unittest.TestCase):
    def setUp(self):
        self.env=mock.patch.dict(os.environ,{'CLOUD_DEMO_PASSWORD':secrets.token_urlsafe(24)});self.env.start()
        self.temp=tempfile.TemporaryDirectory(prefix='business-report-http-');self.db_path=Path(self.temp.name)/'reports.sqlite3'
        self.assertTrue(issubclass(ReportService,BusinessReportMixin),'BusinessReportMixin must be mounted in production')
        self.service=ReportService(self.db_path);self.server=PlatformHTTPServer(('127.0.0.1',0),self.service)
        self.server.RequestHandlerClass.log_message=lambda *args:None
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True);self.thread.start()
        self.base='http://127.0.0.1:'+str(self.server.server_port);self.client=Client(self.base).login();self.serial=0
        self.s=dict(user_id='operator',role='OPERATOR',tenant_id='t1',platform='cloud')
    def tearDown(self):
        self.server.shutdown();self.server.server_close();self.thread.join(5);self.temp.cleanup();self.env.stop()
    def source(self,id,**changes):
        self.serial+=1
        item=dict(id=id,name='BR '+id,phone='1389000'+str(self.serial).zfill(4),category_id='cat_lead_t1',lead_code='LEAD-'+id,status='pending',created_at='2026-11-01T09:00:00+08:00',updated_at='2026-11-06T09:00:00+08:00',batch_id='BR-batch',task_id=None,agent_id='agent_t1',assignment_mode='agent',imported=dict(series_code='00001',planned_store='原始门店不是业务结果',zero=0,flag=False))
        item.update(changes)
        with self.service.database.transaction() as db:
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(id,'t1','agent',dump(item)))
            if item.get('batch_id'):
                batch=json_get(db,'platform_batches',item['batch_id'],'t1') or dict(id=item['batch_id'],tenant_id='t1',name=item['batch_id'],customer_ids=[],revision=1,created_at=item.get('created_at'))
                batch['customer_ids'].append(id);json_put(db,'platform_batches',batch)
        return item
    def fact(self,item,id,values=None,saved=True,at='2026-11-02T10:00:00+08:00',result='completed',**changes):
        with self.service.database.transaction() as db:
            category=load(db.execute('SELECT data FROM categories WHERE id=?',(item['category_id'],)).fetchone()[0]);snapshot=self.service._snapshot(db,self.s,category)
        fields={f.get('business_key'):f for f in snapshot['fields'] if f.get('business_key')}
        saved_values={fields[key]['id']:value for key,value in (values or {}).items() if key in fields}
        fact=dict(id=id,call_id=id,tenant_id='t1',customer_id=item['id'],customer_name=item['name'],phone=item['phone'],category_id=item['category_id'],batch_id=item.get('batch_id'),task_id=item.get('task_id'),agent_id='agent_t1',user_id='agent',skill_ids=['skill_t1'],type='predictive',direction='outbound',started_at=at,ended_at=at,answered=True,result='connected',business_saved=saved,business_result=result if saved else None,saved_at=at if saved else None,snapshot=snapshot,values=saved_values,revision=1)
        fact.update(changes)
        with self.service.database.transaction() as db:json_put(db,'platform_call_facts',fact)
        return fact
    def report(self,view='leads',client=None,**filters):
        params=dict(period='all',q='BR',page_size=200);params.update(filters)
        return (client or self.client).ok('GET','/api/platform/reports/'+view+'?'+urllib.parse.urlencode(params))
    def exported(self,view='leads',**filters):
        params=dict(period='all',q='BR');params.update(filters)
        return self.client.ok('POST','/api/platform/export',dict(dataset='report:'+view,filters=params))
    def rejected(self,view='leads',client=None,**filters):
        status,value=(client or self.client).request('GET','/api/platform/reports/'+view+'?'+urllib.parse.urlencode(filters));self.assertIn(status,(403,404,409,422),value);return value
    def metric(self,report,key):return report['summary'][key]['value']
    def test_01_first_visible_import_cohort_not_repeated_import_or_update(self):
        first=self.source('old',lead_code='SAME',created_at='2026-10-01T00:00:00+08:00')
        self.source('again',lead_code='SAME',created_at='2026-11-05T00:00:00+08:00')
        self.fact(first,'followup-old',dict(intentionLevel='高意向'))
        report=self.report(period='custom',**{'from':'2026-11-01','to':'2026-11-06'})
        self.assertEqual(self.metric(report,'leads'),0);self.assertEqual(self.metric(report,'calls'),0)
        alltime=self.report();self.assertEqual(self.metric(alltime,'leads'),1);self.assertEqual(alltime['items'][0]['source_count'],2);self.assertTrue(alltime['items'][0]['first_imported_at'].startswith('2026-10-01'))
    def test_02_exact_codes_missing_codes_brand_and_no_document_or_phone_merge(self):
        self.source('brand-a',lead_code='EXACT',brand_code='A',phone='13888880001',external_document_id='DOC')
        self.source('brand-b',lead_code='EXACT',brand_code='B',phone='13888880001',external_document_id='DOC')
        self.source('spaced',lead_code=' EXACT ',brand_code='A',phone='13888880001')
        self.source('missing-a',lead_code='',phone='13888880001',external_document_id='DOC')
        self.source('missing-b',lead_code=None,phone='13888880001',external_document_id='DOC')
        report=self.report();self.assertEqual(self.metric(report,'leads'),5);self.assertEqual(self.metric(report,'missing_code'),2)
        self.assertEqual({r['brand_code'] for r in report['items'] if r['lead_code']=='EXACT'},{'A','B'})
        self.assertIn(' EXACT ',[r['lead_code'] for r in report['items']]);self.assertNotIn('DOC',[r['lead_code'] for r in report['items']])
    def test_03_latest_nonempty_saved_only_and_real_business_metrics(self):
        item=self.source('latest')
        self.fact(item,'saved-first',dict(leadLevel='A级',intentionLevel='高意向',visitIntention='有意向',testDriveIntention='无意向',plannedVisitAt='2026-11-06T12:00:00+08:00',plannedStoreName='原已保存门店'))
        self.fact(item,'saved-second',dict(intentionLevel='',testDriveIntention='有意向',plannedStoreName='最新门店'),at='2026-11-03T10:00:00+08:00',result='continue')
        self.fact(item,'unsaved-draft',dict(intentionLevel='无意向',visitIntention='无意向'),saved=False,at='2026-11-04T10:00:00+08:00')
        report=self.report();row=report['items'][0]
        self.assertEqual(row['intention_level'],'高意向');self.assertEqual(row['planned_store'],'最新门店');self.assertEqual(row['status'],'pending')
        for key in ('assigned','contacted','connected','intention_recorded','visit_intended','test_drive_intended','planned_visit','pending'):self.assertEqual(self.metric(report,key),1,key)
        self.assertEqual(self.metric(report,'completed'),0);self.assertEqual(self.metric(report,'saved'),2);self.assertEqual(self.metric(report,'calls'),3)
    def test_04_frozen_definitions_survive_current_rename_options_and_category_retirement(self):
        item=self.source('frozen');fact=self.fact(item,'original-snapshot',dict(intentionLevel='高意向',visitIntention='有意向'))
        with self.service.database.transaction() as db:
            field=load(db.execute('SELECT data FROM fields WHERE id=?',('bp_t1_intentionLevel',)).fetchone()[0]);field.update(label='已改名',options=['不再包含旧选项'],business_key='replacement');db.execute('UPDATE fields SET data=? WHERE id=?',(dump(field),field['id']))
            category=load(db.execute('SELECT data FROM categories WHERE id=?',('cat_lead_t1',)).fetchone()[0]);category.update(deleted=True,code='AFTERSALES');db.execute('UPDATE categories SET data=? WHERE id=?',(dump(category),'cat_lead_t1'))
        report=self.report();self.assertEqual(report['items'][0]['intention_level'],'高意向');self.assertEqual(report['items'][0]['field_sources']['intention_level']['label'],'意向等级')
        option=next(f for f in report['extra_filters'] if f['key']=='intention_level');self.assertIn('高意向',[o['value'] for o in option['options']])
    def test_05_all_metric_drills_row_drill_zero_and_distribution_match_exact_set(self):
        a=self.source('metric-a');b=self.source('metric-b')
        self.fact(a,'a1',dict(intentionLevel='高意向',visitIntention='有意向'));self.fact(a,'a2',dict(plannedStoreName='甲店'),at='2026-11-03T00:00:00+08:00');self.fact(b,'b1',{},saved=False,answered=False)
        report=self.report()
        for key,value in report['summary'].items():
            drill=self.report(drill=key);self.assertEqual(drill['total'],value['value'],key)
        row=next(r for r in report['items'] if r['lead_code']==a['lead_code']);drill=self.report(**row['row_drill']['filters']);self.assertEqual({r['call_id'] for r in drill['items']},{'a1','a2'})
        zero=self.report(drill='test_drive_intended');self.assertEqual(zero['items'],[]);self.assertTrue(zero['columns']);self.assertEqual(self.exported(drill='test_drive_intended')['count'],0)
        distribution=next(d for d in report['distributions']['intention_level'] if d['value']=='高意向');self.assertEqual(self.report(drill=distribution['drill'])['total'],distribution['count'])
    def test_06_business_filters_planned_range_export_and_leading_zero_store(self):
        a=self.source('filter-a');b=self.source('filter-b')
        self.fact(a,'filter-fact-a',dict(leadLevel='A级',intentionLevel='高意向',visitIntention='有意向',plannedVisitAt='2026-11-05T15:00:00+08:00',plannedStoreName='000甲店'))
        self.fact(b,'filter-fact-b',dict(intentionLevel='低意向',plannedVisitAt='2026-11-07T15:00:00+08:00',plannedStoreName='乙店'))
        filters=dict(intention_level='高意向',visit_intention='有意向',planned_store='000甲店',planned_visit_from='2026-11-05',planned_visit_to='2026-11-05')
        report=self.report(**filters);self.assertEqual(self.metric(report,'leads'),1);self.assertEqual(self.report(drill='calls',**filters)['items'][0]['call_id'],'filter-fact-a')
        exported=self.exported(**filters);self.assertEqual(exported['count'],1);self.assertIn('000甲店',exported['csv_text']);self.assertNotIn('乙店',exported['csv_text'])
        self.assertEqual(self.report(planned_store='甲店')['items'][0]['lead_code'],a['lead_code'])
        self.assertEqual(next(f['type'] for f in report['extra_filters'] if f['key']=='planned_store'),'text')
    def test_07_customer_phone_archive_latest_saved_overrides_pending_original_source(self):
        source=self.source('original',lead_code='L',phone='13877770000',created_at='2026-10-01T00:00:00+08:00')
        current=self.source('dcc-copy',lead_code='L',phone='+86 13877770000',created_at='2026-11-05T00:00:00+08:00',batch_id='BR-new-batch',dcc_managed=True)
        self.fact(current,'dcc-saved',dict(intentionLevel='高意向'),result='completed')
        report=self.report('customers');self.assertEqual(self.metric(report,'customers'),1);self.assertEqual(self.metric(report,'completed'),1);self.assertEqual(self.metric(report,'pending'),0);self.assertEqual(report['items'][0]['source_count'],2)
        recent=self.report('customers',period='custom',**{'from':'2026-11-01','to':'2026-11-06'});self.assertEqual(recent['items'][0]['source_count'],1);self.assertEqual(recent['items'][0]['status'],'completed')
        oldbatch=self.report('customers',batch_id=source['batch_id']);self.assertEqual(oldbatch['items'][0]['source_count'],1);self.assertEqual(self.metric(oldbatch,'calls'),0);self.assertEqual(self.metric(oldbatch,'pending'),1)
    def test_08_source_task_agent_skill_type_and_keyword_filters_real(self):
        task=dict(id='BR-task',tenant_id='t1',type='ivr',status='ready',name='BR任务',revision=1,created_by='operator')
        with self.service.database.transaction() as db:json_put(db,'platform_tasks',task)
        item=self.source('assigned',task_id=task['id'],batch_id='BR-specific');self.fact(item,'scoped-call',dict(intentionLevel='中意向'),type='ivr')
        self.source('other-source',batch_id='BR-other',task_id=None,agent_id=None,assignment_mode=None)
        filters=dict(task_id=task['id'],batch_id='BR-specific',agent_id='agent_t1',skill_id='skill_t1',type='ivr',source='import')
        report=self.report('customers',**filters);self.assertEqual(report['total'],1);self.assertEqual(self.metric(report,'calls'),1)
        self.assertEqual(self.report('customers',q='BR任务')['total'],1);self.assertEqual(self.report('customers',source='inbound')['total'],0)
    def test_09_missing_import_time_excluded_no_update_fallback_and_nonlead_excluded(self):
        self.source('no-time',created_at=None,lead_code='MISSING-TIME')
        self.source('activity',category_id='cat_activity_t1',lead_code=None)
        self.source('service',category_id='cat_aftersales_t1',lead_code=None)
        self.source('valid')
        report=self.report();self.assertEqual(self.metric(report,'leads'),1);self.assertEqual(self.metric(report,'missing_code'),0)
        self.assertTrue(any(r['kind']=='cohort_time_missing' for r in report['reasons']));self.assertEqual(sum(r['kind']=='non_lead_source' and r['id'] in ('activity','service') for r in report['reasons']),2)
        partial=self.source('partial',lead_code='PARTIAL',created_at=None);self.source('partial-known',lead_code='PARTIAL')
        report=self.report();self.assertTrue(next(r for r in report['items'] if r['lead_code']=='PARTIAL')['time_incomplete'])
    def test_10_invalid_dates_roles_tenants_restart_and_other_views_delegate(self):
        self.source('permission')
        for filters in ({'period':'custom','from':'2026-02-30','to':'2026-03-01'},{'period':'custom','from':'2026-11-07','to':'2026-11-01'},{'period':'all','planned_visit_from':'bad'},{'period':'custom','from':'2026-11-01T00:00:00+08:99','to':'2026-11-02'},{'period':'custom'},{'imaginary_filter':'not-silently-ignored'}):self.rejected(**filters)
        agent=Client(self.base).login('agent');self.rejected(client=agent,period='all')
        export_status,_=agent.request('POST','/api/platform/export',dict(dataset='report:leads',filters=dict(period='all')));self.assertEqual(export_status,403)
        other=Client(self.base).login('super','t2');self.assertEqual(self.report(client=other)['total'],0)
        scoped=self.report(period='custom',**{'from':'2026-11-01T08:30:00+08:00','to':'2026-11-01T09:30:00+08:00'})
        self.assertEqual(scoped['filters']['from'],'2026-11-01T08:30:00+08:00');self.assertEqual(scoped['filters']['to'],'2026-11-01T09:30:00+08:00')
        self.assertEqual(self.report(client=other,report_row_id=scoped['items'][0]['report_row_id'],drill='calls')['items'],[])
        before=self.report();ReportService(self.db_path);after=self.report();self.assertEqual(before['items'],after['items']);self.assertEqual(before['summary'],after['summary'])
        delegated=self.client.ok('GET','/api/platform/reports/outbound?period=7d');self.assertEqual(delegated['view'],'outbound')
    def test_11_export_all_filtered_pages_and_spreadsheet_formula_protection(self):
        for index in range(15):self.source('export-'+str(index),name='BR =FORMULA'+str(index),lead_code='=1+1' if index==0 else 'EXPORT-'+str(index))
        report=self.report(page_size=2);self.assertEqual(len(report['items']),2);self.assertEqual(report['total'],15)
        exported=self.exported();self.assertEqual(exported['count'],15);parsed=list(csv.reader(io.StringIO(exported['csv_text'].lstrip('\ufeff'))));self.assertEqual(len(parsed),16);self.assertTrue(any("'=1+1" in cell for row in parsed for cell in row))
        zero=self.exported(drill='visit_intended');self.assertEqual(zero['count'],0);self.assertEqual(len(list(csv.reader(io.StringIO(zero['csv_text'].lstrip('\ufeff'))))),1)
    def test_12_zero_false_latest_legal_values_and_ambiguous_associations_do_not_fabricate(self):
        item=self.source('typed');fact=self.fact(item,'typed-saved',dict(intentionLevel='高意向',visitIntention='有意向'))
        for field in fact['snapshot']['fields']:
            if field.get('business_key')=='intentionLevel':field.update(kind='number',options=[]);fact['values'][field['id']]=0
            if field.get('business_key')=='visitIntention':field.update(kind='checkbox',options=[]);fact['values'][field['id']]=False
        with self.service.database.transaction() as db:json_put(db,'platform_call_facts',fact)
        report=self.report();self.assertEqual(report['items'][0]['intention_level'],0);self.assertIs(report['items'][0]['visit_intention'],False);self.assertEqual(self.metric(report,'intention_recorded'),1);self.assertEqual(self.metric(report,'visit_intended'),0)
        self.assertEqual(self.report(intention_level='0',visit_intention='false')['total'],1)
        other=self.source('association-other')
        self.fact(other,'wrong-lead-code',{},lead_code='NOT-THIS-LEAD')
        self.fact(other,'wrong-batch',{},batch_id='not-this-batch')
        self.fact(other,'wrong-phone',{},phone='13800000000')
        ambiguous=self.report();self.assertEqual(self.metric(ambiguous,'calls'),1);self.assertTrue(any(r['kind']=='call_association' for r in ambiguous['reasons']))


if __name__=='__main__':unittest.main()
