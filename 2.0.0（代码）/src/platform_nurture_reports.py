"""Cultivation reports over tenant-scoped, persisted business facts."""
from collections import defaultdict
from datetime import date, datetime, timedelta

try:
    from .platform_common import TZ, fail
except ImportError:
    from platform_common import TZ, fail


CHANNELS = {'人工外呼': 'dailyManual', '预外呼': 'dailyPredictive', 'AI 外呼': 'dailyAI'}
NURTURE = {*CHANNELS, '企微培育'}
RATES = {key+'Rate': (key+'Connected',key) for key in CHANNELS.values()}
KEYS = ('dailyEntered','dailyTasks','dailyRounds','dailySubmitted','dailySuccess','dailyFailed',
        'dailyManual','dailyManualConnected','dailyManualRate','dailyPredictive','dailyPredictiveConnected',
        'dailyPredictiveRate','dailyAI','dailyAIConnected','dailyAIRate','dailyWecom','dailyWecomSuccess')
SEAT_KEYS = ('seatDue','dailyTasks','dailyRounds','dailySuccess','dailyManual',
             'dailyManualConnected','dailyPredictive','dailyPredictiveRate','seatAverage')
INTENT = {'HIGH':'high','高':'high','高意向':'high','MID':'medium','中':'medium','中意向':'medium',
          'LOW':'low','低':'low','低意向':'low','NO_INTENT':'none','无意向':'none'}


def stamp(value):
    if not isinstance(value,str) or not value:
        return None
    try:
        d=datetime.fromisoformat(value.replace('Z','+00:00'))
        return d.replace(tzinfo=TZ) if d.tzinfo is None else d.astimezone(TZ)
    except (ValueError,OverflowError):
        return None


def day(value):
    d=stamp(value)
    return d.date().isoformat() if d else ''


def scope(tasks, user):
    return [t for t in tasks if user is None or t.get('owner_user_id')==user]


