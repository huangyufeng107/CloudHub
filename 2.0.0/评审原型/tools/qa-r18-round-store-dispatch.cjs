'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/skynet-intake.js'),'utf8');
function harness({audit=false,external=false,hq=false,initial=['A','B'],owned=true}={}) {
  let actor='op',stored=true,validApp=true;
  const tenant={id:'TN',brandId:'BR',organization:hq?'门店':'总部',enabled:true};
  const context=()=>({account:{id:actor,name:actor},scope:{kind:'tenant',id:tenant.id,tenant}});
  const application={id:'X',name:'接收系统',revision:'1',connectionKey:'v1'};
  const template={id:'DEL',version:'2',categoryId:'C',dispatchScope:'roundIntentStores',
    auditEnabled:audit,deliveryTargetType:external?'externalSystem':'internalTenant',deliveryTargetId:'X',
    application,mapping:[{source:'dealer',target:'store_code'}],criteria:{}};
  const task={id:'RECORD',taskId:'T',roundId:'R',categoryId:'C',ownerId:owned?'S':'',brandId:'BR',tenant:'TN',
    taskStatus:'已完成',originalKey:'L1',sourceApplicationId:'ORIG',followupResult:'意向线索下发',
    followupHistory:[{taskId:'T',roundId:'R',visitId:'V',callMode:'人工外呼',options:{},details:{},result:'意向线索下发'}],
    skynet:{roundId:'R',roundNumber:1,intakeId:'IN',deliveryTemplateId:'DEL',deliveryTemplateVersion:'2',processing:{}}};
  const state={tenant:'TN',seatId:'S',seats:[{id:'S',accountId:'op',enabled:true,bindingState:'已关联',tenant:'TN',brandId:'BR'}],
    records:[task],skynetReceipts:[{id:'IN',taskId:'T',categoryId:'C',tenant:'TN',brandId:'BR',originalKey:'L1',sourceApplicationId:'ORIG',mapped:{dealer:'A'}}]};
  const stores=new Map(['A','B','C'].map(k=>[k,{id:k,code:k,fieldId:'ST',value:k,brandId:'BR',name:'门店'+k}]));
  const mapping={A:'ta',B:'tb',C:'tc'};
  const options=()=>hq?[{value:'HQ',label:'总部'}]:Object.values(mapping).filter(Boolean).map(value=>({value,label:value}));
  const set=values=>values.length?{status:'available',stores:[...new Set(values)].map(k=>stores.get(k))}:{status:'empty',stores:[]};
  const schema={categoryId:'C',fields:[{id:'ST',type:'multiselect',key:'intentStore'}]};
  const apiBox={Date,structuredClone,console,DSkynetIntakeFixtures:{fields:[],sourceApplicationId:'ORIG',categoryId:'C'},
    DSkynetConfig:{version:(_book,_kind,id,ver)=>id===template.id&&ver===template.version?template:null,read:()=>({}),
      deliveryHandling:t=>t,deliveryModes:[{value:'oneToOne'},{value:'oneToMany'}],deliveryTargetOptions:options,
      resolveDeliveryTarget:()=>validApp?{id:'X',type:'externalSystem',label:'接收系统',application}:null},
    DReview21:{isLatest:()=>true,save:()=>stored,saveFailure:()=>'存储失败'},
    DSession:{context,can:()=>true,allowed:()=>true,roleKey:()=>actor==='op'?'hq_ops':'hq_admin'},
    DRolePermissions:{moduleEnabled:()=>true},DReview21Operations:{canManage:()=>actor==='admin'},
    DOrganization:{resolveIntentStoreTenant:s=>mapping[s.code]?{status:'available',tenant:{id:mapping[s.code],brandId:'BR',organization:'门店',name:mapping[s.code],storeCode:s.code}}:
      {status:'missing',reason:'未匹配'}},
    DReview21DccFollowupFields:{taskForm:()=>schema},
    DIntentStoreIdentity:{resolveSet:()=>set(initial),validateSet:(_c,_t,snap)=>set(snap.values),
      candidatesSet:()=>({status:'available',field:schema.fields[0],signature:'C-ST',rows:[...stores].map(([value,store])=>({value,label:store.name,store}))}),
      captureSet:(_c,_t,_schema,visit)=>({...set(visit.options.intentStore),snapshot:{values:[...visit.options.intentStore]}})}};
  apiBox.window=apiBox;const marker='  window.DSkynetIntake = Object.freeze({';
  vm.runInNewContext(source.replace(marker,'  window.entry={enterDelivery,taskDeliveryPolicy};\n'+marker),apiBox);
  const engine=apiBox.DSkynetIntake, enter=()=>apiBox.entry.enterDelivery(state,context(),task,
    {action:'进入下发判断',event:'本轮培育完成',outcome:'matched',deliveryGate:{outcome:'matched',type:'intent'}},apiBox.entry.taskDeliveryPolicy(state,context(),task));
  return {engine,enter,task,state,context,template,mapping,stores,
    preview:()=>engine.r18Preview(state,context(),task),
    confirm:args=>engine.r18Resume(state,context(),task,args),
    admin(){actor='admin'},op(){actor='op'},canSave:v=>stored=v,appAvailable:v=>validApp=v};
}
const names=items=>Array.from(items);
for(const [opt,targets,storeCount] of [
  [{owned:false},['ta','tb'],2],[{hq:true},['HQ'],2],[{external:true},['X'],2],[{initial:['A']},['ta'],1]
]){
  const h=harness(opt),delivery=h.enter();
  assert.equal(delivery.status,'已下发',delivery.reason);assert.equal(delivery.trigger,'automatic');
  assert.deepEqual(names(delivery.targets.map(t=>t.id)),targets);assert.equal(delivery.stores.length,storeCount);
  assert.deepEqual(names(delivery.leads[0].storeCodes),storeCount===2?['A','B']:['A']);
  assert.equal(h.task.taskStatus,'已结束');const before=JSON.stringify(h.state);h.enter();assert.equal(JSON.stringify(h.state),before);
}
{
  const h=harness({initial:[],external:true}),orig=JSON.stringify(h.task.followupHistory),pending=h.enter();
  assert.equal(pending.status,'下发待确认');assert(!pending.sentAt);assert.equal(h.enter().enteredAt,pending.enteredAt);
  const preview=h.preview();assert(preview.confirmationAllowed);
  assert(h.confirm({values:['A'],expectedSignature:'stale'}).error);
  h.canSave(false);const before=JSON.stringify(h.state);assert(h.confirm({values:['A','A','B'],expectedSignature:preview.signature}).error);
  assert.equal(JSON.stringify(h.state),before);h.canSave(true);
  const saved=h.confirm({values:['A','A','B'],expectedSignature:preview.signature});assert(saved.ok,saved.error);
  assert.equal(saved.delivery.status,'已下发');assert.equal(saved.delivery.stores.length,2);assert.equal(saved.delivery.targets.length,1);
  assert.equal(saved.delivery.enteredAt,pending.enteredAt);assert.equal(JSON.stringify(h.task.followupHistory),orig);
  assert(h.confirm({values:['A'],expectedSignature:preview.signature}).error);
}
{
  const h=harness({audit:true,initial:[]}),initial=h.enter();
  assert.equal(initial.status,'下发待确认');
  assert.equal(h.confirm({expectedSignature:h.preview().signature,values:['B','A']}).delivery.status,'待下发');
  const preview=h.preview();
  const submitted=h.confirm({expectedSignature:preview.signature});assert.equal(submitted.delivery.status,'待下发审核');
  assert.equal(submitted.delivery.review.stores.length,2);assert(!submitted.delivery.sentAt);
  h.admin();h.mapping.B='another';
  const before=JSON.stringify(h.state);assert(h.engine.reviewDelivery(h.state,h.context(),h.task,{decision:'approve'}).error);
  assert.equal(JSON.stringify(h.state),before);
  assert.equal(h.engine.reviewDelivery(h.state,h.context(),h.task,{decision:'reject',reason:'接收方已变化'}).delivery.status,'待下发');
  h.op();assert.equal(h.confirm({expectedSignature:h.preview().signature}).delivery.status,'待下发审核');
  h.admin();h.canSave(false);const requested=JSON.stringify(h.state);
  assert(h.engine.reviewDelivery(h.state,h.context(),h.task,{decision:'approve'}).error);assert.equal(JSON.stringify(h.state),requested);
  h.canSave(true);const sent=h.engine.reviewDelivery(h.state,h.context(),h.task,{decision:'approve'});assert(sent.ok,sent.error);
  assert.equal(sent.delivery.operatorAccountId,'op');assert.equal(sent.delivery.review.reviewedBy,'admin');
  assert.equal(sent.delivery.reviewHistory.length,1);assert.equal(sent.delivery.targets.length,2);
  assert(h.engine.reviewDelivery(h.state,h.context(),h.task,{decision:'approve'}).error);
}
{
  const h=harness();h.mapping.B=null;
  const due=h.enter();assert.equal(due.status,'下发待核对');assert.match(due.reason,/B/);assert(!due.sentAt);
  h.mapping.B='tb';const done=h.confirm({expectedSignature:h.preview().signature});
  assert.equal(done.delivery.status,'已下发');
}
{
  const h=harness();const receipt=h.state.skynetReceipts[0];
  h.state.skynetReceipts.push({...receipt,id:'IN2',originalKey:'L2',mapped:{dealer:'OUTSIDE'}});
  assert.equal(h.enter().status,'下发待核对');assert(!h.task.skynet.delivery.sentAt);assert.match(h.task.waitReason,/L2/);
  h.state.skynetReceipts[1].mapped.dealer='B';
  const d=h.confirm({expectedSignature:h.preview().signature}).delivery;assert.equal(d.status,'已下发');
  assert.deepEqual(names(d.leads.map(l=>l.storeCodes.join(','))),['A','B']);
  assert.deepEqual(names(h.state.skynetReceipts[1].leadDelivery.receiverTenantIds),['tb']);
}
{
  const h=harness({initial:[],external:true});h.appAvailable(false);
  assert.equal(h.enter().status,'下发待确认');assert(!h.task.skynet.delivery.sentAt);
  h.task.ownerId='different';assert.equal(h.preview().ok,false);
}
{
  const h=harness({audit:true});h.mapping.B=null;
  assert.equal(h.enter().status,'下发待核对');const p=h.preview();
  assert.equal(p.correctionAllowed,true);assert.deepEqual(names(p.lockedStores.map(s=>s.id)),['A']);
  assert.equal(p.neededReplacements,1);assert.deepEqual(names(p.candidates.map(c=>c.value)),['C']);
  assert(h.confirm({expectedSignature:p.signature,values:['A']}).error);
  assert(h.confirm({expectedSignature:p.signature,values:['A','C']}).error);
  const corrected=h.confirm({expectedSignature:p.signature,values:['C']});
  assert.equal(corrected.delivery.status,'待下发');assert.deepEqual(names(corrected.delivery.stores.map(s=>s.id)),['A','C']);
  assert.deepEqual(names(corrected.delivery.corrections[0].problemValues),['B']);
  assert.deepEqual(names(corrected.delivery.corrections[0].retained),['A']);
  assert.equal(h.confirm({expectedSignature:h.preview().signature}).delivery.status,'待下发审核');
  assert(h.confirm({expectedSignature:p.signature,values:['C']}).error);
}
console.log('PASS r18 original round dispatch: no owner automatic, single/multiple stores, headquarters aggregation, one application, zero-store resume, review revalidation, receipt lineage, atomic writes, retry and scope.');
