"""DCC import/acceptance/failure-resubmission ledger. Explicit local simulations only.

Every helper runs in the caller's BEGIN IMMEDIATE transaction. No network, timer,
background dialing, legacy repeat-contact path, or schema mutation exists here.
"""
from __future__ import annotations
from copy import deepcopy
import csv
from datetime import datetime, timedelta
import io
import math
import re
from urllib.parse import urlsplit

try:
    from .platform_common import (TZ, APIError, dump, load, now, fail, ident, text, boolean,
        digest, require_revision, paginate, json_get, json_put, redact)
except ImportError:
    from platform_common import (TZ, APIError, dump, load, now, fail, ident, text, boolean,
        digest, require_revision, paginate, json_get, json_put, redact)

AUTO_REASONS = ('运营商禁呼','运营商限呼','外呼黑名单')
MANUAL_REASONS = ('无可用中继','bad tel','真实号码为空!','no clid','bad clid','无可用中继信息','wrong obClidGroup','bad timeout range')
REASON_ALIASES = {'restrict tel':'外呼黑名单','真实号码为空！':'真实号码为空!'}
ROW_FIELDS = {'name','phone','category_id','business_type','external_document_id','lead_code','priority','note',
    'series_code','series_name','planned_store','R','is_new_batch','row_id','source_customer_id'}
RESULT_FIELDS = {'event_id','kind','call_id','file_id','phone','lead_code','batch_id','customer_answered','agent_answered',
    'hangup_party','customer_bridge_duration','duration_is_trusted','failure_reason','finish_retry_flag','source',
    'evidence_trusted','ob_sip_cause','ob_sip_code','sip_cause','sip_code','sip_cause_async_update_flag'}
SCENARIOS = ('success','error','pending')
TERMINAL = ('completed','terminated')


def _only(body, allowed):
    unknown=set(body)-set(allowed)
    if unknown:
        fail('DCC请求含未注册字段','UNKNOWN_FIELD',422,dict(fields=sorted(map(str,unknown))))


def _clock(value=None):
    if value is None:
        return datetime.now(TZ)
    if not isinstance(value,str):
        fail('模拟时钟须为带时区的ISO时间')
    try:
        result=datetime.fromisoformat(value.replace('Z','+00:00'))
    except ValueError:
        fail('模拟时钟无效')
    if result.tzinfo is None:
        fail('模拟时钟必须显式包含时区')
    return result.astimezone(TZ)


def _scenario(body):
    value=body.get('scenario','pending')
    if value not in SCENARIOS:
        fail('本地模拟场景须为success/error/pending')
    return value


