"""Typed, tenant-scoped platform resource maintenance. Supplier operations stay local."""
from __future__ import annotations

from copy import deepcopy
from datetime import date, datetime
import base64
import binascii
import re
import secrets
from urllib.parse import urlsplit

try:
    from .platform_common import (dump, load, now, password_hash, fail, ident, text, boolean,
        integer, require_revision, paginate, redact, json_rows, json_get, json_put, digest)
except ImportError:
    from platform_common import (dump, load, now, password_hash, fail, ident, text, boolean,
        integer, require_revision, paginate, redact, json_rows, json_get, json_put, digest)


def field(key, label, type='text', **kw):
    return dict(key=key, label=label, type=type, **kw)


def choice(key, label, values, **kw):
    return field(key, label, 'select', options=[dict(value=v, label=n) for v, n in values], **kw)


def ref(key, label, resource, multiple=False, **kw):
    return field(key, label, 'multireference' if multiple else 'reference', resource=resource, multiple=multiple, **kw)


def form(label, fields, description='维护服务器持久化配置；外部供应商保持本地模拟。', **kw):
    return dict(label=label, description=description, fields=[field('name', '名称', required=True, max_length=60)] + fields + [field('enabled', '启用', 'checkbox')], can_create=True, can_edit=True, can_delete=True, **kw)


FORMS = {
    'accounts': form('账号管理', [field('username', '登录账号', required=True, max_length=32),
        choice('role', '角色', [('SUPER','超级管理员'),('ADMIN','租户管理员'),('OPERATOR','运营'),('AGENT','坐席')]),
        ref('tenant_ids', '所属租户', 'tenants', True),
        field('memberships', '租户成员', 'json', description='数组：{tenant_id,role:ADMIN|OPERATOR|AGENT,enabled}；仅维护有权租户。'),
        field('password', '新密码', 'password', min=8, max_length=256)]),
    'tenants': form('租户管理', [field('code','租户编码',required=True,max_length=32),
        choice('type','租户类型',[('brand','品牌'),('dealer','门店'),('service','服务商')]),
        field('brand_id','品牌标识',max_length=64), field('store_code','门店编码',max_length=64),
        field('accepts_nurture_delivery','可接收培育下发','checkbox')]),
    'agents': form('坐席维护', [ref('user_id','平台账号','accounts', required=True), ref('extension_id','分机','extensions',required=True),
        ref('skill_ids','关联技能','skills',True), field('skill_levels','技能等级','json',description='对象：技能ID为key，等级为1至10整数；仅可填写已关联技能。')]),
    'skills': form('技能管理',[field('code','技能编码',required=True,max_length=32)]),
    'outbound-groups': form('外呼组管理',[ref('agent_ids','坐席成员','agents',True)]),
    'queues': form('队列管理',[ref('skill_ids','关联技能','skills',True),ref('agent_ids','坐席成员','agents',True),
        choice('strategy','分配策略',[('round_robin','轮询'),('longest_idle','最长空闲')]),
        field('priority','优先级','number',min=1,max=1000000),field('max_wait_seconds','最长等待秒数','number',min=1,max=3600),
        choice('timeout_action','超时处理',[('hangup','挂断'),('voicemail','模拟留言')])]),
    'numbers': form('号码管理',[field('phone','号码',required=True,max_length=32),
        choice('purpose','用途',[('outbound','呼出'),('inbound','呼入'),('both','呼入/呼出')]),
        field('provider_enabled','模拟厂商启用','checkbox'),ref('alicti_account_id','AliCti账号','alicti-accounts',required=True)]),
    'number-pools': form('号码池管理',[ref('number_ids','号码清单','numbers',True),field('is_default','默认号码池','checkbox'),
        choice('mode','类型',[('number_group','号码群组'),('trunk_group','中继群组')]),field('trunk_group','模拟中继组',max_length=60)]),
    'extensions': form('分机管理',[field('extension_number','分机号',required=True,max_length=11),field('area_code','区号',max_length=8),
        choice('call_permission','呼叫权限',[('both','呼入/呼出'),('outbound','呼出'),('inbound','呼入')]),field('recording_enabled','录音开关（模拟）','checkbox')]),
    'time-conditions': form('时间条件',[choice('mode','日期范围',[('weekly','按星期'),('date','固定日期')]),
        field('weekdays','星期','json',description='ISO星期数组，周一1至周日7。'),field('date_start','开始日期',max_length=10),field('date_end','结束日期',max_length=10),
        field('time_start','开始时间',required=True,max_length=5),field('time_end','结束时间',required=True,max_length=5),field('priority','优先级','number',min=1,max=1000000)]),
    'alicti-accounts': form('AliCti账号管理',[field('code','模拟账号编码',required=True,max_length=32),ref('tenant_ids','授权租户','tenants',True)]),
    'applications': form('应用接入管理',[ref('allowed_tenant_ids','可访问租户','tenants',True),field('callback_url','模拟回调地址',max_length=2048)],
        '仅本地演示应用；不请求回调，不生成生产凭据；演示凭据仅轮换时展示一次。'),
    'inbound-rules': form('呼入规则',[ref('number_id','接入号码','numbers',required=True),field('priority','优先级','number',min=1,max=1000000),
        ref('time_condition_id','时间条件','time-conditions'),field('prefix','主叫前缀',max_length=20),
        choice('destination_type','接听去向',[('queue','队列'),('ivr','语音流程'),('phone','指定模拟电话'),('extension','分机')]),
        ref('queue_id','队列','queues'),ref('ivr_flow_id','语音流程','ivr-flows'),ref('extension_id','分机','extensions'),field('destination_phone','指定模拟电话',max_length=32)]),
    'ivr-flows': form('IVR流程',[field('script','合成语音文本','textarea',max_length=4000),
        field('steps','本地流程节点','json',description='最多50个节点。type仅play/menu/queue/extension/phone/hangup；节点可有id/next，play需text，menu需choices(数字键到节点id)，转接需同租户queue_id/extension_id或phone；禁止代码。')]),
}
FORMS['tenants']['can_delete'] = False
# The 1.1.1 maintenance controls remain explicit typed fields, never a JSON escape hatch.
def _extend(kind, fields):
    FORMS[kind]['fields'][-1:-1] = fields

_extend('accounts', [field('mobile','登录手机号',max_length=11), field('avatar','头像（本地图片data URI）','textarea',max_length=2800000),
    field('reuse_existing','已确认复用该手机号现有账号，仅加入当前租户','checkbox')])
_extend('tenants', [field('description','租户描述','textarea',max_length=50),ref('alicti_account_id','独占AliCti账号','alicti-accounts')])
_extend('agents', [field('cno','坐席工号（保留前导0）',max_length=10),field('area_code','区号',max_length=8),
    field('accept_new_tasks','接收新任务','checkbox'),field('asr_enabled','模拟语音识别','checkbox'),field('quality_check_enabled','模拟质检','checkbox')])
for f in FORMS['agents']['fields']:
    if f['key'] in ('user_id','extension_id'):
        f.pop('required',None)
_extend('outbound-groups', [field('gno','外呼组编号（留空本地生成）',max_length=20),field('comment','描述',max_length=100)])
_extend('numbers', [field('local_outbound_enabled','本地允许新外呼（停用不关闭呼入）','checkbox')])
_extend('number-pools',[field('comment','备注',max_length=100)])
_extend('extensions',[choice('call_scope','可呼叫范围',[('all','全部'),('domestic','国内'),('local','本地'),('internal','仅内部')]),
    field('direct_outbound','允许摘机外呼','checkbox'),field('inbound_recording','呼入录音（模拟）','checkbox'),field('outbound_recording','呼出录音（模拟）','checkbox'),
    choice('codec','接入语音编码',[('alaw,ulaw','G.711'),('myopus,alaw,ulaw','Opus/G.711')]),field('jitter_buffer','网络防抖','checkbox'),field('denoise','降噪','checkbox')])
_extend('time-conditions',[choice('time_type','时间类型',[('continuous','连续'),('interval','间隔')])])
_extend('alicti-accounts',[field('enterprise_id','AliCti账号ID（本地登记，非已验证）',max_length=16),field('brand_customer_name','客户/品牌名称',max_length=80),
    field('credential_configured','登记为已准备凭据（不输入真实密钥）','checkbox'),
    field('caller_navigations','外显导航','json',description='数组：{name,customer_clids_group}；同账号标识不可重复，仅本地模拟登记。'),field('remark','备注','textarea',max_length=500)])
