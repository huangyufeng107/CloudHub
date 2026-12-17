"""Formal make_server HTTP/SQLite analytics regression; only isolated synthetic data.

The fixtures are local facts, not invented core calls or supplier CDRs. No clock,
production database, report-only service shim or server handler is substituted.
"""
from __future__ import annotations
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
from urllib.parse import urlencode

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'))
from test_http import Client
from platform_common import TZ,dump,load,json_put
from platform_server import make_server


class PlatformAnalyticsHTTPRegression(unittest.TestCase):
    def setUp(self):
        env=mock.patch.dict(os.environ,{'CLOUD_DEMO_PASSWORD':secrets.token_urlsafe(24)})
        env.start();self.addCleanup(env.stop)
        self.temp=tempfile.TemporaryDirectory(prefix='analytics-http-')
        self.addCleanup(self.temp.cleanup)
        self.db_path=Path(self.temp.name)/'analytics.sqlite3'
        self.server=make_server(port=0,db_path=self.db_path)
        self.addCleanup(self.server.server_close)
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True)
        self.thread.start();self.addCleanup(self.stop_server)
        self.service=self.server.service
        self.base=f'http://127.0.0.1:{self.server.server_port}'
        self.operator=Client(self.base);self.operator.login('operator')
        self.super=Client(self.base);self.super.login('super')
        self.agent=Client(self.base);self.agent.login('agent')
        self.serial=0
        # Dedicated, explicitly synthetic resource names also exercise 0-call
        # name/cno keyword retention without changing production configuration.
        with self.service.database.transaction() as db:
            for kind,id,name in [('agents','agent_t1','AN-known-agent'),('skills','skill_t1','AN-known-skill')]:
                row=load(db.execute('SELECT data FROM platform_resources WHERE kind=? AND id=?',(kind,id)).fetchone()[0])
                row['name']=name;row['provenance']='isolated analytics regression fixture'
                if kind=='agents':row['cno']='AN-CNO'
                db.execute('UPDATE platform_resources SET data=? WHERE kind=? AND id=?',(dump(row),kind,id))

    def stop_server(self):
        self.server.shutdown();self.thread.join(5)
        self.assertFalse(self.thread.is_alive(),'HTTP server thread must terminate')

    def fact(self,id,**changes):
        self.serial+=1
        value=dict(id='AN-'+id,call_id=None,tenant_id='t1',customer_name='AN customer '+id,
            phone='13891'+str(self.serial).zfill(6),customer_id=None,user_id='agent',
            type='manual',direction='outbound',task_id=None,batch_id=None,
            agent_id='agent_t1',skill_ids=['skill_t1'],agent_answered=True,
            started_at='2026-11-03T10:00:00+08:00',ended_at='2026-11-03T10:01:00+08:00',
            answered=True,result='connected',duration_seconds=30,duration_is_trusted=True,
            queue_seconds=0,business_saved=False,business_result=None,phase='ended',
            media=dict(status='not_recorded'),synthetic=True,simulation=True,revision=1,
            provenance=dict(source='isolated-test-synthetic-fact',purpose=id,not_actual_core_call=True))
        value.update(changes)
        with self.service.database.transaction() as db:json_put(db,'platform_call_facts',value)
        return value

    def task(self,id,**changes):
        value=dict(id='AN-'+id,tenant_id='t1',name='AN task '+id,type='predictive',
            status='ready',created_by='operator',created_at='2026-11-03T09:00:00+08:00',revision=1,
            provenance=dict(source='isolated-test-synthetic-task'))
        value.update(changes)
        with self.service.database.transaction() as db:json_put(db,'platform_tasks',value)
        return value

    def source(self,id,task,batch='AN-batch',**changes):
        value=dict(id='AN-source-'+id,name='AN linked '+id,phone='13910000001',lead_code='AN-code-'+id,
            tenant_id='t1',category_id='cat_simple',created_at='2026-11-03T09:00:00+08:00',
            task_id=task['id'],batch_id=batch,status='pending',assignment_mode='predictive')
        value.update(changes)
        with self.service.database.transaction() as db:
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(value['id'],'t1','agent',dump(value)))
            json_put(db,'platform_batches',dict(id=batch,tenant_id='t1',name='AN batch '+batch,customer_ids=[value['id']],revision=1,created_at=value['created_at']))
        return value

    def resource(self,kind,id,**changes):
        value=dict(id=id,tenant_id='t1',name=id,enabled=True,revision=1,synthetic=True,
            provenance='isolated analytics resource fixture')
        value.update(changes)
        with self.service.database.transaction() as db:
            db.execute('INSERT INTO platform_resources VALUES(?,?,?,?)',(kind,id,'t1',dump(value)))
        return value

    def filters(self,**changes):
        value=dict(period='custom',**{'from':'2026-11-01','to':'2026-11-07'},q='AN-',page_size=200)
        value.update(changes);return value

    def report(self,view='overview',client=None,**changes):
        return (client or self.operator).ok('GET','/api/platform/reports/'+view+'?'+urlencode(self.filters(**changes)))

    def exported(self,view='overview',**changes):
        return self.operator.ok('POST','/api/platform/export',dict(dataset='report:'+view,filters=self.filters(**changes)))

    def rejected(self,view='overview',**changes):
        status,value=self.operator.request('GET','/api/platform/reports/'+view+'?'+urlencode(self.filters(**changes)))
        self.assertEqual(status,422,(view,changes,value));self.assertIn('error',value)
        return value

    def metric(self,report,key):return report['summary'][key]['value']
    def ids(self,report):return {r['id'] for r in report['items']}
    def csv_rows(self,export):return list(csv.reader(io.StringIO(export['csv_text'].lstrip('\ufeff'))))

    def assert_call_drill(self,view,key,ids,**filters):
        drill=self.report(view,drill=key,**filters)
        self.assertEqual(drill['total'],len(ids),(view,key,drill))
        self.assertEqual(self.ids(drill),set(ids),(view,key))
        exported=self.exported(view,drill=key,**filters)
        rows=self.csv_rows(exported)
        self.assertEqual(exported['count'],len(ids));self.assertEqual(len(rows)-1,len(ids))
        self.assertEqual({r[0] for r in rows[1:]},set(ids))
        return drill

    def test_01_overview_ended_unknown_duration_completion_and_exact_row_drill(self):
        self.fact('good',business_saved=True,business_result='completed')
        self.fact('unknown',answered=None,agent_answered=None,business_saved=True,business_result='completed',duration_seconds=999)
        self.fact('noanswer',answered=False,agent_answered=False,result='unanswered',business_saved=True,business_result='completed')
        self.fact('bool-duration',duration_seconds=True)
        self.fact('string-duration',duration_seconds='900')
        self.fact('untrusted-duration',duration_seconds=500,duration_is_trusted=False)
        self.fact('ivr',type='ivr',agent_id=None,skill_ids=[],agent_answered=False,duration_seconds=100)
        self.fact('inbound',type='inbound',direction='inbound',duration_seconds=5)
        self.fact('active',ended_at=None,phase='connected',business_saved=True,business_result='completed')
        report=self.report()
        self.assertEqual(self.metric(report,'calls'),8);self.assertEqual(self.metric(report,'connected'),6)
        self.assertEqual(self.metric(report,'completed'),1);self.assertEqual(self.metric(report,'saved'),3)
        self.assertEqual(self.metric(report,'duration_seconds'),35)
        self.assertEqual(self.metric(report,'connection_rate'),'85.7%')
        self.assertEqual(report['summary']['connection_rate']['denominator'],7)
        self.assert_call_drill('overview','completed',{'AN-good'})
        self.assert_call_drill('overview','saved',{'AN-good','AN-unknown','AN-noanswer'})
        self.assert_call_drill('overview','duration_seconds',{'AN-good','AN-inbound'})
        rate=self.assert_call_drill('overview','connection_rate',{'AN-good','AN-noanswer','AN-bool-duration','AN-string-duration','AN-untrusted-duration','AN-ivr','AN-inbound'})
        self.assertEqual(rate['drill_definition']['basis'],'denominator_samples')
        manual=next(r for r in report['items'] if r['id']=='manual')
        self.assertEqual(manual['row_drill'],dict(view='overview',filters=dict(type='manual',drill='calls')))
        self.assert_call_drill('overview','calls',{'AN-good','AN-unknown','AN-noanswer','AN-bool-duration','AN-string-duration','AN-untrusted-duration'},type='manual')
        # The old label keyword path remains useful, but row clicks no longer rely on it.
        self.assertEqual(self.metric(self.report(q='人工外呼'),'calls'),6)
        self.assertIn('已结束通次',report['definition']);self.assertIn('累计',report['definition'])

    def test_02_outbound_cohort_task_entity_drills_and_independent_progress(self):
        task=self.task('out',created_at='2025-01-01T09:00:00+08:00',total='50',completed='31')
        done=self.task('done',type='ivr',status='completed',total=4,completed=4)
        self.fact('task-connected',type='predictive',task_id=task['id'],business_saved=True)
        self.fact('task-unanswered',type='predictive',task_id=task['id'],answered=False,agent_answered=False,result='unanswered')
        self.fact('task-active',type='predictive',task_id=task['id'],ended_at=None)
        self.fact('manual-with-task',task_id=task['id'])
        self.fact('inbound-with-task',type='inbound',direction='inbound',task_id=task['id'])
        self.fact('orphan',type='predictive',task_id='AN-missing')
        report=self.report('outbound')
        self.assertEqual(self.metric(report,'tasks'),2);self.assertEqual(self.metric(report,'completed'),1)
        self.assertEqual(self.metric(report,'calls'),2);self.assertEqual(self.metric(report,'connected'),1)
        row=next(r for r in report['items'] if r['id']==task['id'])
        self.assertEqual((row['total'],row['completed'],row['loaded']),(50,31,2))
        self.assertEqual(row['call_summary']['calls'],2);self.assertEqual(row['cumulative_basis'],'platform-task-progress')
        self.assertEqual(row['row_drill'],dict(view='outbound',filters=dict(task_id=task['id'],drill='calls')))
        for key,ids in [('calls',{'AN-task-connected','AN-task-unanswered'}),('connected',{'AN-task-connected'}),('saved',{'AN-task-connected'})]:self.assert_call_drill('outbound',key,ids)
        self.assert_call_drill('outbound','calls',{'AN-task-connected','AN-task-unanswered'},task_id=task['id'])
        task_drill=self.report('outbound',drill='tasks');self.assertEqual(self.ids(task_drill),{task['id'],done['id']})
        completed=self.report('outbound',drill='completed');self.assertEqual(self.ids(completed),{done['id']})
        self.assertEqual(completed['drill_definition']['entity'],'tasks')
        exported=self.exported('outbound',drill='completed');self.assertEqual(exported['count'],1);self.assertIn('AN task done',exported['csv_text'])
        self.assertNotIn('AN-task-connected',exported['csv_text'])
        self.assertEqual(self.metric(self.report('outbound',q='AN task out'),'calls'),2)

    def test_03_outbound_empty_task_time_batch_linked_keyword_and_call_filters(self):
        created=self.task('created')
        scheduled=self.task('scheduled',created_at='2025-01-01T00:00:00+08:00',schedule_at='2026-11-04T10:00:00+08:00')
        started=self.task('started',created_at=None,started_at='2026-11-04T10:00:00+08:00')
        old=self.task('old',created_at='2025-01-01T00:00:00+08:00')
        missing=self.task('missing-time',created_at=None)
        linked=self.source('needle',scheduled,batch='AN-specific',name='客户关键词独立命中')
        self.assertEqual(self.ids(self.report('outbound')),{created['id'],scheduled['id'],started['id']})
        self.assertEqual(self.ids(self.report('outbound',q='客户关键词独立命中')),{scheduled['id']})
        self.assertEqual(self.ids(self.report('outbound',q=scheduled['id'])),{scheduled['id']})
        self.assertEqual(self.ids(self.report('outbound',batch_id=linked['batch_id'])),{scheduled['id']})
        self.assertEqual(self.report('outbound',batch_id='AN-other')['total'],0)
        self.assertEqual(self.report('outbound',agent_id='agent_t1')['total'],0)
        self.assertEqual(self.report('outbound',skill_id='skill_t1')['total'],0)
        self.fact('old-has-current-call',type='predictive',task_id=old['id'])
        self.fact('no-created-has-call',type='predictive',task_id=missing['id'])
        self.assertTrue({old['id'],missing['id']}<=self.ids(self.report('outbound')))
        self.assert_call_drill('outbound','calls',set(),batch_id=linked['batch_id'])

    def test_04_agents_total_entities_exact_attribution_keyword_zero_and_rows(self):
        self.fact('agent-one',business_saved=True,business_result='completed')
        self.fact('agent-two',answered=False,agent_answered=False,result='unanswered')
        self.fact('agent-three')
        self.fact('no-agent',agent_id=None,skill_ids=[])
        self.fact('target-only',agent_id=None,first_agent_id='agent_t1',skill_ids=[])
        self.fact('agent-conflict',answered_agent_id='AN-other-agent')
        self.fact('pure-ivr-agent',type='ivr',agent_answered=False)
        report=self.report('agents')
        self.assertEqual(self.metric(report,'total'),1);self.assertEqual(self.metric(report,'calls'),3)
        self.assertEqual(self.metric(report,'connected'),2);self.assertEqual(report['excludedUnassociated'],4)
        self.assertEqual(report['items'][0]['row_drill'],dict(view='agents',filters=dict(agent_id='agent_t1',drill='calls')))
        entities=self.report('agents',drill='total');self.assertEqual(entities['total'],1);self.assertEqual(self.ids(entities),{'agent_t1'})
        self.assertNotIn('call_id',entities['items'][0]);self.assertEqual(self.exported('agents',drill='total')['count'],1)
        self.assert_call_drill('agents','calls',{'AN-agent-one','AN-agent-two','AN-agent-three'},agent_id='agent_t1')
        self.assert_call_drill('agents','completed',{'AN-agent-one'})
        self.assertEqual(self.report('agents',q='does-not-match')['total'],0)
        zero=self.report('agents',q='AN-CNO')
        # cno matches call context too, so use an actually empty resource for 0 retention.
        self.resource('agents','AN-empty-agent',name='空资源关键字',cno='EMPTY-CNO',user_id='agent',skill_ids=[])
        empty=self.report('agents',q='EMPTY-CNO')
        self.assertEqual(self.metric(empty,'total'),1);self.assertEqual(self.metric(empty,'calls'),0)
        self.assertEqual(empty['items'][0]['calls'],0)
        self.assertEqual(self.report('agents',q='空资源关键字')['total'],1)
        self.assertEqual(self.metric(zero,'calls'),3)

    def test_05_skills_no_agent_union_or_multi_membership_guess_and_resource_keyword(self):
        self.resource('skills','AN-second-skill',name='AN-second-skill')
        self.resource('skills','AN-empty-skill',name='空技能关键字')
        self.fact('skill-one',business_saved=True,business_result='completed')
        self.fact('skill-explicit',skill_id='skill_t1',skill_ids=['skill_t1','AN-second-skill'])
        self.fact('skill-none',skill_ids=[])
        self.fact('skill-multi',skill_ids=['skill_t1','AN-second-skill'])
        self.fact('skill-membership',resource_snapshot=dict(agent=dict(id='agent_t1',skill_ids=['skill_t1'])))
        self.fact('skill-target',skill_ids=[],first_skill_id='skill_t1')
        self.fact('skill-pure-ivr',type='ivr',agent_answered=False)
        report=self.report('skills')
        self.assertEqual(self.metric(report,'calls'),2);self.assertEqual(self.metric(report,'connected'),2)
        self.assertEqual(self.metric(report,'completed'),1);self.assertEqual(report['excludedUnassociated'],5)
        self.assertEqual(self.metric(report,'total'),2)  # known skill + AN-named empty second skill
        known=next(r for r in report['items'] if r['id']=='skill_t1')
        self.assertEqual(known['row_drill'],dict(view='skills',filters=dict(skill_id='skill_t1',drill='calls')))
        self.assert_call_drill('skills','calls',{'AN-skill-one','AN-skill-explicit'})
        self.assert_call_drill('skills','calls',{'AN-skill-one','AN-skill-explicit'},skill_id='skill_t1')
        self.assertEqual(self.report('skills',drill='total')['total'],2)
        self.assertEqual(self.exported('skills',drill='total')['count'],2)
        empty=self.report('skills',q='空技能关键字');self.assertEqual(self.metric(empty,'total'),1);self.assertEqual(self.metric(empty,'calls'),0)
        self.assertEqual(self.report('skills',q='not-any-skill')['total'],0)
        self.assert_call_drill('skills','calls',set(),skill_id='AN-second-skill')

    def test_06_inbound_local_fact_identity_queue_and_outcome_drills(self):
        self.fact('in-connected',type='inbound',direction='inbound',queue_seconds=7)
        self.fact('in-timeout',type='inbound',direction='inbound',answered=False,agent_answered=False,result='timeout',queue_seconds=12,agent_id=None,skill_ids=[])
        self.fact('in-abandoned',type='inbound',direction='inbound',answered=False,agent_answered=False,result='abandoned',queue_seconds=True,agent_id=None,skill_ids=[])
        self.fact('in-unknown',type='inbound',direction='inbound',answered=None,agent_answered=None,queue_seconds='500')
        self.fact('in-active',type='inbound',direction='inbound',ended_at=None)
        self.fact('not-inbound')
        report=self.report('inbound')
        self.assertEqual((self.metric(report,'calls'),self.metric(report,'connected'),self.metric(report,'queue_seconds')),(4,1,19))
        self.assertEqual(self.metric(report,'connection_rate'),'33.3%')
        for row in report['items']:
            self.assertEqual(row['call_id'],row['id']);self.assertIsNone(row['core_call_id'])
            self.assertEqual(row['detail_kind'],'local_fact');self.assertTrue(row['provenance']['not_actual_core_call'])
            detail=self.operator.ok('GET','/api/platform/call-records/'+row['call_id'])
            self.assertEqual(detail['id'],row['id']);self.assertIsNone(detail['call_id'])
        self.assert_call_drill('inbound','timeout',{'AN-in-timeout'})
        self.assert_call_drill('inbound','abandoned',{'AN-in-abandoned'})
        self.assert_call_drill('inbound','queue_seconds',{'AN-in-connected','AN-in-timeout'})
        self.assert_call_drill('inbound','calls',{'AN-in-connected','AN-in-timeout','AN-in-abandoned','AN-in-unknown'})
        with self.service.database.transaction() as db:
            self.assertEqual(db.execute("SELECT COUNT(*) FROM calls WHERE id LIKE 'AN-%'").fetchone()[0],0)

    def test_07_zero_metrics_and_percent_denominator_are_not_fake_integer_counts(self):
        for view in ('overview','outbound','agents','inbound','skills'):
            report=self.report(view,q='no-fixture-match')
            for key,value in report['summary'].items():
                if type(value['value']) in (int,float) and value['value']==0:
                    self.assertEqual(self.report(view,q='no-fixture-match',drill=key)['total'],0,(view,key))
                    self.assertEqual(self.exported(view,q='no-fixture-match',drill=key)['count'],0,(view,key))
        self.fact('zero-duration',duration_seconds=0)
        self.fact('in-zero',type='inbound',direction='inbound',duration_seconds=0,queue_seconds=0,answered=False,agent_answered=False,result='unanswered')
        for view in ('overview','agents','skills','inbound'):
            for key in ('saved','completed','duration_seconds'):
                self.assert_call_drill(view,key,set())
        for key in ('connected','timeout','abandoned','queue_seconds'):self.assert_call_drill('inbound',key,set())
        report=self.report('inbound');self.assertEqual(self.metric(report,'connection_rate'),'0.0%')
        drill=self.assert_call_drill('inbound','connection_rate',{'AN-in-zero'})
        self.assertEqual(drill['summary']['connection_rate']['denominator'],1)
        self.assertEqual(drill['drill_definition']['unit'],'percent')
        self.assertIn('分母样本',drill['drill_definition']['explanation'])
        self.assertIn('分子0通次 / 分母1通次',drill['definition'])

    def test_08_exports_use_complete_same_scope_formula_escape_and_audit(self):
        for index in range(12):self.fact('export-'+str(index),type='inbound',direction='inbound',customer_name='=SUM(1,2)' if index==0 else '+formula' if index==1 else 'AN export '+str(index))
        report=self.report('inbound',page_size=2,page=2)
        self.assertEqual((len(report['items']),report['total']),(2,12))
        exported=self.exported('inbound',page_size=1,page=9)
        rows=self.csv_rows(exported);self.assertEqual(exported['count'],12);self.assertEqual(len(rows),13)
        self.assertEqual({r[0] for r in rows[1:]},{'AN-export-'+str(i) for i in range(12)})
        self.assertIn("'=SUM(1,2)",[r[1] for r in rows[1:]])
        self.assertIn("'+formula",[r[1] for r in rows[1:]])
        overview=self.report();inrow=next(r for r in overview['items'] if r['id']=='inbound')
        filters=inrow['row_drill']['filters']
        self.assertEqual(self.exported('overview',**filters)['count'],inrow['calls'])
        with self.service.database.transaction() as db:
            audit=db.execute("SELECT data FROM platform_audit WHERE kind='report:inbound' AND action='export' ORDER BY rowid DESC LIMIT 1").fetchone()
            self.assertIsNotNone(audit);data=load(audit[0]);self.assertEqual(data['after']['count'],12)
            self.assertEqual(data['after']['filters']['q'],'AN-');self.assertNotIn('page',data['after']['filters'])
            self.assertEqual(data['after']['filters']['from'],'2026-11-01T00:00:00+08:00')
            self.assertEqual(data['after']['filters']['to'],'2026-11-07T23:59:59.999999+08:00')
        self.assertEqual(self.exported('inbound',agent_id='not-this-tenant')['count'],0)

    def test_09_report_only_strict_filters_iso_offsets_custom_and_366_boundary(self):
        for invalid in [dict(period='all'),dict(period='custom',**{'from':'','to':''}),
            {'from':'2026-11-01','to':''},{'from':'','to':'2026-11-07'},
            {'from':'2026-02-30','to':'2026-03-01'},{'from':'2026-11-07','to':'2026-11-01'},
            {'from':'2026-11-01T00:00:00+08:99','to':'2026-11-02'},
            {'from':'2026-11-01T00:00:00+24:00','to':'2026-11-02'},
            {'from':'2026-11-01junk','to':'2026-11-02'},dict(unknown_filter='x'),
            dict(source='import'),dict(status='completed'),dict(category_id='cat_simple'),
            dict(type='unsupported'),dict(drill='not-a-metric'),dict(page='0'),dict(page_size='201')]:
            for view in ('overview','outbound','agents','inbound','skills'):
                with self.subTest(view=view,invalid=invalid):self.rejected(view,**invalid)
        accepted=self.report(**{'from':'2024-01-01','to':'2024-12-31'})
        self.assertEqual(accepted['filters']['period'],'custom')
        self.rejected(**{'from':'2024-01-01','to':'2025-01-01'})
        self.fact('offset',started_at='2026-11-03T02:00:00Z',ended_at='2026-11-03T02:01:00Z')
        precise=self.report(**{'from':'2026-11-03T09:59:00+08:00','to':'2026-11-03T10:02:00+08:00'})
        self.assertEqual(self.metric(precise,'calls'),1)
        self.assertEqual(precise['filters']['from'],'2026-11-03T09:59:00+08:00')
        status,_=self.operator.request('POST','/api/platform/export',dict(dataset='report:overview',filters=dict(q=['unsupported'])))
        self.assertEqual(status,422)
        self.assertEqual(self.operator.request('GET','/api/platform/reports/not-a-view')[0],404)
        self.fact('malformed-stored-time',started_at='not-an-ISO-timestamp')
        unknown=self.operator.ok('GET','/api/platform/call-records?q=AN-malformed-stored-time')
        self.assertEqual(unknown['total'],1)
        bounded=self.operator.ok('GET','/api/platform/call-records?'+urlencode(dict(q='AN-malformed-stored-time',**{'from':'2026-11-01','to':'2026-11-07'})))
        self.assertEqual(bounded['total'],0)
        self.assertEqual(self.operator.request('GET','/api/platform/call-records?from=invalid-user-date')[0],422)

    def test_10_default_resolved_scope_crossday_archive_tenant_agent_and_seven_views(self):
        current=datetime.now(TZ)
        self.fact('now',started_at=(current-timedelta(minutes=2)).isoformat(),ended_at=(current-timedelta(minutes=1)).isoformat())
        self.fact('old',started_at=(current-timedelta(days=40)).isoformat(),ended_at=(current-timedelta(days=40)+timedelta(seconds=30)).isoformat())
        default=self.operator.ok('GET','/api/platform/reports/overview?'+urlencode(dict(q='AN-',page_size=200)))
        self.assertEqual(default['filters']['period'],'7d');self.assertEqual(self.metric(default,'calls'),1)
        start=datetime.fromisoformat(default['filters']['from']);end=datetime.fromisoformat(default['filters']['to'])
        self.assertEqual((end.date()-start.date()).days,6)
        for period in ('today','month'):
            applied=self.operator.ok('GET','/api/platform/reports/overview?period='+period)
            actual=datetime.fromisoformat(applied['filters']['from'])
            expected=current.replace(hour=0,minute=0,second=0,microsecond=0)
            if period=='month':expected=expected.replace(day=1)
            self.assertEqual(actual,expected);self.assertEqual(applied['filters']['period'],period)
        replay=self.operator.ok('GET','/api/platform/reports/overview?'+urlencode(default['filters']))
        self.assertEqual(default['summary'],replay['summary'])
        # Other endpoints deliberately retain their existing all-time defaults.
        records=self.operator.ok('GET','/api/platform/call-records?q=AN-&page_size=200')
        self.assertEqual(records['total'],2)
        home=self.operator.ok('GET','/api/platform/overview');self.assertGreaterEqual(home['summary']['call_count'],4)
        self.assertEqual(self.agent.request('GET','/api/platform/call-records/AN-now')[0],200)
        for view in ('leads','customers'):
            result=self.operator.ok('GET','/api/platform/reports/'+view+'?period=all')
            self.assertEqual(result['view'],view)
        self.fact('crossday',started_at='2026-10-31T23:59:00+08:00',ended_at='2026-11-01T00:01:00+08:00')
        self.fact('fallback',started_at=None,answered_at=None,ended_at='2026-11-02T00:01:00+08:00')
        custom=self.report(q='AN-fallback');self.assertEqual(self.metric(custom,'calls'),1)
        self.assertNotIn('AN-crossday',self.ids(self.report(drill='calls')))
        self.assertEqual(custom['timeFallback'],1)
        other=Client(self.base);other.login('super','t2')
        for view in ('overview','outbound','agents','inbound','skills'):
            self.assertEqual(self.metric(self.report(view,client=other),'calls'),0)
            other_export=other.ok('POST','/api/platform/export',dict(dataset='report:'+view,filters=self.filters(drill='calls')))
            self.assertEqual(other_export['count'],0)
            status,value=self.agent.request('GET','/api/platform/reports/'+view)
            self.assertEqual(status,403,value)
            status,value=self.agent.request('POST','/api/platform/export',dict(dataset='report:'+view,filters={}))
            self.assertEqual(status,403,value)
        self.assertIn(other.request('GET','/api/platform/call-records/AN-now')[0],(403,404))
        bootstrap=self.operator.ok('GET','/api/platform/bootstrap')
        def keys(nodes):return {r['key'] for r in nodes}|set().union(*(keys(r.get('children',[])) for r in nodes)) if nodes else set()
        self.assertEqual(len([k for k in keys(bootstrap['navigation']) if k.startswith('cloud-') and k.endswith('-report')]),7)


if __name__=='__main__':unittest.main()
