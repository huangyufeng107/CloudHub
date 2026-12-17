"""Tenant-scoped call views backed by both local business facts and CDRs."""
from collections import Counter, defaultdict
from hashlib import sha256
from urllib.parse import quote

try:
    from .platform_common import dump, fail, paginate, text
    from .platform_nurture_reports import stamp
except ImportError:
    from platform_common import dump, fail, paginate, text
    from platform_nurture_reports import stamp


CHANNEL = {'人工外呼':'manual','预外呼':'predictive','AI 外呼':'ai'}
MODE = {'cloud','manual','predictive','ivr','inbound','ai',''}
STATUS = {'connected':'已接通','unanswered':'未接听','pending':'待确认','timeout':'超时','abandoned':'放弃'}


def key(tenant, source, *identity):
    return 'CDR-'+sha256(dump([tenant,source,*identity]).encode()).hexdigest()[:32]


def answer(value):
    return value if type(value) is bool else None


def duration(value):
    return value if type(value) is int and value >= 0 else None


def callback_for(task, cdr):
    matches=[e for e in task.get('predictive_results',[]) if e.get('kind')=='predictive' and
             e.get('round_id')==cdr.get('round_id') and e.get('call_id')==cdr.get('call_id') and
             e.get('callback_id') and isinstance(e.get('navigation'),dict) and
             any(k in e['navigation'] for k in ('ivrId','ivrName','voiceNavigation')) and type(e.get('transferred')) is bool]
    if len(matches)!=1:
        return None,None
    return matches[0]['transferred'],matches[0]['callback_id']


def media_of(legacy_fact):
    media=legacy_fact.get('media') or {}
    if media.get('status')=='synthetic' and media.get('synthetic') is True:
        return dict(status='synthetic',label='本地合成提示音，不是客户录音',
                    url='/api/platform/call-records/'+quote(legacy_fact['id'],safe='')+'/recording')
    return dict(status='unavailable',label='没有可核验录音或转写',url=None)


def project(session, nurture, legacy, people):
    user=session['user_id']; tenant=session['tenant_id']; manager=session['role'] in ('SUPER','ADMIN')
    rows=[]; joins=defaultdict(list)
    for task in nurture:
        if task.get('ai_outbound_demo') and not manager:
            continue
        targets={f'R{step["round"]}':step['predictive_task_id'] for step in task.get('strategy_path',[]) if step.get('round') and step.get('predictive_task_id')}
        count=Counter((c.get('round_id'),c.get('call_id')) for c in task.get('calls',[]))
        for call in task.get('calls',[]):
            rid=call.get('round_id'); cid=call.get('call_id'); kind=CHANNEL.get(call.get('call_mode'))
            if not isinstance(rid,str) or not rid or not isinstance(cid,str) or not cid or not kind:
                continue
            actor=call.get('operator_id')
            if not manager and actor!=user:
                continue
            linked=(task['id'],rid,cid,kind)
            rowid=key(tenant,'nurture',*linked)
            if any(r['id']==rowid for r in joins[linked]):
                continue
            duplicate=count[(rid,cid)]!=1
            transfer,callback=callback_for(task,call) if kind=='predictive' and not duplicate else (None,None)
            visits=task.get('followups') or []
            followups=[r for r in visits if r.get('round_id')==rid and r.get('call_id')==cid]
            vals=followups[0].get('values',{}) if len(followups)==1 else {}
            linked_parent=call.get('parent_predictive_call_id') or call.get('predictive_call_id')
            row=dict(id=rowid, call_id=cid,mode=kind,task_id=task['id'],round_id=rid,source='nurture',predictive_task_id=targets.get(rid) if kind=='predictive' else None,
                customer=task.get('name',''),phone=task.get('phone',''), batch_id=task.get('batch_id',''),
                category=task.get('category_name',''),started_at=call.get('at'),agent=people.get(actor,''),
                operator_id=actor, call_status=call.get('call_status') or '待确认',
                customer_connected=None if duplicate else answer(call.get('connected')),
                duration_seconds=None if duplicate else duration(call.get('duration_seconds')),
                transferred_to_ai=transfer,callback_id=callback,parent_call_id=linked_parent,
                followup_result=vals.get('visitResult'),media=media_of({}),simulated=True)
            joins[linked].append(row);rows.append(row)
        if manager:
            events=task.get('predictive_results',[])
            for event in events:
                if event.get('kind')!='ai' or not event.get('call_id') or not event.get('round_id'):
                    continue
                cid=event['call_id']; rid=event['round_id']; parent=event.get('predictive_call_id')
                parents=[r for r in events if r.get('kind')=='predictive' and r.get('round_id')==rid
                         and r.get('call_id')==parent and r.get('callback_id') and r.get('transferred') is True]
                finals=[r for r in events if r.get('kind')=='ai' and r.get('round_id')==rid
                        and r.get('predictive_call_id')==parent and r.get('call_id')]
                if not parent or len(parents)!=1 or len(finals)!=1:
                    continue
                linked=(task['id'],rid,cid,'ai')
                if joins.get(linked):
                    for existing in joins[linked]:
                        existing['parent_call_id']=parent
                        existing['result_received_at']=event.get('received_at')
                    continue
                facts=event.get('facts') or {}
                call_status=facts.get('ai.callStatus') or '待确认'
                row=dict(id=key(tenant,'nurture',*linked),call_id=cid,mode='ai',task_id=task['id'],round_id=rid,
                    source='nurture',customer=task.get('name',''),phone=task.get('phone',''),
                    batch_id=task.get('batch_id',''),category=task.get('category_name',''),
                    started_at=None,result_received_at=event.get('received_at'),agent='',operator_id=None,
                    call_status=call_status,customer_connected=True if call_status=='已接通' else
                        False if call_status in ('未接听','空号','关机','客户拒绝') else None,
                    duration_seconds=duration(facts.get('ai.duration')),transferred_to_ai=None,
                    callback_id=None,parent_call_id=parent,followup_result=None,media=media_of({}),simulated=True)
                joins[linked].append(row);rows.append(row)
    for f in legacy:
        mode=f.get('type')
        if not f.get('id') or mode not in ('manual','predictive','ivr','inbound','ai'):
            continue
        actor=f.get('user_id')
        if not manager and actor!=user:
            continue
        linked=(f.get('nurture_task_id'),f.get('round_id'),f.get('call_id'),mode)
        matches=joins.get(linked,[])
        if len(matches)==1 and matches[0]['operator_id']==actor:
            row=matches[0]
            if row['media']['status']!='synthetic' and media_of(f)['status']=='synthetic':
                row['media']=media_of(f)
            continue
        if f.get('nurture_task_id') and not manager:
            # A linked provider row must not expose another handler's record.
            continue
        rowid=key(tenant,'platform',f['id'])
        rows.append(dict(id=rowid,call_id=f.get('call_id') or f['id'],mode=mode,task_id=f.get('task_id'),
            round_id=f.get('round_id'),source='platform',customer=f.get('customer_name',''),phone=f.get('phone',''),
            batch_id=f.get('batch_id'),category=None,started_at=f.get('started_at'),agent=people.get(actor,''),
            operator_id=actor, call_status=STATUS.get(f.get('result'),f.get('result') or '待确认'),
            customer_connected=answer(f.get('customer_answered',f.get('answered'))),duration_seconds=duration(f.get('duration_seconds')),
            transferred_to_ai=None,callback_id=None,parent_call_id=None,followup_result=f.get('business_result'),
            media=media_of(f),simulated=bool(f.get('simulation') or f.get('synthetic'))))
    return rows