DEFAULTS = {
    'skills': {}, 'tenants': {'type':'dealer'},
    'agents': {'skill_ids':[], 'skill_levels':{}}, 'outbound-groups': {'agent_ids':[]},
    'queues': {'skill_ids':[], 'agent_ids':[], 'strategy':'round_robin','priority':1,'max_wait_seconds':60,'timeout_action':'hangup'},
    'numbers': {'purpose':'both','provider_enabled':True},
    'number-pools': {'number_ids':[],'is_default':False,'mode':'number_group','trunk_group':''},
    'extensions': {'area_code':'','call_permission':'both','recording_enabled':False},
    'time-conditions': {'mode':'weekly','weekdays':[1,2,3,4,5],'date_start':'','date_end':'','time_start':'09:00','time_end':'18:00','priority':1},
    'alicti-accounts': {}, 'applications': {'callback_url':''},
    'inbound-rules': {'priority':1,'time_condition_id':None,'prefix':'','destination_type':'queue','queue_id':None,'ivr_flow_id':None,'extension_id':None,'destination_phone':''},
    'ivr-flows': {'script':'','steps':[{'id':'end','type':'hangup'}]},
}
DEFAULTS['tenants'].update(description='',alicti_account_id=None)
DEFAULTS['agents'].update(cno='',area_code='021',accept_new_tasks=True,asr_enabled=False,quality_check_enabled=True)
DEFAULTS['outbound-groups'].update(gno='',comment='')
DEFAULTS['numbers'].update(local_outbound_enabled=True)
DEFAULTS['number-pools'].update(comment='')
DEFAULTS['extensions'].update(call_scope='all',direct_outbound=True,inbound_recording=False,outbound_recording=False,codec='alaw,ulaw',jitter_buffer=False,denoise=False)
DEFAULTS['time-conditions'].update(time_type='continuous')
DEFAULTS['alicti-accounts'].update(tenant_ids=[],enterprise_id='',brand_customer_name='',credential_configured=False,caller_navigations=[],remark='')
REFS = {
    'agents': {'user_id':'accounts','extension_id':'extensions','skill_ids':'skills'},
    'outbound-groups': {'agent_ids':'agents'}, 'queues': {'skill_ids':'skills','agent_ids':'agents'},
    'numbers': {'alicti_account_id':'alicti-accounts'}, 'number-pools': {'number_ids':'numbers'},
    'inbound-rules': {'number_id':'numbers','time_condition_id':'time-conditions','queue_id':'queues','ivr_flow_id':'ivr-flows','extension_id':'extensions'},
}
TASK_REFS = {'group_id':'outbound-groups','queue_id':'queues','number_pool_id':'number-pools','caller_number_id':'numbers','time_condition_id':'time-conditions','ivr_flow_id':'ivr-flows','voice_flow_id':'ivr-flows'}


def task_refers(task,seen):
    return any((target,task.get(key)) in seen for key,target in TASK_REFS.items()) or any(('agents',id) in seen for id in (task.get('agent_ids') or [])) or any(('time-conditions',id) in seen for id in (task.get('allowed_time_ids') or [])+(task.get('forbidden_time_ids') or []))


