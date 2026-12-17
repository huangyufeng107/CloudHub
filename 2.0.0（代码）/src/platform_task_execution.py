"""Explicit, wall-clock-only local task scheduling, expiry and IVR deduplication.

No timer, dialing, external request, physical customer deletion, or call mutation.
The caller owns one BEGIN IMMEDIATE transaction. prepare mutates AND persists the
provided task; callers must return its stopped result rather than raise/roll back.
"""
from __future__ import annotations
from copy import deepcopy
from datetime import datetime
import re
try:
    from .platform_common import (TZ,APIError,dump,load,now,fail,text,boolean,digest,
        json_get,json_put,require_operator,require_revision,paginate)
except ImportError:
    from platform_common import (TZ,APIError,dump,load,now,fail,text,boolean,digest,
        json_get,json_put,require_operator,require_revision,paginate)

TERMINAL={'completed','terminated'}
RETRY_TODAY={'none','all','retries','first'}
DUPLICATES={'keep','task','import','batch'}
DATE_TIME=re.compile(r'^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(?::[0-9]{2}(?:\.[0-9]{1,6})?)?(?:Z|[+-][0-9]{2}:[0-9]{2})?$')


def execution_datetime(value,label='执行时间'):
    """Unqualified task-form times mean Beijing; reject date-only/normalized dates."""
    if value in ('',None):return None
    if not isinstance(value,str) or not DATE_TIME.fullmatch(value):
        fail(label+'须为完整ISO日期时间；未带时区时按北京时间解释','INVALID_TASK_TIME',422)
    try:
        parsed=datetime.fromisoformat(value.replace('Z','+00:00'))
        if parsed.tzinfo is None:parsed=parsed.replace(tzinfo=TZ)
        return parsed.astimezone(TZ)
    except (ValueError,OverflowError):
        fail(label+'日期/时区不合法','INVALID_TASK_TIME',422)


