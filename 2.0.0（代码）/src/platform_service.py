"""2.2.0 complete local platform composed with the proven 1.1.1 call/field engine."""
from __future__ import annotations
from datetime import datetime
from copy import deepcopy
import io
import math
import re
import struct
import wave
from urllib.parse import unquote

try:
    from .service import Service, INTEGRATIONS
    from .platform_database import PlatformDatabase
    from .platform_resources import ResourceMixin
    from .platform_workflows import WorkflowMixin
    from .platform_analytics import AnalyticsMixin
    from .platform_fields import FieldMixin
    from .platform_task_settings import TaskSettingsMixin
    from .platform_dcc import DccMixin
    from .platform_task_execution import TaskExecutionMixin
    from .platform_business_reports import BusinessReportMixin
    from .platform_nurture import NurtureMixin
    from .platform_common import TZ, dump, load, now, fail, text, json_get, json_put
except ImportError:
    from service import Service, INTEGRATIONS
    from platform_database import PlatformDatabase
    from platform_resources import ResourceMixin
    from platform_workflows import WorkflowMixin
    from platform_analytics import AnalyticsMixin
    from platform_fields import FieldMixin
    from platform_task_settings import TaskSettingsMixin
    from platform_dcc import DccMixin
    from platform_task_execution import TaskExecutionMixin
    from platform_business_reports import BusinessReportMixin
    from platform_nurture import NurtureMixin
    from platform_common import TZ, dump, load, now, fail, text, json_get, json_put

VERSION='2.2.0'
SCHEMA_VERSION=2
DATA_VERSION='synthetic-platform-2'


