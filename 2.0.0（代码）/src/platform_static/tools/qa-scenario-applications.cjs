'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto').webcrypto;
const source=fs.readFileSync(path.join(__dirname,'../js/integration-applications.js'),'utf8');
const copy=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function harness(){
  const tenant={id:'TEN',name:'总部',brandId:'BRAND',enabled:true};
  const admin={account:{id:'ADMIN'},scope:{kind:'tenant',id:tenant.id,tenant},role:'hq_admin'};
  const operator={...admin,account:{id:'OPERATOR'},role:'hq_ops'};
  let actor=admin,writes=true;
  const permissions={applicationPage:true,categoryPage:true,applicationWrite:true,categoryWrite:true,categoryManage:true,runtimePages:true};
  const storage=new Map(),state={tenant:tenant.id,records:[],skynetConfig:{rules:[],nurtureTemplates:[],deliveryTemplates:[]}};
  const box={console,URL,Date,Math,crypto,TextEncoder,Uint8Array,
    localStorage:{getItem:key=>storage.get(key)??null,setItem(key,value){if(!writes)throw Error('disk');storage.set(key,String(value));}},
    DSession:{prefix:'test:',context:()=>actor,roleKey:c=>c.role,
      allowed:(page,c)=>c.role==='hq_admin' ? page==='PAGE-2220'?permissions.applicationPage:page==='PAGE-2006'?permissions.categoryPage:
        ['PAGE-2202','PAGE-2226','PAGE-2204'].includes(page)?permissions.runtimePages:true :
        permissions.runtimePages&&['PAGE-2202','PAGE-2226'].includes(page),
      canWrite:page=>actor.role==='hq_admin'&&(page==='PAGE-2220'?permissions.applicationWrite:page==='PAGE-2006'?permissions.categoryWrite:true),
      isGlobalAdministrator:()=>false,platformAuthority:()=>null},
    DOrganization:{tenants:()=>[tenant],brands:()=>[{id:'BRAND',name:'品牌'}]},
    DRolePermissions:{moduleEnabled:()=>true},DReview21:{state:()=>state},
    DSkynetConfig:{businessTypes:()=>[{value:'LEAD',label:'线索'},{value:'COLD',label:'冷线索'}],
      canManage:()=>actor.role==='hq_admin'&&permissions.categoryPage&&permissions.categoryManage}};
  box.window=box;vm.runInNewContext(source,box,{filename:'integration-applications.js'});
  const engine=box.DIntegrationApplications;
  const dep=(scenario='下发',number=1,patch={})=>({type:'externalDependency',tenantId:'TEN',
    recordId:'dep-00000000-0000-4000-8000-'+String(number).padStart(12,'0'),name:'系统 '+number,id:'APP-'+number,
    applicationScenario:scenario,interfaceName:'接口 '+number,interfaceUrl:'https://example.test/'+number,
    brandIds:['BRAND'],tenantIds:['TEN'],secretVerifier:'secret-'+number,updatedAt:'old-'+number,...patch});
  const seed=rows=>storage.set('test:system-dependencies-v1',JSON.stringify({version:1,wecomMigrated:true,rows}));
  const raw=()=>JSON.parse(storage.get('test:system-dependencies-v1')).rows;
  const update=(key,patch)=>seed(raw().map(row=>row.recordId===key?{...row,...patch}:row));
  const saveBindings=(bindings,categoryId='LEAD',expected)=>engine.saveScenarioBindings(actor,{tenantId:'TEN',categoryId,
    expected:expected??engine.scenarioBindings(actor,categoryId).revision,bindings});
  return {engine,admin,operator,storage,state,dep,seed,raw,update,saveBindings,box,permissions,set actor(value){actor=value;},set writes(value){writes=value;}};
}
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
await test('scenario directory filters exact purpose, current tenant, complete HTTP interface and duplicates',()=>{
  const h=harness(),a=h.dep();h.seed([a,h.dep('预评分',2),h.dep('下发',3,{tenantIds:['OTHER']}),h.dep('下发',4,{brandIds:['OTHER']}),
    h.dep('下发',5,{interfaceName:''}),h.dep('下发',6,{interfaceUrl:'javascript:alert(1)'}),h.dep('下发',7,{interfaceUrl:'https://user:password@example.test'}),h.dep('下发',8,{interfaceUrl:''})]);
  const directory=h.engine.scenarioApplications(h.admin,'下发');assert(directory.ok);assert.equal(directory.rows.length,1);assert.equal(directory.rows[0].id,a.recordId);
  const output=JSON.stringify(directory);assert(!output.includes(a.interfaceUrl));assert(!output.includes(a.secretVerifier));assert(!output.includes('secretVerifier'));
});
await test('authorized operator resolves configured systems without management-page permission',()=>{
  const h=harness(),a=h.dep();h.seed([a]);h.actor=h.operator;
  assert(h.engine.scenarioApplications(h.operator,'下发').ok);assert(h.engine.resolveScenarioApplication(h.operator,'下发',a.recordId).ok);
  assert(!h.engine.scenarioApplications(h.admin,'下发').ok);assert(!h.engine.scenarioApplications(h.operator,'下发',{tenantId:'OTHER'}).ok);
  const alien={...h.operator,scope:{...h.operator.scope,tenant:{...h.operator.scope.tenant,brandId:'OTHER'}}};assert(!h.engine.scenarioApplications(alien,'下发').ok);
});
await test('stable record identity ignores display renames while interface credentials and scope invalidate snapshots',()=>{
  const h=harness(),a=h.dep();h.seed([a]);const original=h.engine.resolveScenarioApplication(h.admin,'下发',a.recordId).application;
  h.update(a.recordId,{name:'改名',interfaceName:'接口改名',remarks:'备注',updatedAt:'later'});
  assert(h.engine.resolveScenarioApplication(h.admin,'下发',a.recordId,original).ok);
  for(const patch of [{interfaceUrl:'https://example.test/new'},{id:'NEW-APP'},{secretVerifier:'changed-secret'},
    {applicationScenario:'预评分'},{brandIds:['BRAND','EXTRA']},{tenantIds:['TEN','EXTRA']}]){
    h.seed([a]);h.update(a.recordId,patch);assert(!h.engine.resolveScenarioApplication(h.admin,'下发',a.recordId,original).ok);
  }
  h.seed([a]);assert(!h.engine.resolveScenarioApplication(h.admin,'下发',a.id).ok);
});
await test('category binding explicitly selects per-purpose application and never defaults to first or legacy preset',()=>{
  const h=harness(),pre=h.dep('预评分'),script=h.dep('优秀话术',2);h.seed([pre,script]);
  assert(!h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
  const saved=h.saveBindings({'预评分':pre.recordId,'优秀话术':script.recordId});assert(saved.ok,saved.message);
  assert.equal(saved.bindings['预评分'].id,pre.recordId);assert.equal(h.engine.resolveScenarioBinding(h.admin,'优秀话术','LEAD').application.id,script.recordId);
  assert(!h.engine.resolveScenarioBinding(h.admin,'预评分','COLD').ok);
  h.actor=h.operator;assert(h.engine.resolveScenarioBinding(h.operator,'预评分','LEAD').ok);assert(!h.saveBindings({'预评分':'','优秀话术':''}).ok);
});
await test('category administrators can bind existing applications without gaining application management permissions',async()=>{
  const h=harness(),pre=h.dep('预评分'),script=h.dep('优秀话术',2);h.seed([pre,script]);
  h.permissions.applicationPage=false;h.permissions.runtimePages=false;
  assert.equal(h.engine.canManage(h.admin),false);assert.equal(h.engine.canWriteDependencies(h.admin,'TEN'),false);
  assert.equal(h.engine.canWriteScenarioBindings(h.admin,'TEN'),true);
  const directory=h.engine.scenarioApplications(h.admin,'预评分');assert(directory.ok);assert.equal(directory.rows[0].id,pre.recordId);
  const before=h.storage.get('test:system-dependencies-v1');
  const saved=h.saveBindings({'预评分':pre.recordId,'优秀话术':script.recordId});assert(saved.ok,saved.message);
  assert.equal(h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').application.id,pre.recordId);
  assert.equal(h.engine.dependencies(h.admin,'TEN').ok,false);
  assert.equal((await h.engine.saveDependency(h.admin,{tenantId:'TEN',name:'越权新增'})).ok,false);
  assert.equal(h.engine.deleteDependency(h.admin,{tenantId:'TEN',key:pre.recordId,expected:pre.updatedAt}).ok,false);
  assert.equal(h.engine.save(h.admin,{tenantId:'TEN',type:'preRating',id:'NEW',name:'越权修改'}).ok,false);
  assert.equal(h.storage.get('test:system-dependencies-v1'),before);
});
await test('category binding permission still requires writable category authority and the exact live tenant session',()=>{
  const h=harness(),pre=h.dep('预评分');h.seed([pre]);h.permissions.applicationPage=false;h.permissions.runtimePages=false;
  const before=JSON.stringify([...h.storage]),bindings={'预评分':pre.recordId,'优秀话术':''};
  h.permissions.categoryWrite=false;assert.equal(h.engine.canWriteScenarioBindings(h.admin,'TEN'),false);
  assert(h.engine.scenarioApplications(h.admin,'预评分').ok);assert.equal(h.saveBindings(bindings).ok,false);
  h.permissions.categoryWrite=true;h.permissions.categoryManage=false;assert.equal(h.engine.canWriteScenarioBindings(h.admin,'TEN'),false);
  assert.equal(h.saveBindings(bindings).ok,false);h.permissions.categoryManage=true;
  assert.equal(h.engine.canWriteScenarioBindings(h.admin,'OTHER'),false);
  const stale={...h.admin,account:{id:'OLD'}};assert.equal(h.engine.canWriteScenarioBindings(stale,'TEN'),false);
  const alien={...h.admin,scope:{...h.admin.scope,tenant:{...h.admin.scope.tenant,brandId:'OTHER'}}};
  assert.equal(h.engine.canWriteScenarioBindings(alien,'TEN'),false);
  h.actor=h.operator;assert.equal(h.engine.canWriteScenarioBindings(h.operator,'TEN'),false);assert.equal(h.saveBindings(bindings).ok,false);
  assert.equal(JSON.stringify([...h.storage]),before);
});
await test('existing application administrators retain valid category-binding writes',()=>{
  const h=harness(),pre=h.dep('预评分');h.seed([pre]);h.permissions.categoryPage=false;h.permissions.categoryWrite=false;
  h.permissions.categoryManage=false;h.permissions.runtimePages=false;
  assert.equal(h.engine.canWriteDependencies(h.admin,'TEN'),true);assert.equal(h.engine.canWriteScenarioBindings(h.admin,'TEN'),true);
  assert(h.saveBindings({'预评分':pre.recordId,'优秀话术':''}).ok);
});
await test('category binding rejects wrong scenario, unknown category, stale revision and disk failure without writes',()=>{
  const h=harness(),pre=h.dep('预评分'),script=h.dep('优秀话术',2);h.seed([pre,script]);
  const bytes=()=>JSON.stringify([...h.storage]);const before=bytes();
  assert(!h.saveBindings({'预评分':script.recordId,'优秀话术':''}).ok);
  assert(!h.saveBindings({'预评分':pre.recordId,'优秀话术':''},'UNKNOWN').ok);
  assert(!h.saveBindings({'预评分':pre.recordId,'优秀话术':''},'LEAD','stale').ok);assert.equal(bytes(),before);
  h.writes=false;assert(!h.saveBindings({'预评分':pre.recordId,'优秀话术':''}).ok);assert.equal(bytes(),before);
});
await test('changed selected source invalidates category binding until explicit reselection',()=>{
  const h=harness(),pre=h.dep('预评分');h.seed([pre]);assert(h.saveBindings({'预评分':pre.recordId,'优秀话术':''}).ok);
  h.update(pre.recordId,{interfaceUrl:'https://example.test/new'});assert(!h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
  assert(h.saveBindings({'预评分':pre.recordId,'优秀话术':''}).ok);assert(h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
});
await test('references cover categories, delivery templates, direct delivery, WeCom strategies and agents',()=>{
  const h=harness(),a=h.dep('预评分');h.seed([a,{type:'leadRating',tenantId:'TEN',name:'Agent',id:'AGENT',enabled:true,interfaceKey:a.recordId}]);
  assert(h.saveBindings({'预评分':a.recordId,'优秀话术':''}).ok);
  h.state.skynetConfig.deliveryTemplates.push({isCurrent:true,name:'下发模板',handlingByKind:{intent:{deliveryTargetType:'externalSystem',application:{id:a.recordId}}}});
  h.state.skynetConfig.nurtureTemplates.push({isCurrent:true,name:'培育',rules:[{name:'直发',directDeliveryTargetType:'externalSystem',directDeliveryApplication:{id:a.recordId},
    children:[{name:'企微',wecomApplication:{id:a.recordId}}]}]});
  const impact=h.engine.dependencyReferences(h.admin,'TEN',a.recordId);assert(impact.ok);assert.equal(impact.rows.length,5);
  const before=h.storage.get('test:system-dependencies-v1');const deleted=h.engine.deleteDependency(h.admin,{tenantId:'TEN',key:a.recordId,expected:a.updatedAt});
  assert(!deleted.ok);assert.equal(h.storage.get('test:system-dependencies-v1'),before);
});
await test('referenced important edits require impact confirmation and leave older bindings unavailable',async()=>{
  const h=harness(),a=h.dep('预评分');h.seed([a]);assert(h.saveBindings({'预评分':a.recordId,'优秀话术':''}).ok);
  const input={tenantId:'TEN',key:a.recordId,expected:a.updatedAt,name:a.name,id:a.id,interfaceName:a.interfaceName,
    interfaceUrl:'https://example.test/new',applicationScenario:'预评分',brandIds:['BRAND'],tenantIds:['TEN']};
  const before=h.storage.get('test:system-dependencies-v1');const pending=await h.engine.saveDependency(h.admin,input);
  assert.equal(pending.requiresConfirmation,true);assert.equal(pending.references.length,1);assert.equal(h.storage.get('test:system-dependencies-v1'),before);
  assert((await h.engine.saveDependency(h.admin,{...input,confirmReferences:true})).ok);assert(!h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
});
await test('display-only edits preserve the saved connection revision and need no impact confirmation',async()=>{
  const h=harness(),a=h.dep('预评分');h.seed([a]);assert(h.saveBindings({'预评分':a.recordId,'优秀话术':''}).ok);
  const edited=await h.engine.saveDependency(h.admin,{tenantId:'TEN',key:a.recordId,expected:a.updatedAt,name:'重命名',id:a.id,
    interfaceName:'接口显示名变化',interfaceUrl:a.interfaceUrl,applicationScenario:'预评分',brandIds:['BRAND'],tenantIds:['TEN']});
  assert(edited.ok,edited.message);assert(h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
});
await test('call log uses scoped metadata and strips credentials, URL and unsupported payload fields',()=>{
  const h=harness(),a=h.dep();h.seed([a]);h.actor=h.operator;const selected=h.engine.resolveScenarioApplication(h.operator,'下发',a.recordId).application;
  const result=h.engine.recordScenarioCall(h.operator,{scenario:'下发',applicationId:a.recordId,connectionKey:selected.connectionKey,
    operation:'下发',taskId:'TASK',roundId:'ROUND',status:'success',message:'结果来自 https://example.test/secret',
    appSecret:'DO-NOT-STORE',secretVerifier:'DO-NOT-STORE',request:{phone:'DO-NOT-STORE'}});
  assert(result.ok,result.message);const listed=h.engine.scenarioCalls(h.operator);assert(listed.ok);assert.equal(listed.rows.length,1);
  const json=JSON.stringify(listed);assert(!json.includes('https://'));assert(!json.includes('DO-NOT-STORE'));assert.equal(listed.rows[0].accountId,h.operator.account.id);
  h.actor=h.admin;assert.equal(h.engine.scenarioCalls(h.admin).rows.length,1);
});
await test('call log rejects fake success on invalid application and reports persistence failure',()=>{
  const h=harness(),a=h.dep();h.seed([a]);const input={scenario:'下发',applicationId:a.recordId,connectionKey:'old',operation:'推送',status:'success'};
  assert(!h.engine.recordScenarioCall(h.admin,input).ok);h.writes=false;
  assert(!h.engine.recordScenarioCall(h.admin,{...input,connectionKey:undefined,status:'failure'}).ok);
});
await test('manager call history merges transaction-owned task traces and deduplicates stable call IDs',()=>{
  const h=harness(),a=h.dep();h.seed([a]);const input={callId:'same',scenario:'下发',applicationId:a.recordId,operation:'下发',status:'success',taskId:'TASK',roundId:'ROUND'};
  assert(h.engine.recordScenarioCall(h.admin,input).ok);
  h.state.records.push({tenant:'TEN',brandId:'BRAND',skynet:{scenarioCalls:[{...input,at:'2026-11-25T00:00:00Z'},{...input,callId:'embedded',status:'failure'}]}});
  assert.equal(h.engine.scenarioCalls(h.admin).rows.length,2);
});
await test('in-flight task snapshots and bound historical templates remain protected after current configurations release references',()=>{
  const h=harness(),a=h.dep();h.seed([a]);
  const snapshots=[{delivery:{target:{application:{id:a.recordId}}}},
    {delivery:{directDeliveryTarget:{application:{id:a.recordId}}}},
    {directDeliveryTarget:{application:{id:a.recordId}}},{processing:{wecomApplication:{id:a.recordId}}},{wecom:{application:{id:a.recordId}}}];
  h.state.records=snapshots.map((skynet,index)=>({tenant:'TEN',brandId:'BRAND',taskId:'TASK-'+index,taskStatus:'待处理',skynet}));
  h.state.skynetConfig.deliveryTemplates=[{id:'D',version:'1.0',isCurrent:false,deliveryTargetType:'externalSystem',deliveryTargetId:a.recordId},
    {id:'D',version:'1.1',isCurrent:true,deliveryTargetType:'internalTenant'}];
  h.state.records.push({tenant:'TEN',brandId:'BRAND',taskId:'OLD-BOUND',taskStatus:'待办理',skynet:{deliveryTemplateId:'D',deliveryTemplateVersion:'1.0'}});
  const closed={tenant:'TEN',brandId:'BRAND',taskId:'CLOSED',taskStatus:'已结束',skynet:{wecom:{application:{id:a.recordId}}}};
  h.state.records.push(closed);
  const refs=h.engine.dependencyReferences(h.admin,'TEN',a.recordId);assert(refs.ok);assert.equal(refs.rows.length,6);assert(refs.rows.every(row=>row.kind==='在途任务'));
  assert(!h.engine.deleteDependency(h.admin,{tenantId:'TEN',key:a.recordId,expected:a.updatedAt}).ok);
  h.state.records=h.state.records.map(task=>({...task,taskStatus:'已结束'}));
  assert.equal(h.engine.dependencyReferences(h.admin,'TEN',a.recordId).rows.length,0);
  assert(h.engine.deleteDependency(h.admin,{tenantId:'TEN',key:a.recordId,expected:a.updatedAt}).ok);
});
await test('operator task call visibility follows actual owned account seats rather than the shared state seatId',()=>{
  const h=harness(),a=h.dep();h.seed([a]);h.actor=h.operator;
  h.state.seatId='OTHER-SEAT';h.state.seats=[{id:'OWN-SEAT',tenant:'TEN',brandId:'BRAND',accountId:h.operator.account.id,enabled:true},
    {id:'OTHER-SEAT',tenant:'TEN',brandId:'BRAND',accountId:'OTHER',enabled:true}];
  const call={scenario:'下发',applicationId:a.recordId,operation:'下发',status:'success'};
  h.state.records=[{tenant:'TEN',brandId:'BRAND',ownerId:'OWN-SEAT',skynet:{scenarioCalls:[{...call,callId:'OWN'}]}},
    {tenant:'TEN',brandId:'BRAND',ownerId:'OTHER-SEAT',skynet:{scenarioCalls:[{...call,callId:'OTHER'}]}}];
  const listed=h.engine.scenarioCalls(h.operator);assert(listed.ok);assert.equal(listed.rows.length,1);assert.equal(listed.rows[0].callId,'OWN');
});
await test('legacy generic dependency save cannot bypass confirmation for referenced identity or scope changes',()=>{
  const h=harness();h.seed([{type:'preRating',tenantId:'TEN',name:'预评分系统',id:'OLD-APP',
    interfaceName:'评分',interfaceUrl:'https://example.test/pre',brandIds:['BRAND'],tenantIds:['TEN'],updatedAt:'old'}]);
  assert(h.saveBindings({'预评分':'preRating','优秀话术':''}).ok);
  const input={tenantId:'TEN',type:'preRating',id:'NEW-APP',name:'预评分系统',expected:'old'};
  const before=h.storage.get('test:system-dependencies-v1'),pending=h.engine.save(h.admin,input);
  assert.equal(pending.requiresConfirmation,true);assert(pending.references.length>0);assert.equal(h.storage.get('test:system-dependencies-v1'),before);
  assert(h.engine.save(h.admin,{...input,confirmReferences:true}).ok);assert(!h.engine.resolveScenarioBinding(h.admin,'预评分','LEAD').ok);
  const unused=harness();unused.seed([{type:'wecom',tenantId:'TEN',name:'企微应用',id:'OLD',updatedAt:'old'}]);
  assert(unused.engine.save(unused.admin,{tenantId:'TEN',type:'wecom',id:'NEW',name:'企微应用',expected:'old'}).ok);
});
await test('manager call history merges committed external receipt evidence without duplicating task traces',()=>{
  const h=harness(),a=h.dep();h.seed([a]);const call={callId:'receipt',scenario:'下发',applicationId:a.recordId,
    operation:'外部下发回执',taskId:'TASK',roundId:'ROUND',status:'success',at:'2026-11-25T01:00:00Z'};
  h.box.DSkynetDeliveryRecords={canView:()=>true,list:()=>({rows:[{senderTenantId:'TEN',scenarioCalls:[call]},
    {senderTenantId:'OTHER',scenarioCalls:[{...call,callId:'other'}]}]})};
  h.state.records=[{tenant:'TEN',brandId:'BRAND',skynet:{scenarioCalls:[call]}}];
  const listed=h.engine.scenarioCalls(h.admin);assert(listed.ok);assert.equal(listed.rows.length,1);assert.equal(listed.rows[0].callId,'receipt');
  h.state.records=[];h.box.DSkynetDeliveryRecords={canView:()=>false,list:()=>{throw Error('must not read inaccessible ledger');}};
  assert.equal(h.engine.scenarioCalls(h.admin).rows.length,0);
});
console.log('\n'+passed+' scenario application checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
