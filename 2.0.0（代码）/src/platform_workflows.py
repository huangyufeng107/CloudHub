"""Persistent local business workflows. No supplier, phone, or callback network I/O."""
from __future__ import annotations

from copy import deepcopy
import csv
from datetime import datetime, timedelta
import io
from itertools import chain
import re
import time
import random

try:
    from .service import Service
    from .platform_task_settings import EXTRA_FIELDS
    from .platform_common import (TZ, APIError, dump, load, now, fail, ident, text, digest,
        integer, json_get, json_put, json_rows, require_revision, require_operator, paginate)
except ImportError:
    from service import Service
    from platform_task_settings import EXTRA_FIELDS
    from platform_common import (TZ, APIError, dump, load, now, fail, ident, text, digest,
        integer, json_get, json_put, json_rows, require_revision, require_operator, paginate)

PHONE = re.compile(r'^\+?[0-9]{3,20}$')
TERMINAL = {'completed', 'terminated'}
TASK_FIELDS = {'type', 'name', 'category_id', 'group_id', 'queue_id', 'number_pool_id',
    'time_condition_id', 'ivr_flow_id', 'schedule_at', 'retry_count', 'retry_interval_seconds'} | EXTRA_FIELDS
HEADERS = {'姓名':'name','客户名称':'name','客户姓名':'name','客户称呼':'name','名称':'name','name':'name',
    '电话':'phone','手机号':'phone','手机号码':'phone','客户号码':'phone','号码':'phone','phone':'phone',
    '联系备注':'note','备注':'note','note':'note','外部单据标识':'lead_code',
    '线索编码':'lead_code','业务编码':'lead_code','lead_code':'lead_code',
    '车系编码':'series_code','series_code':'series_code','车系名称':'series_name','series_name':'series_name',
    '计划到店门店':'planned_store','门店':'planned_store','planned_store':'planned_store',
    '品牌编码':'brand_code','brand_code':'brand_code',
    '意向门店编码':'store_code','intentionstorecode':'store_code','store_code':'store_code',
    '意向门店名称':'store_name','intentionstorename':'store_name','store_name':'store_name',
    '意向车系编码':'series_code','intentionseriescode':'series_code',
    '意向车系':'series_name','intentionseries':'series_name',
    'smartcode':'smart_code','smart_code':'smart_code','留资时间':'lead_created_at','leadcreatedat':'lead_created_at','lead_created_at':'lead_created_at'}


