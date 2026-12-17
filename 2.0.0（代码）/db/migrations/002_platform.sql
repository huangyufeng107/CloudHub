-- Schema 2 is installed only in a NEW platform database, never over a schema-1 runtime.
CREATE TABLE platform_resources(kind TEXT NOT NULL CHECK(kind IN ('accounts','tenants','agents','skills','outbound-groups','queues','numbers','number-pools','extensions','time-conditions','alicti-accounts','applications','inbound-rules','ivr-flows')), id TEXT NOT NULL, tenant_id TEXT REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)), PRIMARY KEY(kind,id));
CREATE INDEX platform_resources_scope ON platform_resources(kind,tenant_id);
CREATE TABLE platform_memberships(user_id TEXT NOT NULL REFERENCES users(id), tenant_id TEXT NOT NULL REFERENCES tenants(id), role TEXT NOT NULL CHECK(role IN ('ADMIN','OPERATOR','AGENT')), enabled INTEGER NOT NULL CHECK(enabled IN (0,1)), revision INTEGER NOT NULL CHECK(revision>0), PRIMARY KEY(user_id,tenant_id));
CREATE TABLE platform_accounts(user_id TEXT PRIMARY KEY REFERENCES users(id), enabled INTEGER NOT NULL CHECK(enabled IN (0,1)), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_tasks(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), type TEXT NOT NULL CHECK(type IN ('predictive','ivr')), status TEXT NOT NULL CHECK(status IN ('draft','ready','running','paused','completed','terminated','error')), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE INDEX platform_tasks_scope ON platform_tasks(tenant_id,status);
CREATE TABLE platform_batches(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_imports(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), user_id TEXT NOT NULL REFERENCES users(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_call_facts(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE INDEX platform_call_facts_scope ON platform_call_facts(tenant_id);
CREATE TABLE platform_agent_state(agent_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_audit(id TEXT PRIMARY KEY, tenant_id TEXT REFERENCES tenants(id), user_id TEXT NOT NULL REFERENCES users(id), action TEXT NOT NULL, kind TEXT NOT NULL, object_id TEXT NOT NULL, created_at TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)));
CREATE INDEX platform_audit_scope ON platform_audit(tenant_id,created_at);
CREATE TABLE platform_config_records(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_operations(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), data TEXT NOT NULL CHECK(json_valid(data)));
CREATE TABLE platform_nurture(id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL REFERENCES tenants(id), kind TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)));
CREATE INDEX platform_nurture_scope ON platform_nurture(tenant_id,kind);
PRAGMA user_version = 2;
