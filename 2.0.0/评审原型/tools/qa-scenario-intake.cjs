'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/skynet-intake.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function fixture() {
  const app={id:'dep-stable-key',key:'dep-stable-key',name:'已绑定应用',appId:'supplier-appid',interfaceName:'业务接口',revision:'cfg-1',connectionKey:'connection-1'};
  let currentApp={...app},available=true,saveSucceeds=true,role='hq_ops';
  const context={account:{id:'OP',name:'跟进坐席'},scope:{kind:'tenant',id:'TEN',tenant:{id:'TEN',brandId:'BRAND',enabled:true}}};
  const task={id:'LEAD',taskId:'TASK',roundId:'TASK-01',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',ownerId:'SEAT',
    phone:'13800000001',originalKey:'SOURCE-1',taskStatus:'待企微培育',requiredMode:'企微培育',followupHistory:[],
    skynet:{roundId:'TASK-01',roundNumber:1,action:'企微培育',deliveryTemplateId:'DT',deliveryTemplateVersion:'1.0',
      processing:{method:'企微培育',wecomApplication:{...app}},wecom:{roundId:'TASK-01',visitId:'WECOM-01',status:'待核验好友',
        next:'friendship',seatId:'SEAT',workWeChat:'wx-worker',reason:'等待好友核验',application:{...app}}}};
  const seat={id:'SEAT',name:'坐席',tenant:'TEN',brandId:'BRAND',accountId:'OP',enabled:true,bindingState:'已关联'};
  const state={tenant:'TEN',seatId:'SEAT',today:'2026-11-25',records:[task],seats:[seat],skynetReceipts:[]};
  const resolve=(scenario,id,snapshot)=>available && id===currentApp.id && (!snapshot ||
    snapshot.revision===currentApp.revision && snapshot.connectionKey===currentApp.connectionKey)
      ? {ok:true,status:'available',application:{...currentApp}} : {ok:false,status:'unavailable',message:'所选应用配置已变化'};
  const requested=[];
  const settings={roundCompleteEvent:'本轮培育完成',outboundFields:{},deliveryModes:[{value:'oneToOne',label:'1 发 1'}],
    deliveryTypes:[{value:'intent',label:'意向下发'},{value:'lowQuality',label:'低质下发'}],legacyDeliveryModes:[],
    deliveryHandling:(template,kind)=>template.handlingByKind?.[kind] || template,
    resolveDeliveryTarget:(ctx,type,id,snapshot)=>{const found=resolve('下发',id,snapshot);return found.ok?{id,label:found.application.name,type,application:found.application}:null;},
    intakeFieldProfile:()=>({fields:[{key:'dealer',options:[{value:'STORE',label:'示例门店'}]}]}),
    preRatingStatus:(ctx,categoryId)=>{requested.push({statusCategory:categoryId});return {status:'connected',application:{...app}};},
    roundFields:[],read:()=>({}),version:()=>null};
  const box={console,Date,Math,Map,Set,structuredClone,
    DSkynetIntakeFixtures:{categoryId:'DEFAULT',sourceApplicationId:'SOURCE',source:'来源',fields:[{key:'phone'},{key:'originalKey'}]},
    DSkynetConfig:settings,DSession:{context:()=>context,roleKey:()=>role,allowed:()=>true,can:()=>true},
    DRolePermissions:{moduleEnabled:()=>true},DOrganization:{members:()=>[{account:{id:'OP',enabled:true},member:{enabled:true,modules:['cloud'],pages:['PAGE-2202']}}]},
    DReview21Accounts:{read:()=>({workWeChat:'wx-worker'})},DReview21:{isLatest:()=>true,save:()=>saveSucceeds,saveFailure:()=> '模拟存储失败'},
    DIntegrationApplications:{resolveScenarioApplication:(ctx,scenario,id,snapshot)=>resolve(scenario,id,snapshot)},
    DSkynetPreRating:{query:(ctx,request)=>{requested.push(clone(request));return {status:'available',value:'A'};}}};
  box.window=box;
  const marker='  window.DSkynetIntake = Object.freeze({';
  assert(source.includes(marker));
  const exposed=source.replace(marker,"  window.IntakeScenarioTest = {cleanSameNumber,deliveryPolicy,directDeliveryPolicy,planFor,processingFor,scheduleColdTransfer,tickColdNurture,withPreRating,enterDelivery,finishDispatch,deliveryReviewFingerprint,deliveryReviewContent,wecomApplicationAccess,matchesWecomHandoff,appendScenarioEvidence};\n"+marker);
  vm.runInNewContext(exposed,box,{filename:'skynet-intake.js'});
  const api=box.DSkynetIntake,internal=box.IntakeScenarioTest;
  const template=(patch={})=>({id:'DT',version:'1.0',name:'下发模板',mapping:[{source:'phone',target:'客户手机'}],
    criteria:{intent:[],lowQuality:[]},deliveryTargetType:'externalSystem',deliveryTargetId:app.id,deliveryMode:'oneToOne',auditEnabled:false,
    application:{...app},...patch});
  const request=(patch={})=>({taskId:task.taskId,roundId:task.roundId,visitId:task.skynet.wecom.visitId,applicationId:app.id,connectionKey:app.connectionKey,...patch});
  return {box,api,internal,settings,app,context,task,state,requested,template,request,
    set available(value){available=value;},set currentApp(value){currentApp=value;},set saveSucceeds(value){saveSucceeds=value;},set role(value){role=value;}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('same-number window uses the chosen reference and retains the opening task',()=>{
  const f=fixture();
  const receipt=(id,time)=>({id,tenant:'TEN',brandId:'BRAND',categoryId:'CAT',assignmentRuleId:'RULE',
    mapped:{phone:'13800000001',leadAt:'2026-12-03T'+time},trace:[]});
  const first=receipt('FIRST','10:00');
  first.taskRelation='新建培育任务';
  Object.assign(f.task.skynet,{intakeId:first.id,assignmentRuleId:'RULE'});
  f.state.skynetReceipts=[first];
  const rule={id:'RULE',cleaning:{sameNumber:{windowMinutes:30,matchAction:'firstOnly'}}};
  const clean=row=>f.internal.cleanSameNumber(f.state,f.context,row,{},rule,{});

  const second=receipt('SECOND','10:20');
  clean(second);
  assert.equal(second.taskId,f.task.taskId);
  assert.equal(second.sameNumber.windowBasis,'first');
  f.state.skynetReceipts.unshift(second);
  const fixed=receipt('FIXED','10:35');
  clean(fixed);
  assert.equal(fixed.trace[0].branch,'expired');
  assert.equal(fixed.sameNumber.referenceReceiptId,first.id);

  rule.cleaning.sameNumber.windowBasis='previous';
  const third=receipt('THIRD','10:35');
  clean(third);
  assert.equal(third.trace[0].branch,'within');
  assert.equal(third.sameNumber.referenceReceiptId,second.id);
  assert.equal(third.sameNumber.anchorReceiptId,first.id);
  assert.equal(third.taskId,f.task.taskId);
  const filtered={...receipt('FILTERED','11:00'),taskRelation:'仅记录'};
  const otherRule={...third,id:'OTHER',assignmentRuleId:'OTHER',mapped:{...third.mapped,leadAt:'2026-12-03T11:02'}};
  f.state.skynetReceipts.unshift(otherRule,filtered,third);
  const boundary=receipt('BOUNDARY','11:05');
  clean(boundary);
  assert.equal(boundary.trace[0].branch,'expired');
  assert.equal(boundary.sameNumber.referenceReceiptId,third.id);
});
test('cold window delays a matched rule from round end and does not use original lead age',()=>{
  const f=fixture(), task=f.task;
  const rule={id:'cold',name:'转冷',event:'接入后',logic:'and',conditions:[],actions:['转冷线索'],
    coldRuleId:'COLD',coldWindowDays:1};
  const plan=f.internal.planFor({strategyTree:true,rules:[rule]},'接入后',{leadAt:'2010-01-01T08:00'});
  assert.equal(plan.action,'转冷线索');assert.equal(plan.coldWindowDays,1);
  task.skynet.lastRound={roundId:task.roundId,at:'2026-11-26T23:50:00+08:00'};
  const processing=f.internal.processingFor(plan,f.context);
  assert.equal(f.internal.scheduleColdTransfer(f.state,f.context,task,{},plan,processing).status,'待处理');
  const end=Date.parse(task.skynet.lastRound.at), due=end+86400000;
  assert.equal(task.skynet.pendingColdNurture.dueAt,due);
  assert.equal(task.skynet.pendingColdNurture.startedAt,end);
  assert.equal(f.state.skynetReceipts.length,0);
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due-1),0);
  assert.equal(task.taskStatus,'待处理');
  // Simulate a transfer receipt already written by the same business operation.
  // The due dispatcher must recover it and not generate a duplicate.
  f.state.skynetReceipts.push({id:'TRANSFER',tenant:'TEN',brandId:'BRAND',taskId:'NEXT',assignmentRuleId:'COLD',
    assignmentRuleName:'冷线索',assignmentRuleVersion:'1.0',status:'已匹配',coldTransfer:{fromTaskId:task.taskId}});
  const old=clone(task);
  f.saveSucceeds=false;
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due),0);
  assert.deepEqual(clone(task),old);
  f.saveSucceeds=true;
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due),1);
  assert.equal(task.taskStatus,'已结束');assert.equal(task.skynet.coldTransfer.taskId,'NEXT');
  assert.equal(task.skynet.pendingColdNurture,undefined);
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due+1),0);
  assert.equal(f.state.skynetReceipts.length,1);
});
test('invalid or canceled cold waits never advance and entry wait starts when the rule is selected',()=>{
  const f=fixture(), task=f.task;
  const plan={action:'转冷线索',coldWindowDays:7,coldRuleId:'COLD'};
  const receipt={id:'ENTRY',receivedAt:'2026-11-25T01:00:00Z'};
  const result=f.internal.scheduleColdTransfer(f.state,f.context,task,{},plan,{},receipt,Date.parse('2026-11-26T01:00:00Z'));
  assert.equal(result.status,'待处理');
  assert.equal(task.skynet.pendingColdNurture.dueAt,Date.parse('2026-12-03T01:00:00Z'));
  task.taskStatus='已结束';
  assert.equal(f.internal.tickColdNurture(f.state,f.context,Date.parse('2026-12-04T01:00:00Z')),0);
  f.internal.scheduleColdTransfer(f.state,f.context,task,{},plan,{});
  assert.equal(task.skynet.pendingColdNurture.dueAt,null);
  assert.equal(f.internal.tickColdNurture(f.state,f.context,Date.parse('2026-12-04T01:00:00Z')),0);
});
test('a new due wait invokes the actual cold allocation once and adds its receipt',()=>{
  const f=fixture(), task=f.task;
  f.box.DSkynetIntakeFixtures.historyCases=[];
  f.settings.businessType=(_context,id)=>({value:id,label:'冷线索'});
  f.settings.coldRule=(_book,id)=>({id,name:'冷线索分配规则',categoryId:'lxs',version:'1.0',
    tenantId:'TEN',brandId:'BRAND',cleaning:{logic:'and',conditions:[],onMatch:'stop',onMismatch:'stop'}});
  f.settings.matchRule=()=>true;
  f.settings.intakeFieldProfile=()=>({fields:[{key:'phone',businessKey:'phone',type:'text',label:'手机号'}]});
  task.skynet.lastRound={roundId:task.roundId,at:'2026-11-26T09:30:00+08:00'};
  const plan={action:'转冷线索',coldWindowDays:2,coldRuleId:'COLD'};
  f.internal.scheduleColdTransfer(f.state,f.context,task,{},plan,{});
  const due=task.skynet.pendingColdNurture.dueAt;
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due-1),0);
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due),1);
  assert.equal(f.state.skynetReceipts[0].coldTransfer.fromTaskId,task.taskId);
  assert.equal(f.state.skynetReceipts[0].categoryId,'lxs');
  assert.equal(f.state.skynetReceipts[0].assignmentRuleId,'COLD');
  assert.equal(f.internal.tickColdNurture(f.state,f.context,due+1),0);
  assert.equal(f.state.skynetReceipts.length,1);
});
test('external delivery policy rejects old mock targets without a stored application snapshot',()=>{
  const f=fixture(),template=f.template();delete template.application;
  const before=JSON.stringify(f.task);assert.match(f.internal.deliveryPolicy(f.context,template).error,/重新关联/);assert.equal(JSON.stringify(f.task),before);
});
test('external delivery resolves the stable application key and rejects changed connection versions',()=>{
  const f=fixture();let policy=f.internal.deliveryPolicy(f.context,f.template());assert.equal(policy.target.id,f.app.id);
  assert.equal(policy.target.application.appId,'supplier-appid');assert.equal(policy.target.application.revision,'cfg-1');
  f.currentApp={...f.app,revision:'cfg-2',connectionKey:'connection-2'};assert(f.internal.deliveryPolicy(f.context,f.template()).error);
});
test('internal delivery remains independent of external applications',()=>{
  const f=fixture();f.available=false;const policy=f.internal.deliveryPolicy(f.context,f.template({deliveryTargetType:'internalTenant',application:undefined}));
  assert.equal(policy.targetType,'internalTenant');assert(!policy.error);
});
test('direct delivery keeps its selected application and cannot reuse an unbound or changed system',()=>{
  const f=fixture(),receipt={categoryId:'CAT',mapped:{dealer:'STORE'}};
  const selected={type:'externalSystem',id:f.app.id,application:f.app};
  assert.equal(f.internal.directDeliveryPolicy(f.context,receipt,f.template(),selected).target.application.id,f.app.id);
  assert(f.internal.directDeliveryPolicy(f.context,receipt,f.template(),{type:'externalSystem',id:f.app.id}).error);
  f.available=false;assert(f.internal.directDeliveryPolicy(f.context,receipt,f.template(),selected).error);
});
test('selected WeCom strategy and direct-delivery strategy preserve bound application snapshots in the plan',()=>{
  const f=fixture(),base={id:'STRATEGY',name:'企微策略',logic:'and',conditions:[],children:[],actions:['企微培育'],wecomApplication:f.app};
  const plan=f.internal.planFor({strategyTree:true,rules:[base]},'接入后',{});
  assert.equal(plan.wecomApplication.id,f.app.id);assert.equal(f.internal.processingFor(plan,f.context).wecomApplication.revision,'cfg-1');
  const direct=f.internal.planFor({strategyTree:true,rules:[{...base,actions:['不经培育直接下发'],directDeliveryTargetType:'externalSystem',directDeliveryTargetId:f.app.id,directDeliveryApplication:f.app}]},'接入后',{});
  assert.equal(direct.directDeliveryTarget.application.connectionKey,f.app.connectionKey);
});
test('direct fields are frozen across audit and final manual dispatch without changing intake data',()=>{
  const f=fixture(),task=f.task;
  const input={id:'INTAKE',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',mapped:{dealer:'STORE',phone:task.phone}};
  task.skynet.intakeId=input.id;
  f.state.skynetReceipts.push(input);
  const fields=[{fieldId:'F',key:'intentLevel',label:'意向等级',value:'000018'}];
  const plan=f.internal.planFor({strategyTree:true,rules:[{id:'DIRECT',name:'直发',event:'接入后',logic:'and',
    conditions:[],actions:['不经培育直接下发'],children:[],directDeliveryTargetType:'externalSystem',
    directDeliveryTargetId:f.app.id,directDeliveryApplication:f.app,directDeliveryValues:fields}]},'接入后',{});
  fields[0].value='edited later';
  const policy=f.internal.directDeliveryPolicy(f.context,input,f.template({auditEnabled:true}),plan.directDeliveryTarget);
  assert.equal(policy.directStore.id,'STORE');
  const pending=f.internal.enterDelivery(f.state,f.context,task,plan,policy);
  assert.equal(pending.status,'待下发');
  assert.equal(pending.mappedFields.intentLevel,'000018');
  const lead={sourceLeadCode:'SOURCE-1',sourceApplicationId:'APP',receiptIds:[input.id],values:input.mapped};
  const prepared={mode:'oneToOne',label:'接入直发',internal:false,targets:[policy.target],receipt:input,values:input.mapped,
    assignments:[{kind:'native',lead,store:policy.directStore}]};
  assert.equal(JSON.parse(f.internal.deliveryReviewContent(task,policy,prepared))[0].intentLevel,'000018');
  const result=f.internal.finishDispatch(f.state,f.context,task,pending,policy,prepared,{});
  assert.equal(result.delivery.mappedFields.intentLevel,'000018');
  assert.equal(result.delivery.leads[0].mappedFields.intentLevel,'000018');
  assert.equal(f.state.skynetReceipts[0].leadDelivery.mappedFields.intentLevel,'000018');
  assert.equal(input.mapped.intentLevel,undefined);
});
test('pre-rating query receives the current business category and full application identity',()=>{
  const f=fixture(),facts=f.internal.withPreRating(f.context,{},f.task);const result=facts.queryPreRating();
  assert.equal(f.requested[0].statusCategory,'CAT');assert.equal(f.requested[1].categoryId,'CAT');
  assert.equal(f.requested[1].applicationId,f.app.id);assert.equal(f.requested[1].connectionKey,'connection-1');
  assert.equal(result.application.revision,'cfg-1');facts.queryPreRating();assert.equal(f.requested.length,2);
});
test('known non-matches fall through but unavailable multi-value facts hold the higher-priority strategy',()=>{
  const f=fixture();
  const matcher={structuredClone};
  matcher.window=matcher;
  vm.createContext(matcher);
  for (const file of ['mock/skynet-intake.js','js/skynet-config.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),matcher,{filename:file});
  }
  for (const key of ['matches','operators','preRatingField','unlimitedStrategyField','historyFields','previousFields','roundFields']) {
    f.settings[key]=matcher.DSkynetConfig[key];
  }
  const plan=(condition,facts)=>f.internal.planFor({strategyTree:true,rules:[
    {id:'higher',name:'高优先策略',logic:'and',conditions:[condition],actions:['人工外呼'],children:[]},
    {id:'lower',name:'低优先策略',logic:'and',conditions:[],actions:['预外呼'],children:[]}
  ]},'接入后',facts);
  const excluded={field:'rChannel',operator:'notEqual',value:['r1','r2']};
  assert.equal(plan(excluded,{rChannel:'r1'}).strategyNodeId,'lower');
  assert.equal(plan(excluded,{rChannel:'r3'}).strategyNodeId,'higher');
  for (const rChannel of [undefined,'',[]]) {
    const decision=plan(excluded,{rChannel});
    assert.equal(decision.action,'转待处理');
    assert.equal(decision.ruleEvaluations[1].disposition,'heldByMissing');
  }
  const rating={field:'preRating',operator:'equal',value:['A','B']};
  assert.equal(plan(rating,{queryPreRating:()=>({status:'available',value:'B'})}).strategyNodeId,'higher');
  assert.equal(plan(rating,{queryPreRating:()=>({status:'available',value:'C'})}).strategyNodeId,'lower');
  for (const status of ['timeout','unconnected','missing','unavailable']) {
    const decision=plan(rating,{queryPreRating:()=>({status})});
    assert.equal(decision.action,'转待处理');
    assert.equal(decision.ruleEvaluations[1].disposition,'heldByMissing');
  }
});
const predictiveHelper=fs.readFileSync(path.join(__dirname,'../js/predictive-ai-handoff.js'),'utf8');
function predictiveFixture(aiConditions = true) {
  const f=fixture(), {task,settings,context,state}=f;
  f.box.queueMicrotask=queueMicrotask;
  f.box.document={querySelector:()=>null};
  vm.runInNewContext(predictiveHelper,f.box);
  task.requiredMode='预外呼';task.taskStatus='待预外呼';
  Object.assign(task.skynet,{action:'预外呼',strategyNodeId:'predict',nurtureTemplateId:'N',nurtureTemplateVersion:'1.0',
    processing:{method:'预外呼',targetTaskType:'预外呼'}});
  const condition=(key,value)=>({logic:'and',conditions:[{field:'round.'+key,operator:'equal',value}]});
  const template=f.template({categoryId:'CAT',
    criteria:{intent:[condition('callStatus','已接通')],lowQuality:[]},
    aiCriteria:{intent:aiConditions?[condition('aiCallStatus','已接通')]:[],lowQuality:[]},
    fieldsByChannel:{intent:{ai:[{target:'AI时长',label:'AI时长',sourceId:'duration',required:true}],
      manual:[{target:'备注',label:'备注',followupKey:'remark',required:true}]}}});
  const nurture={categoryId:'CAT',roundFlow:true,strategyTree:true,rules:[
    {id:'predict',actions:['预外呼'],children:[{id:'done',actions:['结束培育'],conditions:[{field:'unlimited'}]}]}]};
  settings.version=(_,kind,id,version)=>version==='1.0' ? kind==='nurtureTemplates'&&id==='N' ? nurture :
    kind==='deliveryTemplates'&&id==='DT' ? template : null : null;
  settings.unlimitedStrategyField={key:'unlimited',label:'不限'};
  settings.aiDeliveryStatusKey='round.aiCallStatus';
  settings.previousFields=[];settings.historyFields=[];
  settings.operators=[{value:'equal',label:'等于'}];
  settings.durationSeconds=value=>Number.isSafeInteger(value)&&value>=0?value:null;
  settings.matches=(condition,facts)=>facts.round?.[condition.field.split('.')[1]]===condition.value;
  const event={taskId:task.taskId,roundId:task.roundId};
  const predictive=(voiceNavigation='演示导航',patch={})=>f.api.applyPredictiveResult(state,context,task,
    {...event,type:'predictive',callId:'CALL-P',callbackId:'CB-1',voiceNavigation,...patch});
  const ai=(patch={})=>f.api.applyPredictiveResult(state,context,task,
    {...event,type:'ai',callId:'CALL-A',predictiveCallId:'CALL-P',final:true,supplierId:'SUP',
      aiCallStatus:'已接通',durationSeconds:0,endedAt:'2026-11-27T08:00:00+08:00',...patch});
  const visit=()=>{
    task.followupResult='有意向';
    task.followupHistory.push({taskId:task.taskId,roundId:task.roundId,seat:task.ownerId,result:task.followupResult,
      contact:'已接通',callMode:'预外呼',details:{remark:'本轮人工'}});
  };
  return {...f,predictive,ai,visit,deliveryTemplate:template};
}
test('callback marks predictive to AI and waits for related AI result without borrowing manual fields',()=>{
  const f=predictiveFixture(); f.visit();
  assert.match(f.api.completeRound(f.state,f.context,f.task).warning,/等待预外呼/);
  assert.equal(f.predictive('',{ivrId:1001,ivrName:''}).outcome.status,'待处理');
  assert.equal(f.task.skynet.predictiveHandoff.stage,'awaitAi');
  assert.equal(f.predictive('',{ivrId:1001,ivrName:''}).duplicate,true);
  assert.equal(f.ai({roundId:'TASK-99'}).ignored,true);
  assert.equal(f.ai({callId:'WRONG',predictiveCallId:'OTHER'}).outcome.status,'待处理');
  assert.equal(f.ai({intentionLevel:'HIGH',details:{leadStatus:'HQ_HIGH_INTENT'},
    startTime:'2026-11-27T07:59:30+08:00',summary:'原 AI 通话小结'}).outcome.delivery.status,'已下发');
  const aiCall=f.state.callRecords.find(row=>row.callId==='CALL-A');
  assert.equal(aiCall.startedAt,'2026-11-27T07:59:30+08:00');
  assert.equal(aiCall.aiSummary,'原 AI 通话小结');
  assert.equal(f.task.skynet.delivery.mappedFields['AI时长'],0);
  assert(!Object.hasOwn(f.task.skynet.delivery.mappedFields,'备注'));
  assert.equal(f.task.skynet.lastRound.callMethod,'AI 外呼');
  assert.equal(f.task.skynet.lastRound.aiIntentLevel,'HIGH');
  assert.equal(f.task.skynet.lastRound.aiLeadStatus,'HQ_HIGH_INTENT');
  assert.equal(f.task.skynet.lastRound.predictiveHandoff.plannedMethod,'预外呼');
  assert.equal(f.task.roundId,'TASK-01');assert.equal(f.task.skynet.completedRounds.length,1);
  assert.equal(f.ai().ignored,true);assert.equal(f.task.skynet.scenarioCalls.filter(x=>x.status==='success').length,1);
});
test('AI callback routes by its intent and lead status even with conflicting human values',()=>{
  for (const hasStatus of [true,false]){
    const f=predictiveFixture();
    f.settings.aiIntentLevelKey='round.aiIntentLevel';
    f.settings.aiLeadStatusKey='round.aiLeadStatus';
    const conditions=f.deliveryTemplate.aiCriteria.intent[0].conditions;
    for(const [field,value] of [[f.settings.aiIntentLevelKey,'HIGH'],[f.settings.aiLeadStatusKey,'HQ_HIGH_INTENT']]){
      conditions.push({field,operator:'equal',value:[value],aiValueOptions:[{value,label:value}]});
    }
    f.visit();
    Object.assign(f.task.followupHistory.at(-1).details,{intentLevel:'LOW',leadStatus:'HQ_HIGH_INTENT'});
    f.predictive();
    f.ai({intentionLevel:'HIGH',...(hasStatus?{leadStatus:'HQ_HIGH_INTENT'}:{})});
    assert.equal(f.task.skynet.lastRound.deliveryGate.outcome,hasStatus?'matched':'missing');
    if(hasStatus)assert.equal(f.task.skynet.delivery.status,'已下发');
    else {
      assert.equal(f.task.taskStatus,'待处理');
      assert.equal(f.task.skynet.delivery,undefined);
    }
  }
});
test('transferred without bound AI conditions goes to admin immediately and is not delivery review',()=>{
  const f=predictiveFixture(false);
  assert.equal(f.predictive().outcome.status,'待处理');
  assert.equal(f.task.skynet.predictiveHandoff.stage,'admin');
  assert.equal(f.task.skynet.processing.destination,'待管理员判断');
  assert.match(f.task.waitReason,/未配置 AI 外呼下发条件/);
  f.ai();assert.equal(f.task.skynet.predictiveHandoff.stage,'admin');
  assert.equal(f.task.skynet.delivery,undefined);
  assert.equal(f.task.roundId,'TASK-01');
});
test('confirmed no transfer stays on manual results, and AI not matched proceeds to the original next strategy',()=>{
  const manual=predictiveFixture();manual.visit();
  const outbound=manual.predictive('').outcome.delivery;
  assert.equal(outbound.status,'已下发');assert.equal(outbound.mappedFields['备注'],'本轮人工');
  assert.equal(manual.task.skynet.lastRound.callMethod,'预外呼');
  assert.equal(manual.task.skynet.predictiveHandoff.transferred,false);
  const moved=predictiveFixture();assert.equal(moved.ai({aiCallStatus:'无人接听'}).outcome.status,'待处理');
  assert.equal(moved.task.skynet.predictiveHandoff.stage,'awaitCallback');
  assert.equal(moved.predictive().outcome.status,'已结束');
  assert.equal(moved.task.skynet.lastRound.deliveryGate.outcome,'notMatched');
  assert(!moved.task.skynet.delivery);
});
test('only callback results derive the list/detail flag and not task setup or absence',()=>{
  const {box}=predictiveFixture();
  const h=box.DPredictiveAiHandoff;
  assert.equal(h.label({ivrId:'123',voiceNavigation:'配置项'}),'待确认');
  assert.equal(h.label({predictiveCallback:{callbackId:'P',voiceNavigation:'流程'}}),'是');
  assert.equal(h.label({predictiveCallback:{callbackId:'P',voiceNavigation:' '}}),'否');
  const queried={alictiCdr:{kind:'predictive',raw:{status:43,statusDesc:'双方接听',ivrName:'',ivrId:1001,bridgeTime:1758792125,endTime:1758792159}}};
  assert.equal(h.label(queried),'待确认');
  assert.equal(h.label({...queried,predictiveCallback:{callbackId:'P',voiceNavigation:''}}),'否');
  for (const [fields,label] of [[{ivrId:1001,ivrName:''},'是'],[{ivrId:null,ivrName:' 机器人 '},'是'],
    [{ivrId:null,ivrName:'  '},'否'],[{ivrId:0,ivrName:'',voiceNavigation:'旧值'},'否'],[{ivrId:'0'},'否'],[{},'待确认']]) {
    assert.equal(h.label({predictiveCallback:{callbackId:'P',...fields}}),label);
  }
});
test('CDR projects only a uniquely correlated predictive callback in the authorized tenant and round',()=>{
  const {context,task,box}=predictiveFixture();
  context.scope.tenant.enterpriseId='ENT';
  const resolve=box.DPredictiveAiHandoff.readForCdr;
  const call={callId:'PRED',callType:'预外呼',tenantId:'TEN',enterpriseId:'ENT',taskId:'CLOUD-TASK-ID'};
  const saved={callId:'PRED',callType:'预外呼',tenant:'TEN',brandId:'BRAND',taskId:task.taskId,roundId:task.roundId,
    predictiveCallback:{callbackId:'R1',ivrId:1001}};
  const result=(patch={},rows=[saved])=>resolve({...call,...patch},context,()=>rows).transferred;
  assert.equal(result(),true,'native task ID is the platform task, not a nurture task ID');
  const no={...saved,predictiveCallback:{callbackId:'R2',ivrName:''}};
  assert.equal(result({},[no]),false);
  assert.equal(result({alictiCdr:{raw:{ivrId:1001}}},[]),null);
  assert.equal(result({tenantId:'FOREIGN'}),null);
  assert.equal(result({brandId:'FOREIGN'}),null);
  assert.equal(result({enterpriseId:'FOREIGN'}),null);
  assert.equal(result({roundId:'WRONG'}),null);
  assert.equal(result({nurtureTaskId:'WRONG'}),null);
  assert.equal(result({callId:'UNRELATED'}),null);
  assert.equal(result({callType:'人工外呼'}),null);
  assert.equal(result({},[saved,{...no,roundId:'TASK-02'}]),null);
  assert.equal(result({roundId:'TASK-02'},[saved,{...no,roundId:'TASK-02'}]),false);
  assert.equal(resolve(call,context,()=>null).transferred,null);
});
test('the persisted callback also wins for routing when a native row retains an older callback',()=>{
  const f=predictiveFixture(false),{api,context,state,task,box}=f;
  const row={tenantId:task.tenant,brandId:task.brandId,taskId:task.taskId,roundId:task.roundId,callId:'SAME',
    callType:'预外呼',predictiveCallback:{callbackId:'OLD',ivrName:''}};
  const native={DNativeContext:{context},CloudCallData:{calls:[row]}};
  const saved=api.applyPredictiveResult(state,context,task,{type:'predictive',taskId:task.taskId,
    roundId:task.roundId,callId:'SAME',callbackId:'NEW',ivrId:1001},native);
  assert.equal(saved.ok,true);
  assert.equal(task.skynet.predictiveHandoff.stage,'admin');
  assert.equal(box.DPredictiveAiHandoff.readForCdr(row,context,()=>state.callRecords).transferred,true);
});
test('automatic external delivery stores the selected application, external reference and transactional evidence',()=>{
  const f=fixture(),plan={action:'进入下发判断',event:'本轮培育完成',conditions:[],outcome:'matched'};
  const policy=f.internal.deliveryPolicy(f.context,f.template());const delivery=f.internal.enterDelivery(f.state,f.context,f.task,plan,policy);
  assert.equal(delivery.status,'已下发');assert.equal(delivery.application.id,f.app.id);assert.equal(delivery.externalId,'MOCK-DELIVERY-TASK-01');
  assert.equal(delivery.mappedFields['客户手机'],f.task.phone);assert.equal(f.task.skynet.scenarioCalls.length,1);
  assert.equal(f.task.skynet.scenarioCalls[0].status,'success');assert(!JSON.stringify(delivery).includes('https://'));
});
test('new output fields gate actual automatic delivery and use only the bound channel and result type',()=>{
  const f=fixture(),{task}=f;
  const fieldsByChannel={lowQuality:{manual:[{target:'备注',label:'备注',followupKey:'remark',required:true}]},
    intent:{manual:[{target:'备注',label:'备注',fixedValue:'意向模板值'}]}};
  const plan={action:'进入下发判断',event:'本轮培育完成',outcome:'matched',deliveryGate:{type:'lowQuality'}};
  const policy=f.internal.deliveryPolicy(f.context,f.template({fieldsByChannel}),'lowQuality');
  task.skynet.lastRound={roundId:task.roundId,callMethod:'人工外呼'};
  task.followupHistory=[{taskId:task.taskId,roundId:'TASK-00',details:{remark:'前一轮'}}];
  const held=f.internal.enterDelivery(f.state,f.context,task,plan,policy);
  assert.equal(held.status,'待处理');assert.match(held.reason,/备注/);
  assert(!task.skynet.scenarioCalls);assert(!task.skynet.delivery);
  task.followupHistory.push({taskId:task.taskId,roundId:task.roundId,details:{remark:'这一轮'}});
  const sent=f.internal.enterDelivery(f.state,f.context,task,plan,policy);
  assert.equal(sent.status,'已下发');assert.equal(sent.mappedFields['备注'],'这一轮');
  assert.equal(task.skynet.scenarioCalls.length,1);
});
test('manual delivery success preserves the application evidence and save failure rolls it all back',()=>{
  for(const success of [true,false]) {
    const f=fixture(),template=f.template({auditEnabled:true}),policy=f.internal.deliveryPolicy(f.context,template);
    const pending={status:'待下发',roundId:'TASK-01',templateId:'DT',templateVersion:'1.0'};
    f.task.taskStatus='待下发';f.task.skynet.delivery=pending;f.saveSucceeds=success;
    const before=JSON.stringify(f.task);
    const result=f.internal.finishDispatch(f.state,f.context,f.task,pending,policy,{mode:'oneToOne',label:'1 发 1',internal:false,targets:[policy.target],values:{phone:f.task.phone},assignments:[]},{});
    if(success){assert(result.ok);assert.equal(result.delivery.application.id,f.app.id);assert.equal(f.task.skynet.scenarioCalls.length,1);}
    else {assert(result.error);assert.equal(JSON.stringify(f.task),before);}
  }
});
test('manual dispatch and review content carry the resolved output without replacing system identifiers',()=>{
  const f=fixture(),template=f.template({auditEnabled:true,mapping:[{source:'originalKey',target:'线索编号'},{source:'remark',target:'说明'}]});
  const policy=f.internal.deliveryPolicy(f.context,template);
  const base={mode:'oneToOne',label:'1 发 1',internal:false,targets:[policy.target],values:{originalKey:'L-1',remark:'来件旧值'},assignments:[]};
  const prepared={...base,roundOutput:[['说明','本轮填写'],['分数',0]]};
  const changed={...base,roundOutput:[['说明','已修改'],['分数',0]]};
  assert.notEqual(f.internal.deliveryReviewContent(f.task,policy,prepared),f.internal.deliveryReviewContent(f.task,policy,changed));
  const result=f.internal.finishDispatch(f.state,f.context,f.task,{status:'待下发',roundId:'TASK-01'},policy,prepared,{});
  assert(result.ok);assert.deepEqual(clone(result.delivery.mappedFields),{'线索编号':'L-1','说明':'本轮填写','分数':0});
});
test('delivery review fingerprints pin external connection versions while retaining internal selections',()=>{
  const f=fixture(),base={mode:'oneToOne',targets:[{type:'externalSystem',id:f.app.id,application:f.app}],assignments:[]};
  const old=f.internal.deliveryReviewFingerprint(base),changed=f.internal.deliveryReviewFingerprint({...base,targets:[{...base.targets[0],application:{...f.app,connectionKey:'new'}}]});
  assert.notEqual(old,changed);
  assert.equal(f.internal.deliveryReviewFingerprint({...base,targets:[{type:'internalTenant',id:'TEN-2'}]}),JSON.stringify(['oneToOne',[['internalTenant','TEN-2']],[],[]]));
});
test('WeCom workbench exposes its selected application and blocks absent, stale or unavailable bindings without mutation',()=>{
  const f=fixture();let view=f.api.wecomWorkbenchState(f.state,f.context,f.task);assert(view.canAct);assert.equal(view.applicationId,f.app.id);
  for(const unavailable of ['changed','missing','removed']) {
    const current=fixture();if(unavailable==='changed')current.currentApp={...current.app,connectionKey:'changed'};
    if(unavailable==='missing'){delete current.task.skynet.wecom.application;delete current.task.skynet.processing.wecomApplication;}
    if(unavailable==='removed')current.available=false;
    const before=JSON.stringify(current.task);view=current.api.wecomWorkbenchState(current.state,current.context,current.task);
    assert(!view.canAct);assert(view.applicationUnavailable);assert(view.reason);assert.equal(JSON.stringify(current.task),before);
  }
});
test('WeCom rejects stale application identity and wrong task/round without advancing or logging success',()=>{
  const f=fixture(),before=JSON.stringify(f.task);
  for(const patch of [{applicationId:'other'},{connectionKey:'stale'},{roundId:'OLD'},{taskId:'OTHER'}]) {
    const result=f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'friendship',outcome:'friend',...patch}));
    assert(result.error);assert.equal(JSON.stringify(f.task),before);
  }
});
test('WeCom actual friendship and handoff actions save application identity and result evidence with the task',()=>{
  const f=fixture();assert(f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'friendship',outcome:'friend'})).ok);
  assert.equal(f.task.skynet.wecom.status,'待推送企微移交包');assert.equal(f.task.skynet.scenarioCalls[0].operation,'企微好友核验');
  assert(f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'push',outcome:'success'})).ok);
  const wecom=f.task.skynet.wecom;assert.equal(wecom.handoff.applicationId,f.app.id);assert.equal(wecom.handoff.connectionKey,'connection-1');
  assert.equal(wecom.status,'待企微完成回包');assert.equal(f.task.skynet.scenarioCalls.length,2);
  assert(!f.internal.matchesWecomHandoff(wecom,f.request({connectionKey:'old'})));assert(f.internal.matchesWecomHandoff(wecom,f.request()));
});
test('WeCom failed outcomes remain retryable and storage failure restores application audit and original state',()=>{
  const f=fixture();assert(f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'friendship',outcome:'failed'})).ok);
  assert.equal(f.task.skynet.wecom.status,'待核验好友');assert.equal(f.task.skynet.scenarioCalls[0].status,'failed');
  const before=JSON.stringify(f.task);f.saveSucceeds=false;
  const result=f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'friendship',outcome:'friend'}));
  assert(result.error);assert.equal(JSON.stringify(f.task),before);
});
test('WeCom progress callbacks use the bound handoff identity and duplicate callback ids do not create new evidence',()=>{
  const f=fixture();assert(f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'friendship',outcome:'friend'})).ok);
  assert(f.api.simulateWecomAction(f.state,f.context,f.task,f.request({action:'push',outcome:'success'})).ok);
  const request=f.request({action:'progress',callbackId:'CALLBACK-1',result:'客户考虑中',note:'已沟通'});
  assert(f.api.simulateWecomAction(f.state,f.context,f.task,request).ok);
  const before=JSON.stringify(f.task),duplicate=f.api.simulateWecomAction(f.state,f.context,f.task,request);
  assert(duplicate.ok && duplicate.duplicate);assert.equal(JSON.stringify(f.task),before);
  assert.equal(f.task.skynet.scenarioCalls.at(-1).externalId,'CALLBACK-1');
});
test('pending delivery samples are scoped, staged without changing real work, and only use the mock sink',()=>{
  const f=fixture();
  f.box.DApp={currentPage:()=> 'PAGE-2202'};
  f.box.DSkynetIntakeFixtures.historyCases=[];
  f.settings.businessType=()=>({value:'CAT',label:'当前分类'});
  f.settings.intakeFieldProfile=()=>({fields:['originalKey','name','phone'].map(key=>
    ({key,businessKey:key,type:key==='phone'?'phone':'text',required:true,label:key}))});
  f.settings.defaultDeliveryMapping=()=>[{source:'phone',target:'手机'}];
  assert.ok(f.api.canStageWorkbenchDeliverySamples(f.state,f.context));
  const before=JSON.stringify(f.state);
  const stage=f.api.stageWorkbenchDeliverySamples(f.state,f.context);
  assert.equal(stage.error,undefined,stage.error);
  assert.equal(stage.samples.length,2);
  assert.equal(JSON.stringify(f.state),before);
  assert.deepEqual(Array.from(stage.samples,row=>row.taskStatus),['下发待确认','待下发']);
  assert.ok(stage.samples.every(row=>row.ownerId==='SEAT'&&row.skynet.delivery.dispatchScope==='roundIntentStores'&&
    row.skynet.delivery.target.id==='DEMO-WORKBENCH-SINK'&&!row.skynet.delivery.application));
  assert.deepEqual(Array.from(stage.samples,row=>row.skynet.delivery.type),['intent','lowQuality']);
  assert.ok(stage.samples.every(row=>row.skynet.delivery.typeSource==='deliveryGate'));
  Object.assign(f.state,{records:stage.records,skynetReceipts:stage.receipts,skynetSequences:stage.sequences});
  assert.equal(f.api.canStageWorkbenchDeliverySamples(f.state,f.context),false);
  assert(f.api.stageWorkbenchDeliverySamples(f.state,f.context).error);
  for(const row of stage.samples)row.skynet.delivery.status='待下发审核';
  assert.equal(f.api.canStageWorkbenchDeliverySamples(f.state,f.context),false);
  f.box.DApp.currentPage=()=> 'PAGE-21015';
  assert.equal(f.api.canStageWorkbenchDeliverySamples(f.state,f.context),false);
});
test('cold callback gap uses strict elapsed days only for the next-callback result',()=>{
  const f=fixture();
  const configBox={structuredClone};
  configBox.window=configBox;
  vm.createContext(configBox);
  for (const file of ['mock/skynet-intake.js','js/skynet-config.js']) {
    let src=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
    if (file==='js/skynet-config.js') src=src.replace('  window.DSkynetConfig =','  window.testingColdCallback={coldCallbackConditions};\n  window.DSkynetConfig =');
    vm.runInContext(src,configBox);
  }
  for (const key of ['matches','operators','preRatingField','unlimitedStrategyField','historyFields','previousFields','roundFields']) {
    f.settings[key]=configBox.DSkynetConfig[key];
  }
  const field={key:'round.result',options:[{value:'NEXT',label:'下次回访',aliases:['下次回访','id-next']}]};
  const raw={field:field.key,operator:'equal',value:['NEXT','休眠未购'],taskValueAliases:[{alias:'下次回访',value:'NEXT'},{alias:'id-next',value:'NEXT'}]};
  const normalize=days=>configBox.testingColdCallback.coldCallbackConditions([{...raw,coldCallbackMinDays:days}],[raw],[field],true)[0];
  assert.throws(()=>normalize(''),/回访间隔/);
  assert.throws(()=>normalize('3.5'),/回访间隔/);
  const saved=normalize('3');
  assert.equal(saved.coldCallbackResult,'NEXT');
  const child={id:'COLD',name:'转冷',conditions:[saved],actions:['转冷线索'],logic:'or',children:[],coldRuleId:'COLD-DESTINATION',coldWindowDays:7};
  const fallback={id:'MANUAL',name:'继续人工',conditions:[],actions:['人工外呼'],logic:'and',children:[],fallback:true};
  const template={strategyTree:true,rules:[{id:'ROOT',conditions:[],actions:['人工外呼'],children:[child,fallback]}]};
  const run=(result,nextAt,completedAt='2026-11-26T04:00:00Z',savedResult)=>f.internal.planFor(template,'本轮培育完成',
    {round:{number:1,result},deliveryFollowup:{result:savedResult,nextAt,completedAt}},{strategyParentId:'ROOT'});
  const below=run('下次回访','2026-11-29T11:59');
  assert.equal(below.action,'人工外呼');
  assert.equal(run('下次回访','2026-11-29T12:00').action,'人工外呼');
  const exceeds=run('id-next','2026-11-29T12:01');
  assert.equal(exceeds.action,'转冷线索');
  assert.equal(exceeds.coldWindowDays,7);
  assert(exceeds.conditions[0].coldCallbackWindow.gapDays>3);
  const missing=run('下次回访','');
  assert.equal(missing.outcome,'missing');
  assert.equal(missing.action,'转待处理');
  assert.equal(run('休眠未购','').action,'转冷线索');
  const previousResult={...field,key:'previous.form:result',followupKey:'visitResult'};
  const previousCondition={...raw,field:previousResult.key,followupKey:'visitResult',followupLabel:'上一轮回访结果'};
  child.conditions=configBox.testingColdCallback.coldCallbackConditions(
    [{...previousCondition,coldCallbackMinDays:'3'}],[previousCondition],[previousResult],true);
  assert.equal(run('未接通','2026-11-29T12:01',undefined,'下次回访').action,'转冷线索');
  assert.equal(run('下次回访','2026-11-29T12:01',undefined,'未接通').action,'人工外呼');
  assert.equal(run('下次回访','2026-11-29T12:01').outcome,'missing');
  const contact={field:'previous.form:contact',operator:'equal',value:'CONNECTED',followupKey:'contactStatus',
    followupLabel:'上一轮接触状态',taskValueAliases:[{alias:'接通-id',value:'CONNECTED'}]};
  child.conditions=[contact];
  const contactDecision=deliveryFollowup=>f.internal.planFor(template,'本轮培育完成',
    {contactStatus:'CONNECTED',round:{number:1,callStatus:'已接通'},deliveryFollowup},{strategyParentId:'ROOT'});
  assert.equal(contactDecision({options:{contactStatus:'接通-id'},details:{contactStatus:'未接通'}}).outcome,'matched');
  assert.equal(contactDecision({details:{}}).outcome,'missing');
});
console.log('\n'+passed+' scenario intake checks passed.');
