'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),helper=fs.readFileSync(path.join(root,'js/foundation-dealer-source.js'),'utf8');
const copy=value=>JSON.parse(JSON.stringify(value)),dictKey='d-contact-210-dcc-dictionary-v1:brand:BRAND-NISSAN';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function harness(withNativeHTML=false) {
  let current={account:{id:'ADMIN'},scope:{kind:'tenant',id:'HQ',tenant:{brandId:'BRAND-NISSAN',enterpriseId:'E1',enabled:true}}};
  let version='opaque-[source-v1]',allowed=true,result={ok:true,complete:true,items:[{code:'0012',name:'真实门店',province:'广东省',city:'广州市',district:'天河区',region:'华南'}]},queryImpl=null;
  const entries=new Map([['d-store',{id:'d-store',name:'已登记门店接口',capabilityId:'stores',brandId:'BRAND-NISSAN',enabled:true}],
    ['d-series',{id:'d-series',name:'车系接口',capabilityId:'series',brandId:'BRAND-NISSAN',enabled:true}]]),storage=new Map(),handlers=[],requests=[];
  const caps={stores:{id:'stores',label:'专营店查询',kind:'store',queryConditions:[{key:'seriesCode',required:false}]},series:{id:'series',kind:'series'}};
  const model={catalogState:()=>({ok:true,entries:[...entries.values()].map(copy)}),entry:id=>entries.has(id)?copy(entries.get(id)):null,
    capability:id=>caps[id]?copy(caps[id]):null,available:id=>entries.get(id)?.enabled===true&&entries.get(id)?.brandId===current.scope.tenant.brandId,
    sourceVersion:()=>version,queryOptions:(id,params,scope)=>{requests.push({id,params,scope});return queryImpl?queryImpl(id,params,scope):Promise.resolve(copy(result));}};
  const native={DNativeContext:{context:copy(current)},BusinessData:model};
  const box={console,Date,Math,crypto:{randomUUID:()=>String(++harness.serial)},
    DSession:{context:()=>current,allowed:()=>allowed,subscribe:fn=>handlers.push(fn)},DModuleHost:{prepareIntegration:async()=>{}},
    document:{querySelector:()=>({contentWindow:native})},localStorage:{getItem:key=>storage.get(key)??null}};box.window=box;
  if(withNativeHTML){vm.runInNewContext(fs.readFileSync(path.join(root,'base/js/modules/cloud.bundle.js'),'utf8'),box);vm.runInNewContext(fs.readFileSync(path.join(root,'js/fetch-dictionary-brand-scope.js'),'utf8'),box);}
  vm.runInNewContext(helper,box,{filename:'foundation-dealer-source.js'});
  const foundation=rows=>storage.set(dictKey,JSON.stringify({dataset:'dcc-standalone-full-v1',revision:1,state:{dictionary:{NEV_TEST_DRIVE_DEALER:rows}}}));
  return {engine:box.DFoundationDealerSource,box,native,model,entries,caps,storage,requests,foundation,get context(){return current;},
    set result(value){result=value;},set queryImpl(value){queryImpl=value;},set version(value){version=value;},set allowed(value){allowed=value;},
    switch(patch){current={...current,...patch};native.DNativeContext.context=copy(current);for(const handler of handlers)handler(current);}};
}
harness.serial=0;let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
(async()=>{
  await test('source list is the actual enabled same-brand store capability directory',async()=>{
    const h=harness();h.entries.set('d-off',{id:'d-off',name:'停用',brandId:'BRAND-NISSAN',capabilityId:'stores',enabled:false});
    h.entries.set('d-foreign',{id:'d-foreign',name:'异品牌',brandId:'OTHER',capabilityId:'stores',enabled:true});
    const result=await h.engine.list(h.context);assert(result.ok);assert.deepEqual(copy(result.sources.map(row=>row.id)),['d-store']);
    h.caps.stores.queryConditions=[{key:'requiredStoreContext',required:true}];assert.equal((await h.engine.list(h.context)).sources.length,0);
    assert.equal((await h.engine.query(h.context,'d-store')).ok,false);
  });
  await test('full source query uses no invented params, preserves leading zeros and district takes region priority',async()=>{
    const h=harness(),result=await h.engine.query(h.context,'d-store');assert(result.ok);assert(result.complete);assert(result.proof);
    assert.deepEqual(copy(h.requests[0]),{id:'d-store',params:{},scope:{tenantId:'HQ',enterpriseId:'E1'}});
    assert.deepEqual(copy(result.items),[{code:'0012',name:'真实门店',province:'广东省',city:'广州市',region:'天河区'}]);
    const chosen=h.engine.resolve(h.context,{proof:result.proof,code:'0012',name:'DOM伪造',province:'伪造'});assert(chosen.ok);assert.equal(chosen.item.name,'真实门店');assert.equal(chosen.reference.externalStoreCode,'0012');assert.equal(chosen.reference.externalSource.sourceVersion,'opaque-[source-v1]');
  });
  await test('missing location stays empty and never comes from a static dealer list',async()=>{
    const h=harness();h.result={ok:true,complete:true,items:[{code:'NEW-99',name:'无地址门店'}]};const result=await h.engine.query(h.context,'d-store');
    assert.deepEqual(copy(result.items),[{code:'NEW-99',name:'无地址门店',province:'',city:'',region:''}]);
  });
  await test('same exact codes dedupe identical payloads but conflicting payloads invalidate the entire query',async()=>{
    const h=harness();h.result={ok:true,complete:true,items:[{code:'001',name:'甲'},{code:'001',name:'甲'},{code:'1',name:'乙'}]};
    const first=await h.engine.query(h.context,'d-store');assert(first.ok);assert.equal(first.items.length,2);
    h.result={ok:true,complete:true,items:[{code:'001',name:'甲'},{code:'001',name:'冲突'}]};const conflict=await h.engine.query(h.context,'d-store');assert(!conflict.ok);assert(!conflict.proof);
    assert(!h.engine.resolve(h.context,{proof:first.proof,code:'001'}).ok);
  });
  await test('empty, partial and failed results cannot issue a selectable proof',async()=>{
    const h=harness();for(const result of [{ok:true,complete:false,items:[{code:'1',name:'不可用'}]},
      {ok:false,complete:false,items:[]},{ok:true,complete:true,items:[]}]){
      h.result=result;const out=await h.engine.query(h.context,'d-store');assert(!out.proof);assert(!h.engine.resolve(h.context,{proof:out.proof,code:'1'}).ok);
    }
  });
  await test('invalid returned identities fail instead of stringifying or silently skipping rows',async()=>{
    const h=harness();for(const item of [{code:12,name:'数值编码'},{code:' 001 ',name:'空白编码'},{code:'001',name:''},{code:'bad\u0000',name:'控制码'}]){
      h.result={ok:true,complete:true,items:[item]};assert(!(await h.engine.query(h.context,'d-store')).ok);
    }
  });
  await test('source changes, disabled entries and permission loss revoke issued proofs',async()=>{
    const h=harness();let result=await h.engine.query(h.context,'d-store');h.version='new-opaque';assert(!h.engine.resolve(h.context,{proof:result.proof,code:'0012'}).ok);
    result=await h.engine.query(h.context,'d-store');h.entries.get('d-store').enabled=false;assert(!h.engine.resolve(h.context,{proof:result.proof,code:'0012'}).ok);
    h.entries.get('d-store').enabled=true;result=await h.engine.query(h.context,'d-store');h.allowed=false;assert(!h.engine.resolve(h.context,{proof:result.proof,code:'0012'}).ok);
  });
  await test('cancel, changing source and requery invalidate pending work and old selections',async()=>{
    const h=harness(),first=await h.engine.query(h.context,'d-store');h.engine.cancel(h.context);assert(!h.engine.resolve(h.context,{proof:first.proof,code:'0012'}).ok);
    let finish;h.queryImpl=()=>new Promise(resolve=>{finish=resolve;});const pending=h.engine.query(h.context,'d-store');await flush();
    h.engine.cancel(h.context);finish({ok:true,complete:true,items:[{code:'X',name:'旧响应'}]});assert(!(await pending).ok);
    h.queryImpl=null;const old=await h.engine.query(h.context,'d-store');await h.engine.query(h.context,'d-series');assert(!h.engine.resolve(h.context,{proof:old.proof,code:'0012'}).ok);
  });
  await test('out-of-order queries cannot replace the latest result or resurrect cancelled proof',async()=>{
    const h=harness(),pending=[];h.queryImpl=()=>new Promise(resolve=>pending.push(resolve));const first=h.engine.query(h.context,'d-store');await flush();
    const second=h.engine.query(h.context,'d-store');await flush();pending[1]({ok:true,complete:true,items:[{code:'2',name:'新结果'}]});
    const latest=await second;pending[0]({ok:true,complete:true,items:[{code:'1',name:'旧结果'}]});assert(!(await first).ok);assert(h.engine.resolve(h.context,{proof:latest.proof,code:'2'}).ok);
  });
  await test('account/tenant/brand switching, including round trips, never reactivates old proofs',async()=>{
    const h=harness(),oldContext=copy(h.context),first=await h.engine.query(h.context,'d-store');h.switch({account:{id:'OTHER'}});assert(!h.engine.resolve(oldContext,{proof:first.proof,code:'0012'}).ok);
    h.switch(oldContext);assert(!h.engine.resolve(h.context,{proof:first.proof,code:'0012'}).ok);
    const second=await h.engine.query(h.context,'d-store');h.native.DNativeContext.context.scope.tenant.brandId='FOREIGN';assert(!h.engine.resolve(h.context,{proof:second.proof,code:'0012'}).ok);
  });
  await test('scope/version double check rejects changed sources while an actual native query is pending',async()=>{
    const h=harness();let finish;h.queryImpl=()=>new Promise(resolve=>{finish=resolve;});const pending=h.engine.query(h.context,'d-store');await flush();
    h.version='changed';finish({ok:true,complete:true,items:[{code:'1',name:'结果'}]});assert(!(await pending).ok);
  });
  await test('permission loss while pending returns no candidates or selectable proof',async()=>{
    const h=harness();let finish;h.queryImpl=()=>new Promise(resolve=>{finish=resolve;});const pending=h.engine.query(h.context,'d-store');await flush();
    h.allowed=false;finish({ok:true,complete:true,items:[{code:'1',name:'不得显示'}]});const out=await pending;assert(!out.ok);assert.equal(out.items.length,0);assert(!out.proof);
  });
  await test('proof candidates and return references are copied so UI mutation cannot forge stored identities',async()=>{
    const h=harness(),result=await h.engine.query(h.context,'d-store');result.items[0].name='界面篡改';result.source.name='来源篡改';
    const chosen=h.engine.resolve(h.context,{proof:result.proof,code:'0012'});assert.equal(chosen.item.name,'真实门店');assert.equal(chosen.reference.externalSource.dictionaryName,'已登记门店接口');
    chosen.item.name='二次篡改';assert.equal(h.engine.resolve(h.context,{proof:result.proof,code:'0012'}).item.name,'真实门店');
  });
  await test('references read only persisted brand dealer rows, include disabled rows and do not read seed defaults',()=>{
    const h=harness();assert(h.engine.references('d-store',h.context).ok);assert.equal(h.engine.references('d-store',h.context).refs.length,0);
    h.foundation([{code:'old-1',name:'停用门店',status:'停用',externalSource:{dictionaryId:'d-store',brandId:'BRAND-NISSAN'}},
      {code:'old-2',name:'别的接口',externalSource:{dictionaryId:'d-other'}},{code:'legacy',name:'旧静态门店'}]);
    const before=JSON.stringify([...h.storage]),out=h.engine.references('d-store',h.context);assert(out.ok);assert.equal(out.refs.length,1);assert(out.refs[0].blocking);assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('bad schema, corrupt rows and cross-brand attribution fail closed without writing storage',()=>{
    const h=harness();for(const raw of ['bad-json',JSON.stringify({dataset:'other'}),JSON.stringify({dataset:'dcc-standalone-full-v1',revision:1,state:{dictionary:{NEV_TEST_DRIVE_DEALER:[null]}}})]){
      h.storage.set(dictKey,raw);assert(!h.engine.references('d-store',h.context).ok);assert.equal(h.storage.get(dictKey),raw);
    }
    h.foundation([{code:'1',externalSource:{dictionaryId:'d-store',brandId:'FOREIGN'}}]);assert(!h.engine.references('d-store',h.context).ok);
  });
  await test('tenant store bindings are fresh same-brand blocking references without leaking organization profiles',()=>{
    const h=harness(),orgKey='qa:organization';h.box.DOrganization={key:orgKey,snapshot:()=>({tenants:[]})};
    const bound=(id,brandId='BRAND-NISSAN')=>({id,name:'门店 '+id,brandId,organization:'门店',enabled:false,storeCode:'00'+id,
      storeBinding:{externalStoreCode:'00'+id,externalSource:{dictionaryId:'d-store',capabilityId:'stores',brandId}}});
    const data={version:1,revision:1,tenants:[bound('1'),bound('2'),bound('FOREIGN','OTHER')],accounts:[{password:'NEVER-RETURN-PRIVATE'}]};
    h.storage.set(orgKey,JSON.stringify(data));const first=h.engine.references('d-store',h.context);assert(first.ok);assert.equal(first.refs.length,2);
    assert(first.refs.every(ref=>ref.source==='tenant-store-binding'&&ref.blocking&&ref.brandId==='BRAND-NISSAN'));
    assert(!JSON.stringify(first).includes('NEVER-RETURN-PRIVATE'));assert(!JSON.stringify(first.refs).includes('FOREIGN'));
    data.revision++;data.tenants[0].storeBinding.externalSource.sourceVersion='new';h.storage.set(orgKey,JSON.stringify(data));
    assert.notEqual(h.engine.references('d-store',h.context).fingerprint,first.fingerprint);
  });
  await test('corrupt current-brand organization bindings cannot be mistaken for zero interface references',()=>{
    const h=harness(),orgKey='qa:organization';h.box.DOrganization={key:orgKey};
    const binding={externalStoreCode:'0012',externalSource:{dictionaryId:'d-store',brandId:'BRAND-NISSAN'}};
    const row={id:'TENANT',name:'门店',brandId:'BRAND-NISSAN',organization:'门店',storeCode:'0012',storeBinding:binding};
    for(const raw of ['broken',JSON.stringify({version:2,revision:1,tenants:[]}),
      JSON.stringify({version:1,revision:1,tenants:[{...row,storeCode:'DIFFERENT'}]}),
      JSON.stringify({version:1,revision:1,tenants:[{...row,storeBinding:{...binding,externalSource:{dictionaryId:'d-store',brandId:'OTHER'}}}]})]){
      h.storage.set(orgKey,raw);const result=h.engine.references('d-store',h.context);assert.equal(result.ok,false);assert.equal(h.storage.get(orgKey),raw);
    }
  });
  await test('usage injection preserves category hooks and adds the dealer fingerprint only to interface review',()=>{
    const h=harness(true),html=h.box.DNativeModules.cloud.html;assert(html.includes('parent.DCategoryLinks.review'));
    const code=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]).find(code=>code.includes('root.BusinessConfigurationUsage=Object.freeze'));
    assert(code.includes("if(kind==='interface')"));assert(code.includes("readSet.push(['赛马门店接口引用',extra.fingerprint])"));new vm.Script(code);
  });
  await test('actual native usage and verifyFresh block a new disabled dealer reference and capability replacement',()=>{
    const h=harness(true),factoryFile=path.join(__dirname,'qa-fetch-dictionary-brand-scope.cjs');
    let factory=fs.readFileSync(factoryFile,'utf8');factory=factory.slice(0,factory.indexOf('(async()=>{'));
    const factoryBox={require,__dirname,console,structuredClone,URL,TextEncoder,Uint8Array};vm.runInNewContext(factory+'\nglobalThis.createNative=harness;',factoryBox,{filename:factoryFile});
    const native=factoryBox.createNative();native.seed([native.entry('d-store',{capabilityId:'stores'})]);native.model.catalogState();
    native.box.parent.DFoundationDealerSource={references:id=>h.engine.references(id,h.context)};
    const code=[...h.box.DNativeModules.cloud.html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]).find(code=>code.includes('root.BusinessConfigurationUsage=Object.freeze'));
    vm.runInNewContext(code,native.box,{filename:'actual-native-usage-with-dealer-hook.js'});
    const first=native.model.usage('d-store');assert(first.ok,first.reason);assert(first.canDelete);
    h.foundation([{code:'0012',name:'停用也保留引用',status:'停用',externalSource:{dictionaryId:'d-store',brandId:'BRAND-NISSAN'}}]);
    const fresh=native.box.BusinessConfigurationUsage.verifyFresh(first.token);assert(!fresh.canDelete);assert(fresh.refs.some(ref=>ref.source==='foundation-dealer'));
    assert(!native.model.remove('d-store').ok);assert(!native.model.update('d-store',{capabilityId:'series'}).ok);
    h.storage.set(dictKey,'broken');assert.equal(native.model.usage('d-store').ok,false);assert(!native.model.remove('d-store').ok);
  });
  console.log('\n'+passed+' foundation dealer source checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
