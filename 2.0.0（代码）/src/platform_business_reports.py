"""Read-only business reports over authorized source rows and frozen saved facts.

Lead identity is tenant + brand scope + exact stored lead_code, never phone or
external_document_id. Every filter, metric, drill and export uses one read model.
"""
from __future__ import annotations
from collections import defaultdict
from copy import deepcopy
from datetime import datetime,timedelta,date,time
import math
import re
import unicodedata
try:
    from .platform_common import TZ,load,fail,digest,json_get,paginate,require_operator
except ImportError:
    from platform_common import TZ,load,fail,digest,json_get,paginate,require_operator

BUSINESS={'leadLevel':'lead_level','intentionLevel':'intention_level','visitIntention':'visit_intention',
          'testDriveIntention':'test_drive_intention','plannedVisitAt':'planned_visit_at','plannedStoreName':'planned_store'}
LABELS={'lead_level':'线索等级','intention_level':'意向等级','visit_intention':'到店意向','test_drive_intention':'试驾意向',
        'planned_visit_at':'计划到店时间','planned_store':'计划到店门店'}
BASE={'period','from','to','page','page_size','q','source','status','task_id','batch_id','agent_id','skill_id','type','drill','report_row_id','brand_code','category_id'}
EXTRA=set(LABELS)-{'planned_visit_at'}|{'planned_visit_from','planned_visit_to'}
KINDS={'manual','predictive','ivr','inbound'}
DATE_TIME=re.compile(r'^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(?::[0-9]{2}(?:\.[0-9]{1,6})?)?(?:Z|[+-][0-9]{2}:[0-9]{2})?$')


def nonempty(value):
    return value is not None and (bool(value.strip()) if isinstance(value,str) else bool(value) if isinstance(value,(list,dict)) else True)


def token(value):
    if isinstance(value,bool):return 'true' if value else 'false'
    if value is None:return ''
    return str(value)


def timestamp(value,date_allowed=True):
    if not isinstance(value,str) or not value:return None
    try:
        if date_allowed and re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}',value):
            result=datetime.combine(date.fromisoformat(value),time.min,TZ)
        elif DATE_TIME.fullmatch(value):
            offset=re.search(r'[+-]([0-9]{2}):([0-9]{2})$',value)
            if offset and (int(offset[1])>23 or int(offset[2])>59):return None
            result=datetime.fromisoformat(value.replace('Z','+00:00'))
            if result.tzinfo is None:result=result.replace(tzinfo=TZ)
        else:return None
        return result.astimezone(TZ)
    except (ValueError,OverflowError):return None


def phone_identity(value):
    if not isinstance(value,str):return ''
    value=re.sub(r'[\s()（）\-－]','',unicodedata.normalize('NFKC',value).strip())
    if re.fullmatch(r'\+86[0-9]{7,13}',value):value=value[3:]
    elif re.fullmatch(r'0086[0-9]{7,13}',value):value=value[4:]
    return value if re.fullmatch(r'[0-9]{7,15}',value) else ''


