"""Shared platform JSON storage/validation. All helpers use the caller's transaction."""
from __future__ import annotations

from copy import deepcopy
import re

try:
    from .database import TZ, dump, load, now, password_hash
    from .service import APIError, fail, ident, text, boolean, digest
except ImportError:
    from database import TZ, dump, load, now, password_hash
    from service import APIError, fail, ident, text, boolean, digest

JSON_TABLES = frozenset(('platform_tasks', 'platform_batches', 'platform_imports',
    'platform_call_facts', 'platform_agent_state', 'platform_config_records', 'platform_operations', 'platform_nurture'))
SENSITIVE = re.compile(r'password|passphrase|credential|secret|token|authorization|salt|hash|cookie', re.I)


def redact(value):
    """Drop credential-bearing fields recursively; never persist request bodies directly."""
    if isinstance(value, dict):
        return {k: redact(v) for k, v in value.items() if k in ('credential_configured', 'demo_credential_rotated_at') or not SENSITIVE.search(str(k))}
    if isinstance(value, list):
        return [redact(v) for v in value]
    return deepcopy(value)


def require_revision(obj, body):
    revision = body.get('revision')
    if type(revision) is not int or revision < 1:
        fail('必须提交revision正整数', 'REVISION_REQUIRED')
    if revision != obj.get('revision'):
        fail('对象已更新，请刷新后核对草稿', 'REVISION_CONFLICT', 409,
             dict(current_revision=obj.get('revision')))


def require_operator(session):
    if session.get('role') not in ('SUPER', 'ADMIN', 'OPERATOR'):
        fail('当前身份没有运营权限', 'FORBIDDEN', 403)
    return session


def integer(value, label, minimum=0, maximum=1000000):
    if type(value) is not int or not minimum <= value <= maximum:
        fail(f'{label}必须为{minimum}至{maximum}的整数')
    return value


def _table(table):
    if table not in JSON_TABLES:
        raise ValueError('Unsupported platform JSON table')
    return table


def json_rows(db, table, tenant_id=None):
    table = _table(table)
    query = f'SELECT data FROM {table}'
    args = ()
    if tenant_id is not None:
        query += ' WHERE tenant_id=?'
        args = (tenant_id,)
    return [load(row['data']) for row in db.execute(query + ' ORDER BY rowid', args)]


def json_get(db, table, id, tenant_id=None):
    table = _table(table)
    key = 'agent_id' if table == 'platform_agent_state' else 'id'
    query, args = f'SELECT data FROM {table} WHERE {key}=?', [id]
    if tenant_id is not None:
        query += ' AND tenant_id=?'
        args.append(tenant_id)
    row = db.execute(query, args).fetchone()
    return load(row['data']) if row else None


def json_put(db, table, obj, tenant_id=None):
    table = _table(table)
    tenant_id = tenant_id or obj.get('tenant_id')
    if not tenant_id:
        raise ValueError('Tenant required')
    key = 'agent_id' if table == 'platform_agent_state' else 'id'
    object_id = obj.get(key) or obj.get('id')
    if not object_id:
        raise ValueError('Object id required')
    cols = [key, 'tenant_id']
    values = [object_id, tenant_id]
    if table == 'platform_tasks':
        cols += ['type', 'status']
        values += [obj['type'], obj['status']]
    if table == 'platform_imports':
        cols.append('user_id')
        values.append(obj['user_id'])
    if table == 'platform_nurture':
        cols.append('kind')
        values.append(obj['kind'])
    cols.append('data')
    values.append(dump(obj))
    # Never allow an UPSERT to move an existing id across tenant boundaries.
    previous = db.execute(f'SELECT tenant_id FROM {table} WHERE {key}=?', (object_id,)).fetchone()
    if previous and previous['tenant_id'] != tenant_id:
        fail('对象不存在或不属于当前租户', 'NOT_FOUND', 404)
    assignments = ','.join(f'{c}=excluded.{c}' for c in cols if c != key)
    db.execute(f'INSERT INTO {table}({",".join(cols)}) VALUES({",".join("?" for _ in cols)}) '
               f'ON CONFLICT({key}) DO UPDATE SET {assignments}', values)


def paginate(items, params):
    def number(key, default, maximum):
        value = params.get(key, default)
        if isinstance(value, bool) or not re.fullmatch(r'[1-9]\d*', str(value)):
            fail(key + '必须为正整数')
        result = int(value)
        if result > maximum:
            fail(key + '超出范围')
        return result
    page = number('page', 1, 1000000)
    size = number('page_size', 10, 200)
    start = (page - 1) * size
    return dict(items=items[start:start + size], total=len(items), page=page, page_size=size)
