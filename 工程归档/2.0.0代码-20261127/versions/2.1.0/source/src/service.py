"""Tenant-scoped business service. No telephony or other external requests are made.

All mutations and authorization checks share a BEGIN IMMEDIATE SQLite transaction.
Client supplied selection objects never establish provenance: only query/selection
creates server-held confirmations, with source epochs and complete condition digests.
"""
from __future__ import annotations

from copy import deepcopy
from datetime import datetime, time as daytime, timedelta
import hashlib
import hmac
import math
import re
import secrets
import sqlite3
import time
from urllib.parse import parse_qs, urlsplit

try:
    from .database import Database, TZ, dump, load, now, password_hash
except ImportError:
    from database import Database, TZ, dump, load, now, password_hash

CAPABILITIES = [dict(id='mapping_series', name='Mapping车系（模拟）'), dict(id='generic_options', name='通用候选（模拟）')]
INTEGRATIONS = dict(telephony='simulated', mapping='simulated', dcc='simulated', ai_navigation='unconfigured')
AGENT_CALL_STATUSES = [(710, '占线'), (711, '暂时无人接听'), (712, '拒接'), (713, '空号'), (714, '关机'), (715, '用户线故障'), (715, '暂时无法接通'), (715, '秘书台'), (716, '停机'), (717, '呼叫受限'), (718, '无人接听'), (719, '正在通话中'), (720, '暂停服务'), (721, '来电提醒'), (722, '不再使用'), (723, '来电助手'), (724, '号码格式不正确'), (183, '嘟嘟'), (183, '静音'), (183, '未知')]
SAFE_NAME = re.compile(r'^[A-Za-z_][A-Za-z0-9_]{0,63}$')
UNSAFE_NAMES = {'__proto__', 'constructor', 'prototype', '__class__', '__dict__', '__getattribute__'}


class APIError(Exception):
    def __init__(self, status, code, message, details=None):
        super().__init__(message)
        self.status, self.code, self.message, self.details = status, code, message, details

    def as_json(self):
        error = dict(code=self.code, message=self.message)
        if self.details is not None:
            error['details'] = self.details
        return dict(error=error)


def fail(message, code='VALIDATION_ERROR', status=422, details=None):
    raise APIError(status, code, message, details)


def ident(prefix):
    return prefix + '_' + secrets.token_hex(12)


def empty(value):
    # Do NOT use truthiness: 0 and False are business values.
    return value is None or value == '' or value == []


def text(value, label, maximum=60, required=True):
    if not isinstance(value, str):
        fail(label + '必须为文字')
    value = value.strip()
    if len(value) > maximum or (required and not value):
        fail(label + f'长度须为{1 if required else 0}至{maximum}')
    return value


def boolean(value, label):
    if not isinstance(value, bool):
        fail(label + '必须为布尔值')
    return value


def safe_property(value):
    if not isinstance(value, str) or not SAFE_NAME.fullmatch(value) or value.casefold() in UNSAFE_NAMES or value.startswith('__'):
        fail('属性名/参数名不安全', 'UNSAFE_PROPERTY')
    return value


def digest(value):
    return hashlib.sha256(dump(value).encode()).hexdigest()


