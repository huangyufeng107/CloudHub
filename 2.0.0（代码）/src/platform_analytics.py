"""Read models, reports, exports, and explicitly synthetic supplier reconciliation."""
from __future__ import annotations
from collections import defaultdict
from copy import deepcopy
import csv
from datetime import datetime, timedelta
import io
import math

try:
    from .platform_business_reports import timestamp as report_timestamp
except ImportError:
    from platform_business_reports import timestamp as report_timestamp

try:
    from .platform_common import (TZ, dump, load, now, fail, text, ident, json_rows,
        json_get, json_put, paginate, require_operator, require_revision)
except ImportError:
    from platform_common import (TZ, dump, load, now, fail, text, ident, json_rows,
        json_get, json_put, paginate, require_operator, require_revision)

VIEWS={'overview','leads','customers','outbound','agents','inbound','skills'}


def column(key,label):return dict(key=key,label=label)


class AnalyticsMixin:
    def _analytics_dispatch(self,db,method,p,body,params,s):
        if p==['overview'] and method=='GET':return 200,self._p_overview(db,s)
        if p and p[0]=='customers' and method=='GET':
            if len(p)==1:return 200,paginate(self._p_customer_groups(db,s,params),params)
            if len(p)==2:
                groups=self._p_customer_groups(db,s,{})
                group=next((g for g in groups if g['id']==p[1] or p[1] in [i['id'] for i in g['items']]),None)
                if not group:fail('客户档案不存在或无权查看','NOT_FOUND',404)
                batches=[]
                for bid in {i.get('batch_id') for i in group['items']} - {None}:
                    batch=json_get(db,'platform_batches',bid,s['tenant_id'])
                    if batch:batches.append(self._p_batch_view(db,s,batch))
                return 200,dict(customer={k:v for k,v in group.items() if k not in ('items','calls')},items=group['items'],calls=group['calls'],batches=batches)
        if p and p[0]=='call-records' and method=='GET':
            if len(p)==1:return 200,paginate(self._p_fact_filters(db,s,params),params)
            if len(p)==2:return 200,self._p_fact_detail(db,s,p[1])
        if p and p[0]=='reports' and len(p)==2 and method=='GET':
            require_operator(s)
            return 200,self._p_report(db,s,p[1],params)
        if p and p[0]=='issues':
            require_operator(s)
            issues=self._p_issues(db,s,params)
            if len(p)==1 and method=='GET':return 200,paginate(issues,params)
            if len(p)>=2:
                fact=self._p_get(db,'platform_call_facts',p[1],s)
                if not fact.get('issue'):fail('异常不存在','NOT_FOUND',404)
                if len(p)==2 and method=='GET':return 200,self._p_issue_view(fact)
                if len(p)==3 and p[2]=='recheck' and method=='POST':return 200,self._p_recheck_issue(db,s,fact,body)
        if p==['export'] and method=='POST':
            return 200,self._p_export(db,s,body)
        return None

    def _p_customer_groups(self,db,s,params):
        begin,end=self._p_dates(params)
        groups={}
        for row in db.execute('SELECT * FROM customers WHERE tenant_id=? ORDER BY rowid',(s['tenant_id'],)):
            if s['role']=='AGENT' and row['owner_id']!=s['user_id']:continue
            item=self._customer_json(db,row)
            phone=item['phone']
            group=groups.setdefault(phone,dict(id=item['id'],phone=phone,name=item['name'],items=[],calls=[]))
            group['items'].append(item)
        for fact in self._p_call_facts(db,s):
            phone=fact['phone']
            group=groups.setdefault(phone,dict(id=fact['id'],phone=phone,name=fact.get('customer_name','未知客户'),items=[],calls=[]))
            group['calls'].append(fact)
        result=[]
        for group in groups.values():
            sources=set('import' if i.get('batch_id') else 'inbound' if i.get('assignment_mode')=='inbound' else 'manual' for i in group['items'])
            if not sources:sources={'inbound' if any(c['direction']=='inbound' for c in group['calls']) else 'manual'}
            group['source']=','.join(sorted(sources))
            group['status']='completed' if group['items'] and all(i['status']=='completed' for i in group['items']) else 'pending'
            group['followup_count']=sum(bool(c.get('business_saved')) for c in group['calls'])
            group['last_followup_at']=max((c.get('saved_at') or c.get('ended_at') for c in group['calls'] if c.get('business_saved')),default=None)
            last=self._date(group['last_followup_at'])
            if (begin and (not last or last<begin)) or (end and (not last or last>end)):continue
            group['batch_count']=len({i['batch_id'] for i in group['items'] if i.get('batch_id')})
            group['call_count']=len(group['calls'])
            keyword=str(params.get('q','')).strip().casefold()
            if keyword and not any(keyword in str(v).casefold() for v in [group['name'],group['phone']]+[i.get('lead_code','') for i in group['items']]):continue
            if params.get('source') and params['source'] not in sources:continue
            if params.get('status') and group['status']!=params['status']:continue
            result.append(group)
        return sorted(result,key=lambda g:(g.get('last_followup_at') or '',g['id']),reverse=True)

    def _p_dates(self,params,default_period=None):
        period=params.get('period') or default_period
        if period not in (None,'','today','7d','month','custom'):fail('统计周期不正确')
        begin,end=self._date(params.get('from')),self._date(params.get('to'),True)
        if begin and end and begin>end:fail('开始日期不能晚于结束日期')
        current=datetime.now(TZ)
        if not begin and not end and period and period!='custom':
            end=current
            if period=='today':begin=current.replace(hour=0,minute=0,second=0,microsecond=0)
            elif period=='7d':begin=(current-timedelta(days=6)).replace(hour=0,minute=0,second=0,microsecond=0)
            elif period=='month':begin=current.replace(day=1,hour=0,minute=0,second=0,microsecond=0)
        return begin,end

    def _p_fact_filters(self,db,s,params):
        begin,end=self._p_dates(params)
        if params.get('type') and params['type'] not in ('manual','predictive','ivr','inbound'):fail('通话类型不正确')
        q=str(params.get('q','')).strip().casefold()
        agents={a['id']:a['name'] for a in self.list_resource(db,'agents',s)}
        tasks={t['id']:t['name'] for t in self._p_rows(db,'platform_tasks',s)}
        result=[]
        for original in self._p_call_facts(db,s):
            fact=deepcopy(original)
            # Stored malformed timestamps are unknown data, not invalid user
            # filters. Keep _p_dates/defaults unchanged for record/archive APIs.
            started=report_timestamp(fact.get('started_at'))
            if (begin and (not started or started<begin)) or (end and (not started or started>end)):continue
            if any(params.get(k) and fact.get(k)!=params[k] for k in ('type','result','agent_id','task_id','batch_id')):continue
            if params.get('skill_id') and params['skill_id'] not in fact.get('skill_ids',[]):continue
            if params.get('recording') and fact.get('media',{}).get('status')!=params['recording']:continue
            if q and not any(q in str(v).casefold() for v in (fact['id'],fact.get('customer_name'),fact['phone'],fact.get('task_id'),tasks.get(fact.get('task_id')),agents.get(fact.get('agent_id')),fact.get('media',{}).get('transcript'))):continue
            fact.update(agent_name=agents.get(fact.get('agent_id'),'—'),task_name=tasks.get(fact.get('task_id'),'—'),saved=fact.get('business_saved',False),handling_result=fact.get('business_result'),call_type=fact['type'],recording_status=fact.get('media',{}).get('status','not_recorded'))
            result.append(fact)
        return result

    def _p_fact_detail(self,db,s,fid):
        fact=self._p_get(db,'platform_call_facts',fid,s)
        if s['role']=='AGENT' and fact.get('user_id')!=s['user_id']:fail('通次不存在或无权查看','NOT_FOUND',404)
        matched=self._p_fact_filters(db,s,{'q':fid})
        value=next((x for x in matched if x['id']==fid),deepcopy(fact))
        value['trace']=deepcopy(fact.get('issue',{}).get('trace',[]))
        if fact.get('business_saved'):
            row=db.execute('SELECT data FROM records WHERE call_id=?',(fact.get('call_id'),)).fetchone()
            if row:
                record=load(row['data']);value.update(saved_at=record['saved_at'],record=record)
        return value

    def _p_overview(self,db,s):
        facts=self._p_call_facts(db,s)
        today=datetime.now(TZ).date()
        current=[f for f in facts if self._date(f['started_at']).date()==today]
        groups=self._p_customer_groups(db,s,{})
        seats=self._p_seats(db,s)
        if s['role']=='AGENT':seats=[a for a in seats if a.get('user_id')==s['user_id']]
        tasks=[] if s['role']=='AGENT' else [self._p_task_view(db,s,t) for t in self._p_rows(db,'platform_tasks',s) if t['status'] in ('running','paused','ready')]
        issues=[] if s['role']=='AGENT' else self._p_issues(db,s,{'status':'pending'})
        return dict(summary=dict(customer_count=len(groups),pending_customers=sum(g['status']=='pending' for g in groups),batches=0 if s['role']=='AGENT' else len(self._p_rows(db,'platform_batches',s)),active_tasks=len(tasks),call_count=len(facts),today_calls=len(current),connected_calls=sum(f.get('answered') is True for f in current),unconfirmed_calls=sum(f.get('answered') is None for f in current),saved_records=sum(bool(f.get('business_saved')) for f in facts),online_agents=sum(bool(a.get('online')) for a in seats),issues=len(issues)),active_tasks=tasks,agents=seats,recent_calls=self._p_fact_filters(db,s,{})[:8],issues=issues[:8])

    def _p_report_scope(self,params):
        """Report-only validation; archives, call records and realtime keep their defaults."""
        allowed={'q','task_id','batch_id','agent_id','skill_id','type','period','from','to','drill','page','page_size'}
        if set(params)-allowed:fail('不支持的报表筛选：'+','.join(sorted(set(params)-allowed)),'INVALID_REPORT_FILTER',422)
        for key,value in params.items():
            if key not in ('page','page_size') and value is not None and (not isinstance(value,str) or len(value)>500):
                fail('报表筛选须为不超过500字符的文本：'+key,'INVALID_REPORT_FILTER',422)
        if params.get('type') and params['type'] not in ('manual','predictive','ivr','inbound'):
            fail('通话类型不正确','INVALID_REPORT_FILTER',422)
        if params.get('period') not in (None,'','today','7d','month','custom'):
            fail('统计周期须为today/7d/month/custom','INVALID_REPORT_DATE',422)
        if bool(params.get('from'))!=bool(params.get('to')):
            fail('报表范围须同时提供起止日期','INVALID_REPORT_DATE',422)
        period,begin,end,_,_=self._br_dates(params)
        # The prototype limits inclusive local calendar days, not elapsed seconds.
        if begin is None or end is None or (end.date()-begin.date()).days+1>366:
            fail('单次报表最多366天','INVALID_REPORT_DATE',422)
        paginate([],params)  # Reject bad pagination even on an empty cohort.
        resolved=deepcopy(params)
        resolved.update(period=period,**{'from':begin.isoformat(),'to':end.isoformat()})
        return resolved,begin,end

    @staticmethod
    def _p_report_number(value):
        if type(value) not in (int,float):return None
        try:return value if math.isfinite(value) and value>=0 else None
        except OverflowError:return None

    def _p_analytics_report(self,db,s,view,params,export=False):
        """One authorized, ended-call cohort feeds cards, rows, drills and the CSV adapter."""
        require_operator(s)
        filters,begin,end=self._p_report_scope(params)
        agents={r['id']:r for r in self.list_resource(db,'agents',s)}
        skills={r['id']:r for r in self.list_resource(db,'skills',s)}
        tasks={r['id']:r for r in self._p_rows(db,'platform_tasks',s)}
        batches={r['id']:r for r in self._p_rows(db,'platform_batches',s)}
        customers={r['id']:load(r['data']) for r in db.execute('SELECT id,data FROM customers WHERE tenant_id=?',(s['tenant_id'],))}
        core_ids={r['id'] for r in db.execute('SELECT id FROM calls WHERE tenant_id=?',(s['tenant_id'],))}
        labels={'manual':'人工外呼','predictive':'预外呼','ivr':'IVR 外呼 自动外呼','inbound':'呼入服务 呼入'}
        q=str(filters.get('q') or '').strip().casefold()
        def keyword(values):return not q or any(q in str(v).casefold() for v in values if v is not None)
        def within(value):
            at=report_timestamp(value)
            return at is not None and begin<=at<=end
        def association(fact):
            # Only stored call attribution is evidence. Resource memberships and
            # first/target routing fields never identify an answering segment.
            agent_ids={fact[k] for k in ('agent_id','answered_agent_id') if isinstance(fact.get(k),str) and fact[k]}
            aid=next(iter(agent_ids)) if len(agent_ids)==1 else None
            if aid not in agents:aid=None
            explicit={fact[k] for k in ('skill_id','answered_skill_id') if isinstance(fact.get(k),str) and fact[k]}
            if explicit:sid=next(iter(explicit)) if len(explicit)==1 else None
            else:
                ids=fact.get('skill_ids',[])
                ids=set(ids) if isinstance(ids,list) and all(isinstance(i,str) and i for i in ids) else set()
                # A copied agent qualification list is not a routed skill.
                membership=(fact.get('resource_snapshot') or {}).get('agent',{}).get('skill_ids')
                sid=next(iter(ids)) if len(ids)==1 and membership is None else None
            if sid not in skills:sid=None
            # Pure IVR has no human handling, even if a target ID was copied in.
            if fact.get('type')=='ivr' and fact.get('agent_answered') is not True:return None,None
            return aid,sid
        facts=[];time_missing=0
        for original in self._p_rows(db,'platform_call_facts',s):
            if original.get('type') not in labels or report_timestamp(original.get('ended_at')) is None:continue
            if view=='inbound' and original['type']!='inbound':continue
            if view=='outbound' and original['type'] not in ('predictive','ivr'):continue
            aid,sid=association(original)
            if any(filters.get(k) and original.get(k)!=filters[k] for k in ('type','task_id','batch_id')):continue
            if filters.get('agent_id') and aid!=filters['agent_id']:continue
            if filters.get('skill_id') and sid!=filters['skill_id']:continue
            item=customers.get(original.get('customer_id'),{})
            task=tasks.get(original.get('task_id'),{})
            agent=agents.get(aid,{})
            skill=skills.get(sid,{})
            if not keyword([original.get('id'),original.get('call_id'),original.get('customer_name'),original.get('phone'),original.get('task_id'),task.get('name'),item.get('name'),item.get('phone'),item.get('lead_code'),item.get('external_document_id'),batches.get(original.get('batch_id'),{}).get('name'),agent.get('name'),agent.get('cno'),skill.get('name'),original['type'],labels[original['type']],(original.get('media') or {}).get('transcript')]):continue
            at=report_timestamp(original.get('started_at'))
            used_fallback=at is None
            if at is None:at=report_timestamp(original.get('answered_at')) or report_timestamp(original.get('ended_at'))
            if at is None:time_missing+=1;continue
            if not begin<=at<=end:continue
            fact=deepcopy(original)
            actual=original.get('call_id') if original.get('call_id') in core_ids else None
            fact.update(fact_id=original['id'],call_id=original['id'],core_call_id=actual,
                detail_kind='core_call_fact' if actual else 'local_fact',
                call_id_basis='platform_call_facts.id',agent_name=agent.get('name','—'),task_name=task.get('name','—'),
                report_agent_id=aid,report_skill_id=sid,report_time=at.isoformat(),report_time_fallback=used_fallback,
                saved=original.get('business_saved') is True,
                provenance=deepcopy(original.get('provenance')) or dict(source='platform_call_facts',synthetic=original.get('synthetic') is True,meaning='本地通次事实投影；不是伪造的核心call/供方CDR'))
            facts.append(fact)
        facts.sort(key=lambda f:f['report_time'],reverse=True)
        human=view in ('agents','skills')
        def answer(fact):
            value=fact.get('answered')
            if human and fact.get('agent_answered') is False:return False
            return value if type(value) is bool else None
        def connected(fact):return answer(fact) is True
        def saved(fact):return fact.get('business_saved') is True
        def completed(fact):return saved(fact) and connected(fact) and fact.get('business_result')=='completed'
        def seconds(fact,key):
            value=self._p_report_number(fact.get(key))
            if key=='duration_seconds' and (not connected(fact) or fact.get('duration_is_trusted') is False or fact['type']=='ivr' and fact.get('agent_answered') is not True):return None
            return value
        def stats(calls):
            known=[f for f in calls if answer(f) is not None]
            connected_count=sum(connected(f) for f in calls)
            durations=[seconds(f,'duration_seconds') for f in calls]
            return dict(calls=len(calls),connected=connected_count,
                connection_rate=f'{connected_count/len(known)*100:.1f}%' if known else '—',
                known_answer_calls=len(known),unconfirmed=len(calls)-len(known),
                duration_seconds=sum(v for v in durations if v is not None),
                duration_samples=sum(v is not None for v in durations),
                saved=sum(saved(f) for f in calls),completed=sum(completed(f) for f in calls))
        def row_drill(row,key,value):
            row['row_drill']=dict(view=view,filters={key:value,'drill':'calls'})
            return row
        stats_columns=[column('calls','通次'),column('connected','接通'),column('connection_rate','已结束明确结果接通率'),column('duration_seconds','可信通话秒数'),column('saved','已保存跟进'),column('completed','业务完成')]
        rows=[];cohort=[];excluded=[]
        if view=='overview':
            for kind,label in [('manual','人工外呼'),('predictive','预外呼'),('ivr','IVR 外呼'),('inbound','呼入服务')]:
                if filters.get('type') and filters['type']!=kind:continue
                calls=[f for f in facts if f['type']==kind]
                rows.append(row_drill(dict(id=kind,type=kind,name=label,**stats(calls)),'type',kind))
            cohort=facts;columns=[column('name','呼叫类型')]+stats_columns
        elif view=='inbound':
            rows=facts;cohort=facts;columns=self._p_call_columns()
        elif view=='outbound':
            for task in tasks.values():
                if task.get('type') not in ('predictive','ivr'):continue
                if filters.get('task_id') and task['id']!=filters['task_id']:continue
                if filters.get('type') and task['type']!=filters['type']:continue
                calls=[f for f in facts if f.get('task_id')==task['id']]
                linked=[c for c in customers.values() if c.get('task_id')==task['id']]
                if not calls:
                    if not any(within(task.get(k)) for k in ('created_at','schedule_at','started_at')):continue
                    if filters.get('agent_id') or filters.get('skill_id'):continue
                    if filters.get('batch_id') and not any(c.get('batch_id')==filters['batch_id'] for c in linked):continue
                    if not keyword([task.get('name'),task['id']]+[value for c in linked for value in (c.get('name'),c.get('phone'),c.get('lead_code'),c.get('external_document_id'),batches.get(c.get('batch_id'),{}).get('name'))]):continue
                # Same read-only cumulative basis as _p_task_view, without its
                # all-fact display sort (a missing historical start is legal).
                cumulative=dict(total=len(linked),completed=self._execution_summary(db,task)['completed'])
                call_summary=stats(calls)
                def progress_value(value):
                    # Prototype countValue accepts an explicit numeric progress
                    # string, unlike duration evidence (strict numeric only).
                    if isinstance(value,str) and value.strip():
                        try:value=float(value)
                        except ValueError:return None
                    return self._p_report_number(value)
                total=progress_value(task.get('total') if 'total' in task else cumulative.get('total'))
                progress=progress_value(task.get('completed') if 'completed' in task else cumulative.get('completed'))
                row=dict(id=task['id'],task_id=task['id'],name=task['name'],type=task['type'],status=task['status'],**call_summary)
                row.update(total=total,completed=progress,progress_total=total,progress_completed=progress,
                    business_completed=call_summary['completed'],loaded=call_summary['calls'],
                    cumulative_basis='platform-task-progress',call_summary=call_summary,
                    finish_rate=f'{progress/total*100:.1f}%' if total and progress is not None else '—')
                rows.append(row_drill(row,'task_id',task['id']));cohort.extend(calls)
            columns=[column('name','任务'),column('type','类型'),column('status','状态'),column('total','累计任务名单'),column('completed','累计执行完成名单'),column('calls','本期结束通次'),column('connected','本期接通'),column('connection_rate','本期明确结果接通率'),column('saved','本期保存跟进')]
        else:
            resources=agents if view=='agents' else skills
            field='agent_id' if view=='agents' else 'skill_id'
            association_key='report_agent_id' if view=='agents' else 'report_skill_id'
            excluded=[f for f in facts if not f.get(association_key)]
            for resource in resources.values():
                if filters.get(field) and filters[field]!=resource['id']:continue
                calls=[f for f in facts if f.get(association_key)==resource['id']]
                if not calls and not keyword([resource.get('name'),resource.get('cno')]):continue
                rows.append(row_drill(dict(id=resource['id'],name=resource['name'],cno=resource.get('cno'),**stats(calls)),field,resource['id']))
                cohort.extend(calls)
            columns=[column('name','坐席' if view=='agents' else '技能')]+stats_columns
        totals=stats(cohort);summary={}
        def metric(key,label,value,**metadata):summary[key]=dict(label=label,value=value,**metadata)
        if view=='outbound':
            metric('tasks','任务数',len(rows),entity='tasks')
            metric('completed','完成任务数',sum(r['status']=='completed' for r in rows),entity='tasks')
        if human:metric('total','坐席数' if view=='agents' else '技能数',len(rows),entity=view)
        for key,label in [('calls','本期已结束通次'),('connected','已接通'),('connection_rate','已结束明确结果接通率'),('duration_seconds','可信通话秒数'),('saved','已保存跟进'),('completed','已完成业务')]:
            if view=='outbound' and key=='completed':continue
            metadata=dict(entity='calls',unit='calls')
            if key=='connection_rate':metadata.update(unit='percent',numerator=totals['connected'],denominator=totals['known_answer_calls'],sample_basis='已结束且answer为明确布尔值；穿透展示分母样本，不把百分比伪作行数')
            if key=='duration_seconds':metadata.update(unit='seconds',sample_basis='仅已接通、可信非负numeric且非bool的时长；穿透展示正时长贡献通次',samples=totals['duration_samples'])
            metric(key,label,totals[key],**metadata)
        if view=='inbound':
            for key,label in [('timeout','排队超时'),('abandoned','客户放弃')]:metric(key,label,sum(f.get('result')==key for f in cohort),entity='calls',unit='calls')
            metric('queue_seconds','可信排队秒数',sum(seconds(f,'queue_seconds') or 0 for f in cohort),entity='calls',unit='seconds')
        drill=filters.get('drill');items=rows;drill_definition=None
        if drill:
            if drill not in summary:fail('指标穿透键不合法','INVALID_REPORT_DRILL',422)
            entity=summary[drill]['entity']
            if entity!='calls':
                if view=='outbound' and drill=='completed':items=[r for r in rows if r['status']=='completed']
                drill_definition=dict(entity=entity,unit='entities',metric_value=summary[drill]['value'])
            else:
                predicates={'calls':lambda f:True,'connected':connected,'saved':saved,'completed':completed,
                    'connection_rate':lambda f:answer(f) is not None,
                    'duration_seconds':lambda f:(seconds(f,'duration_seconds') or 0)>0,
                    'queue_seconds':lambda f:(seconds(f,'queue_seconds') or 0)>0,
                    'timeout':lambda f:f.get('result')=='timeout','abandoned':lambda f:f.get('result')=='abandoned'}
                items=[f for f in cohort if predicates[drill](f)]
                # Zero additive metrics never expose noncontributing facts.
                if type(summary[drill]['value']) in (int,float) and summary[drill]['value']==0:items=[]
                columns=self._p_call_columns()
                drill_definition=dict(entity='calls',unit=summary[drill]['unit'],metric_value=summary[drill]['value'],
                    basis='denominator_samples' if drill=='connection_rate' else 'positive_contributors' if drill in ('duration_seconds','queue_seconds') else 'matching_calls',
                    explanation=summary[drill].get('sample_basis','与指标完全相同的本期通次集合'))
        page=dict(items=items,total=len(items),page=1,page_size=len(items) or 1) if export else paginate(items,filters)
        definition=('报表仅统计范围内已结束通次，按开始时间归期，缺失时依次使用接通/结束时间并标记回退；'
            '接通率分母只含已结束且answer明确为true/false的样本；未知/未接通不计业务完成，完成须明确接通且已保存completed。'
            '时长仅取可信非负numeric（不含bool），纯IVR不计人工通话时长。'
            '任务total/completed为独立累计执行进度（platform-task-progress），不受本期通次裁剪；完成任务穿透为任务实体，不是业务完成通次。'
            '人工资源仅按唯一可信通次归属统计；不以first target、当前坐席技能配置或多技能任取其一推断归属，未归属通次在excludedUnassociated标明。'
            '通次编号来自本地platform_call_facts.id；core_call_id仅在确有核心call时提供，合成事实不是实际供方CDR。')
        if drill=='connection_rate':
            definition+=f'当前百分比穿透展示分母样本：分子{totals["connected"]}通次 / 分母{totals["known_answer_calls"]}通次；百分比不是明细行数。'
        elif drill in ('duration_seconds','queue_seconds'):
            definition+='当前秒数穿透只展示正数贡献通次；明细行数是贡献样本数，不是累计秒数。'
        return dict(page,summary=summary,columns=columns,filters=filters,view=view,drill=drill,
            definition=definition,drill_definition=drill_definition,
            excludedUnassociated=len(excluded),excluded_unassociated=len(excluded),
            excluded_unassociated_calls=[dict(fact_id=f['id'],reason='无唯一可信坐席/技能归属（含纯IVR/多技能/仅资格配置）') for f in excluded],
            timeFallback=sum(f['report_time_fallback'] for f in cohort),timeMissing=time_missing)

    def _p_report(self,db,s,view,params,export=False):
        if view in ('overview','outbound','agents','inbound','skills'):
            return self._p_analytics_report(db,s,view,params,export)
        if view not in VIEWS:fail('报表不存在','NOT_FOUND',404)
        self._p_dates(params)
        facts=self._p_fact_filters(db,s,params)
        items=[];summary={}
        def metric(key,label,value):summary[key]=dict(label=label,value=value)
        def rate(a,b):return f'{a/b*100:.1f}%' if b else '—'
        def summary_calls(calls):
            ended=[f for f in calls if f.get('ended_at') and f.get('answered') in (True,False)]
            connected=[f for f in ended if f.get('answered') is True]
            return dict(calls=len(calls),connected=len(connected),connection_rate=rate(len(connected),len(ended)),duration_seconds=sum(f.get('duration_seconds',0) or 0 for f in connected),saved=sum(bool(f.get('business_saved')) for f in calls),completed=sum(f.get('business_result')=='completed' for f in calls))
        if view=='overview':
            for kind,label in [('manual','人工外呼'),('predictive','预外呼'),('ivr','自动外呼'),('inbound','呼入服务')]:
                subset=[f for f in facts if f['type']==kind]
                items.append(dict(id=kind,name=label,**summary_calls(subset)))
            totals=summary_calls(facts)
            for key,label in [('calls','通次总量'),('connected','已接通'),('connection_rate','已结束明确结果接通率'),('duration_seconds','已接通时长（秒）'),('saved','已保存跟进'),('completed','已完成业务')]:metric(key,label,totals[key])
            columns=[column('name','呼叫类型'),column('calls','通次'),column('connected','接通'),column('connection_rate','接通率'),column('duration_seconds','通话秒数'),column('saved','已保存跟进'),column('completed','业务完成')]
        elif view=='inbound':
            items=[f for f in facts if f['direction']=='inbound']
            totals=summary_calls(items)
            metric('calls','呼入量',len(items));metric('connected','接听量',totals['connected']);metric('connection_rate','接听率',totals['connection_rate'])
            metric('timeout','排队超时',sum(f['result']=='timeout' for f in items));metric('abandoned','客户放弃',sum(f['result']=='abandoned' for f in items));metric('queue_seconds','排队秒数',sum(f.get('queue_seconds',0) for f in items))
            columns=self._p_call_columns()
        elif view in ('agents','skills'):
            kind='agents' if view=='agents' else 'skills'
            resources=self.list_resource(db,kind,s)
            for resource in resources:
                subset=[f for f in facts if (f.get('agent_id')==resource['id'] if view=='agents' else resource['id'] in f.get('skill_ids',[]))]
                if params.get('agent_id') and view=='agents' and resource['id']!=params['agent_id']:continue
                if params.get('skill_id') and view=='skills' and resource['id']!=params['skill_id']:continue
                items.append(dict(id=resource['id'],name=resource['name'],**summary_calls(subset)))
            totals=summary_calls([f for f in facts if f.get('agent_id')])
            metric('total','坐席数' if view=='agents' else '技能数',len(items));metric('calls','人工接待通次',totals['calls']);metric('connected','接通量',totals['connected']);metric('saved','已保存跟进',totals['saved']);metric('completed','完成业务',totals['completed'])
            columns=[column('name','坐席' if view=='agents' else '技能'),column('calls','通次'),column('connected','接通'),column('connection_rate','接通率'),column('duration_seconds','通话秒数'),column('saved','保存跟进'),column('completed','业务完成')]
        elif view=='outbound':
            tasks=self._p_rows(db,'platform_tasks',s)
            for task in tasks:
                if params.get('task_id') and task['id']!=params['task_id']:continue
                if params.get('q') and params['q'].casefold() not in task['name'].casefold():continue
                subset=[f for f in facts if f.get('task_id')==task['id']]
                items.append(dict(task_id=task['id'],name=task['name'],type=task['type'],status=task['status'],**summary_calls(subset)))
            metric('tasks','任务数',len(items));metric('calls','任务呼叫尝试',sum(i['calls'] for i in items));metric('connected','接通量',sum(i['connected'] for i in items));metric('completed','任务完成数',sum(i['status']=='completed' for i in items))
            columns=[column('name','任务'),column('type','类型'),column('status','状态'),column('calls','尝试通次'),column('connected','接通'),column('connection_rate','接通率'),column('saved','已保存跟进')]
        else:
            customers=[]
            begin,end=self._p_dates(params)
            for row in db.execute('SELECT * FROM customers WHERE tenant_id=?',(s['tenant_id'],)):
                value=self._customer_json(db,row)
                if params.get('batch_id') and value.get('batch_id')!=params['batch_id']:continue
                if params.get('task_id') and value.get('task_id')!=params['task_id']:continue
                if params.get('agent_id') and value.get('agent_id')!=params['agent_id']:continue
                at=self._date(value['created_at'])
                if (begin and at<begin) or (end and at>end):continue
                if params.get('q') and not any(params['q'].casefold() in str(value.get(k,'')).casefold() for k in ('name','phone','lead_code')):continue
                customers.append(value)
            if view=='customers':
                batches=defaultdict(list)
                for c in customers:batches[c.get('batch_id') or 'seed'].append(c)
                for bid,rows in batches.items():
                    batch=json_get(db,'platform_batches',bid,s['tenant_id'])
                    subset=[f for f in facts if f.get('customer_id') in {r['id'] for r in rows}]
                    items.append(dict(batch_id=bid,name=batch['name'] if batch else '初始合成名单',customers=len(rows),distinct_customers=len({r['phone'] for r in rows}),assigned=sum(bool(r.get('assignment_mode')) or r['status']!='unassigned' for r in rows),pending=sum(r['status']!='completed' for r in rows),completed=sum(r['status']=='completed' for r in rows),**{k:v for k,v in summary_calls(subset).items() if k not in ('completed',)}))
                metric('total','名单条数（跨批次分别计）',len(customers));metric('customers','按号码去重客户数',len({c['phone'] for c in customers}));metric('batches','批次数',len(items));metric('completed','完成名单数',sum(c['status']=='completed' for c in customers));metric('pending','待跟进名单数',sum(c['status']!='completed' for c in customers))
                columns=[column('name','批次'),column('customers','名单数'),column('distinct_customers','去重号码'),column('assigned','已分配'),column('calls','通次'),column('saved','跟进记录'),column('completed','已完成'),column('pending','待跟进')]
            else:
                grouped=defaultdict(list)
                for c in customers:grouped[(c.get('brand_code',''),c.get('lead_code') or c['id'])].append(c)
                for (brand,lead),rows in grouped.items():
                    subset=[f for f in facts if f.get('customer_id') in {r['id'] for r in rows}]
                    items.append(dict(customer_id=rows[0]['id'],name=rows[0]['name'],phone=rows[0]['phone'],brand_code=brand,lead_code=rows[0].get('lead_code',''),source_count=len(rows),contacted=bool(subset),connected=any(f.get('answered') is True for f in subset),status='completed' if all(c['status']=='completed' for c in rows) else 'pending',**{k:v for k,v in summary_calls(subset).items() if k not in ('connected','completed')}))
                metric('leads','线索数（品牌+线索编码去重）',len(items));metric('contacted','已联系线索',sum(i['contacted'] for i in items));metric('connected','已接通线索',sum(i['connected'] for i in items));metric('pending','待跟进线索',sum(i['status']=='pending' for i in items));metric('completed','完成线索',sum(i['status']=='completed' for i in items))
                columns=[column('name','客户'),column('phone','号码'),column('brand_code','品牌'),column('lead_code','线索编码'),column('source_count','来源条数'),column('contacted','已联系'),column('connected','已接通'),column('status','跟进状态'),column('calls','通次')]
        drill=params.get('drill')
        if drill:
            if drill not in summary:fail('指标穿透键不合法')
            if view in ('leads','customers'):
                if view=='leads':
                    if drill in ('connected','contacted'):items=[i for i in items if i.get(drill)]
                    elif drill in ('pending','completed'):items=[i for i in items if i.get('status')==drill]
                elif drill in ('completed','pending'):items=[i for i in items if i.get(drill,0)>0]
            elif view=='outbound' and drill in ('tasks','completed'):
                if drill=='completed':items=[i for i in items if i['status']=='completed']
            else:
                items=[f for f in facts if (view!='inbound' or f['direction']=='inbound') and (view not in ('agents','skills') or f.get('agent_id'))]
                if drill=='connected':items=[f for f in items if f.get('answered') is True]
                elif drill=='saved':items=[f for f in items if f.get('business_saved')]
                elif drill=='completed':items=[f for f in items if f.get('business_result')=='completed']
                elif drill in ('timeout','abandoned'):items=[f for f in items if f['result']==drill]
                columns=self._p_call_columns()
        page=dict(items=items,total=len(items),page=1,page_size=len(items) or 1) if export else paginate(items,params)
        return dict(page,summary=summary,columns=columns,filters=deepcopy(params),view=view,drill=drill,definition='接通率仅以结束且客户接通结果明确的通次为分母；业务完成不等于成交/到店。')

    def _p_call_columns(self):
        return [column('call_id','通次编号'),column('customer_name','客户'),column('phone','号码'),column('type','呼叫类型'),column('result','结果'),column('agent_name','坐席'),column('task_id','任务'),column('started_at','开始时间'),column('duration_seconds','通话秒数'),column('business_result','业务结果')]

    def _p_issue_view(self,fact):
        issue=fact['issue']
        return dict(issue,id=fact['id'],call_id=fact['id'],phone=fact['phone'],customer_name=fact.get('customer_name'),type=fact['type'])

    def _p_issues(self,db,s,params):
        rows=[self._p_issue_view(f) for f in self._p_call_facts(db,s) if f.get('issue')]
        q=str(params.get('q','')).strip().casefold()
        return [r for r in rows if (not params.get('status') or r['status']==params['status']) and (not q or q in dump(r).casefold())]

    def _p_recheck_issue(self,db,s,fact,body):
        issue=fact['issue'];require_revision(issue,body)
        scenario=body.get('scenario','success')
        if scenario not in ('success','error','pending'):fail('核对场景不正确')
        before=deepcopy(issue)
        if scenario=='success':
            readback=fact.get('supplier_readback',{})
            for key in ('ended_at','duration_seconds','answered','result'):
                if key in readback:fact[key]=deepcopy(readback[key])
            issue.update(status='resolved',message='本地合成回查已核对，未修改坐席业务结果')
        else:issue.update(status='error' if scenario=='error' else 'pending',message='合成核对失败，可重试' if scenario=='error' else '仍待供方结果确认（模拟）')
        issue.setdefault('trace',[]).append(dict(at=now(),by=s['user_id'],scenario=scenario,external_sent=False))
        issue.update(revision=issue['revision']+1,updated_at=now())
        fact['revision']+=1;json_put(db,'platform_call_facts',fact)
        self.audit(db,s,'recheck','issues',fact['id'],before=before,after=issue)
        return self._p_issue_view(fact)

    def _p_export(self,db,s,body):
        dataset=text(body.get('dataset',''),'导出数据集',80)
        filters=body.get('filters',{})
        if not isinstance(filters,dict):fail('导出筛选必须是对象')
        filters={k:v for k,v in filters.items() if k not in ('page','page_size')}
        columns=None
        if dataset.startswith('report:'):
            require_operator(s)
            report=self._p_report(db,s,dataset.split(':',1)[1],filters,True)
            rows,columns=report['items'],report['columns']
            if report['view'] in ('overview','outbound','agents','inbound','skills'):
                filters=report['filters']  # Audit the actual resolved report scope.
        elif dataset=='call-records':rows=self._p_fact_filters(db,s,filters);columns=self._p_call_columns()
        elif dataset in ('tasks','batches'):
            require_operator(s)
            table='platform_tasks' if dataset=='tasks' else 'platform_batches'
            rows=self._p_rows(db,table,s)
            rows=[r for r in rows if (not filters.get('q') or filters['q'].casefold() in r['name'].casefold()) and all(not filters.get(k) or r.get(k)==filters[k] for k in ('type','status'))]
        elif dataset=='audit':
            if s['role'] not in ('SUPER','ADMIN'):fail('无审计导出权限','FORBIDDEN',403)
            raw=db.execute('SELECT * FROM platform_audit WHERE tenant_id=? ORDER BY created_at DESC',(s['tenant_id'],)).fetchall()
            rows=[dict(id=r['id'],action=r['action'],kind=r['kind'],object_id=r['object_id'],created_at=r['created_at'],**load(r['data'])) for r in raw]
            rows=[r for r in rows if (not filters.get('q') or filters['q'].casefold() in dump(r).casefold()) and (not filters.get('action') or r['action']==filters['action'])]
        else:
            rows=self.list_resource(db,dataset,s)
            rows=[r for r in rows if (not filters.get('q') or filters['q'].casefold() in dump(r).casefold()) and (filters.get('enabled') in ('',None) or r.get('enabled')==(str(filters['enabled']).lower() in ('1','true')))]
        if len(rows)>50000:fail('单次导出超过50000条，请缩小范围')
        if columns is None:
            keys=[]
            for row in rows:
                for key in row:
                    if key not in keys and key not in ('before','after','password','memberships'):keys.append(key)
            columns=[column(k,k) for k in keys]
        stream=io.StringIO(newline='');writer=csv.writer(stream)
        writer.writerow([c['label'] for c in columns])
        for row in rows:
            values=[]
            for c in columns:
                value=row.get(c['key'],'')
                if isinstance(value,(dict,list)):value=dump(value)
                value='' if value is None else str(value)
                # Quoting alone does not stop spreadsheet formula execution.
                if value.lstrip().startswith(('=','+','-','@','\t','\r')):value="'"+value
                values.append(value)
            writer.writerow(values)
        self.audit(db,s,'export',dataset,None,after=dict(count=len(rows),filters=filters))
        return dict(filename=dataset.replace(':','-')+'-'+datetime.now(TZ).strftime('%Y%m%d-%H%M%S')+'.csv',csv_text='\ufeff'+stream.getvalue(),count=len(rows))

    def _p_seed_projections(self,db):
        marker='platform-reporting-fixtures-v2'
        if json_get(db,'platform_operations',marker,'t1'):return
        s=dict(tenant_id='t1',user_id='super',role='SUPER')
        customer=dict(phone='13600000000',name='合成录音样例（非真实电话）')
        fact=self._p_synthetic_fact(s,customer,'ivr','connected')
        fact.update(id='demo_media_fact',call_id='demo_media_fact',media=dict(status='synthetic',synthetic=True,label='合成提示音与文字样例，不是本通真实录音/ASR',url='/api/platform/call-records/demo_media_fact/recording',transcript='演示文字：这是一条合成媒体样例，不是客户语音转写。'))
        json_put(db,'platform_call_facts',fact)
        pending=self._p_synthetic_fact(s,dict(phone='13600000001',name='合成供方异常样例'),'predictive','unanswered')
        pending.update(id='demo_issue_fact',call_id='demo_issue_fact',answered=None,result='pending',ended_at=None,duration_seconds=None,phase='pending_confirmation',issue=dict(status='pending',message='合成结束事件缺失，需明确重新核对',revision=1,created_at=now(),updated_at=now(),trace=[]),supplier_readback=dict(ended_at=now(),duration_seconds=0,answered=False,result='unanswered'))
        json_put(db,'platform_call_facts',pending)
        json_put(db,'platform_operations',dict(id=marker,tenant_id='t1',created_at=now(),meaning='一次性合成示例身份，不是生产数据；不在重启时重建用户修改'))
