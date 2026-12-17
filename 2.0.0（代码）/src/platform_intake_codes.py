"""Versioned, rule-scoped field names. The intake header never participates in mapping."""
from copy import deepcopy
import re

try:
    from .platform_common import fail, text, ident, boolean
except ImportError:
    from platform_common import fail, text, ident, boolean

RESERVED = frozenset(('__proto__', 'prototype', 'constructor'))
FIELD_TYPES = frozenset(('text','textarea','phone','number','date','datetime','select','multiselect'))


def directory(category, rule):
    codes = rule.get('intake_business_codes') or {}
    return [dict(field_id=f.get('id') or f['key'], key=f['key'], label=f['label'],
                 required=f.get('required') is True, default_code=f.get('legacy_code') or f['key'],
                 code=codes.get(f.get('id') or f['key'], ''))
            for f in category.get('import_fields', ()) if f.get('enabled', True)]


def validate_codes(category, rule, supplied):
    if not isinstance(supplied, dict):
        fail('业务编码必须为按字段 ID 提交的对象','INVALID_INTAKE_CODES',422)
    rows = directory(category, rule)
    known = {row['field_id'] for row in rows}
    if supplied.keys() - known:
        fail('有字段已失效或不属于本分类，请重新打开','INTAKE_FIELD_CHANGED',409)
    checked, seen = {}, set()
    for row in rows:
        fid = row['field_id']
        value = supplied.get(fid, '')
        if not isinstance(value,str) or len(value)>80 or any(ord(c)<32 or ord(c)==127 for c in value):
            fail(f'「{row["label"]}」的外部业务编码无效','INVALID_INTAKE_CODE',422)
        code = value.strip()
        effective = code or row['default_code']
        if effective in RESERVED or not effective:
            fail(f'「{row["label"]}」的外部业务编码无效','INVALID_INTAKE_CODE',422)
        if effective in seen:
            fail(f'同一规则内业务编码重复：{effective}','DUPLICATE_INTAKE_CODE',422)
        seen.add(effective)
        if code:
            checked[fid] = code
    return checked


def new_field(body):
    label = text(body.get('label',''),'导入字段名称',40)
    kind = body.get('type','text')
    if not isinstance(kind,str) or kind not in FIELD_TYPES:
        fail('导入字段类型不支持','INVALID_IMPORT_FIELD',422)
    if any(k in body for k in ('id','key','business_code','business_key','legacy_code')):
        fail('导入字段 ID 由系统生成；外部编码请在分配规则维护','IMPORT_FIELD_ID_MANAGED',422)
    opts = body.get('options',[])
    if not isinstance(opts,list) or (kind in {'select','multiselect'} and
            (not opts or any(not isinstance(x,str) or not x.strip() for x in opts)
             or len(set(opts)) != len(opts))):
        fail('导入字段字典无效','INVALID_IMPORT_FIELD',422)
    key=ident('fld')
    return dict(id=key,key=key,label=label,type=kind,required=boolean(body.get('required',False),'必填'),
                enabled=True,options=deepcopy(opts))


def project_external(category, rule, original):
    if not isinstance(original,dict):
        fail('外部来件字段必须单独提交为对象','INVALID_INTAKE_FIELDS',422)
    rows=directory(category,rule)
    validate_codes(category,rule,{row['field_id']:row['code'] for row in rows if row['code']})
    values, errors = {}, []
    defs = {f['key']:f for f in category['import_fields']}
    primary=category.get('primary_key','hclueid')
    for binding in rows:
        code = binding['code'] or binding['default_code']
        key = binding['key']
        raw = original.get(code)
        # Legacy primary aliases were accepted before explicit per-rule mapping.
        if raw is None and not binding['code'] and key==primary and code==primary:
            raw = original.get('original_key') or original.get('lead_code')
        label=binding['label']
        f=defs[key]
        if raw is None or raw=='' or raw==[] or isinstance(raw,str) and not raw.strip():
            if binding['required']:
                errors.append(label+'缺失')
            continue
        k=f.get('type','text')
        if k=='multiselect':
            if not isinstance(raw,list) or any(not isinstance(v,str) for v in raw):
                errors.append(label+'格式无效'); continue
            raw=list(dict.fromkeys(raw))
        elif k=='number' and type(raw) in (int,float):
            raw=str(raw)
        elif isinstance(raw,str):
            raw=raw.strip()
        else:
            errors.append(label+'格式无效'); continue
        options=f.get('options') or []
        if k in ('select','multiselect') and any(v not in options for v in (raw if isinstance(raw,list) else [raw])):
            errors.append(label+'不在配置字典内'); continue
        if k=='number' and not re.fullmatch(r'[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?',raw):
            errors.append(label+'格式无效'); continue
        if k in ('date','datetime'):
            from datetime import date,datetime
            try:
                (date if k=='date' else datetime).fromisoformat(raw)
            except ValueError:
                errors.append(label+'格式无效');continue
        values[key]=raw
    return values,errors