def build(tasks, receipts, params, current_user, names, valid_results):
    today=datetime.now(TZ)
    try:
        first=date.fromisoformat(params.get('from') or today.date().replace(day=1).isoformat())
        last=date.fromisoformat(params.get('to') or today.date().isoformat())
    except ValueError:
        fail('统计周期须为有效日期','INVALID_REPORT_RANGE',422)
    if not 0 <= (last-first).days <= 92:
        fail('统计周期最多 93 天','INVALID_REPORT_RANGE',422)
    dates=[(first+timedelta(days=i)).isoformat() for i in range((last-first).days+1)]
    rows={d:defaultdict(dict) for d in dates}; sum_row=defaultdict(dict)
    seat_rows=defaultdict(lambda:defaultdict(dict))
    total_seat=defaultdict(dict)
    categories=defaultdict(list)
    by_task=defaultdict(list)
    selected={}
    visible_tasks=scope(tasks,current_user)
    visible={t['id'] for t in visible_tasks}
    call_mode=params.get('mode')
    has_filter=any(params.get(k) for k in ('category_id','rule_id','batch_id'))
    for task in tasks:
        if has_filter and any(params.get(key) and str(value)!=params[key] for key,value in (
            ('category_id',task.get('category_id')),('rule_id',(task.get('bound_versions') or {}).get('assignment_rule_id')),
            ('batch_id',task.get('batch_id')))):
            continue
        if not call_mode or task.get('initial_channel',task.get('channel'))==call_mode:
            selected[task['id']]=task
    for rec in receipts:
        if rec.get('task_id') in selected and rec.get('request_id') and rec.get('target_id') and rec.get('round_id'):
            by_task[rec['task_id']].append(rec)

    def daily(when,key,identity,item):
        if when in rows:
            rows[when][key][identity]=item
            sum_row[key][identity]=item

    def seat(account,when,key,identity,item,current=False):
        if not account or (not current and when not in rows) or (current_user is not None and account!=current_user):
            return
        seat_rows[account][key][identity]=item
        total_seat[key][identity]=item
        task_id=item['task_id']
        if not current:
            seat_rows[account]['dailyTasks'][task_id]=item
            total_seat['dailyTasks'][task_id]=item

    for tid,task in selected.items():
        start=day(task.get('created_at'))
        direct=task.get('initial_channel',task.get('channel'))=='直接下发'
        visits={}
        for visit in [*task.get('followups',[]),*task.get('ai_completed_rounds',[])]:
            rid=visit.get('round_id'); when=stamp(visit.get('submitted_at'))
            if rid and when and visit.get('task_id',tid)==tid:
                former=visits.get(rid)
                if former is None or when>stamp(former['submitted_at']):
                    visits[rid]=visit
        we_events=defaultdict(dict)
        for row in task.get('wecom_round_events',[]):
            if row.get('round_id') and row.get('kind') in ('enter','push') and day(row.get('at')):
                rid=row['round_id']; kind=row['kind']; when=day(row['at'])
                values=we_events[rid]
                values[kind]=min(when,values.get(kind,when))
        calls={}
        for call in task.get('calls',[]):
            ident=call.get('call_id'); rid=call.get('round_id'); mode=call.get('call_mode')
            when=day(call.get('at'))
            if ident and rid and mode in CHANNELS and when and not call.get('parent_predictive_call_id') and not call.get('transferred_from_predictive'):
                calls.setdefault((rid,ident),call)
        entry='' if direct else start if task.get('initial_channel') in NURTURE else min(
            [day(v.get('submitted_at')) for v in visits.values() if v.get('channel') in NURTURE]+
            [day(c['at']) for c in calls.values()]+[w for entry in we_events.values() for w in entry.values()],default='')
        latest=max(visits.values(),key=lambda v:(v.get('round_number') or 0,stamp(v['submitted_at'])),default={})
        facts=latest.get('values') or {}
        intent=INTENT.get(facts.get('stat_intent')) if isinstance(facts.get('stat_intent'),str) else None
        if not intent and isinstance(facts.get('intentLevel'),str):
            intent=INTENT.get(facts['intentLevel'])
        result=facts.get('visitResult')
        if result=='无人接下发':
            result='无人接听下发'
        loss=('lost' if result in ('战败','阶段性战败') else 'notLost') if isinstance(result,str) and result in valid_results else None
        batch=task.get('batch_id','')
        item={'task_id':tid,'category':task.get('category_name'),'batch':batch}
        is_visible=tid in visible
        if is_visible:
            daily(start,'dailyTasks',tid,item)
            daily(entry,'dailyEntered',tid,item)
            if start in rows:
                categories[(task.get('category_id'),task.get('category_name') or '分类未记录')].append(
                  (item,bool(entry),bool(latest),intent,loss))
            for rid, when in we_events.items():
                for kind,d in when.items():
                    daily(d,'dailyWecom' if kind=='enter' else 'dailyWecomSuccess',(tid,rid),{**item,'round_id':rid})
        for rid,visit in visits.items():
            when=day(visit['submitted_at'])
            ident=(tid,rid); evidence={**item,'round_id':rid,'at':visit['submitted_at']}
            if is_visible:
                daily(when,'dailyRounds',ident,evidence)
            if visit.get('channel')!='AI 外呼':
                seat(visit.get('operator_id'),when,'dailyRounds',ident,evidence)
        for (rid,cid),call in calls.items():
            ident=(tid,rid,cid); when=day(call['at']); mode=call['call_mode']; key=CHANNELS[mode]
            result=call.get('connected')
            evidence={**item,'round_id':rid,'call_id':cid,'at':call['at']}
            if is_visible:
                daily(when,key,ident,evidence)
                if result is True:
                    daily(when,key+'Connected',ident,evidence)
            if mode!='AI 外呼':
                person=call.get('operator_id')
                seat(person,when,key,ident,evidence)
                if result is True:
                    seat(person,when,key+'Connected',ident,evidence)
                    duration=call.get('duration_seconds')
                    if type(duration) in (int,float) and duration>=0:
                        seat(person,when,'seatAverage',ident,{**evidence,'seconds':duration})
        chosen={}
        for rec in by_task[tid]:
            ident=(tid,rec['round_id'],rec['request_id'],rec.get('target_type'),rec['target_id'])
            prior=chosen.get(ident)
            if not prior or (rec.get('attempt') or 0,rec.get('result_at') or rec.get('received_at') or '') > (
                    prior.get('attempt') or 0,prior.get('result_at') or prior.get('received_at') or ''):
                chosen[ident]=rec
        for ident,rec in chosen.items():
            submit=day(rec.get('sent_at')); receipt=day(rec.get('result_at') or rec.get('received_at'))
            evidence={**item,'round_id':rec['round_id'],'request_id':rec['request_id'],'target':rec['target_id']}
            if is_visible:
                daily(submit,'dailySubmitted',ident,evidence)
                if rec['status']=='failed':
                    daily(receipt,'dailyFailed',ident,evidence)
            if rec.get('receipt_id') and rec['status'] in ('accepted','received'):
                if is_visible:
                    daily(receipt,'dailySuccess',ident,evidence)
                seat(rec.get('submitted_by'),receipt,'dailySuccess',ident,evidence)
        due=stamp(task.get('next_visit_at'))
        if (due and due<=today and task.get('status') in ('待跟进','跟进中') and
                task['round_id'] not in visits and not direct):
            seat(task.get('owner_user_id'),'', 'seatDue',tid,item,current=True)

    def values(raw,keys):
        out={}
        for key in keys:
            metric=raw.get(key,{})
            if key in RATES:
                num,denom=RATES[key]
                total=len(raw.get(denom,{}))
                out[key]=len(raw.get(num,{}))*100/total if total else None
            elif key=='seatAverage':
                out[key]=sum(v['seconds'] for v in metric.values())/len(metric) if metric else None
            else:
                out[key]=len(metric)
        return out

    def series(groups,keys):
        return [dict(id=id_,values=values(row,keys)) for id_,row in groups]

    def business(data):
        entered=[r for r in data if r[1]]; visited=[r for r in entered if r[2]]
        sent=lambda r:any(d.get('receipt_id') and d.get('status') in ('accepted','received')
                          for d in by_task[r[0]['task_id']])
        def cell(items,denominator=None):
            return dict(numerator=len(items),denominator=denominator,
                        percent=len(items)*100/denominator if denominator else None)
        return dict(tasks=cell(data),entered=cell(entered),visited=cell(visited,len(entered)),
            unvisited=cell([r for r in entered if not r[2]]),
            pendingOutcome=cell([r for r in visited if not r[3] or not r[4]]),
            intentCoverage=cell([r for r in visited if r[3]],len(visited)),
            high=cell([r for r in visited if r[3]=='high'],len(entered)) if any(r[3] for r in visited) else
                 dict(numerator=0,denominator=len(entered),percent=None),
            sent=cell([r for r in entered if sent(r)],len(entered)),
            lost=cell([r for r in visited if r[4]=='lost'],len(entered)) if any(r[4] for r in visited) else
                 dict(numerator=0,denominator=len(entered),percent=None))
    return dict(date_from=dates[0],date_to=dates[-1],scope='self' if current_user is not None else 'tenant',
        daily=dict(rows=series(rows.items(),KEYS),total=values(sum_row,KEYS)),
        seats=dict(rows=[dict(id=id_,label=names.get(id_,id_),values=values(row,SEAT_KEYS))
                         for id_,row in sorted(seat_rows.items())],total=values(total_seat,SEAT_KEYS)),
        business=[dict(id=k[0],label=k[1],**business(data)) for k,data in categories.items()]+
                 [dict(id='total',label='合计',**business(sum(categories.values(),[])))],
        categories=[dict(id=k[0],name=k[1]) for k in dict.fromkeys(
            (t.get('category_id'),t.get('category_name')) for t in visible_tasks) if k[0] and k[1]],
        rules=[dict(id=k[0],name=k[1] or k[0]) for k in dict.fromkeys(
            ((t.get('bound_versions') or {}).get('assignment_rule_id'),(t.get('bound_versions') or {}).get('assignment_rule_name'))
            for t in visible_tasks) if k[0]],
        batches=sorted({t['batch_id'] for t in visible_tasks if t.get('batch_id')}),
        evidence=dict(daily={key:list(value.values()) for key,value in sum_row.items()}))
