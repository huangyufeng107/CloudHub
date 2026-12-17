"""2.2 resource maintenance HTTP/SQLite regression, never touches runtime databases.

The resource matrix includes all fourteen kinds, prototype-only editable fields,
role/member boundaries, transitive live dependencies, and one-time credentials.
"""
import hashlib
import http.cookiejar
import json
import os
from pathlib import Path
import secrets
import sys
import tempfile
import threading
import unittest
from unittest import mock
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))
from database import Database, dump, load, password_hash
from platform_common import json_put
from platform_database import PlatformDatabase
from platform_server import make_server


class ResourceClient:
    def __init__(self, base):
        self.base = base
        self.requests = 0
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self, method, path, body=None):
        self.requests += 1
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode()
        req = urllib.request.Request(self.base + path, data, {'Content-Type': 'application/json'}, method=method)
        try:
            response = self.opener.open(req, timeout=15)
        except urllib.error.HTTPError as error:
            response = error
        return response.status, json.loads(response.read())

    def ok(self, method, path, body=None):
        status, value = self.request(method, path, body)
        if status >= 400:
            # Never include submitted bodies or credentials in failure diagnostics.
            raise AssertionError((method, path, status, value))
        return value

    def login(self, user='super', tenant='t1', password=None):
        self.ok('POST', '/api/login', {'username': user, 'password': password or os.environ['CLOUD_DEMO_PASSWORD']})
        self.ok('POST', '/api/context', {'platform': 'cloud', 'tenant_id': tenant})
        return self


