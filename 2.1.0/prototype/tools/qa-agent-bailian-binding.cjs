'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto').webcrypto;
const source=fs.readFileSync(path.join(__dirname,'../js/integration-applications.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
const storageKey='qa:system-dependencies-v1';
let passed=0;
function harness() {
  const tenantRows=[{id:'TEN1',name:'租户一',brandId:'BRAND1',enabled:true},
    {id:'TEN2',name:'租户二',brandId:'BRAND1',enabled:true},
    {id:'TEN3',name:'其他品牌租户',brandId:'BRAND2',enabled:true}];
  const admin={account:{id:'ADMIN1'},role:'hq_admin',scope:{kind:'tenant',id:'TEN1',tenant:tenantRows[0]}};
  const ops={...admin,account:{id:'OPS1'},role:'hq_ops'};
  const global={account:{id:'SUPER'},role:'super',scope:{kind:'platform',id:'PLATFORM'}};
  let actor=admin,writable=true,writeFails=false;
  const storage=new Map();
  const box={console,URL,crypto,TextEncoder,Uint8Array,Date,Math,
    localStorage:{getItem:key=>storage.get(key)??null,setItem(key,value){if(writeFails)throw Error('write failed');storage.set(key,String(value));}},
    DSession:{prefix:'qa:',context:()=>actor,allowed:()=>true,canWrite:()=>writable,
      roleKey:c=>c.role,isGlobalAdministrator:c=>c.role==='super',
      platformAuthority:c=>c.role==='super'?{role:'super',brandIds:['BRAND1','BRAND2'],tenantIds:['TEN1','TEN2','TEN3']}:null},
    DOrganization:{tenants:()=>tenantRows,brands:()=>[{id:'BRAND1',name:'品牌一'},{id:'BRAND2',name:'品牌二'}],
      snapshot:()=>({tenants:tenantRows})}};
  box.window=box;vm.runInNewContext(source,box,{filename:'integration-applications.js'});
  const catalog=box.DIntegrationApplications;
  const dep=(suffix='1',patch={})=>({type:'externalDependency',recordId:'dep-00000000-0000-4000-8000-'+suffix.padStart(12,'0'),
    tenantId:'TEN1',name:'阿里百炼',interfaceName:'线索评级接口 '+suffix,interfaceUrl:'https://bailian.example/interfaces/'+suffix,
    id:'APP-'+suffix,brandIds:['BRAND1'],tenantIds:['TEN1'],updatedAt:'2026-11-25T01:00:00.000Z',
    secretVerifier:'synthetic-secret-verifier-'+suffix,...patch});
  const legacy=(type='leadRating',patch={})=>({type,tenantId:'TEN1',name:type+' Agent',id:'OLD-'+type,
    enabled:true,brandIds:['BRAND1'],tenantIds:['TEN1'],updatedAt:'old-version',...patch});
  const seed=rows=>storage.set(storageKey,JSON.stringify({version:1,wecomMigrated:true,rows}));
  const raw=()=>JSON.parse(storage.get(storageKey)).rows;
  function update(key,patch) {seed(raw().map(row=>row.recordId===key?{...row,...patch}:row));}
  function link(type,key,patch={}) {
    const listed=catalog.bindings(actor,'TEN1');assert(listed.ok,listed.message);
    const directory=catalog.bailianInterfaces(actor,'TEN1');assert(directory.ok,directory.message);
    return catalog.saveBindings(actor,{tenantId:'TEN1',expected:listed.revision,changes:{[type]:{
      interfaceKey:key,expectedInterfaceRevision:directory.revision,name:type+' Agent',...patch}}});
  }
  return {catalog,admin,ops,global,storage,dep,legacy,seed,raw,update,link,
    get actor(){return actor;},set actor(value){actor=value;},set writable(value){writable=value;},set writeFails(value){writeFails=value;}};
}
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
(async()=>{
  function custom(h, source, patch={}, details={}) {
    const tenantId='TEN1', c=h.actor;
    const listed=h.catalog.customAgents(c,tenantId);
    const directory=h.catalog.bailianInterfaces(c,tenantId);
    return h.catalog.saveCustomAgent(c,{tenantId,expected:listed.revision,
      input:{name:'自定义回访',interfaceKey:source.recordId,expectedInterfaceRevision:directory.revision,...patch},...details});
  }
  await test('custom registrations are independent, persist, edit by stable ID and never redirect built-in consumers',()=>{
    const h=harness(),source=h.dep();h.seed([source]);h.actor=h.admin;assert(h.link('leadRating',source.recordId).ok);
    const builtIn=JSON.stringify(h.catalog.bindings(h.admin,'TEN1'));
    const status=JSON.stringify(h.catalog.status(h.admin,'leadRating'));
    const first=custom(h,source),second=custom(h,source,{name:'另一个自定义'});
    assert(first.ok&&second.ok&&first.id!==second.id);
    assert(custom(h,source,{name:'改名',remarks:'回访'},{recordId:first.id}).ok);
    const view=h.catalog.customAgents(h.admin,'TEN1');
    assert.equal(view.rows.length,2);assert.equal(view.rows[0].id,first.id);assert.equal(view.rows[0].name,'改名');
    assert.equal(view.rows[0].interfaceKey,source.recordId);
    assert(!JSON.stringify(view).includes(source.secretVerifier));
    assert(!JSON.stringify(view).includes(source.interfaceUrl));
    assert.equal(JSON.stringify(h.catalog.bindings(h.admin,'TEN1')),builtIn);
    assert.equal(JSON.stringify(h.catalog.status(h.admin,'leadRating')),status);
  });
  await test('custom saves reject blank, invalid or changed interface and stale registration revision without writes',()=>{
    const h=harness(),source=h.dep();h.seed([source]);h.actor=h.admin;
    const rev=h.catalog.customAgents(h.admin,'TEN1').revision, d=h.catalog.bailianInterfaces(h.admin,'TEN1');
    assert(!custom(h,source,{name:'  '}).ok);assert(!custom(h,source,{appId:'manual'}).ok);
    assert(!custom(h,source,{interfaceKey:'not-found'}).ok);
    assert(custom(h,source).ok);
    assert(!custom(h,source,{}, {expected:rev}).ok);
    h.update(source.recordId,{interfaceUrl:''});
    assert(!custom(h,source,{expectedInterfaceRevision:d.revision}).ok);
    const view=h.catalog.customAgents(h.admin,'TEN1');assert.equal(view.rows.length,1);
    assert.equal(view.rows[0].interfaceAvailable,false);
  });
  await test('custom range cannot exceed interface scope and shared rows stay read-only',()=>{
    const h=harness(),source=h.dep('1',{tenantIds:['TEN1','TEN2']});h.seed([source]);h.actor=h.global;
    assert(!custom(h,source,{tenantIds:['TEN1','TEN3'],brandIds:['BRAND1','BRAND2']}).ok);
    const shared=custom(h,source,{tenantIds:['TEN1','TEN2'],brandIds:['BRAND1']});
    assert(shared.ok);
    assert.equal(h.catalog.customAgents(h.global,'TEN2').rows[0].editable,false);
    assert.equal(h.catalog.customAgents(h.global,'TEN3').rows.length,0);
    h.actor=h.admin;assert.equal(h.catalog.customAgents(h.admin,'TEN1').rows[0].editable,false);
    assert(!custom(h,source,{name:'越权修改'},{recordId:shared.id}).ok);
    h.actor=h.ops;assert(!h.catalog.customAgents(h.ops,'TEN1').ok);
    assert(!custom(h,source).ok);
  });
  await test('custom save failure and session or write permission change leave registration storage unchanged',()=>{
    const h=harness(),source=h.dep();h.seed([source]);h.actor=h.admin;
    h.writeFails=true;assert(!custom(h,source).ok);h.writeFails=false;
    h.writable=false;assert(!custom(h,source).ok);
    h.actor=h.global;assert(!h.catalog.customAgents(h.admin,'TEN1').ok);
    assert.equal(h.catalog.customAgents(h.global,'TEN1').rows.length,0);
  });
  await test('direct built-in saves without a directory, preserves a masked key, and invalidates old requests on workspace change',async()=>{
    const h=harness(),type='scriptRecommendation';
    const save=(patch={})=>h.catalog.saveDirectBinding(h.admin,{tenantId:'TEN1',type,
      expected:h.catalog.bindings(h.admin,'TEN1').revision,input:{name:'话术',appId:'APP-DIRECT',...patch}});
    assert(!((await save()).ok));
    const created=await save({apiKey:'synthetic-only-test-key',workspaceId:'ws-test'});
    assert(created.ok,created.message);
    const initial=h.catalog.status(h.admin,type);
    assert.equal(initial.status,'connected');assert.equal(initial.application.workspaceId,'ws-test');
    assert(!JSON.stringify(h.raw()).includes('synthetic-only-test-key'));
    assert(!JSON.stringify(h.catalog.bindings(h.admin,'TEN1')).includes('secretVerifier'));
    assert((await save({workspaceId:'ws2'})).ok);
    assert.notEqual(h.catalog.status(h.admin,type).application.connectionKey,initial.application.connectionKey);
    assert(!((await save({appId:'other'})).ok));
    assert(!(await h.catalog.saveDirectBinding(h.ops,{tenantId:'TEN1',type,input:{name:'话术',appId:'X',apiKey:'Y'}})).ok);
  });
  await test('direct custom registration saves with optional workspace, can reopen and reject stale writes',async()=>{
    const h=harness(),initial=h.catalog.customAgents(h.admin,'TEN1').revision;
    const create=await h.catalog.saveDirectCustomAgent(h.admin,{tenantId:'TEN1',expected:initial,
      input:{name:'自定义',appId:'APP-TEST',apiKey:'test-key-2'}});
    assert(create.ok,create.message);
    assert.equal(h.catalog.customAgents(h.admin,'TEN1').rows[0].workspaceId,'');
    const input={name:'自定义',appId:'APP-TEST',workspaceId:'ws-new'};
    assert(!(await h.catalog.saveDirectCustomAgent(h.admin,{tenantId:'TEN1',recordId:create.id,expected:initial,input})).ok);
    assert((await h.catalog.saveDirectCustomAgent(h.admin,{tenantId:'TEN1',recordId:create.id,
      expected:h.catalog.customAgents(h.admin,'TEN1').revision,input})).ok);
    const listed=h.catalog.customAgents(h.admin,'TEN1');
    assert.equal(listed.rows[0].workspaceId,'ws-new');assert(listed.rows[0].secretConfigured);
    assert(!JSON.stringify(listed).includes('secretVerifier'));
    assert(![...h.storage.values()].join(' ').includes('test-key-2'));
    assert.equal(h.catalog.status(h.admin,'scriptRecommendation').status,'unconnected');
  });
  await test('empty real directory has no invented interfaces',()=>{
    const h=harness();h.seed([]);const result=h.catalog.bailianInterfaces(h.admin,'TEN1');assert(result.ok);assert.equal(result.rows.length,0);assert(result.revision);
  });
  await test('directory only recognizes explicit Bailian application aliases and complete interfaces',()=>{
    const h=harness(),valid=['阿里百炼','阿里云 百炼','百炼','Bailian','Alibaba Cloud Bailian','Aliyun Bailian'].map((name,i)=>h.dep(String(i+1),{name}));
    h.seed([...valid,h.dep('20',{name:'其他供应商',interfaceName:'百炼评级接口'}),h.dep('21',{name:'阿里百炼其他系统'}),
      h.dep('22',{interfaceName:''}),h.dep('23',{interfaceUrl:''}),h.dep('24',{interfaceUrl:'javascript:alert(1)'}),
      h.dep('25',{interfaceUrl:'https://user:password@example.test'}),
      h.dep('27',{tenantIds:['TEN2']}),h.dep('28',{brandIds:['BRAND2']}),
      {type:'preRating',name:'阿里百炼',tenantId:'TEN1',id:'PRE',interfaceName:'预评',interfaceUrl:'https://bailian.example/pre'},
      {type:'wecom',name:'百炼',tenantId:'TEN1',id:'WE',interfaceName:'企微',interfaceUrl:'https://bailian.example/we'},
      h.legacy('cloudOutbound',{name:'百炼',interfaceName:'云账号',interfaceUrl:'https://bailian.example/cloud'})]);
    const result=h.catalog.bailianInterfaces(h.admin,'TEN1');assert(result.ok);assert.equal(result.rows.length,valid.length);
    assert.equal(result.rows[0].key,valid[0].recordId);assert.equal(result.rows[0].appId,'APP-1');assert.equal(result.rows[0].label,'线索评级接口 1 · 阿里百炼');
  });
  await test('retired dependency enabled flag does not reintroduce an invisible stop switch',()=>{
    const h=harness(),source=h.dep('1',{enabled:false});h.seed([source]);
    assert.equal(h.catalog.bailianInterfaces(h.admin,'TEN1').rows.length,1);assert(h.link('leadRating',source.recordId).ok);
    assert.equal(h.catalog.status(h.admin,'leadRating').status,'connected');
    const rows=h.raw();rows.find(row=>row.type==='leadRating').enabled=false;h.seed(rows);
    assert.equal(h.catalog.status(h.admin,'leadRating').status,'unconnected');
  });
  await test('public interface, binding and runtime results never expose credentials or interface URLs',()=>{
    const h=harness(),source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);
    const outputs=[h.catalog.bailianInterfaces(h.admin,'TEN1'),h.catalog.bindings(h.admin,'TEN1'),h.catalog.status(h.admin,'leadRating')];
    for(const output of outputs){const json=JSON.stringify(output);assert(!json.includes(source.secretVerifier));assert(!json.includes('secretVerifier'));assert(!json.includes('https://bailian.example'));}
  });
  await test('new bindings save a stable reference and derive compatibility id from the actual interface',()=>{
    const h=harness(),source=h.dep();h.seed([source]);const result=h.link('leadRating',source.recordId);assert(result.ok,result.message);
    const saved=h.raw().find(row=>row.type==='leadRating');assert.equal(saved.interfaceKey,source.recordId);assert.equal(saved.id,source.id);assert.equal(saved.interfaceName,source.interfaceName);
    const row=result.rows[0];assert.equal(row.interfaceAvailable,true);assert.equal(row.interfaceKey,source.recordId);
    const status=h.catalog.status(h.admin,'leadRating');assert.equal(status.status,'connected');assert.equal(status.application.appId,source.id);assert.equal(status.application.interfaceName,source.interfaceName);assert(status.application.connectionKey.includes(source.recordId));
  });
  await test('optional interface appid stays optional and uses the stable key identity',()=>{
    const h=harness(),source=h.dep('1',{id:''});h.seed([source]);const directory=h.catalog.bailianInterfaces(h.admin,'TEN1');assert.equal(directory.rows[0].appId,'');
    assert(h.link('leadRating',source.recordId).ok);const status=h.catalog.status(h.admin,'leadRating');assert.equal(status.application.id,source.recordId);assert.equal(status.application.appId,'');
  });
  await test('new UI saveBindings rejects bare appids and cannot silently match a legacy id',()=>{
    const h=harness(),source=h.dep();h.seed([source,h.legacy('leadRating',{id:source.id})]);
    const before=JSON.stringify(h.raw()),listed=h.catalog.bindings(h.admin,'TEN1');
    assert.equal(listed.rows[0].interfaceKey,undefined);assert.equal(listed.rows[0].interfaceAvailable,false);
    assert(!h.catalog.saveBindings(h.admin,{tenantId:'TEN1',expected:listed.revision,changes:{leadRating:{id:source.id}}}).ok);
    assert.equal(JSON.stringify(h.raw()),before);assert.equal(h.catalog.status(h.admin,'leadRating').status,'connected');
    assert(h.link('leadRating',source.recordId).ok);assert.equal(h.catalog.bindings(h.admin,'TEN1').rows[0].interfaceKey,source.recordId);
  });
  await test('legacy generic save keeps internal compatibility without allowing referenced id replacement',()=>{
    const h=harness(),source=h.dep();h.seed([source]);
    assert(h.catalog.save(h.admin,{tenantId:'TEN1',type:'leadRating',id:'LEGACY-APP',name:'原智能体',enabled:true}).ok);
    assert.equal(h.catalog.status(h.admin,'leadRating').application.id,'LEGACY-APP');
    const dir=h.catalog.bailianInterfaces(h.admin,'TEN1'),old=h.catalog.bindings(h.admin,'TEN1').rows[0];
    assert(h.catalog.save(h.admin,{tenantId:'TEN1',type:'leadRating',interfaceKey:source.recordId,
      expectedInterfaceRevision:dir.revision,expected:old.updatedAt,name:'现接口智能体'}).ok);
    assert(!h.catalog.save(h.admin,{tenantId:'TEN1',type:'leadRating',id:'ARBITRARY',name:'更改',enabled:true}).ok);
  });
  await test('directory version is freshly checked when interface appid or URL changes',()=>{
    const h=harness(),source=h.dep();h.seed([source]);const dir=h.catalog.bailianInterfaces(h.admin,'TEN1'),bindings=h.catalog.bindings(h.admin,'TEN1');
    h.update(source.recordId,{id:'NEW-APP',interfaceUrl:'https://bailian.example/new'});
    assert(!h.catalog.saveBindings(h.admin,{tenantId:'TEN1',expected:bindings.revision,changes:{leadRating:{
      interfaceKey:source.recordId,expectedInterfaceRevision:dir.revision}}}).ok);
    assert(!h.raw().some(row=>row.type==='leadRating'));
  });
  await test('binding revision protects concurrent edits independently of directory revision',()=>{
    const h=harness(),source=h.dep();h.seed([source]);const dir=h.catalog.bailianInterfaces(h.admin,'TEN1'),before=h.catalog.bindings(h.admin,'TEN1');
    assert(h.link('leadRating',source.recordId).ok);
    assert(!h.catalog.saveBindings(h.admin,{tenantId:'TEN1',expected:before.revision,changes:{leadRating:{interfaceKey:source.recordId,expectedInterfaceRevision:dir.revision}}}).ok);
  });
  await test('runtime dynamically follows actual appid and changes a non-secret connection fingerprint',()=>{
    const h=harness(),source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);
    const before=h.catalog.status(h.admin,'leadRating');h.update(source.recordId,{id:'NEW-APP',interfaceUrl:'https://bailian.example/new-url'});
    const after=h.catalog.status(h.admin,'leadRating');assert.equal(after.application.id,'NEW-APP');assert.notEqual(after.application.connectionKey,before.application.connectionKey);
    assert.equal(h.catalog.bindings(h.admin,'TEN1').rows[0].id,'NEW-APP');
  });
  await test('referenced dependency deletion is blocked and externally missing sources invalidate only their bindings',()=>{
    const h=harness(),source=h.dep();h.seed([source,h.legacy('qualityInspection')]);assert(h.link('leadRating',source.recordId).ok);
    const originalBytes=h.storage.get(storageKey);
    assert(!h.catalog.deleteDependency(h.admin,{tenantId:'TEN1',key:source.recordId,expected:source.updatedAt}).ok);
    assert.equal(h.storage.get(storageKey),originalBytes);
    h.seed(h.raw().filter(row=>row.recordId!==source.recordId));
    assert.equal(h.catalog.status(h.admin,'leadRating').status,'unconnected');assert.equal(h.catalog.status(h.admin,'qualityInspection').status,'connected');
    const listing=h.catalog.bindings(h.admin,'TEN1');assert(listing.ok);const row=listing.rows.find(row=>row.type==='leadRating');assert.equal(row.interfaceAvailable,false);assert.equal(row.interfaceName,source.interfaceName);
  });
  await test('provider rename, invalid endpoint and lost tenant scope invalidate references without table corruption',()=>{
    for(const patch of [{name:'其他供应商'},{interfaceUrl:'not-a-url'},{tenantIds:['TEN2']},{brandIds:['BRAND2']}]){
      const h=harness(),source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);h.update(source.recordId,patch);
      assert.equal(h.catalog.status(h.admin,'leadRating').status,'unconnected');assert(h.catalog.bindings(h.admin,'TEN1').ok);
    }
  });
  await test('same appid on a different interface produces a different connection identity',()=>{
    const h=harness(),a=h.dep('1'),b=h.dep('2',{id:a.id});h.seed([a,b]);assert(h.link('leadRating',a.recordId).ok);
    const first=h.catalog.status(h.admin,'leadRating').application;assert(h.link('leadRating',b.recordId).ok);
    const second=h.catalog.status(h.admin,'leadRating').application;assert.equal(first.id,second.id);assert.notEqual(first.connectionKey,second.connectionKey);
  });
  await test('all saved target scopes must be contained in the selected interface scope',()=>{
    const h=harness(),source=h.dep();h.seed([source]);h.actor=h.global;
    assert(!h.link('leadRating',source.recordId,{brandIds:['BRAND1'],tenantIds:['TEN1','TEN2']}).ok);
    assert(!h.link('leadRating',source.recordId,{brandIds:['BRAND1','BRAND2'],tenantIds:['TEN1']}).ok);
    assert(h.link('leadRating',source.recordId,{brandIds:['BRAND1'],tenantIds:['TEN1']}).ok);
  });
  await test('shared source interfaces are selectable but their hidden scopes and secrets are not exposed',()=>{
    const h=harness(),shared=h.dep('1',{tenantId:'TEN2',tenantIds:['TEN1','TEN2']});h.seed([shared]);
    const dir=h.catalog.bailianInterfaces(h.admin,'TEN1');assert.equal(dir.rows.length,1);assert.deepEqual(clone(dir.rows[0].tenantIds),['TEN1']);
    assert(h.link('leadRating',shared.recordId).ok);assert.equal(h.raw().find(row=>row.type==='externalDependency').tenantId,'TEN2');
    assert(!JSON.stringify(dir).includes(shared.secretVerifier));
  });
  await test('shared agent bindings preserve reference visibility and cannot be edited or cleared',()=>{
    const h=harness(),source=h.dep('1',{tenantIds:['TEN1','TEN2']});h.seed([source]);h.actor=h.global;
    assert(h.link('leadRating',source.recordId,{brandIds:['BRAND1'],tenantIds:['TEN1','TEN2']}).ok);h.actor={...h.admin,scope:{...h.admin.scope,id:'TEN2',tenant:{id:'TEN2',name:'租户二',brandId:'BRAND1',enabled:true}}};
    const listed=h.catalog.bindings({...h.admin,scope:{...h.admin.scope,id:'TEN2',tenant:{id:'TEN2',name:'租户二',brandId:'BRAND1',enabled:true}}},'TEN2');
    assert(listed.ok);assert.equal(listed.rows[0].editable,false);assert.equal(listed.rows[0].interfaceKey,source.recordId);assert.equal(listed.rows[0].interfaceAvailable,true);
    const context={...h.admin,scope:{...h.admin.scope,id:'TEN2',tenant:{id:'TEN2',brandId:'BRAND1',enabled:true}}};
    assert(!h.catalog.saveBindings(context,{tenantId:'TEN2',expected:listed.revision,changes:{leadRating:{interfaceKey:''}}}).ok);
  });
  await test('form filling and call analysis cannot share an effective appid',()=>{
    const h=harness(),a=h.dep('1'),b=h.dep('2',{id:a.id});h.seed([a,b]);assert(h.link('formFilling',a.recordId).ok);
    assert(!h.link('callAnalysis',b.recordId).ok);
  });
  await test('later appid changes cannot silently create a form-filling/analysis collision',()=>{
    const h=harness(),a=h.dep('1'),b=h.dep('2');h.seed([a,b]);assert(h.link('formFilling',a.recordId).ok);assert(h.link('callAnalysis',b.recordId).ok);
    h.update(b.recordId,{id:a.id});assert.equal(h.catalog.status(h.admin,'formFilling').status,'unconnected');assert.equal(h.catalog.status(h.admin,'callAnalysis').status,'unconnected');
    assert(!h.link('callAnalysis',b.recordId).ok);
  });
  await test('explicit clear works for new or legacy bindings even with an empty directory',()=>{
    const h=harness();h.seed([h.legacy('leadRating')]);assert(h.link('leadRating','').ok);assert.equal(h.catalog.bindings(h.admin,'TEN1').rows.length,0);assert(!h.link('leadRating','').ok);
    const source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);h.seed(h.raw().filter(row=>row.type!=='externalDependency'));assert(h.link('leadRating','').ok);
  });
  await test('operators cannot list or write configuration but can use a valid referenced agent',()=>{
    const h=harness(),source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);h.actor=h.ops;
    assert(!h.catalog.bailianInterfaces(h.ops,'TEN1').ok);assert(!h.catalog.bindings(h.ops,'TEN1').ok);assert.equal(h.catalog.status(h.ops,'leadRating').status,'connected');
    assert(!h.catalog.saveBindings(h.ops,{tenantId:'TEN1',changes:{leadRating:{interfaceKey:source.recordId}}}).ok);
  });
  await test('readonly accounts, foreign tenants, stale sessions and storage failure cannot save',()=>{
    const h=harness(),source=h.dep();h.seed([source]);h.writable=false;assert(!h.link('leadRating',source.recordId).ok);h.writable=true;
    assert(!h.catalog.bailianInterfaces(h.admin,'TEN2').ok);h.actor=h.ops;assert(!h.catalog.bailianInterfaces(h.admin,'TEN1').ok);h.actor=h.admin;
    h.writeFails=true;const before=JSON.stringify(h.raw());assert(!h.link('leadRating',source.recordId).ok);assert.equal(JSON.stringify(h.raw()),before);
  });
  await test('actual dependency save updates linkage identity without copying credentials to agents',async()=>{
    const h=harness(),source=h.dep();h.seed([source]);assert(h.link('leadRating',source.recordId).ok);const before=h.catalog.status(h.admin,'leadRating').application.connectionKey;
    const input={tenantId:'TEN1',key:source.recordId,expected:source.updatedAt,
      name:source.name,interfaceName:source.interfaceName,interfaceUrl:'https://bailian.example/updated',id:'UPDATED-APP',appSecret:'synthetic-only-secret'};
    const originalBytes=h.storage.get(storageKey),pending=await h.catalog.saveDependency(h.admin,input);
    assert.equal(pending.requiresConfirmation,true);assert(pending.references.length>0);assert.equal(h.storage.get(storageKey),originalBytes);
    const saved=await h.catalog.saveDependency(h.admin,{...input,confirmReferences:true});
    assert(saved.ok,saved.message);const status=h.catalog.status(h.admin,'leadRating');assert.equal(status.application.id,'UPDATED-APP');assert.notEqual(status.application.connectionKey,before);
    const agent=h.raw().find(row=>row.type==='leadRating');assert.equal(agent.secretVerifier,undefined);assert.equal(agent.appSecret,undefined);
  });
  await test('external dependency scenarios expose exactly the four single-choice values',()=>{
    const h=harness();assert.deepEqual(clone(h.catalog.dependencyScenarios),['下发','预评分','转企微跟进','优秀话术']);
  });
  await test('all dependency scenarios persist and round-trip through actual dependency listings',async()=>{
    const h=harness();h.seed([]);
    for(const applicationScenario of h.catalog.dependencyScenarios){
      const saved=await h.catalog.saveDependency(h.admin,{tenantId:'TEN1',key:'',expected:'',
        name:'场景配置 '+applicationScenario,applicationScenario});
      assert(saved.ok,saved.message);
      const stored=h.raw().find(row=>row.name==='场景配置 '+applicationScenario);assert(stored);
      assert.equal(stored.applicationScenario,applicationScenario);
      const listed=h.catalog.dependencies(h.admin,'TEN1');assert(listed.ok,listed.message);
      const row=listed.rows.find(row=>row.key===stored.recordId);assert(row);
      assert.equal(row.applicationScenario,applicationScenario);assert.equal(h.catalog.dependencyScenario(row),applicationScenario);
    }
    const old=h.raw()[0],next='优秀话术';
    const edited=await h.catalog.saveDependency(h.admin,{tenantId:'TEN1',key:old.recordId,expected:old.updatedAt,
      name:old.name,applicationScenario:next});assert(edited.ok,edited.message);
    assert.equal(h.raw().find(row=>row.recordId===old.recordId).applicationScenario,next);
    assert.equal(h.catalog.dependencies(h.admin,'TEN1').rows.find(row=>row.key===old.recordId).applicationScenario,next);
  });
  await test('invalid, multiple and explicitly empty scenarios reject without storage changes',async()=>{
    const h=harness(),source=h.dep('1',{applicationScenario:'下发'});h.seed([source]);
    const before=h.storage.get(storageKey);
    for(const applicationScenario of ['',null,undefined,[],['下发'],['下发','预评分'],{},'其他场景','下发,预评分']){
      const result=await h.catalog.saveDependency(h.admin,{tenantId:'TEN1',key:source.recordId,expected:source.updatedAt,
        name:source.name,applicationScenario});
      assert.equal(result.ok,false,JSON.stringify(applicationScenario));assert.match(result.message,/应用场景/);
      assert.equal(h.storage.get(storageKey),before);
    }
  });
  await test('omitted scenario preserves saved metadata and legacy dependencies remain readable',async()=>{
    const h=harness(),source=h.dep('1',{applicationScenario:'优秀话术'}),legacy=h.dep('2');
    const preset=type=>({type,tenantId:'TEN1',name:type+' legacy',id:'PRESET-'+type});
    h.seed([source,legacy,preset('preRating'),preset('wecom')]);
    const saved=await h.catalog.saveDependency(h.admin,{tenantId:'TEN1',key:source.recordId,expected:source.updatedAt,
      name:source.name,remarks:'仅更新备注'});assert(saved.ok,saved.message);
    assert.equal(h.raw().find(row=>row.recordId===source.recordId).applicationScenario,'优秀话术');
    const listed=h.catalog.dependencies(h.admin,'TEN1');assert(listed.ok,listed.message);
    assert.equal(h.catalog.dependencyScenario(listed.rows.find(row=>row.key===legacy.recordId)),'');
    assert.equal(h.catalog.dependencyScenario(listed.rows.find(row=>row.type==='preRating')),'预评分');
    assert.equal(h.catalog.dependencyScenario(listed.rows.find(row=>row.type==='wecom')),'转企微跟进');
    assert.equal(h.catalog.status(h.admin,'preRating').status,'connected');
    assert.equal(h.catalog.status(h.admin,'wecom').status,'connected');
  });
  await test('shared read-only dependency projection retains scenario without exposing credentials',()=>{
    const h=harness(),source=h.dep('1',{tenantId:'TEN2',tenantIds:['TEN1','TEN2'],applicationScenario:'转企微跟进'});h.seed([source]);
    const listed=h.catalog.dependencies(h.admin,'TEN1');assert(listed.ok,listed.message);assert.equal(listed.rows.length,1);
    assert.equal(listed.rows[0].editable,false);assert.equal(listed.rows[0].applicationScenario,'转企微跟进');
    assert.equal(h.catalog.dependencyScenario(listed.rows[0]),'转企微跟进');
    assert(!JSON.stringify(listed).includes(source.secretVerifier));assert.equal(h.raw()[0].tenantId,'TEN2');
  });
  await test('agent editors only render the selected owner brand; the generic picker remains unchanged',()=>{
    const h=harness();h.actor=h.global;
    const box={DIntegrationApplications:h.catalog,DUI:{esc:String}};box.window=box;
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/integration-scope-ui.js'),'utf8'),box);
    const ui=box.DIntegrationScopeUI;
    const legacy={brandIds:['BRAND1','BRAND2'],tenantIds:['TEN1','TEN3']};
    const agent=ui.fields(h.global,'TEN1',legacy,{singleBrand:true});
    assert(agent.includes('value="TEN1"') && agent.includes('value="TEN2"') && !agent.includes('value="TEN3"'));
    assert(agent.includes('data-single-brand') && ui.fields(h.global,'TEN1',legacy).includes('value="TEN3"'));
    assert(ui.fields(h.global,'TEN3',null,{singleBrand:true}).includes('value="TEN3"'));
  });
  await test('direct custom and built-in saves enforce one brand and permit same-brand sharing',async()=>{
    const h=harness();h.actor=h.global;h.seed([]);
    const cross={brandIds:['BRAND1','BRAND2'],tenantIds:['TEN1','TEN3']};
    const same={brandIds:['BRAND1'],tenantIds:['TEN1','TEN2']};
    const fields={name:'同品牌验证',appId:'DEMO-ONLY',apiKey:'test-not-a-real-key'};
    const customScope=h.catalog.customAgents(h.global,'TEN1').revision;
    const bindingScope=h.catalog.bindings(h.global,'TEN1').revision;
    const customSave=scope=>h.catalog.saveDirectCustomAgent(h.global,{tenantId:'TEN1',expected:customScope,input:{...fields,...scope}});
    const bindingSave=scope=>h.catalog.saveDirectBinding(h.global,{tenantId:'TEN1',type:'leadRating',expected:bindingScope,input:{...fields,...scope}});
    assert(!(await customSave(cross)).ok);
    assert(!(await bindingSave(cross)).ok);
    assert(!h.catalog.save(h.global,{tenantId:'TEN1',type:'leadRating',id:'OLD-INPUT',enabled:true,...cross}).ok);
    assert.equal(h.raw().length,0);
    assert((await customSave(same)).ok && (await bindingSave(same)).ok);
    assert.equal(h.catalog.customAgents(h.global,'TEN2').rows.length,1);
    assert.equal(h.catalog.bindings(h.global,'TEN2').rows.length,1);
    assert.equal(h.catalog.customAgents(h.global,'TEN3').rows.length,0);
    assert.equal(h.catalog.bindings(h.global,'TEN3').rows.length,0);
  });
  await test('existing cross-brand bindings stop applying outside their owner brand without rewriting storage',async()=>{
    const h=harness();h.actor=h.global;
    const ranges={brandIds:['BRAND1','BRAND2'],tenantIds:['TEN1','TEN2','TEN3']};
    h.seed([h.legacy('leadRating',ranges)]);
    const customKey='qa:custom-agent-registrations-v1';
    const customId='custom-agent-00000000-0000-4000-8000-000000000001';
    h.storage.set(customKey,JSON.stringify({version:1,rows:[{id:customId,tenantId:'TEN1',
      name:'旧自定义',remarks:'',directBailian:true,appId:'DEMO',workspaceId:'',secretVerifier:'proof',...ranges}]}));
    const before=[...h.storage.entries()];
    assert.equal(h.catalog.bindings(h.global,'TEN3').rows.length,0);
    assert.equal(h.catalog.customAgents(h.global,'TEN3').rows.length,0);
    assert.deepEqual(clone(h.catalog.customAgents(h.global,'TEN1').rows[0].tenantIds),['TEN1','TEN2']);
    assert.equal(h.catalog.bindings(h.global,'TEN2').rows.length,1);
    assert.equal(h.catalog.customAgents(h.global,'TEN2').rows.length,1);
    assert.deepEqual([...h.storage.entries()],before);
  });
  console.log('\n'+passed+' Bailian interface binding checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