class Service:
    def __init__(self, db_path=None):
        self.database = Database(db_path)
        self.db_path = self.database.path

    def handle(self, method, path, body=None, params=None, token=None):
        """Return (HTTP status, JSON, replacement_cookie_token_or_None).

        An empty replacement token means expire the cookie; None means unchanged.
        """
        parsed = urlsplit(path)
        params = params if params is not None else {k: v[-1] for k, v in parse_qs(parsed.query, keep_blank_values=True).items()}
        body = {} if body is None else body
        if not isinstance(body, dict):
            fail('JSON请求必须为对象', 'INVALID_JSON', 400)
        with self.database.transaction() as db:
            return self._dispatch(db, method, parsed.path.rstrip('/') or '/', body, params, token)

    def _session(self, db, token, required=True):
        row = None
        if token and isinstance(token, str) and len(token) < 200:
            row = db.execute('SELECT s.*,u.name,u.role,u.tenant_ids,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND expires_at>?', (digest(token), int(time.time()))).fetchone()
        if row is None and required:
            fail('请先登录', 'UNAUTHENTICATED', 401)
        return dict(row) if row else None

    def _tenants(self, db, session):
        ids = load(session['tenant_ids'])
        return [dict(row) for row in db.execute('SELECT id,name FROM tenants ORDER BY id') if row['id'] in ids]

    def session_json(self, db, session):
        if not session:
            return dict(authenticated=False)
        tenants = self._tenants(db, session)
        tenant = next((t for t in tenants if t['id'] == session['tenant_id']), None)
        row = db.execute("SELECT data FROM calls WHERE user_id=? AND phase!='saved'", (session['user_id'],)).fetchone()
        return dict(authenticated=True, user=dict(id=session['user_id'], name=session['name'], role=session['role']), platform=session['platform'], tenant=tenant, tenants=tenants, ai_url=None, active_call=self._public_call(db, load(row['data'])) if row else None)

    def _business(self, db, token, admin=False):
        session = self._session(db, token)
        if session['platform'] != 'cloud' or not session['tenant_id'] or session['tenant_id'] not in load(session['tenant_ids']):
            fail('请明确选择云外呼平台及有权租户', 'CONTEXT_REQUIRED', 403)
        if admin and session['role'] not in ('SUPER', 'ADMIN'):
            fail('无配置管理权限', 'FORBIDDEN', 403)
        return session

    def _dispatch(self, db, method, path, body, params, token):
        if path == '/api/health' and method == 'GET':
            return 200, dict(version='2.1.0', schema_version=1, mode='local', integrations=INTEGRATIONS), None
        if path == '/api/session' and method == 'GET':
            return 200, self.session_json(db, self._session(db, token, False)), None
        if path == '/api/login' and method == 'POST':
            username = body.get('username', '')
            password = body.get('password', '')
            row = db.execute('SELECT * FROM users WHERE username=?', (username if isinstance(username, str) else '',)).fetchone()
            if not row or not isinstance(password, str) or len(password) > 256 or not hmac.compare_digest(password_hash(password, row['password_salt']), row['password_hash']):
                fail('账号或密码不正确', 'INVALID_CREDENTIALS', 401)
            if token:
                db.execute('DELETE FROM sessions WHERE id=?', (digest(token),))
            new_token = secrets.token_urlsafe(32)
            sid = digest(new_token)
            db.execute('INSERT INTO sessions VALUES(?,?,NULL,NULL,?)', (sid, row['id'], int(time.time()) + 86400))
            return 200, self.session_json(db, self._session(db, new_token)), new_token
        if path == '/api/logout' and method == 'POST':
            session = self._session(db, token)
            if db.execute("SELECT 1 FROM calls WHERE user_id=? AND phase!='saved'", (session['user_id'],)).fetchone():
                fail('请先保存未完成通话', 'ACTIVE_CALL', 409)
            db.execute('DELETE FROM sessions WHERE id=?', (session['id'],))
            return 200, dict(ok=True), ''
        if path == '/api/context' and method == 'POST':
            session = self._session(db, token)
            platform = body.get('platform')
            if platform not in ('cloud', 'ai', None):
                fail('平台不正确')
            tenant_id = body.get('tenant_id')
            if tenant_id is not None and (not platform or tenant_id not in [t['id'] for t in self._tenants(db, session)]):
                fail('无该租户权限', 'FORBIDDEN', 403)
            active = db.execute("SELECT tenant_id FROM calls WHERE user_id=? AND phase!='saved'", (session['user_id'],)).fetchone()
            if active:
                # A fresh authenticated session may re-enter the preserved call's
                # context, but may never switch away from that call's tenant.
                reentering = session['platform'] is None and session['tenant_id'] is None and platform == 'cloud' and tenant_id in (None, active['tenant_id'])
                same_context = platform == 'cloud' and tenant_id == active['tenant_id']
                if not (reentering or same_context):
                    fail('未完成通话不能切换平台/租户', 'ACTIVE_CALL', 409)
            db.execute('UPDATE sessions SET platform=?,tenant_id=? WHERE id=?', (platform, tenant_id, session['id']))
            return 200, self.session_json(db, self._session(db, token)), None
        session = self._business(db, token)
        if path == '/api/bootstrap' and method == 'GET':
            categories = self._list(db, 'categories', session)
            fields = self._list(db, 'fields', session)
            dictionaries = self._dictionaries(db, session)
            customers = self._customers(db, session, dict(status='all', page_size='100'))
            own_customers = [load(r['data']) for r in db.execute('SELECT data FROM customers WHERE tenant_id=? AND owner_id=?', (session['tenant_id'], session['user_id']))]
            pending_count = sum(c['status'] == 'pending' for c in own_customers)
            completed_count = sum(c['status'] == 'completed' for c in own_customers)
            followup_count = db.execute('SELECT COUNT(DISTINCT call_id) AS count FROM records WHERE tenant_id=? AND user_id=?', (session['tenant_id'], session['user_id'])).fetchone()['count']
            stats = dict(customers=customers['total'], pending=pending_count, records=followup_count, completed=completed_count, pending_count=pending_count, completed_count=completed_count, followup_count=followup_count)
            return 200, dict(session=self.session_json(db, session), categories=categories, fields=fields, dictionaries=dictionaries, capabilities=CAPABILITIES, tenants=self._tenants(db, session), stats=stats), None
        parts = path.strip('/').split('/')
        if len(parts) >= 2 and parts[0] == 'api' and parts[1] in ('dictionaries', 'fields', 'categories'):
            collection = parts[1]
            if len(parts) == 2 and method == 'GET':
                items = self._dictionaries(db, session) if collection == 'dictionaries' else self._list(db, collection, session)
                return 200, dict(items=items, total=len(items)), None
            self._business(db, token, admin=True)
            if len(parts) == 2 and method == 'POST':
                return 201, self._config_save(db, session, collection, None, body), None
            if len(parts) == 3 and method in ('PUT', 'DELETE'):
                obj = self._get_config(db, collection, parts[2], session)
                if collection == 'dictionaries':
                    self._can_edit_dictionary(session, obj)
                self._revision(obj, body)
                if method == 'DELETE':
                    self._config_delete(db, session, collection, obj)
                    return 200, dict(ok=True), None
                return 200, self._config_save(db, session, collection, obj, body), None
        if path == '/api/customers' and method == 'GET':
            return 200, self._customers(db, session, params), None
        if len(parts) == 3 and parts[:2] == ['api', 'customers'] and method == 'GET':
            customer = self._customer(db, session, parts[2])
            return 200, dict(customer=self._customer_json(db, customer), records=self._records(db, session, parts[2])), None
        if path == '/api/records' and method == 'GET':
            items = self._records(db, session)
            return 200, dict(items=items, total=len(items)), None
        if path == '/api/calls' and method == 'POST':
            return 201, self._start_call(db, session, body), None
        if len(parts) >= 3 and parts[:2] == ['api', 'calls']:
            call = self._call(db, session, parts[2])
            if len(parts) == 3 and method == 'GET':
                return 200, self._public_call(db, call), None
            if len(parts) == 4:
                action = parts[3]
                if action == 'save' and method == 'POST':
                    existing = db.execute('SELECT data FROM records WHERE call_id=?', (call['id'],)).fetchone()
                    if existing:
                        return 200, dict(call=self._public_call(db, call), record=load(existing['data'])), None
                if call['phase'] == 'saved':
                    fail('该通话已保存', 'CALL_FINISHED', 409)
                if action == 'query' and method == 'POST':
                    status, result = self._query(db, session, call, body)
                    return status, result, None
                self._revision(call, body)
                if action == 'transition' and method == 'POST':
                    self._transition(call, body)
                elif action == 'draft' and method == 'PUT':
                    self._apply_values(call, body.get('values', {}))
                    self._draft_properties(call, body)
                elif action == 'selection' and method == 'POST':
                    self._selection(db, session, call, body)
                elif action == 'save' and method == 'POST':
                    result = self._save_call(db, session, call, body)
                    return 200, result, None
                else:
                    fail('接口不存在', 'NOT_FOUND', 404)
                call['revision'] += 1
                self._write_call(db, call)
                return 200, self._public_call(db, call), None
        fail('接口不存在', 'NOT_FOUND', 404)

    def _revision(self, obj, body):
        revision = body.get('revision')
        if not isinstance(revision, int) or isinstance(revision, bool):
            fail('必须提交revision整数', 'REVISION_REQUIRED', 422)
        if revision != obj['revision']:
            fail('对象已更新，请刷新后核对草稿', 'REVISION_CONFLICT', 409, dict(current_revision=obj['revision']))

    def _list(self, db, table, session):
        assert table in ('fields', 'categories')
        return [load(row['data']) for row in db.execute(f'SELECT data FROM {table} WHERE tenant_id=? ORDER BY rowid', (session['tenant_id'],))]

    def _get_config(self, db, table, obj_id, session):
        assert table in ('fields', 'categories', 'dictionaries')
        row = db.execute(f'SELECT * FROM {table} WHERE id=?', (obj_id,)).fetchone()
        if not row or (table != 'dictionaries' and row['tenant_id'] != session['tenant_id']):
            fail('对象不存在或不属于当前租户', 'NOT_FOUND', 404)
        obj = load(row['data'])
        if table == 'dictionaries':
            obj.pop('_tenant_epochs', None)
        return obj

    def _dictionaries(self, db, session):
        items = [load(row['data']) for row in db.execute('SELECT data FROM dictionaries ORDER BY rowid')]
        for item in items:
            item.pop('_tenant_epochs', None)
        if session['role'] == 'SUPER':
            return items
        return [d for d in items if session['tenant_id'] in d['tenant_ids'] or d.get('owner_tenant_id') == session['tenant_id']]

    def _can_edit_dictionary(self, session, obj):
        if session['role'] == 'SUPER':
            return
        if session['role'] != 'ADMIN' or obj['scope'] != 'private' or obj['owner_tenant_id'] != session['tenant_id'] or obj['tenant_ids'] != [session['tenant_id']]:
            fail('仅超管可维护共享/授权；租户管理员仅能维护本租户专用条目', 'FORBIDDEN', 403)

    def _available(self, db, dictionary_id, tenant_id):
        row = db.execute('SELECT * FROM dictionaries WHERE id=?', (dictionary_id,)).fetchone()
        if not row:
            fail('取数来源不存在', 'SOURCE_UNAVAILABLE', 422)
        obj = load(row['data'])
        if not obj['enabled'] or tenant_id not in obj['tenant_ids']:
            fail('取数来源已停用或撤销当前租户授权；恢复后须重新查询确认', 'SOURCE_UNAVAILABLE', 422)
        epoch = obj.pop('_tenant_epochs', {}).get(tenant_id, row['epoch'])
        return obj, epoch

    def _dictionary_references(self, db, did):
        references = []
        try:
            for row in db.execute('SELECT id,tenant_id,data FROM fields'):
                field = load(row['data'])
                if field.get('dictionary_id') == did:
                    references.append(dict(kind='field', id=field['id'], name=field['label'], tenant_id=row['tenant_id']))
            for row in db.execute('SELECT id,tenant_id,archive FROM categories WHERE archive IS NOT NULL'):
                archive = load(row['archive'])
                if any(f.get('dictionary_id') == did for f in archive['fields']):
                    references.append(dict(kind='archive', id=row['id'], name=archive['category']['name'], tenant_id=row['tenant_id']))
            for table, kind in (('calls', 'call'), ('records', 'record')):
                for row in db.execute(f'SELECT id,tenant_id,data FROM {table}'):
                    item = load(row['data'])
                    if any(f.get('dictionary_id') == did for f in item['snapshot']['fields']):
                        references.append(dict(kind=kind, id=row['id'], name=item['customer_name'], tenant_id=row['tenant_id']))
        except (ValueError, TypeError, KeyError):
            fail('来源引用无法完整核对，保留原条目', 'REFERENCE_CHECK_FAILED', 409)
        return references

    def _dictionary_used(self, db, did):
        return bool(self._dictionary_references(db, did))

    def _config_save(self, db, session, table, old, body):
        obj_id = old['id'] if old else ident(table[:-1])
        revision = old['revision'] + 1 if old else 1
        if table == 'dictionaries':
            if old:
                self._can_edit_dictionary(session, old)
            name = text(body.get('name'), '接口名称')
            capability = body.get('capability')
            if capability not in [c['id'] for c in CAPABILITIES]:
                fail('仅可选择预置取数能力')
            tenants = body.get('tenant_ids', [session['tenant_id']])
            if not isinstance(tenants, list) or any(not isinstance(t, str) for t in tenants) or len(set(tenants)) != len(tenants):
                fail('租户授权列表不合法')
            known = {r['id'] for r in db.execute('SELECT id FROM tenants')}
            if not set(tenants).issubset(known):
                fail('租户不存在')
            tenants = sorted(tenants)
            # Dedicated means exactly one authorized tenant. Scope and owner are
            # derived server-side; stale client metadata cannot retain edit rights.
            scope = 'private' if len(tenants) == 1 else 'shared'
            owner = tenants[0] if scope == 'private' else None
            obj = dict(id=obj_id, name=name, capability=capability, enabled=boolean(body.get('enabled', True), '启用状态'), scope=scope, owner_tenant_id=owner, tenant_ids=tenants, revision=revision)
            self._can_edit_dictionary(session, obj)
            if old and capability != old['capability'] and self._dictionary_used(db, obj_id):
                fail('条目已有配置/归档/通话/历史来源引用，不能替换能力', 'REFERENCE_CONFLICT', 409)
            collision = db.execute('SELECT id FROM dictionaries WHERE name_key=? AND id!=?', (name.casefold(), obj_id)).fetchone()
            if collision:
                fail('接口名称全局重复（英文不区分大小写）', 'DUPLICATE_NAME', 409)
            epoch = 1
            tenant_epochs = {tid: 1 for tid in known}
            if old:
                previous_row = db.execute('SELECT epoch,data FROM dictionaries WHERE id=?', (obj_id,)).fetchone()
                epoch = previous_row['epoch']
                persisted_epochs = load(previous_row['data']).get('_tenant_epochs', {})
                tenant_epochs = {tid: persisted_epochs.get(tid, epoch) for tid in known}
                for tid in known:
                    previously_available = old['enabled'] and tid in old['tenant_ids']
                    currently_available = obj['enabled'] and tid in obj['tenant_ids']
                    if previously_available != currently_available or old['capability'] != obj['capability']:
                        tenant_epochs[tid] += 1
                if any(old.get(k) != obj.get(k) for k in ('enabled', 'tenant_ids', 'scope', 'owner_tenant_id', 'capability')):
                    epoch += 1
            persisted = dict(obj, _tenant_epochs=tenant_epochs)
            db.execute('INSERT INTO dictionaries VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name_key=excluded.name_key,data=excluded.data,epoch=excluded.epoch', (obj_id, name.casefold(), dump(persisted), epoch))
            return obj
        if table == 'fields':
            obj = self._field_definition(db, session, obj_id, revision, body, old)
            db.execute('INSERT INTO fields VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data', (obj_id, session['tenant_id'], dump(obj)))
            return obj
        if old and old['deleted']:
            fail('归档分类不能编辑或恢复', 'CATEGORY_ARCHIVED', 409)
        refs = body.get('refs', [])
        if not isinstance(refs, list) or len(refs) > 30:
            fail('分类字段引用列表不合法')
        obj = dict(id=obj_id, name=text(body.get('name'), '分类名称', 40), code=text(body.get('code'), '分类编码', 40), refs=[], deleted=False, revision=revision)
        if any(c['id'] != obj_id and c['name'].casefold() == obj['name'].casefold() and not c['deleted'] for c in self._list(db, 'categories', session)):
            fail('当前租户分类名称重复', 'DUPLICATE_NAME', 409)
        if any(c['id'] != obj_id and c['code'].casefold() == obj['code'].casefold() and not c['deleted'] for c in self._list(db, 'categories', session)):
            fail('当前租户分类编码重复', 'DUPLICATE_CODE', 409)
        seen = set()
        for i, ref in enumerate(refs):
            if not isinstance(ref, dict) or not isinstance(ref.get('field_id'), str) or ref['field_id'] in seen:
                fail('分类字段重复或格式错误')
            seen.add(ref['field_id'])
            field = self._get_config(db, 'fields', ref['field_id'], session)
            previous = next((r for r in old['refs'] if r['field_id'] == field['id']), None) if old else None
            if not field['enabled'] and not previous:
                fail('停用字段不能新选', 'FIELD_DISABLED')
            order = ref.get('order', i + 1)
            if not isinstance(order, int) or isinstance(order, bool) or order < 0:
                fail('字段顺序须为非负整数')
            obj['refs'].append(dict(field_id=field['id'], visible=boolean(ref.get('visible', True), '字段显示'), required=boolean(ref.get('required', False), '字段必填'), order=order))
        self._validate_category(db, session, obj)
        db.execute('INSERT INTO categories VALUES(?,?,?,NULL) ON CONFLICT(id) DO UPDATE SET data=excluded.data', (obj_id, session['tenant_id'], dump(obj)))
        return obj

    def _field_definition(self, db, session, fid, revision, body, old):
        kind = body.get('kind')
        if kind not in ('text', 'textarea', 'number', 'select', 'interface'):
            fail('字段类型不合法')
        mode = body.get('selection_mode', 'single')
        if mode not in ('single', 'multiple'):
            fail('选择模式不合法')
        semantic = body.get('semantic')
        if semantic not in (None, 'intention_series', 'planned_store'):
            fail('字段业务语义不合法')
        if semantic == 'intention_series' and kind != 'interface':
            fail('意向车系必须使用接口字段')
        if semantic == 'planned_store' and kind not in ('text', 'textarea'):
            fail('本期计划到店门店保持普通文本')
        options = body.get('options', [])
        if not isinstance(options, list) or len(options) > 50 or any(not isinstance(o, str) or not o.strip() or len(o.strip()) > 80 for o in options):
            fail('选项须为1至50个非空文字，每个不超过80字')
        options = [option.strip() for option in options]
        if len({option.casefold() for option in options}) != len(options):
            fail('同一字段选项不能重复（英文不区分大小写）')
        if kind == 'select' and not options:
            fail('选择字段至少一个选项')
        if kind != 'select' and options:
            fail('非选择字段不能配置选项')
        dictionary_id = body.get('dictionary_id') if kind == 'interface' else None
        if kind == 'interface':
            if not isinstance(dictionary_id, str):
                fail('接口字段必须选择取数来源')
            self._available(db, dictionary_id, session['tenant_id'])
        bindings = body.get('bindings', [])
        if not isinstance(bindings, list) or len(bindings) > 50 or (kind != 'interface' and bindings):
            fail('仅接口字段允许参数映射列表')
        result = []
        targets, sources = set(), set()
        for row in bindings:
            if not isinstance(row, dict):
                fail('映射行格式错误')
            source_id = row.get('source_field_id')
            if not isinstance(source_id, str) or source_id == fid:
                fail('映射不能引用自身或缺失来源', 'INVALID_DEPENDENCY')
            source = self._get_config(db, 'fields', source_id, session)
            if not source['enabled'] and not (old and any(b['source_field_id'] == source_id for b in old['bindings'])):
                fail('不能新选停用上游')
            prop = safe_property(row.get('source_property'))
            target = safe_property(row.get('target_param'))
            if source['kind'] != 'interface' and prop != 'value':
                fail('普通字段上游属性只能为value')
            if target in targets:
                fail('同一字段的下游参数名不能重复')
            targets.add(target)
            sources.add(source_id)
            result.append(dict(source_field_id=source_id, source_property=prop, target_param=target, required=boolean(row.get('required', False), '参数必需')))
        if len(sources) > 1:
            fail('当前基线每个字段仅允许一个上游，可用多行读取多个属性', 'MULTIPLE_UPSTREAM')
        label = text(body.get('label'), '字段名称', 40)
        if any(f['id'] != fid and f['label'].casefold() == label.casefold() for f in self._list(db, 'fields', session)):
            fail('当前租户字段名称重复', 'DUPLICATE_NAME', 409)
        obj = dict(id=fid, label=label, kind=kind, selection_mode=mode, dictionary_id=dictionary_id, options=options, enabled=boolean(body.get('enabled', True), '字段启用'), semantic=semantic, bindings=result, revision=revision)
        fields = {f['id']: f for f in self._list(db, 'fields', session)}
        fields[fid] = obj
        visiting, done = set(), set()
        def visit(current):
            if current in visiting:
                fail('字段依赖不能成环', 'DEPENDENCY_CYCLE')
            if current in done:
                return
            visiting.add(current)
            for binding in fields[current]['bindings']:
                upstream = binding['source_field_id']
                if upstream not in fields:
                    fail('字段上游定义缺失', 'INVALID_DEPENDENCY')
                # Changing an upstream kind must also keep current consumers valid.
                if fields[upstream]['kind'] != 'interface' and binding['source_property'] != 'value':
                    fail('字段改型会导致现有下游映射无效', 'INVALID_DEPENDENCY')
                visit(upstream)
            visiting.remove(current)
            done.add(current)
        for current in fields:
            visit(current)
        # New definitions must not make current category constraints inconsistent.
        for category in self._list(db, 'categories', session):
            if not category['deleted']:
                if old and old['enabled'] and not obj['enabled'] and any(r['field_id'] == fid and r['visible'] for r in category['refs']):
                    fail('当前分类仍显示该字段，请先关闭分类显示后停用；不会自动修改分类', 'FIELD_STILL_VISIBLE', 409, dict(category_id=category['id'], field_id=fid))
                self._validate_category(db, session, category, fields, check_availability=False)
        return obj

    def _validate_category(self, db, session, category, fields=None, check_availability=True):
        fields = fields or {f['id']: f for f in self._list(db, 'fields', session)}
        visible = {r['field_id'] for r in category['refs'] if r['visible'] and fields.get(r['field_id'], {}).get('enabled')}
        semantics = 0
        for ref in category['refs']:
            field = fields.get(ref['field_id'])
            if not field:
                fail('分类引用定义缺失', 'INVALID_REFERENCE')
            if ref['visible'] and not field['enabled']:
                fail('分类不能显示已停用字段，请先启用字段或关闭显示', 'FIELD_DISABLED')
            if field.get('semantic') == 'intention_series':
                semantics += 1
            if field['kind'] == 'interface' and field['enabled'] and check_availability:
                self._available(db, field['dictionary_id'], session['tenant_id'])
            if ref['field_id'] in visible:
                for binding in field['bindings']:
                    if binding['required'] and binding['source_field_id'] not in visible:
                        fail('必需映射上游必须在该分类内可见', 'UPSTREAM_NOT_VISIBLE', details=dict(field_id=field['id'], source_field_id=binding['source_field_id']))
        if semantics > 1:
            fail('同分类最多一个意向车系字段')

    def _snapshot(self, db, session, category):
        fields = {f['id']: f for f in self._list(db, 'fields', session)}
        included = set()
        def include(fid):
            if fid in included:
                return
            if fid not in fields:
                fail('无法完整读取分类字段/依赖，已保留原对象', 'SNAPSHOT_UNAVAILABLE', 409)
            included.add(fid)
            for binding in fields[fid]['bindings']:
                include(binding['source_field_id'])
        for ref in category['refs']:
            include(ref['field_id'])
        refs = {r['field_id']: r for r in category['refs']}
        result = []
        for fid in sorted(included, key=lambda f: (refs.get(f, {}).get('order', 999999), f)):
            field = deepcopy(fields[fid])
            if field.get('dictionary_id'):
                source_row = db.execute('SELECT data FROM dictionaries WHERE id=?', (field['dictionary_id'],)).fetchone()
                if not source_row:
                    fail('无法完整保留字段取数来源', 'SNAPSHOT_UNAVAILABLE', 409)
                source = load(source_row['data'])
                field['dictionary_snapshot'] = {k: source[k] for k in ('id', 'name', 'capability')}
            ref = refs.get(fid, dict(visible=False, required=False, order=999999))
            field.update(visible=ref['visible'], required=ref['required'], order=ref['order'], in_category=fid in refs)
            result.append(field)
        return dict(category=deepcopy(category), fields=result)

    def _config_delete(self, db, session, table, obj):
        if table == 'dictionaries':
            self._can_edit_dictionary(session, obj)
            references = self._dictionary_references(db, obj['id'])
            if references:
                fail('接口被当前字段、归档、通话或历史来源引用，不能删除', 'REFERENCE_CONFLICT', 409, dict(references=references))
        elif table == 'fields':
            references = []
            for category in self._list(db, 'categories', session):
                if not category['deleted'] and any(r['field_id'] == obj['id'] for r in category['refs']):
                    references.append(dict(kind='category', id=category['id'], name=category['name']))
            for field in self._list(db, 'fields', session):
                if field['id'] != obj['id'] and any(b['source_field_id'] == obj['id'] for b in field['bindings']):
                    references.append(dict(kind='field', id=field['id'], name=field['label']))
            if references:
                fail('当前分类或其他字段仍引用本字段（含隐藏/停用/可选依赖），请先另行保存解除引用', 'REFERENCE_CONFLICT', 409, dict(references=references))
        else:
            if obj['deleted']:
                return
            archive = self._snapshot(db, session, obj)
            obj['deleted'] = True
            obj['revision'] += 1
            db.execute('UPDATE categories SET data=?,archive=? WHERE id=?', (dump(obj), dump(archive), obj['id']))
            return
        db.execute(f'DELETE FROM {table} WHERE id=?', (obj['id'],))

    def _customer(self, db, session, cid):
        row = db.execute('SELECT * FROM customers WHERE id=? AND tenant_id=?', (cid, session['tenant_id'])).fetchone()
        if not row or (session['role'] == 'AGENT' and row['owner_id'] != session['user_id']):
            fail('客户不存在或无权查看', 'NOT_FOUND', 404)
        return dict(row)

    def _customer_json(self, db, row):
        value = load(row['data'])
        category = db.execute('SELECT data FROM categories WHERE id=?', (value['category_id'],)).fetchone()
        value['category_name'] = load(category['data'])['name'] if category else '原分类'
        value['owner_id'] = row['owner_id']
        stats = db.execute('SELECT COUNT(DISTINCT call_id) AS count, MAX(saved_at) AS latest FROM records WHERE customer_id=?', (value['id'],)).fetchone()
        value['followup_count'], value['last_followup_at'] = stats['count'], stats['latest']
        latest = db.execute('SELECT data FROM records WHERE customer_id=? ORDER BY saved_at DESC LIMIT 1', (value['id'],)).fetchone()
        value['latest_business'] = load(latest['data'])['values'] if latest else {}
        return value

    def _date(self, value, end=False):
        if value in ('', None):
            return None
        if not isinstance(value, str):
            fail('跟进时间格式不合法')
        try:
            if re.fullmatch(r'\d{4}-\d{2}-\d{2}', value):
                date = datetime.strptime(value, '%Y-%m-%d').date()
                result = datetime.combine(date, daytime.max if end else daytime.min, TZ)
            else:
                result = datetime.fromisoformat(value.replace('Z', '+00:00'))
                if end and re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}', value):
                    result = result.replace(second=59, microsecond=999999)
                if result.tzinfo is None:
                    result = result.replace(tzinfo=TZ)
            return result.astimezone(TZ)
        except ValueError:
            fail('跟进时间格式不合法')

    def _customers(self, db, session, params):
        def integer(key, default=None, maximum=9007199254740991):
            raw = params.get(key, '')
            if raw == '' or raw is None:
                return default
            if isinstance(raw, bool) or not re.fullmatch(r'\d+', str(raw)):
                fail('查询范围须为非负整数', details=dict(field=key))
            value = int(raw)
            if value > maximum:
                fail('查询数值超出范围', details=dict(field=key))
            return value
        low, high = integer('min_count'), integer('max_count')
        start, end = self._date(params.get('from')), self._date(params.get('to'), True)
        if low is not None and high is not None and low > high:
            fail('跟进次数最小值不能大于最大值')
        if start and end and start > end:
            fail('跟进时间起点不能晚于终点')
        page, size = integer('page', 1), integer('page_size', 10, 100)
        if page < 1 or size < 1:
            fail('分页参数须为正整数')
        status = params.get('status', 'pending')
        if status not in ('pending', 'all'):
            fail('名单状态不合法')
        name = text(params.get('name', ''), '客户名称', 100, False).casefold()
        items = []
        for row in db.execute('SELECT * FROM customers WHERE tenant_id=? ORDER BY rowid', (session['tenant_id'],)):
            if (status == 'pending' or session['role'] == 'AGENT') and row['owner_id'] != session['user_id']:
                continue
            obj = self._customer_json(db, row)
            if status == 'pending' and obj['status'] != 'pending':
                continue
            if name and name not in obj['name'].casefold():
                continue
            if low is not None and obj['followup_count'] < low or high is not None and obj['followup_count'] > high:
                continue
            last = self._date(obj['last_followup_at'])
            if (start and (not last or last < start)) or (end and (not last or last > end)):
                continue
            items.append(obj)
        return dict(items=items[(page - 1) * size:page * size], total=len(items), page=page, page_size=size)

    def _records(self, db, session, customer_id=None):
        result = []
        for row in db.execute('SELECT * FROM records WHERE tenant_id=? ORDER BY saved_at DESC', (session['tenant_id'],)):
            if session['role'] == 'AGENT' and row['user_id'] != session['user_id']:
                continue
            if customer_id is not None and row['customer_id'] != customer_id:
                continue
            result.append(load(row['data']))
        return result

    def _start_call(self, db, session, body):
        customer = self._customer(db, session, body.get('customer_id'))
        if customer['owner_id'] != session['user_id']:
            fail('仅能联系本人名下客户；管理查看不授予他人客户处理资格', 'FORBIDDEN', 403)
        customer_data = load(customer['data'])
        if customer_data['status'] == 'completed':
            fail('客户已完成跟进', 'CUSTOMER_COMPLETED', 409)
        existing = db.execute("SELECT id FROM calls WHERE user_id=? AND phase!='saved'", (session['user_id'],)).fetchone()
        if existing:
            fail('每位坐席最多一通未完成通话', 'ACTIVE_CALL', 409, dict(call_id=existing['id']))
        row = db.execute('SELECT * FROM categories WHERE id=? AND tenant_id=?', (customer_data['category_id'], session['tenant_id'])).fetchone()
        if not row:
            fail('原客户分类不可读取', 'SNAPSHOT_UNAVAILABLE', 409)
        category = load(row['data'])
        if category['deleted']:
            if not row['archive']:
                fail('原业务归档缺失，不能用最新配置代替', 'SNAPSHOT_UNAVAILABLE', 409)
            snapshot = load(row['archive'])
        else:
            snapshot = self._snapshot(db, session, category)
        call = dict(id=ident('call'), tenant_id=session['tenant_id'], user_id=session['user_id'], customer_id=customer_data['id'], customer_name=customer_data['name'], phone=customer_data['phone'], category_name=snapshot['category']['name'], phase='dialing', connected=False, answered=None, direction='outbound', call_type='manual', ended_at=None, started_at=now(), snapshot=snapshot, imported=deepcopy(customer_data['imported']), values={}, draft=dict(values={}, handling_result='continue', note=''), revision=1, generation=0, _meta=dict(generations={f['id']: 0 for f in snapshot['fields']}, confirmations={}, latest_queries={}))
        db.execute('INSERT INTO calls VALUES(?,?,?,?,?,?)', (call['id'], session['tenant_id'], session['user_id'], customer_data['id'], 'dialing', dump(call)))
        return self._public_call(db, call)

    def _call(self, db, session, cid):
        row = db.execute('SELECT data FROM calls WHERE id=? AND tenant_id=? AND user_id=?', (cid, session['tenant_id'], session['user_id'])).fetchone()
        if not row:
            fail('通话不存在或不属于当前坐席', 'NOT_FOUND', 404)
        call = load(row['data'])
        self._customer(db, session, call['customer_id'])
        if not isinstance(call.get('snapshot'), dict) or not isinstance(call['snapshot'].get('fields'), list):
            fail('本通快照无法读取；请核对，不使用最新配置替代', 'SNAPSHOT_UNAVAILABLE', 409)
        return call

    def _write_call(self, db, call):
        db.execute('UPDATE calls SET phase=?,data=? WHERE id=?', (call['phase'], dump(call), call['id']))

    def _public_call(self, db, call):
        result = {k: deepcopy(v) for k, v in call.items() if not k.startswith('_')}
        states = {}
        fields = self._call_fields(call)
        for fid, f in fields.items():
            if f['kind'] == 'interface':
                if empty(call['values'].get(fid)):
                    states[fid] = 'empty'
                elif call['phase'] == 'saved':
                    states[fid] = 'confirmed'
                else:
                    try:
                        self._valid_selection(db, call, fid, call['values'], set())
                        states[fid] = 'confirmed'
                    except APIError as error:
                        states[fid] = 'source_unavailable' if error.code == 'SOURCE_UNAVAILABLE' else 'pending'
        result['selection_states'] = states
        return result

    def _call_fields(self, call):
        return {f['id']: f for f in call['snapshot']['fields']}

    def _editable_field(self, call, fid, interface=False):
        field = self._call_fields(call).get(fid)
        if not field or not field.get('in_category', True) or not field['visible'] or not field['enabled']:
            fail('字段不属于本通可见启用配置', 'FIELD_NOT_AVAILABLE')
        if interface and field['kind'] != 'interface':
            fail('该字段不是接口字段')
        return field

    def _transition(self, call, body):
        action = body.get('action')
        if action == 'connect' and call['phase'] == 'dialing':
            call.update(phase='connected', connected=True, answered=True)
        elif action == 'hangup' and call['phase'] in ('dialing', 'connected'):
            call['phase'] = 'wrapup'
            call['ended_at'] = now()
            call['answered'] = call['connected'] is True
        else:
            fail('通话阶段变化不合法', 'INVALID_PHASE', 409)

    def _invalidate(self, call, changed):
        fields = self._call_fields(call)
        affected = set(changed)
        while True:
            more = {fid for fid, f in fields.items() if any(b['source_field_id'] in affected for b in f['bindings'])}
            if more.issubset(affected):
                break
            affected |= more
        for fid in affected:
            call['_meta']['generations'][fid] = call['_meta']['generations'].get(fid, 0) + 1
            call['_meta']['confirmations'].pop(fid, None)
            call['_meta']['latest_queries'].pop(fid, None)
        if affected:
            call['generation'] += 1

    def _validate_ordinary(self, field, value):
        if value is None or value == '':
            return
        kind = field['kind']
        if kind in ('text', 'textarea'):
            if not isinstance(value, str) or len(value) > (2000 if kind == 'textarea' else 200):
                fail('文字字段类型或长度不合法', details=dict(field_id=field['id']))
        elif kind == 'number':
            if not isinstance(value, (int, float)) or isinstance(value, bool) or abs(value) > 9007199254740991 or not math.isfinite(value):
                fail('数值字段必须为有限数字', details=dict(field_id=field['id']))
        elif kind == 'select':
            if field['selection_mode'] == 'multiple':
                if not isinstance(value, list) or any(v not in field['options'] for v in value) or len(set(value)) != len(value):
                    fail('多选值不属于本通固定选项', details=dict(field_id=field['id']))
            elif not isinstance(value, str) or value not in field['options']:
                fail('选择值不属于本通固定选项', details=dict(field_id=field['id']))

    def _apply_values(self, call, values):
        if not isinstance(values, dict) or len(values) > 200:
            fail('values必须为字段值对象')
        fields = self._call_fields(call)
        for fid, value in values.items():
            field = self._editable_field(call, fid)
            if field['kind'] == 'interface':
                self._selection_items(field, value)
                if not empty(value) and dump(value) != dump(call['values'].get(fid)):
                    fail('接口值只能经服务端查询并明确确认，不能手填/伪造', 'SELECTION_REQUIRED', details=dict(field_id=fid))
            else:
                self._validate_ordinary(field, value)
        changed = {fid for fid in set(call['values']) | set(values) if dump(call['values'].get(fid)) != dump(values.get(fid))}
        self._invalidate(call, changed)
        call['values'] = deepcopy(values)
        call['draft']['values'] = deepcopy(values)

    def _draft_properties(self, call, body):
        result = body.get('handling_result', call['draft']['handling_result'])
        if result not in ('continue', 'completed'):
            fail('处理结果只能为待继续跟进或已完成')
        note = text(body.get('note', call['draft']['note']), '沟通备注', 1000, False)
        call['draft'].update(handling_result=result, note=note)
        if 'agent_call_status' in body:
            status = body['agent_call_status']
            if status is None:
                call['draft']['agent_call_status'] = None
            elif isinstance(status, dict) and not isinstance(status.get('code'), bool) and (str(status.get('code')), status.get('description')) in {(str(c), d) for c, d in AGENT_CALL_STATUSES}:
                call['draft']['agent_call_status'] = dict(code=int(status['code']), description=status['description'])
            else:
                fail('本次通话状态须明确选择合法编码及对应描述', 'INVALID_CALL_STATUS')

    def _selection_items(self, field, value):
        if field['selection_mode'] == 'single' and isinstance(value, list):
            fail('接口单选不接受数组（包括空数组）', 'INVALID_SELECTION')
        if value is None or value == '' or field['selection_mode'] == 'multiple' and value == []:
            return []
        if field['selection_mode'] == 'multiple':
            if not isinstance(value, list):
                fail('接口多选必须为数组', 'INVALID_SELECTION')
            items = value
        else:
            if not isinstance(value, dict):
                fail('接口单选必须为对象', 'INVALID_SELECTION')
            items = [value]
        if len(items) > 200:
            fail('选择项过多')
        for item in items:
            if not isinstance(item, dict) or not isinstance(item.get('code'), str) or not item['code'] or not isinstance(item.get('name'), str) or not item['name']:
                fail('每个接口项须包含有效code/name', 'INVALID_SELECTION')
        return items

    def _params(self, db, call, field, values, visiting):
        source, _ = self._available(db, field['dictionary_id'], call['tenant_id'])
        params = dict(media_id=10, car_state=1) if source['capability'] == 'mapping_series' else {}
        fields = self._call_fields(call)
        for binding in field['bindings']:
            upstream = fields.get(binding['source_field_id'])
            if not upstream:
                fail('本通参数映射上游快照缺失', 'SNAPSHOT_UNAVAILABLE', 409)
            value = values.get(upstream['id'])
            if empty(value):
                prop_value = None
            elif upstream['kind'] == 'interface':
                self._valid_selection(db, call, upstream['id'], values, visiting)
                items = self._selection_items(upstream, value)
                extracted = [item.get(binding['source_property']) for item in items]
                if binding['required'] and any(empty(v) for v in extracted):
                    fail('必需映射属性缺失', 'MISSING_PARAMETER', details=dict(field_id=field['id'], param=binding['target_param']))
                extracted = [v for v in extracted if not empty(v)]
                prop_value = extracted if upstream['selection_mode'] == 'multiple' else (extracted[0] if extracted else None)
            else:
                self._validate_ordinary(upstream, value)
                prop_value = value
            if empty(prop_value):
                if binding['required']:
                    fail('必需映射参数尚未填写', 'MISSING_PARAMETER', details=dict(field_id=field['id'], source_field_id=upstream['id'], param=binding['target_param']))
                continue
            params[binding['target_param']] = deepcopy(prop_value)
        return params

    def _condition(self, db, call, field, values, visiting=None):
        visiting = set() if visiting is None else visiting
        params = self._params(db, call, field, values, visiting)
        fields = self._call_fields(call)
        ancestors, epochs = set(), {}
        def collect(fid):
            if fid in ancestors:
                return
            ancestors.add(fid)
            f = fields[fid]
            if f['kind'] == 'interface':
                _, epoch = self._available(db, f['dictionary_id'], call['tenant_id'])
                epochs[f['dictionary_id']] = epoch
            for b in f['bindings']:
                upstream_id = b['source_field_id']
                # _params already rejects missing required values. An empty
                # optional source contributes neither a request parameter nor
                # source eligibility: do not let its disabled dictionary block
                # an otherwise independent downstream query/confirmation/save.
                # Any NONEMPTY selection is still traversed, even when the
                # mapped optional property itself is absent, so an invalid
                # selected upstream can never be downgraded to blank scope.
                if not empty(values.get(upstream_id)):
                    collect(upstream_id)
        collect(field['id'])
        # Include the whole mapping and every participating ancestor's complete
        # value/generation. Explicit upstream edits still invalidate transitive
        # consumers through _invalidate, including previously empty sources.
        condition = dict(call_id=call['id'], tenant_id=call['tenant_id'], user_id=call['user_id'], field=field, params=params, epochs=epochs, generations={fid: call['_meta']['generations'].get(fid, 0) for fid in ancestors}, upstream_values={fid: values.get(fid) for fid in ancestors if fid != field['id']})
        return digest(condition), params, epochs

    def _valid_selection(self, db, call, fid, values, visiting):
        if fid in visiting:
            fail('本通快照依赖异常', 'DEPENDENCY_CYCLE')
        field = self._call_fields(call)[fid]
        value = values.get(fid)
        self._selection_items(field, value)
        if empty(value):
            return
        visiting = set(visiting) | {fid}
        signature, _, _ = self._condition(db, call, field, values, visiting)
        confirmation = call['_meta']['confirmations'].get(fid)
        if not confirmation or confirmation['signature'] != signature or dump(confirmation['value']) != dump(value):
            fail('接口值在当前条件/来源版本下未确认，请重查并人工确认', 'SELECTION_REQUIRED', details=dict(field_id=fid))

    def _query_values(self, call, body):
        proposed = body.get('values', call['values'])
        if not isinstance(proposed, dict):
            fail('查询values必须为对象')
        # Query is not a clearing operation. Never treat an omitted selected
        # upstream as blank and thereby broaden an optional dependency's range.
        values = deepcopy(call['values'])
        for fid, value in proposed.items():
            field = self._editable_field(call, fid)
            if field['kind'] != 'interface':
                self._validate_ordinary(field, value)
            else:
                self._selection_items(field, value)
                if dump(value) != dump(call['values'].get(fid)):
                    fail('查询不能伪造或隐式清除上游接口选择；请先明确保存草稿/清除', 'SELECTION_REQUIRED')
            values[fid] = deepcopy(value)
        return values

    def _synthetic_items(self, capability, params):
        if capability == 'mapping_series':
            return [dict(code='1001', name='合成云行 S', relation_id=1001, media_car_series_id='501', car_state=1, media_id=10, active=False, zero=0), dict(code='1002', name='合成星海 X', relation_id=1002, media_car_series_id='502', car_state=1, media_id=10, active=True, zero=0), dict(code='1003', name='合成远山 E', relation_id=1003, media_car_series_id='503', car_state=1, media_id=10, active=False, zero=0), dict(code='1004', name='合成城市 M', relation_id=1004, media_car_series_id='504', car_state=1, media_id=10, active=True, zero=0)]
        # Stable synthetic candidates derived from complete supplied conditions.
        # This is a controllable local substitute, not a claim about provider ranges.
        condition_key = digest(params)[:8]
        return [dict(code=f'G-{condition_key}-{i}', name=f'合成通用候选{i}', relation_id=i, media_car_series_id=600 + i, car_state=1, value=i - 1, active=i % 2 == 0, condition_key=condition_key) for i in range(1, 5)]

    def _query(self, db, session, call, body):
        field = self._editable_field(call, body.get('field_id'), True)
        values = self._query_values(call, body)
        signature, params, epochs = self._condition(db, call, field, values)
        source, _ = self._available(db, field['dictionary_id'], session['tenant_id'])
        scenario = body.get('scenario', 'success')
        if scenario not in ('success', 'empty', 'error', 'timeout', 'conflict'):
            fail('未知模拟场景')
        name = text(body.get('name', ''), '名称筛选', 100, False).casefold()
        code = text(body.get('code', ''), '编码筛选', 100, False).casefold()
        qid = ident('query')
        call['_meta']['latest_queries'][field['id']] = qid
        if scenario in ('error', 'timeout', 'conflict'):
            self._write_call(db, call)
            errors = dict(error=(502, 'UPSTREAM_ERROR', '模拟取数失败，输入与已确认有效值保留，可重试'), timeout=(504, 'UPSTREAM_TIMEOUT', '模拟取数超时，未发起真实外部请求'), conflict=(502, 'SOURCE_DATA_CONFLICT', '完整候选中同一官方编码存在不同名称/媒体ID，拒绝选择'))
            status, error_code, message = errors[scenario]
            return status, APIError(status, error_code, message).as_json()
        all_items = [] if scenario == 'empty' else self._synthetic_items(source['capability'], params)
        # Detect conflicting official identities before applying display filters.
        unique = {}
        for item in all_items:
            previous = unique.get(item['code'])
            if previous is not None and dump(previous) != dump(item):
                fail('候选官方编码冲突', 'SOURCE_DATA_CONFLICT', 502)
            unique[item['code']] = item
        all_items = list(unique.values())
        # A complete successful response can invalidate mismatched selections, but
        # cannot restore pending selections or confirm them without a user action.
        current = call['values'].get(field['id'])
        if not empty(current):
            existing = self._selection_items(field, current)
            matches = {item['code']: item for item in all_items}
            if any(item['code'] not in matches or dump(matches[item['code']]) != dump(item) for item in existing):
                self._invalidate(call, {field['id']})
                signature, params, epochs = self._condition(db, call, field, values)
                call['_meta']['latest_queries'][field['id']] = qid
        filtered = [item for item in all_items if name in item['name'].casefold() and code in item['code'].casefold()]
        query = dict(id=qid, call_id=call['id'], field_id=field['id'], signature=signature, params=params, epochs=epochs, items=filtered, all_items=all_items, generation=call['_meta']['generations'][field['id']], created_at=now())
        db.execute('INSERT INTO interface_queries VALUES(?,?,?,?)', (qid, call['id'], field['id'], dump(query)))
        self._write_call(db, call)
        return 200, dict(query_id=qid, items=filtered, params=params, selection_mode=field['selection_mode'], generation=query['generation'], simulated=True)

    def _selection(self, db, session, call, body):
        field = self._editable_field(call, body.get('field_id'), True)
        codes = body.get('codes')
        if not isinstance(codes, list) or len(codes) > 200 or any(not isinstance(c, str) or not c for c in codes) or len(set(codes)) != len(codes):
            fail('确认编码须为不重复的字符串数组')
        if field['selection_mode'] == 'single' and len(codes) > 1:
            fail('本通该接口字段为单选')
        fid = field['id']
        if not codes:
            self._invalidate(call, {fid})
            call['values'][fid] = [] if field['selection_mode'] == 'multiple' else None
            call['draft']['values'] = deepcopy(call['values'])
            return
        qid = body.get('query_id')
        row = db.execute('SELECT data FROM interface_queries WHERE id=? AND call_id=? AND field_id=?', (qid, call['id'], fid)).fetchone()
        if not row or call['_meta']['latest_queries'].get(fid) != qid:
            fail('查询已过期，请使用当前条件重新查询', 'STALE_QUERY', 409)
        query = load(row['data'])
        signature, _, _ = self._condition(db, call, field, call['values'])
        if signature != query['signature']:
            fail('上游条件或来源授权版本已变更，旧查询不可确认', 'STALE_QUERY', 409)
        # Search is only a display filter over a complete authoritative result.
        # Keep valid multi-selections across searches; a hidden row is not invalid.
        options = {item['code']: item for item in query['all_items']}
        if any(code not in options for code in codes):
            fail('所选编码不在本次有效查询结果内', 'INVALID_SELECTION')
        selected = [deepcopy(options[code]) for code in codes]
        value = selected if field['selection_mode'] == 'multiple' else selected[0]
        changed = dump(call['values'].get(fid)) != dump(value)
        if changed:
            # Invalidate own old requests and every transitive consumer.
            self._invalidate(call, {fid})
        call['values'][fid] = value
        call['draft']['values'] = deepcopy(call['values'])
        signature, params, epochs = self._condition(db, call, field, call['values'])
        call['_meta']['confirmations'][fid] = dict(signature=signature, value=deepcopy(value), epochs=epochs, params=params, query_id=qid)
        call['_meta']['latest_queries'][fid] = qid

    def _save_call(self, db, session, call, body):
        if call['phase'] != 'wrapup':
            fail('仅明确挂断后的话后阶段允许保存', 'INVALID_PHASE', 409)
        self._apply_values(call, body.get('values', call['values']))
        self._draft_properties(call, body)
        unanswered = bool(call.get('ended_at')) and call.get('direction') == 'outbound' and call.get('call_type') in ('manual', 'predictive') and call.get('answered') is False
        if unanswered and not call['draft'].get('agent_call_status'):
            fail('未接通必须独立填写本次通话状态', 'CALL_STATUS_REQUIRED')
        for field in call['snapshot']['fields']:
            if not field['in_category'] or not field['visible'] or not field['enabled']:
                continue
            value = call['values'].get(field['id'])
            missing = empty(value) or isinstance(value, str) and not value.strip()
            if missing:
                if field['required'] and not unanswered:
                    fail('本通可见必填字段未填写', 'REQUIRED_FIELD', details=dict(field_id=field['id'], label=field['label']))
                continue
            if field['kind'] == 'interface':
                self._valid_selection(db, call, field['id'], call['values'], set())
            else:
                self._validate_ordinary(field, value)
        saved_at = now()
        record = dict(phone=call['phone'], created_at=saved_at, agent_call_status=deepcopy(call['draft'].get('agent_call_status')), id=ident('record'), call_id=call['id'], customer_id=call['customer_id'], customer_name=call['customer_name'], user_id=session['user_id'], tenant_id=session['tenant_id'], category_name=call['category_name'], handling_result=call['draft']['handling_result'], note=call['draft']['note'], connected=call['connected'], answered=call['answered'], direction=call['direction'], call_type=call['call_type'], ended_at=call['ended_at'], saved_at=saved_at, snapshot=deepcopy(call['snapshot']), values=deepcopy(call['values']), imported=deepcopy(call['imported']), revision=1, simulated=True)
        db.execute('INSERT INTO records VALUES(?,?,?,?,?,?,?)', (record['id'], call['id'], session['tenant_id'], session['user_id'], call['customer_id'], saved_at, dump(record)))
        customer_row = self._customer(db, session, call['customer_id'])
        customer = load(customer_row['data'])
        customer['status'] = 'completed' if record['handling_result'] == 'completed' else 'pending'
        db.execute('UPDATE customers SET data=? WHERE id=?', (dump(customer), customer['id']))
        if record['handling_result'] == 'completed':
            event = dict(call_id=call['id'], customer_id=call['customer_id'], type='dcc_completion_simulated', created_at=saved_at, simulated=True, external_sent=False)
            db.execute('INSERT INTO simulated_events VALUES(?,?,?,?)', (ident('event'), call['id'], 'dcc_completion_simulated', dump(event)))
        call.update(phase='saved', saved_at=saved_at, record_id=record['id'], draft=None, revision=call['revision'] + 1)
        self._write_call(db, call)
        return dict(call=self._public_call(db, call), record=record)