class PlatformResourceRegression(unittest.TestCase):
    def setUp(self):
        self.env = mock.patch.dict(os.environ, {'CLOUD_DEMO_PASSWORD': secrets.token_urlsafe(24)})
        self.env.start()
        self.temp = tempfile.TemporaryDirectory(prefix='platform-resource-http-')
        self.path = Path(self.temp.name) / 'schema2.sqlite3'
        self.server = make_server('127.0.0.1', 0, self.path)
        self.server.RequestHandlerClass.log_message = lambda *a: None
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = 'http://127.0.0.1:' + str(self.server.server_port)
        self.super = ResourceClient(self.base).login()
        self.admin = ResourceClient(self.base).login('admin')
        self.operator = ResourceClient(self.base).login('operator')
        self.agent = ResourceClient(self.base).login('agent')
        self.database = self.server.service.database

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(5)
        self.temp.cleanup()
        self.env.stop()

    def request(self, method, kind, body=None, id=None, client=None, suffix=''):
        return (client or self.super).ok(method, '/api/platform/resources/' + kind + ('/' + id if id else '') + suffix, body)

    def rejected(self, code, method, kind, body=None, id=None, client=None, suffix=''):
        status, value = (client or self.super).request(method, '/api/platform/resources/' + kind + ('/' + id if id else '') + suffix, body)
        self.assertIn(status, (400, 401, 403, 404, 409, 422), (status, value))
        self.assertEqual(value['error']['code'], code, value)
        return value

    def create(self, kind, **fields):
        return self.request('POST', kind, dict(name='矩阵-' + kind, **fields))

    def test_01_all_fourteen_kinds_http_matrix(self):
        password = secrets.token_urlsafe(20)
        objs = {}
        objs['accounts'] = self.create('accounts', username='matrix-user', role='OPERATOR', tenant_ids=['t1'], mobile='15100000001', password=password)
        objs['skills'] = self.create('skills', code='MATRIX')
        objs['extensions'] = self.create('extensions', extension_number='02002', area_code='021', call_scope='domestic', codec='myopus,alaw,ulaw', denoise=True)
        objs['agents'] = self.create('agents', user_id=objs['accounts']['id'], extension_id=objs['extensions']['id'], cno='00002', area_code='021', skill_ids=[objs['skills']['id']], skill_levels={objs['skills']['id']: 8})
        objs['outbound-groups'] = self.create('outbound-groups', agent_ids=[objs['agents']['id']], gno='WH2002', comment='继承原型描述')
        objs['queues'] = self.create('queues', agent_ids=[objs['agents']['id']], skill_ids=[objs['skills']['id']])
        objs['alicti-accounts'] = self.create('alicti-accounts', code='MATRIX', enterprise_id='9100001', brand_customer_name='矩阵合成品牌', credential_configured=True, caller_navigations=[{'name':'模拟外显','customer_clids_group':'mock-nav-1'}])
        objs['numbers'] = self.create('numbers', phone='02155509999', alicti_account_id='alicti_t1', local_outbound_enabled=True)
        objs['number-pools'] = self.create('number-pools', number_ids=[objs['numbers']['id']], comment='本地备注')
        objs['time-conditions'] = self.create('time-conditions', priority=20, time_type='interval')
        objs['ivr-flows'] = self.create('ivr-flows', steps=[dict(id='say', type='play', text='本地演示', next='end'), dict(id='end', type='hangup')])
        objs['inbound-rules'] = self.create('inbound-rules', number_id=objs['numbers']['id'], priority=20, destination_type='extension', extension_id=objs['extensions']['id'])
        objs['applications'] = self.create('applications', allowed_tenant_ids=['t1'], callback_url='https://example.test/mock')
        binding = self.request('POST','alicti-accounts',dict(name='新租户独占账号',code='BIND',enterprise_id='9100002'))
        objs['tenants'] = self.create('tenants', code='MATRIX_T', description='原型租户描述', alicti_account_id=binding['id'])
        for kind, original in list(objs.items()):
            with self.subTest(kind=kind):
                self.assertEqual(self.request('GET',kind,id=original['id'])['id'],original['id'])
                self.assertGreaterEqual(self.request('GET',kind,suffix='?q='+urllib.parse.quote(original['name'])+'&page_size=200')['total'],1)
                objs[kind] = self.request('PUT',kind,dict(revision=original['revision'],enabled=True),id=original['id'])
                self.rejected('REVISION_CONFLICT','PUT',kind,dict(revision=original['revision'],enabled=True),id=original['id'])
        self.rejected('UNKNOWN_FIELD','POST','skills',dict(name='bad',code='BAD',tenant_id='t2'))
        self.rejected('INVALID_REFERENCE','POST','agents',dict(name='bad',user_id='other',extension_id='extension_t1'))
        self.rejected('RESOURCE_IN_USE','POST','queues',dict(name='bad',skill_ids=[objs['skills']['id']]))
        self.rejected('FORBIDDEN','POST','skills',dict(name='bad',code='BAD'),client=self.operator)
        self.rejected('FORBIDDEN','GET','skills',client=self.agent)
        self.rejected('NOT_FOUND','GET','agents',id='agent_t2')
        self.rejected('NOT_FOUND','GET','accounts',id='super',client=self.admin)
        self.rejected('FORBIDDEN','PUT','accounts',dict(revision=1,password=secrets.token_urlsafe(20)),id='agent',client=self.admin)
        self.rejected('LAST_SUPER','PUT','accounts',dict(revision=1,enabled=False),id='super')
        self.rejected('FORBIDDEN','POST','accounts',dict(username='evil-user',name='bad',role='SUPER',password=password),client=self.admin)
        self.rejected('DUPLICATE','POST','skills',dict(name='different',code='MATRIX'))
        self.rejected('DUPLICATE','POST','tenants',dict(name='different tenant',code='MATRIX_T',alicti_account_id=objs['alicti-accounts']['id']))
        self.rejected('RESOURCE_IN_USE','DELETE','skills',dict(revision=objs['skills']['revision']),id=objs['skills']['id'])
        for steps in ([],[{'id':'a','type':'exec','code':'x'}],[{'id':'a','type':'play','text':'a','next':[]}],[{'id':'a','type':'play','text':'a','next':'a'}]):
            self.rejected('VALIDATION_ERROR','POST','ivr-flows',dict(name='bad',steps=steps))
        with self.database.transaction() as db:
            json_put(db,'platform_agent_state',dict(id=objs['agents']['id'],tenant_id='t1',online=True,status='ready',revision=1))
        self.rejected('RESOURCE_IN_USE','PUT','extensions',dict(revision=objs['extensions']['revision'],area_code='010'),id=objs['extensions']['id'])
        with self.database.transaction() as db:
            json_put(db,'platform_agent_state',dict(id=objs['agents']['id'],tenant_id='t1',online=False,status='offline',revision=2))
            json_put(db,'platform_tasks',dict(id='guard-task',tenant_id='t1',type='predictive',status='running',name='guard',group_id=objs['outbound-groups']['id'],number_pool_id=objs['number-pools']['id'],revision=1))
        self.rejected('RESOURCE_IN_USE','PUT','numbers',dict(revision=objs['numbers']['revision'],phone='02155509998'),id=objs['numbers']['id'])
        with self.database.transaction() as db:
            db.execute("DELETE FROM platform_tasks WHERE id='guard-task'")
        app=objs['applications']
        rotated=self.request('POST','applications',dict(revision=app['revision']),id=app['id'],suffix='/rotate-demo-credential')
        key=rotated['demo_credential']
        self.assertTrue(rotated['one_time'] and rotated['simulation'])
        self.assertNotIn(key,str(self.request('GET','applications',id=app['id'])))
        with self.database.transaction() as db:
            user=db.execute('SELECT * FROM users WHERE id=?',(objs['accounts']['id'],)).fetchone()
            self.assertEqual(password_hash(password,user['password_salt']),user['password_hash'])
            for table in ('platform_audit','platform_config_records'):
                for row in db.execute('SELECT data FROM '+table):
                    self.assertNotIn(password,row['data']);self.assertNotIn(key,row['data'])
        config=self.super.ok('GET','/api/platform/config-records')['items'][0]
        for scenario in ('error','pending','success'):
            config=self.super.ok('POST','/api/platform/config-records/'+config['id']+'/recheck',dict(revision=config['revision'],scenario=scenario))
            self.assertEqual(config['status'],scenario)
        for kind in ('inbound-rules','applications','ivr-flows','number-pools','numbers','alicti-accounts','queues','outbound-groups','agents','extensions','skills','time-conditions','accounts'):
            obj=self.request('GET',kind,id=objs[kind]['id'])
            if kind=='inbound-rules':obj=self.request('PUT',kind,dict(revision=obj['revision'],enabled=False),id=obj['id'])
            self.assertTrue(self.request('DELETE',kind,dict(revision=obj['revision']),id=obj['id'])['ok'])
        self.rejected('DELETE_NOT_ALLOWED','DELETE','tenants',dict(revision=objs['tenants']['revision']),id=objs['tenants']['id'])
        self.assertGreaterEqual(sum(c.requests for c in (self.super,self.admin,self.operator,self.agent)),119)
        PlatformDatabase(self.path)
        with self.database.transaction() as db:
            self.assertIsNone(db.execute("SELECT 1 FROM platform_resources WHERE kind='skills' AND id=?",(objs['skills']['id'],)).fetchone())
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0],'ok')
            self.assertFalse(db.execute('PRAGMA foreign_key_check').fetchall())

    def test_02_mobile_reuse_keeps_global_identity_password_and_other_members(self):
        pw=secrets.token_urlsafe(20)
        other=ResourceClient(self.base).login('super','t2')
        created=self.request('POST','accounts',dict(name='二店既有账号',username='mobile-reuse',mobile='15200000001',role='OPERATOR',tenant_ids=['t2'],password=pw),client=other)
        self.rejected('ACCOUNT_EXISTS','POST','accounts',dict(name='不覆盖',username='do-not-change',mobile='15200000001',role='ADMIN',password=secrets.token_urlsafe(20)),client=self.admin)
        lookup=self.admin.ok('GET','/api/platform/resources/accounts/lookup?mobile=15200000001')
        self.assertTrue(lookup['found'] and lookup['can_join']);self.assertIsNone(lookup['member'])
        joined=self.request('POST','accounts',dict(mobile='15200000001',reuse_existing=True,role='ADMIN'),client=self.admin)
        self.assertEqual(joined['id'],created['id']);self.assertEqual(joined['name'],created['name']);self.assertEqual(joined['tenant_ids'],['t1'])
        self.assertEqual(len(joined['memberships']),1)
        self.rejected('ALREADY_MEMBER','POST','accounts',dict(mobile='15200000001',reuse_existing=True,role='ADMIN'),client=self.admin)
        user=ResourceClient(self.base).login('mobile-reuse','t1',pw)
        self.assertEqual(user.ok('GET','/api/session')['user']['role'],'ADMIN')
        changed=self.request('PUT','accounts',dict(revision=joined['revision'],enabled=False),id=joined['id'],client=self.admin)
        status,_=user.request('GET','/api/platform/bootstrap');self.assertEqual(status,403)
        user.login('mobile-reuse','t2',pw)
        self.assertEqual(user.ok('GET','/api/session')['user']['role'],'OPERATOR')
        self.rejected('FORBIDDEN','PUT','accounts',dict(revision=changed['revision'],memberships=[dict(tenant_id='t2',role='ADMIN',enabled=False)]),id=created['id'],client=self.admin)
        with self.database.transaction() as db:
            self.assertEqual(db.execute('SELECT enabled FROM platform_accounts WHERE user_id=?',(created['id'],)).fetchone()[0],1)
            account=db.execute('SELECT * FROM users WHERE id=?',(created['id'],)).fetchone()
            self.assertEqual(password_hash(pw,account['password_salt']),account['password_hash'])
            audits=[load(r['data']) for r in db.execute("SELECT data FROM platform_audit WHERE user_id='admin'")]
            self.assertFalse(any(m.get('tenant_id')=='t2' for a in audits for part in ('before','after') for m in (a.get(part) or {}).get('memberships',[])))

    def test_03_alicti_exclusive_binding_immutable_identity_and_safe_config(self):
        provider=self.create('alicti-accounts',code='UNBOUND',enterprise_id='9200001',brand_customer_name='未绑定合成品牌',caller_navigations=[dict(name='测试导航',customer_clids_group='nav1')])
        self.assertIsNone(provider['tenant_id']);self.assertFalse(provider['tenant_ids']);self.assertEqual(provider['verification'],'unverified')
        self.rejected('IMMUTABLE_FIELD','PUT','alicti-accounts',dict(revision=provider['revision'],enterprise_id='9200002'),id=provider['id'])
        self.rejected('DUPLICATE','PUT','alicti-accounts',dict(revision=provider['revision'],caller_navigations=[dict(name='a',customer_clids_group='same'),dict(name='b',customer_clids_group='same')]),id=provider['id'])
        tenant=self.request('POST','tenants',dict(name='独占租户',code='EXCLUSIVE',alicti_account_id=provider['id']))
        bound=self.request('GET','alicti-accounts',id=provider['id']);self.assertEqual(bound['tenant_ids'],[tenant['id']])
        self.rejected('RESOURCE_IN_USE','POST','tenants',dict(name='盗用绑定',code='BAD_BIND',alicti_account_id=provider['id']))
        replacement=self.request('POST','alicti-accounts',dict(name='另一个本地账号',code='REPLACE',enterprise_id='9200002'))
        self.rejected('RESOURCE_IN_USE','PUT','tenants',dict(revision=1,alicti_account_id=replacement['id']),id='t1')
        self.rejected('RESOURCE_IN_USE','DELETE','alicti-accounts',dict(revision=bound['revision']),id=provider['id'])
        self.rejected('BINDING_MANAGED_BY_TENANT','PUT','alicti-accounts',dict(revision=bound['revision'],tenant_ids=[]),id=provider['id'])
        self.rejected('UNKNOWN_FIELD','POST','alicti-accounts',dict(name='禁止真实密钥',code='SECRET',enterprise_id='9200003',secret='must-not-store'))
        self.rejected('UNKNOWN_FIELD','POST','extensions',dict(name='禁止真实软电话密码',extension_number='1234',password='must-not-store'))
        self.rejected('IMMUTABLE_FIELD','PUT','extensions',dict(revision=1,extension_number='123456'),id='extension_t1')
        self.rejected('VALIDATION_ERROR','POST','agents',dict(name='非法全零工号',cno='000'))

    def test_04_group_member_move_and_local_outbound_pause_keep_inflight(self):
        # Seed agent starts offline; moving groups atomically removes the old membership.
        group=self.request('POST','outbound-groups',dict(name='调组演示',gno='MOVE01',agent_ids=['agent_t1']))
        self.assertFalse(self.request('GET','outbound-groups',id='group_t1')['agent_ids'])
        self.assertEqual(group['agent_ids'],['agent_t1'])
        self.rejected('IMMUTABLE_FIELD','PUT','outbound-groups',dict(revision=group['revision'],gno='MOVE02'),id=group['id'])
        with self.database.transaction() as db:
            json_put(db,'platform_tasks',dict(id='paused-number-task',tenant_id='t1',type='predictive',status='running',name='local guard',number_pool_id='pool_t1',group_id=group['id'],revision=1))
            call=dict(id='guard-call',tenant_id='t1',user_id='agent',customer_id='c1',phase='ended',task_id='paused-number-task')
            db.execute('INSERT INTO calls VALUES(?,?,?,?,?,?)',('guard-call','t1','agent','c1','ended',dump(call)))
        number=self.request('PUT','numbers',dict(revision=1,local_outbound_enabled=False),id='number_t1')
        self.assertTrue(number['enabled'] and number['provider_enabled']);self.assertFalse(number['local_outbound_enabled'])
        with self.database.transaction() as db:
            task=load(db.execute("SELECT data FROM platform_tasks WHERE id='paused-number-task'").fetchone()[0])
            self.assertEqual(task['status'],'paused');self.assertEqual(task['revision'],2)
            self.assertEqual(db.execute("SELECT phase FROM calls WHERE id='guard-call'").fetchone()[0],'ended')
            task['status']='terminated';json_put(db,'platform_tasks',task)
        self.rejected('ACTIVE_CALL','PUT','numbers',dict(revision=number['revision'],name='话后不能重新解释配置'),id='number_t1')

    def test_05_seed_changes_and_deletions_are_not_restored_on_restart(self):
        skill=self.request('PUT','skills',dict(revision=1,name='用户修改后保留'),id='skill_t1')
        self.request('DELETE','applications',dict(revision=1),id='app_t1')
        PlatformDatabase(self.path)
        self.assertEqual(self.request('GET','skills',id=skill['id'])['name'],'用户修改后保留')
        self.rejected('NOT_FOUND','GET','applications',id='app_t1')
        with self.database.transaction() as db:
            self.assertEqual(db.execute('PRAGMA integrity_check').fetchone()[0],'ok');self.assertFalse(db.execute('PRAGMA foreign_key_check').fetchall())

    def test_06_bootstrap_registry_defaults_lookup_scope_and_validation(self):
        boot=self.super.ok('GET','/api/platform/bootstrap')
        self.assertEqual(len(boot['forms']),14)
        self.assertTrue(next(f for f in boot['forms']['numbers']['fields'] if f['key']=='local_outbound_enabled')['default'])
        self.assertTrue(next(f for f in boot['forms']['alicti-accounts']['fields'] if f['key']=='tenant_ids')['read_only'])
        self.assertTrue(next(f for f in boot['forms']['tenants']['fields'] if f['key']=='alicti_account_id')['required'])
        self.assertTrue(all('can_edit' in form for form in boot['forms'].values()))
        self.assertEqual({a['enterprise_id'] for a in boot['lookups']['alicti-accounts']},{'9000001','9000002'})
        agent_boot=self.agent.ok('GET','/api/platform/bootstrap')
        self.assertEqual([a['id'] for a in agent_boot['lookups']['accounts']],['agent'])
        self.assertNotIn('system',[g['key'] for g in agent_boot['navigation']])
        self.rejected('VALIDATION_ERROR','POST','applications',dict(name='bad URL',allowed_tenant_ids=['t1'],callback_url='http://['))
        self.rejected('VALIDATION_ERROR','POST','accounts',dict(name='bad avatar',username='avatar-user',password=secrets.token_urlsafe(20),avatar='data:image/svg+xml;base64,PHN2Zz4='))
        self.rejected('VALIDATION_ERROR','POST','accounts',dict(name='bad mobile',username='mobile-user',password=secrets.token_urlsafe(20),mobile='1１２３４５６７８９０'))

    def test_07_schema1_refusal_default_compatibility_and_random_initial_password(self):
        legacy=Database(Path(self.temp.name)/'legacy.sqlite3')
        before=hashlib.sha256(Path(legacy.path).read_bytes()).hexdigest()
        with self.assertRaises(RuntimeError):PlatformDatabase(legacy.path)
        self.assertEqual(hashlib.sha256(Path(legacy.path).read_bytes()).hexdigest(),before)
        with Database(legacy.path).transaction() as db:self.assertEqual(db.execute('PRAGMA user_version').fetchone()[0],1)
        with mock.patch.dict(os.environ,{},clear=True):
            fresh=PlatformDatabase(Path(self.temp.name)/'random.sqlite3')
        password=fresh.initial_passphrase
        self.assertGreaterEqual(len(password),8)
        with fresh.transaction() as db:
            for uid in ('super','operator'):
                user=db.execute('SELECT * FROM users WHERE id=?',(uid,)).fetchone()
                self.assertEqual(password_hash(password,user['password_salt']),user['password_hash'])
        self.assertNotIn(password.encode(),Path(fresh.path).read_bytes())
        self.assertIsNone(PlatformDatabase(fresh.path).initial_passphrase)


if __name__=='__main__':
    unittest.main()
