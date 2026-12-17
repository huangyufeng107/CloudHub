'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),outer={};
vm.runInNewContext(fs.readFileSync(path.join(root,'base/js/modules/cloud.bundle.js'),'utf8'),{window:outer});
vm.runInNewContext(fs.readFileSync(path.join(root,'js/fetch-dictionary-brand-scope.js'),'utf8'),{window:outer});
const scripts=[...outer.DNativeModules.cloud.html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]);
const modelCode=scripts.find(code=>code.includes('root.BusinessData = Object.freeze'));
const usageCode=scripts.find(code=>code.includes('root.BusinessConfigurationUsage=Object.freeze'));
const pageCode=scripts.find(code=>code.includes("root.Pages['business-data-dictionary']={"));
const appStateCode=scripts.find(code=>code.includes("permission === 'business.dictionary'"));
for(const code of [modelCode,usageCode,pageCode])assert(code);
const key='business-data-dictionary-v111-current',clone=value=>JSON.parse(JSON.stringify(value));
function harness() {
  const tenants=[{id:'HQ',tenantId:'HQ',enterpriseId:'E1',brandId:'BRAND-NISSAN',name:'日产总部',enabled:true},
    {id:'SHOP',tenantId:'SHOP',enterpriseId:'E2',brandId:'BRAND-NISSAN',name:'日产门店',enabled:true},
    {id:'OTHER',tenantId:'OTHER',enterpriseId:'E3',brandId:'BRAND-OTHER',name:'其他品牌门店',enabled:true}];
  let actor='admin',owner=tenants[0],readOnly=false,writeFailure=false,getHook=null,sets=0;
  const stores=new Map(),session=new Map(),layers=new Map(),events=[];
  const context=()=>({account:{id:actor},scope:{kind:'tenant',id:owner.id,tenant:{...owner},grant:{role:actor==='ops'?'operator':'admin'}}});
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const box={console,Date,Math,structuredClone,crypto:{randomUUID:()=>String(++harness.serial)},
    setTimeout:fn=>{fn();return 1;},CustomEvent:class {constructor(type,input){this.type=type;this.detail=input.detail;}},
    localStorage:{getItem(k){if(getHook)getHook(k,stores);return stores.get(k)??null;},setItem(k,value){sets++;if(writeFailure)throw Error('quota');stores.set(k,String(value));},removeItem:k=>stores.delete(k)},
    sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,value)=>session.set(k,String(value)),removeItem:k=>session.delete(k)},
    parent:{DSession:{context,roleKey:()=>actor==='ops'?'hq_ops':owner.id==='SHOP'?'store_admin':'hq_admin',allowed:()=>actor!=='ops',canWrite:()=>actor!=='ops'&&!readOnly},
      DOrganization:{tenants:()=>tenants,brands:()=>[{id:'BRAND-NISSAN',name:'东风日产'},{id:'BRAND-OTHER',name:'其他品牌'}]}},
    AppState:{get:()=>({accountId:actor,sessionId:'SESSION',tenantId:owner.id,enterpriseId:owner.enterpriseId,activeDomain:'CLOUD_CONTACT_CENTER'}),
      effectiveAccess:()=>({valid:true,roleCode:actor==='ops'?'OPERATOR':'ADMIN'}),isReady:()=>true,isSuper:()=>false,
      canMenu:()=>true,authorizeObject:(_permission,row)=>row.tenantId===owner.id},
    HistorySnapshot:{read_only:false},DNativeContext:{context:context()},
    CloudCallData:{tenants:tenants.map(row=>({...row,status:'启用',capabilitySet:['CLOUD_CONTACT_CENTER']})),
      instances:tenants.map(row=>({enterpriseId:row.enterpriseId,status:'RUNNING'})),calls:[],tasks:[],predictiveTasks:[],ivrTasks:[]},
    CustomerBusiness:{storageKey:'customer-business-config-v111-current',storageVersion:1,canManage:()=>actor!=='ops'&&!readOnly,
      canManageBrand:id=>actor!=='ops'&&!readOnly&&id===owner.brandId,tenants:()=>tenants,
      categoryFieldRefs:row=>row.fields||[],canonicalType:id=>id,catalog:()=>({ok:true,fields:[],rows:[]}),
      brandScope:id=>({ok:true,scope:{brandId:id,tenantId:tenants.find(row=>row.brandId===id).id,enterpriseId:tenants.find(row=>row.brandId===id).enterpriseId}})},
    DUnifiedCategories:{canonical:id=>id},DListOrder:{rows:rows=>rows},addEventListener:()=>{},dispatchEvent:event=>events.push(event),
    document:{getElementById:id=>layers.get(id)||null,querySelector:()=>null},showToast:()=>{},
    PlatformUI:{escape:esc,pageHeader:(title,description)=>'<h1>'+esc(title)+'</h1><p>'+esc(description)+'</p>',
      closeLayer:id=>layers.delete(id),openLayer:(id,html)=>{layers.set(id,html);},pagination:()=>'',status:esc,
      toolbar:(left,right)=>left+right,table:(cols,rows)=>'<table><thead>'+cols.map(col=>'<th>'+esc(col.label)+'</th>').join('')+'</thead><tbody>'+rows.map(row=>'<tr>'+cols.map(col=>'<td>'+(col.render?col.render(row[col.key],row):esc(row[col.key]))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}};
  box.window=box;const scope=vm.createContext(box);
  vm.runInContext(modelCode,scope,{filename:'native-BusinessData.js'});
  vm.runInContext(usageCode,scope,{filename:'native-BusinessConfigurationUsage.js'});
  vm.runInContext(pageCode,scope,{filename:'native-dictionary-page.js'});
  const model=box.BusinessData,page=box.Pages['business-data-dictionary'];
  const entry=(id='d-shared',patch={})=>({id,name:'接口 '+id,capabilityId:'series',tenantIds:['HQ','SHOP'],enabled:true,
    sourceRevision:4,tenantRevisions:{HQ:2,SHOP:3},params:{stable:'value'},...patch});
  const seed=(entries,patch={})=>stores.set(key,JSON.stringify({version:1,revision:10,entries,...patch}));
  const raw=()=>JSON.parse(stores.get(key));
  function switchTo(id,role='admin'){owner=tenants.find(row=>row.id===id);actor=role;box.DNativeContext.context=context();}
  return {model,page,box,entry,seed,raw,stores,layers,events,switchTo,get sets(){return sets;},
    set readonly(value){readOnly=value;},set writeFailure(value){writeFailure=value;},set getHook(value){getHook=value;}};
}
harness.serial=0;let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
(async()=>{
  await test('actual native AppState.canMenu executes the adapted dictionary branch without an undefined closure name',()=>{
    const storage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
    const box={console,Date,Math,JSON,structuredClone,sessionStorage:storage,localStorage:storage,
      CloudCallData:{accounts:[],memberships:[],tenants:[],instances:[],demoProfiles:[]},applyDOrganizationIdentity:()=>{},
      document:{addEventListener:()=>{},getElementById:()=>null,querySelector:()=>null},addEventListener:()=>{},
      DResourceAccess:{active:()=>false},BusinessData:{canRead:()=>true}};box.window=box;
    vm.runInNewContext(appStateCode,box,{filename:'actual-native-AppState.js'});
    assert.equal(box.AppState.canMenu('business.dictionary'),true);box.BusinessData.canRead=()=>false;
    assert.equal(box.AppState.canMenu('business.dictionary'),false);delete box.BusinessData;
    assert.equal(box.AppState.canMenu('business.dictionary'),false);
  });
  await test('legacy shared and own entries migrate once to Nissan with stable ids and parameters',()=>{
    const h=harness(),a=h.entry(),b=h.entry('d-own',{tenantIds:['HQ']});h.seed([a,b]);
    const state=h.model.catalogState();assert(state.ok,state.message);assert.equal(state.entries.length,2);const raw=h.raw();assert.equal(raw.revision,11);assert.equal(raw.brandScopeMigrationVersion,2);
    for(const row of raw.entries){assert.equal(row.brandId,'BRAND-NISSAN');assert.deepEqual(row.tenantIds,[]);assert.deepEqual(row.tenantRevisions,{});assert.equal(row.sourceRevision,5);assert.deepEqual(row.params,{stable:'value'});}
    const bytes=h.stores.get(key),sets=h.sets;assert(h.model.catalogState().ok);assert.equal(h.stores.get(key),bytes);assert.equal(h.sets,sets);assert.deepEqual(raw.entries.map(row=>row.id),['d-shared','d-own']);
  });
  await test('explicit other brand entries are not reassigned, cleaned or exposed to Nissan',()=>{
    const h=harness(),foreign=h.entry('d-other',{brandId:'BRAND-OTHER',tenantIds:['OTHER']});h.seed([h.entry(),foreign]);
    assert.equal(h.model.entries().length,1);assert.equal(h.model.entry('d-other'),null);assert.deepEqual(h.raw().entries.find(row=>row.id==='d-other'),foreign);
    assert.equal(h.model.available('d-other',{tenantId:'HQ',enterpriseId:'E1'}),false);assert.equal(h.model.sourceVersion('d-other',{tenantId:'HQ',enterpriseId:'E1'}),'');
  });
  await test('malformed explicit or candidate brand metadata fails without writing the original bytes',()=>{
    for(const patch of [{brandId:0},{brandId:{}},{brandId:null},{ownerBrandId:{}},{sourceBrandId:10}]){
      const h=harness();h.seed([h.entry('d-bad',patch)]);const before=h.stores.get(key);assert.equal(h.model.catalogState().ok,false);assert.equal(h.stores.get(key),before);assert.equal(h.sets,0);
    }
  });
  await test('migration write failure preserves original storage and retries truthfully',()=>{
    const h=harness();h.seed([h.entry()]);const before=h.stores.get(key);h.writeFailure=true;assert.equal(h.model.catalogState().ok,false);assert.equal(h.stores.get(key),before);
    h.writeFailure=false;assert(h.model.catalogState().ok);assert.equal(h.raw().entries[0].id,'d-shared');
  });
  await test('migration refuses version-counter overflow before writing invalid storage',()=>{
    for(const [entryPatch,bucketPatch] of [[{sourceRevision:Number.MAX_SAFE_INTEGER},{}],[{},{revision:Number.MAX_SAFE_INTEGER}]]){
      const h=harness();h.seed([h.entry('d-overflow',entryPatch)],bucketPatch);const before=h.stores.get(key);
      assert.equal(h.model.catalogState().ok,false);assert.equal(h.stores.get(key),before);assert.equal(h.sets,0);
    }
  });
  await test('migration CAS cannot overwrite a concurrent dictionary version',()=>{
    const h=harness();h.seed([h.entry()]);let reads=0;h.getHook=(k,store)=>{if(k===key && ++reads===2){const value=JSON.parse(store.get(key));value.revision=99;store.set(key,JSON.stringify(value));}};
    assert.equal(h.model.catalogState().ok,false);assert.equal(h.raw().revision,99);assert.equal(h.raw().brandScopeMigrationVersion,undefined);
  });
  await test('same-brand headquarters and store admins can edit old shared entries without grants',()=>{
    const h=harness();h.seed([h.entry()]);assert(h.model.canEdit('d-shared'));const renamed=h.model.rename('d-shared','品牌接口');assert(renamed.ok,renamed.message);
    h.switchTo('SHOP');assert(h.model.canEdit('d-shared'));assert(h.model.rename('d-shared','门店管理员可维护').ok);assert.equal(h.model.canGrant(),false);
  });
  await test('new entries belong to the current real brand and never inherit user-supplied tenant grants',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();const created=h.model.create({name:'新增日产接口',capabilityId:'stores'});assert(created.ok,created.message);assert.equal(created.row.brandId,'BRAND-NISSAN');assert.deepEqual(clone(created.row.tenantIds),[]);
    h.switchTo('OTHER');const other=h.model.create({name:'新增其他品牌接口',capabilityId:'series'});assert(other.ok,other.message);assert.equal(other.row.brandId,'BRAND-OTHER');assert.equal(h.model.entry('d-shared'),null);
    assert(!h.model.create({name:'越品牌创建',capabilityId:'series',brandId:'BRAND-NISSAN'}).ok);
  });
  await test('retired setTenants and update tenantIds cannot restore authorization controls',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();const before=h.stores.get(key);
    assert(!h.model.setTenants('d-shared',['OTHER']).ok);assert(!h.model.update('d-shared',{tenantIds:['OTHER']}).ok);assert.equal(h.stores.get(key),before);
  });
  await test('operators may query an enabled same-brand source but cannot create update disable or delete',async()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();h.switchTo('SHOP','ops');const scope={tenantId:'SHOP',enterpriseId:'E2'};
    assert.equal(h.model.canManage(),false);assert.equal(h.model.available('d-shared',scope),true);assert(h.model.entry('d-shared'));
    const result=await h.model.queryOptions('d-shared',{},scope);assert(result.ok);assert(result.items.length>0);
    const before=h.stores.get(key);assert(!h.model.create({name:'越权',capabilityId:'series'}).ok);assert(!h.model.rename('d-shared','越权').ok);assert(!h.model.setEnabled('d-shared',false).ok);assert(!h.model.remove('d-shared').ok);assert.equal(h.stores.get(key),before);
  });
  await test('readonly field admins can view and inspect but cannot mutate',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();h.readonly=true;assert.equal(h.model.canRead(),true);assert.equal(h.model.canManage(),false);assert(!h.model.setEnabled('d-shared',false).ok);
    const view=h.page.render();assert(view.includes('当前账号只读'));assert(!view.includes('新增接口'));assert(!view.includes('>编辑<'));
  });
  await test('cross-brand reads, forged scope and updates are rejected at the model layer',async()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();assert.equal(h.model.available('d-shared',{tenantId:'OTHER',enterpriseId:'E3'}),false);
    assert(!h.model.update('d-shared',{brandId:'BRAND-OTHER'}).ok);h.switchTo('OTHER');assert(!h.model.rename('d-shared','越权修改').ok);assert(!h.model.remove('d-shared').ok);
    assert.equal((await h.model.queryOptions('d-shared',{}, {tenantId:'OTHER',enterpriseId:'E3'})).ok,false);
  });
  await test('a same-brand other-tenant field reference still blocks deletion and capability replacement',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();
    h.stores.set('customer-business-config-v111-current',JSON.stringify({version:1,revision:1,scopes:[{
      tenantId:'SHOP',enterpriseId:'E2',fields:[{id:'field-used',label:'门店在用字段',type:'interface',dictionaryId:'d-shared',enabled:false,options:[]}],types:[]}]}));
    const usage=h.model.usage('d-shared',{tenantId:'HQ',enterpriseId:'E1'});assert(usage.ok,usage.reason);assert.equal(usage.canDelete,false);assert(usage.refs.some(ref=>ref.kind==='outside_scope'));
    const before=h.stores.get(key);assert(!h.model.remove('d-shared').ok);assert(!h.model.update('d-shared',{capabilityId:'stores'}).ok);assert.equal(h.stores.get(key),before);
    assert(!JSON.stringify(usage.refs).includes('门店在用字段'));
  });
  await test('unused entries may be deleted through the original fresh usage verification',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();const usage=h.model.usage('d-shared');assert(usage.ok,usage.reason);assert(usage.canDelete);
    const removed=h.model.remove('d-shared',{expectedRevision:h.raw().revision,expectedContext:h.model.context(),expectedUsageFingerprint:usage.fingerprint});assert(removed.ok,removed.message);assert.equal(h.model.entry('d-shared'),null);
  });
  await test('disabling retains stable ids, history metadata and the original query contract',async()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();const token=h.model.sourceVersion('d-shared',{tenantId:'HQ',enterpriseId:'E1'});assert(h.model.setEnabled('d-shared',false).ok);
    assert.equal(h.model.entry('d-shared').enabled,false);assert.notEqual(h.model.sourceVersion('d-shared',{tenantId:'HQ',enterpriseId:'E1'}),token);
    const out=await h.model.queryOptions('d-shared',{}, {tenantId:'HQ',enterpriseId:'E1'});assert(!out.ok);assert.deepEqual(h.raw().entries[0].params,{stable:'value'});
  });
  await test('write failure rolls back actual edit and deletion without changing references',()=>{
    const h=harness();h.seed([h.entry()]);h.model.catalogState();const before=h.stores.get(key);h.writeFailure=true;
    assert(!h.model.rename('d-shared','保存失败新名').ok);assert.equal(h.stores.get(key),before);assert(!h.model.remove('d-shared').ok);assert.equal(h.stores.get(key),before);
  });
  await test('native page replaces sharing controls with brand ownership and preserves stop impact explanation',()=>{
    const h=harness();h.seed([h.entry()]);const view=h.page.render();assert(view.includes('所属品牌'));assert(view.includes('东风日产'));assert(view.includes('>编辑<'));
    assert(!view.includes('共享条目'));assert(!view.includes('租户授权'));h.page.open('d-shared');const editor=h.layers.get('business-data-editor');assert(editor.includes('所属品牌'));assert(editor.includes('东风日产'));assert(!editor.includes('businessDataTenant'));assert(!editor.includes('可用租户'));
    assert(pageCode.includes('已保存的历史记录保留'));assert(!pageCode.includes('共享接口由超级管理员维护'));assert(!pageCode.includes('function tenantChoices'));
  });
  console.log('\n'+passed+' fetch dictionary brand-scope checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
