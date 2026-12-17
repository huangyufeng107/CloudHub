'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/foundation-dictionary.js'),'utf8');
const start=source.indexOf('    function editDealer(original) {');
const end=source.indexOf('    function confirmChange(',start);
assert(start>0 && end>start);
const dealerSource=source.slice(start,end);
const clone=value=>structuredClone(value);
const deferred=()=>{let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};};
const dealerType='NEV_TEST_DRIVE_DEALER';
class Node {
  constructor(value=''){this.value=value;this.disabled=false;this.required=false;this.textContent='';this.innerHTML='';this.listeners=new Map();this.isConnected=true;this.classList={add(){}};}
  addEventListener(name,listener){const entries=this.listeners.get(name)||[];entries.push(listener);this.listeners.set(name,entries);}
  async fire(name){for(const listener of this.listeners.get(name)||[])await listener({target:this,preventDefault(){}});}
}
async function fixture({original,rows=[],sources=[{id:'source-1',name:'门店接口',label:'门店接口',capabilityId:'stores'}],items,queryResult,listResult,queryDeferred,writable=true}={}) {
  let context={account:{id:'admin'},scope:{id:'tenant',tenant:{brandId:'BRAND-NISSAN'}}},scopeValid=true,staleProof=false,issued=false;
  const actual=items || [{code:'001.02',name:'真实门店',province:'真实省',city:'真实市',region:'真实区'}];
  const saved=[],queries=[],resolves=[],cancels=[];
  const data={original:'initial-bytes',items:{[dealerType]:rows,NEV_HORSE_RACE_GROUP:[{name:'启用组',status:'启用',order:1}]}};
  const service={
    async list(){return listResult || {ok:true,sources:clone(sources)};},
    async query(actor,id){queries.push({actor:clone(actor),id});if(queryDeferred)return queryDeferred.promise;const result=queryResult || {ok:true,complete:true,items:clone(actual),proof:'proof-1',source:{id}};issued=result.ok && result.complete===true;return result;},
    cancel(actor){cancels.push(clone(actor));issued=false;},
    resolve(actor,{proof,code}){
      resolves.push({actor:clone(actor),proof,code});
      if(staleProof || !issued)return {ok:false,message:'来源版本已变化，请重新查询。'};
      const item=actual.find(row=>row.code===code);if(proof!=='proof-1' || !item)return {ok:false,message:'候选凭证无效。'};
      return {ok:true,item:clone(item),reference:{externalStoreCode:item.code,externalSource:{dictionaryId:'source-1',dictionaryName:'门店接口',capabilityId:'stores',sourceVersion:'v1',brandId:'BRAND-NISSAN',tenantId:'tenant'},externalStoreSnapshot:clone(item)}};
    }
  };
  const elements=Object.fromEntries(['dealerSource','dealerCandidate','dealerFilter','code','externalStoreCode','name','order','description','province','city','region','relatedGroup','scheduleScore'].map(key=>[key,new Node(original?.[key] ?? '')]));
  elements.order.value=String(original?.order ?? 99);elements.scheduleScore.value=String(original?.scheduleScore ?? '');
  const query=new Node(),status=new Node(),error=new Node(),keep=new Node();
  elements.dealerSource.disabled=true;elements.dealerCandidate.disabled=true;elements.dealerFilter.disabled=true;query.disabled=true;
  const form={isConnected:true,elements,querySelector(selector){return {'[data-dealer-query]':query,'[data-dealer-source-status]':status,'[data-dealer-error]':error,'[data-dealer-keep-original]':original?keep:null}[selector] || null;}};
  const dialog={classList:{add(){}}};let modal;
  const box={console,structuredClone,JSON,Set,String,Number,Error,
    DSession:{context:()=>context,canWrite:()=>writable},valid:()=>scopeValid,data,dealerType,dealerGroupType:'NEV_HORSE_RACE_GROUP',
    mark:()=>'*',esc:value=>String(value??''),relationFields:()=>'',
    enabledNames:(items,type,current)=>['',...new Set([...items[type].filter(row=>row.status==='启用').map(row=>row.name),...(current?[current]:[])])],
    validDealerCode:code=>typeof code==='string' && code===code.trim() && code.length>0 && code.length<=200 && !/[\u0000-\u001f\u007f]/.test(code),
    hasExternalIdentity:row=>Boolean(typeof row?.externalStoreCode==='string' && row.externalStoreCode.trim() && typeof row.externalSource?.dictionaryId==='string' && row.externalSource.dictionaryId.trim()),
    persist(type,next){saved.push(clone(next));data.items[type]=next;data.original='saved-bytes';},
    DUI:{toast(){},dialog(title,html,actions){modal={title,html,element:{querySelector:selector=>selector==='form'?form:dialog},buttons:actions.map(action=>({disabled:false,async click(){if(!this.disabled)await action.run(()=>{form.isConnected=false;});}}))};return modal;}}
  };
  box.window=box;box.DFoundationDealerSource=service;vm.createContext(box);vm.runInContext(dealerSource,box,{filename:'actual-editDealer.js'});box.editDealer(original);await Promise.resolve();await Promise.resolve();
  return {box,data,elements,form,modal,query,status,error,keep,saved,queries,resolves,cancels,service,
    context:value=>{context=value;},invalidate:()=>{scopeValid=false;},expireProof:()=>{staleProof=true;},
    configure(){elements.relatedGroup.value='启用组';elements.scheduleScore.value='12';},
    select:async(code='001.02')=>{elements.dealerCandidate.value=code;await elements.dealerCandidate.fire('change');},
    save:()=>modal.buttons[1].click(),cancel:()=>modal.buttons[0].click()};
}
let passed=0;async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('one real source may default but querying and choosing remain explicit',async()=>{
    const h=await fixture();assert.equal(h.elements.dealerSource.value,'source-1');assert.equal(h.queries.length,0);assert.equal(h.elements.dealerCandidate.disabled,true);
    assert(!h.elements.dealerCandidate.innerHTML.includes('沈阳'));h.configure();await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/查询|选择/);
  });
  await test('save resolves canonical fields again and preserves a leading-zero text code',async()=>{
    const h=await fixture();await h.query.fire('click');await h.select();h.configure();
    h.elements.code.value='FORGED';h.elements.name.value='伪造';h.elements.province.value='伪造省';h.elements.externalStoreCode.value='999';await h.save();
    assert.equal(h.saved.length,1);const row=h.saved[0][0];assert.equal(row.code,'001.02');assert.equal(row.name,'真实门店');assert.equal(row.province,'真实省');assert.equal(row.externalStoreCode,'001.02');assert.equal(row.externalSource.dictionaryId,'source-1');assert.equal(row.externalStoreSnapshot.code,'001.02');assert.equal(h.resolves.length,2);
  });
  await test('no sources or incomplete/failed queries never produce seed candidates',async()=>{
    const empty=await fixture({sources:[]});assert.match(empty.status.textContent,/暂无可用/);assert.equal(empty.query.disabled,true);empty.configure();await empty.save();assert.equal(empty.saved.length,0);
    for(const queryResult of [{ok:false,message:'来源失败'},{ok:true,complete:false,proof:'proof-1',items:[{code:'001.02',name:'不完整门店'}]}]){
      const h=await fixture({queryResult});await h.query.fire('click');assert.equal(h.elements.dealerCandidate.disabled,true);assert(!h.elements.dealerCandidate.innerHTML.includes('不完整门店'));h.configure();await h.save();assert.equal(h.saved.length,0);
    }
  });
  await test('legacy config-only editing works without a source and ignores forged identity DOM',async()=>{
    const original={code:'DLR_OLD',name:'历史名称',province:'原省',city:'原市',region:'原区',relatedGroup:'启用组',scheduleScore:'8',order:10,status:'停用',refs:4,externalStoreCode:'OLD',externalSource:{dictionaryId:'retired',capabilityId:'stores'}};
    const h=await fixture({original,rows:[original],sources:[]});h.elements.name.value='伪造';h.elements.code.value='NEW';h.elements.province.value='伪造省';h.elements.scheduleScore.value='9';await h.save();
    const row=h.saved[0][0];for(const key of ['code','name','province','city','region','status','refs','externalStoreCode'])assert.equal(row[key],original[key]);assert.deepEqual(row.externalSource,original.externalSource);assert.equal(row.scheduleScore,'9');assert.equal(h.queries.length,0);
  });
  await test('explicit replacement retains legacy dictionary code and stores external identity separately',async()=>{
    const original={code:'DLR_OLD',name:'历史名称',relatedGroup:'启用组',scheduleScore:'8',order:10,status:'启用'};
    const h=await fixture({original,rows:[original]});await h.query.fire('click');await h.select();await h.save();const row=h.saved[0][0];assert.equal(row.code,'DLR_OLD');assert.equal(row.externalStoreCode,'001.02');assert.equal(row.name,'真实门店');assert.match(h.modal.html,/原字典编码保持不变/);
  });
  await test('different interface names cannot duplicate the same capability and external code',async()=>{
    const existing={code:'LEGACY',name:'已配置',externalStoreCode:'001.02',externalSource:{dictionaryId:'source-2',capabilityId:'stores'}};
    const h=await fixture({rows:[existing]});await h.query.fire('click');await h.select();h.configure();await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/编码体系/);
  });
  await test('unlinked legacy same-name identity requires explicit operator reconciliation',async()=>{
    const h=await fixture({rows:[{code:'LEGACY',name:'真实门店'}]});await h.query.fire('click');await h.select();h.configure();await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/核对|自动合并/);
  });
  await test('partial old source metadata never bypasses same-name reconciliation',async()=>{
    for(const partial of [
      {externalSource:{dictionaryId:'retired'}},
      {externalStoreCode:'OLD'},
      {externalStoreCode:'',externalSource:{dictionaryId:'retired'}},
      {externalStoreCode:' ',externalSource:{dictionaryId:'retired'}},
      {externalStoreCode:'OLD',externalSource:{dictionaryId:''}}
    ]){
      const h=await fixture({rows:[{code:'LEGACY',name:'真实门店',...partial}]});await h.query.fire('click');await h.select();h.configure();await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/核对|自动合并/);
    }
  });
  await test('a proof that expires between selection and save cannot be persisted',async()=>{
    const h=await fixture();await h.query.fire('click');await h.select();h.configure();h.expireProof();await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/来源版本/);
  });
  await test('account/tenant changes and modal close discard asynchronous query completion',async()=>{
    for(const change of [h=>h.context({account:{id:'other'},scope:{id:'tenant',tenant:{brandId:'BRAND-NISSAN'}}}),h=>{h.form.isConnected=false;}]){
      const pending=deferred(),h=await fixture({queryDeferred:pending});const query=h.query.fire('click');change(h);pending.resolve({ok:true,complete:true,proof:'proof-1',items:[{code:'LATE',name:'迟到门店'}]});await query;assert(!h.elements.dealerCandidate.innerHTML.includes('LATE'));assert.equal(h.saved.length,0);
    }
  });
  await test('switching source while querying rejects the earlier response',async()=>{
    const pending=deferred(),h=await fixture({queryDeferred:pending,sources:[{id:'source-1',name:'一'},{id:'source-2',name:'二'}]});h.elements.dealerSource.value='source-1';await h.elements.dealerSource.fire('change');const query=h.query.fire('click');h.elements.dealerSource.value='source-2';await h.elements.dealerSource.fire('change');pending.resolve({ok:true,complete:true,proof:'proof-1',items:[{code:'LATE',name:'迟到门店'}]});await query;assert(!h.elements.dealerCandidate.innerHTML.includes('LATE'));assert.equal(h.saved.length,0);
  });
  await test('a local dictionary revision change keeps the unsaved modal from overwriting data',async()=>{
    const h=await fixture();await h.query.fire('click');await h.select();h.configure();h.data.original='concurrent-bytes';await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/字典已变化/);
  });
  await test('import receives the shared source service and never the static address map',async()=>{
    const at=source.indexOf('    function openImport(type) {'),to=source.indexOf('    function render()',at),body=source.slice(at,to);assert(body.includes('sourceService:window.DFoundationDealerSource'));assert(body.includes('context:()=>DSession.context()'));assert(!body.includes('addresses:'));assert(!source.includes('nextDealerCode'));assert(!source.includes('seed.dealerAddressMap'));
  });
  await test('a retired group is preserved only for legacy configuration, never a newly chosen dealer',async()=>{
    const original={code:'OLD',name:'历史店',relatedGroup:'停用组',scheduleScore:'8',status:'启用'};
    const legacy=await fixture({original,rows:[original],sources:[]});await legacy.save();assert.equal(legacy.saved[0][0].relatedGroup,'停用组');
    const changed=await fixture({original,rows:[original]});await changed.query.fire('click');await changed.select();await changed.save();assert.equal(changed.saved.length,0);assert.match(changed.error.textContent,/已启用/);changed.elements.relatedGroup.value='启用组';await changed.save();assert.equal(changed.saved.length,1);
  });
  await test('close, source switch, requery and keep-original explicitly cancel source work',async()=>{
    const original={code:'OLD',name:'历史店',relatedGroup:'启用组',scheduleScore:'8'};
    const h=await fixture({original,rows:[original]});const loaded=h.cancels.length;await h.query.fire('click');assert(h.cancels.length>loaded);await h.select();const queried=h.cancels.length;await h.keep.fire('click');assert(h.cancels.length>queried);assert.equal(h.elements.name.value,'历史店');const kept=h.cancels.length;await h.elements.dealerSource.fire('change');assert(h.cancels.length>kept);const switched=h.cancels.length;await h.cancel();assert(h.cancels.length>switched);assert.equal(h.saved.length,0);
  });
  await test('field read access alone cannot save a dealer or restore save through querying',async()=>{
    const original={code:'OLD',name:'历史店',relatedGroup:'启用组',scheduleScore:'8'};
    const h=await fixture({original,rows:[original],writable:false});assert.equal(h.modal.buttons[1].disabled,true);assert.equal(h.elements.scheduleScore.disabled,true);await h.query.fire('click');await h.select();assert.equal(h.modal.buttons[1].disabled,true);await h.save();assert.equal(h.saved.length,0);
    h.modal.buttons[1].disabled=false;await h.save();assert.equal(h.saved.length,0);assert.match(h.error.textContent,/维护权限/);
    assert(source.includes("if(type===dealerType && !DSession.canWrite('PAGE-2223'))"));assert(source.includes("type.code!==dealerType || DSession.canWrite('PAGE-2223')"));
  });
  await test('a real helper complete-empty response is an empty state, not an incomplete error',async()=>{
    const context={account:{id:'admin'},scope:{kind:'tenant',id:'tenant',tenant:{enabled:true,brandId:'BRAND-NISSAN',enterpriseId:'E'}}};
    const entry={id:'source-1',name:'门店接口',brandId:'BRAND-NISSAN',enabled:true,capabilityId:'stores'};
    const native={DNativeContext:{context},BusinessData:{entry:()=>entry,capability:()=>({kind:'store'}),available:()=>true,sourceVersion:()=> 'v1',queryOptions:async()=>({ok:true,complete:true,items:[]})}};
    const box={console,DSession:{context:()=>context,allowed:()=>true},DModuleHost:{prepareIntegration:async()=>{}},document:{querySelector:()=>({contentWindow:native})}};box.window=box;vm.createContext(box);
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/foundation-dealer-source.js'),'utf8'),box);
    const actual=await box.DFoundationDealerSource.query(context,'source-1');assert.equal(actual.ok,true);assert.equal(actual.complete,true);assert.equal(actual.proof,'');
    const h=await fixture({queryResult:actual});await h.query.fire('click');assert.match(h.status.textContent,/完整返回 0/);assert.equal(h.elements.dealerCandidate.disabled,true);h.configure();await h.save();assert.equal(h.saved.length,0);
    const original={code:'OLD',name:'历史店',relatedGroup:'启用组',scheduleScore:'8'};
    const old=await fixture({original,rows:[original],queryResult:actual});await old.query.fire('click');await old.save();assert.equal(old.saved[0][0].name,'历史店');assert.equal(old.resolves.length,0);
  });
  await test('dealer export retains an external code text column without changing other dictionaries',async()=>{
    const at=source.indexOf('    async function exportItems(type) {'),to=source.indexOf('    function openImport(type) {',at),exports=[];
    const dealerRows=[{code:'LEGACY',name:'历史名称',externalStoreCode:'0007',order:1,status:'启用',description:''},{code:'UNLINKED',name:'未关联旧店',order:2,status:'停用',description:''}];
    const box={dealerType,data:{items:{[dealerType]:dealerRows,OTHER:[{code:'G',name:'组',order:1,status:'启用',description:''}]}},columnNames:['字典项编码','显示名称','排序','状态','说明'],relationHeaders:()=>[],relationValues:()=>[],referenceCount:()=>0,valid:()=>true,files:async()=>({template:async(schema,type,format,sheet,rows)=>{exports.push(clone({schema,rows}));return {};},save(){}})};
    vm.createContext(box);vm.runInContext(source.slice(at,to),box);await box.exportItems({code:dealerType,name:'赛马门店'});const dealer=exports[0];assert.equal(dealer.schema[5].label,'门店编码');assert(dealer.schema.every(column=>column.type==='text'));assert.equal(dealer.rows[0][0],'LEGACY');assert.equal(dealer.rows[0][5],'0007');assert.equal(dealer.rows[1][5],'');
    await box.exportItems({code:'OTHER',name:'其他'});assert(!exports[1].schema.some(column=>column.label==='门店编码'));assert.equal(exports[1].rows[0].length,6);
  });
  console.log(`Verified ${passed} foundation dealer UI checks.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
