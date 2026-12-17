"""Original task configuration surface, validated locally without vendor requests/timers."""
from __future__ import annotations
from copy import deepcopy
import math
import re
try:
    from .platform_common import fail,text,integer,boolean
except ImportError:
    from platform_common import fail,text,integer,boolean


def field(key,label,type='text',**kw):return dict(key=key,label=label,type=type,**kw)
def select(key,label,options,**kw):return field(key,label,'select',options=[dict(value=v,label=n) for v,n in options],**kw)
def ref(key,label,resource,multiple=False,**kw):return field(key,label,'multireference' if multiple else 'reference',resource=resource,multiple=multiple,**kw)
PRED=dict(types=['predictive'])
SETTINGS_FIELDS=[
 field('description','任务描述','textarea',max_length=199),field('business_tags','业务标签（英文逗号分隔）',max_length=500),
 select('import_source','名单导入来源',[('manual','手工导入'),('api','业务系统接口导入（本地模拟）'),('rules','由分配规则分派')]),
 select('assignment_mode','接听团队分配方式',[('group','按外呼组'),('agents','按指定坐席')],**PRED),ref('agent_ids','参与坐席','agents',True,**PRED),
 field('min_available_agents','最小可用坐席数','number',min=1,max=10,**PRED),
 select('call_strategy','坐席分配规则',[('random','随机'),('sequential','按顺序'),('last_call','距离上次通话结束最久'),('longest_idle','当前空闲时间最长')],**PRED),
 select('route_strategy','客户接通后流转',[('direct','直接分配坐席'),('ivr','先进入模拟语音流程')],**PRED),ref('voice_flow_id','接通/坐席忙时语音流程','ivr-flows',**PRED),
 select('caller_mode','外显号码选择',[('pool','号码池'),('number','指定号码')]),ref('caller_number_id','指定外显号码','numbers'),field('caller_navigation_group','外显导航标识',max_length=100),
 field('customer_timeout','客户接听等待（秒）','number',min=5,max=60),
 field('stop_at','计划结束时间（北京时间）','datetime'),field('force_end','到结束时间强制结束任务','checkbox'),
 field('auto_complete','名单呼完后自动结束（关闭则暂停，可再次联系）','checkbox'),
 field('concurrency','最大同时呼叫数（预外呼0表示不限）','number',min=0,max=100000),
 select('retry_today','仅当天生效',[('none','关闭'),('all','当天结束移除待呼及待重呼'),('retries','当天结束移除待重呼'),('first','当天结束移除待呼')]),
 field('retry_first','待重呼号码优先','checkbox'),select('retry_order','重呼轮次顺序',[('asc','低轮次优先'),('desc','高轮次优先')]),
 select('first_order','首次呼叫顺序',[('priority','按导入优先级'),('random','随机'),('imported','按导入时间')]),
 select('duplicate_policy','重复号码处理',[('keep','不去重，保留每条记录'),('task','整个任务内去重'),('import','本次导入号码去重'),('batch','每个批次内去重')],types=['ivr']),
 select('time_mode','呼叫时段',[('continuous','连续呼叫'),('limited','仅指定时段')]),ref('allowed_time_ids','可呼叫时段','time-conditions',True),ref('forbidden_time_ids','禁止呼叫时段','time-conditions',True),
 field('retry_policy','供应商条件重呼（仅本地配置/模拟）','json',description='version:1；mode=unset|advanced；time_type=first|last；codes为号码状态整数数组；rounds为{days,hours,minutes}数组。高级规则优先于简易次数/间隔，不自动拨号。'),
 field('dial_coefficient','拨号系数','number',min=0.01,max=20,step=0.01,**PRED),field('agent_timeout','坐席接听超时（秒）','number',min=5,max=60,**PRED),
 field('wrapup_seconds','坐席整理时间（秒）','number',min=1,max=10800,**PRED),field('max_idle_seconds','坐席最长空闲等待（秒）','number',min=10,max=600,**PRED),
 field('predict_adjust','预热超呼率（%）','number',min=50,max=400,**PRED),field('answer_rate','预计接通率（%）','number',min=1,max=100,**PRED),field('warmup_seconds','预热时间（秒）','number',min=60,max=600,**PRED),field('rewarm','暂停后重新预热','checkbox',**PRED),
 select('customer_voice_type','客户侧提示音来源',[('none','不播放提示音'),('public','公共语音目录（模拟）'),('enterprise','企业语音库（模拟）')],**PRED),
 field('customer_voice_id','客户侧提示音标识',max_length=80,**PRED),field('customer_voice_name','客户侧提示音名称',max_length=120,**PRED)]