class WorkflowMixin:
    def _p_get(self, db, table, object_id, session):
        obj = json_get(db, table, object_id, session['tenant_id'])
        if not obj:
            fail('对象不存在或不属于当前租户', 'NOT_FOUND', 404)
        return obj

    def _p_rows(self, db, table, session):
        return json_rows(db, table, session['tenant_id'])

    def _p_category(self, db, category_id, session, existing=False):
        row = db.execute('SELECT * FROM categories WHERE id=? AND tenant_id=?', (category_id, session['tenant_id'])).fetchone()
        if not row:
            fail('业务分类不存在或不属于当前租户', 'CATEGORY_REQUIRED')
        obj = load(row['data'])
        if obj.get('deleted') and not existing:
            fail('已归档分类不能用于新业务', 'CATEGORY_ARCHIVED', 409)
        if obj.get('enabled') is False and not existing:fail('已停用分类不能用于新任务或新导入','CATEGORY_DISABLED',409)
        return obj

    def _workflow_dispatch(self, db, method, p, body, params, s):
        if not p:
            return None
        root = p[0]
        if root == 'import':
            if s['role'] not in ('SUPER','ADMIN'):fail('批量客户导入仅限管理员；任务DCC导入按任务权限另行校验','FORBIDDEN',403)
            if p == ['import','preview'] and method == 'POST':
                return 200, self._p_import_preview(db, s, body)
            if len(p) == 3 and p[2] == 'commit' and method == 'POST':
                return 200, self._p_import_commit(db, s, p[1], body)
        if root == 'batches':
            require_operator(s)
            if len(p) == 1 and method == 'GET':
                return 200, self._p_batch_list(db, s, params)
            if len(p) >= 2:
                batch = self._p_get(db, 'platform_batches', p[1], s)
                if len(p) == 2 and method == 'GET':
                    return 200, dict(batch=self._p_batch_view(db, s, batch), items=self._p_batch_customers(db, s, batch['id']), total=len(batch['customer_ids']))
                if len(p) == 3 and p[2] == 'assign' and method == 'POST':
                    return 200, self._p_assign(db, s, batch, body)
        if root == 'tasks':
            require_operator(s)
            if p==['tasks','predictive-options'] and method=='GET':
                self._n_ensure_seed(db,s['tenant_id'])
                categories=[dict(id=c['id'],name=c['name']) for c in self._n_rows(db,s['tenant_id'],'subcategory') if c.get('enabled',True)]
                return 200,dict(voice_options=self._p_enterprise_voices(db,s),rule_categories=categories,simulation=True)
            if len(p) == 1 and method == 'GET':
                rows = [t for t in self._p_rows(db,'platform_tasks',s)
                        if (not params.get('q') or params['q'].casefold() in t['name'].casefold())
                        and (not params.get('type') or t['type']==params['type'])
                        and (not params.get('status') or t['status']==params['status'])]
                result=paginate(sorted(rows,key=lambda r:r['updated_at'],reverse=True),params)
                result['items']=[self._p_task_view(db,s,t) for t in result['items']]
                return 200,result
            if len(p) == 1 and method == 'POST':
                return 201, self._p_task_save(db,s,None,body)
            if len(p) >= 2:
                task = self._p_get(db,'platform_tasks',p[1],s)
                if task.get('import_source')=='rules' and len(p)>2 and p[2] in ('actions','simulate'):
                    fail('分配规则任务由培育轮次流转，本入口不启动旧名单执行','LOCKED_SOURCE',409)
                if method!='GET' and s['role']=='OPERATOR' and task['status']=='draft' and task.get('created_by')!=s['user_id']:fail('运营不能修改其他账号未发布的个人草稿','FORBIDDEN',403)
                if len(p) == 2 and method == 'GET':
                    items = [self._customer_json(db,r) for r in db.execute('SELECT * FROM customers WHERE tenant_id=?',(s['tenant_id'],)) if load(r['data']).get('task_id')==task['id']]
                    calls = [f for f in self._p_call_facts(db,s) if f.get('task_id')==task['id']]
                    return 200, dict(task=self._p_task_view(db,s,task),customers=items,calls=calls,rule_rounds=self._p_rule_predictive_rounds(db,s,task),config_records=[r for r in self._p_rows(db,'platform_config_records',s) if r.get('object_id')==task['id']])
                if len(p) == 2 and method == 'PUT':
                    return 200,self._p_task_save(db,s,task,body)
                if len(p) == 2 and method == 'DELETE':
                    if s['role'] not in ('SUPER','ADMIN'):fail('任务删除仅限管理员，运营可终止并保留历史','FORBIDDEN',403)
                    require_revision(task,body)
                    if task['status'] not in ('draft','ready') or self._p_task_facts(db,s,task['id']) or self._p_rule_predictive_rounds(db,s,task) or (task.get('dcc_managed') and self._dcc_rows(db,s,'record',task['id'])):
                        fail('只有未开始且无执行记录的任务可删除', 'TASK_IN_USE',409)
                    self._p_unassign_task(db,s,task)
                    db.execute('DELETE FROM platform_tasks WHERE id=? AND tenant_id=?',(task['id'],s['tenant_id']))
                    self.audit(db,s,'delete','tasks',task['id'],before=task)
                    return 200,dict(ok=True)
                if len(p)==3 and p[2]=='actions' and method=='POST':
                    return 200,self._p_task_action(db,s,task,body)
                if len(p)==3 and p[2]=='simulate' and method=='POST':
                    return 200,self._p_task_simulate(db,s,task,body)
        if root=='seats':
            if len(p)==1 and method=='GET':
                seats = self._p_seats(db,s)
                if s['role']=='AGENT':
                    seats=[a for a in seats if a.get('user_id')==s['user_id']]
                return 200,dict(items=seats,total=len(seats))
            if len(p)==3 and p[2]=='presence' and method=='POST':
                return 200,self._p_presence(db,s,p[1],body)
        if p==['inbound','simulate'] and method=='POST':
            require_operator(s)
            return 200,self._p_inbound(db,s,body)
        return None

    def _p_import_preview(self, db, s, body):
        category = self._p_category(db,body.get('category_id'),s)
        source = body.get('csv_text')
        if not isinstance(source,str) or not source.strip() or len(source.encode('utf-8'))>1024*1024:
            fail('请上传或粘贴非空CSV，文件不能超过1MB')
        name = text(body.get('filename','粘贴导入.csv'),'文件名',120)
        try:
            reader = csv.reader(io.StringIO(source.lstrip('\ufeff')),strict=True)
            raw_headers = next(reader)
            aliases=dict(HEADERS)
            if category.get('code_label'):aliases[category['code_label'].lower()]='lead_code'
            headers = [aliases.get(h.strip().lower()) for h in raw_headers]
            has_header='phone' in headers or bool(headers and headers[0]=='name')
            if has_header and 'phone' not in headers:fail('CSV表头须包含phone或客户号码')
            if has_header and any(h is None for h in headers):fail('CSV含未注册列，请按字段说明填写；不会静默丢弃未知数据')
            if not has_header:headers=['name','phone','note','lead_code','store_code','store_name','series_code','series_name','smart_code','lead_created_at']
            used=[h for h in headers if h]
            if len(used)!=len(set(used)):
                fail('CSV含重复业务列')
            rows,errors,seen=[],[],set()
            for line, raw in enumerate(reader if has_header else chain([raw_headers],reader),2 if has_header else 1):
                if not any(c.strip() for c in raw):continue
                if len(rows)>=2000:fail('每次最多导入2000位客户')
                data={headers[i]:(c.strip() if headers[i] in ('name','phone','note','lead_code','brand_code') else c) for i,c in enumerate(raw[:len(headers)]) if headers[i]}
                reasons=[]
                if len(raw)>len(headers): reasons.append('列数超出表头或字段说明')
                phone=re.sub(r'[\s-]','',data.get('phone',''));data['phone']=phone
                if not re.fullmatch(r'(?:1[3-9][0-9]{9}|0[0-9]{9,11})',phone): reasons.append('客户号码须为国内手机号或带区号固定电话')
                if not data.get('name') or len(data['name'])>40:reasons.append('客户称呼必填且不超过40字')
                if len(data.get('note',''))>500:reasons.append('联系备注不能超过500字')
                if category.get('code_label') and not data.get('lead_code'):reasons.append(category['code_label']+'必填')
                if len(data.get('lead_code',''))>100:reasons.append('业务编码不能超过100字')
                if phone in seen: reasons.append('同批次号码重复（保留第一条有效记录）')
                if not reasons:seen.add(phone)
                row=dict(line=line,**data,valid=not reasons,errors=reasons)
                rows.append(row)
                if reasons: errors.append(dict(line=line,phone=phone,messages=reasons))
        except (csv.Error,StopIteration) as error:
            fail('CSV格式不合法，请核对引号和列分隔符')
        if not rows: fail('没有可预览的数据行')
        preview=dict(id=ident('import'),tenant_id=s['tenant_id'],user_id=s['user_id'],filename=name,category_id=category['id'],category_revision=category['revision'],created_at=now(),expires_at=int(time.time())+1800,revision=1,total=len(rows),valid_count=sum(r['valid'] for r in rows),error_count=len(errors),rows=rows,errors=errors,columns=used,status='preview')
        json_put(db,'platform_imports',preview)
        return {k:v for k,v in preview.items() if k not in ('user_id','expires_at')}

    def _p_import_commit(self, db, s, object_id, body):
        preview=self._p_get(db,'platform_imports',object_id,s)
        if preview['user_id']!=s['user_id']: fail('不能提交其他人的预览','FORBIDDEN',403)
        if preview.get('batch_id'):
            batch=self._p_get(db,'platform_batches',preview['batch_id'],s)
            return dict(batch=self._p_batch_view(db,s,batch),imported_count=len(batch['customer_ids']),duplicate=True)
        require_revision(preview,body)
        if preview['expires_at']<int(time.time()): fail('预览已过期，请重新导入','PREVIEW_EXPIRED',409)
        category=self._p_category(db,preview['category_id'],s)
        if category['revision']!=preview['category_revision']: fail('分类已修改，请重新预览核对','REVISION_CONFLICT',409)
        if preview['error_count'] and body.get('allow_partial') is not True: fail('存在错误行，修正或明确确认仅导入有效行','IMPORT_ERRORS',422,dict(errors=preview['errors']))
        if not preview['valid_count']: fail('无有效数据，不能创建空批次')
        batch=dict(id=ident('batch'),tenant_id=s['tenant_id'],name=preview['filename'],category_id=category['id'],category_name=category['name'],created_at=now(),updated_at=now(),created_by=s['user_id'],customer_ids=[],revision=1)
        for value in preview['rows']:
            if not value['valid']: continue
            obj=dict(id=ident('customer'),name=value['name'],phone=value['phone'],category_id=category['id'],status='unassigned',assignment_mode=None,agent_id=None,task_id=None,batch_id=batch['id'],lead_code=value.get('lead_code',''),brand_code=value.get('brand_code',''),note=value.get('note',''),imported={**{key:value.get(key,'') for key in ('store_code','store_name','series_code','series_name','smart_code','lead_created_at','planned_store')},'contact_note':value.get('note','')},created_at=now(),updated_at=now())
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(obj['id'],s['tenant_id'],s['user_id'],dump(obj)))
            batch['customer_ids'].append(obj['id'])
        json_put(db,'platform_batches',batch)
        preview.update(batch_id=batch['id'],status='committed',revision=preview['revision']+1)
        json_put(db,'platform_imports',preview)
        self.audit(db,s,'import','batches',batch['id'],after=dict(filename=batch['name'],imported_count=len(batch['customer_ids']),skipped_errors=preview['error_count']))
        return dict(batch=self._p_batch_view(db,s,batch),imported_count=len(batch['customer_ids']),duplicate=False)

    def _p_batch_customers(self,db,s,bid):
        result=[]
        for row in db.execute('SELECT * FROM customers WHERE tenant_id=?',(s['tenant_id'],)):
            if load(row['data']).get('batch_id')==bid:
                item=self._customer_json(db,row);item['owner_id']=row['owner_id'];result.append(item)
        return result

    def _p_batch_view(self,db,s,batch):
        items=self._p_batch_customers(db,s,batch['id'])
        assigned=sum(x.get('assignment_mode') is not None for x in items)
        return dict(batch,total=len(items),assigned_count=assigned,pending_count=len(items)-assigned,completed_count=sum(x['status']=='completed' for x in items),status='unassigned' if not assigned else 'assigned' if assigned==len(items) else 'partial')

    def _p_batch_list(self,db,s,params):
        rows=[self._p_batch_view(db,s,b) for b in self._p_rows(db,'platform_batches',s)]
        rows=[b for b in rows if (not params.get('q') or params['q'].casefold() in b['name'].casefold()) and (not params.get('status') or b['status']==params['status'])]
        return paginate(sorted(rows,key=lambda b:b['created_at'],reverse=True),params)

    def _p_assign(self,db,s,batch,body):
        require_revision(batch,body)
        ids=body.get('customer_ids')
        if not isinstance(ids,list) or not ids or len(ids)>5000 or any(not isinstance(i,str) for i in ids) or len(ids)!=len(set(ids)):
            fail('请明确选择不重复的名单条目，不会默认分配全部')
        mode=body.get('mode')
        if mode not in ('manual','predictive','ivr'): fail('分配方式不正确')
        agent=task=None
        if mode=='manual':
            agent=self.get_resource(db,'agents',body.get('agent_id'),s,True)
        else:
            task=self._p_get(db,'platform_tasks',body.get('task_id'),s)
            if task.get('dcc_managed'):
                if task.get('import_source') in ('api','rules'):fail('该任务不能从旧名单手工分配','LOCKED_SOURCE',403)
                fail('请在本次DCC导入中确认单据号、线索编码及优先级，原名单资料与历史将保留','DCC_IMPORT_REQUIRED',409,dict(task_id=task['id'],source_customer_ids=ids))
            if task['type']!=mode or task['status'] not in ('draft','ready'): fail('任务类型不符或已执行，不能新增分配','TASK_LOCKED',409)
        selected=[]
        for cid in ids:
            row=db.execute('SELECT * FROM customers WHERE id=? AND tenant_id=?',(cid,s['tenant_id'])).fetchone()
            if not row or cid not in batch['customer_ids']: fail('选择含非本批次名单','FORBIDDEN',403)
            obj=load(row['data'])
            if obj.get('dcc_managed') or obj.get('dcc_record_id'):fail('本版DCC行不能经旧名单重分配；请使用原处理记录的合法操作','LEGACY_TASK',409)
            if obj['status']=='completed' or db.execute("SELECT 1 FROM calls WHERE customer_id=? AND phase!='saved'",(cid,)).fetchone(): fail('已完成或正在处理的名单不能重分配','CUSTOMER_BUSY',409)
            oldtask=json_get(db,'platform_tasks',obj.get('task_id'),s['tenant_id']) if obj.get('task_id') else None
            if oldtask and oldtask['status'] not in ('draft','ready','terminated'): fail('运行中或已有执行事实的任务名单不能重分配','TASK_LOCKED',409)
            if oldtask and self._p_task_facts(db,s,oldtask['id']): fail('已有执行记录的名单保留原任务','TASK_LOCKED',409)
            selected.append((row,obj))
        task_import_id=ident('assignment_import');assigned_at=now()
        for row,obj in selected:
            previous=dict(owner_id=row['owner_id'],agent_id=obj.get('agent_id'),task_id=obj.get('task_id'))
            obj.update(status='pending',assignment_mode=mode,agent_id=agent['id'] if agent else None,task_id=task['id'] if task else None,task_import_id=task_import_id,task_assigned_at=assigned_at,updated_at=assigned_at)
            owner=agent['user_id'] if agent else s['user_id']
            db.execute('UPDATE customers SET owner_id=?,data=? WHERE id=?',(owner,dump(obj),obj['id']))
            self.audit(db,s,'assign','customers',obj['id'],before=previous,after=dict(owner_id=owner,agent_id=obj['agent_id'],task_id=obj['task_id']))
        batch.update(revision=batch['revision']+1,updated_at=now());json_put(db,'platform_batches',batch)
        return dict(batch=self._p_batch_view(db,s,batch),assigned_count=len(selected))

    def _p_task_save(self,db,s,old,body):
        unknown=set(body)-TASK_FIELDS-{'revision','confirm_cleanup','save_as_draft'}
        if unknown: fail('任务含未知字段：'+','.join(sorted(unknown)))
        draft=body.get('save_as_draft',False)
        if type(draft) is not bool:fail('保存草稿须为布尔值')
        if draft and old and old['status'] not in ('draft','ready'):fail('已执行任务不能退回草稿，请复制新任务','TASK_LOCKED',409)
        if old:
            require_revision(old,body)
            if old['status'] in TERMINAL: fail('已结束任务不能改写配置，请复制新任务','TASK_LOCKED',409)
            changed_team=any(k in body and body[k]!=old.get(k) for k in ('group_id','agent_ids'))
            if changed_team and any(f.get('call_id') and f.get('phase')!='saved' for f in self._p_task_facts(db,s,old['id'])):fail('当前团队仍有通话或话后处理，不能切换接听团队','ACTIVE_CALL',409)
        value=deepcopy(old) if old else dict(id=ident('task'),tenant_id=s['tenant_id'],status='draft',created_at=now(),created_by=s['user_id'],attempts={},revision=0)
        for k in TASK_FIELDS:
            if k in body:value[k]=deepcopy(body[k])
        value['name']=text(value.get('name',''),'任务名称',80)
        if value.get('type') not in ('predictive','ivr'): fail('请选择预外呼或自动外呼')
        if old and value['type']!=old['type']: fail('任务类型不可变，请创建新任务')
        self._p_validate_task_settings(db,s,value,old)
        value['dcc_managed']=old.get('dcc_managed',False) if old else value['type']=='predictive' and value['import_source']!='rules'
        self.task_validate_configuration(db,s,value,old,body)
        value['retry_count']=integer(value.get('retry_count',0),'重呼次数',0,10)
        value['retry_interval_seconds']=integer(value.get('retry_interval_seconds',60),'重呼间隔秒数',0,86400)
        if value.get('schedule_at'):
            self._date(value['schedule_at'])
        for key,kind in [('group_id','outbound-groups'),('queue_id','queues'),('number_pool_id','number-pools'),('time_condition_id','time-conditions'),('ivr_flow_id','ivr-flows')]:
            if value.get(key):self.get_resource(db,kind,value[key],s)
        if value.get('category_id'):
            if value['import_source']=='rules':
                self._n_ensure_seed(db,s['tenant_id'])
                category=self._n_get(db,s['tenant_id'],'subcategory',value['category_id'])
                if not category.get('enabled',True):fail('二级业务分类已停用','CATEGORY_DISABLED',409)
                if old and value['category_id']!=old.get('category_id') and self._p_rule_predictive_rounds(db,s,old):
                    fail('已有规则分派记录，不能修改业务分类','TASK_IN_USE',409)
            else:
                self._p_category(db,value['category_id'],s)
        value.update(revision=value['revision']+1,updated_at=now())
        required=['category_id', 'number_pool_id' if value['caller_mode']=='pool' else 'caller_number_id']
        required.append(('group_id' if value['assignment_mode']=='group' else 'agent_ids') if value['type']=='predictive' else 'ivr_flow_id')
        value['status']='draft' if draft else old['status'] if old and old['status'] in ('running','paused') else 'ready' if all(value.get(k) for k in required) else 'draft'
        json_put(db,'platform_tasks',value)
        self.audit(db,s,'update' if old else 'create','tasks',value['id'],before=old,after=value)
        return self._p_task_view(db,s,value)

    def _p_task_facts(self,db,s,tid):
        return [f for f in self._p_call_facts(db,s) if f.get('task_id')==tid]

    def _p_rule_predictive_rounds(self,db,s,task):
        if task.get('import_source')!='rules':
            return []
        rows=[]
        for lead in self._n_rows(db,s['tenant_id'],'nurture_task'):
            for step in lead.get('strategy_path',[]):
                if step.get('predictive_task_id')==task['id']:
                    rows.append(dict(task_id=lead['id'],round_number=step['round'],status=lead.get('status'),
                                     current=lead.get('round_number')==step['round']))
        return rows

    def _p_task_view(self,db,s,task):
        facts=self._p_task_facts(db,s,task['id'])
        count=db.execute('SELECT data FROM customers WHERE tenant_id=?',(s['tenant_id'],)).fetchall()
        customers=[load(r['data']) for r in count if load(r['data']).get('task_id')==task['id']]
        summary=self._execution_summary(db,task)
        writable=s['role'] in ('SUPER','ADMIN') or s['role']=='OPERATOR' and (task['status']!='draft' or task.get('created_by')==s['user_id'])
        return dict(task,total=len(self._p_rule_predictive_rounds(db,s,task)) if task.get('import_source')=='rules' else len(customers),attempt_count=len(facts),completed=summary['completed'],connected=sum(f.get('answered') is True for f in facts),execution_summary=summary,can_edit=writable and task['status'] not in TERMINAL,can_control=writable,simulation=True)

    def _p_task_agent_ids(self,db,s,task):
        if task.get('assignment_mode','group')=='agents':return list(task.get('agent_ids',[]))
        group=self.get_resource(db,'outbound-groups',task.get('group_id'),s,True)
        return list(group.get('agent_ids',[]))

    def _p_validate_task(self,db,s,task):
        self._p_category(db,task.get('category_id'),s,existing=True)
        pool=None
        if task.get('caller_mode','pool')=='number':
            numbers=[self.get_resource(db,'numbers',task.get('caller_number_id'),s,True)]
        else:
            pool=self.get_resource(db,'number-pools',task.get('number_pool_id'),s,True)
            numbers=[self.get_resource(db,'numbers',nid,s) for nid in pool.get('number_ids',[])]
        usable=[n for n in numbers if n.get('enabled') and n.get('provider_enabled',True) and n.get('local_outbound_enabled',True) and n.get('purpose') in ('outbound','both')]
        if not usable:fail('没有当前可用于新外呼的号码','RESOURCE_UNAVAILABLE',409)
        providers=[]
        for number in usable:
            provider=self.get_resource(db,'alicti-accounts',number.get('alicti_account_id'),s,True)
            if s['tenant_id'] not in provider.get('tenant_ids',[]):fail('号码AliCti账号未绑定当前租户','RESOURCE_UNAVAILABLE',409)
            providers.append(provider)
        navigation=task.get('caller_navigation_group')
        available={str(n['customer_clids_group']) for provider in providers for n in provider.get('caller_navigations',[])}
        if navigation and navigation not in available:fail('外显导航标识已不可用，请重新选择','RESOURCE_UNAVAILABLE',409)
        if not navigation and available:navigation=sorted(available)[0]
        if not navigation:fail('请先为当前AliCti账号登记本地模拟外显导航','RESOURCE_UNAVAILABLE',409)
        refs=dict(number_pool=deepcopy(pool),numbers=deepcopy(usable),providers=deepcopy(providers),caller_navigation_group=navigation)
        if task.get('time_condition_id'):
            condition=self.get_resource(db,'time-conditions',task['time_condition_id'],s,True)
            refs['time_condition']=deepcopy(condition)
            if not self._p_time_matches(condition):fail('当前时间不符合任务时间条件','OUTSIDE_SCHEDULE',409)
        allowed=[self.get_resource(db,'time-conditions',tid,s,True) for tid in task.get('allowed_time_ids',[])]
        forbidden=[self.get_resource(db,'time-conditions',tid,s,True) for tid in task.get('forbidden_time_ids',[])]
        refs.update(allowed_times=deepcopy(allowed),forbidden_times=deepcopy(forbidden))
        if any(self._p_time_matches(c) for c in forbidden):fail('当前处于禁止呼叫时段','OUTSIDE_SCHEDULE',409)
        if task.get('time_mode')=='limited' and not any(self._p_time_matches(c) for c in allowed):fail('当前不在可呼叫时段','OUTSIDE_SCHEDULE',409)
        if task.get('schedule_at') and self._date(task['schedule_at'])>datetime.now(TZ):fail('未到计划执行时间','OUTSIDE_SCHEDULE',409)
        if task.get('stop_at') and self._date(task['stop_at'])<=datetime.now(TZ):fail('已到计划结束时间，不能发起新呼叫','OUTSIDE_SCHEDULE',409)
        if task['type']=='predictive':
            ids=self._p_task_agent_ids(db,s,task)
            if not ids:fail('请选择外呼组或参与坐席','RESOURCE_UNAVAILABLE',409)
            for aid in ids:
                agent=self.get_resource(db,'agents',aid,s,True)
                self._p_agent_session(db,s,agent)
                extension=self.get_resource(db,'extensions',agent.get('extension_id'),s,True)
                if extension.get('call_permission','both') not in ('both','outbound') or extension.get('call_scope')=='internal':fail('参与坐席的分机不允许外部呼出','RESOURCE_UNAVAILABLE',409)
            for other in self._p_rows(db,'platform_tasks',s):
                if other['id']==task['id'] or other['type']!='predictive' or other['status']!='running':continue
                if set(ids)&set(self._p_task_agent_ids(db,s,other)):fail('坐席或外呼组正在执行其他预测任务','AGENT_TASK_CONFLICT',409)
            group=self.get_resource(db,'outbound-groups',task.get('group_id'),s,True) if task.get('assignment_mode','group')=='group' else dict(id=None,name='指定坐席',agent_ids=ids)
            refs['group']=deepcopy(group)
            if task.get('voice_flow_id'):refs['voice_flow']=deepcopy(self.get_resource(db,'ivr-flows',task['voice_flow_id'],s,True))
            if task.get('route_strategy')=='ivr' and not task.get('voice_flow_id'):fail('先进入语音流程时须选择可用流程','RESOURCE_UNAVAILABLE',409)
        elif task['type']=='ivr':refs['ivr_flow']=deepcopy(self.get_resource(db,'ivr-flows',task.get('ivr_flow_id'),s,True))
        if task.get('queue_id'):refs['queue']=deepcopy(self.get_resource(db,'queues',task['queue_id'],s,True))
        return refs

    def _p_task_action(self,db,s,task,body):
        require_revision(task,body)
        action=body.get('action');before=deepcopy(task)
        if action=='copy':
            value={k:deepcopy(v) for k,v in task.items() if k in TASK_FIELDS}
            value['name']=value['name'][:70]+'（副本）'
            value['save_as_draft']=True
            if body.get('confirm_cleanup') is True:value['confirm_cleanup']=True
            return self._p_task_save(db,s,None,value)
        transitions={'start':({'ready'},'running'),'pause':({'running'},'paused'),'resume':({'paused'},'running'),'terminate':({'running','paused','error'},'terminated')}
        if action not in transitions or task['status'] not in transitions[action][0]:fail('任务状态不允许此操作','INVALID_TASK_STATE',409)
        if action in ('start','resume'):
            preparation=self.task_prepare_execution(db,s,task)
            if preparation['stopped'] and preparation['reason']!='explicit_start_or_resume_required':
                return dict(self._p_task_view(db,s,task),calls=[],created_count=0,reason=preparation['reason'])
            summary=preparation['summary']
            if not summary['effective'] and (summary['skipped'] or summary['removed']):
                task.update(status='paused',pause_reason='no_effective_customers',revision=task['revision']+1,updated_at=now());json_put(db,'platform_tasks',task)
                self.audit(db,s,'stop-empty-after-cleanup','tasks',task['id'],after=dict(summary=summary,external_sent=False))
                return dict(self._p_task_view(db,s,task),calls=[],created_count=0,reason='no_effective_customers')
            refs=self._p_validate_task(db,s,task)
            ids=[load(r['data'])['id'] for r in db.execute('SELECT data FROM customers WHERE tenant_id=?',(s['tenant_id'],)) if load(r['data']).get('task_id')==task['id']]
            if not ids:fail('任务尚无已分配客户','TASK_EMPTY',409)
            task['resource_snapshot']=refs
            task.setdefault('started_at',now())
        task.update(status=transitions[action][1],revision=task['revision']+1,updated_at=now())
        if action=='terminate':task['terminated_at']=now()
        json_put(db,'platform_tasks',task)
        self.audit(db,s,action,'tasks',task['id'],before=before,after=task)
        return self._p_task_view(db,s,task)

    def _p_unassign_task(self,db,s,task):
        batches=set()
        for row in db.execute('SELECT * FROM customers WHERE tenant_id=?',(s['tenant_id'],)):
            obj=load(row['data'])
            if obj.get('task_id')==task['id']:
                if obj.get('batch_id'):batches.add(obj['batch_id'])
                obj.update(task_id=None,assignment_mode=None,status='unassigned',updated_at=now())
                db.execute('UPDATE customers SET data=? WHERE id=?',(dump(obj),obj['id']))
        for batch in self._p_rows(db,'platform_batches',s):
            if batch['id'] in batches:
                batch.update(revision=batch['revision']+1,updated_at=now());json_put(db,'platform_batches',batch)

    def _p_time_matches(self,condition,at=None):
        at=at or datetime.now(TZ)
        mode=condition.get('mode','weekly')
        if mode=='weekly' and condition.get('weekdays') and at.isoweekday() not in condition['weekdays']:return False
        if mode=='date':
            date=at.date().isoformat()
            if condition.get('date_start') and date<condition['date_start']:return False
            if condition.get('date_end') and date>condition['date_end']:return False
        current=at.strftime('%H:%M')
        start,end=condition.get('time_start','00:00'),condition.get('time_end','23:59')
        return start<=current<=end if start<=end else current>=start or current<=end

    def _p_replay(self,db,s,key,payload):
        request=text(payload.get('request_id',''),'请求标识',100)
        object_id=s['tenant_id']+':'+key+':'+request
        signature=digest({k:v for k,v in payload.items() if k!='revision'})
        prior=json_get(db,'platform_operations',object_id,s['tenant_id'])
        if prior and prior['signature']!=signature:fail('同一请求标识不能用于不同操作','IDEMPOTENCY_CONFLICT',409)
        return object_id,signature,prior.get('result') if prior else None

    def _p_record_replay(self,db,s,key,signature,result):
        json_put(db,'platform_operations',dict(id=key,tenant_id=s['tenant_id'],signature=signature,result=result,created_at=now()))

    def _p_epoch_facts(self,db,task,cid,current=None):
        facts=[]
        for fid in task.get('attempts',{}).get(cid,[]):
            fact=current if current and current['id']==fid else json_get(db,'platform_call_facts',fid,task['tenant_id'])
            if fact:facts.append(fact)
        if task.get('dcc_managed'):
            row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(cid,task['tenant_id'])).fetchone()
            epoch=load(row['data']).get('dcc_execution_id') if row else None
            facts=[f for f in facts if epoch and f.get('dcc_execution_id')==epoch]
        return facts

    def _p_supplier_terminal(self,task,facts):
        if not facts or not facts[-1].get('ended_at'):return False
        last=facts[-1]
        if last.get('answered') is True or last.get('short_hangup') is True:return True
        if last.get('failure_reason') and last['failure_reason']!='呼叫过频':return True
        policy=task.get('retry_policy')
        if policy:
            if policy['mode']!='advanced':return True
            if last.get('sip_cause') not in policy['codes']:return True
            return len(facts)>len(policy['rounds'])
        # DCC platform compensation is never implemented by legacy retry_count.
        return len(facts)>(0 if task.get('dcc_managed') else task.get('retry_count',0))

    def _p_customer_attempt_done(self,db,task,cid):
        return self._p_supplier_terminal(task,self._p_epoch_facts(db,task,cid))

    def _p_retry_ready(self,task,facts):
        if not facts:return True
        if not facts[-1].get('ended_at') or self._p_supplier_terminal(task,facts):return False
        policy=task.get('retry_policy')
        if policy and policy['mode']=='advanced':
            index=len(facts)-1
            if index>=len(policy['rounds']):return False
            row=policy['rounds'][index];seconds=(row['days']*1440+row['hours']*60+row['minutes'])*60
            anchor=facts[0]['started_at'] if policy['time_type']=='first' else facts[-1]['ended_at']
        else:seconds=task.get('retry_interval_seconds',60);anchor=facts[-1]['ended_at']
        return (datetime.now(TZ)-self._date(anchor)).total_seconds()>=seconds

    def _p_order_agents(self,agents,strategy):
        agents=list(agents)
        if strategy=='random':random.SystemRandom().shuffle(agents);return agents
        if strategy=='sequential':return sorted(agents,key=lambda a:(a.get('cno',''),a['id']))
        if strategy=='last_call':return sorted(agents,key=lambda a:(a.get('last_call_ended_at',''),a['id']))
        if strategy=='longest_idle':return sorted(agents,key=lambda a:(a.get('ready_since',a.get('updated_at','')),a['id']))
        return sorted(agents,key=lambda a:(a.get('last_assigned_at',''),a['id']))

    def _p_task_simulate(self,db,s,task,body):
        key,signature,replay=self._p_replay(db,s,'task:'+task['id'],body)
        if replay is not None:return replay
        require_revision(task,body)
        preparation=self.task_prepare_execution(db,s,task)
        if preparation['stopped']:
            result=dict(task=self._p_task_view(db,s,task),calls=[],created_count=0,reason=preparation['reason'],simulation=True)
            self._p_record_replay(db,s,key,signature,result)
            return result
        if task['status']!='running':fail('只有执行中任务可以模拟新呼叫','INVALID_TASK_STATE',409)
        refs=self._p_validate_task(db,s,task)
        outcome=body.get('outcome','connected')
        if outcome not in ('connected','unanswered','failed'):fail('模拟结果不合法')
        count=integer(body.get('count',1),'本次模拟数量',1,100)
        if task['type']=='predictive':
            ids=refs['group']['agent_ids']
            eligible=[a for a in self._p_seats(db,s) if a['id'] in ids and a.get('enabled') and a.get('account_available') and a.get('accept_new_tasks',True) and a.get('online') and a['status'] not in ('offline','busy')]
            if len(eligible)<task.get('min_available_agents',1):
                task.update(status='paused',pause_reason='insufficient_agents',updated_at=now(),revision=task['revision']+1)
                json_put(db,'platform_tasks',task)
                result=dict(task=self._p_task_view(db,s,task),calls=[],created_count=0,reason='可用坐席不足，任务已暂停；配置门槛或就绪坐席后明确恢复',simulation=True)
                self._p_record_replay(db,s,key,signature,result)
                self.audit(db,s,'auto-pause','tasks',task['id'],after=dict(reason='insufficient_agents',available=len(eligible)))
                return result
        limit=task.get('concurrency',0)
        active=sum(not f.get('ended_at') for f in self._p_task_facts(db,s,task['id']))
        if limit and active>=limit:fail('已达到任务最大同时呼叫数','TASK_CONCURRENCY',409)
        if limit and task['type']=='predictive' and outcome=='connected':count=min(count,limit-active)
        customers=[load(r['data']) for r in db.execute('SELECT data FROM customers WHERE tenant_id=?',(s['tenant_id'],)) if load(r['data']).get('task_id')==task['id']]
        first=[];retry=[]
        excluded=set(preparation['excluded_customer_ids'])
        for c in customers:
            if c['id'] in excluded:continue
            facts=self._p_epoch_facts(db,task,c['id'])
            if self._p_supplier_terminal(task,facts) or not self._p_retry_ready(task,facts):continue
            if task.get('dcc_managed') and not self.dcc_can_dial(db,s,task,c,supplier_retry=bool(facts)):continue
            (retry if facts else first).append(c)
        if task.get('first_order')=='random':random.SystemRandom().shuffle(first)
        elif task.get('first_order','priority')=='priority':first.sort(key=lambda c:float(c.get('priority') or 0),reverse=True)
        else:first.sort(key=lambda c:(c.get('created_at',''),c['id']))
        retry.sort(key=lambda c:len(self._p_epoch_facts(db,task,c['id'])),reverse=task.get('retry_order')=='desc')
        candidates=retry+first if task.get('retry_first',True) else first+retry
        created=[]
        for customer in candidates[:count]:
            context=self.dcc_call_context(db,s,task,customer) if task.get('dcc_managed') else {}
            routing=dict(number_pool_id=(refs.get('number_pool') or {}).get('id'),number_id=refs['numbers'][0]['id'],time_condition_id=task.get('time_condition_id'),resource_snapshot=deepcopy(refs),task_settings_snapshot={k:deepcopy(task[k]) for k in TASK_FIELDS if k in task},**context)
            if task['type']=='predictive' and outcome=='connected':
                agents=self._p_order_agents(self._p_available_agents(db,s,refs['group'].get('agent_ids',[])),task.get('call_strategy','sequential'))
                if not agents:break
                fact=self._p_make_agent_call(db,s,agents[0],customer,'predictive',task_id=task['id'],routing=routing)
                task.setdefault('attempts',{}).setdefault(customer['id'],[]).append(fact['id'])
            else:
                fact=self._p_synthetic_fact(s,customer,task['type'],outcome,task_id=task['id'])
                fact.update(routing)
                task.setdefault('attempts',{}).setdefault(customer['id'],[]).append(fact['id'])
                fact['finish_retry_flag']=int(self._p_supplier_terminal(task,self._p_epoch_facts(db,task,customer['id'],fact)))
                json_put(db,'platform_call_facts',fact)
                if task.get('dcc_managed'):self.dcc_call_updated(db,s,fact)
            created.append(fact)
        if not created:fail('无可立即模拟的名单：请检查单号已受理、在线空闲坐席、在途通话、重呼规则/间隔或待核结果','NO_READY_CALL',409)
        task.update(revision=task['revision']+1,updated_at=now())
        summary=self._execution_summary(db,task)
        task['execution_summary']=summary
        if summary['effective'] and not summary['pending']:
            task['status']='completed' if task.get('auto_complete',task['type']=='ivr') else 'paused'
            task['pause_reason']='list_finished' if task['status']=='paused' else None
        json_put(db,'platform_tasks',task)
        self.audit(db,s,'simulate','tasks',task['id'],after=dict(count=len(created),outcome=outcome,external_sent=False))
        result=dict(task=self._p_task_view(db,s,task),calls=created,created_count=len(created),simulation=True)
        self._p_record_replay(db,s,key,signature,result)
        return result

    def _p_seats(self,db,s):
        result=[]
        for agent in self.list_resource(db,'agents',s):
            state=json_get(db,'platform_agent_state',agent['id'],s['tenant_id']) or dict(id=agent['id'],agent_id=agent['id'],tenant_id=s['tenant_id'],status='offline',online=False,muted=False,revision=1)
            account_available=True
            try:
                self._p_agent_session(db,s,agent)
                self.get_resource(db,'extensions',agent.get('extension_id'),s,True)
            except APIError:account_available=False
            active=db.execute("SELECT data FROM calls WHERE user_id=? AND phase!='saved'",(agent.get('user_id'),)).fetchone()
            call=load(active['data']) if active else None
            status=call['phase'] if call else state.get('status','offline')
            result.append({**agent, **{k:v for k,v in state.items() if k not in ('id','name','enabled')}, 'id':agent['id'], 'status':status, 'active_call_id':call['id'] if call else None, 'account_available':account_available, 'can_accept':bool(account_available and agent.get('enabled') and agent.get('accept_new_tasks',True) and state.get('online') and state.get('status')=='ready' and not call)})
        return result

    def _p_presence(self,db,s,aid,body):
        agent=self.get_resource(db,'agents',aid,s)
        if s['role'] not in ('SUPER','ADMIN') and agent.get('user_id')!=s['user_id']:fail('不能操作他人电话状态','FORBIDDEN',403)
        state=json_get(db,'platform_agent_state',aid,s['tenant_id']) or dict(id=aid,agent_id=aid,tenant_id=s['tenant_id'],status='offline',online=False,muted=False,revision=1)
        require_revision(state,body)
        active=db.execute("SELECT data FROM calls WHERE user_id=? AND phase!='saved'",(agent.get('user_id'),)).fetchone()
        action=body.get('action');before=deepcopy(state)
        if action in ('online','ready'):
            if active:fail('当前通话尚未结束处理','ACTIVE_CALL',409)
            if not agent.get('enabled'):fail('坐席已停用','RESOURCE_UNAVAILABLE',409)
            self.get_resource(db,'extensions',agent.get('extension_id'),s,True)
            self._p_agent_session(db,s,agent)
            state.update(status='ready',online=True)
        elif action in ('offline','busy'):
            if active:fail('请先完成当前电话及话后处理','ACTIVE_CALL',409)
            if action=='busy' and not state.get('online'):fail('电话尚未上线')
            state.update(status='offline' if action=='offline' else 'busy',online=action!='offline',muted=False)
        elif action in ('mute','unmute'):
            if not active or load(active['data'])['phase']!='connected':fail('仅通话中可切换模拟静音','INVALID_PHASE',409)
            state['muted']=action=='mute'
        else:fail('电话状态动作不正确')
        state.update(revision=state['revision']+1,updated_at=now(),user_id=agent['user_id'])
        json_put(db,'platform_agent_state',state)
        self.audit(db,s,action,'seat-presence',aid,before=before,after=state)
        return next(a for a in self._p_seats(db,s) if a['id']==aid)

    def _p_available_agents(self,db,s,ids,direction='outbound'):
        seats={a['id']:a for a in self._p_seats(db,s)}
        result=[]
        for aid in ids:
            if aid not in seats or not seats[aid]['can_accept']:continue
            seat=seats[aid]
            extension=self.get_resource(db,'extensions',seat.get('extension_id'),s,True)
            if extension.get('call_permission','both') not in ('both',direction) or direction=='outbound' and extension.get('call_scope')=='internal':continue
            result.append(seat)
        return sorted(result,key=lambda a:(a.get('last_assigned_at',''),a['id']))

    def _p_agent_session(self,db,s,agent):
        account=db.execute('SELECT * FROM users WHERE id=?',(agent['user_id'],)).fetchone()
        member=db.execute('SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=?',(agent['user_id'],s['tenant_id'])).fetchone()
        profile=db.execute('SELECT enabled FROM platform_accounts WHERE user_id=?',(agent['user_id'],)).fetchone()
        if not account or not member or not member['enabled'] or not profile or not profile['enabled']:fail('目标坐席账号已不可用','RESOURCE_UNAVAILABLE',409)
        return dict(s,user_id=agent['user_id'],name=account['name'],role=member['role'])

    def _p_make_agent_call(self,db,s,agent,customer,call_type,task_id=None,queue_seconds=0,routing=None):
        target=self._p_agent_session(db,s,agent)
        customer.update(status='pending',agent_id=agent['id'],updated_at=now())
        db.execute('UPDATE customers SET owner_id=?,data=? WHERE id=? AND tenant_id=?',(agent['user_id'],dump(customer),customer['id'],s['tenant_id']))
        public=Service._start_call(self,db,target,dict(customer_id=customer['id']))
        call=load(db.execute('SELECT data FROM calls WHERE id=?',(public['id'],)).fetchone()['data'])
        call.update(call_type=call_type,direction='inbound' if call_type=='inbound' else 'outbound',agent_id=agent['id'],extension_id=agent.get('extension_id'),task_id=task_id,batch_id=customer.get('batch_id'),awaiting_accept=True,queue_seconds=queue_seconds,skill_ids=agent.get('skill_ids',[]),customer_answered=True if call_type=='predictive' else None,agent_answered=False)
        call.update(deepcopy(routing or {}))
        state=json_get(db,'platform_agent_state',agent['id'],s['tenant_id'])
        if state:
            state.update(last_assigned_at=now(),revision=state['revision']+1)
            json_put(db,'platform_agent_state',state)
        self._write_call(db,call)
        fact=self._p_sync_core_fact(db,call)
        self.dcc_call_updated(db,s,fact)
        return fact

    def _p_synthetic_fact(self,s,customer,call_type,outcome,task_id=None,**extra):
        answered=outcome=='connected'
        ended=now();start=(datetime.now(TZ)-timedelta(seconds=30 if answered else 5)).isoformat(timespec='microseconds')
        return dict(id=ident('fact'),tenant_id=s['tenant_id'],call_id=None,type=call_type,direction='inbound' if call_type=='inbound' else 'outbound',customer_id=customer.get('id'),customer_name=customer.get('name','未知客户'),phone=customer['phone'],user_id=None,agent_id=None,task_id=task_id,batch_id=customer.get('batch_id'),category_id=customer.get('category_id'),skill_ids=[],started_at=start,answered_at=start if answered else None,ended_at=ended,phase='ended',result=outcome,answered=answered,customer_answered=answered,agent_answered=False,hangup_party='other',customer_bridge_duration=30 if answered else 0,duration_is_trusted=True,sip_cause=200 if answered else 711 if outcome=='unanswered' else 724,duration_seconds=30 if answered else 0,queue_seconds=0,business_saved=False,business_result=None,media=dict(status='not_recorded',reason='本地模拟通话，无真实录音或转写'),synthetic=True,simulation=True,revision=1,created_at=ended,**extra)

    def _p_sync_core_fact(self,db,call):
        old=json_get(db,'platform_call_facts',call['id'],call['tenant_id']) or {}
        saved=db.execute('SELECT data FROM records WHERE call_id=?',(call['id'],)).fetchone()
        record=load(saved['data']) if saved else None
        duration=0
        if call.get('answered_at') and call.get('ended_at'):
            duration=max(0,round((self._date(call['ended_at'])-self._date(call['answered_at'])).total_seconds()))
        value=dict(id=call['id'],call_id=call['id'],tenant_id=call['tenant_id'],type=call.get('call_type','manual'),direction=call.get('direction','outbound'),customer_id=call['customer_id'],customer_name=call['customer_name'],phone=call['phone'],user_id=call['user_id'],agent_id=call.get('agent_id'),task_id=call.get('task_id'),batch_id=call.get('batch_id'),category_id=call['snapshot']['category']['id'],skill_ids=call.get('skill_ids',[]),started_at=call['started_at'],answered_at=call.get('answered_at'),ended_at=call.get('ended_at'),phase=call['phase'],result=('connected' if call.get('answered') else 'unanswered') if call.get('ended_at') else 'pending',answered=call.get('answered'),duration_seconds=duration,queue_seconds=call.get('queue_seconds',0),business_saved=bool(record),business_result=record.get('handling_result') if record else None,record_id=record['id'] if record else None,snapshot=deepcopy(call['snapshot']),values=deepcopy(record['values'] if record else call.get('draft',{}).get('values',call.get('values',{}))),imported=deepcopy(call.get('imported',{})),note=record.get('note','') if record else '',agent_call_status=record.get('agent_call_status') if record else None,media=old.get('media') or dict(status='not_recorded',reason='本地模拟，不产生真实录音或转写'),synthetic=True,simulation=True,revision=old.get('revision',0)+1,created_at=old.get('created_at',call['started_at']))
        value.update({key:deepcopy(call[key]) for key in ('number_id','number_pool_id','route_id','inbound_rule_id','queue_id','extension_id','time_condition_id','resource_snapshot','task_settings_snapshot','dcc_record_id','dcc_batch_id','dcc_attempt_id','dcc_execution_id','supplier_file_id','customer_answered','agent_answered','hangup_party','customer_bridge_duration','duration_is_trusted','failure_reason','finish_retry_flag','sip_cause','sip_code','ob_sip_cause','ob_sip_code') if key in call})
        if value.get('ended_at') and value.get('task_id'):
            task=json_get(db,'platform_tasks',value['task_id'],value['tenant_id'])
            if task and 'finish_retry_flag' not in call:
                value['finish_retry_flag']=int(self._p_supplier_terminal(task,self._p_epoch_facts(db,task,call['customer_id'],value)))
                call['finish_retry_flag']=value['finish_retry_flag']
                self._write_call(db,call)
        if record:value['saved_at']=record['saved_at']
        json_put(db,'platform_call_facts',value)
        return value

    def _p_call_facts(self,db,s):
        rows=self._p_rows(db,'platform_call_facts',s)
        if s['role']=='AGENT':rows=[f for f in rows if f.get('user_id')==s['user_id']]
        return sorted(rows,key=lambda f:str(f.get('started_at') or f.get('ended_at') or ''),reverse=True)

    def _p_inbound(self,db,s,body):
        key,signature,replay=self._p_replay(db,s,'inbound',body)
        if replay is not None:return replay
        number=self.get_resource(db,'numbers',body.get('number_id'),s,True)
        if number.get('purpose') not in ('inbound','both') or not number.get('provider_enabled',True):fail('号码当前不可呼入','RESOURCE_UNAVAILABLE',409)
        phone=text(body.get('phone',''),'来电号码',21)
        if not PHONE.fullmatch(phone):fail('来电号码格式不合法')
        name=text(body.get('name') or '模拟来电客户','客户姓名',100)
        outcome=body.get('outcome','connected')
        if outcome not in ('connected','timeout','abandoned'):fail('呼入模拟结果不合法')
        rules=[]
        for rule in self.list_resource(db,'inbound-rules',s,True):
            if rule.get('number_id')!=number['id'] or (rule.get('prefix') and not phone.startswith(rule['prefix'])):continue
            if rule.get('time_condition_id'):
                condition=self.get_resource(db,'time-conditions',rule['time_condition_id'],s,True)
                if not self._p_time_matches(condition):continue
            rules.append(rule)
        rules.sort(key=lambda r:(r.get('priority',100),r['id']))
        rule=rules[0] if rules else None
        customer=dict(phone=phone,name=name)
        agent=None;queue_seconds=0
        result='unrouted' if not rule else outcome
        if rule and outcome=='connected':
            destination=rule.get('destination_type')
            if destination=='queue':
                queue=self.get_resource(db,'queues',rule.get('queue_id'),s,True)
                ids=list(queue.get('agent_ids',[]))
                if not ids and queue.get('skill_ids'):
                    ids=[a['id'] for a in self.list_resource(db,'agents',s,True) if set(a.get('skill_ids',[]))&set(queue['skill_ids'])]
                available=self._p_available_agents(db,s,ids,'inbound')
                agent=available[0] if available else None
                if not agent:result='no_agent';queue_seconds=queue.get('max_wait_seconds',30)
            elif destination=='extension':
                extension=self.get_resource(db,'extensions',rule.get('extension_id'),s,True)
                ids=[a['id'] for a in self.list_resource(db,'agents',s,True) if a.get('extension_id')==extension['id']]
                available=self._p_available_agents(db,s,ids,'inbound');agent=available[0] if available else None
                if not agent:result='no_agent'
            elif destination=='ivr':self.get_resource(db,'ivr-flows',rule.get('ivr_flow_id'),s,True)
            elif destination!='phone':fail('呼入规则目标类型不受支持')
        if agent:
            category_id=body.get('category_id')
            if not category_id:
                categories=[load(r['data']) for r in db.execute('SELECT data FROM categories WHERE tenant_id=?',(s['tenant_id'],)) if not load(r['data']).get('deleted')]
                categories.sort(key=lambda c:sum(bool(r.get('required')) for r in c['refs']))
                if not categories:fail('请先配置可接听业务分类','CATEGORY_REQUIRED',409)
                category_id=categories[0]['id']
            self._p_category(db,category_id,s)
            customer.update(id=ident('inbound_customer'),category_id=category_id,status='pending',assignment_mode='inbound',agent_id=agent['id'],task_id=None,batch_id=None,imported={},created_at=now())
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(customer['id'],s['tenant_id'],agent['user_id'],dump(customer)))
            routing=dict(number_id=number['id'],route_id=rule['id'],inbound_rule_id=rule['id'],queue_id=rule.get('queue_id'),extension_id=rule.get('extension_id'),time_condition_id=rule.get('time_condition_id'),resource_snapshot=dict(number=deepcopy(number),rule=deepcopy(rule),agent=deepcopy(agent)))
            if rule.get('queue_id'):routing['resource_snapshot']['queue']=deepcopy(self.get_resource(db,'queues',rule['queue_id'],s,True))
            fact=self._p_make_agent_call(db,s,agent,customer,'inbound',queue_seconds=queue_seconds,routing=routing)
        else:
            synthetic_outcome='connected' if result=='connected' else 'unanswered'
            fact=self._p_synthetic_fact(s,customer,'inbound',synthetic_outcome)
            fact.update(result=result,queue_seconds=queue_seconds,route_id=rule['id'] if rule else None,number_id=number['id'])
            json_put(db,'platform_call_facts',fact)
        self.audit(db,s,'simulate-inbound','call-records',fact['id'],after=dict(rule_id=rule['id'] if rule else None,result=result,external_sent=False))
        payload=dict(call=fact,rule=rule,simulation=True)
        self._p_record_replay(db,s,key,signature,payload)
        return payload
