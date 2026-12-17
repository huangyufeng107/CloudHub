"""Local-only fixture adapter. No network, credentials, or real outbound payloads."""
from copy import deepcopy
from datetime import datetime, timezone
import re

try:
    from .platform_common import fail, ident, now, text
except ImportError:
    from platform_common import fail, ident, now, text


MODE = 'local-simulation'
SCENE = 'SIM-SCENE-NURTURE'
TARGET = 'SIM-AI-TASK-001'
PREFIX = 'AI-INTEGRATION-DEMO'
FIXTURES = {
    'connected': dict(status='已接通', duration=32, tags=['高意向']),
    'unanswered': dict(status='未接听', duration=0, tags=['未接听']),
}


class LocalAiFixtureAdapter:
    def catalog(self):
        return dict(mode=MODE, external_sent=False, scenes=[
            dict(scene_id=SCENE, name='云培育联调场景（模拟）')], tasks=[
            dict(task_id=TARGET, scene_id=SCENE, name='AI 外呼验证任务（模拟）')])

    def submit(self):
        # This is a LOCAL tracking ID. /iccai/open/pushCustomer does not
        # document an execution ID in its generic success response.
        return ident('sim-ai')

    def poll(self, execution):
        identity = {key: execution[key] for key in (
            'id', 'tenant_id', 'nurture_task_id', 'round_id', 'lead_code',
            'scene_id', 'target_task_id')}
        if not execution['pending_seen']:
            return dict(identity, final=False)
        return dict(identity, final=True, call_id='SIM-CDR-' + execution['id'],
                    **deepcopy(FIXTURES[execution['fixture']]))