def response(rows, parts, params):
    if len(parts)==1:
        found=next((row for row in rows if row['id']==parts[0]),None)
        if found is None:
            fail('通话记录不存在或不在当前权限范围','NOT_FOUND',404)
        return dict(attempt=found)
    if parts:
        fail('通话记录接口不存在','NOT_FOUND',404)
    mode=params.get('mode') or ''
    if mode not in MODE:
        fail('不支持的通话方式','INVALID_CALL_MODE',422)
    q=text(params.get('q',''),'搜索词',120,required=False).casefold()
    transfer=params.get('transfer','')
    if transfer not in ('','yes','no','pending'):
        fail('不支持的转 AI 筛选','INVALID_TRANSFER_FILTER',422)
    begin=params.get('from'); end=params.get('to')
    for d in (begin,end):
        if d and (len(d)!=10 or stamp(d) is None):
            fail('日期格式应为 YYYY-MM-DD','INVALID_REPORT_RANGE',422)
    if begin and end and begin>end:
        fail('开始日期不能晚于结束日期','INVALID_REPORT_RANGE',422)

    task_id=text(params.get('task_id',''),'任务编号',160,required=False)

    def matches(row):
        if task_id and task_id not in (row['task_id'],row.get('predictive_task_id')):
            return False
        if mode=='cloud' and row['mode']=='ai' or mode not in ('','cloud') and row['mode']!=mode:
            return False
        if transfer and (row['mode']!='predictive' or row['transferred_to_ai'] is not {'yes':True,'no':False,'pending':None}[transfer]):
            return False
        if begin or end:
            ts=stamp(row['started_at'])
            if ts is None:
                return False
            day=ts.date().isoformat()
            if begin and begin>day or end and end<day:
                return False
        return not q or any(q in str(row.get(k) or '').casefold()
            for k in ('customer','phone','call_id','task_id','batch_id','agent'))
    result=[r for r in rows if matches(r)]
    result.sort(key=lambda r:((stamp(r.get('started_at')).isoformat() if stamp(r.get('started_at')) else ''),r['id']),reverse=True)
    for row in result:
        value=row.get('phone') or ''
        row['phone']=value[:3]+'****'+value[-4:] if len(value)==11 and value.isdigit() else '已隐藏' if value else ''
        row.pop('callback_id',None)
        row.pop('operator_id',None)
    return paginate(result,params)