EXTRA_FIELDS={f['key'] for f in SETTINGS_FIELDS}
BASE_DEFAULTS=dict(description='',business_tags='',import_source='manual',assignment_mode='group',agent_ids=[],min_available_agents=10,call_strategy='sequential',route_strategy='direct',voice_flow_id=None,caller_mode='pool',caller_number_id=None,caller_navigation_group='',customer_timeout=30,stop_at=None,force_end=False,concurrency=0,retry_today='none',retry_first=True,retry_order='asc',first_order='priority',duplicate_policy='keep',time_mode='continuous',allowed_time_ids=[],forbidden_time_ids=[],retry_policy=None,dial_coefficient=1,agent_timeout=10,wrapup_seconds=30,max_idle_seconds=40,predict_adjust=100,answer_rate=50,warmup_seconds=300,rewarm=True,customer_voice_type='none',customer_voice_id='',customer_voice_name='')
CODES={710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,183}


class TaskSettingsMixin:
    def _p_enterprise_voices(self,db,s):
        tenant=self._resource_raw(db,'tenants',s['tenant_id']) or {}
        account=self._resource_raw(db,'alicti-accounts',tenant.get('alicti_account_id')) or {}
        if not (account.get('enabled') and s['tenant_id'] in account.get('tenant_ids',[]) and account.get('enterprise_id')):
            return []
        names=('客户接听欢迎语','请稍候，正在为您接通坐席','服务回访提示音','活动咨询提示音')
        return [dict(id=f"DEMO-{account['id']}-VOICE-{i:02d}",name=name) for i,name in enumerate(names,1)]

    def task_form(self,s):
        return dict(fields=deepcopy(SETTINGS_FIELDS),defaults=dict(predictive={**deepcopy(BASE_DEFAULTS),'auto_complete':False},ivr={**deepcopy(BASE_DEFAULTS),'auto_complete':True,'concurrency':1}),number_statuses=[dict(value=c,label=str(c)) for c in sorted(CODES)],description='继承原型任务设置。真实供方执行未接入；计划、重呼和语音参数均持久化并在明确模拟操作时检查，不会启动真实电话或后台定时拨号。')

    def _p_validate_task_settings(self,db,s,value,old):
        defaults={**deepcopy(BASE_DEFAULTS),'auto_complete':value['type']=='ivr','concurrency':0 if value['type']=='predictive' else 1}
        for key,default in defaults.items():value.setdefault(key,default)
        for item in SETTINGS_FIELDS:
            key=item['key'];v=value.get(key)
            if item['type']=='select':
                if v not in {o['value'] for o in item['options']}:fail(item['label']+'选项不合法')
            elif item['type']=='checkbox':boolean(v,item['label'])
            elif item['type']=='number' and key!='dial_coefficient':integer(v,item['label'],item['min'],item['max'])
            elif item['type'] in ('text','textarea'):value[key]=text(v or '',item['label'],item.get('max_length',100),False)
            elif item['type'] in ('reference','multireference'):
                values=v if item['multiple'] else [v] if v else []
                if not isinstance(values,list) or len(values)>200 or any(not isinstance(x,str) for x in values) or len(values)!=len(set(values)):fail(item['label']+'引用列表不合法')
                for rid in values:self.get_resource(db,item['resource'],rid,s)
        if value['type']=='predictive':
            current=tuple(value[k] for k in ('customer_voice_type','customer_voice_id','customer_voice_name'))
            previous=tuple((old or {}).get(k,defaults[k]) for k in ('customer_voice_type','customer_voice_id','customer_voice_name'))
            if current!=previous:
                if current[0]=='none':
                    value.update(customer_voice_id='',customer_voice_name='')
                elif current[0]=='enterprise':
                    voice=next((r for r in self._p_enterprise_voices(db,s) if r['id']==current[1]),None)
                    if not voice:fail('请选择当前租户企业语音库中的有效提示音','INVALID_ENTERPRISE_VOICE',422)
                    value['customer_voice_name']=voice['name']
                else:
                    fail('公共语音仅保留旧配置，不可新增','INVALID_ENTERPRISE_VOICE',422)
        if value['import_source']=='rules' and value['type']!='predictive':
            fail('仅预外呼支持分配规则派发')
        coefficient=value['dial_coefficient']
        if isinstance(coefficient,bool) or not isinstance(coefficient,(int,float)) or not math.isfinite(coefficient) or not 0.01<=coefficient<=20 or round(coefficient,2)!=coefficient:fail('拨号系数须0.01至20，最多两位小数')
        if value['type']=='ivr' and value['concurrency']==0:fail('自动外呼最大同时呼叫数须大于0')
        if value['time_mode']=='limited' and not value['allowed_time_ids']:fail('指定时段模式须选择至少一个可呼叫时段')
        if set(value['allowed_time_ids'])&set(value['forbidden_time_ids']):fail('同一时段不能同时允许和禁止')
        if value.get('stop_at'):
            end=self._date(value['stop_at']);start=self._date(value.get('schedule_at'))
            if start and end<=start:fail('计划结束时间须晚于计划开始时间')
        elif value['force_end']:fail('设置强制结束时须填写结束时间')
        tags=value['business_tags']
        if tags and (re.search(r'[，；;\r\n]',tags) or any(not tag.strip() for tag in tags.split(','))):fail('业务标签请用英文逗号分隔且不能含空项')
        value['business_tags']=','.join(t.strip() for t in tags.split(',')) if tags else ''
        if old and any(value.get(k)!=old.get(k,defaults.get(k)) for k in ('import_source','assignment_mode')):fail('导入来源和接听分配模式创建后不可修改')
        policy=value.get('retry_policy')
        if policy is not None:
            if not isinstance(policy,dict) or set(policy)-{'version','mode','time_type','codes','rounds'} or policy.get('version')!=1 or policy.get('mode') not in ('unset','advanced'):fail('重呼规则格式不合法')
            if policy['mode']=='advanced':
                if policy.get('time_type') not in ('first','last'):fail('请选择从首次或上次呼叫起算')
                codes=policy.get('codes')
                if not isinstance(codes,list) or not codes or any(type(c) is not int or c not in CODES for c in codes) or len(codes)!=len(set(codes)):fail('重呼号码状态须为不重复的官方编码')
                rounds=policy.get('rounds')
                if not isinstance(rounds,list) or not 1<=len(rounds)<=1000:fail('重呼须设置1至1000轮')
                previous=0
                for index,row in enumerate(rounds):
                    if not isinstance(row,dict) or set(row)!={'days','hours','minutes'}:fail('每轮须填写天、小时、分钟')
                    for key,maximum in [('days',6254999482459),('hours',23),('minutes',59)]:integer(row[key],key,0,maximum)
                    total=row['days']*1440+row['hours']*60+row['minutes']
                    if total<=0 or total>9007199254740991 or (policy['time_type']=='first' and total<=previous):fail('重呼等待须大于0，首次起算各轮须递增且不能超安全整数')
                    previous=total
        return value