class AiIntegrationDemoMixin:
    def _n_current_customer_profiles(self, db, method, route, session):
        if (not getattr(self, 'ai_integration_demo', False) or method != 'GET'
                or len(route) > 1):
            fail('客户档案接口不存在', 'NOT_FOUND', 404)
        if session['role'] not in ('ADMIN', 'SUPER'):
            fail('仅当前租户管理员可查看模拟档案', 'FORBIDDEN', 403)
        tid = session['tenant_id']
        receipts = self._n_rows(db, tid, 'intake_receipt')
        accepted = {(r.get('task_id'),r.get('lead_code'),r.get('source_app_id'))
                    for r in receipts if r.get('status')=='已建任务'}
        by_task = {}
        for receipt in receipts:
            if receipt.get('task_id') and receipt.get('status') in ('已建任务', '回流合并', '窗口关联'):
                by_task.setdefault(receipt['task_id'], []).append(receipt)
        groups={}
        def timestamp(value):
            try:
                dt=datetime.fromisoformat(value)
                return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).timestamp()
            except (ValueError,TypeError,OverflowError):
                return float('-inf')
        def normalize_phone(value):
            phone = re.sub(r'[\s()-]', '', str(value or ''))
            phone = re.sub(r'^(?:\+?86|0086)(?=1[3-9]\d{9}$)', '', phone)
            return phone if re.fullmatch(r'1[3-9]\d{9}', phone) else ''
        def last_time(values):
            stamp = max(values, key=timestamp, default=None)
            return stamp if timestamp(stamp) != float('-inf') else None
        def source_type(value):
            value = str(value or '').strip()
            if value in ('MANUAL-BATCH', 'manual', '手工导入'):
                return '手工导入'
            return '外部应用' if value and value not in ('来源未记录', '未记录', '—') else None

        for row in self._n_rows(db,tid,'nurture_task'):
            key=(row.get('id'),row.get('lead_code'),row.get('source_app_id'))
            if key not in accepted:
                continue
            phone = normalize_phone(row.get('phone'))
            if phone:
                groups.setdefault((row.get('enterprise_id'),phone),[]).append(row)

        def view(phone, tasks, detail=False):
            tasks=sorted(tasks,key=lambda t:(timestamp(t.get('created_at')),t['id']),reverse=True)
            first=tasks[0]
            followups=[];contacts=[]; task_views=[]
            delivery_by_task={}
            if detail:
                for record in self._n_rows(db,tid,'delivery_record'):
                    if record.get('sender_tenant_id')==tid:
                        delivery_by_task.setdefault(record.get('task_id'),[]).append(record)
            for task in tasks:
                visits={}
                for r in task.get('followups',()):
                    if (r.get('task_id',task['id'])!=task['id'] or not r.get('id') or
                            not isinstance(r.get('values'),dict) or not r.get('submitted_at')):
                        continue
                    visits[(r.get('round_id'),r['id'])]=r
                visits=sorted(visits.values(),key=lambda r:timestamp(r['submitted_at']),reverse=True)
                followups+=visits
                for call in task.get('calls',()):
                    if (call.get('mode') in (None, MODE) and call.get('call_mode') in ('人工外呼', '预外呼', 'AI 外呼')
                            and call.get('call_id') and call.get('round_id') and timestamp(call.get('at')) != float('-inf')
                            and all(k in call for k in ('call_status','duration_seconds'))):
                        contacts.append({k:call[k] for k in ('call_id','round_id','call_status','duration_seconds','at')})
                if detail:
                    bound=task.get('bound_versions',{})
                    rounds={v.get('round_id') for v in visits if v.get('round_id')}
                    known_rounds=rounds|{task.get('round_id')}|{f'R{x["round"]}' for x in task.get('strategy_path',()) if x.get('round')}
                    records=[r for r in delivery_by_task.get(task['id'],()) if r.get('round_id') and r['round_id'] in known_rounds]
                    delivered=[{k:r.get(k) for k in ('id','lead_code','round_id','target_id','store_code','sent_at',
                                      'template_id','template_version','fields','receipt_id')}
                               for r in records if r.get('receipt_id') and r.get('status') in ('received','accepted')]
                    states={r.get('status') for r in records}
                    delivery_state=('全部下发已确认' if records and len(delivered)==len(records) else
                        '部分下发已确认' if delivered else '下发未确认' if states else
                        task['status'] if task['status'] in ('待下发','待下发审核') else '暂无已确认下发')
                    task_views.append(dict(id=task['id'],lead_code=task['lead_code'],created_at=task.get('created_at'),
                      state=task['status'],assignment_rule_name=bound.get('assignment_rule_name'),
                      assignment_rule_version=bound.get('assignment_rule_version'),round_count=len(rounds),
                      followup_count=len(visits),followups=[{k:v.get(k) for k in ('id','round_id','channel','operator_id','submitted_at','values','field_labels')} for v in visits],
                      deliveries=delivered,delivery_state=delivery_state))
            contacts.sort(key=lambda r:timestamp(r['at']),reverse=True)
            followups.sort(key=lambda r:timestamp(r['submitted_at']),reverse=True)
            latest=followups[0] if followups and timestamp(followups[0]['submitted_at'])!=float('-inf') else None
            ambiguous=bool(latest and len(followups)>1 and timestamp(latest['submitted_at'])==timestamp(followups[1]['submitted_at']))
            latest_summary=None
            if latest and not ambiguous:
                v=latest['values']
                latest_summary=dict(at=latest['submitted_at'],intent=v.get('intentLevel'),series=v.get('intentCar'),store=v.get('intentStore'))
            intakes = [r for task in tasks for r in by_task.get(task['id'], ())
                       if normalize_phone(r.get('phone')) == phone]
            lead_codes = sorted({r['lead_code'] for r in intakes if r.get('lead_code')})
            batch_ids = {r['batch_id'] for r in intakes if r.get('batch_id')}
            dated_sources = [(timestamp(r.get('received_at')), source_type(r.get('source_app_id')))
                             for r in intakes]
            latest_source = max((at for at, kind in dated_sources if kind), default=float('-inf'))
            source_types = {kind for at, kind in dated_sources if kind and at == latest_source}
            recent_at = contacts[0]['at'] if contacts else None
            recent_statuses = {r['call_status'] for r in contacts if timestamp(r['at']) == timestamp(recent_at)}
            updated_at = last_time([*(t.get('updated_at') or t.get('created_at') for t in tasks),
                                    *(r.get('received_at') for r in intakes),
                                    *(r.get('submitted_at') for r in followups), recent_at])
            visit_result = latest['values'].get('visitResult') or latest['values'].get('result') if latest and not ambiguous else None
            result=dict(id=first['id'],lead_code=first['lead_code'],lead_codes=lead_codes,
                        external_lead_count=len(lead_codes),import_batch_count=len(batch_ids),
                        recent_source_type=next(iter(source_types)) if len(source_types)==1 and latest_source!=float('-inf') else None,
                        call_count=len({r['call_id'] for r in contacts}),updated_at=updated_at,
                        latest_followup_result='待核对' if ambiguous else visit_result,
                       name=first['name'],phone=phone,source=first['source_app_id'],status=first['status'],round_id=first['round_id'],
                       created_at=first['created_at'],task_count=len(tasks),latest_followup=latest_summary,followup_time_ambiguous=ambiguous,
                       last_contact_at=recent_at,last_contact_status=next(iter(recent_statuses)) if len(recent_statuses)==1 else '结果待核' if contacts else None)
            if detail:
                result.update(tasks=task_views,contacts=contacts)
            return result

        if route:
            for (_,phone),tasks in groups.items():
                if any(t['id']==route[0] for t in tasks):
                    return 200, dict(profile=view(phone,tasks,True))
            fail('客户档案不存在或不属于当前租户', 'NOT_FOUND', 404)
        rows=[view(phone,tasks) for (_,phone),tasks in groups.items()]
        rows.sort(key=lambda r:(timestamp(r['updated_at']),r['id']),reverse=True)
        return 200, dict(items=rows,total=len(rows))

    def _n_ai_demo(self, db, method, route, body, session):
        if not getattr(self, 'ai_integration_demo', False):
            fail('未启用本地 AI 外呼验证', 'NOT_FOUND', 404)
        if session['role'] not in ('ADMIN', 'SUPER'):
            fail('仅当前租户管理员可运行模拟验证', 'FORBIDDEN', 403)
        tid = session['tenant_id']
        adapter = LocalAiFixtureAdapter()
        if route == ['catalog'] and method == 'GET':
            row = self._n_get(db, tid, 'ai_integration_catalog', 'simulation', required=False)
            if row is None:
                row = self._n_put(db, tid, 'ai_integration_catalog', {'id':'simulation', 'catalog':adapter.catalog()})
            return 200, row['catalog']
        if route == ['leads'] and method == 'POST':
            if body:
                fail('只能自动生成演示数据，不接收姓名或号码', 'DEMO_INPUT_ONLY', 422)
            return 201, self._n_create_ai_demo_lead(db, session)
        if len(route) != 2 or method != 'POST':
            fail('模拟 AI 外呼接口不存在', 'NOT_FOUND', 404)
        verb, task_id = route
        if verb not in ('dispatch', 'poll'):
            fail('模拟 AI 外呼接口不存在', 'NOT_FOUND', 404)
        task = self._n_get(db, tid, 'nurture_task', task_id)
        if task.get('source_app_id') != PREFIX or not task.get('ai_outbound_demo'):
            fail('只允许处理此入口生成的模拟线索', 'NOT_FOUND', 404)
        if verb == 'dispatch':
            return self._n_demo_dispatch(db, tid, task, body, adapter)
        return 200, self._n_demo_poll(db, session, task, body, adapter)

    def _n_create_ai_demo_lead(self, db, session):
        tid = session['tenant_id']
        rule = self._n_get(db, tid, 'assignment-rules', PREFIX, required=False)
        if not rule:
            # Dedicated copies: keep existing assignment rules and templates unchanged.
            delivery = self._n_get(db, tid, 'delivery-templates', 'TW-DELIVERY-001')
            delivery.update(id=PREFIX, name='AI 外呼验证专用下发模板', version='1.0')
            # Explicit mock criteria, independent of changes to the seeded rule.
            delivery['channels'] = dict(intent=dict(
                ai=dict(criteria=[dict(field='ai.callStatus', operator='equal', value='已接通'),
                                  dict(field='ai.tag', operator='in', values=['高意向'])],
                        delivery_fields=[
                            dict(field_key='ai.duration', target_field='AI通话秒数', required=True),
                        ]),
                audit_enabled=True, target_type='internalTenant'))
            self._n_put(db, tid, 'delivery-templates', delivery)
            template = self._n_get(db, tid, 'nurture-templates', 'TW-NURTURE-001')
            template.update(id=PREFIX, name='AI 外呼验证专用培育策略', version='1.0',
                            delivery_template_id=PREFIX, delivery_template_version='1.0',
                            rules=[dict(id='SIM-ROOT', name='首轮模拟 AI 外呼', fallback=True,
                                conditions=[], actions=['AI 外呼'], children=[
                                    dict(id='SIM-RETRY', name='未命中下发再培育一次',
                                         fallback=True, conditions=[], actions=['AI 外呼'], children=[])])])
            self._n_put(db, tid, 'nurture-templates', template)
            rule = self._n_get(db, tid, 'assignment-rules', 'TW-RULE-001')
            rule.update(id=PREFIX, name='AI 外呼验证专用分配规则', version='1.0',
                        in_transit_filter=False, enabled=True, status='enabled')
            rule['cleaning'].update(nurture_template_id=PREFIX, nurture_template_version='1.0',
                                    delivery_template_id=PREFIX, delivery_template_version='1.0')
            self._n_put(db, tid, 'assignment-rules', rule)
        ref = ident('synthetic-lead')
        result = self._n_intake_single(db, session, dict(source_app_id=PREFIX, request_id=ref,
            assignment_rule_id=PREFIX, batch_id='SIM-AI-DEMO',
            values=dict(hclueid=ref, name='模拟线索', phone='13900000000')), opaque_task_id=True)
        task = result['task']
        if task['status'] != '待AI外呼':
            fail('模拟配置没有产生待 AI 外呼线索', 'INVALID_DEMO_ROUTE', 409)
        task['ai_outbound_demo'] = True
        self._n_put(db, tid, 'nurture_task', task)
        return self._n_demo_view(task)

    @staticmethod
    def _n_demo_view(task, execution=None, duplicate=False):
        return dict(mode=MODE, external_sent=False, nurture_task_id=task['id'],
                    lead_code=task['lead_code'], current_round=task['round_id'],
                    status=task['status'], execution=execution, duplicate=duplicate)

    def _n_demo_dispatch(self, db, tid, task, body, adapter):
        if set(body) != {'round_id', 'scene_id', 'target_task_id', 'fixture'}:
            fail('请仅提交轮次、模拟场景、任务和用例', 'INVALID_DEMO_DISPATCH', 422)
        rid = body['round_id']
        if rid != task['round_id']:
            fail('线索已不在该轮，请勿重派历史轮次', 'AI_ROUND_CHANGED', 409)
        if body['scene_id'] != SCENE or body['target_task_id'] != TARGET:
            fail('所选模拟任务不属于该场景', 'AI_TARGET_MISMATCH', 422)
        fixture = body['fixture']
        if not isinstance(fixture, str) or fixture not in FIXTURES:
            fail('请选择已知模拟用例', 'AI_FIXTURE_UNKNOWN', 422)
        executions = task.setdefault('ai_outbound_executions', {})
        if rid in executions:
            old = executions[rid]
            if old['fixture'] != fixture:
                fail('同一轮已有执行记录，不允许更换用例重派', 'AI_ALREADY_DISPATCHED', 409)
            return 200, self._n_demo_view(task, old, duplicate=True)
        if task['status'] != '待AI外呼' or task['channel'] != 'AI 外呼':
            fail('当前状态不能派发 AI 外呼', 'AI_NOT_DISPATCHABLE', 409)
        execution = dict(id=adapter.submit(), tenant_id=tid, nurture_task_id=task['id'],
            round_id=rid, lead_code=task['lead_code'], scene_id=SCENE, target_task_id=TARGET,
            fixture=fixture, status='submitted', pending_seen=False, submitted_at=now())
        executions[rid] = execution
        task.update(status='等待AI话单', revision=task['revision']+1, updated_at=now())
        self._n_put(db, tid, 'nurture_task', task)
        return 201, self._n_demo_view(task, execution)

    def _n_demo_poll(self, db, session, task, body, adapter):
        if set(body) != {'round_id', 'execution_id'}:
            fail('只接受轮次和本地执行 ID，不接受上传话单', 'INVALID_DEMO_POLL', 422)
        rid = text(body.get('round_id', ''), '原轮次', 80)
        xid = text(body.get('execution_id', ''), '本地执行 ID', 100)
        row = task.get('ai_outbound_executions', {}).get(rid)
        if not row or row['id'] != xid:
            fail('找不到属于该线索、该轮的执行记录', 'AI_EXECUTION_MISMATCH', 409)
        if row['status'] == 'settled':
            return self._n_demo_view(task, row, duplicate=True)
        if rid != task['round_id'] or task['status'] != '等待AI话单' or task['channel'] != 'AI 外呼':
            fail('当前轮次或状态已改变，不回写该执行结果', 'AI_ROUND_CHANGED', 409)
        result = adapter.poll(row)
        for field in ('id', 'tenant_id', 'nurture_task_id', 'round_id', 'lead_code',
                      'scene_id', 'target_task_id'):
            if result.get(field) != row[field]:
                fail('模拟话单的关联标识不一致，本轮未结算', 'AI_RESULT_MISMATCH', 409)
        stamp = now()
        if result['final'] is True:
            cdr = dict(call_id=result['call_id'], round_id=rid, round_number=task['round_number'],
                call_mode='AI 外呼', call_status=result['status'], connected=result['status'] == '已接通',
                duration_seconds=result['duration'], tags=result['tags'], at=stamp, mode=MODE,
                execution_id=xid,supplier_id='LOCAL-SIM-AI')
            task.setdefault('calls', []).append(cdr)
            for tag in result['tags']:
                task.setdefault('ai_tags', []).append(dict(task_id=task['id'], round_id=rid,
                    call_id=cdr['call_id'], tag=tag, source='模拟AI话单', created_at=stamp))
            task.setdefault('ai_completed_rounds',[]).append(dict(
                task_id=task['id'],round_id=rid,round_number=task['round_number'],
                channel='AI 外呼',operator_id=None,values={},submitted_at=stamp))
            row.update(status='settled', settled_at=stamp, call_record=cdr)
            task.update(status='待处理', pending_reason='', delivery=None)
            self._n_advance_after_round(db, session, task, 'ai', {'ai.callStatus': result['status'],
                'ai.duration': result['duration'], 'ai.tag': result['tags'], 'ai.supplier':cdr['supplier_id']})
        else:
            row.update(status='pending', pending_seen=True)
        task.update(revision=task['revision']+1, updated_at=stamp)
        self._n_put(db, session['tenant_id'], 'nurture_task', task)
        return self._n_demo_view(task, row)