class DccMixin:
    def _dcc_id(self, s, kind, key=None):
        return 'dcc:'+s['tenant_id']+':'+kind+':'+(key or ident('local'))

    def _dcc_rows(self, db, s, entity, task_id):
        return [load(r['data']) for r in db.execute("SELECT data FROM platform_operations WHERE tenant_id=? AND json_extract(data,'$.dcc_entity')=? AND json_extract(data,'$.task_id')=? ORDER BY rowid",(s['tenant_id'],entity,task_id))]

    def _dcc_put(self, db, obj):
        json_put(db,'platform_operations',obj)

    def _dcc_task(self, db, s, task_id, write=False, internal=False):
        s=self._resource_context(db,s)
        task=json_get(db,'platform_tasks',task_id,s['tenant_id'])
        if not task:
            fail('任务不存在或不属于当前租户','NOT_FOUND',404)
        if task.get('type')!='predictive' or task.get('dcc_managed') is not True:
            fail('旧任务/自动外呼不自动迁移为DCC管理任务','LEGACY_TASK',409)
        if task.get('import_source') not in ('manual','api'):
            fail('任务创建时的DCC导入来源未明确','LOCKED_SOURCE',409)
        if write and s['role'] not in ('SUPER','ADMIN','OPERATOR'):
            fail('坐席不能维护DCC受理/补提交','FORBIDDEN',403)
        if not internal and s['role']=='OPERATOR' and task.get('status')=='draft' and task.get('created_by')!=s['user_id']:
            fail('运营不能修改其他账号未发布的个人草稿','FORBIDDEN',403)
        return task

    def _dcc_meta(self, db, s, task):
        id=self._dcc_id(s,'request','task:'+task['id'])
        meta=json_get(db,'platform_operations',id,s['tenant_id'])
        expected=dict(task_id=task['id'],source=task['import_source'],tenant_id=s['tenant_id'])
        if meta:
            if any(meta.get(k)!=v for k,v in expected.items()):
                fail('DCC任务已锁定的来源或归属发生冲突','LOCKED_SOURCE',409)
            return meta
        meta=dict(id=id,dcc_entity='task',supplier_task_id='DEMO-DCC-TASK-'+task['id'],revision=1,
                  created_at=now(),retry_confirmed=False,native_retry_excluded=False,navigation_ready=False,
                  simulation=True,**expected)
        self._dcc_put(db,meta)
        return meta

    def _dcc_record(self, db, s, task, record_id):
        record=json_get(db,'platform_operations',record_id,s['tenant_id'])
        if not record or record.get('dcc_entity')!='record' or record.get('task_id')!=task['id']:
            fail('DCC客户记录不存在或不属于当前任务','NOT_FOUND',404)
        if s['role']=='AGENT':
            row=db.execute('SELECT owner_id FROM customers WHERE id=? AND tenant_id=?',(record['customer_id'],s['tenant_id'])).fetchone()
            if not row or row['owner_id']!=s['user_id']:
                fail('只能查看本人DCC客户','FORBIDDEN',403)
        return record

    def _dcc_replay(self, db, s, task, action, body):
        request=text(body.get('request_id'),'request_id',100)
        id=self._dcc_id(s,'request',digest([task['id'],action,request]))
        signature=digest({k:v for k,v in body.items() if k!='revision'})
        old=json_get(db,'platform_operations',id,s['tenant_id'])
        if old:
            if old.get('signature')!=signature or old.get('user_id')!=s['user_id']:
                fail('同一request_id内容或操作者已变化，不能重复执行','IDEMPOTENCY_CONFLICT',409)
            return id,signature,dict(deepcopy(old['response']),replayed=True)
        return id,signature,None

    def _dcc_receipt(self, db, s, task, id, signature, response):
        self._dcc_put(db,dict(id=id,dcc_entity='request',tenant_id=s['tenant_id'],task_id=task['id'],
            user_id=s['user_id'],signature=signature,response=deepcopy(response),created_at=now(),simulation=True))

    def _dcc_writable(self, task):
        if task['status'] in TERMINAL:
            fail('任务已结束，历史保留但不再导入或补提交','TASK_ENDED',409)
        if any(task.get(k) for k in ('control_pending','resource_pause','stop_new_dialing')):
            fail('任务状态或资源待核，暂不新增提交','TASK_PENDING',409)

    def _dcc_category(self, db, s, task, value=None):
        id=value or task.get('category_id')
        row=db.execute('SELECT data FROM categories WHERE id=? AND tenant_id=?',(id,s['tenant_id'])).fetchone()
        obj=load(row['data']) if row else None
        if not obj or obj.get('deleted'):
            fail('DCC业务分类不存在、跨租户或已归档','CATEGORY_REQUIRED',422)
        if task.get('category_id') and id!=task['category_id']:
            fail('本次导入业务类型须与任务业务分类一致','BUSINESS_TYPE_CONFLICT',422)
        return obj

    def _dcc_priority(self, value):
        if isinstance(value,bool) or not isinstance(value,(int,float,str)) or isinstance(value,str) and not value.strip():
            fail('DCC每行priority为必填有效数值，可为0')
        try:
            priority=float(value)
        except (ValueError,OverflowError):
            fail('DCC优先级须为有限数值')
        if not math.isfinite(priority):
            fail('DCC优先级须为有限数值')
        return priority

    def _dcc_normal_row(self, db, s, task, row, source):
        if not isinstance(row,dict):
            fail('导入行须为对象')
        _only(row,ROW_FIELDS)
        raw=deepcopy(row)
        lead=text(row.get('lead_code'),'线索编码',100)
        phone=text(row.get('phone'),'原始客户号码',20)
        if not re.fullmatch(r'(?:1[3-9][0-9]{9}|0[0-9]{9,11})',phone):
            fail('DCC号码须为完整手机号或带区号固定电话，保留前导0')
        priority=self._dcc_priority(row.get('priority'))
        category=self._dcc_category(db,s,task,row.get('category_id'))
        business_type=row.get('business_type',category.get('code'))
        if not isinstance(business_type,str) or business_type!=category.get('code'):
            fail('business_type须精确匹配本次业务分类编码','BUSINESS_TYPE_CONFLICT')
        name=text(row.get('name') if source=='manual' else row.get('name',lead),'客户称呼',40)
        document=text(row.get('external_document_id',''),'关联单号',100,source=='manual')
        note=text(row.get('note',''),'备注',500,False)
        for key in ('series_code','series_name','planned_store'):
            if key in row and not isinstance(row[key],str):
                fail('来源字段须按原始文本保留')
            if key in row and len(row[key])>500:
                fail('来源字段长度不能超过500')
        if 'is_new_batch' in row:
            boolean(row['is_new_batch'],'is_new_batch')
        if 'R' in row and (not isinstance(row['R'],(str,int,float,bool,type(None))) or isinstance(row['R'],float) and not math.isfinite(row['R']) or isinstance(row['R'],str) and len(row['R'])>2000):
            fail('R只接受有限标量，保留0/false/原文本')
        source_id=row.get('source_customer_id');source_snapshot=None
        if source_id is not None and not isinstance(source_id,str):
            fail('source_customer_id须为客户ID文本')
        if source_id:
            if source!='manual' or not isinstance(source_id,str) or len(source_id)>100:
                fail('source_customer_id只允许人工来源的有效同租户客户ID')
            found=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(source_id,s['tenant_id'])).fetchone()
            if not found:
                fail('来源客户不存在或不属于当前租户','NOT_FOUND',404)
            original=load(found['data'])
            if original.get('dcc_managed') or original.get('dcc_record_id'):
                fail('本版DCC客户禁止借旧名单/再次联系路径重新安排','DCC_LEGACY_WRITE_FORBIDDEN',409)
            source_snapshot=redact({k:deepcopy(v) for k,v in original.items() if not k.startswith('_')})
        return dict(name=name,phone=phone,category_id=category['id'],business_type=business_type,
                    external_document_id=document,lead_code=lead,priority=priority,priority_raw=deepcopy(row['priority']),
                    note=note,original_data=raw,imported={k:row[k] for k in ('series_code','series_name','planned_store') if k in row},
                    R=deepcopy(row.get('R')),is_new_batch=row.get('is_new_batch',False),row_id=row.get('row_id'),source_customer_id=source_id,source_snapshot=source_snapshot)

    def _dcc_application(self, db, s, app_id=None):
        apps=[load(r['data']) for r in db.execute("SELECT data FROM platform_resources WHERE kind='applications'")]
        apps=[a for a in apps if a['enabled'] and s['tenant_id'] in a.get('allowed_tenant_ids',[]) and (not app_id or a['id']==app_id)]
        if len(apps)!=1:
            fail('API导入须明确唯一已启用且授权当前租户的来源应用','APPLICATION_REQUIRED',422)
        app=apps[0];url=app.get('callback_url','')
        try:
            parsed=urlsplit(url)
        except ValueError:
            parsed=None
        if not parsed or parsed.scheme not in ('http','https') or not parsed.hostname or parsed.username or parsed.password:
            fail('API来源应用必须先登记有效回调地址；只模拟不发网络','CALLBACK_NOT_CONFIGURED',409)
        return app

    def _dcc_new_record(self, db, s, task, data, customer_id, import_batch_id, batch_name, app=None):
        records=self._dcc_rows(db,s,'record',task['id'])
        if task['import_source']=='api':
            if any(r['lead_code']==data['lead_code'] and r['phone']!=data['phone'] or r['phone']==data['phone'] and r['lead_code']!=data['lead_code'] for r in records):
                fail('同线索换号码/同号码多线索关联待核，不盲目覆盖','LINEAGE_CONFLICT',409)
        mains=[r for r in records if r['lead_code']==data['lead_code'] and r.get('batch_kind')=='main']
        batch_id=ident('dcc_batch');main=task['import_source']=='manual' or data['is_new_batch'] or not mains
        root=batch_id if main else mains[-1]['batch_id']
        stamp=now();meta=self._dcc_meta(db,s,task)
        record=dict(id=self._dcc_id(s,'record'),dcc_entity='record',tenant_id=s['tenant_id'],task_id=task['id'],
            supplier_task_id=meta['supplier_task_id'],customer_id=customer_id,import_batch_id=import_batch_id,
            batch_id=batch_id,root_batch_id=root,batch_kind='main' if main else 'child',batch_name=batch_name,
            source=task['import_source'],source_application_id=app['id'] if app else '',callback_url_snapshot=app['callback_url'] if app else '',
            import_state='pending',submission_state='pending',supplier_file_id='',supplier_deleted=False,deletion_state='none',
            call_state='not_observed',revision=1,created_at=stamp,updated_at=stamp,results=[],review_reasons=[],retry_plans=[],
            submission_ids=[],attempt_ids=[],delivery_ids=[],deletion_ids=[],simulation=True,**data)
        self._dcc_put(db,record)
        row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(customer_id,s['tenant_id'])).fetchone()
        customer=load(row['data']);customer.update(dcc_record_id=record['id'],dcc_batch_id=batch_id,dcc_managed=True)
        db.execute('UPDATE customers SET data=? WHERE id=?',(dump(customer),customer_id))
        return record

    def dcc_register_assignment(self, db, s, task, customers):
        task=self._dcc_task(db,s,task['id'],write=True)
        self._dcc_writable(task)
        if task['import_source']!='manual':
            fail('API来源任务禁止旧名单/批次分配写入','LOCKED_SOURCE',403)
        prepared=[]
        for customer in customers:
            if not isinstance(customer,dict) or customer.get('tenant_id')!=s['tenant_id'] or customer.get('task_id')!=task['id']:
                fail('分配钩子只接受本次同租户新任务客户','INVALID_ASSIGNMENT')
            if not customer.get('batch_id'):
                fail('每次分配须新建独立批次，不改写原名单历史')
            row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(customer.get('id'),s['tenant_id'])).fetchone()
            if not row:
                fail('本次客户尚未保存','NOT_FOUND',404)
            saved=load(row['data'])
            if saved.get('task_id')!=task['id'] or saved.get('batch_id')!=customer['batch_id']:
                fail('不能将其他任务/原批次客户伪装成本次分配','INVALID_ASSIGNMENT',409)
            batch=json_get(db,'platform_batches',customer['batch_id'],s['tenant_id'])
            if not batch or customer['id'] not in batch.get('customer_ids',[]):
                fail('本次客户必须已纳入同租户新独立批次','INVALID_ASSIGNMENT',409)
            if saved.get('dcc_record_id'):
                prior=json_get(db,'platform_operations',saved['dcc_record_id'],s['tenant_id'])
                if prior and prior.get('task_id')==task['id'] and prior.get('customer_id')==customer['id']:
                    continue
                fail('不能复制DCC私有上下文绕过旧名单保护','DCC_LEGACY_WRITE_FORBIDDEN',409)
            raw={k:deepcopy(customer[k]) for k in ROW_FIELDS if k in customer}
            raw.update({k:v for k,v in customer.get('imported',{}).items() if k in ('series_code','series_name','planned_store')})
            prepared.append((customer,self._dcc_normal_row(db,s,task,raw,'manual')))
        for customer,data in prepared:
            record=self._dcc_new_record(db,s,task,data,customer['id'],customer['batch_id'],customer.get('batch_name',customer['batch_id']))
            self.audit(db,s,'dcc-register-assignment','dcc-records',record['id'],after=dict(task_id=task['id'],customer_id=customer['id'],simulation=True))

    def _dcc_import(self, db, s, task, body, source):
        _only(body,{'revision','request_id','batch_name','rows','csv_text','category_id','source_application_id','scenario'})
        if task['import_source']!=source:
            fail('任务创建时已锁定导入来源','LOCKED_SOURCE',403)
        request,signature,replay=self._dcc_replay(db,s,task,'import-'+source,body)
        if replay is not None:
            return replay
        require_revision(task,body);self._dcc_writable(task)
        batch_name=text(body.get('batch_name'),'本次独立批次名称',80)
        rows=body.get('rows')
        if source=='manual' and 'csv_text' in body:
            if rows is not None:
                fail('rows/csv_text只能选择一种')
            content=text(body['csv_text'],'CSV',2000000)
            aliases={'姓名':'name','客户称呼':'name','电话':'phone','客户号码':'phone','线索编码':'lead_code','关联单号':'external_document_id','优先级':'priority','备注':'note','R':'R'}
            try:
                reader=csv.DictReader(io.StringIO(content.lstrip('\ufeff')))
                if not reader.fieldnames or any((aliases.get(k,k) not in ROW_FIELDS) for k in reader.fieldnames):
                    fail('CSV列名不匹配DCC模板')
                rows=[{aliases.get(k,k):v for k,v in row.items()} for row in reader]
            except csv.Error:
                fail('CSV格式不正确')
        if not isinstance(rows,list) or not 1<=len(rows)<=2000:
            fail('DCC每次导入须为1至2000行')
        app=self._dcc_application(db,s,body.get('source_application_id')) if source=='api' else None
        normalized=[];failures=[];row_ids=set()
        for index,row in enumerate(rows):
            try:
                if isinstance(row,dict) and body.get('category_id'):
                    row=dict(row,category_id=row.get('category_id',body['category_id']))
                data=self._dcc_normal_row(db,s,task,row,source)
                row_id=data.get('row_id') or str(index+1)
                if not isinstance(row_id,str) or not row_id.strip() or row_id in row_ids:
                    fail('本次请求row_id须有效且唯一')
                row_ids.add(row_id);data['row_id']=row_id;normalized.append(data)
            except APIError as error:
                failures.append(dict(row=index+1,reason=error.message,original_data=redact(row),stage='local_validation'))
        batch=dict(id=ident('dcc_import_batch'),tenant_id=s['tenant_id'],name=batch_name,created_by=s['user_id'],created_at=now(),updated_at=now(),revision=1,customer_ids=[],dcc_managed=True,source=source,failures=failures)
        records=[]
        for data in normalized:
            if source=='api':
                existing=self._dcc_rows(db,s,'record',task['id'])
                if any(r['lead_code']==data['lead_code'] and r['phone']!=data['phone'] or r['phone']==data['phone'] and r['lead_code']!=data['lead_code'] for r in existing):
                    failures.append(dict(row_id=data['row_id'],reason='同线索换号码/同号码多线索待核',original_data=data['original_data'],stage='association_review'));continue
            cid=ident('dcc_customer');stamp=now()
            customer=dict(id=cid,name=data['name'],phone=data['phone'],category_id=data['category_id'],status='pending',assignment_mode='task',agent_id=None,task_id=task['id'],batch_id=batch['id'],lead_code=data['lead_code'],external_document_id=data['external_document_id'],priority=deepcopy(data['priority_raw']),note=data['note'],imported=data['imported'],created_at=stamp,updated_at=stamp,dcc_managed=True)
            db.execute('INSERT INTO customers VALUES(?,?,?,?)',(cid,s['tenant_id'],s['user_id'],dump(customer)))
            record=self._dcc_new_record(db,s,task,data,cid,batch['id'],batch_name,app)
            batch['customer_ids'].append(cid);records.append(record)
        batch['failures']=failures;json_put(db,'platform_batches',batch)
        if 'scenario' in body:
            scenario=_scenario(body)
            for record in sorted(records,key=lambda r:-r['priority']):
                blocker=self._dcc_pending_blocker(db,s,task,record)
                if not blocker:
                    self._dcc_submit(db,s,task,record,scenario)
        task.update(revision=task['revision']+1,updated_at=now());json_put(db,'platform_tasks',task)
        response=dict(task_revision=task['revision'],batch_id=batch['id'],batch_name=batch_name,saved_count=len(records),rejected_count=len(failures),failures=failures,
            items=[self._dcc_public(db,s,task,r) for r in records],simulation=True,external_sent=False)
        self._dcc_receipt(db,s,task,request,signature,response)
        self.audit(db,s,'dcc-import-'+source,'tasks',task['id'],after=dict(batch_id=batch['id'],saved_count=len(records),rejected_count=len(failures),simulation=True))
        return response

    def _dcc_active_phone(self, db, s, task, record):
        for row in db.execute("SELECT data FROM calls WHERE tenant_id=? AND phase!='saved'",(s['tenant_id'],)):
            call=load(row['data'])
            if call.get('task_id')==task['id'] and call.get('customer_id')==record['customer_id']:
                return True
            if call.get('task_id')==task['id'] and call.get('phone')==record['phone']:
                return True
        return False

    def _dcc_retry_status(self, db, s, task, record):
        meta=self._dcc_meta(db,s,task)
        if task['status'] in TERMINAL:
            return False,'任务已结束'
        if not meta.get('retry_confirmed') or not meta.get('native_retry_excluded'):
            return False,'需明确确认供应商不会原生重呼这些失败，避免双重重呼'
        if task.get('caller_mode')=='navigation' and not meta.get('navigation_ready'):
            return False,'外显导航待确认，不盲目补提交'
        if record.get('supplier_deleted') or record.get('deletion_state') in ('pending','pending_review'):
            return False,'该供应商批次已删除或删除待核'
        group=[r for r in self._dcc_rows(db,s,'record',task['id']) if r['lead_code']==record['lead_code'] and r['phone']==record['phone']]
        if any(r.get('review_reasons') for r in group):
            return False,'同线索同号存在结果冲突，先核对而不重拨'
        if any(r.get('short_hangup') is True or r.get('customer_answered') is True or r.get('call_state') in ('in_flight','ringing','connected') for r in group):
            return False,'已接通/秒挂/在途结果只记录，不安排补提交'
        if self._dcc_active_phone(db,s,task,record):
            return False,'仍有在途或话后通话'
        if any(r.get('submission_state')=='submitted' and r.get('import_state') in ('unknown','pending') for r in group):
            return False,'原初次提交结果待核，不新增提交'
        attempts=[a for a in self._dcc_rows(db,s,'attempt',task['id']) if a['lead_code']==record['lead_code'] and a['phone']==record['phone']]
        if any(a['state'] in ('pending','unknown','dispatching','pending_review') for a in attempts):
            return False,'已有补提交结果待核，核对原尝试而不重拨'
        if len(attempts)>=2:
            return False,'首次以外人工与自动共享的2次额度已用尽'
        return True,''

    def _dcc_pending_blocker(self, db, s, task, record):
        for other in self._dcc_rows(db,s,'record',task['id']):
            if other['id']!=record['id'] and other['phone']==record['phone'] and other['lead_code']==record['lead_code'] and other['submission_state']=='submitted' and other['import_state'] in ('unknown','pending'):
                return '同线索同号已有原提交结果待核'
        return ''

    def _dcc_submit(self, db, s, task, record, scenario, retry_plan=None):
        self._dcc_writable(task)
        if record.get('supplier_deleted') or record.get('deletion_state') in ('pending','pending_review'):
            fail('供应商批次已删或删除待核，不能再次提交','DCC_DELETED',409)
        if record.get('review_reasons'):
            fail('记录关联/结果待核，不能盲目重拨','DCC_PENDING_REVIEW',409)
        if retry_plan is None:
            if record['submission_state']!='pending':
                fail('初次提交已发出，只能核对原响应，不能重复提交','DCC_ALREADY_SUBMITTED',409)
            blocker=self._dcc_pending_blocker(db,s,task,record)
            if blocker:
                fail(blocker,'DCC_PENDING_REVIEW',409)
            entity='submission'
        else:
            allowed,reason=self._dcc_retry_status(db,s,task,record)
            if not allowed:
                fail(reason,'DCC_RETRY_BLOCKED',409)
            entity='attempt'
        stamp=now();meta=self._dcc_meta(db,s,task)
        entry=dict(id=self._dcc_id(s,entity),dcc_entity=entity,tenant_id=s['tenant_id'],task_id=task['id'],record_id=record['id'],
            customer_id=record['customer_id'],lead_code=record['lead_code'],phone=record['phone'],batch_id=record['batch_id'],
            supplier_task_id=meta['supplier_task_id'],supplier_file_id='',state='dispatching',revision=1,created_at=stamp,updated_at=stamp,
            sequence=len([a for a in self._dcc_rows(db,s,'attempt',task['id']) if a['lead_code']==record['lead_code'] and a['phone']==record['phone']])+1 if retry_plan else 0,
            request=dict(task_id=meta['supplier_task_id'],task_tel_list=[dict(tel=record['phone'],priority=record['priority'])]),responses=[],simulation=True,
            retry_plan_id=retry_plan['id'] if retry_plan else '')
        record['attempt_ids' if retry_plan else 'submission_ids'].append(entry['id'])
        if retry_plan:
            retry_plan.update(state='dispatching',attempt_id=entry['id'],updated_at=stamp)
        else:
            record.update(submission_state='submitted',submitted_at=stamp)
        self._dcc_apply_submission(db,s,task,record,entry,scenario,initial=True)
        if retry_plan:
            retry_plan['state']={'accepted':'submitted','rejected':'failed'}.get(entry['state'],'pending_review')
            if entry['state']=='rejected' and retry_plan['mode']=='automatic':
                retry_plan['next_at']=(_clock(stamp)+timedelta(seconds=120)).isoformat()
        self._dcc_put(db,entry)
        record.update(revision=record['revision']+1,updated_at=stamp)
        self._dcc_put(db,record)
        return entry

    def _dcc_apply_submission(self, db, s, task, record, entry, scenario, initial=False, raw=None):
        stamp=now()
        file_id=entry.get('supplier_file_id') or 'DEMO-FILE-'+digest(entry['id'])[:20]
        response=raw if raw is not None else (dict(result=0,data=dict(task_id=entry['supplier_task_id'],file_id=file_id,import_total=1,success_total=1,invalid_total=0)) if scenario=='success' else dict(result=1,message='供应商明确拒绝此单号（本地模拟）') if scenario=='error' else dict(synthetic_unknown=True))
        fingerprint=digest(response)
        if any(e['fingerprint']==fingerprint for e in entry['responses']):
            return False
        previous=entry.get('state')
        state='unknown';data=response.get('data') if isinstance(response,dict) else None
        if isinstance(response,dict) and type(response.get('result')) is int:
            if response['result']!=0:
                state='rejected'
            elif isinstance(data,dict) and data.get('task_id')==entry['supplier_task_id'] and isinstance(data.get('file_id'),str) and data['file_id'] and all(type(data.get(k)) is int and data[k]>=0 for k in ('import_total','success_total','invalid_total')) and data['import_total']==1:
                if data['success_total']==1 and data['invalid_total']==0:
                    state='accepted'
                elif data['success_total']==0 and data['invalid_total']==1:
                    state='rejected'
                if entry.get('supplier_file_id') and entry['supplier_file_id']!=data['file_id']:
                    state='pending_review'
        if previous in ('accepted','rejected') and state!=previous:
            state='pending_review';record['review_reasons'].append('同一单号批次收到矛盾受理证据，保留原结果待核')
        entry['responses'].append(dict(at=stamp,raw=deepcopy(response),fingerprint=fingerprint,state=state))
        if isinstance(data,dict) and data.get('file_id') and state in ('accepted','rejected'):
            entry['supplier_file_id']=data['file_id']
        entry.update(state=state,revision=entry['revision']+(0 if initial else 1),updated_at=stamp)
        if entry['dcc_entity']=='submission':
            record.update(import_state=state if state in ('accepted','rejected') else 'unknown',supplier_file_id=entry['supplier_file_id'])
        if state=='accepted':
            record.update(current_execution_id=entry['id'],current_file_id=entry['supplier_file_id'],call_state='not_observed')
            self._dcc_customer_ready(db,s,record,True,entry['id'])
        elif state in ('unknown','pending_review'):
            self._dcc_customer_ready(db,s,record,False,entry['id'])
        if state=='rejected':
            record['import_reason']='供应商明确导入拒绝，未产生通话，不当作通话失败'
            self._dcc_customer_ready(db,s,record,False,entry['id'])
        if record['source']=='api':
            self._dcc_delivery(db,s,record,'import_acceptance',entry['id'],dict(import_state=state,file_id=entry['supplier_file_id']))
        return True

    def _dcc_customer_ready(self, db, s, record, ready, execution_id):
        row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(record['customer_id'],s['tenant_id'])).fetchone()
        if row:
            customer=load(row['data']);customer.update(dcc_pending_execution=ready,dcc_execution_id=execution_id,updated_at=now())
            if ready:
                customer['status']='pending'
            db.execute('UPDATE customers SET data=? WHERE id=?',(dump(customer),record['customer_id']))

    def _dcc_delivery(self, db, s, record, stage, object_id, payload):
        id=self._dcc_id(s,'submission','callback:'+digest([record['id'],stage,object_id,payload]))
        existing=json_get(db,'platform_operations',id,s['tenant_id'])
        if existing:
            return existing
        delivery=dict(id=id,dcc_entity='delivery',tenant_id=s['tenant_id'],task_id=record['task_id'],record_id=record['id'],
            stage=stage,state='pending',attempts=[],revision=1,created_at=now(),source_application_id=record.get('source_application_id',''),
            callback_url_snapshot=record.get('callback_url_snapshot',''),payload=deepcopy(payload),simulation=True,external_sent=False)
        self._dcc_put(db,delivery);record['delivery_ids'].append(id)
        return delivery

    def _dcc_failure_plan(self, db, s, task, record, result):
        original=result.get('failure_reason','').strip()
        reason=REASON_ALIASES.get(original,original)
        if reason not in AUTO_REASONS+MANUAL_REASONS:
            return
        if result.get('customer_answered') is True or result.get('short_hangup') or result.get('outcome_state')=='unknown':
            return
        if result.get('finish_retry_interpretation')!='last':
            return
        if any(p['source_result_id']==result['id'] for p in record['retry_plans']):
            return
        created=_clock(result['received_at']);mode='automatic' if reason in AUTO_REASONS else 'manual'
        record['retry_plans'].append(dict(id=ident('dcc_plan'),source_result_id=result['id'],failure_reason=reason,mode=mode,
            source_file_id=result.get('file_id',''),state='queued' if mode=='automatic' else 'manual_required',
            next_at=(created+timedelta(seconds=120)).isoformat() if mode=='automatic' else None,
            created_at=created.isoformat(),updated_at=created.isoformat()))

    def _dcc_result(self, db, s, task, record, raw, internal=False):
        if not isinstance(raw,dict):
            fail('结果须为对象')
        _only(raw,RESULT_FIELDS)
        for key in ('evidence_trusted','customer_answered','agent_answered','duration_is_trusted'):
            if key in raw and raw[key] is not None:
                boolean(raw[key],key)
        for key in ('event_id','call_id','file_id','phone','lead_code','batch_id','failure_reason','source'):
            if key in raw:
                text(raw[key],key,500,False)
        kind=raw.get('kind','call')
        if kind not in ('call','no_cdr_failure','sip_update'):
            fail('结果类型仅call/no_cdr_failure/sip_update')
        for key in ('ob_sip_cause','ob_sip_code','sip_cause','sip_code','finish_retry_flag','sip_cause_async_update_flag','customer_bridge_duration'):
            if key in raw:
                value=raw[key]
                if not isinstance(value,(str,int,float,bool,type(None))) or isinstance(value,float) and not math.isfinite(value) or isinstance(value,str) and len(value)>500:
                    fail('结果数值/SIP证据只接受有限标量，不接收任意JSON')
        if kind in ('call','sip_update') and not raw.get('call_id'):
            fail('通次/SIP结果必须有稳定call_id；仅无话单失败可以event_id')
        identity='event:'+raw['event_id'] if kind=='no_cdr_failure' and raw.get('event_id') else 'call:'+raw['call_id'] if raw.get('call_id') else ''
        if not identity:
            fail('实际结果必须有稳定call_id或无话单event_id')
        fingerprint=digest(raw)
        for other in self._dcc_rows(db,s,'record',task['id']):
            if other['id']!=record['id'] and any(r['identity']==identity for r in other['results']):
                reason='同一稳定通次/事件标识已准确关联另一记录，保留原关联，不重复计通次'
                if reason not in record['review_reasons']:
                    record['review_reasons'].append(reason);record.update(revision=record['revision']+1,updated_at=now());self._dcc_put(db,record)
                return False
        old=next((v for v in record['results'] if v['identity']==identity),None)
        if old and fingerprint in old['_fingerprints']:
            return False
        file_id=raw.get('file_id') or (record.get('current_file_id') if internal else '')
        known=[self._dcc_get_entry(db,s,task,record,id) for id in record['submission_ids']+record['attempt_ids']]
        linked=any(a.get('supplier_file_id')==file_id and a['state']=='accepted' for a in known)
        reasons=[]
        if raw.get('evidence_trusted') is not True:
            reasons.append('实际来源/字段语义尚未可信确认')
        if not linked:
            reasons.append('file_id不能唯一关联本次已受理尝试')
        if not internal and (raw.get('phone')!=record['phone'] or raw.get('batch_id')!=record['batch_id'] or raw.get('lead_code')!=record['lead_code']):
            reasons.append('批次/原始号码/线索不能准确关联')
        if kind=='no_cdr_failure' and not raw.get('failure_reason'):
            reasons.append('无话单失败缺少明确失败原因')
        if old:
            if old.get('file_id')!=file_id:
                reasons.append('同一通次供应商批次冲突，不能跨补提交尝试更新')
            if kind=='sip_update' and raw.get('sip_cause_async_update_flag')==1:
                immutable=('customer_answered','agent_answered','hangup_party','customer_bridge_duration','duration_is_trusted','finish_retry_flag','failure_reason')
                if any(k in raw and raw[k]!=old.get(k) for k in immutable) or old.get('review_reasons'):
                    reasons.append('SIP晚更新改变非SIP业务结果，不覆盖原始通次')
                elif not reasons:
                    for key in ('ob_sip_cause','ob_sip_code','sip_cause','sip_code','sip_cause_async_update_flag'):
                        if key in raw:
                            old[key]=deepcopy(raw[key])
                    old['_fingerprints'].append(fingerprint);old['version']+=1
                    record.update(revision=record['revision']+1,updated_at=now());self._dcc_put(db,record);return True
            else:
                reasons.append('同一稳定结果标识收到不同非SIP结果，保留历史待核')
            old['_fingerprints'].append(fingerprint)
            old.setdefault('review_reasons',[]).extend(reasons)
            record['review_reasons']=list(dict.fromkeys(record['review_reasons']+reasons))
            record.update(revision=record['revision']+1,updated_at=now());self._dcc_put(db,record);return True
        if kind=='sip_update':
            reasons.append('SIP更新没有已存在准确关联的原通次，不补造通话')
        answered=raw.get('customer_answered') if type(raw.get('customer_answered')) is bool else None
        duration=raw.get('customer_bridge_duration')
        trusted=raw.get('duration_is_trusted') is True and type(duration) in (int,float) and math.isfinite(duration) and duration>=0
        party=raw.get('hangup_party')
        if party is not None and party not in ('customer','agent','other','unknown'):
            fail('挂断方枚举不正确')
        short=answered is True and party=='customer' and trusted and duration<=2
        short_state='confirmed' if short else 'not_short' if answered is False or party in ('agent','other') or answered is True and party=='customer' and trusted and duration>2 else 'pending_review'
        finish=raw.get('finish_retry_flag')
        interpretation='last' if type(finish) is int and finish==1 else 'not_last' if type(finish) is int and finish==0 else 'unknown'
        outcome='failed' if kind=='no_cdr_failure' else 'unknown' if answered is None or short_state=='pending_review' else 'answered' if answered else 'not_answered'
        result=dict(id=ident('dcc_result'),identity=identity,kind=kind,call_id=raw.get('call_id'),event_id=raw.get('event_id'),
            file_id=file_id,customer_answered=answered,agent_answered=raw.get('agent_answered'),customer_bridge_duration=deepcopy(duration),
            duration_is_trusted=trusted,hangup_party=party,short_hangup=short,short_hangup_state=short_state,
            outcome_state=outcome,finish_retry_flag=deepcopy(finish),finish_retry_interpretation=interpretation,
            failure_reason=raw.get('failure_reason',''),review_reasons=reasons,received_at=now(),version=1,_fingerprints=[fingerprint])
        for key in ('ob_sip_cause','ob_sip_code','sip_cause','sip_code'):
            if key in raw:
                result[key]=deepcopy(raw[key])
        record['results'].append(result)
        record.update(customer_answered=answered,short_hangup=short,short_hangup_state=short_state,call_state='ended',
            review_reasons=list(dict.fromkeys(record['review_reasons']+reasons)),revision=record['revision']+1,updated_at=now())
        self._dcc_customer_ready(db,s,record,False,record.get('current_execution_id',''))
        if not reasons:
            self._dcc_failure_plan(db,s,task,record,result)
        if record['source']=='api':
            self._dcc_delivery(db,s,record,'actual_result',result['id'],{k:deepcopy(v) for k,v in result.items() if not k.startswith('_')})
        self._dcc_put(db,record)
        return True

    def _dcc_get_entry(self, db, s, task, record, id):
        obj=json_get(db,'platform_operations',id,s['tenant_id'])
        if not obj or obj.get('task_id')!=task['id'] or obj.get('record_id')!=record['id']:
            fail('尝试/请求不属于本记录','NOT_FOUND',404)
        return obj

    def dcc_call_context(self, db, s, task, customer):
        if not task.get('dcc_managed'):
            return {}
        task=self._dcc_task(db,s,task['id'],internal=True)
        row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(customer.get('id'),s['tenant_id'])).fetchone()
        saved=load(row['data']) if row else customer
        id=saved.get('dcc_record_id')
        if not id:
            return {}
        record=self._dcc_record(db,s,task,id)
        return dict(dcc_record_id=record['id'],dcc_batch_id=record['batch_id'],dcc_attempt_id=record.get('current_execution_id',''),
            dcc_execution_id=record.get('current_execution_id',''),supplier_file_id=record.get('current_file_id',''),lead_code=record['lead_code'])

    def dcc_can_dial(self, db, s, task, customer, supplier_retry=False):
        if not task.get('dcc_managed'):
            return True
        task=self._dcc_task(db,s,task['id'],internal=True)
        if task['status'] in TERMINAL:
            return False
        context=self.dcc_call_context(db,s,task,customer)
        if not context.get('dcc_attempt_id'):
            return False
        record=self._dcc_record(db,s,task,context['dcc_record_id'])
        if record.get('supplier_deleted') or record.get('deletion_state') in ('pending','pending_review') or record.get('review_reasons') or self._dcc_active_phone(db,s,task,record):
            return False
        entry=self._dcc_get_entry(db,s,task,record,context['dcc_attempt_id'])
        if entry.get('state')!='accepted':
            return False
        current=[r for r in record['results'] if r.get('file_id')==context['supplier_file_id']]
        if not current:
            return not supplier_retry
        if not supplier_retry:
            return False
        last=current[-1]
        original=last.get('failure_reason','').strip();reason=REASON_ALIASES.get(original,original)
        return not (last.get('review_reasons') or last.get('short_hangup') or last.get('short_hangup_state')=='pending_review' or reason in AUTO_REASONS+MANUAL_REASONS or last.get('outcome_state') in ('unknown','failed')) and last.get('outcome_state') in ('not_answered','answered')

    def dcc_call_updated(self, db, s, call):
        id=call.get('id') if isinstance(call,dict) else None
        if not id:
            return
        canonical=json_get(db,'platform_call_facts',id,s['tenant_id'])
        core=db.execute('SELECT data FROM calls WHERE id=? AND tenant_id=?',(id,s['tenant_id'])).fetchone()
        persisted=load(core['data']) if core else None
        if canonical is None:
            canonical=persisted
        elif persisted:
            for key in RESULT_FIELDS|{'dcc_record_id','dcc_batch_id','dcc_attempt_id','dcc_execution_id','supplier_file_id'}:
                if key not in canonical and key in persisted:canonical[key]=deepcopy(persisted[key])
        if not canonical or not canonical.get('task_id'):
            return
        task=json_get(db,'platform_tasks',canonical['task_id'],s['tenant_id'])
        if not task or not task.get('dcc_managed'):
            return
        task=self._dcc_task(db,s,task['id'],internal=True)
        row=db.execute('SELECT data FROM customers WHERE id=? AND tenant_id=?',(canonical.get('customer_id'),s['tenant_id'])).fetchone()
        if not row:
            return
        customer=load(row['data']);rid=canonical.get('dcc_record_id') or customer.get('dcc_record_id')
        if not rid:
            return
        record=self._dcc_record(db,s,task,rid);expected=self.dcc_call_context(db,s,task,customer)
        if canonical.get('dcc_record_id') and (canonical['dcc_record_id']!=record['id'] or canonical.get('dcc_batch_id',record['batch_id'])!=record['batch_id']):
            return
        ended=canonical.get('ended_at') or canonical.get('phase') in ('ended','saved')
        if not ended:
            if record.get('call_state')!='in_flight':
                record.update(call_state='in_flight',revision=record['revision']+1,updated_at=now());self._dcc_put(db,record)
            return
        if not canonical.get('supplier_file_id') or not canonical.get('dcc_execution_id'):
            record['review_reasons']=list(dict.fromkeys(record['review_reasons']+['实际通次缺少持久化供应商file/执行期，不按当前最新批次盲配']))
            record.update(revision=record['revision']+1,updated_at=now());self._dcc_put(db,record)
            return
        raw=dict(event_id='core:'+id,kind='call',call_id=id,file_id=canonical['supplier_file_id'],
            phone=record['phone'],lead_code=record['lead_code'],batch_id=record['batch_id'],evidence_trusted=True,source='已持久化本地模拟通次',
            customer_answered=canonical.get('customer_answered',canonical.get('answered')),agent_answered=canonical.get('agent_answered'))
        for key in RESULT_FIELDS-set(raw):
            if key in canonical:
                raw[key]=deepcopy(canonical[key])
        self._dcc_result(db,s,task,record,raw,internal=True)

    def _dcc_public(self, db, s, task, record, detail=False):
        keys=('id','tenant_id','task_id','customer_id','supplier_task_id','import_batch_id','batch_id','root_batch_id','batch_kind','batch_name','source',
            'name','phone','lead_code','external_document_id','business_type','category_id','priority','priority_raw','note','R','imported','original_data','row_id','source_customer_id','source_snapshot',
            'import_state','submission_state','supplier_file_id','current_file_id','current_execution_id','supplier_deleted','deletion_state','call_state',
            'customer_answered','short_hangup','short_hangup_state','revision','created_at','updated_at','review_reasons','import_reason')
        result={k:deepcopy(record[k]) for k in keys if k in record}
        result.update(record_id=record['id'],simulation=True,external_sent=False,retry_plans=deepcopy(record['retry_plans']))
        shared=[a for a in self._dcc_rows(db,s,'attempt',task['id']) if a['lead_code']==record['lead_code'] and a['phone']==record['phone']]
        result['quota']=dict(limit=2,used=sum(a['state'] in ('accepted','rejected') for a in shared),occupied=sum(a['state'] in ('pending','unknown','pending_review','dispatching') for a in shared),remaining=max(0,2-len(shared)))
        actions=[];reasons={};writable=(s['role'] in ('SUPER','ADMIN') or s['role']=='OPERATOR' and (task.get('status')!='draft' or task.get('created_by')==s['user_id'])) and task['status'] not in TERMINAL
        if writable and record['submission_state']=='pending' and not record.get('review_reasons'):
            actions.append('submit')
        entries=[self._dcc_get_entry(db,s,task,record,id) for id in record['submission_ids']+record['attempt_ids']]
        if writable and any(a['state'] in ('unknown','pending','pending_review','dispatching') for a in entries):
            actions.append('reconcile');reasons['submit']='原提交结果待核，只核对，不新增请求或重拨'
        allowed,reason=self._dcc_retry_status(db,s,task,record)
        plans=[p for p in record['retry_plans'] if p['state'] in ('queued','manual_required','failed')]
        if writable and allowed and plans:
            actions.append('retry' if plans[-1]['mode']=='manual' else 'evaluate')
        else:
            reasons['retry']=reason or '没有符合11类明确失败且最后一通声明的待执行计划'
        if writable and record.get('current_file_id') and not record.get('supplier_deleted') and record.get('deletion_state') not in ('pending','pending_review'):
            actions.extend(['result','delete'])
        if writable and record.get('deletion_state') in ('pending','pending_review'):
            actions.append('reconcile-delete')
        deliveries=[self._dcc_get_entry(db,s,task,record,id) for id in record['delivery_ids']]
        if writable and any(d['state']!='success' for d in deliveries):
            actions.append('callback')
        result.update(allowed_actions=actions,reasons=reasons,results=[{k:deepcopy(v) for k,v in r.items() if not k.startswith('_')} for r in record['results']])
        if detail:
            result['submissions']=[redact({k:deepcopy(v) for k,v in a.items() if k not in ('responses',)}) for a in entries]
            result['responses']=[dict(submission_id=a['id'],responses=[{k:deepcopy(v) for k,v in e.items() if k!='fingerprint'} for e in a.get('responses',[])]) for a in entries]
            result['deliveries']=[{k:deepcopy(v) for k,v in d.items() if k in ('id','stage','state','attempts','revision','created_at','simulation','external_sent','route_reason')} for d in deliveries]
            result['deletions']=[redact(self._dcc_get_entry(db,s,task,record,id)) for id in record['deletion_ids']]
        return result

    def _dcc_retry(self, db, s, task, record, body, automatic=False, clock=None):
        plans=[p for p in record['retry_plans'] if p['state'] in ('queued','manual_required','failed')]
        plan=next((p for p in plans if p['id']==body.get('plan_id')),plans[-1] if plans else None)
        if not plan:
            fail('没有可执行的失败补提交计划','DCC_NO_RETRY_PLAN',409)
        if automatic!=(plan['mode']=='automatic'):
            fail('自动三类须满两分钟由evaluate推进，其他八类必须人工操作','DCC_RETRY_MODE',409)
        if automatic and _clock(plan['next_at'])>(clock or _clock()):
            fail('确认失败后尚未满120秒','DCC_RETRY_NOT_DUE',409)
        if body.get('confirmed') is not True:
            fail('补提交需要明确确认','DCC_CONFIRM_REQUIRED',409)
        allowed,reason=self._dcc_retry_status(db,s,task,record)
        if not allowed:
            fail(reason,'DCC_RETRY_BLOCKED',409)
        attempt=self._dcc_submit(db,s,task,record,_scenario(body),plan)
        self.audit(db,s,'dcc-retry-auto' if automatic else 'dcc-retry-manual','dcc-records',record['id'],after=dict(attempt_id=attempt['id'],state=attempt['state'],simulation=True))
        return attempt

    def _dcc_delete(self, db, s, task, record, body, reconcile=False):
        if self._dcc_active_phone(db,s,task,record):
            fail('存在在途/话后通话，不能假定删除能撤销呼叫','ACTIVE_CALL',409)
        scenario=_scenario(body)
        if reconcile:
            if not record['deletion_ids']:
                fail('没有原删除请求可核对','DCC_NO_DELETION',409)
            deletion=self._dcc_get_entry(db,s,task,record,record['deletion_ids'][-1])
        else:
            if record.get('supplier_deleted'):
                fail('该精确供应商批次已删除，不影响历史/同号其他批次','DCC_DELETED',409)
            if record.get('deletion_state') in ('pending','pending_review'):
                fail('原删除结果待核，不能重复发请求','DCC_PENDING_REVIEW',409)
            if not record.get('current_file_id') or body.get('file_id')!=record['current_file_id'] or body.get('batch_id')!=record['batch_id'] or body.get('phone')!=record['phone']:
                fail('删除须精确指定本批次/原始号码/当前file_id','DELETION_TARGET_CONFLICT',409)
            deletion=dict(id=self._dcc_id(s,'submission','deletion:'+ident('request')),dcc_entity='deletion',tenant_id=s['tenant_id'],task_id=task['id'],record_id=record['id'],
                target=dict(batch_id=record['batch_id'],phone=record['phone'],file_id=record['current_file_id'],supplier_task_id=record['supplier_task_id']),state='pending',responses=[],created_at=now(),revision=1,simulation=True)
            record['deletion_ids'].append(deletion['id'])
        outcome={'success':'success','error':'rejected','pending':'pending_review'}[scenario]
        deletion['responses'].append(dict(at=now(),scenario=scenario,outcome=outcome))
        if deletion['state']=='success' and outcome!='success':
            record['review_reasons'].append('晚到删除结果冲突，保留原成功不恢复号码')
        else:
            deletion['state']=outcome
        deletion['revision']+=1;record['deletion_state']=deletion['state']
        if deletion['state']=='success':
            record['supplier_deleted']=True;self._dcc_customer_ready(db,s,record,False,record.get('current_execution_id',''))
        if record['source']=='api':
            self._dcc_delivery(db,s,record,'supplier_deletion',deletion['id'],dict(deletion_state=deletion['state'],supplier_deleted=record['supplier_deleted']))
        self._dcc_put(db,deletion)

    def _dcc_callbacks(self, db, s, task, record, body):
        if record['source']!='api':
            fail('手工来源不回传DCC应用','DCC_MANUAL_SOURCE',409)
        if body.get('delivery_id') and body['delivery_id'] not in record['delivery_ids']:
            fail('补送对象不属于当前记录','NOT_FOUND',404)
        scenario=_scenario(body);app=self._resource_raw(db,'applications',record.get('source_application_id'))
        valid=app and app['enabled'] and s['tenant_id'] in app.get('allowed_tenant_ids',[]) and app.get('callback_url')==record.get('callback_url_snapshot')
        for id in record['delivery_ids']:
            delivery=self._dcc_get_entry(db,s,task,record,id)
            if body.get('delivery_id') and id!=body['delivery_id']:
                continue
            if delivery['state']=='success':
                continue
            if not valid:
                delivery.update(state='pending',route_reason='原应用授权或接收地址变化，未发出且不自动改投新地址')
            else:
                delivery['attempts'].append(dict(at=now(),scenario=scenario,simulation=True,external_sent=False))
                delivery['state']=scenario;delivery.pop('route_reason',None)
            delivery['revision']+=1;self._dcc_put(db,delivery)

    def dcc_dispatch(self, db, method, p, body, params, s):
        if len(p)<3 or p[0]!='tasks' or p[2] not in ('dcc-records','import-api','import-manual','dcc-evaluate','dcc-settings'):
            return None
        write=method!='GET';task=self._dcc_task(db,s,p[1],write=write)
        meta=self._dcc_meta(db,s,task)
        if len(p)==3 and p[2] in ('import-api','import-manual') and method=='POST':
            return 200,self._dcc_import(db,s,task,body,'api' if p[2]=='import-api' else 'manual')
        if len(p)==3 and p[2]=='dcc-settings' and method=='POST':
            _only(body,{'revision','request_id','confirmed','native_retry_excluded','navigation_ready'})
            key,signature,replay=self._dcc_replay(db,s,task,'settings',body)
            if replay is not None:return 200,replay
            require_revision(task,body);self._dcc_writable(task)
            if body.get('confirmed') is not True or body.get('native_retry_excluded') is not True:
                fail('必须明确确认11类失败不会被供应商原生重呼覆盖','DCC_CONFIRM_REQUIRED',409)
            meta.update(retry_confirmed=True,native_retry_excluded=True,navigation_ready=boolean(body.get('navigation_ready',False),'导航确认'),revision=meta['revision']+1)
            self._dcc_put(db,meta)
            result=dict(ok=True,settings={k:v for k,v in meta.items() if k in ('retry_confirmed','native_retry_excluded','navigation_ready','revision')},simulation=True)
            self._dcc_receipt(db,s,task,key,signature,result);self.audit(db,s,'dcc-settings','tasks',task['id'],after=result)
            return 200,result
        if len(p)==3 and p[2]=='dcc-evaluate' and method=='POST':
            _only(body,{'revision','request_id','simulated_now','scenario','confirmed'})
            key,signature,replay=self._dcc_replay(db,s,task,'evaluate',body)
            if replay is not None:return 200,replay
            require_revision(task,body);self._dcc_writable(task)
            clock=_clock(body.get('simulated_now'));items=[];blocked=[]
            for record in self._dcc_rows(db,s,'record',task['id']):
                plans=[p for p in record['retry_plans'] if p['mode']=='automatic' and p['state'] in ('queued','failed') and _clock(p['next_at'])<=clock]
                if not plans:continue
                try:
                    attempt=self._dcc_retry(db,s,task,record,dict(body,plan_id=plans[-1]['id']),automatic=True,clock=clock)
                    items.append(dict(record_id=record['id'],attempt_id=attempt['id'],state=attempt['state']))
                except APIError as error:
                    blocked.append(dict(record_id=record['id'],reason=error.message,code=error.code))
            result=dict(items=items,blocked=blocked,simulation=True,external_sent=False,simulated_now=clock.isoformat())
            self._dcc_receipt(db,s,task,key,signature,result)
            return 200,result
        if p[2]!='dcc-records':
            fail('DCC接口不存在','NOT_FOUND',404)
        if len(p)==3 and method=='GET':
            records=self._dcc_rows(db,s,'record',task['id'])
            if s['role']=='AGENT':
                owned={r['id'] for r in db.execute('SELECT id FROM customers WHERE tenant_id=? AND owner_id=?',(s['tenant_id'],s['user_id']))}
                records=[r for r in records if r['customer_id'] in owned]
            all_records=records
            if params.get('view') not in (None,'','all','failures'):
                fail('DCC记录view仅all/failures')
            if params.get('view')=='failures':
                records=[r for r in records if r['import_state'] in ('rejected','unknown') or r.get('review_reasons') or r.get('retry_plans') or r.get('deletion_state')=='pending_review' or any(v.get('failure_reason') or v.get('outcome_state') in ('failed','unknown') for v in r['results']) or any(self._dcc_get_entry(db,s,task,r,id).get('state')=='error' for id in r['delivery_ids'])]
            if params.get('failure_reason'):
                reason=text(params['failure_reason'],'失败原因',500)
                records=[r for r in records if any(v.get('failure_reason','').strip()==reason for v in r['results']) or any(p.get('failure_reason')==reason for p in r['retry_plans'])]
            for key in ('source','import_state','batch_id','call_state'):
                if params.get(key):records=[r for r in records if r.get(key)==params[key]]
            if params.get('q'):
                q=text(params['q'],'搜索',200).casefold();records=[r for r in records if q in (r['name']+' '+r['phone']+' '+r['lead_code']+' '+r.get('external_document_id','')).casefold()]
            result=paginate([self._dcc_public(db,s,task,r) for r in records],params)
            result.update(summary=dict(total=len(all_records),saved=len(all_records),accepted=sum(r['import_state']=='accepted' for r in all_records),rejected=sum(r['import_state']=='rejected' for r in all_records),pending=sum(r['import_state'] in ('pending','unknown') for r in all_records),calls=sum(len(r['results']) for r in all_records),short_hangups=sum(r.get('short_hangup') is True for r in all_records)),
                task_revision=task['revision'],settings={k:v for k,v in meta.items() if k in ('retry_confirmed','native_retry_excluded','navigation_ready')},rules=dict(automatic=list(AUTO_REASONS),manual=list(MANUAL_REASONS),wait_seconds=120,shared_retry_limit=2),simulation=True)
            return 200,result
        if len(p)<4:
            fail('DCC接口不存在','NOT_FOUND',404)
        record=self._dcc_record(db,s,task,p[3])
        if len(p)==4 and method=='GET':
            return 200,self._dcc_public(db,s,task,record,True)
        if len(p)!=5 or method!='POST':
            fail('DCC接口不存在','NOT_FOUND',404)
        action=p[4]
        allowed={'submit':{'scenario'},'reconcile':{'scenario','submission_id','response'},'result':{'result'},'retry':{'scenario','confirmed','plan_id'},
            'delete':{'scenario','file_id','batch_id','phone'},'reconcile-delete':{'scenario'},'callback':{'scenario','delivery_id'}}
        if action not in allowed:fail('DCC操作不存在','NOT_FOUND',404)
        _only(body,{'revision','request_id'}|allowed[action])
        key,signature,replay=self._dcc_replay(db,s,task,action+':'+record['id'],body)
        if replay is not None:return 200,replay
        require_revision(record,body)
        if action not in ('result','reconcile','reconcile-delete','callback'):
            self._dcc_writable(task)
        if action=='submit':
            self._dcc_submit(db,s,task,record,_scenario(body))
        elif action=='reconcile':
            ids=record['submission_ids']+record['attempt_ids']
            entry=self._dcc_get_entry(db,s,task,record,body.get('submission_id') or (ids[-1] if ids else ''))
            if 'response' in body:
                raw=body['response']
                if not isinstance(raw,dict):fail('受理响应须为对象')
                _only(raw,{'result','data','message','synthetic_unknown'})
                if 'message' in raw:text(raw['message'],'供应商原消息',500,False)
                if 'synthetic_unknown' in raw:boolean(raw['synthetic_unknown'],'synthetic_unknown')
                if raw.get('data') is not None and not isinstance(raw['data'],dict):fail('data须为单号响应对象')
                if isinstance(raw.get('data'),dict):
                    _only(raw['data'],{'task_id','file_id','import_total','success_total','invalid_total'})
                    for field in ('task_id','file_id'):
                        if field in raw['data']:text(raw['data'][field],field,200,False)
            self._dcc_apply_submission(db,s,task,record,entry,_scenario(body),raw=body.get('response'))
            self._dcc_put(db,entry)
            for plan in record['retry_plans']:
                if plan.get('attempt_id')==entry['id']:plan['state']={'accepted':'submitted','rejected':'failed'}.get(entry['state'],'pending_review')
        elif action=='result':
            self._dcc_result(db,s,task,record,body.get('result'))
        elif action=='retry':
            self._dcc_retry(db,s,task,record,body)
        elif action in ('delete','reconcile-delete'):
            self._dcc_delete(db,s,task,record,body,action=='reconcile-delete')
        elif action=='callback':
            self._dcc_callbacks(db,s,task,record,body)
        if action not in ('submit','retry','result'):
            record.update(revision=record['revision']+1,updated_at=now());self._dcc_put(db,record)
        result=self._dcc_public(db,s,task,record,True)
        self._dcc_receipt(db,s,task,key,signature,result)
        self.audit(db,s,'dcc-'+action,'dcc-records',record['id'],after=dict(task_id=task['id'],import_state=record['import_state'],deletion_state=record['deletion_state'],simulation=True))
        return 200,result
