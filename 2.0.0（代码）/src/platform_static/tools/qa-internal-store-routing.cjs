'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/skynet-intake.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function harness(){
 const tenant={id:'TEN',name:'总部',brandId:'BRAND',organization:'总部',enabled:true};
 let actor={account:{id:'OP',name:'跟进人'},scope:{kind:'tenant',id:'TEN',tenant}},role='hq_ops',writes=true,writeCount=0;
 let peers=[{value:'STORE-1',label:'门店甲',organization:'门店'},{value:'STORE-2',label:'门店乙',organization:'门店'}];
 let identity={status:'available',store:{code:'0012',name:'实际填写门店',brandId:'BRAND',sourceId:'source-1',capabilityId:'stores',sourceVersion:'source-v1',fieldId:'INTENT',value:'OPT-1'}};
 let mappingStatus='available',mappingRevision='binding-v1';const requests=[];
 const template={id:'DT',version:'1.0',name:'内部下发模板',categoryId:'CAT',criteria:{intent:[],lowQuality:[]},mapping:[{source:'phone',target:'手机'}],
  auditEnabled:false,deliveryTargetType:'internalTenant',deliveryMode:'oneToOne'};
 const task={id:'REC',taskId:'TASK',roundId:'ROUND',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',ownerId:'SEAT',phone:'13800000001',originalKey:'LEAD-1',sourceApplicationId:'SOURCE',
  taskStatus:'待下发',requiredMode:'人工外呼',visitDetails:{intentStore:'不可用于匹配的显示名称'},visitOptionValues:{intentStore:'OPT-1'},followupHistory:[],
  skynet:{roundId:'ROUND',roundNumber:1,intakeId:'RECEIPT',deliveryTemplateId:'DT',deliveryTemplateVersion:'1.0',processing:{method:'人工外呼'},
   delivery:{taskId:'TASK',roundId:'ROUND',templateId:'DT',templateVersion:'1.0',status:'待下发',targetType:'internalTenant',mode:'oneToOne'}}};
 const state={tenant:'TEN',seatId:'SEAT',records:[task],seats:[{id:'SEAT',tenant:'TEN',brandId:'BRAND',accountId:'OP',enabled:true,bindingState:'已关联'}],
  skynetReceipts:[{id:'RECEIPT',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',taskId:'TASK',sourceLeadCode:'LEAD-1',originalKey:'LEAD-1',sourceApplicationId:'SOURCE',
   mapped:{phone:'13800000001',originalKey:'LEAD-1',dealer:'OLD-INTAKE-CODE'},values:{phone:'13800000001',originalKey:'LEAD-1',dealer:'OLD-INTAKE-CODE'}}],
  skynetConfig:{rules:[],nurtureTemplates:[],deliveryTemplates:[template]}};
 const dealerOptions=[{value:'0012',label:'同名门店',externalSource:{dictionaryId:'source-1',capabilityId:'stores'}},{value:'0023',label:'同名门店'}];
 const settings={roundCompleteEvent:'本轮培育完成',outboundFields:{},deliveryModes:[{value:'oneToOne',label:'1 发 1'},{value:'oneToMany',label:'1 发多'}],
  deliveryTypes:[{value:'intent',label:'意向下发'},{value:'lowQuality',label:'低质下发'}],legacyDeliveryModes:[],
  read:row=>row.skynetConfig,version:(book,kind,id,version)=>book[kind]?.find(row=>row.id===id&&row.version===version),
  deliveryHandling:row=>row,deliveryTargetOptions:(context,type)=>type==='internalTenant'?clone(peers):[],
  intakeFieldProfile:()=>({fields:[{key:'phone'},{key:'originalKey'},{key:'dealer',options:dealerOptions}]}),
  defaultDeliveryMapping:()=>[],roundFields:[]};
 const box={console,Date,Math,Map,Set,structuredClone,
  DSkynetIntakeFixtures:{categoryId:'CAT',sourceApplicationId:'SOURCE',source:'来源',fields:[{key:'phone'},{key:'originalKey'}]},
  DSkynetConfig:settings,DSession:{context:()=>actor,roleKey:()=>role,allowed:()=>true,can:()=>true},
  DRolePermissions:{moduleEnabled:()=>true},DReview21:{isLatest:()=>true,save:()=>{writeCount++;return writes;},saveFailure:()=> '模拟写失败'},
  DReview21Operations:{canManage:()=>role==='hq_admin'},DIntentStoreIdentity:{resolve:()=>clone(identity)},
  DOrganization:{resolveIntentStoreTenant:input=>{
   requests.push(clone(input));if(mappingStatus!=='available')return {status:mappingStatus,reason:'映射'+mappingStatus};
   if(input.storeCode!=='0012'||input.brandId!=='BRAND'||input.sourceId&&input.sourceId!=='source-1'||input.capabilityId&&input.capabilityId!=='stores')return {status:'missing',reason:'编码或来源不匹配'};
   return {status:'available',tenant:{id:'STORE-1',name:'门店甲',brandId:'BRAND',organization:'门店',storeCode:'0012'},
    match:{brandId:'BRAND',storeCode:'0012',tenantId:'STORE-1',sourceId:'source-1',capabilityId:'stores',bindingRevision:mappingRevision}};
  }}};
 box.window=box;vm.createContext(box);
 const marker='  window.DSkynetIntake = Object.freeze({';
 vm.runInContext(source.replace(marker,'  window.InternalStoreRoutingTest={chosenDeliveryTargets,deliveryReviewFingerprint,deliveryReviewContent,directDeliveryPolicy,taskDeliveryPolicy,prepareDispatch};\n'+marker),box,{filename:'skynet-intake.js'});
 return{box,flow:box.DSkynetIntake,internal:box.InternalStoreRoutingTest,template,task,state,requests,tenant,
  get context(){return actor;},get identity(){return identity;},get writeCount(){return writeCount;},
  set identity(value){identity=value;},set mappingStatus(value){mappingStatus=value;},set mappingRevision(value){mappingRevision=value;},set writes(value){writes=value;},set peers(value){peers=value;},
  admin(){actor={...actor,account:{id:'ADMIN',name:'管理员'}};role='hq_admin';}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('ordinary internal matching uses the saved exact store identity instead of names or original intake store',()=>{
 const h=harness(),before=JSON.stringify(h.state),match=h.flow.internalDeliveryMatch(h.state,h.context,h.task);
 assert.equal(match.status,'available');assert.equal(match.tenant.id,'STORE-1');assert.equal(match.store.code,'0012');
 assert.equal(h.requests[0].storeCode,'0012');assert.equal(h.requests[0].sourceId,'source-1');assert.equal(match.match.bindingRevision,'binding-v1');
 assert.equal(JSON.stringify(h.state),before);
});
test('a session without task, business-list or review permission cannot resolve a destination',()=>{
 const h=harness();h.box.DSession.allowed=()=>false;const before=JSON.stringify(h.state);
 assert.equal(h.flow.internalDeliveryMatch(h.state,h.context,h.task).status,'unavailable');assert.equal(h.requests.length,0);assert.equal(JSON.stringify(h.state),before);
});
test('missing duplicate unavailable foreign-brand and foreign-namespace stores cannot select a receiving tenant',()=>{
 for(const status of ['missing','ambiguous','unavailable']){
  const h=harness();h.mappingStatus=status;const before=JSON.stringify(h.state);const match=h.flow.internalDeliveryMatch(h.state,h.context,h.task);
  assert.equal(match.status,status);assert.match(match.reason,/映射/);assert.equal(JSON.stringify(h.state),before);
 }
 for(const patch of [{brandId:'OTHER'},{sourceId:'other-source'},{code:'12'}]){
  const h=harness();h.identity={status:'available',store:{...h.identity.store,...patch}};assert.notEqual(h.flow.internalDeliveryMatch(h.state,h.context,h.task).status,'available');
 }
 const h=harness();h.identity={status:'missing',reason:'只有名称，缺少真实编码'};assert.match(h.flow.internalDeliveryMatch(h.state,h.context,h.task).reason,/真实编码/);
});
test('failed matching remains visible in the pending card but preview and dispatch never save or bypass it',()=>{
 const h=harness();h.mappingStatus='missing';const before=JSON.stringify(h.state);
 assert(h.flow.canDispatchDelivery(h.state,h.context,h.task));assert.match(h.flow.deliveryTargetWarning(h.state,h.context,h.task),/映射missing/);
 assert(h.flow.previewDelivery(h.state,h.context,h.task,'oneToOne',[],undefined,['STORE-2']).error);
 assert(h.flow.dispatchDelivery(h.state,h.context,h.task,'oneToOne',[],undefined,['STORE-2']).error);
 assert.equal(h.writeCount,0);assert.equal(JSON.stringify(h.state),before);
});
test('one-to-one auto-selects the exact matched tenant and rejects an otherwise permitted manual substitute',()=>{
 const h=harness(),plan=h.flow.previewDelivery(h.state,h.context,h.task,'oneToOne');
 assert(!plan.error,plan.error);assert.deepEqual(clone(plan.targets.map(row=>row.id)),['STORE-1']);assert.equal(plan.storeMatch.storeCode,'0012');
 assert(h.flow.previewDelivery(h.state,h.context,h.task,'oneToOne',[],undefined,['STORE-2']).error);
 assert(h.flow.previewDelivery(h.state,h.context,h.task,'oneToOne',[],undefined,['STORE-1','STORE-2']).error);
});
test('one-to-many requires the matched intent-store tenant and explicit additional receivers',()=>{
 const h=harness();h.template.deliveryMode='oneToMany';
 assert(h.flow.previewDelivery(h.state,h.context,h.task,'oneToMany').error);
 assert(h.flow.previewDelivery(h.state,h.context,h.task,'oneToMany',[],undefined,['STORE-2']).error);
 const plan=h.flow.previewDelivery(h.state,h.context,h.task,'oneToMany',[],undefined,['STORE-1','STORE-2']);assert(!plan.error,plan.error);
 assert.equal(plan.targets[0].storeMatch.storeCode,'0012');assert.equal(plan.targets[1].additionalReceiver,true);
});
test('store-to-headquarters uses the unique same-brand headquarters without an intent-store lookup',()=>{
 const h=harness();h.tenant.organization='门店';h.peers=[{value:'HEAD',label:'本品牌总部',organization:'总部'}];h.identity={status:'missing'};
 const match=h.flow.internalDeliveryMatch(h.state,h.context,h.task);assert.equal(match.status,'available');assert.equal(match.tenant.id,'HEAD');assert.equal(match.match.kind,'brandHeadquarters');assert.equal(h.requests.length,0);
 const plan=h.flow.previewDelivery(h.state,h.context,h.task,'oneToOne');assert.equal(plan.targets[0].id,'HEAD');
 h.peers=[{value:'H1',label:'总部一',organization:'总部'},{value:'H2',label:'总部二',organization:'总部'}];assert.equal(h.flow.internalDeliveryMatch(h.state,h.context,h.task).status,'ambiguous');
});
test('review snapshots pin the selected store source and tenant binding and reject later binding changes',()=>{
 const h=harness();h.template.auditEnabled=true;const submitted=h.flow.dispatchDelivery(h.state,h.context,h.task,'oneToOne');assert(submitted.ok,submitted.error);
 const pending=clone(h.task);assert.equal(pending.skynet.delivery.review.storeMatch.bindingRevision,'binding-v1');
 h.mappingRevision='binding-v2';h.admin();const before=JSON.stringify(h.state);const approved=h.flow.reviewDelivery(h.state,h.context,h.task,{decision:'approve'});
 assert(approved.error);assert.equal(JSON.stringify(h.state),before);assert.equal(h.writeCount,1);
});
test('changing the saved field selection or source version after submission invalidates approval even if the receiver ID is unchanged',()=>{
 for(const patch of [{value:'OTHER-OPTION'},{sourceVersion:'source-v2'}]){
  const h=harness();h.template.auditEnabled=true;assert(h.flow.dispatchDelivery(h.state,h.context,h.task,'oneToOne').ok);
  h.identity={status:'available',store:{...h.identity.store,...patch}};h.admin();assert(h.flow.reviewDelivery(h.state,h.context,h.task,{decision:'approve'}).error);
 }
});
test('confirmed sends persist matching evidence and save failures restore task and receipt state',()=>{
 for(const succeeds of [true,false]){
  const h=harness();h.writes=succeeds;const before=JSON.stringify(h.state);const result=h.flow.dispatchDelivery(h.state,h.context,h.task,'oneToOne');
  if(succeeds){assert(result.ok,result.error);assert.equal(result.delivery.storeMatch.storeCode,'0012');assert.equal(result.delivery.targets[0].storeMatch.bindingRevision,'binding-v1');assert.equal(h.task.taskStatus,'已结束');}
  else {assert(result.error);assert.equal(JSON.stringify(h.state),before);}
 }
});
test('direct internal delivery accepts exact codes only and preserves the resolved binding evidence',()=>{
 const h=harness(),selection={type:'internalTenant'},bad={categoryId:'CAT',brandId:'BRAND',mapped:{dealer:'同名门店'}};
 assert(h.internal.directDeliveryPolicy(h.context,bad,h.template,selection).error);
 const good=h.internal.directDeliveryPolicy(h.context,{...bad,mapped:{dealer:'0012'}},h.template,selection);
 assert(!good.error,good.error);assert.equal(good.target.id,'STORE-1');assert.equal(good.storeMatch.kind,'intakeStore');assert.equal(good.storeMatch.sourceId,'source-1');
 h.task.skynet.delivery={...h.task.skynet.delivery,directStore:good.directStore,directDeliveryTarget:selection,target:good.target,storeMatch:good.storeMatch};h.mappingRevision='binding-v2';
 assert(h.internal.taskDeliveryPolicy(h.state,h.context,h.task).error);
});
test('an unrelated external approval retains its original fingerprint layout',()=>{
 const h=harness(),prepared={mode:'oneToOne',targets:[{id:'EXT',type:'externalSystem'}],stores:[],assignments:[]};
 assert.equal(h.internal.deliveryReviewFingerprint(prepared),JSON.stringify(['oneToOne',[['externalSystem','EXT']],[],[]]));
});

function correctionFixture(h,withMarker=true){
 let sourceVersion='source-v1';const validations=[];
 const field={id:'INTENT',label:'意向门店',type:'select',businessKey:'intentStore',options:[{id:'OPT-1',label:'门店甲',businessKey:'0012'},{id:'OPT-2',label:'门店乙',businessKey:'0023'}]};
 const schema={categoryId:'CAT',fields:[field,{id:'OTHER',label:'其他字段',type:'select',businessKey:'other',options:[{id:'KEEP',label:'保留'}]}]};
 h.task.followupResult='已完成本轮';h.task.followupCount=7;h.task.intentLevel='A';h.task.ratingEvaluation={status:'resolved',note:'原评级不变'};
 h.task.visitDetails={intentStore:'旧门店名称',other:'保留'};h.task.visitOptionValues={intentStore:'OPT-1',other:'KEEP'};
 h.task.followupHistory=[{taskId:'TASK',roundId:'ROUND',seat:'SEAT',visitId:'VISIT',factsVersion:'FACT',result:'已完成本轮',
  at:'2026-11-25T01:00:00.000Z',date:'2026-11-25',callMode:'人工外呼',note:'原备注',details:{intentStore:'旧门店名称',other:'保留'},options:{intentStore:'OPT-1',other:'KEEP'},
  ...(withMarker?{intentStoreIdentityState:{version:1,status:'unavailable',reason:'旧来源待核'}}:{})}];
 const rows=()=>field.options.map(option=>({value:option.id,label:option.label,store:{code:option.businessKey,name:option.label,brandId:'BRAND',fieldId:field.id,value:option.id,
  sourceId:'source-1',capabilityId:'stores',sourceVersion}}));
 const signature=()=>JSON.stringify([field.id,sourceVersion,h.task.ownerId,h.task.roundId,h.task.visitOptionValues,h.task.followupHistory[0]?.intentStoreIdentityState || null]);
 const service=h.box.DIntentStoreIdentity;
 service.candidates=()=>({status:'available',field:{id:field.id,label:field.label,type:field.type},rows:rows(),signature:signature()});
 service.capture=(context,task,actualSchema,visit)=>{
  assert.equal(task.followupCount,7);assert.equal(task.followupResult,'已完成本轮');assert.equal(actualSchema.categoryId,'CAT');
  const selected=rows().find(row=>row.value===visit.options.intentStore);if(!selected)return {status:'unavailable',reason:'候选已失效'};
  return {status:'available',store:clone(selected.store),snapshot:{version:1,taskId:task.taskId,roundId:task.roundId,tenantId:task.tenant,brandId:task.brandId,
   categoryId:task.categoryId,fieldId:field.id,value:selected.value,store:clone(selected.store)}};
 };
 service.resolve=(context,task)=>{
  const visit=task.followupHistory[0];return visit.intentStoreIdentityState?.status==='available'&&visit.intentStoreIdentity ?
   {status:'available',store:clone(visit.intentStoreIdentity.store)}:{status:'unavailable',reason:'本轮门店身份尚待明确确认'};
 };
 h.box.document={querySelector:()=>({contentWindow:{}})};
 h.box.DReview21DccFollowupFields={taskForm:()=>schema};
 h.box.DFieldLinkageWorkbench={validate:(record,actualSchema,visit,context,snapshot)=>{validations.push({record,actualSchema,visit,snapshot});return {ok:true};}};
 return{field,schema,validations,signature,confirm:(value='OPT-2',expected=signature())=>h.flow.confirmIntentStore(h.state,h.context,h.task,value,{expectedSignature:expected}),
  set sourceVersion(value){sourceVersion=value;}};
}
test('explicit current-round confirmation preserves business facts and records before/after store provenance even without a receiving tenant',()=>{
 const h=harness(),f=correctionFixture(h),oldVisit=h.task.followupHistory[0],originalRating=clone(h.task.ratingEvaluation);
 const result=f.confirm();assert(result.ok,result.error);assert.equal(result.matching.status,'missing');
 const visit=h.task.followupHistory[0];assert.notEqual(visit,oldVisit);assert.equal(oldVisit.intentStoreIdentityState.status,'unavailable');
 assert.equal(visit.options.intentStore,'OPT-2');assert.equal(h.task.visitOptionValues.intentStore,'OPT-2');assert.equal(visit.details.intentStore,'门店乙');
 assert.equal(visit.intentStoreIdentity.store.code,'0023');assert.equal(visit.intentStoreIdentityState.status,'available');assert.equal(visit.intentStoreCorrections.length,1);
 const audit=visit.intentStoreCorrections[0];assert.equal(audit.actorId,'OP');assert.equal(audit.before.identityState.status,'unavailable');assert.equal(audit.before.value,'OPT-1');assert.equal(audit.after.value,'OPT-2');
 assert.equal(h.task.followupCount,7);assert.equal(h.task.followupResult,'已完成本轮');assert.equal(visit.at,'2026-11-25T01:00:00.000Z');assert.equal(visit.visitId,'VISIT');assert.equal(visit.factsVersion,'FACT');
 assert.equal(visit.note,'原备注');assert.equal(visit.details.other,'保留');assert.equal(h.task.visitDetails.other,'保留');assert.equal(h.task.intentLevel,'A');assert.deepEqual(clone(h.task.ratingEvaluation),originalRating);assert.equal(f.validations.length,0);
});
test('confirmation rejects stale candidate signatures, forged choices, duplicate options and failed captures without writes',()=>{
 for(const change of [
  h=>h.box.DIntentStoreIdentity.candidates=()=>({status:'available',signature:'new',field:{id:'INTENT',type:'select'},rows:[]}),
  h=>h.box.DIntentStoreIdentity.candidates=()=>({status:'available',signature:'proof',field:{id:'INTENT',type:'interface'},rows:[]}),
  h=>h.box.DIntentStoreIdentity.capture=()=>({status:'unavailable',reason:'来源已变化'}),
  h=>{const capture=h.box.DIntentStoreIdentity.capture;h.box.DIntentStoreIdentity.capture=(...args)=>{const result=capture(...args);return {...result,snapshot:{...result.snapshot,brandId:'OTHER'}};};},
  h=>{const base=h.box.DIntentStoreIdentity.candidates;h.box.DIntentStoreIdentity.candidates=()=>{const value=base();return {...value,rows:[...value.rows,value.rows[1]]};};}
 ]){
  const h=harness(),f=correctionFixture(h),expected=f.signature();change(h);const before=JSON.stringify(h.state);assert(f.confirm('OPT-2',expected).error);assert.equal(JSON.stringify(h.state),before);assert.equal(h.writeCount,0);
 }
 const h=harness(),f=correctionFixture(h),before=JSON.stringify(h.state);assert(f.confirm('FORGED').error);assert(h.flow.confirmIntentStore(h.state,h.context,h.task,'OPT-2').error);assert.equal(JSON.stringify(h.state),before);
});
test('confirmation requires the current owner, a unique current formal visit and a pending unsent round outside calls, rating and approval',()=>{
 const changes=[h=>h.task.ownerId='OTHER',h=>h.task.roundId='OLD',h=>h.box.DReview21.isLatest=()=>false,
  h=>h.task.taskStatus='已结束',h=>h.task.taskStatus='已取消',h=>h.task.skynet.delivery.status='待下发审核',
  h=>h.task.skynet.delivery.review={status:'pending'},h=>h.task.skynet.delivery.review={status:'approved'},
  h=>h.task.skynet.delivery.sentAt='2026-11-25T01:00:00Z',h=>h.task.callState='active',
  h=>h.task.ratingEvaluation={status:'pending',request:{roundId:'ROUND'}},h=>h.task.followupHistory=[],
  h=>h.task.followupHistory.push(clone(h.task.followupHistory[0]))];
 for(const change of changes){const h=harness(),f=correctionFixture(h);change(h);const before=JSON.stringify(h.state);assert(f.confirm().error);assert.equal(JSON.stringify(h.state),before);assert.equal(h.writeCount,0);}
});
test('original linkage snapshots validate the proposed store without applying newly configured rules or changing other fields',()=>{
 const h=harness(),f=correctionFixture(h),snapshot={version:1,callModeGroup:'human',rules:['frozen-original']};h.task.followupHistory[0].fieldLinkageSnapshot=snapshot;
 h.box.DFieldLinkageWorkbench.validate=(record,schema,visit,context,provided)=>{
  assert.equal(provided,snapshot);assert.equal(visit.options.intentStore,'OPT-2');assert.equal(visit.details.other,'保留');return {ok:false,errors:['原固定门店不允许此选择']};
 };
 const before=JSON.stringify(h.state);assert.match(f.confirm().error,/原次填写联动/);assert.equal(JSON.stringify(h.state),before);
 h.box.DFieldLinkageWorkbench.validate=(record,schema,visit,context,provided)=>{assert.equal(provided,snapshot);return {ok:true};};
 assert(f.confirm().ok);assert.deepEqual(clone(h.task.followupHistory[0].fieldLinkageSnapshot),snapshot);
});
test('confirmation persistence failures restore all task references, original marker, audit and saved values',()=>{
 const h=harness(),f=correctionFixture(h);h.writes=false;const before=JSON.stringify(h.state),oldVisit=h.task.followupHistory[0],oldHistory=h.task.followupHistory;
 assert(f.confirm().error);assert.equal(JSON.stringify(h.state),before);assert.equal(h.task.followupHistory,oldHistory);assert.equal(h.task.followupHistory[0],oldVisit);
});
test('freshly reconfirming the same valid identity is idempotent and old signatures cannot append duplicate audits',()=>{
 const h=harness(),f=correctionFixture(h),old=f.signature();assert(f.confirm('OPT-1',old).ok);assert.equal(h.writeCount,1);
 assert(f.confirm('OPT-1',old).error);const repeated=f.confirm('OPT-1');assert(repeated.ok);assert.equal(repeated.unchanged,true);assert.equal(h.writeCount,1);assert.equal(h.task.followupHistory[0].intentStoreCorrections.length,1);
});
test('legacy visits may explicitly add a confirmed store and same-field aliases are normalized with their original values audited',()=>{
 const h=harness(),f=correctionFixture(h,false);h.task.followupHistory[0].options.INTENT='BAD-OLD';h.task.visitOptionValues['field:INTENT']='BAD-OLDER';
 const result=f.confirm('OPT-1');assert(result.ok,result.error);const visit=h.task.followupHistory[0],audit=visit.intentStoreCorrections[0];
 assert.equal(visit.options.INTENT,'OPT-1');assert.equal(h.task.visitOptionValues['field:INTENT'],'OPT-1');assert.equal(audit.before.selection.visitOptions.INTENT,'BAD-OLD');
 assert.equal(audit.before.selection.recordOptions['field:INTENT'],'BAD-OLDER');assert.equal(visit.details.other,'保留');assert.equal(visit.intentStoreIdentityState.status,'available');
});

console.log('\n'+passed+' internal intent-store routing checks passed.');
