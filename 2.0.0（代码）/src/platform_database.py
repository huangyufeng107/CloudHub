"""Isolated schema-2 platform database with one-time, explicitly synthetic resources."""
from __future__ import annotations

from pathlib import Path
import secrets
import sqlite3

try:
    from .database import Database, ROOT, dump, now, password_hash
except ImportError:
    from database import Database, ROOT, dump, now, password_hash


class PlatformDatabase(Database):
    def __init__(self, path=None):
        target = Path(path or ROOT / 'runtime' / 'cloud-2.2.0.sqlite3').expanduser().resolve()
        self._creating_platform = True
        # Inspect READ ONLY before the base class can change WAL/journal settings.
        if target.exists() and target.stat().st_size:
            conn = sqlite3.connect(target.as_uri() + '?mode=ro', uri=True)
            try:
                version = conn.execute('PRAGMA user_version').fetchone()[0]
                tables = conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
                if version != 2 and (version != 0 or tables):
                    raise RuntimeError('2.2.0拒绝旧schema1或未知数据库；请使用独立新库，不会自动迁移旧运行库')
                self._creating_platform = version == 0
            finally:
                conn.close()
        super().__init__(target, expected_schema=2)
        with self.transaction() as db:
            if db.execute('PRAGMA user_version').fetchone()[0] != 2:
                raise RuntimeError('平台数据库必须为schema2')
            if not db.execute('SELECT 1 FROM platform_accounts LIMIT 1').fetchone():
                raise RuntimeError('既有平台数据库账号元数据缺失；不会自动补种或覆盖用户数据')
            db.execute("CREATE TABLE IF NOT EXISTS platform_nurture(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), kind TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)))")
            db.execute("CREATE INDEX IF NOT EXISTS platform_nurture_scope ON platform_nurture(tenant_id,kind)")
        self._creating_platform = False

    def seed(self, db, passphrase):
        if not self._creating_platform:
            raise RuntimeError('既有平台数据库没有账号；拒绝重新补种')
        super().seed(db, passphrase)
        migration = (ROOT / 'db' / 'migrations' / '002_platform.sql').read_text(encoding='utf-8')
        # execute() retains the surrounding BEGIN IMMEDIATE unlike executescript().
        statement = ''
        for line in migration.splitlines(keepends=True):
            statement += line
            if sqlite3.complete_statement(statement):
                db.execute(statement)
                statement = ''
        db.execute('INSERT INTO schema_migrations VALUES(2,?)', (now(),))
        salt = secrets.token_hex(16)
        db.execute('INSERT INTO users VALUES(?,?,?,?,?,?,?)',
                   ('operator', 'operator', '演示运营（合成）', 'AGENT', salt,
                    password_hash(passphrase, salt), dump(['t1'])))
        stamp = now()

        def resource(kind, id, tenant, name, **fields):
            obj = dict(id=id, tenant_id=tenant, name=name, enabled=True, revision=1,
                       created_at=stamp, updated_at=stamp, **fields)
            if kind not in ('accounts','tenants'):
                obj.setdefault('simulation',True)
            db.execute('INSERT INTO platform_resources VALUES(?,?,?,?)', (kind, id, tenant, dump(obj)))
            return obj

        for tid, name in [('t1', '云演示一店（合成）'), ('t2', '云演示二店（合成）')]:
            resource('tenants', tid, tid, name, code=tid.upper(), type='dealer', description='合成演示租户',
                     alicti_account_id=f'alicti_{tid}', enterprise_id='9000001' if tid=='t1' else '9000002')
        for row in db.execute('SELECT * FROM users').fetchall():
            uid = row['id']
            tids = ['t1', 't2'] if uid == 'super' else (['t2'] if uid == 'other' else ['t1'])
            role = 'OPERATOR' if uid == 'operator' else row['role']
            memberships = []
            if role != 'SUPER':
                for tid in tids:
                    memberships.append(dict(tenant_id=tid, role=role, enabled=True, revision=1))
                    db.execute('INSERT INTO platform_memberships VALUES(?,?,?,?,1)', (uid, tid, role, 1))
            account = resource('accounts', uid, None, row['name'], username=row['username'], role=role,
                               tenant_ids=tids, memberships=memberships, avatar='',
                               mobile={'super':'15000000001','admin':'15000000002','agent':'15000000003','other':'15000000004','operator':'15000000005'}[uid])
            db.execute('INSERT INTO platform_accounts VALUES(?,?,?)', (uid, 1, dump(account)))
        for tid, uid in [('t1', 'agent'), ('t2', 'other')]:
            suffix = tid
            ext = resource('extensions', f'extension_{suffix}', tid, '演示分机（合成）',
                           extension_number='1001', area_code='021', call_permission='both', recording_enabled=False,
                           call_scope='all',direct_outbound=True,inbound_recording=False,outbound_recording=False,
                           codec='alaw,ulaw',jitter_buffer=False,denoise=False)
            skill = resource('skills', f'skill_{suffix}', tid, '销售咨询（合成）', code='SALES')
            agent = resource('agents', f'agent_{suffix}', tid, '演示坐席（合成）', user_id=uid,
                             extension_id=ext['id'], skill_ids=[skill['id']], skill_levels={skill['id']: 5},cno='001',area_code='021',
                             accept_new_tasks=True,asr_enabled=False,quality_check_enabled=True)
            resource('outbound-groups', f'group_{suffix}', tid, '演示外呼组（合成）', agent_ids=[agent['id']],gno='WH1001' if tid=='t1' else 'WH1002',comment='本地合成接听团队')
            queue = resource('queues', f'queue_{suffix}', tid, '演示接听队列（合成）', skill_ids=[skill['id']],
                             agent_ids=[agent['id']], strategy='round_robin', priority=1,
                             max_wait_seconds=60, timeout_action='hangup')
            provider = resource('alicti-accounts', f'alicti_{suffix}', None, 'AliCti本地模拟账号-'+suffix,
                                code=f'MOCK_{suffix.upper()}', tenant_ids=[tid],enterprise_id='9000001' if tid=='t1' else '9000002',
                                brand_customer_name='合成演示品牌'+suffix,credential_configured=False,caller_navigations=[dict(name='合成本地外显导航',customer_clids_group='DEMO-NAV-'+suffix)],remark='本地模拟，非真实供应商账号',simulation=True,verification='unverified')
            number = resource('numbers', f'number_{suffix}', tid, '合成演示号码',
                              phone='0215550000' + ('1' if tid == 't1' else '2'), purpose='both',
                              provider_enabled=True, alicti_account_id=provider['id'],local_outbound_enabled=True)
            resource('number-pools', f'pool_{suffix}', tid, '默认演示号码池', number_ids=[number['id']],
                     is_default=True, mode='number_group', trunk_group='',comment='合成本地号码池')
            condition = resource('time-conditions', f'time_{suffix}', tid, '每日全天（合成）', mode='weekly',
                                 weekdays=[1, 2, 3, 4, 5, 6, 7], date_start='', date_end='',
                                 time_start='00:00', time_end='23:59', priority=1,time_type='continuous')
            resource('ivr-flows', f'ivr_{suffix}', tid, '演示语音提醒（合成）', script='您好，这是本地模拟语音提醒。',
                     steps=[dict(id='welcome', type='play', text='您好，这是合成语音演示。', next='end'),
                            dict(id='end', type='hangup')])
            resource('inbound-rules', f'inbound_{suffix}', tid, '演示呼入接听规则', number_id=number['id'],
                     priority=1, time_condition_id=condition['id'], prefix='', destination_type='queue',
                     queue_id=queue['id'], ivr_flow_id=None, extension_id=None, destination_phone='')
            resource('applications', f'app_{suffix}', tid, '本地演示应用', allowed_tenant_ids=[tid],
                     callback_url='', app_id='demo_' + secrets.token_hex(12), simulation=True)
            state = dict(id=agent['id'], agent_id=agent['id'], tenant_id=tid, presence='offline', status='offline',
                         online=False, muted=False, revision=1, updated_at=stamp, simulation=True)
            db.execute('INSERT INTO platform_agent_state VALUES(?,?,?)', (agent['id'], tid, dump(state)))
            config = dict(id=f'config_seed_{suffix}', tenant_id=tid, kind='alicti-accounts', object_id=provider['id'],
                          name='本地模拟依赖已初始化', action='seed', status='success', simulation=True,
                          message='合成资源仅用于本地模拟；未请求任何供应商', revision=1, retry_count=0,
                          created_at=stamp, updated_at=stamp, history=[])
            db.execute('INSERT INTO platform_config_records VALUES(?,?,?)', (config['id'], tid, dump(config)))
