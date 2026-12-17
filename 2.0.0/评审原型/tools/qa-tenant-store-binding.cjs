'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const clone=value=>JSON.parse(JSON.stringify(value));
const source=fs.readFileSync(path.join(__dirname,'../base/js/components/organization-store.js'),'utf8');
let passed=0;
function harness({code='',otherCode='',bound=false,retiredMockOrganization,syntheticLegacy}={}) {
 const grant={id:'PLATFORM',role:'super',brandIds:['BRAND','OTHER'],tenantIds:['HQ','S1','S2','OTHER'],permissions:['tenant.create','tenant.update','tenant.brand','module.open'],pages:[]};
 const ctx={account:{id:'ACC-SUPER-001'},role:'super',scope:{kind:'tenant',id:'HQ',tenant:{id:'HQ',brandId:'BRAND',enabled:true},grant}};
 let actor=ctx,writable=true,writeFails=false,proofValid=true,expireSecond=false,resolutions=0;
 const history=new Map(),storage=new Map();
 const externalSource={dictionaryId:'STORE-INTERFACE',capabilityId:'store-codes',brandId:'BRAND',tenantId:'HQ',sourceVersion:'v1'};
 const binding={externalStoreCode:code,storeName:'来源门店',externalSource:clone(externalSource),boundAt:'before'};
 const seed={retiredMockOrganization,syntheticLegacy,brands:[{id:'BRAND',name:'当前品牌'},{id:'OTHER',name:'其他品牌'}],accounts:[{id:'ACC-SUPER-001',enabled:true,name:'管理员',platform:clone(grant)},
  {id:'DEMO-AI-PLATFORM',enabled:true,name:'固定演示'}],tenants:[
   {id:'HQ',name:'总部',brandId:'BRAND',organization:'总部',enabled:true,modules:{cloud:true},storeCode:''},
   {id:'S1',name:'门店一',brandId:'BRAND',organization:'门店',enabled:true,modules:{cloud:true},storeCode:code,...(bound?{storeBinding:binding}:{})},
   {id:'S2',name:'门店二',brandId:'BRAND',organization:'门店',enabled:true,modules:{cloud:true},storeCode:otherCode},
   {id:'OTHER',name:'异品牌门店',brandId:'OTHER',organization:'门店',enabled:true,modules:{cloud:true},storeCode:'0012'}]};
 const session={prefix:'qa:',context:()=>actor,roleKey:c=>c.role,can:()=>writable,isGlobalAdministrator:c=>c.role==='super',platformAuthority:()=>grant,
  isPlatformContext:()=>true,allowed:()=>true};
 const item={code:'0012',name:'接口真实门店'};
 const box={console,Date,Math,DSeed:seed,DSession:session,DRolePermissions:{moduleEnabled:()=>true},DListOrder:{rows:rows=>rows},
  localStorage:{getItem:key=>storage.get(key)??null,setItem(key,value){if(writeFails)throw Error('disk');storage.set(key,String(value));}},
  DFoundationDealerSource:{resolve(context,selection){resolutions++;if(!proofValid||expireSecond&&resolutions>1||context.account.id!==ctx.account.id||
   context.scope.id!=='HQ'||selection?.proof!=='VALID'||selection.code!==item.code)return {ok:false,message:'来源凭据已失效'};
   return {ok:true,item:clone(item),reference:{externalStoreCode:item.code,externalSource:clone(externalSource)}};}}};
 box.window=box;vm.runInNewContext(source,box,{filename:'organization-store.js'});assert(box.DOrganization,box.DOrganizationError?.message);
 const engine=box.DOrganization;
 engine.setIntegrationResolver((kind,id)=>kind==='bindings'?{known:true,value:[]}:
  kind==='history'?{known:true,value:history.get(id)??false}:kind==='binding'?{known:true,value:null}:{known:false});
 const tenant=()=>engine.snapshot().tenants.find(row=>row.id==='S1');
 const save=(patch={},request)=>engine.saveTenant({id:'S1',name:tenant().name,expectedStamp:engine.tenantInfo('S1').stamp,...patch},request);
 const bytes=()=>storage.get(engine.key)??null;
 function patchTenant(id,patch){const data=storage.has(engine.key)?JSON.parse(storage.get(engine.key)):engine.snapshot();data.tenants=data.tenants.map(row=>row.id===id?{...row,...patch}:row);storage.set(engine.key,JSON.stringify(data));engine.load();}
 return {engine,box,seed,ctx,item,externalSource,history,storage,tenant,save,bytes,patchTenant,
  set writable(value){writable=value;},set writeFails(value){writeFails=value;},set proofValid(value){proofValid=value;},set expireSecond(value){expireSecond=value;},set actor(value){actor=value;}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('retired fixtures do not return from seeds or stored snapshots, while other data survives',()=>{
 const retiredTenant={id:'SYN-LEGACY-TEN-A',name:'旧验收目录',brandId:'BRAND',organization:'门店',enabled:true,
  modules:{cloud:true},storeCode:'TEST-CODE'};
 const retiredAccount={id:'SYN-LEGACY-ADMIN',enabled:true,memberships:[{tenantId:retiredTenant.id}]};
 const retainedAccount={id:'SYN-OTHER-TEST',enabled:true,memberships:[{tenantId:'S1'}]};
 const h=harness({retiredMockOrganization:{tenantIds:[retiredTenant.id],accountIds:[retiredAccount.id]},
  syntheticLegacy:{tenants:[retiredTenant],accounts:[retiredAccount,retainedAccount]}});
 const initial=h.engine.snapshot();
 assert(!initial.tenants.some(row=>row.id===retiredTenant.id));
 assert(!initial.accounts.some(row=>row.id===retiredAccount.id));
 assert(initial.accounts.some(row=>row.id===retainedAccount.id));
 const stored=clone(initial);
 stored.tenants.push(retiredTenant);
 stored.accounts.push(retiredAccount);
 stored.accounts.find(row=>row.id===retainedAccount.id).memberships.push({tenantId:retiredTenant.id});
 stored.accounts.find(row=>row.id==='ACC-SUPER-001').platform.tenantIds.push(retiredTenant.id);
 stored.audit.push({objectId:retiredTenant.id,kind:'历史验收'});
 const old=JSON.stringify(stored);
 h.storage.set(h.engine.key,old);
 assert.equal(h.engine.resolveIntentStoreTenant('TEST-CODE').status,'missing');
 h.writeFails=true;
 assert(!h.engine.load().tenants.some(row=>row.id===retiredTenant.id));
 assert.equal(h.bytes(),old);
 h.writeFails=false;
 h.engine.load();
 const updated=JSON.parse(h.bytes());
 assert.deepEqual(updated.tenants,clone(initial.tenants));
 assert.deepEqual(updated.accounts,clone(initial.accounts));
 assert.deepEqual(updated.audit,stored.audit);
 assert.equal(updated.revision,stored.revision+1);
 const once=h.bytes();
 h.engine.load();
 assert.equal(h.bytes(),once);
});
test('verified source selection preserves leading zeros and ignores forged DOM identity',()=>{
 const h=harness();assert.equal(h.save({storeSelection:{proof:'VALID',code:'0012'},storeCode:'FORGED'}).status,'success');
 assert.equal(h.tenant().storeCode,'0012');assert.equal(h.tenant().storeBinding.storeName,'接口真实门店');assert.equal(h.tenant().storeBinding.externalSource.dictionaryId,'STORE-INTERFACE');
 const match=h.engine.resolveIntentStoreTenant({storeCode:'0012',brandId:'BRAND',capabilityId:'store-codes'});
 assert.equal(match.status,'available');assert.equal(match.tenant.id,'S1');assert.equal(match.tenant.storeCode,'0012');assert.equal(match.match.tenantId,'S1');assert(match.match.bindingRevision);
 const audit=h.engine.snapshot().audit.at(-1);assert(audit.changedFields.includes('storeBinding'));
});
test('direct code changes and raw relationship payloads cannot bypass verified selection',()=>{
 const h=harness(),before=h.bytes();assert.throws(()=>h.save({storeCode:'0012'}),/选择|填写/);assert.equal(h.bytes(),before);
 assert.throws(()=>h.save({storeBinding:{externalStoreCode:'0012'}}),/有效门店/);assert.equal(h.bytes(),before);
});
test('basic edits preserve legacy code and relationship without querying a new source',()=>{
 const h=harness({code:'0012',bound:true}),old=clone(h.tenant().storeBinding);h.proofValid=false;
 assert.equal(h.save({name:'新名称',storeCode:'0012'}).status,'success');assert.equal(h.tenant().name,'新名称');assert.deepEqual(clone(h.tenant().storeBinding),old);
});
test('stale source proofs and source changes immediately before commit leave storage untouched',()=>{
 for(const second of [false,true]){const h=harness(),before=h.bytes();if(second)h.expireSecond=true;else h.proofValid=false;
  assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/失效|变化/);assert.equal(h.bytes(),before);assert.equal(h.tenant().storeCode,'');}
});
test('same-brand duplicate codes reject while a code in another brand is independent',()=>{
 const h=harness({otherCode:'0012'}),before=h.bytes();assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/已有门店/);assert.equal(h.bytes(),before);
 const other=harness();assert.equal(other.save({storeSelection:{proof:'VALID',code:'0012'}}).status,'success');
});
test('cross-brand source identities and stale tenant stamps reject atomically',()=>{
 const h=harness(),before=h.bytes();h.externalSource.brandId='OTHER';assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/品牌|来源/);assert.equal(h.bytes(),before);
 h.externalSource.brandId='BRAND';assert.throws(()=>h.save({expectedStamp:'stale',storeSelection:{proof:'VALID',code:'0012'}}),/更新/);assert.equal(h.bytes(),before);
});
test('business history or unknown historical references prevent changing an existing identity',()=>{
 const h=harness({code:'OLD'}),before=h.bytes();h.history.set('S1',true);assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/已有业务|历史引用/);assert.equal(h.bytes(),before);
});
test('unmapped duplicate disabled and cloud-unavailable receivers return distinct safe outcomes',()=>{
 const h=harness({code:'0012'});assert.equal(h.engine.resolveIntentStoreTenant('0012').tenant.id,'S1');assert.equal(h.engine.resolveIntentStoreTenant('MISSING').status,'missing');
 h.patchTenant('S2',{storeCode:'0012'});assert.equal(h.engine.resolveIntentStoreTenant('0012').status,'ambiguous');h.patchTenant('S2',{storeCode:''});
 h.patchTenant('S1',{enabled:false});assert.equal(h.engine.resolveIntentStoreTenant('0012').status,'unavailable');h.patchTenant('S1',{enabled:true,modules:{cloud:false}});assert.equal(h.engine.resolveIntentStoreTenant('0012').status,'unavailable');
});
test('explicit incompatible source namespaces never match by coincidentally equal store code',()=>{
 const h=harness({code:'0012',bound:true});assert.equal(h.engine.resolveIntentStoreTenant({storeCode:'0012',brandId:'OTHER'}).status,'unavailable');
 assert.equal(h.engine.resolveIntentStoreTenant({storeCode:'0012',capabilityId:'OTHER-CODES'}).status,'unavailable');
 assert.equal(h.engine.resolveIntentStoreTenant({storeCode:'0012',sourceId:'OTHER-INTERFACE'}).status,'unavailable');
 assert.equal(h.engine.resolveIntentStoreTenant({storeCode:'0012',sourceId:'SECOND-INTERFACE',capabilityId:'store-codes'}).status,'available');
});
test('permission loss and storage failure do not register a new tenant mapping',()=>{
 const h=harness(),before=h.bytes();h.writable=false;assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/没有/);assert.equal(h.bytes(),before);
 h.writable=true;h.writeFails=true;assert.throws(()=>h.save({storeSelection:{proof:'VALID',code:'0012'}}),/未提交/);assert.equal(h.bytes(),before);assert.equal(h.tenant().storeCode,'');
});
test('store senders cannot resolve another store instead of the same-brand headquarters',()=>{
 const h=harness({code:'0012'});h.actor={...h.ctx,scope:{...h.ctx.scope,id:'S1',tenant:{id:'S1',brandId:'BRAND',enabled:true}}};assert.match(h.engine.resolveIntentStoreTenant('0012').reason,/仅可向同品牌总部/);
});
test('display-only tenant or store-name changes preserve matching identity while configuration changes alter it',()=>{
 const h=harness({code:'0012',bound:true}),before=h.engine.resolveIntentStoreTenant('0012').match.bindingRevision;
 h.save({name:'租户改名'});assert.equal(h.engine.resolveIntentStoreTenant('0012').match.bindingRevision,before);
 h.patchTenant('S1',{storeBinding:{...h.tenant().storeBinding,storeName:'门店改名'}});assert.equal(h.engine.resolveIntentStoreTenant('0012').match.bindingRevision,before);
 h.patchTenant('S1',{storeBinding:{...h.tenant().storeBinding,externalSource:{...h.externalSource,sourceVersion:'v2'}}});assert.notEqual(h.engine.resolveIntentStoreTenant('0012').match.bindingRevision,before);
});
console.log('\n'+passed+' tenant/dealer binding checks passed.');