class PlatformService(NurtureMixin,ResourceMixin,DccMixin,TaskExecutionMixin,TaskSettingsMixin,WorkflowMixin,BusinessReportMixin,AnalyticsMixin,FieldMixin,Service):
    def __init__(self,db_path=None):
        self.database=PlatformDatabase(db_path)
        self.db_path=self.database.path
        with self.database.transaction() as db:
            self._p_seed_business(db)
            self._p_seed_projections(db)

    def _session(self,db,token,required=True):
        return self.enrich_session(db,super()._session(db,token,required),required)

    def _dispatch(self,db,method,path,body,params,token):
        if path=='/api/health' and method=='GET':
            return 200,dict(version=VERSION,schema_version=SCHEMA_VERSION,data_version=DATA_VERSION,mode='local',integrations=INTEGRATIONS,acceptance='pending',ai_simulation=bool(getattr(self,'ai_integration_demo',False))),None
        if path=='/api/platform/prototype-storage' and method in ('GET','POST'):
            if getattr(self,'ai_integration_demo',False):
                fail('AI 主链验证模式不启用原型存储桥','NOT_FOUND',404)
            status,payload=self.prototype_storage_dispatch(db,method,body)
            return status,payload,None
        if path.startswith('/api/platform/'):
            s=self._business(db,token)
            p=[unquote(segment) for segment in path[len('/api/platform/'):].strip('/').split('/')]
            if any('/' in segment or '\x00' in segment for segment in p):fail('路径段包含不合法分隔符','INVALID_PATH',422)
            expected=params.get('expected_tenant_id')
            if expected is not None and p[0] in ('bootstrap','tasks') and expected!=s['tenant_id']:
                fail('租户上下文已变化，请重新打开页面','TENANT_CONTEXT_CHANGED',409)
            if p==['bootstrap'] and method=='GET':
                value=self.platform_bootstrap(db,s)
                value.update(version=VERSION,schema_version=SCHEMA_VERSION,data_version=DATA_VERSION,session=self.session_json(db,s),task_form=self.task_form(s))
                return 200,value,None
            result=self.resource_dispatch(db,method,path,body,params,s)
            if result is None:result=self.dcc_dispatch(db,method,p,body,params,s)
            if result is None:result=self.task_execution_dispatch(db,method,p,body,params,s)
            if result is None:result=self._workflow_dispatch(db,method,p,body,params,s)
            if result is None:result=self._analytics_dispatch(db,method,p,body,params,s)
            if result is None:result=self.nurture_dispatch(db,method,p,body,params,s)
            if result is None:fail('接口不存在','NOT_FOUND',404)
            return result[0],result[1],None
        result=super()._dispatch(db,method,path,body,params,token)
        parts=path.strip('/').split('/')
        if method in ('POST','PUT','DELETE') and len(parts)>1:
            kind=parts[1]
            if kind=='calls' and result[0]<300:
                cid=parts[2] if len(parts)>2 else result[1]['id']
                row=db.execute('SELECT data FROM calls WHERE id=?',(cid,)).fetchone()
                if row:
                    call=load(row['data']);fact=self._p_sync_core_fact(db,call)
                    s=self._business(db,token)
                    self.dcc_call_updated(db,s,fact)
                    self._p_refresh_task_after_call(db,call)
                    state=json_get(db,'platform_agent_state',call.get('agent_id'),call['tenant_id']) if call.get('agent_id') else None
                    if state:
                        changed=False
                        if call.get('ended_at') and state.get('last_call_ended_at')!=call['ended_at']:
                            state.update(last_call_ended_at=call['ended_at'],muted=False);changed=True
                        if call['phase']=='saved' and state.get('last_saved_call_id')!=call['id']:
                            state.update(last_saved_call_id=call['id'],ready_since=now(),muted=False);changed=True
                        if changed:
                            state.update(revision=state['revision']+1,updated_at=now());json_put(db,'platform_agent_state',state)
                    if len(parts)==2 or parts[-1] in ('transition','save'):
                        self.audit(db,s,body.get('action') if parts[-1]=='transition' else 'save' if parts[-1]=='save' else 'start','calls',cid,after=dict(phase=call['phase'],call_type=call['call_type'],external_sent=False))
            elif kind in ('categories','fields','dictionaries'):
                s=self._business(db,token)
                self.audit(db,s,{'POST':'create','PUT':'update','DELETE':'delete'}[method],kind,parts[2] if len(parts)>2 else result[1].get('id'),after=result[1])
            elif kind in ('context','logout'):
                # The context operation has already completed; do not require a
                # cloud context here, or a valid switch to AI would be rolled back.
                s=self._session(db,token,False)
                if s and s.get('tenant_id'):self.audit(db,s,kind,'session',s['user_id'])
        return result

    def _start_call(self,db,session,body):
        agents=[a for a in self._p_seats(db,session) if a.get('user_id')==session['user_id'] and a.get('enabled')]
        if not agents:fail('当前账号未关联启用坐席，请先维护坐席配置','SEAT_REQUIRED',409)
        agent=agents[0]
        if not agent.get('can_accept'):fail('请先上线电话并设为空闲，完成现有通话后再拨号','SEAT_NOT_READY',409)
        extension=self.get_resource(db,'extensions',agent.get('extension_id'),session,True)
        if extension.get('call_permission','both') not in ('outbound','both') or extension.get('call_scope')=='internal' or extension.get('direct_outbound') is False:fail('当前分机未获直接对外外呼权限','RESOURCE_UNAVAILABLE',409)
        row=self._customer(db,session,body.get('customer_id'))
        customer=load(row['data'])
        if customer.get('dcc_managed') or customer.get('dcc_record_id'):fail('本版DCC行不能经旧人工拨号再次联系，请使用原任务的合法处理记录','DCC_MANAGED_CUSTOMER',409)
        if customer.get('task_id'):
            task=json_get(db,'platform_tasks',customer['task_id'],session['tenant_id'])
            if task and task['status'] not in ('completed','terminated'):fail('名单已分配任务，不能同时人工抢拨','CUSTOMER_ASSIGNED',409)
        pools=[p for p in self.list_resource(db,'number-pools',session) if p.get('is_default') and p.get('enabled')]
        if len(pools)!=1:fail('请先配置唯一启用的默认号码池，人工外呼不会绕过停用资源','RESOURCE_UNAVAILABLE',409)
        refs=self._p_validate_task(db,session,dict(type='manual',category_id=customer['category_id'],number_pool_id=pools[0]['id']))
        number=refs['numbers'][0];refs.update(agent=deepcopy(agent),extension=deepcopy(extension))
        public=super()._start_call(db,session,body)
        call=load(db.execute('SELECT data FROM calls WHERE id=?',(public['id'],)).fetchone()['data'])
        call.update(agent_id=agent['id'],extension_id=extension['id'],number_id=number['id'],number_pool_id=pools[0]['id'],caller_number=number['phone'],caller_navigation_group=refs['caller_navigation_group'],resource_snapshot=deepcopy(refs),batch_id=customer.get('batch_id'),task_id=None,skill_ids=agent.get('skill_ids',[]),awaiting_accept=False)
        seat_state=json_get(db,'platform_agent_state',agent['id'],session['tenant_id'])
        if seat_state:
            seat_state.update(last_assigned_at=call['started_at'],revision=seat_state.get('revision',1)+1);json_put(db,'platform_agent_state',seat_state)
        self._write_call(db,call)
        return self._public_call(db,call)

    def _transition(self,call,body):
        super()._transition(call,body)
        call['awaiting_accept']=False
        if call['phase']=='connected':
            if not call.get('answered_at'):call['answered_at']=now()
            call.update(customer_answered=True,agent_answered=True,sip_cause=200)
        if body.get('action')=='hangup':
            party=body.get('hangup_party','agent')
            if party not in ('agent','customer','other','unknown'):fail('挂断方枚举不合法')
            customer_answered=call.get('customer_answered')
            if type(customer_answered) is not bool:customer_answered=bool(call.get('answered'))
            if call.get('call_type')=='predictive':call['answered']=customer_answered
            bridge=max(0,(self._date(call['ended_at'])-self._date(call['answered_at'])).total_seconds()) if call.get('answered_at') else 0
            call.update(customer_answered=customer_answered,agent_answered=bool(call.get('connected')),hangup_party=party,customer_bridge_duration=round(bridge,6),duration_is_trusted=True,sip_cause=200 if customer_answered else 711)

    def _p_refresh_task_after_call(self,db,call):
        tid=call.get('task_id')
        if not tid:return
        task=json_get(db,'platform_tasks',tid,call['tenant_id'])
        if not task or task['status'] not in ('running','paused'):return
        summary=self._execution_summary(db,task)
        if summary['effective'] and not summary['pending']:
            status='completed' if task.get('auto_complete',task['type']=='ivr') else 'paused'
            reason='list_finished' if status=='paused' else None
            if task['status']==status and task.get('pause_reason')==reason:return
            task.update(status=status,pause_reason=reason,updated_at=now(),revision=task['revision']+1)
            json_put(db,'platform_tasks',task)

    def _customers(self,db,session,params):
        # Preserve the previous exact count/date/zero/filter-before-page rules,
        # while preventing manual抢拨 of an active task's assigned customer.
        def number(key,default=None,maximum=9007199254740991):
            value=params.get(key,'')
            if value in ('',None):return default
            if isinstance(value,bool) or not re.fullmatch(r'\d+',str(value)):fail('查询范围须为非负整数',details=dict(field=key))
            result=int(value)
            if result>maximum:fail('查询数值超出范围',details=dict(field=key))
            return result
        low,high=number('min_count'),number('max_count')
        start,end=self._date(params.get('from')),self._date(params.get('to'),True)
        if low is not None and high is not None and low>high:fail('跟进次数最小值不能大于最大值')
        if start and end and start>end:fail('跟进时间起点不能晚于终点')
        page,size=number('page',1),number('page_size',10,100)
        if page<1 or size<1:fail('分页参数须为正整数')
        status=params.get('status','pending')
        if status not in ('pending','all'):fail('名单状态不合法')
        name=text(params.get('name',''),'客户名称',100,False).casefold()
        items=[]
        for row in db.execute('SELECT * FROM customers WHERE tenant_id=? ORDER BY rowid',(session['tenant_id'],)):
            if (status=='pending' or session['role']=='AGENT') and row['owner_id']!=session['user_id']:continue
            obj=self._customer_json(db,row)
            if status=='pending':
                if obj.get('dcc_managed') or obj.get('dcc_record_id'):continue
                if obj['status']!='pending':continue
                if obj.get('task_id'):
                    task=json_get(db,'platform_tasks',obj['task_id'],session['tenant_id'])
                    if task and task['status'] not in ('completed','terminated'):continue
            if name and name not in obj['name'].casefold():continue
            if (low is not None and obj['followup_count']<low) or (high is not None and obj['followup_count']>high):continue
            last=self._date(obj['last_followup_at'])
            if (start and (not last or last<start)) or (end and (not last or last>end)):continue
            items.append(obj)
        return dict(items=items[(page-1)*size:page*size],total=len(items),page=page,page_size=size)

    def recording_bytes(self,object_id,token):
        with self.database.transaction() as db:
            s=self._business(db,token)
            fact=self._p_fact_detail(db,s,object_id)
            if s['role']=='OPERATOR' and fact.get('user_id')!=s['user_id']:
                fail('通次不存在或无权查看','NOT_FOUND',404)
            if fact.get('media',{}).get('synthetic') is not True:fail('此通次没有已取得的录音','RECORDING_UNAVAILABLE',404)
        # A short locally generated tone. Never represented as customer audio.
        buffer=io.BytesIO()
        with wave.open(buffer,'wb') as output:
            output.setnchannels(1);output.setsampwidth(2);output.setframerate(8000)
            output.writeframes(b''.join(struct.pack('<h',int(3000*math.sin(2*math.pi*440*i/8000))) for i in range(4800)))
        return buffer.getvalue()