class ResourceMixin:
    def enrich_session(self, db, session, required=True):
        if not session:
            if required:
                fail('请先登录','UNAUTHENTICATED',401)
            return None
        row = db.execute('SELECT u.*,a.enabled AS account_enabled FROM users u JOIN platform_accounts a ON a.user_id=u.id WHERE u.id=?', (session.get('user_id'),)).fetchone()
        if not row or not row['account_enabled']:
            if required:
                fail('账号已停用或不存在','UNAUTHENTICATED',401)
            return None
        result = dict(session)
        global_role = row['role']
        memberships = [dict(r) for r in db.execute('SELECT * FROM platform_memberships WHERE user_id=? ORDER BY tenant_id',(row['id'],))]
        enabled_tenants = {r['id'] for r in db.execute("SELECT id FROM platform_resources WHERE kind='tenants' AND json_extract(data,'$.enabled')=1")}
        tids = sorted(enabled_tenants if global_role == 'SUPER' else {m['tenant_id'] for m in memberships if m['enabled'] and m['tenant_id'] in enabled_tenants})
        role = global_role
        tid = result.get('tenant_id')
        if tid:
            if tid not in tids:
                if required:
                    fail('当前租户或成员已停用，请重新选择有效范围','CONTEXT_REQUIRED',403)
                return None
            if global_role != 'SUPER':
                role = next(m['role'] for m in memberships if m['tenant_id'] == tid and m['enabled'])
        elif global_role != 'SUPER' and memberships:
            role = memberships[0]['role']
        result.update(name=row['name'], username=row['username'], role=role, global_role=global_role,
                      tenant_ids=dump(tids), memberships=[dict(tenant_id=m['tenant_id'],role=m['role'],enabled=bool(m['enabled']),revision=m['revision']) for m in memberships])
        return result

    def _resource_context(self, db, session, manage=False):
        session = self.enrich_session(db, session)
        if session.get('platform') != 'cloud' or not session.get('tenant_id'):
            fail('请先选择云外呼平台及有效租户','CONTEXT_REQUIRED',403)
        if manage and session['role'] not in ('SUPER','ADMIN'):
            fail('当前身份无资源维护权限','FORBIDDEN',403)
        return session

    def _resource_raw(self, db, kind, id):
        if kind not in FORMS:
            fail('资源类型不存在','NOT_FOUND',404)
        row = db.execute('SELECT data FROM platform_resources WHERE kind=? AND id=?',(kind,id)).fetchone()
        return load(row['data']) if row else None

    def _account_members(self, db, user_id):
        return [dict(tenant_id=r['tenant_id'],role=r['role'],enabled=bool(r['enabled']),revision=r['revision']) for r in db.execute('SELECT * FROM platform_memberships WHERE user_id=? ORDER BY tenant_id',(user_id,))]

    def _public_resource(self, db, kind, obj, session):
        obj = redact(obj)
        if kind == 'accounts':
            members = deepcopy(obj.get('memberships',self._account_members(db,obj['id'])))
            if session['role'] != 'SUPER':
                members = [m for m in members if m['tenant_id'] == session['tenant_id']]
                obj['tenant_ids'] = [m['tenant_id'] for m in members]
                obj['memberships'] = members
                if members:
                    obj['role'] = members[0]['role']
                    obj['enabled'] = obj['enabled'] and members[0]['enabled']
            else:
                obj['memberships'] = members
                if obj.get('role') != 'SUPER':
                    obj['tenant_ids'] = [m['tenant_id'] for m in members]
        return obj

    def _resource_visible(self, db, kind, obj, session):
        if kind == 'accounts':
            if session['role'] == 'SUPER':
                return True
            if obj.get('role') == 'SUPER':
                return False
            return bool(db.execute('SELECT 1 FROM platform_memberships WHERE user_id=? AND tenant_id=?',(obj['id'],session['tenant_id'])).fetchone())
        if kind == 'tenants':
            return session['role'] == 'SUPER' or obj['id'] == session['tenant_id']
        if kind == 'alicti-accounts':
            return session['role']=='SUPER' or session['tenant_id'] in obj.get('tenant_ids',[])
        return obj['tenant_id'] == session['tenant_id']

    def list_resource(self, db, kind, session, enabled_only=False):
        session = self._resource_context(db,session)
        if kind not in FORMS:
            fail('资源类型不存在','NOT_FOUND',404)
        items = []
        for row in db.execute('SELECT data FROM platform_resources WHERE kind=? ORDER BY rowid',(kind,)):
            obj = load(row['data'])
            if self._resource_visible(db,kind,obj,session):
                obj = self._public_resource(db,kind,obj,session)
                if not enabled_only or obj['enabled']:
                    items.append(obj)
        if session['role'] == 'AGENT' and kind == 'agents':
            items = [o for o in items if o.get('user_id') == session['user_id']]
        return items

    def get_resource(self, db, kind, id, session, require_enabled=False):
        session = self._resource_context(db,session)
        obj = self._resource_raw(db,kind,id)
        if not obj or not self._resource_visible(db,kind,obj,session):
            fail('对象不存在或不属于当前租户','NOT_FOUND',404)
        if session['role'] == 'AGENT' and kind == 'agents' and obj.get('user_id') != session['user_id']:
            fail('只能访问本人坐席','FORBIDDEN',403)
        obj = self._public_resource(db,kind,obj,session)
        if require_enabled and not obj['enabled']:
            fail('引用的资源已停用','RESOURCE_DISABLED',409,dict(kind=kind,id=id))
        return obj

    def audit(self, db, session, action, kind, object_id, before=None, after=None):
        if kind=='accounts' and session.get('role')!='SUPER':
            before=self._public_resource(db,kind,before,session) if isinstance(before,dict) and 'id' in before else before
            after=self._public_resource(db,kind,after,session) if isinstance(after,dict) and 'id' in after else after
        obj = dict(id=ident('audit'),tenant_id=session.get('tenant_id'),user_id=session['user_id'],
                   action=action,kind=kind,object_id=str(object_id),created_at=now(),
                   before=redact(before),after=redact(after))
        db.execute('INSERT INTO platform_audit VALUES(?,?,?,?,?,?,?,?)',
                   (obj['id'],obj['tenant_id'],obj['user_id'],action,kind,str(object_id),obj['created_at'],dump(obj)))

    def _resource_write(self, db, kind, obj):
        db.execute('INSERT INTO platform_resources VALUES(?,?,?,?) ON CONFLICT(kind,id) DO UPDATE SET data=excluded.data',
                   (kind,obj['id'],obj['tenant_id'],dump(obj)))

    def _config_record(self, db, session, kind, obj, action):
        stamp=now()
        record=dict(id=ident('config'),tenant_id=obj.get('tenant_id') or session['tenant_id'],kind=kind,object_id=obj['id'],
                    name=obj['name'],action=action,status='success',simulation=True,revision=1,retry_count=0,
                    message='已保存本地模拟配置；未请求供应商，不代表生产同步成功',created_at=stamp,updated_at=stamp,history=[])
        json_put(db,'platform_config_records',record)

    def _ids(self, value, label, maximum=500):
        if not isinstance(value,list) or len(value)>maximum or any(not isinstance(v,str) or not v or len(v)>100 for v in value) or len(set(value))!=len(value):
            fail(label+'须为不重复的有效ID数组')
        return value[:]

    def _validate_generic(self, db, kind, obj, session):
        for f in FORMS[kind]['fields']:
            key=f['key']
            if key not in obj:
                if f.get('required'):
                    fail(f['label']+'为必填项')
                continue
            value=obj[key]
            if f['type'] in ('text','textarea'):
                obj[key]=text(value,f['label'],f.get('max_length',60),f.get('required',False))
            elif f['type']=='checkbox':
                obj[key]=boolean(value,f['label'])
            elif f['type']=='number':
                obj[key]=integer(value,f['label'],f.get('min',0),f.get('max',1000000))
            elif f['type']=='select':
                if value not in [v['value'] for v in f['options']]:
                    fail(f['label']+'枚举不正确')
            elif f['type']=='multireference':
                self._ids(value,f['label'])
            elif f['type']=='reference':
                if value in (None,'') and not f.get('required'):
                    obj[key]=None
                elif not isinstance(value,str) or not value or len(value)>100:
                    fail(f['label']+'必须为有效ID')
        for key,target in REFS.get(kind,{}).items():
            values=obj.get(key)
            for id in values if isinstance(values,list) else [values]:
                if not id:
                    continue
                ref_obj=self._resource_raw(db,target,id)
                valid=ref_obj and (ref_obj.get('tenant_id')==session['tenant_id'] or target=='accounts' or target=='alicti-accounts' and session['tenant_id'] in ref_obj.get('tenant_ids',[]))
                if target=='accounts' and ref_obj:
                    member=db.execute('SELECT enabled FROM platform_memberships WHERE user_id=? AND tenant_id=?',(id,session['tenant_id'])).fetchone()
                    valid=ref_obj.get('role')!='SUPER' and member and member['enabled']
                if not valid:
                    fail('引用不存在或不属于当前租户','INVALID_REFERENCE',422,dict(field=key,kind=target,id=id))
                if obj['enabled'] and not ref_obj['enabled']:
                    fail('启用配置不能引用已停用资源','RESOURCE_DISABLED',409,dict(field=key,id=id))

    def _unique(self, db, kind, obj, keys):
        # Early schema-2 synthetic seeds used the same display name for both
        # global AliCti accounts. Preserve old rows without reseeding: unchanged
        # names do not create a new collision, and must not block safe maintenance.
        current=self._resource_raw(db,kind,obj['id']) if kind=='alicti-accounts' else None
        for row in db.execute('SELECT data FROM platform_resources WHERE kind=?',(kind,)):
            other=load(row['data'])
            if other['id']==obj['id'] or kind!='tenants' and other.get('tenant_id')!=obj.get('tenant_id'):
                continue
            for key in keys:
                if key=='name' and current and obj.get(key)==current.get(key):continue
                value=obj.get(key)
                if value not in (None,'',False) and str(value).casefold()==str(other.get(key)).casefold():
                    fail('名称、编码、关联或优先级已被占用','DUPLICATE',409,dict(field=key))

    def _validate_ivr(self, db, obj, session):
        steps=obj.get('steps')
        if not isinstance(steps,list) or not 1<=len(steps)<=50:
            fail('IVR须有1至50个受限本地节点')
        allowed={'play':{'text','next'},'menu':{'text','choices','next'},'queue':{'queue_id','next'},'extension':{'extension_id','next'},'phone':{'phone','next'},'hangup':set()}
        ids=set()
        for step in steps:
            if not isinstance(step,dict) or step.get('type') not in allowed:
                fail('IVR节点类型不支持；不能包含代码')
            if set(step)-({'id','type'}|allowed[step['type']]):
                fail('IVR节点包含未注册字段')
            sid=step.get('id')
            if not isinstance(sid,str) or not re.fullmatch(r'[A-Za-z][A-Za-z0-9_-]{0,31}',sid) or sid in ids:
                fail('IVR节点id无效或重复')
            ids.add(sid)
            if step['type'] in ('play','menu'):
                text(step.get('text'),'节点合成语音',2000)
            if step['type']=='menu':
                choices=step.get('choices')
                if not isinstance(choices,dict) or not choices or len(choices)>12 or any(not isinstance(k,str) or not re.fullmatch(r'[0-9#*]',k) or not isinstance(v,str) for k,v in choices.items()):
                    fail('菜单choices须为数字键到节点ID的映射')
            for key,target in [('queue_id','queues'),('extension_id','extensions')]:
                if step['type']==('queue' if key=='queue_id' else 'extension'):
                    value=step.get(key)
                    if not isinstance(value,str):
                        fail('转接节点缺少目标')
                    self.get_resource(db,target,value,session,require_enabled=obj['enabled'])
            if step['type']=='phone' and not re.fullmatch(r'\+?[0-9]{5,20}',str(step.get('phone',''))):
                fail('模拟电话节点号码格式不正确')
        graph={}
        for step in steps:
            links=list(step.get('choices',{}).values())
            if step.get('next') is not None:
                links.append(step['next'])
            if any(not isinstance(v,str) or v not in ids for v in links):
                fail('IVR的next/choices指向不存在的节点')
            graph[step['id']]=links
        # Deliberately bounded acyclic graph: no arbitrary loops or scripts execute.
        visiting,done=set(),set()
        def visit(id):
            if id in visiting:
                fail('本地IVR流程不允许循环')
            if id in done:
                return
            visiting.add(id)
            for next_id in graph[id]:
                visit(next_id)
            visiting.remove(id); done.add(id)
        for id in graph:
            visit(id)

    def _validate_specific(self, db, kind, obj, session, before):
        keys=['name']
        if kind in ('skills','tenants','alicti-accounts'):
            if not re.fullmatch(r'[A-Za-z0-9_-]{1,32}',obj.get('code','')):
                fail('编码只允许1至32位字母、数字、下划线和短横线')
            keys.append('code')
        if kind=='agents':
            keys+=['user_id','extension_id','cno']
            if not obj.get('cno'):
                obj['cno']=str(secrets.randbelow(9999999)+1).zfill(7)
            if not re.fullmatch(r'[0-9]{3,10}',obj['cno']) or int(obj['cno'])==0:
                fail('坐席工号须为3至10位非全零数字文本，保留前导0')
            if before and before.get('cno') and before['cno']!=obj['cno']:
                fail('已有坐席工号不可更改，请新建坐席','IMMUTABLE_FIELD',409)
            if not re.fullmatch(r'[0-9]{1,8}',obj.get('area_code','')):
                fail('坐席区号须为1至8位数字')
            levels=obj.get('skill_levels',{})
            if not isinstance(levels,dict) or set(levels)-set(obj['skill_ids']):
                fail('技能等级只能包含已关联技能ID')
            for key,value in levels.items():
                integer(value,'技能等级',1,10)
            obj['skill_levels']={id:levels.get(id,5) for id in obj['skill_ids']}
        elif kind=='outbound-groups':
            if not obj.get('gno'):
                obj['gno']='WH'+str(secrets.randbelow(10**10)).zfill(10)
            if not re.fullmatch(r'(?=.*[0-9])[A-Za-z][A-Za-z0-9]{1,19}',obj['gno']):
                fail('外呼组编号须为2至20位、字母开头且含数字')
            if before and before.get('gno') and before['gno']!=obj['gno']:
                fail('外呼组编号创建后不可更改','IMMUTABLE_FIELD',409)
            keys.append('gno')
        elif kind=='queues':
            for row in db.execute("SELECT data FROM platform_resources WHERE kind='queues' AND tenant_id=? AND id!=?",(obj['tenant_id'],obj['id'])):
                other=load(row['data'])
                if set(obj['skill_ids']) & set(other.get('skill_ids',[])):
                    fail('技能已关联其他队列，请先在原队列解除关联','RESOURCE_IN_USE',409)
        elif kind=='numbers':
            if not re.fullmatch(r'\+?[0-9]{5,20}',obj['phone']):
                fail('号码只能含5至20位数字和可选的国际+前缀')
            keys.append('phone')
            if before:
                for source,item in self._incoming_resources(db,'numbers',obj['id'],obj['tenant_id']):
                    if item.get('enabled') and (source=='number-pools' and obj['purpose']=='inbound' or source=='inbound-rules' and obj['purpose']=='outbound'):
                        fail('号码用途与当前号码池/呼入规则引用不兼容，请先解除引用','RESOURCE_IN_USE',409)
        elif kind=='extensions':
            if not re.fullmatch(r'[0-9]{3,11}',obj['extension_number']) or not re.fullmatch(r'[0-9]{0,8}',obj['area_code']):
                fail('分机号须为3至11位数字，区号最多8位数字')
            if before and before['extension_number']!=obj['extension_number']:
                fail('分机号创建后不可更改，请新建分机','IMMUTABLE_FIELD',409)
            keys.append('extension_number')
        elif kind=='number-pools':
            if before and before['mode']!=obj['mode']:
                fail('已有号码池不可更改类型；请新建','IMMUTABLE_FIELD',409)
            if before and before['is_default'] and (before['name']!=obj['name'] or not obj['is_default']):
                fail('默认号码池不能更名或取消默认','RESOURCE_IN_USE',409)
            if obj['is_default']:
                keys.append('is_default')
            if len(obj['number_ids'])>=500:
                fail('号码池须少于500个号码')
            if obj['mode']=='trunk_group' and not obj['trunk_group']:
                fail('中继群组模式须填写本地模拟中继组')
            for nid in obj['number_ids']:
                n=self._resource_raw(db,'numbers',nid)
                if n['purpose']=='inbound' or n['phone'].startswith('400') or (obj['enabled'] and not n['provider_enabled']):
                    fail('号码池只能选择可呼出的有效号码','INVALID_REFERENCE')
        elif kind=='time-conditions':
            keys.append('priority')
            if before and obj['name']!=before['name']:
                fail('时间条件名称创建后不可修改','IMMUTABLE_FIELD',409)
            if not re.fullmatch(r'(?:[01][0-9]|2[0-3]):[0-5][0-9]',obj['time_start']) or not re.fullmatch(r'(?:[01][0-9]|2[0-3]):[0-5][0-9]',obj['time_end']) or obj['time_start']>obj['time_end']:
                fail('须填写同日有效起止时间，结束不能早于开始')
            days=obj.get('weekdays')
            if not isinstance(days,list) or any(type(d) is not int or d not in range(1,8) for d in days) or len(set(days))!=len(days):
                fail('weekdays须为1至7的不重复整数数组')
            if obj['mode']=='weekly' and not days:
                fail('按星期模式须选择至少一天')
            if obj['mode']=='date':
                try:
                    start=date.fromisoformat(obj['date_start']); end=date.fromisoformat(obj['date_end'])
                except (TypeError,ValueError):
                    fail('固定日期模式须填写YYYY-MM-DD有效日期')
                if start>end:
                    fail('结束日期不能早于开始日期')
        elif kind=='alicti-accounts':
            self._validate_provider(db,obj,before)
            keys.append('enterprise_id')
        elif kind=='applications':
            key='allowed_tenant_ids'
            tids=obj.get(key)
            self._ids(tids,'授权租户',100)
            if not tids or obj['tenant_id'] not in tids:
                fail('授权租户必须包含所属租户')
            if session['role']!='SUPER' and tids!=[session['tenant_id']]:
                fail('管理员不能更改其他租户授权','FORBIDDEN',403)
            for tid in tids:
                t=self._resource_raw(db,'tenants',tid)
                if not t or (obj['enabled'] and not t['enabled']):
                    fail('授权租户不存在或停用','INVALID_REFERENCE')
            if kind=='applications':
                url=obj['callback_url']
                if url:
                    try:
                        parsed=urlsplit(url)
                    except ValueError:
                        fail('回调地址不是有效HTTP(S)地址')
                    if parsed.scheme not in ('http','https') or not parsed.hostname or parsed.username or parsed.password or parsed.fragment or any(ord(c)<33 for c in url):
                        fail('回调地址须为无凭据的HTTP(S)地址；仅记录不请求')
        elif kind=='inbound-rules':
            keys.append('priority')
            if before and before['name']!=obj['name']:
                fail('呼入规则名称创建后不可修改','IMMUTABLE_FIELD',409)
            if not re.fullmatch(r'\+?[0-9]{0,20}',obj['prefix']):
                fail('主叫前缀只能包含数字及可选+前缀')
            n=self._resource_raw(db,'numbers',obj['number_id'])
            if n['purpose']=='outbound' or (obj['enabled'] and not n['provider_enabled']):
                fail('接入号码不支持呼入或厂商模拟已停用','INVALID_REFERENCE')
            dest=obj['destination_type']
            key={'queue':'queue_id','ivr':'ivr_flow_id','extension':'extension_id','phone':'destination_phone'}[dest]
            if not obj.get(key):
                fail('必须填写对应的接听去向')
            for other in ('queue_id','ivr_flow_id','extension_id','destination_phone'):
                if other!=key and obj.get(other):
                    fail('接听去向不能同时填写不同类型目标')
            if dest=='phone' and not re.fullmatch(r'\+?[0-9]{5,20}',obj[key]):
                fail('指定模拟电话格式不正确')
        elif kind=='ivr-flows':
            self._validate_ivr(db,obj,session)
        if kind=='tenants':
            self._validate_tenant_binding(db,obj,before)
        self._unique(db,kind,obj,keys)

    def _validate_provider(self, db, obj, before):
        eid=obj.get('enterprise_id','')
        if not isinstance(eid,str) or not re.fullmatch(r'[1-9][0-9]{0,15}',eid) or int(eid)>9007199254740991:
            fail('AliCti账号ID须为不含前导0的安全正整数文本')
        obj['brand_customer_name']=obj.get('brand_customer_name') or obj['name']
        if before and any(before.get(k)!=obj[k] for k in ('enterprise_id','brand_customer_name')):
            fail('AliCti账号ID和客户/品牌创建后不可变更，请新登记','IMMUTABLE_FIELD',409)
        tids=self._ids(obj.get('tenant_ids',[]),'绑定租户',1)
        if tids!=(before.get('tenant_ids',[]) if before else []):
            fail('AliCti绑定须从租户管理维护，每账号最多独占一个租户','BINDING_MANAGED_BY_TENANT',409)
        rows=obj.get('caller_navigations')
        if not isinstance(rows,list) or len(rows)>100:
            fail('外显导航须为最多100项的数组')
        normalized=[];seen=set()
        for row in rows:
            if not isinstance(row,dict) or set(row)!={'name','customer_clids_group'}:
                fail('每项外显导航仅接受name/customer_clids_group')
            name=text(row['name'],'外显导航名称',60); key=text(row['customer_clids_group'],'外显导航标识',100)
            if key in seen:
                fail('同一AliCti账号的外显导航标识不能重复','DUPLICATE',409)
            seen.add(key);normalized.append(dict(name=name,customer_clids_group=key))
        obj.update(caller_navigations=normalized,simulation=True,verification='unverified')

    def _tenant_has_business(self, db, tid):
        for table in ('customers','calls','records','fields','categories','platform_tasks','platform_batches','platform_call_facts'):
            if db.execute(f'SELECT 1 FROM {table} WHERE tenant_id=? LIMIT 1',(tid,)).fetchone():
                return True
        return bool(db.execute("SELECT 1 FROM platform_resources WHERE tenant_id=? AND kind NOT IN ('tenants','accounts','alicti-accounts') LIMIT 1",(tid,)).fetchone())

    def _validate_tenant_binding(self, db, obj, before):
        pid=obj.get('alicti_account_id')
        provider=self._resource_raw(db,'alicti-accounts',pid) if pid else None
        if not provider or not provider['enabled'] and (not before or before.get('alicti_account_id')!=pid):
            fail('请选择已启用的未绑定AliCti本地账号','INVALID_REFERENCE')
        bound=provider.get('tenant_ids',[])
        if bound and bound!=[obj['id']]:
            fail('AliCti账号已绑定其他租户；停用租户仍占用绑定','RESOURCE_IN_USE',409)
        if before and before.get('alicti_account_id')!=pid and self._tenant_has_business(db,obj['id']):
            fail('租户已有业务/资源，不能直接更换AliCti账号','RESOURCE_IN_USE',409)
        obj['enterprise_id']=provider['enterprise_id']

    def _bind_tenant(self, db, obj, before, session):
        old=before.get('alicti_account_id') if before else None
        new=obj['alicti_account_id']
        if old==new:
            return
        for pid,tids in [(old,[]),(new,[obj['id']])]:
            if not pid:
                continue
            provider=self._resource_raw(db,'alicti-accounts',pid)
            prior=deepcopy(provider)
            provider.update(tenant_ids=tids,revision=provider['revision']+1,updated_at=now())
            self._resource_write(db,'alicti-accounts',provider)
            self.audit(db,session,'bind-tenant','alicti-accounts',pid,prior,provider)
            self._config_record(db,session,'alicti-accounts',provider,'bind-tenant')

    def _incoming_resources(self, db, kind, id, tenant_id):
        result=[]
        for row in db.execute('SELECT kind,data FROM platform_resources WHERE tenant_id=?',(tenant_id,)):
            item=load(row['data']); source=row['kind']
            if source==kind and item['id']==id:
                continue
            for key,target in REFS.get(source,{}).items():
                values=item.get(key)
                if target==kind and (id in values if isinstance(values,list) else values==id):
                    result.append((source,item))
                    break
            else:
                if source=='tenants' and kind=='alicti-accounts' and item.get('alicti_account_id')==id:
                    result.append((source,item))
                if source=='ivr-flows' and any(step.get('queue_id' if kind=='queues' else 'extension_id')==id for step in item.get('steps',[]) if kind in ('queues','extensions')):
                    result.append((source,item))
        return result

    def _resource_dependents(self, db, kind, id, tenant_id):
        pending=[(kind,id)]; seen=set(); objects=[]
        while pending:
            target=pending.pop()
            if target in seen:
                continue
            seen.add(target)
            obj=self._resource_raw(db,*target)
            if obj:
                objects.append((target[0],obj))
            for source,item in self._incoming_resources(db,*target,tenant_id):
                pending.append((source,item['id']))
        return seen,objects

    def _online_or_active(self, db, user_id=None, agent_id=None, tenant_id=None):
        if user_id:
            query="SELECT 1 FROM calls WHERE user_id=? AND phase!='saved'"
            args=[user_id]
            if tenant_id:
                query+=' AND tenant_id=?'; args.append(tenant_id)
            if db.execute(query,args).fetchone():
                return True
        if agent_id:
            state=json_get(db,'platform_agent_state',agent_id,tenant_id)
            if state and (state.get('online') or state.get('status',state.get('presence','offline')) not in ('offline','离线','未上线','未登录',None,'')):
                return True
        return False

    def _guard_resource(self, db, kind, before, after, session, deleting=False):
        tid=before.get('tenant_id') or ((before.get('tenant_ids') or [session['tenant_id']])[0] if kind=='alicti-accounts' else session['tenant_id'])
        destructive=deleting or not after.get('enabled',True) or kind=='numbers' and before.get('provider_enabled') and not after.get('provider_enabled',True)
        changed=deleting or any(before.get(k)!=v for k,v in after.items() if k not in ('revision','updated_at'))
        if not changed:
            return
        seen,objects=self._resource_dependents(db,kind,before['id'],tid)
        if kind=='tenants':
            if deleting:
                fail('租户不提供物理删除；请使用启停','DELETE_NOT_ALLOWED',409)
            if before['enabled'] and not after.get('enabled',True) and db.execute("SELECT count(*) FROM platform_resources WHERE kind='tenants' AND json_extract(data,'$.enabled')=1").fetchone()[0]<=1:
                fail('至少保留一个启用租户，避免所有管理员失去有效云业务范围','LAST_ENABLED_TENANT',409)
            objects += [(r['kind'],load(r['data'])) for r in db.execute('SELECT kind,data FROM platform_resources WHERE tenant_id=?',(before['id'],))]
        if kind=='accounts':
            query="SELECT data FROM platform_resources WHERE kind='agents' AND json_extract(data,'$.user_id')=?"
            args=[before['id']]
            if session['role']!='SUPER':
                query+=' AND tenant_id=?'; args.append(session['tenant_id'])
            objects += [('agents',load(r['data'])) for r in db.execute(query,args)]
            if self._online_or_active(db,user_id=before['id'],tenant_id=session['tenant_id'] if session['role']!='SUPER' else None):
                fail('账号存在在途或话后通话，不能修改身份/停用','ACTIVE_CALL',409)
        for source,item in objects:
            if source=='agents' and self._online_or_active(db,item.get('user_id'),item['id'],item.get('tenant_id')):
                fail('关联坐席在线或存在在途/话后通话，请先完成处理并下线','RESOURCE_IN_USE',409)
        tasks={task['id']:task for task in json_rows(db,'platform_tasks',tid)}
        for task in tasks.values():
            refers=kind=='tenants' or task_refers(task,seen)
            if refers and (deleting or task.get('status') in ('running','paused')):
                fail('资源被任务引用，请先处理任务或改用新的配置','RESOURCE_IN_USE',409,dict(task_id=task['id']))
        fact_keys={'agents':'agent_id','numbers':'number_id','queues':'queue_id','ivr-flows':'ivr_flow_id','extensions':'extension_id','time-conditions':'time_condition_id','number-pools':'number_pool_id','outbound-groups':'group_id','inbound-rules':'inbound_rule_id'}
        for row in db.execute("SELECT data FROM calls WHERE tenant_id=? AND phase!='saved'",(tid,)):
            call=load(row['data']); task=tasks.get(call.get('task_id'),{})
            direct=any(call.get(fact_keys[k])==rid or k=='inbound-rules' and call.get('route_id')==rid for k,rid in seen if k in fact_keys)
            if kind=='tenants' or direct or task_refers(task,seen):
                fail('资源关联任务或路由仍有在途/话后通话，暂停或终止不会解除保护','ACTIVE_CALL',409)
        for fact in json_rows(db,'platform_call_facts',tid):
            if not fact.get('ended_at') and fact.get('phase')!='saved' and any(fact.get(fact_keys.get(k,''))==id for k,id in seen if k in fact_keys):
                fail('资源仍有在途通次引用','ACTIVE_CALL',409)
        if kind=='alicti-accounts' and deleting and before.get('tenant_ids'):
            fail('AliCti账号仍绑定业务租户，不允许删除；可在无在途且解除引用后停用','RESOURCE_IN_USE',409)
        if kind=='agents' and (deleting or before.get('user_id')!=after.get('user_id')):
            for row in db.execute('SELECT owner_id,data FROM customers WHERE tenant_id=?',(tid,)):
                customer=load(row['data'])
                if customer.get('status') not in ('completed','closed') and (customer.get('agent_id')==before['id'] or row['owner_id']==before.get('user_id')):
                    fail('坐席仍有待办名单，请先重新分配再删除或改账号绑定','RESOURCE_IN_USE',409)
        if destructive and kind not in ('accounts','tenants'):
            refs=self._incoming_resources(db,kind,before['id'],tid)
            if deleting and refs or any(item.get('enabled') for _,item in refs):
                fail('资源仍被其他配置引用，请先解除关联','RESOURCE_IN_USE',409,
                     dict(references=[dict(kind=k,id=o['id']) for k,o in refs]))
        if kind=='number-pools' and before.get('is_default') and deleting:
            fail('默认号码池不可删除','RESOURCE_IN_USE',409)
        if kind=='inbound-rules' and deleting and before['enabled']:
            fail('请先停用呼入规则后再删除','RESOURCE_IN_USE',409)
        if deleting:
            # Historical facts retain their exact dependency identities.
            for fact in json_rows(db,'platform_call_facts',tid):
                if any(fact.get(key)==before['id'] for key in ('agent_id','number_id','queue_id','ivr_flow_id','extension_id','time_condition_id','number_pool_id','group_id','inbound_rule_id')):
                    fail('资源已有执行事实，不允许物理删除；请停用','RESOURCE_IN_USE',409)

    def _members_input(self, db, body, before, session):
        role=body.get('role',before.get('role','AGENT') if before else 'AGENT')
        if role not in ('SUPER','ADMIN','OPERATOR','AGENT'):
            fail('角色枚举不正确')
        if role=='SUPER':
            if session['role']!='SUPER':
                fail('管理员不能提权为SUPER','FORBIDDEN',403)
            if body.get('memberships'):
                fail('SUPER是全局角色，不设置租户成员角色')
            return role,[]
        existing=self._account_members(db,before['id']) if before else []
        if 'memberships' in body:
            raw=body['memberships']
            if not isinstance(raw,list) or len(raw)>100:
                fail('memberships须为最多100个成员的数组')
            members=[]
            for item in raw:
                if not isinstance(item,dict) or set(item)-{'tenant_id','role','enabled','revision'}:
                    fail('成员对象仅接受tenant_id/role/enabled/revision')
                tid=item.get('tenant_id'); mrole=item.get('role')
                if not isinstance(tid,str) or mrole not in ('ADMIN','OPERATOR','AGENT'):
                    fail('成员租户和角色不正确')
                enabled=boolean(item.get('enabled',True),'成员启用')
                if any(m['tenant_id']==tid for m in members):
                    fail('同一租户不能重复配置成员')
                members.append(dict(tenant_id=tid,role=mrole,enabled=enabled))
        elif 'tenant_ids' in body or 'role' in body or not before:
            tids=body.get('tenant_ids',[session['tenant_id']] if not before or session['role']!='SUPER' else [m['tenant_id'] for m in existing])
            self._ids(tids,'所属租户',100)
            members=[dict(tenant_id=tid,role=role,enabled=True) for tid in tids]
        else:
            members=deepcopy(existing if session['role']=='SUPER' else [m for m in existing if m['tenant_id']==session['tenant_id']])
        if session['role']!='SUPER':
            if before and before.get('role')=='SUPER':
                fail('管理员不能维护SUPER','FORBIDDEN',403)
            if any(m['tenant_id']!=session['tenant_id'] for m in members):
                fail('管理员只能维护当前租户成员','FORBIDDEN',403)
            if before and not any(m['tenant_id']==session['tenant_id'] for m in existing):
                fail('账号不属于当前租户','FORBIDDEN',403)
            current=next((m for m in members if m['tenant_id']==session['tenant_id']),None)
            if current and 'enabled' in body:
                current['enabled']=boolean(body['enabled'],'成员启用')
            members=[m for m in existing if m['tenant_id']!=session['tenant_id']]+members
        for member in members:
            tenant=self._resource_raw(db,'tenants',member['tenant_id'])
            if not tenant:
                fail('成员引用的租户不存在','INVALID_REFERENCE')
            old=next((m for m in existing if m['tenant_id']==member['tenant_id']),None)
            member['revision']=(old['revision']+1 if old and any(old[k]!=member[k] for k in ('role','enabled')) else old['revision'] if old else 1)
        return role,members

    def _account_summary(self, obj):
        return {k:deepcopy(obj[k]) for k in ('id','username','name','mobile','avatar','enabled','revision') if k in obj}

    def _mobile_lookup(self, db, mobile, session):
        mobile=text(mobile,'手机号',11)
        if not re.fullmatch(r'1[0-9]{10}',mobile):
            fail('请输入11位手机号')
        row=db.execute("SELECT data FROM platform_resources WHERE kind='accounts' AND json_extract(data,'$.mobile')=?",(mobile,)).fetchone()
        obj=load(row['data']) if row else None
        if obj and obj.get('role')=='SUPER' and session['role']!='SUPER':
            fail('内置全局管理员不能作为普通租户成员复用','FORBIDDEN',403)
        member=next((m for m in self._account_members(db,obj['id']) if m['tenant_id']==session['tenant_id']),None) if obj else None
        return dict(found=bool(obj),account=self._account_summary(obj) if obj else None,member=member,
                    can_join=bool(obj and obj.get('enabled') and obj.get('role')!='SUPER' and not member))

    def _reuse_account(self, db, body, obj, session):
        if not body.get('reuse_existing'):
            fail('手机号已注册，请确认复用已有账号，仅加入当前租户','ACCOUNT_EXISTS',409,dict(account=self._account_summary(obj)))
        if obj.get('role')=='SUPER' or not obj['enabled']:
            fail('SUPER或已停用账号不能加入普通租户','FORBIDDEN',403)
        role=body.get('role','OPERATOR')
        if role not in ('ADMIN','OPERATOR','AGENT'):
            fail('请选择租户成员角色')
        if 'tenant_ids' in body and body['tenant_ids']!=[session['tenant_id']]:
            fail('手机号复用仅能加入当前租户','FORBIDDEN',403)
        if 'memberships' in body:
            raw=body['memberships']
            if not isinstance(raw,list) or len(raw)!=1 or not isinstance(raw[0],dict) or set(raw[0])-{'tenant_id','role','enabled'} or raw[0].get('tenant_id')!=session['tenant_id'] or raw[0].get('role') not in ('ADMIN','OPERATOR','AGENT'):
                fail('手机号复用只能配置当前租户成员','FORBIDDEN',403)
            role=raw[0]['role']; enabled=boolean(raw[0].get('enabled',True),'成员启用')
        else:
            enabled=boolean(body.get('enabled',True),'成员启用')
        members=self._account_members(db,obj['id'])
        if any(m['tenant_id']==session['tenant_id'] for m in members):
            fail('该账号已属于当前租户，请在列表编辑','ALREADY_MEMBER',409)
        members.append(dict(tenant_id=session['tenant_id'],role=role,enabled=enabled,revision=1))
        obj=deepcopy(obj);obj.update(memberships=members,tenant_ids=sorted(m['tenant_id'] for m in members),revision=obj['revision']+1,updated_at=now())
        db.execute('INSERT INTO platform_memberships VALUES(?,?,?,?,1)',(obj['id'],session['tenant_id'],role,int(enabled)))
        db.execute('UPDATE users SET tenant_ids=? WHERE id=?',(dump(obj['tenant_ids']),obj['id']))
        self._resource_write(db,'accounts',obj)
        db.execute('UPDATE platform_accounts SET data=? WHERE user_id=?',(dump(obj),obj['id']))
        return obj

    def _save_account(self, db, body, before, session):
        if 'reuse_existing' in body:
            boolean(body['reuse_existing'],'确认复用')
        mobile=body.get('mobile',before.get('mobile','') if before else '')
        if not isinstance(mobile,str) or mobile and not re.fullmatch(r'1[0-9]{10}',mobile):
            fail('登录手机号须为11位中国大陆手机号码')
        existing=db.execute("SELECT data FROM platform_resources WHERE kind='accounts' AND json_extract(data,'$.mobile')=? AND id!=?",(mobile,before['id'] if before else '')).fetchone() if mobile else None
        if existing:
            if before:
                fail('登录手机号已被使用','DUPLICATE',409)
            return self._reuse_account(db,body,load(existing['data']),session)
        role,members=self._members_input(db,body,before,session)
        if not before and not members and role!='SUPER':
            fail('普通账号须至少配置一个租户成员')
        password=body.get('password')
        if password is not None and (not isinstance(password,str) or password and not 8<=len(password)<=256):
            fail('新密码长度须为8至256')
        if not before and not password:
            fail('新建账号须输入8至256位密码')
        stamp=now()
        obj=deepcopy(before) if before else dict(id=ident('account'),tenant_id=None,created_at=stamp,revision=0,enabled=True)
        if before and session['role']!='SUPER':
            if any(key in body and body[key]!=before.get(key,'') for key in ('username','name','mobile','avatar')) or password or 'enabled' in body and not isinstance(body['enabled'],bool):
                fail('管理员仅能维护当前租户成员，不能改全局资料/密码','FORBIDDEN',403)
            role=before['role']
        else:
            obj['username']=text(body.get('username',obj.get('username')),'登录账号',32)
            if not re.fullmatch(r'[A-Za-z0-9._-]{4,32}',obj['username']):
                fail('登录账号须为4至32位字母、数字或._-')
            obj['name']=text(body.get('name',obj.get('name')),'账号名称',60)
            obj['enabled']=boolean(body.get('enabled',obj['enabled']),'账号启用')
            obj['mobile']=mobile
            avatar=body.get('avatar',obj.get('avatar',''))
            if not isinstance(avatar,str) or len(avatar)>2800000:
                fail('头像须为最多2MB的本地图片data URI')
            if avatar:
                if not re.fullmatch(r'data:image/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+',avatar):
                    fail('头像只接受PNG/JPEG/GIF/WebP的本地base64图片，不接受远程URL或SVG')
                try:
                    image=base64.b64decode(avatar.split(',',1)[1],validate=True)
                except (ValueError,binascii.Error):
                    fail('头像base64编码不正确')
                if not image or len(image)>2*1024*1024:
                    fail('头像文件须小于2MB')
            obj['avatar']=avatar
        duplicate=db.execute('SELECT id FROM users WHERE lower(username)=lower(?) AND id!=?',(obj['username'],obj['id'])).fetchone()
        if duplicate:
            fail('登录账号已存在','DUPLICATE',409)
        obj.update(role=role,memberships=members,tenant_ids=[m['tenant_id'] for m in members],revision=obj['revision']+1,updated_at=stamp)
        if role=='SUPER':
            obj['tenant_ids']=[r['id'] for r in db.execute("SELECT id FROM platform_resources WHERE kind='tenants'")]
        if before:
            if before['role']=='SUPER' and (not obj['enabled'] or role!='SUPER'):
                count=db.execute("SELECT count(*) FROM users u JOIN platform_accounts a ON a.user_id=u.id WHERE u.role='SUPER' AND a.enabled=1").fetchone()[0]
                if count<=1:
                    fail('禁止停用或降权最后一个可用SUPER','LAST_SUPER',409)
            self._guard_resource(db,'accounts',before,obj,session)
            prior=self._account_members(db,before['id'])
            changed={m['tenant_id'] for m in prior if m['enabled'] and not any(n['tenant_id']==m['tenant_id'] and n['enabled'] for n in members)}
            for tid in changed:
                if db.execute("SELECT 1 FROM customers WHERE tenant_id=? AND owner_id=? AND json_extract(data,'$.status') NOT IN ('completed','closed')",(tid,obj['id'])).fetchone():
                    fail('成员仍有待办名单，请先重新分配','RESOURCE_IN_USE',409)
                if db.execute("SELECT 1 FROM platform_resources WHERE kind='agents' AND tenant_id=? AND json_extract(data,'$.user_id')=?",(tid,obj['id'])).fetchone():
                    fail('成员仍关联坐席，请先解除关联','RESOURCE_IN_USE',409)
        core_role='SUPER' if role=='SUPER' else ('ADMIN' if role=='ADMIN' else 'AGENT')
        if before:
            db.execute('UPDATE users SET username=?,name=?,role=?,tenant_ids=? WHERE id=?',(obj['username'],obj['name'],core_role,dump(obj['tenant_ids']),obj['id']))
        else:
            salt=secrets.token_hex(16)
            db.execute('INSERT INTO users VALUES(?,?,?,?,?,?,?)',(obj['id'],obj['username'],obj['name'],core_role,salt,password_hash(password,salt),dump(obj['tenant_ids'])))
        if before and password:
            salt=secrets.token_hex(16)
            db.execute('UPDATE users SET password_salt=?,password_hash=? WHERE id=?',(salt,password_hash(password,salt),obj['id']))
            db.execute('DELETE FROM sessions WHERE user_id=? AND id!=?',(obj['id'],session.get('id','')))
        db.execute('DELETE FROM platform_memberships WHERE user_id=?',(obj['id'],))
        db.executemany('INSERT INTO platform_memberships VALUES(?,?,?,?,?)',[(obj['id'],m['tenant_id'],m['role'],int(m['enabled']),m['revision']) for m in members])
        self._resource_write(db,'accounts',obj)
        db.execute('INSERT INTO platform_accounts VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled,data=excluded.data',(obj['id'],int(obj['enabled']),dump(obj)))
        return obj

    def _move_outbound_members(self, db, obj, session):
        moved=[]
        for row in db.execute("SELECT data FROM platform_resources WHERE kind='outbound-groups' AND tenant_id=? AND id!=?",(obj['tenant_id'],obj['id'])):
            other=load(row['data'])
            remaining=[aid for aid in other.get('agent_ids',[]) if aid not in obj['agent_ids']]
            if remaining==other.get('agent_ids',[]):
                continue
            after=deepcopy(other);after.update(agent_ids=remaining,revision=other['revision']+1,updated_at=now())
            self._guard_resource(db,'outbound-groups',other,after,session)
            moved.append((other,after))
        for before,after in moved:
            self._resource_write(db,'outbound-groups',after)
            self.audit(db,session,'move-members','outbound-groups',after['id'],before,after)
            self._config_record(db,session,'outbound-groups',after,'move-members')

    def _pause_number_tasks(self, db, number, session):
        seen,_=self._resource_dependents(db,'numbers',number['id'],number['tenant_id'])
        for task in json_rows(db,'platform_tasks',number['tenant_id']):
            if task.get('status')=='running' and task_refers(task,seen):
                prior=deepcopy(task);task.update(status='paused',revision=task['revision']+1,updated_at=now(),pause_reason='号码本地外呼已停用，保留在途通话；需人工恢复任务')
                json_put(db,'platform_tasks',task)
                self.audit(db,session,'pause-number','tasks',task['id'],prior,task)

    def _save_resource(self, db, kind, body, before, session):
        allowed={f['key'] for f in FORMS[kind]['fields']}|({'revision'} if before else set())
        if set(body)-allowed:
            fail('包含未注册或不可写字段','UNKNOWN_FIELD',422,dict(fields=sorted(set(body)-allowed)))
        if before:
            require_revision(before,body)
        if kind=='accounts':
            return self._save_account(db,body,before,session)
        if kind=='tenants' and session['role']!='SUPER':
            fail('仅SUPER可修改租户；管理员可查看当前租户','FORBIDDEN',403)
        stamp=now()
        obj=deepcopy(before) if before else dict(id=ident(kind.replace('-','_')),tenant_id=session['tenant_id'],created_at=stamp,revision=0,enabled=True,**deepcopy(DEFAULTS.get(kind,{})))
        obj.update({k:deepcopy(v) for k,v in body.items() if k!='revision'})
        if not before and kind not in ('accounts','tenants'):
            obj.setdefault('simulation',True)
        if not before and kind=='tenants':
            obj['tenant_id']=obj['id']
        if kind=='alicti-accounts':
            obj['tenant_id']=None
            obj.setdefault('tenant_ids',[])
        if kind=='extensions':
            if 'recording_enabled' in body and not any(k in body for k in ('inbound_recording','outbound_recording')):
                obj.update(inbound_recording=obj['recording_enabled'],outbound_recording=obj['recording_enabled'])
            obj['recording_enabled']=bool(obj.get('inbound_recording') or obj.get('outbound_recording'))
        if not before and kind=='applications':
            obj.setdefault('allowed_tenant_ids',[session['tenant_id']])
            obj.update(app_id='demo_'+secrets.token_hex(12),simulation=True)
        self._validate_generic(db,kind,obj,session)
        self._validate_specific(db,kind,obj,session,before)
        local_toggle=kind=='numbers' and before and any(before.get(k)!=obj.get(k) for k in ('local_outbound_enabled',)) and all(before.get(k)==v for k,v in obj.items() if k not in ('local_outbound_enabled','revision','updated_at'))
        if before and not local_toggle:
            self._guard_resource(db,kind,before,obj,session)
        if kind=='outbound-groups':
            self._move_outbound_members(db,obj,session)
        obj.update(revision=obj['revision']+1,updated_at=stamp)
        if kind=='tenants':
            db.execute('INSERT INTO tenants VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name',(obj['id'],obj['name']))
            self._bind_tenant(db,obj,before,session)
        self._resource_write(db,kind,obj)
        if local_toggle and not obj['local_outbound_enabled']:
            self._pause_number_tasks(db,obj,session)
        if kind=='agents' and not before:
            state=dict(id=obj['id'],agent_id=obj['id'],tenant_id=obj['tenant_id'],presence='offline',status='offline',online=False,muted=False,revision=1,updated_at=stamp,simulation=True)
            json_put(db,'platform_agent_state',state)
        return obj

    def _delete_resource(self, db, kind, before, body, session):
        if set(body)-{'revision'}:
            fail('删除仅接受revision','UNKNOWN_FIELD')
        require_revision(before,body)
        self._guard_resource(db,kind,before,{},session,deleting=True)
        if kind=='accounts':
            if before['role']=='SUPER':
                count=db.execute("SELECT count(*) FROM users u JOIN platform_accounts a ON a.user_id=u.id WHERE u.role='SUPER' AND a.enabled=1").fetchone()[0]
                if before['enabled'] and count<=1:
                    fail('不能删除最后可用SUPER','LAST_SUPER',409)
            uid=before['id']
            query="SELECT 1 FROM platform_resources WHERE kind='agents' AND json_extract(data,'$.user_id')=?"
            args=[uid]
            if session['role']!='SUPER':
                query+=' AND tenant_id=?'; args.append(session['tenant_id'])
            if db.execute(query,args).fetchone():
                fail('账号仍关联坐席，请先解除绑定','RESOURCE_IN_USE',409)
            if session['role']!='SUPER':
                if db.execute("SELECT 1 FROM customers WHERE tenant_id=? AND owner_id=? AND json_extract(data,'$.status') NOT IN ('completed','closed')",(session['tenant_id'],uid)).fetchone():
                    fail('成员仍有待办名单，请先重新分配','RESOURCE_IN_USE',409)
                db.execute('DELETE FROM platform_memberships WHERE user_id=? AND tenant_id=?',(uid,session['tenant_id']))
                members=self._account_members(db,uid)
                before.update(memberships=members,tenant_ids=[m['tenant_id'] for m in members],revision=before['revision']+1,updated_at=now())
                self._resource_write(db,'accounts',before)
                db.execute('UPDATE users SET tenant_ids=? WHERE id=?',(dump(before['tenant_ids']),uid))
                db.execute('UPDATE platform_accounts SET data=? WHERE user_id=?',(dump(before),uid))
                return
            for table,column in [('customers','owner_id'),('calls','user_id'),('records','user_id'),('platform_imports','user_id'),('platform_audit','user_id')]:
                if db.execute(f'SELECT 1 FROM {table} WHERE {column}=? LIMIT 1',(uid,)).fetchone():
                    fail('账号已有业务/审计记录，不允许物理删除；请停用','RESOURCE_IN_USE',409)
            db.execute('DELETE FROM sessions WHERE user_id=?',(uid,))
            db.execute('DELETE FROM platform_memberships WHERE user_id=?',(uid,))
            db.execute('DELETE FROM platform_accounts WHERE user_id=?',(uid,))
            db.execute('DELETE FROM users WHERE id=?',(uid,))
        if kind=='agents':
            db.execute('DELETE FROM platform_agent_state WHERE agent_id=?',(before['id'],))
        db.execute('DELETE FROM platform_resources WHERE kind=? AND id=?',(kind,before['id']))

    def platform_bootstrap(self, db, session):
        session=self._resource_context(db,session)
        role=session['role']; manager=role in ('SUPER','ADMIN'); operator=role in ('SUPER','ADMIN','OPERATOR')
        forms=deepcopy(FORMS)
        for kind, schema in forms.items():
            for f in schema['fields']:
                if f['key'] in DEFAULTS.get(kind,{}):
                    f['default']=deepcopy(DEFAULTS[kind][f['key']])
                if f['key']=='enabled':
                    f['default']=True
                if kind=='alicti-accounts' and f['key']=='tenant_ids':
                    f.update(read_only=True,description='只读绑定结果；从租户管理选择独占AliCti账号。')
                if kind=='alicti-accounts' and f['key']=='enterprise_id' or kind=='tenants' and f['key']=='alicti_account_id':
                    f['required']=True
            editable=manager and (kind not in ('tenants','applications','alicti-accounts') or role=='SUPER')
            schema.update(can_create=editable,can_edit=editable,can_delete=editable and kind!='tenants')
        if role!='SUPER':
            forms['accounts']['fields']=[deepcopy(f) for f in forms['accounts']['fields'] if f['key']!='memberships']
            for f in forms['accounts']['fields']:
                if f['key']=='role':
                    f['options']=[o for o in f['options'] if o['value']!='SUPER']
            forms['accounts']['description']='新建需输入密码；现有账号仅维护当前租户角色/状态，不能更改全局资料或密码。'
        lookups={}
        for kind in FORMS:
            items=self.list_resource(db,kind,session)
            if role=='AGENT' and kind=='accounts':
                items=[o for o in items if o['id']==session['user_id']]
            keys=('id','name','enabled','role','tenant_id','phone','extension_number','purpose','provider_enabled','local_outbound_enabled','user_id','skill_ids','agent_ids','code','deleted','gno','cno','enterprise_id')
            if kind=='alicti-accounts':
                keys+=('tenant_ids','credential_configured','brand_customer_name','caller_navigations')
            lookups[kind]=[{k:deepcopy(obj[k]) for k in keys if k in obj} for obj in items]
        lookups['categories']=[dict(id=o['id'],name=o['name'],deleted=o.get('deleted',False)) for o in (load(r['data']) for r in db.execute('SELECT data FROM categories WHERE tenant_id=?',(session['tenant_id'],)))]
        has_seat=any(o.get('user_id')==session['user_id'] and o['enabled'] for o in self.list_resource(db,'agents',session))
        def item(key,label,**kw):
            return dict(key=key,label=label,**kw)
        def group(key,label,children):
            return item(key,label,children=children)
        navigation=[]
        if role!='AGENT' and not (role=='OPERATOR' and has_seat):
            navigation.append(item('home','管理工作台' if manager else '运营工作台'))
        if has_seat:
            navigation.append(item('seat-workbench','坐席工作台'))
        customer=[item('customer-directory','客户档案')]
        if operator:
            customer.append(item('customer-tasks','导入与分配'))
        if manager:
            customer.append(item('business-categories','业务分类'))
        navigation.append(group('customers','客户管理',customer))
        if operator:
            navigation.append(group('cloud','云呼叫',[item('predictive-tasks','预外呼',view='predictive'),item('ivr-tasks','自动外呼',view='ivr'),item('inbound-service','呼入服务',view='inbound')]))
        navigation.append(group('records','通话记录',[item('cloud-call-records','通话记录')]))
        if operator:
            navigation.append(group('reports','统计报表',[item(key,label,view=view) for key,label,view in [
                ('cloud-overview-report','通话总览','overview'),('cloud-lead-report','线索成效','leads'),('cloud-customer-report','客户跟进','customers'),
                ('cloud-outbound-report','外呼任务','outbound'),('cloud-agent-report','坐席成效','agents'),('cloud-inbound-report','呼入服务','inbound'),('cloud-skill-report','服务技能','skills')]]))
        if manager:
            navigation.append(group('account-tenant','账号与租户',[item('accounts','账号管理',kind='accounts'),item('tenants','租户管理',kind='tenants')]))
            navigation.append(group('agents','坐席与技能',[item('agent-maintenance','坐席维护',kind='agents'),item('skill-mappings','技能管理',kind='skills'),
                item('outbound-group-management','外呼组管理',kind='outbound-groups'),item('queue-management','队列管理',kind='queues'),item('sync-records','配置记录')]))
            system=[item('numbers','号码管理',kind='numbers'),item('number-pools','号码池管理',kind='number-pools'),item('extensions','分机管理',kind='extensions'),item('time-conditions','时间条件',kind='time-conditions')]
            if role=='SUPER':
                system.extend([item('alicti-accounts','AliCti账号管理',kind='alicti-accounts'),item('application-access','应用接入管理',kind='applications')])
            system.extend([item('event-callbacks','通话数据异常'),item('audit','操作审计')])
            navigation.append(group('system','系统管理',system))
        # Do not expose session digest/cookie, global credential material or DB rows.
        if hasattr(self,'session_json'):
            public_session=self.session_json(db,session)
        else:
            tenants=[dict(id=t['id'],name=t['name']) for t in self.list_resource(db,'tenants',session) if t['enabled']]
            public_session=dict(authenticated=True,user=dict(id=session['user_id'],name=session['name'],role=role),platform='cloud',
                                tenant=next((t for t in tenants if t['id']==session['tenant_id']),None),tenants=tenants)
        return dict(version='2.2.0',schema_version=2,session=public_session,navigation=navigation,forms=forms,lookups=lookups)

    def resource_dispatch(self, db, method, path, body, params, session):
        prefix='/api/platform'
        if path.startswith(prefix+'/'):
            path=path[len(prefix):]
        parts=path.strip('/').split('/')
        if path=='/bootstrap' and method=='GET':
            return 200,self.platform_bootstrap(db,session)
        if parts[0] not in ('resources','config-records','audit'):
            return None
        session=self._resource_context(db,session)
        if parts[0]=='resources':
            if len(parts) not in (2,3,4) or parts[1] not in FORMS:
                fail('资源接口不存在','NOT_FOUND',404)
            kind=parts[1]
            if session['role']=='AGENT' and not (method=='GET' and kind=='agents'):
                fail('坐席不能调用资源管理API','FORBIDDEN',403)
            if kind in ('applications','alicti-accounts') and session['role']!='SUPER':
                fail('仅SUPER可管理应用与厂商账号','FORBIDDEN',403)
            if kind=='accounts' and len(parts)==3 and parts[2]=='lookup' and method=='GET':
                self._resource_context(db,session,manage=True)
                return 200,self._mobile_lookup(db,params.get('mobile',''),session)
            if len(parts)==2 and method=='GET':
                items=self.list_resource(db,kind,session)
                query=text(params.get('q',''),'查询条件',200,False).casefold()
                if query:
                    items=[o for o in items if query in dump(o).casefold()]
                enabled=params.get('enabled','')
                if enabled not in ('',None,'true','false','1','0',True,False):
                    fail('enabled筛选须为true/false')
                if enabled not in ('',None):
                    flag=enabled in ('true','1',True)
                    items=[o for o in items if o['enabled']==flag]
                return 200,paginate(items,params)
            if len(parts)==3 and method=='GET':
                return 200,self.get_resource(db,kind,parts[2],session)
            self._resource_context(db,session,manage=True)
            before=None
            if len(parts)>=3:
                self.get_resource(db,kind,parts[2],session)
                before=self._resource_raw(db,kind,parts[2])
            if len(parts)==4 and method=='POST' and parts[3]=='rotate-demo-credential' and kind=='applications':
                if set(body)-{'revision'}:
                    fail('轮换仅接受revision','UNKNOWN_FIELD')
                require_revision(before,body)
                if not before['enabled']:
                    fail('应用已停用','RESOURCE_DISABLED',409)
                credential='DEMO_ONLY_'+secrets.token_urlsafe(32)
                after=deepcopy(before)
                after.update(demo_credential_digest=digest(credential),demo_credential_rotated_at=now(),revision=before['revision']+1,updated_at=now())
                self._resource_write(db,kind,after)
                self.audit(db,session,'rotate-demo-credential',kind,before['id'],before,after)
                self._config_record(db,session,kind,after,'rotate-demo-credential')
                return 200,dict(application=self._public_resource(db,kind,after,session),demo_credential=credential,simulation=True,one_time=True,
                                message='仅本次展示的非生产演示凭据；不具备生产鉴权能力')
            if len(parts)==2 and method=='POST' or len(parts)==3 and method=='PUT':
                after=self._save_resource(db,kind,body,before,session)
                action='create' if before is None else 'update'
                self.audit(db,session,action,kind,after['id'],before,after)
                self._config_record(db,session,kind,after,action)
                return (201 if before is None else 200),self._public_resource(db,kind,after,session)
            if len(parts)==3 and method=='DELETE':
                original=deepcopy(before)
                self._delete_resource(db,kind,before,body,session)
                self.audit(db,session,'delete',kind,original['id'],original,None)
                self._config_record(db,session,kind,original,'delete')
                return 200,dict(ok=True)
            fail('资源接口不存在','NOT_FOUND',404)
        if session['role'] not in ('SUPER','ADMIN'):
            fail('当前身份无配置记录/审计权限','FORBIDDEN',403)
        if parts[0]=='config-records':
            if len(parts)==1 and method=='GET':
                items=json_rows(db,'platform_config_records',session['tenant_id'])
                status=params.get('status','')
                if status and status not in ('success','error','pending'):
                    fail('配置状态筛选不正确')
                query=text(params.get('q',''),'查询条件',200,False).casefold()
                items=[o for o in items if (not status or o['status']==status) and (not query or query in dump(o).casefold())]
                return 200,paginate(list(reversed(items)),params)
            if len(parts)==3 and method=='POST' and parts[2]=='recheck':
                obj=json_get(db,'platform_config_records',parts[1],session['tenant_id'])
                if not obj:
                    fail('配置记录不存在','NOT_FOUND',404)
                if set(body)-{'revision','scenario'}:
                    fail('复核只接受revision/scenario','UNKNOWN_FIELD')
                require_revision(obj,body)
                scenario=body.get('scenario','success')
                if scenario not in ('success','error','pending'):
                    fail('模拟场景不正确')
                before=deepcopy(obj); stamp=now()
                message={'success':'本地模拟复核成功；未请求供应商','error':'本地模拟复核失败，可修改配置后重试','pending':'本地模拟结果待确认；未对外发起请求'}[scenario]
                obj.update(status=scenario,simulation=True,revision=obj['revision']+1,retry_count=obj.get('retry_count',0)+1,updated_at=stamp,message=message)
                obj.setdefault('history',[]).append(dict(at=stamp,user_id=session['user_id'],scenario=scenario,message=message))
                json_put(db,'platform_config_records',obj)
                self.audit(db,session,'recheck','config-records',obj['id'],before,obj)
                return 200,obj
            fail('配置记录接口不存在','NOT_FOUND',404)
        if parts[0]=='audit':
            if method!='GET' or len(parts)>2:
                fail('审计接口不存在','NOT_FOUND',404)
            if len(parts)==2:
                row=db.execute('SELECT data FROM platform_audit WHERE id=? AND tenant_id=?',(parts[1],session['tenant_id'])).fetchone()
                if not row:
                    fail('审计记录不存在','NOT_FOUND',404)
                return 200,redact(load(row['data']))
            query=text(params.get('q',''),'查询条件',200,False).casefold(); action=params.get('action','')
            items=[redact(load(r['data'])) for r in db.execute('SELECT data FROM platform_audit WHERE tenant_id=? ORDER BY created_at DESC',(session['tenant_id'],))]
            return 200,paginate([o for o in items if (not action or o['action']==action) and (not query or query in dump(o).casefold())],params)
        return None