class BusinessReportMixin:
    def _br_dates(self,params):
        period=params.get('period') or ('custom' if params.get('from') or params.get('to') else '7d')
        if period not in ('today','7d','month','custom','all'):fail('报表周期须为today/7d/month/custom/all','INVALID_REPORT_DATE',422)
        start_raw=params.get('from');end_raw=params.get('to')
        if period=='custom' and (not start_raw or not end_raw):fail('自定义周期须同时提供起止日期','INVALID_REPORT_DATE',422)
        if period=='all' and (start_raw or end_raw):fail('全期不应同时指定日期','INVALID_REPORT_DATE',422)
        def parse(value,label,end=False):
            if value in ('',None):return None
            parsed=timestamp(value)
            if parsed is None:fail(label+'日期/时区不合法','INVALID_REPORT_DATE',422)
            if re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}',value) and end:parsed=parsed.replace(hour=23,minute=59,second=59,microsecond=999999)
            return parsed
        start=parse(start_raw,'开始');end=parse(end_raw,'结束',True)
        today=datetime.now(TZ).replace(hour=0,minute=0,second=0,microsecond=0)
        if start is None and end is None and period!='all':
            start=today-timedelta(days=6) if period=='7d' else today.replace(day=1) if period=='month' else today
            end=today+timedelta(days=1)-timedelta(microseconds=1)
        if start and end and (start>end or end-start>timedelta(days=366)):fail('报表周期起止无效或超过366日','INVALID_REPORT_DATE',422)
        plan_start=parse(params.get('planned_visit_from'),'计划到店开始')
        plan_end=parse(params.get('planned_visit_to'),'计划到店结束',True)
        if plan_start and plan_end and (plan_start>plan_end or plan_end-plan_start>timedelta(days=366)):fail('计划到店日期范围无效','INVALID_REPORT_DATE',422)
        return period,start,end,plan_start,plan_end

    def _br_lead_category(self,category,fields):
        code=category.get('code','') if isinstance(category,dict) else ''
        if code=='LEAD':return True
        if code in ('AFTERSALES','ACTIVITY'):return False
        keys={f.get('business_key') for f in fields if isinstance(f,dict)}
        strong=bool(keys&{'leadLevel','intentionLevel','visitIntention','testDriveIntention'})
        series=any(f.get('semantic')=='intention_series' for f in fields if isinstance(f,dict))
        return strong or isinstance(code,str) and code.startswith('SALES') and series

    def _br_default_brand(self,db,s):
        tenant=self._resource_raw(db,'tenants',s['tenant_id']) or {}
        if isinstance(tenant.get('brand_code'),str) and tenant['brand_code'].strip():return tenant['brand_code']
        provider=self._resource_raw(db,'alicti-accounts',tenant.get('alicti_account_id')) if tenant.get('alicti_account_id') else None
        if not provider:
            providers=[load(r['data']) for r in db.execute("SELECT data FROM platform_resources WHERE kind='alicti-accounts'") if s['tenant_id'] in load(r['data']).get('tenant_ids',[])]
            provider=providers[0] if len(providers)==1 else None
        return 'provider:'+str(provider.get('enterprise_id') or provider['id']) if provider else 'tenant:'+s['tenant_id']

    def _br_brand(self,item,batches,record,default):
        for source in (item,batches.get(item.get('batch_id'),{}),(record or {}).get('source_snapshot') or {}):
            value=source.get('brand_code')
            if value is not None and not isinstance(value,str):return None
            if isinstance(value,str) and value.strip():return value
        return default

    def _br_saved(self,fact,records,reasons):
        if fact.get('business_saved') is not True:return None
        saved=records.get(fact.get('record_id')) or records.get('call:'+str(fact.get('call_id') or fact['id']))
        if saved and (saved.get('customer_id')!=fact.get('customer_id') or saved.get('call_id')!=(fact.get('call_id') or fact['id'])):
            reasons.append(dict(kind='business_association',id=fact['id'],reason='已保存记录与通次/客户身份冲突，业务结果不入统计'));return None
        snapshot=(saved or {}).get('snapshot') or fact.get('snapshot') or {}
        values=(saved or {}).get('values',fact.get('values',{}))
        at=timestamp((saved or {}).get('saved_at')) or timestamp(fact.get('saved_at')) or timestamp(fact.get('business_saved_at')) or timestamp(fact.get('ended_at'))
        status=(saved or {}).get('handling_result',fact.get('business_result'))
        fields=snapshot.get('fields',[]) if isinstance(snapshot,dict) else []
        if not isinstance(values,dict) or not isinstance(fields,list):
            reasons.append(dict(kind='business_snapshot',id=fact['id'],reason='冻结字段定义或已保存值不完整，业务字段不猜测'));fields=[];values={}
        recognized={};sources={};ambiguous=set()
        for field in fields:
            if not isinstance(field,dict):continue
            key=BUSINESS.get(field.get('business_key'))
            if not key and field.get('semantic')=='planned_store':key='planned_store'
            if not key or field.get('in_category') is False or field.get('visible') is False or field.get('enabled') is False:continue
            value=values.get(field.get('id'))
            if not nonempty(value):continue
            if key in recognized:ambiguous.add(key);continue
            kind=field.get('kind');valid=False
            if kind in ('text','textarea'):valid=isinstance(value,str)
            elif kind=='number':valid=type(value) in (int,float) and math.isfinite(value)
            elif kind in ('checkbox','boolean'):valid=type(value) is bool
            elif kind in ('date','datetime'):valid=timestamp(value,date_allowed=kind=='date') is not None
            elif kind=='select':valid=isinstance(value,(str,int,float,bool)) and any(type(value) is type(option) and value==option for option in field.get('options',[]))
            elif kind=='multiselect':valid=isinstance(value,list) and all(any(type(v) is type(o) and v==o for o in field.get('options',[])) for v in value)
            elif kind=='interface' and key=='planned_store':valid=isinstance(value,dict) and isinstance(value.get('name'),str) or isinstance(value,list) and all(isinstance(v,dict) and isinstance(v.get('name'),str) for v in value)
            if key=='planned_visit_at':valid=valid and timestamp(value) is not None
            if not valid:
                reasons.append(dict(kind='invalid_frozen_value',id=fact['id'],field_id=field.get('id'),reason='值不符合本次冻结类型/原选项，不借当前配置改写历史'));continue
            if kind=='interface':value='、'.join(v['name'] for v in value) if isinstance(value,list) else value['name']
            recognized[key]=deepcopy(value);sources[key]=dict(field_id=field.get('id'),label=field.get('label'),revision=field.get('revision'),kind=kind,options=deepcopy(field.get('options',[])),call_id=fact.get('call_id') or fact['id'],saved_at=at.isoformat() if at else None)
        for key in ambiguous:
            recognized.pop(key,None);sources.pop(key,None);reasons.append(dict(kind='ambiguous_business_key',id=fact['id'],reason='同一冻结表单业务字段编码重复，不按位置盲选'))
        if at is None:reasons.append(dict(kind='business_time_missing',id=fact['id'],reason='已保存业务缺少可信保存/结束时间，不假用更新时间判最新'))
        return dict(at=at,status=status,values=recognized,field_sources=sources,lead=self._br_lead_category(snapshot.get('category',{}),fields))

    def _br_models(self,db,s,view,params,start,end):
        reasons=[];batches={r['id']:r for r in self._p_rows(db,'platform_batches',s)}
        tasks={r['id']:r for r in self._p_rows(db,'platform_tasks',s)}
        categories={r['id']:load(r['data']) for r in db.execute('SELECT id,data FROM categories WHERE tenant_id=?',(s['tenant_id'],))}
        current_fields={r['id']:load(r['data']) for r in db.execute('SELECT id,data FROM fields WHERE tenant_id=?',(s['tenant_id'],))}
        facts=deepcopy(self._p_call_facts(db,s));by_customer=defaultdict(list)
        for fact in facts:by_customer[fact.get('customer_id')].append(fact)
        records={}
        for row in db.execute('SELECT data FROM records WHERE tenant_id=?',(s['tenant_id'],)):
            saved=load(row['data']);records[saved['id']]=saved;records['call:'+saved['call_id']]=saved
        default=self._br_default_brand(db,s);groups={};item_map={};all_items={}
        agents={a['id']:a for a in self.list_resource(db,'agents',s)}
        owners=defaultdict(list)
        for agent in agents.values():owners[agent.get('user_id')].append(agent['id'])
        for raw in db.execute('SELECT * FROM customers WHERE tenant_id=? ORDER BY rowid',(s['tenant_id'],)):
            item=load(raw['data']);item['owner_id']=raw['owner_id'];all_items[item['id']]=item
            item['_report_agent_id']=item.get('agent_id') or (owners[raw['owner_id']][0] if len(owners[raw['owner_id']])==1 else None)
            if view=='customers':
                linked=by_customer.get(item['id'],[]);agent=agents.get(item['_report_agent_id'],{})
                source='import' if item.get('batch_id') else 'inbound' if item.get('assignment_mode')=='inbound' else 'manual'
                if params.get('source') and source!=params['source']:continue
                if params.get('batch_id') and item.get('batch_id')!=params['batch_id']:continue
                if params.get('task_id') and item.get('task_id')!=params['task_id'] and not any(f.get('task_id')==params['task_id'] for f in linked):continue
                if params.get('category_id') and item.get('category_id')!=params['category_id']:continue
                if params.get('agent_id') and item['_report_agent_id']!=params['agent_id'] and not any(f.get('agent_id')==params['agent_id'] for f in linked):continue
                if params.get('skill_id') and params['skill_id'] not in agent.get('skill_ids',[]) and not any(params['skill_id'] in f.get('skill_ids',[]) for f in linked):continue
                call_type=tasks.get(item.get('task_id'),{}).get('type') or ('inbound' if item.get('assignment_mode')=='inbound' else 'manual')
                if params.get('type') and call_type!=params['type'] and not any(f.get('type')==params['type'] for f in linked):continue
            category=categories.get(item.get('category_id'),{})
            fields=[current_fields[r['field_id']] for r in category.get('refs',[]) if r.get('field_id') in current_fields]
            frozen=[f.get('snapshot',{}) for f in by_customer.get(item['id'],[]) if isinstance(f.get('snapshot'),dict)]
            lead=self._br_lead_category(category,fields) or any(self._br_lead_category(f.get('category',{}),f.get('fields',[])) for f in frozen)
            if view=='leads' and not lead:
                reasons.append(dict(kind='non_lead_source',id=item['id'],reason='不是明确LEAD/购车语义来源，不将售后活动计作缺编码线索'));continue
            record=json_get(db,'platform_operations',item['dcc_record_id'],s['tenant_id']) if item.get('dcc_record_id') else None
            brand=self._br_brand(item,batches,record,default)
            if brand is None:
                reasons.append(dict(kind='brand_scope_invalid',id=item['id'],reason='品牌来源类型不明确，不能跨品牌合并'));continue
            if view=='customers' and params.get('brand_code') and params['brand_code']!=brand:continue
            code=item.get('lead_code') if isinstance(item.get('lead_code'),str) and item['lead_code'].strip() else ''
            imported_at=timestamp(item.get('created_at'))
            phone=phone_identity(item.get('phone'))
            if view=='customers' and not phone:
                reasons.append(dict(kind='phone_scope_invalid',id=item['id'],reason='客户档案缺少可确认的原始号码，不创建同号档案'));continue
            if view=='customers' and (imported_at is None or start and imported_at<start or end and imported_at>end):
                if imported_at is None:reasons.append(dict(kind='import_time_missing',id=item['id'],reason='来源缺导入时间，不用更新时间填补'))
                continue
            identity=[s['tenant_id'],brand,'code' if code else 'missing',code or item['id']] if view=='leads' else [s['tenant_id'],default,phone]
            id=('lead:' if view=='leads' else 'customer:')+digest(identity)[:32]
            group=groups.setdefault(id,dict(id=id,name=item.get('name',''),phone=item.get('phone',''),lead_code=code,brand_code=brand,brand_scope=brand,
                items=[],calls=[],first_imported_at=None,time_incomplete=False,values={},field_sources={},saved=[]))
            group['items'].append(item);item_map[item['id']]=group
        # Strict identities are established before source/agent/task filters, preserving cohorts.
        for group in groups.values():
            times=[timestamp(i.get('created_at')) for i in group['items']];known=[t for t in times if t]
            group['first_imported_at']=min(known) if known else None;group['time_incomplete']=len(known)!=len(times)
        candidates=defaultdict(list)
        for fact in facts:
            target=None;customer_id=fact.get('customer_id')
            if customer_id:
                target=item_map.get(customer_id);item=all_items.get(customer_id)
                if target is None:
                    if customer_id not in all_items:reasons.append(dict(kind='call_association',id=fact['id'],reason='明确客户ID不在当前授权来源内，不能转按电话或编码补配'))
                    continue
                if fact.get('phone') and (phone_identity(fact['phone']) or fact['phone'])!=(phone_identity(item.get('phone')) or item.get('phone')):
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='稳定客户关联与原始号码冲突，不按最近同号盲配'));continue
                if fact.get('batch_id') and item.get('batch_id') and fact['batch_id']!=item['batch_id']:
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='稳定客户关联与原批次冲突，不跨批次统计'));continue
            elif view=='leads':
                code=fact.get('lead_code');brand=fact.get('brand_code') or default
                matches=[g for g in groups.values() if isinstance(code,str) and code.strip() and g['lead_code']==code and g['brand_scope']==brand]
                if len(matches)==1:target=matches[0]
                else:
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='缺少可唯一确认的客户/精确线索品牌关联，排除未关联通次'));continue
            else:
                phone=phone_identity(fact.get('phone'))
                if not phone:
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='无明确客户且原始号码无效，不创建客户通次'));continue
                matches=[g for g in groups.values() if phone_identity(g['phone'])==phone]
                if len(matches)==1:target=matches[0]
                elif not matches:
                    if any(phone_identity(i.get('phone'))==phone for i in all_items.values()):continue
                    at=timestamp(fact.get('started_at'))
                    if at is None or start and at<start or end and at>end:continue
                    id='customer:'+digest([s['tenant_id'],default,phone])[:32]
                    target=groups.setdefault(id,dict(id=id,name=fact.get('customer_name','未知客户'),phone=fact['phone'],lead_code='',brand_code=default,brand_scope=default,items=[],calls=[],first_imported_at=at,time_incomplete=False,values={},field_sources={},saved=[]))
            if not target:continue
            if view=='leads':
                explicit_code=fact.get('lead_code')
                if explicit_code is not None and not isinstance(explicit_code,str) or isinstance(explicit_code,str) and explicit_code.strip() and explicit_code!=target['lead_code']:
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='通次显式线索编码与关联来源冲突，不按电话或关联单号代替'));continue
                if fact.get('brand_code') and fact['brand_code']!=target['brand_scope']:
                    reasons.append(dict(kind='call_association',id=fact['id'],reason='通次显式品牌与来源品牌冲突，不跨品牌统计'));continue
            key=fact.get('call_id') or fact.get('id')
            if not isinstance(key,str) or not key:
                reasons.append(dict(kind='call_identity',id=fact.get('id'),reason='缺少稳定通次标识，不补造实际通次'));continue
            fact['_group_id']=target['id'];candidates[key].append(fact)
        for identity,versions in candidates.items():
            if len({f['_group_id'] for f in versions})!=1:
                reasons.append(dict(kind='call_identity',id=identity,reason='同一稳定通次关联多个档案/线索，保留待核不重复计数'));continue
            fact=max(versions,key=lambda f:(timestamp(f.get('saved_at')) or timestamp(f.get('ended_at')) or timestamp(f.get('started_at')) or datetime.min.replace(tzinfo=TZ),f.get('revision',0),f['id']))
            group=groups[fact['_group_id']];fact['_business']=self._br_saved(fact,records,reasons);group['calls'].append(fact)
        result=[]
        for group in groups.values():
            first=group['first_imported_at']
            if first is None:
                reasons.append(dict(kind='cohort_time_missing',id=group['id'],reason='全部来源缺首导入时间，线索cohort排除且不回退更新时间'));continue
            if view=='leads' and (start and first<start or end and first>end):continue
            saved=[f for f in group['calls'] if f.get('business_saved') is True and f.get('_business') is not None]
            timeline=sorted((f for f in saved if f['_business'] and f['_business']['at'] and (view!='leads' or f['_business']['lead'])),key=lambda f:(f['_business']['at'],f.get('revision',0),f['id']))
            state='pending'
            for fact in timeline:
                business=fact['_business']
                if business['status'] in ('completed','continue'):state='completed' if business['status']=='completed' else 'pending'
                for key,value in business['values'].items():group['values'][key]=deepcopy(value);group['field_sources'][key]=deepcopy(business['field_sources'][key])
            group.update(saved=saved,status=state,assigned=any(i.get('task_id') or i.get('_report_agent_id') or i.get('assignment_mode') in ('agent','predictive','ivr','task') for i in group['items']),contacted=bool(group['calls']),connected=any(f.get('answered') is True for f in group['calls']))
            result.append(group)
        return result,reasons,dict(tasks=tasks,batches=batches,fields=current_fields,categories=categories,all_items=all_items,facts=facts)

    def _br_matches(self,group,params,context,plan_start,plan_end):
        items=group['items'];calls=group['calls'];tasks=context['tasks'];batches=context['batches']
        for key in ('task_id','batch_id','category_id','agent_id','skill_id','type'):
            value=params.get(key)
            if not value:continue
            if key=='task_id':matched=any(i.get(key)==value for i in items) or any(f.get(key)==value for f in calls)
            elif key=='batch_id':matched=any(i.get(key)==value for i in items) or any(f.get(key)==value for f in calls)
            elif key=='category_id':matched=any(i.get(key)==value for i in items) or any(f.get(key)==value or f.get('snapshot',{}).get('category',{}).get('id')==value for f in calls)
            elif key=='agent_id':matched=any(i.get('_report_agent_id')==value for i in items) or any(f.get('agent_id')==value for f in calls)
            elif key=='skill_id':matched=any(value in f.get('skill_ids',[]) for f in calls) or any(value in context['agents'].get(i.get('_report_agent_id'),{}).get('skill_ids',[]) for i in items)
            else:matched=any((tasks.get(i.get('task_id'),{}).get('type') or ('inbound' if i.get('assignment_mode')=='inbound' else 'manual'))==value for i in items) or any(f.get('type')==value for f in calls)
            if not matched:return False
        if params.get('source'):
            sources={'import' if i.get('batch_id') else 'inbound' if i.get('assignment_mode')=='inbound' else 'manual' for i in items}
            if not items:sources.add('inbound' if any(f.get('direction')=='inbound' or f.get('type')=='inbound' for f in calls) else 'manual')
            if params['source'] not in sources:return False
        if params.get('status') and params['status']!=group['status']:return False
        if params.get('brand_code') and params['brand_code']!=group['brand_scope']:return False
        if params.get('q'):
            parts=[group['name'],group['phone'],group['lead_code'],group['brand_scope']]
            parts.extend(str(i.get(k,'')) for i in items for k in ('name','phone','lead_code','external_document_id'))
            parts.extend(tasks.get(i.get('task_id'),{}).get('name','')+' '+batches.get(i.get('batch_id'),{}).get('name','') for i in items)
            if params['q'].casefold() not in ' '.join(parts).casefold():return False
        for key in LABELS:
            if key=='planned_visit_at':continue
            if params.get(key) not in (None,''):
                actual=token(group['values'].get(key))
                if key=='planned_store':
                    if params[key].casefold() not in actual.casefold():return False
                elif actual!=params[key]:return False
        if plan_start or plan_end:
            at=timestamp(group['values'].get('planned_visit_at'))
            if at is None or plan_start and at<plan_start or plan_end and at>plan_end:return False
        return True

    def _br_public(self,group,view):
        items=group['items'];calls=group['calls'];values=deepcopy(group['values'])
        id=group['id']
        return dict(id=id,report_row_id=id,name=group['name'],phone=group['phone'],lead_code=group['lead_code'],brand_code=group['brand_scope'],
            first_imported_at=group['first_imported_at'].isoformat(),source_count=len(items),customer_ids=[i['id'] for i in items],
            call_count=len(calls),saved_count=len(group['saved']),status=group['status'],assigned=group['assigned'],contacted=group['contacted'],connected=group['connected'],
            intention_recorded=nonempty(values.get('intention_level')),visit_intended=values.get('visit_intention')=='有意向',test_drive_intended=values.get('test_drive_intention')=='有意向',
            planned_visit=timestamp(values.get('planned_visit_at')) is not None,time_incomplete=group['time_incomplete'],field_sources=deepcopy(group['field_sources']),
            task_ids=sorted({i['task_id'] for i in items if i.get('task_id')}|{f['task_id'] for f in calls if f.get('task_id')}),batch_ids=sorted({i['batch_id'] for i in items if i.get('batch_id')}),
            row_drill=dict(view=view,filters=dict(report_row_id=id,drill='calls')),simulation=True,**values)

    def _br_call_public(self,fact):
        keys=('id','call_id','customer_id','customer_name','phone','task_id','batch_id','category_id','agent_id','user_id','skill_ids','type','direction','started_at','answered_at','ended_at','answered','result','duration_seconds','business_saved','business_result','record_id','revision')
        result={k:deepcopy(fact[k]) for k in keys if k in fact};result['call_id']=fact.get('call_id') or fact['id']
        business=fact.get('_business')
        if business:result.update(deepcopy(business['values']),field_sources=deepcopy(business['field_sources']))
        return result

    def _p_report(self,db,s,view,params,export=False):
        if view not in ('leads','customers'):return super()._p_report(db,s,view,params,export)
        s=self._resource_context(db,s);require_operator(s)
        if not isinstance(params,dict):fail('报表筛选须为对象')
        if set(params)-BASE-EXTRA:fail('报表含未注册筛选，不会静默忽略','UNKNOWN_REPORT_FILTER',422,dict(fields=sorted(set(params)-BASE-EXTRA)))
        params=deepcopy(params)
        for key in (BASE|EXTRA)-{'page','page_size'}:
            if key in params and params[key] is not None and not isinstance(params[key],str):fail('报表筛选值须为文本','INVALID_REPORT_FILTER',422,dict(field=key))
            if isinstance(params.get(key),str) and len(params[key])>500:fail('报表筛选长度超限')
        if params.get('type') and params['type'] not in KINDS:fail('通话类型不正确','INVALID_REPORT_FILTER',422)
        if params.get('source') and params['source'] not in ('import','manual','inbound'):fail('来源不正确','INVALID_REPORT_FILTER',422)
        if params.get('status') and params['status'] not in ('pending','completed'):fail('处理状态不正确','INVALID_REPORT_FILTER',422)
        period,start,end,plan_start,plan_end=self._br_dates(params)
        groups,reasons,context=self._br_models(db,s,view,params,start,end)
        context['agents']={a['id']:a for a in self.list_resource(db,'agents',s)}
        # Build filter choices before selecting business values so historical options remain selectable.
        choices={key:{} for key in LABELS if key!='planned_visit_at'}
        for field in context['fields'].values():
            key=BUSINESS.get(field.get('business_key'))
            if key in choices:
                for option in field.get('options',[]):
                    if isinstance(option,(str,int,float,bool)):choices[key][token(option)]=dict(value=token(option),label=token(option))
        for group in groups:
            for key,source in group['field_sources'].items():
                if key in choices:
                    for option in source.get('options',[]):choices[key][token(option)]=dict(value=token(option),label=token(option))
            for key,value in group['values'].items():
                if key in choices:choices[key][token(value)]=dict(value=token(value),label=token(value))
        selected=[g for g in groups if self._br_matches(g,params,context,plan_start,plan_end)]
        row_id=params.get('report_row_id')
        if row_id:selected=[g for g in selected if g['id']==row_id]
        rows=[self._br_public(g,view) for g in selected]
        facts={f.get('call_id') or f['id']:f for g in selected for f in g['calls']};all_calls=list(facts.values())
        sources={i['id']:i for g in selected for i in g['items']}
        metrics={};sets={}
        def metric(key,label,items):
            metrics[key]=dict(label=label,value=len(items));sets[key]=items
        metric('leads' if view=='leads' else 'customers','线索数' if view=='leads' else '客户档案数',rows)
        source_rows=[{k:deepcopy(i[k]) for k in ('id','name','phone','category_id','batch_id','task_id','lead_code','external_document_id','created_at','status') if k in i} for i in sources.values()]
        metric('total','来源条数',source_rows)
        for key,label in [('assigned','已分配'),('contacted','已联系'),('connected','已接通'),('intention_recorded','意向已记录'),('visit_intended','有到店意向'),('test_drive_intended','有试驾意向'),('planned_visit','计划到店')]:metric(key,label,[r for r in rows if r[key]])
        metric('completed','已完成',[r for r in rows if r['status']=='completed']);metric('pending','待跟进',[r for r in rows if r['status']=='pending'])
        metric('calls','实际通次',[self._br_call_public(f) for f in all_calls]);metric('saved','已保存跟进',[self._br_call_public(f) for f in all_calls if f.get('business_saved') is True and f.get('_business') is not None])
        if view=='leads':metric('missing_code','缺线索编码',[r for r in rows if not r['lead_code']])
        distributions={};distribution_sets={}
        for field in ('lead_level','intention_level','visit_intention','test_drive_intention','planned_store'):
            catalog=[]
            for group in groups:
                if field in group['values'] and nonempty(group['values'][field]):catalog.append(group['values'][field])
                catalog.extend(group['field_sources'].get(field,{}).get('options',[]))
            for definition in context['fields'].values():
                if BUSINESS.get(definition.get('business_key'))==field:catalog.extend(definition.get('options',[]))
            values={(type(v).__name__,token(v)):v for v in catalog if isinstance(v,(str,int,float,bool)) and nonempty(v)}
            distributions[field]=[]
            for _,value in sorted(values.items()):
                key=token(value)
                drill='distribution:'+field+':'+digest([type(value).__name__,value])[:16]
                matched=[r for r in rows if field in r and type(r[field]) is type(value) and r[field]==value]
                distribution_sets[drill]=matched;distributions[field].append(dict(value=deepcopy(value),label=key,count=len(matched),drill=drill))
        drill=params.get('drill') or ''
        if drill and drill not in sets and drill not in distribution_sets:fail('指标明细不属于本报表注册口径','INVALID_REPORT_DRILL',422)
        items=(sets.get(drill) if drill in sets else distribution_sets.get(drill)) if drill else rows
        call_columns=[dict(key=k,label=l) for k,l in [('call_id','通次编号'),('customer_name','客户名称'),('phone','号码'),('type','通话类型'),('started_at','开始时间'),('ended_at','结束时间'),('answered','是否接通'),('result','通话结果'),('business_saved','业务已保存'),('business_result','已保存处理结果')]]
        row_columns=[dict(key=k,label=l) for k,l in [('name','客户/线索'),('phone','号码'),('lead_code','线索编码'),('brand_code','品牌范围'),('first_imported_at','首导入时间'),('source_count','来源条数'),('call_count','实际通次'),('saved_count','已保存跟进'),('status','最新已保存处理状态')]]
        columns=call_columns if drill in ('calls','saved') else [dict(key=k,label=l) for k,l in [('name','客户名称'),('phone','号码'),('lead_code','线索编码'),('external_document_id','关联单号'),('created_at','导入时间')]] if drill=='total' else row_columns
        columns=columns+[dict(key=k,label=l) for k,l in LABELS.items()] if drill!='total' else columns
        result=dict(items=items,total=len(items),page=1,page_size=len(items)) if export else paginate(items,params)
        extra_filters=[dict(key=k,label=LABELS[k]+('（包含）' if k=='planned_store' else ''),type='text' if k=='planned_store' else 'select',options=sorted(v.values(),key=lambda o:o['label'])) for k,v in choices.items()]
        extra_filters += [dict(key='planned_visit_from',label='计划到店开始',type='date'),dict(key='planned_visit_to',label='计划到店结束',type='date'),
            dict(key='brand_code',label='品牌范围',type='select',options=[dict(value=v,label=v) for v in sorted({g['brand_scope'] for g in groups})]),
            dict(key='source',label='来源',type='select',options=[dict(value=v,label=l) for v,l in [('import','导入'),('manual','手工'),('inbound','呼入')]]),
            dict(key='status',label='处理状态',type='select',options=[dict(value='pending',label='待跟进'),dict(value='completed',label='已完成')]),
            dict(key='category_id',label='业务分类',type='select',options=[dict(value=id,label=c.get('name',id)) for id,c in context['categories'].items()])]
        resolved={k:v for k,v in params.items() if k not in ('page','page_size')};resolved['period']=period
        if start and not resolved.get('from'):resolved['from']=start.date().isoformat()
        if end and not resolved.get('to'):resolved['to']=end.date().isoformat()
        definition=('线索按当前租户、品牌范围及精确原线索编码聚合；缺编码逐条保留，不用电话或关联单号替代；日期按全部可见来源首导入时间，重复推送不算新线索。' if view=='leads' else '客户按当前租户/供应商品牌范围的规范化号码建档；日期先筛每条来源的导入时间，再按号码汇集；无来源的通次档案用明确开始时间，不按更新时间补日期。')+' 处理状态仅取最新明确已保存结果；业务字段按本次冻结类型/原选项逐字段最新非空值，未保存草稿不计。到店/试驾意向仅“有意向”；计划到店是有效计划日期，不代表实际到店或试驾。所有筛选、指标、行穿透及导出基于相同授权集合。'
        result.update(summary=metrics,columns=columns,view=view,drill=drill,filters=resolved,extra_filters=extra_filters,definition=definition,distributions=distributions,reasons=reasons,excluded_count=len(reasons),simulation=True)
        return result
