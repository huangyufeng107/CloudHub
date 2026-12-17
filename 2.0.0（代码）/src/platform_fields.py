"""Inherited ordinary field types and original business presets for the new platform."""
from __future__ import annotations
from copy import deepcopy
from datetime import datetime,date
import re

try:
    from .platform_common import dump,load,now,fail,text,boolean,json_get,json_put
except ImportError:
    from platform_common import dump,load,now,fail,text,boolean,json_get,json_put

PRESETS=[
    ('leadLevel','线索等级','select',['A级','B级','C级','D级']),
    ('intentionLevel','意向等级','select',['高意向','中意向','低意向','无意向']),
    ('visitIntention','到店意向','select',['有意向','暂不确定','无意向']),
    ('testDriveIntention','试驾意向','select',['有意向','暂不确定','无意向']),
    ('plannedVisitAt','计划到店时间','datetime',[]),
    ('plannedStoreName','计划到店门店','text',[]),
    ('serviceConcern','服务反馈','textarea',[]),
    ('serviceSatisfaction','服务满意度','select',['满意','一般','不满意']),
    ('nextServiceDate','计划保养日期','date',[]),
    ('activityInterest','参与意向','select',['愿意参加','待考虑','不参加']),
    ('participantCount','参加人数','number',[]),
    ('interestedItems','感兴趣的活动','multiselect',['到店体验','试驾体验','车主活动'])]


class FieldMixin:
    def _config_save(self,db,session,table,old,body):
        if table!='categories':return super()._config_save(db,session,table,old,body)
        # Only the platform composition adds prototype metadata. The legacy HTTP
        # service keeps its original contract, and old rows stay metadata-free
        # until an administrator explicitly supplies those keys.
        adapted=deepcopy(old) if old else {}
        adapted.update(deepcopy(body))
        if old and text(adapted.get('code'),'分类编码',40)!=old['code']:
            fail('分类内部编码不能修改，请新建分类','IMMUTABLE_FIELD',409)
        metadata={}
        if 'code_label' in adapted:
            metadata['code_label']=text(adapted['code_label'],'业务编码名称',40)
        elif not old:metadata['code_label']='业务编码'
        if 'prefix' in adapted:
            prefix=adapted['prefix']
            if not isinstance(prefix,str) or len(prefix)>20:fail('业务编码前缀须为不超过20字的文字')
            # The prototype uses an opaque prefix, not an uppercase enum, and
            # defaults an empty string to BIZ. Reject overlength API input rather
            # than silently truncating an external business identifier.
            metadata['prefix']=prefix or 'BIZ'
        elif not old:metadata['prefix']='BIZ'
        if 'enabled' in adapted:metadata['enabled']=boolean(adapted['enabled'],'分类启用')
        elif not old:metadata['enabled']=True
        # Reuse all core name/code/ref/binding validation and revision handling;
        # this transaction writes only the category, never calls or records.
        obj=super()._config_save(db,session,table,old,adapted)
        obj.update(metadata)
        db.execute('UPDATE categories SET data=? WHERE id=? AND tenant_id=?',(dump(obj),obj['id'],session['tenant_id']))
        return obj

    def _field_definition(self,db,session,fid,revision,body,old):
        kind=body.get('kind')
        adapted=deepcopy(body)
        if kind=='multiselect':adapted.update(kind='select',selection_mode='multiple')
        elif kind in ('date','datetime'):adapted['kind']='text'
        result=super()._field_definition(db,session,fid,revision,adapted,old)
        result['kind']=kind
        if kind in ('date','datetime') and body.get('semantic') is not None:fail('日期字段不能用作普通门店或接口车系语义')
        business_key=body.get('business_key',old.get('business_key','') if old else '')
        business_key=text(business_key,'业务字段编码',80,False)
        if re.search(r'[\x00-\x1f\x7f]',business_key):fail('业务字段编码不能含控制字符')
        if business_key and any(f['id']!=fid and f.get('business_key','').casefold()==business_key.casefold() for f in self._list(db,'fields',session)):
            fail('当前租户业务字段编码重复','DUPLICATE_CODE',409)
        result['business_key']=business_key
        return result

    def _validate_ordinary(self,field,value):
        if value is None or value=='':return
        kind=field['kind']
        if kind=='multiselect':
            if not isinstance(value,list) or len(value)>50 or any(not isinstance(v,str) or v not in field['options'] for v in value) or len(value)!=len(set(value)):
                fail('普通多选值须为不重复的有效选项数组')
            return
        if kind=='date':
            if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',value):fail('日期格式须为YYYY-MM-DD')
            try:date.fromisoformat(value)
            except ValueError:fail('日期不合法')
            return
        if kind=='datetime':
            if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:\d{2})?',value):fail('日期时间格式不合法')
            self._date(value)
            return
        return super()._validate_ordinary(field,value)

    def _p_seed_business(self,db):
        marker='platform-inherited-business-presets-v2'
        if json_get(db,'platform_operations',marker,'t1'):return
        for tid in ('t1','t2'):
            ids=[]
            for key,label,kind,options in PRESETS:
                fid='bp_'+tid+'_'+key
                value=dict(id=fid,label=label,kind=kind,selection_mode='multiple' if kind=='multiselect' else 'single',dictionary_id=None,options=options,enabled=True,semantic='planned_store' if key=='plannedStoreName' else None,business_key=key,bindings=[],revision=1)
                db.execute('INSERT OR IGNORE INTO fields VALUES(?,?,?)',(fid,tid,dump(value)))
                ids.append(fid)
            series='f_series' if tid=='t1' else 'f2_series'
            for suffix,label,code,code_label,prefix,selected in [('lead','线索类','LEAD','线索编码','LEAD',ids[:6]+[series]),('aftersales','售后类','AFTERSALES','售后单号','AS',ids[6:9]),('activity','活动类','ACTIVITY','活动编码','ACT',ids[9:])]:
                cid='cat_'+suffix+'_'+tid
                category=dict(id=cid,name=label,code=code,code_label=code_label,prefix=prefix,enabled=True,refs=[dict(field_id=f,visible=True,required=False,order=i+1) for i,f in enumerate(selected)],deleted=False,revision=1)
                db.execute('INSERT OR IGNORE INTO categories VALUES(?,?,?,NULL)',(cid,tid,dump(category)))
        json_put(db,'platform_operations',dict(id=marker,tenant_id='t1',created_at=now(),meaning='一次性原型预置业务模型；运行时不回填用户修改'))
