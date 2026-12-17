"""SQLite connections, ordered migration, and explicitly synthetic local demo data."""
from __future__ import annotations

from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import secrets
import sqlite3

ROOT = Path(__file__).resolve().parent.parent
TZ = timezone(timedelta(hours=8))


def now():
    return datetime.now(TZ).isoformat(timespec='microseconds')


def dump(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)


def load(value):
    return json.loads(value)


def password_hash(password, salt):
    return hashlib.pbkdf2_hmac('sha256', password.encode(), bytes.fromhex(salt), 120000).hex()


class Database:
    def __init__(self, path=None, expected_schema=1):
        self.initial_passphrase = None
        self.path = str(Path(path or ROOT / 'runtime' / 'cloud.sqlite3').expanduser().resolve())
        Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        connection = self.connect()
        try:
            connection.execute('PRAGMA journal_mode=WAL')
            version = connection.execute('PRAGMA user_version').fetchone()[0]
            if version not in (0, expected_schema):
                raise RuntimeError('数据库版本不受当前程序支持')
            if version == 0:
                migration = (ROOT / 'db' / 'migrations' / '001_initial.sql').read_text(encoding='utf-8')
                connection.executescript('BEGIN IMMEDIATE;\n' + migration + '\nCOMMIT;')
            connection.execute('BEGIN IMMEDIATE')
            try:
                connection.execute('INSERT OR IGNORE INTO schema_migrations VALUES(1,?)', (now(),))
                if not connection.execute('SELECT 1 FROM users LIMIT 1').fetchone():
                    configured = os.environ.get('CLOUD_DEMO_PASSWORD')
                    if configured is not None and not 8 <= len(configured) <= 256:
                        raise RuntimeError('CLOUD_DEMO_PASSWORD长度须为8至256；未提供时将生成随机初始口令')
                    passphrase = configured if configured is not None else secrets.token_urlsafe(24)
                    self.seed(connection, passphrase)
                    if configured is None:
                        self.initial_passphrase = passphrase
                connection.commit()
            except Exception:
                connection.rollback()
                raise
        finally:
            connection.close()

    def connect(self):
        connection = sqlite3.connect(self.path, timeout=15, isolation_level=None)
        connection.row_factory = sqlite3.Row
        connection.execute('PRAGMA foreign_keys=ON')
        connection.execute('PRAGMA busy_timeout=15000')
        return connection

    @contextmanager
    def transaction(self):
        connection = self.connect()
        try:
            connection.execute('BEGIN IMMEDIATE')
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def seed(self, db, passphrase):
        db.executemany('INSERT INTO tenants VALUES(?,?)', [('t1', '云演示一店（合成）'), ('t2', '云演示二店（合成）')])
        for uid, name, role, tenants in [('super', '超级管理员', 'SUPER', ['t1', 't2']), ('admin', '租户管理员', 'ADMIN', ['t1']), ('agent', '演示坐席', 'AGENT', ['t1']), ('other', '二店坐席', 'AGENT', ['t2'])]:
            salt = secrets.token_hex(16)
            db.execute('INSERT INTO users VALUES(?,?,?,?,?,?,?)', (uid, uid, name, role, salt, password_hash(passphrase, salt), dump(tenants)))
        for did, name, capability, scope, owner, tenants in [('dict_mapping', 'Mapping车系（模拟）', 'mapping_series', 'shared', None, ['t1', 't2']), ('dict_generic', '通用候选（模拟）', 'generic_options', 'shared', None, ['t1', 't2']), ('dict_private_t1', '一店专用候选（模拟）', 'generic_options', 'private', 't1', ['t1'])]:
            value = dict(id=did, name=name, capability=capability, enabled=True, scope=scope, owner_tenant_id=owner, tenant_ids=tenants, revision=1)
            db.execute('INSERT INTO dictionaries(id,name_key,data) VALUES(?,?,?)', (did, name.casefold(), dump(value)))
        def field(fid, label, kind, **kw):
            return dict(id=fid, label=label, kind=kind, selection_mode=kw.get('selection_mode', 'single'), dictionary_id=kw.get('dictionary_id'), options=kw.get('options', []), enabled=True, semantic=kw.get('semantic'), bindings=kw.get('bindings', []), revision=1)
        fields = [field('f_series', '本次意向车系', 'interface', dictionary_id='dict_mapping', semantic='intention_series'), field('f_store', '计划到店门店（原文本）', 'text', semantic='planned_store'), field('f_budget', '预算（万元）', 'number'), field('f_note', '业务补充', 'textarea'), field('f_interest', '购车关注', 'select', options=['价格', '空间', '续航']), field('f2_series', '本次意向车系', 'interface', dictionary_id='dict_mapping', semantic='intention_series'), field('f2_store', '计划到店门店（原文本）', 'text', semantic='planned_store')]
        for f in fields:
            db.execute('INSERT INTO fields VALUES(?,?,?)', (f['id'], 't2' if f['id'].startswith('f2_') else 't1', dump(f)))
        for cid, tenant, name, code, ids in [('cat_sales', 't1', '购车咨询', 'SALES', ['f_series', 'f_store', 'f_budget', 'f_interest', 'f_note']), ('cat_simple', 't1', '一般咨询', 'GENERAL', ['f_note']), ('cat_t2', 't2', '二店购车咨询', 'SALES2', ['f2_series', 'f2_store'])]:
            refs = [dict(field_id=fid, visible=True, required=fid.endswith('series') or fid.endswith('store'), order=i + 1) for i, fid in enumerate(ids)]
            obj = dict(id=cid, name=name, code=code, refs=refs, deleted=False, revision=1)
            db.execute('INSERT INTO categories VALUES(?,?,?,NULL)', (cid, tenant, dump(obj)))
        for i in range(1, 25):
            obj = dict(id=f'c{i}', name=f'合成客户{i:02d}', phone=f'1380000{i:04d}', category_id='cat_simple' if i == 2 else 'cat_sales', status='pending', imported=dict(series_code='1001' if i % 3 else '999999', series_name='合成云行 S' if i % 3 else '导入未匹配车系', planned_store='导入原门店（只读）'), created_at=now())
            db.execute('INSERT INTO customers VALUES(?,?,?,?)', (obj['id'], 't1', 'agent', dump(obj)))
        obj = dict(id='c_t2', name='二店合成客户', phone='13900000001', category_id='cat_t2', status='pending', imported=dict(series_code='1002', series_name='合成星海 X', planned_store='二店原门店（只读）'), created_at=now())
        db.execute('INSERT INTO customers VALUES(?,?,?,?)', ('c_t2', 't2', 'other', dump(obj)))
        for owner in ('super', 'admin'):
            for i in (1, 2):
                obj = dict(id=f'c_{owner}{i}', name=f'{owner}名下合成客户{i}', phone=f'13700000{1 if owner == "super" else 2}0{i}', category_id='cat_simple' if i == 2 else 'cat_sales', status='pending', imported=dict(series_code='1001', series_name='合成云行 S', planned_store='导入原门店（只读）'), created_at=now())
                db.execute('INSERT INTO customers VALUES(?,?,?,?)', (obj['id'], 't1', owner, dump(obj)))