class TaskExecutionMixin:
    def _execution_authorize(self,db,s,task=None):
        current=self._resource_context(db,s);require_operator(current)
        if task is not None:
            if task.get('tenant_id')!=current['tenant_id']:
                fail('任务不存在或不属于当前租户','NOT_FOUND',404)
            if current['role']=='OPERATOR' and task.get('status')=='draft' and task.get('created_by')!=current['user_id']:
                fail('运营不能修改其他账号未发布的个人草稿','FORBIDDEN',403)
        return current

    def _execution_key(self,task,kind,parts):
        return 'task-execution:'+task['tenant_id']+':'+kind+':'+digest([task['id'],parts])

    def _execution_rows(self,db,task,entity=None):
        query="SELECT data FROM platform_operations WHERE tenant_id=? AND json_extract(data,'$.execution_task_id')=?"
        args=[task['tenant_id'],task['id']]
        if entity:
            query+=" AND json_extract(data,'$.execution_entity')=?";args.append(entity)
        return [load(r['data']) for r in db.execute(query+' ORDER BY rowid',args)]

    def _execution_confirmation(self,task,key):
        grant=task.get('execution_cleanup_confirmation',{})
        if not isinstance(grant,dict):return False
        if key=='force_end':
            return grant.get('force_end') is True and grant.get('stop_at')==task.get('stop_at')
        return grant.get(key)==task.get(key) and grant.get('confirmed_by') and grant.get('confirmed_at')

    def task_validate_configuration(self,db,s,value,old,body):
        s=self._execution_authorize(db,s,old or value)
        if old and old.get('status') in TERMINAL:
            fail('已结束任务不能通过配置更新重新启动','TASK_LOCKED',409)
        if old and any(value.get(k)!=old.get(k) for k in ('import_source','assignment_mode')):
            fail('导入来源和接听分配模式创建后不可修改','LOCKED_SOURCE',409)
        if 'confirm_cleanup' in body:boolean(body['confirm_cleanup'],'清理配置确认')
        start=execution_datetime(value.get('schedule_at'),'计划开始时间')
        stop=execution_datetime(value.get('stop_at'),'计划结束时间')
        if start and stop and stop<=start:fail('计划结束时间必须晚于开始时间','INVALID_TASK_TIME',422)
        if value.get('force_end') is not None:boolean(value['force_end'],'强制结束')
        if value.get('force_end') and not stop:fail('强制结束必须设置结束时间','INVALID_TASK_TIME',422)
        policy=value.get('duplicate_policy','keep');expiry=value.get('retry_today','none')
        if policy not in DUPLICATES or expiry not in RETRY_TODAY:fail('清理/去重策略不合法')
        if value.get('type')!='ivr' and policy!='keep':
            fail('仅IVR支持导入去重；DCC预测每条记录必须独立保留','DCC_DEDUP_FORBIDDEN',422)
        previous=old or {}
        reasons=[]
        if expiry!='none' and (expiry!=previous.get('retry_today','none') or not self._execution_confirmation(value,'retry_today')):
            reasons.append('当天结束将解除所选待呼/待重呼号码的任务关联，原始资料及历史通次保留')
        if policy!='keep' and (policy!=previous.get('duplicate_policy','keep') or not self._execution_confirmation(value,'duplicate_policy')):
            reasons.append('去重将跳过尚未执行的重复行，跳过不代表业务完成且不会删除原始名单')
        old_stop=execution_datetime(previous.get('stop_at'),'原结束时间')
        force_changed=value.get('force_end') and (not previous.get('force_end') or not old_stop or stop<old_stop or not self._execution_confirmation(value,'force_end'))
        if force_changed:reasons.append('强制结束到点后不可再次启动；已有在途电话及话后处理继续保留')
        if reasons and body.get('confirm_cleanup') is not True:
            fail('危险执行配置需要明确confirm_cleanup:true，不会自动确认','CLEANUP_CONFIRM_REQUIRED',409,dict(reasons=reasons,fields=['confirm_cleanup']))
        if old and old.get('pause_reason') in ('scheduled_stop','force_end_confirmation_required') and value.get('stop_at')!=old.get('stop_at') and (stop is None or stop>datetime.now(TZ)):
            value['stop_new_dialing']=False
            value.setdefault('execution_stop_history',[]).append(dict(stop_at=old.get('stop_at'),observed_at=old.get('execution_stop_observed_at'),reason=old.get('pause_reason')))
            value.pop('execution_stop_observed_at',None)
        if body.get('confirm_cleanup') is True:
            stamp=datetime.now(TZ).isoformat()
            grant=dict(retry_today=expiry,duplicate_policy=policy,force_end=bool(value.get('force_end')),stop_at=value.get('stop_at'),confirmed_at=stamp,confirmed_by=s['user_id'])
            value['execution_cleanup_confirmation']=grant
            key=self._execution_key(value,'confirmation',[previous.get('revision',0),grant])
            json_put(db,'platform_operations',dict(id=key,tenant_id=s['tenant_id'],execution_task_id=value['id'],execution_entity='confirmation',grant=deepcopy(grant),simulation=True,created_at=stamp))
            self.audit(db,s,'confirm-execution-cleanup','tasks',value['id'],after=dict(reasons=reasons,configuration=grant,external_sent=False))

    def _execution_customers(self,db,task):
        return [load(r['data']) for r in db.execute('SELECT data FROM customers WHERE tenant_id=? ORDER BY rowid',(task['tenant_id'],)) if load(r['data']).get('task_id')==task['id']]

    def _execution_facts(self,db,task):
        result={}
        for row in db.execute("SELECT data FROM platform_call_facts WHERE tenant_id=? AND json_extract(data,'$.task_id')=? ORDER BY rowid",(task['tenant_id'],task['id'])):
            fact=load(row['data']);result.setdefault(fact.get('customer_id'),[]).append(fact)
        return result

    def _execution_active(self,db,task,cid,facts):
        if db.execute("SELECT 1 FROM calls WHERE tenant_id=? AND customer_id=? AND phase!='saved'",(task['tenant_id'],cid)).fetchone():return True
        return any(not f.get('ended_at') and f.get('phase')!='saved' or f.get('call_id') and f.get('phase') not in ('saved',None) for f in facts)

    def _execution_epoch(self,task,customer,facts):
        if not task.get('dcc_managed'):return facts
        epoch=customer.get('dcc_execution_id')
        return [f for f in facts if epoch and f.get('dcc_execution_id')==epoch]

    def _execution_done(self,db,task,customer,facts):
        if customer['id'] in task.get('skipped_customer_ids',[]) or customer['id'] in task.get('removed_customer_ids',[]):return False
        if self._execution_active(db,task,customer['id'],facts):return False
        epoch=self._execution_epoch(task,customer,facts)
        if not epoch or any(f.get('review_reasons') or f.get('answered') is None or f.get('result') in ('unknown','pending','pending_review') for f in epoch):return False
        protection,_,_=self._execution_dcc_protection(db,task,customer)
        if protection:return False
        return bool(self._p_supplier_terminal(task,epoch))

    def task_customer_finished(self,db,task,cid):
        row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(cid,task['tenant_id'])).fetchone()
        if not row:return False
        customer=load(row['data'])
        if customer.get('task_id')!=task['id']:return False
        return self._execution_done(db,task,customer,self._execution_facts(db,task).get(cid,[]))

    def _execution_dcc_protection(self,db,task,customer):
        if not task.get('dcc_managed') and not customer.get('dcc_managed'):return '',None,None
        record=json_get(db,'platform_operations',customer.get('dcc_record_id'),task['tenant_id']) if customer.get('dcc_record_id') else None
        if not record or record.get('dcc_entity')!='record' or record.get('task_id')!=task['id'] or record.get('customer_id')!=customer['id']:
            return 'DCC客户登记/原始关联待核',None,None
        execution=customer.get('dcc_execution_id')
        entry=json_get(db,'platform_operations',execution,task['tenant_id']) if execution else None
        if record.get('review_reasons') or record.get('import_state') in ('pending','unknown') or record.get('deletion_state') in ('pending','pending_review'):
            return 'DCC原提交、删除或结果待核，不能清理任务关联',record,entry
        for id in record.get('attempt_ids',[])+record.get('submission_ids',[]):
            item=json_get(db,'platform_operations',id,task['tenant_id'])
            if not item or item.get('state') in ('pending','unknown','dispatching','pending_review'):
                return 'DCC存在结果待核的原提交/补提交，不能移除',record,entry
        if any(r.get('review_reasons') or r.get('outcome_state')=='unknown' or r.get('short_hangup_state')=='pending_review' and r.get('kind')!='no_cdr_failure' for r in record.get('results',[])):
            return 'DCC通次业务结果/秒挂判定待核，不能移除',record,entry
        if entry and (entry.get('record_id')!=record['id'] or entry.get('state')!='accepted'):
            return 'DCC当前执行期未准确受理，不能清理',record,entry
        return '',record,entry

    def _execution_decision(self,db,s,task,customer,action,reason,at,**extra):
        key=self._execution_key(task,action,[customer['id'],customer.get('task_import_id'),customer.get('task_assigned_at')])
        prior=json_get(db,'platform_operations',key,task['tenant_id'])
        if prior:return False
        before={k:deepcopy(customer.get(k)) for k in ('task_id','assignment_mode','agent_id','status','batch_id','task_import_id','task_assigned_at')}
        decision=dict(id=key,tenant_id=task['tenant_id'],execution_task_id=task['id'],execution_entity='decision',customer_id=customer['id'],action=action,reason=reason,created_at=at.isoformat(),original_assignment=before,simulation=True,external_sent=False,**extra)
        json_put(db,'platform_operations',decision)
        if action=='removed':
            customer.update(task_id=None,assignment_mode=None,agent_id=None,status='unassigned',task_execution_removal=dict(task_id=task['id'],reason=reason,at=at.isoformat()))
            field='removed_customer_ids'
        else:
            customer['task_execution_skip']=dict(task_id=task['id'],reason=reason,at=at.isoformat(),**extra);field='skipped_customer_ids'
        customer['updated_at']=at.isoformat();db.execute('UPDATE customers SET data=? WHERE id=? AND tenant_id=?',(dump(customer),customer['id'],task['tenant_id']))
        ids=task.setdefault(field,[])
        if customer['id'] not in ids:ids.append(customer['id'])
        self.audit(db,s,'task-'+action,'customers',customer['id'],before=before,after=dict(task_id=task['id'],reason=reason,**extra))
        return True

    def _execution_deduplicate(self,db,s,task,customers,facts,at):
        policy=task.get('duplicate_policy','keep');blocked=[];batches=set()
        if task['type']!='ivr' or policy=='keep':return blocked,batches
        if not self._execution_confirmation(task,'duplicate_policy'):
            return [dict(customer_id=c['id'],reason='去重配置缺少明确confirm_cleanup确认') for c in customers],batches
        scopes={};existing=set(task.get('skipped_customer_ids',[]))|set(task.get('removed_customer_ids',[]))
        ordered=sorted(enumerate(customers),key=lambda pair:(not bool(facts.get(pair[1]['id'])),pair[0]))
        for _,customer in ordered:
            cid=customer['id']
            if cid in existing:continue
            if customer.get('dcc_managed') or customer.get('dcc_record_id'):
                blocked.append(dict(customer_id=cid,reason='DCC客户不适用IVR去重或旧名单再次分配，须核对原归属'));continue
            phone=customer.get('phone')
            if not isinstance(phone,str) or not phone:
                blocked.append(dict(customer_id=cid,reason='原始号码缺失，不能推断重复关联'));continue
            scope=task['id'] if policy=='task' else customer.get('task_import_id') if policy=='import' else customer.get('batch_id')
            if not isinstance(scope,str) or not scope:
                blocked.append(dict(customer_id=cid,reason='缺少task_import_id本次分配范围' if policy=='import' else '缺少原始batch_id范围'));continue
            key=(scope,phone);winner=scopes.setdefault(key,cid)
            if winner==cid or facts.get(cid):continue
            if self._execution_active(db,task,cid,facts.get(cid,[])):
                blocked.append(dict(customer_id=cid,reason='重复客户仍有在途/话后电话，不改写执行安排'));continue
            if self._execution_decision(db,s,task,customer,'skipped','ivr_duplicate_'+policy,at,duplicate_of=winner,duplicate_policy=policy,scope_id=scope):
                existing.add(cid)
        return blocked,batches

    def _execution_expire(self,db,s,task,customers,facts,at):
        mode=task.get('retry_today','none');blocked=[];batches=set()
        if mode=='none':return blocked,batches
        if not self._execution_confirmation(task,'retry_today'):
            return [dict(customer_id=c['id'],reason='当天清理缺少明确confirm_cleanup确认') for c in customers],batches
        excluded=set(task.get('skipped_customer_ids',[]))|set(task.get('removed_customer_ids',[]))
        for customer in customers:
            cid=customer['id'];all_facts=facts.get(cid,[])
            if cid in excluded or customer.get('status') in ('completed','closed') or self._execution_done(db,task,customer,all_facts):continue
            if self._execution_active(db,task,cid,all_facts):
                blocked.append(dict(customer_id=cid,reason='在途或话后电话未保存，不移除'));continue
            reason,record,entry=self._execution_dcc_protection(db,task,customer)
            if reason:
                blocked.append(dict(customer_id=cid,reason=reason));continue
            epoch=self._execution_epoch(task,customer,all_facts)
            retry=bool(epoch) or bool(entry and entry.get('dcc_entity')=='attempt')
            if mode=='retries' and not retry or mode=='first' and retry:continue
            if any(f.get('answered') is None or f.get('result') in ('unknown','pending','pending_review') or f.get('review_reasons') for f in epoch):
                blocked.append(dict(customer_id=cid,reason='通次接听/处理结果待核，不按失败移除'));continue
            anchor=(epoch[0].get('started_at') if epoch else entry.get('created_at') if retry and entry else customer.get('task_assigned_at') or (record or {}).get('created_at') or customer.get('created_at'))
            try:day=execution_datetime(anchor,'当天有效来源时间')
            except APIError:day=None
            if day is None:
                blocked.append(dict(customer_id=cid,reason='缺少可信导入/当前执行期起始日期，不能推断过期'));continue
            if day.date()>=at.date():continue
            if self._execution_decision(db,s,task,customer,'removed','retry_today_'+('retries' if retry else 'first'),at,anchor_at=day.isoformat(),expired_date=day.date().isoformat()):
                if customer.get('batch_id'):batches.add(customer['batch_id'])
        return blocked,batches

    def _execution_time_window(self,db,s,task,at):
        try:
            if task.get('time_condition_id'):
                condition=self.get_resource(db,'time-conditions',task['time_condition_id'],s,True)
                if not self._p_time_matches(condition,at):return 'outside_time_condition'
            allowed=[self.get_resource(db,'time-conditions',id,s,True) for id in task.get('allowed_time_ids',[])]
            forbidden=[self.get_resource(db,'time-conditions',id,s,True) for id in task.get('forbidden_time_ids',[])]
            if any(self._p_time_matches(c,at) for c in forbidden):return 'forbidden_time_window'
            if task.get('time_mode')=='limited' and not any(self._p_time_matches(c,at) for c in allowed):return 'outside_allowed_time_window'
        except APIError:return 'time_resource_unavailable'
        return ''

    def _execution_summary(self,db,task):
        customers=self._execution_customers(db,task);facts=self._execution_facts(db,task)
        skipped=set(task.get('skipped_customer_ids',[]));removed=set(task.get('removed_customer_ids',[]))
        effective=[c for c in customers if c['id'] not in skipped|removed]
        completed=sum(self._execution_done(db,task,c,facts.get(c['id'],[])) for c in effective)
        return dict(associated=len(customers),effective=len(effective),skipped=len(skipped),removed=len(removed),completed=completed,pending=max(0,len(effective)-completed),actual_calls=len({f['id'] for rows in facts.values() for f in rows}))

    def task_prepare_execution(self,db,s,task):
        s=self._execution_authorize(db,s,task)
        canonical=json_get(db,'platform_tasks',task['id'],s['tenant_id'])
        if not canonical:fail('任务不存在或不属于当前租户','NOT_FOUND',404)
        self._execution_authorize(db,s,canonical)
        if canonical.get('status') in TERMINAL:
            task.clear();task.update(canonical)
        at=datetime.now(TZ);before=deepcopy(task)
        if task.get('status') in TERMINAL:
            return dict(changed=False,stopped=True,reason='task_ended',excluded_customer_ids=sorted(set(task.get('skipped_customer_ids',[])+task.get('removed_customer_ids',[]))),summary=self._execution_summary(db,task),server_now=at.isoformat())
        customers=self._execution_customers(db,task);facts=self._execution_facts(db,task)
        blocked,batches=self._execution_deduplicate(db,s,task,customers,facts,at)
        expiry_blocked,expiry_batches=self._execution_expire(db,s,task,customers,facts,at);blocked+=expiry_blocked;batches|=expiry_batches
        for bid in batches:
            batch=json_get(db,'platform_batches',bid,s['tenant_id'])
            if batch:
                batch.update(revision=batch.get('revision',1)+1,updated_at=at.isoformat());json_put(db,'platform_batches',batch)
        start=execution_datetime(task.get('schedule_at'),'计划开始时间');stop=execution_datetime(task.get('stop_at'),'计划结束时间')
        reason='';stopped=task.get('status')!='running'
        held=any(task.get(k) for k in ('control_pending','resource_pause','stop_new_dialing','stopNewDialing','alictiTaskControlPending'))
        if stop and at>=stop:
            force=task.get('force_end') and self._execution_confirmation(task,'force_end')
            reason='scheduled_force_end' if force else 'force_end_confirmation_required' if task.get('force_end') else 'scheduled_stop'
            task.update(status='terminated' if force else 'paused',stop_new_dialing=True,pause_reason=None if force else reason)
            task.setdefault('execution_stop_observed_at',at.isoformat())
            if force:task.setdefault('terminated_at',at.isoformat())
            stopped=True
        elif start and at<start:
            reason='schedule_not_due';stopped=True
            if task['status']=='running':task.update(status='paused',pause_reason=reason)
        else:
            window=self._execution_time_window(db,s,task,at)
            if window:
                reason=window;stopped=True
                if task['status']=='running':task.update(status='paused',pause_reason=reason)
            elif held:
                reason='task_held_or_pending';stopped=True
            elif any('缺少明确confirm_cleanup' in b['reason'] or '缺少task_import_id' in b['reason'] or '缺少原始batch_id' in b['reason'] or '原始号码缺失' in b['reason'] or b['reason'].startswith('DCC客户不适用') for b in blocked):
                reason='execution_configuration_pending';stopped=True
                if task['status']=='running':task.update(status='paused',pause_reason=reason)
            elif task['status']=='ready' and start and start<=at and not task.get('started_at'):
                excluded=set(task.get('skipped_customer_ids',[])+task.get('removed_customer_ids',[]))
                eligible=[c for c in customers if c.get('task_id')==task['id'] and c['id'] not in excluded and not self._execution_done(db,task,c,facts.get(c['id'],[]))]
                if task.get('dcc_managed'):eligible=[c for c in eligible if self.dcc_can_dial(db,s,task,c,supplier_retry=bool(self._execution_epoch(task,c,facts.get(c['id'],[]))))]
                if not eligible:reason='no_confirmed_customers';stopped=True
                else:
                    try:
                        refs=self._p_validate_task(db,s,task)
                        if task['type']=='predictive':
                            ids=self._p_task_agent_ids(db,s,task)
                            seats=[a for a in self._p_seats(db,s) if a['id'] in ids and a.get('enabled') and a.get('account_available') and a.get('accept_new_tasks',True) and a.get('online') and a['status'] not in ('offline','busy')]
                            if len(seats)<task.get('min_available_agents',1):
                                reason='insufficient_agents';task.update(status='paused',pause_reason=reason)
                            else:reason='scheduled_started';task.update(status='running',pause_reason=None,started_at=at.isoformat(),resource_snapshot=deepcopy(refs))
                        else:reason='scheduled_started';task.update(status='running',pause_reason=None,started_at=at.isoformat(),resource_snapshot=deepcopy(refs))
                        stopped=task['status']!='running'
                    except APIError as error:reason='schedule_start_blocked:'+error.code;stopped=True
            else:reason='running' if task['status']=='running' else 'explicit_start_or_resume_required'
        summary=self._execution_summary(db,task)
        task['execution_summary']=summary
        excluded=set(task.get('skipped_customer_ids',[])+task.get('removed_customer_ids',[]))
        excluded.update(b['customer_id'] for b in blocked)
        if task['status']=='running' and not stopped:
            if not summary['effective']:
                task.update(status='paused',pause_reason='no_effective_customers');reason='no_effective_customers';stopped=True
            else:
                eligible=[]
                for customer in self._execution_customers(db,task):
                    cid=customer['id'];rows=facts.get(cid,[])
                    if cid in excluded or self._execution_done(db,task,customer,rows) or self._execution_active(db,task,cid,rows):continue
                    epoch=self._execution_epoch(task,customer,rows)
                    if not self._p_retry_ready(task,epoch):continue
                    if task.get('dcc_managed') and not self.dcc_can_dial(db,s,task,customer,supplier_retry=bool(epoch)):continue
                    eligible.append(cid)
                if not eligible:
                    reason='list_finished' if not summary['pending'] else 'waiting_for_eligible_customer';stopped=True
        changed=task!=before
        if changed:
            task.update(revision=task.get('revision',1)+1,updated_at=at.isoformat());json_put(db,'platform_tasks',task)
            self.audit(db,s,'evaluate-task-execution','tasks',task['id'],before=dict(status=before['status'],revision=before['revision']),after=dict(status=task['status'],reason=reason,summary=summary,external_sent=False))
        return dict(changed=changed,stopped=stopped,reason=reason,excluded_customer_ids=sorted(excluded),blocked_customers=blocked,summary=summary,server_now=at.isoformat(),simulation=True,external_sent=False)

    def task_execution_dispatch(self,db,method,p,body,params,s):
        if len(p)!=3 or p[0]!='tasks' or p[2] not in ('evaluate-schedule','execution-summary'):return None
        s=self._execution_authorize(db,s)
        task=json_get(db,'platform_tasks',p[1],s['tenant_id'])
        if not task:fail('任务不存在或不属于当前租户','NOT_FOUND',404)
        self._execution_authorize(db,s,task)
        if p[2]=='execution-summary' and method=='GET':
            return 200,dict(task_id=task['id'],task_revision=task['revision'],status=task['status'],summary=self._execution_summary(db,task),skipped_customer_ids=list(task.get('skipped_customer_ids',[])),removed_customer_ids=list(task.get('removed_customer_ids',[])),**paginate(self._execution_rows(db,task,'decision'),params),simulation=True,external_sent=False)
        if p[2]!='evaluate-schedule' or method!='POST':fail('执行核对接口不存在','NOT_FOUND',404)
        if task.get('import_source')=='rules':fail('分配规则任务不执行旧名单计划','LOCKED_SOURCE',409)
        if set(body)-{'revision','request_id','confirmed'}:fail('执行核对只接受revision/request_id/confirmed，不接受任意未来时钟','UNKNOWN_FIELD',422)
        request=text(body.get('request_id'),'请求标识',100)
        key=self._execution_key(task,'request',request);signature=digest({k:v for k,v in body.items() if k!='revision'})
        prior=json_get(db,'platform_operations',key,s['tenant_id'])
        if prior:
            if prior['signature']!=signature or prior['user_id']!=s['user_id']:fail('同一请求不能更换内容或操作者','IDEMPOTENCY_CONFLICT',409)
            return 200,dict(deepcopy(prior['response']),replayed=True)
        require_revision(task,body)
        if body.get('confirmed') is not True:fail('执行核对必须confirmed:true','EXECUTION_CONFIRM_REQUIRED',409)
        result=self.task_prepare_execution(db,s,task)
        response=dict(result,task=deepcopy(task),task_revision=task['revision'])
        json_put(db,'platform_operations',dict(id=key,tenant_id=s['tenant_id'],execution_task_id=task['id'],execution_entity='request',user_id=s['user_id'],signature=signature,response=deepcopy(response),created_at=datetime.now(TZ).isoformat(),simulation=True))
        return 200,response
