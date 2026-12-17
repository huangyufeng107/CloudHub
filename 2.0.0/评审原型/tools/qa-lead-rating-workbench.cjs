'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.resolve(__dirname,'..');
const ruleSource = fs.readFileSync(path.join(base,'js/lead-rating-rules.js'),'utf8');
const bridgeSource = fs.readFileSync(path.join(base,'js/lead-rating-workbench.js'),'utf8');
const workbenchSource = fs.readFileSync(path.join(base,'js/workbench.js'),'utf8');
const intakeSource = fs.readFileSync(path.join(base,'js/skynet-intake.js'),'utf8');
const clone = value => structuredClone(value);
let passed=0;

async function harness({manual='A',ai='B',expectedFinal='B'}={}) {
  const admin={account:{id:'ADMIN'},role:'admin',scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'ENT'}}};
  const operator={...admin,account:{id:'OP'},role:'ops'};
  let actor=admin,latest=true,failSave=false,page='PAGE-2202';
  const timers=[],storage=new Map(),toasts=[];
  const counts={ui:0,background:0,go:0,complete:0};
  const state={tenant:'TEN',seatId:'SEAT',records:[],seats:[{id:'SEAT',tenant:'TEN',accountId:'OP',enabled:true,bindingState:'已关联'}],effects:[]};
  let persisted=clone(state);
  const field={id:'intent',businessKey:'intentLevel',type:'select',usage:'FOLLOWUP',enabled:true,
    options:['A','B','C'].map(value=>({id:'ID-'+value,label:'等级'+value,businessKey:value}))};
  const schema={label:'业务分类',categoryId:'CATEGORY',fields:[field]};
  const catalog={ok:true,brandId:'BRAND',scope:{tenantId:'TEN',brandId:'BRAND'},revision:1,
    rows:[{id:'CATEGORY',enabled:true,configurationVersion:1,fields:[{fieldId:'intent',enabled:true}]}],fields:[field]};
  const box={console,Date,Math,structuredClone,
    setTimeout:callback=>{timers.push(callback);return timers.length;},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    DSession:{prefix:'qa-bridge:',context:()=>actor,canWrite:()=>actor.role==='admin',allowed:()=>true,can:()=>true},
    DIntegrationApplications:{canManage:()=>actor.role==='admin',tenants:()=>[{id:'TEN',brandId:'BRAND'}],
      bindings:()=>({ok:true,rows:[{type:'leadRating',editable:true}]}),status:()=>({status:'connected',application:{id:'AGENT'}})},
    DModuleHost:{readCatalog:async()=>clone(catalog),currentCatalog:()=>clone(catalog)},
    DReview21DccFollowupFields:{fieldKey:value=>value.businessKey,taskForm:()=>clone(schema)},
    DApp:{currentPage:()=>page},
    DReview21:{state:()=>state,ensureState:async()=>state,isLatest:()=>latest,canUseWorkbench:()=>true,
      save(value){counts.background++;if(!latest||failSave)return false;persisted=clone(value);return true;}},
    DSkynetIntake:{completeRound(value,context,record){
      counts.complete++;
      assert.equal(box.DLeadRatingWorkbench.pending(record),false,'business routing cannot run while AI remains pending');
      assert.equal(record.intentLevel,expectedFinal);
      record.taskStatus='已结束';record.waitReason='';
      record.skynet={...record.skynet,delivery:{status:'已下发',roundId:record.roundId},processing:{status:'已结束'}};
      value.effects.push({taskId:record.taskId,roundId:record.roundId});
      return {status:'已结束'};
    }}
  };
  box.window=box;vm.createContext(box);
  vm.runInContext(ruleSource,box,{filename:'lead-rating-rules.js'});
  vm.runInContext(bridgeSource,box,{filename:'lead-rating-workbench.js'});
  const options=await box.DLeadRatingRules.loadOptions(admin,'TEN');assert.equal(options.ok,true,options.error);
  const saved=box.DLeadRatingRules.saveConfig(admin,{tenantId:'TEN',expectedRevision:0,optionsRevision:options.revision,enabled:true,sceneIds:['highIntent','lost'],categoryIds:['CATEGORY'],
    rows:[{id:'highIntent',manualValues:['A'],aiValues:['B'],fallback:'C'},
      {id:'lost',manualValues:['A'],aiValues:['B'],fallback:'C'}]});
  assert.equal(saved.ok,true,saved.error);actor=operator;
  const record={id:'REC',taskId:'TASK',tenant:'TEN',brandId:'BRAND',ownerId:'SEAT',categoryId:'CATEGORY',
    taskStatus:'已完成',roundId:'ROUND',intentLevel:manual,visitDetails:{intentLevel:manual?'等级'+manual:null},visitOptionValues:{intentLevel:manual?'ID-'+manual:null},
    originalKey:'EXT-ONE',localLeadCode:'LEAD-ONE',categoryContext:'CATEGORY',phone:'13800000000',
    businessImportSnapshot:{schema:1,fields:[{key:'originalIntent',label:'导入原值'}],values:{originalIntent:'导入值A'}},
    followupCount:1,followupResult:'意向线索下发',followupNote:'回访备注',skynet:{roundId:'ROUND',assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0',processing:{status:'处理中'}},
    followupHistory:[{visitId:'VISIT',roundId:'ROUND',factsVersion:'FACT',seat:'SEAT',result:'意向线索下发',
      details:{intentLevel:manual?'等级'+manual:null,other:'保留字段'},note:'原回访备注',leadStatus:'HQ_HIGH_INTENT',contact:'已接通',callMode:'人工外呼'}]};
  state.records.push(record,{...clone(record),id:'OTHER-REC',taskId:'OTHER-TASK',originalKey:'EXT-TWO',localLeadCode:'LEAD-TWO',intentLevel:'C'});
  const root={isConnected:true,ownerDocument:{defaultView:{}}};
  const ui={esc:value=>String(value??''),toast:value=>toasts.push(value),go(){counts.go++;},
    save(message,onFailure){counts.ui++;if(!latest||failSave){onFailure?.();return false;}persisted=clone(state);return true;}};
  function stage() {
    const request=box.DLeadRatingRules.stage(record,operator,{roundId:'ROUND',visitId:'VISIT',factsVersion:'FACT',
      mode:'人工外呼',leadStatus:'HQ_HIGH_INTENT',result:'意向线索下发',contact:'已接通',manual,manualOriginal:manual?'等级'+manual:null,allowed:['A','B','C']});
    assert.equal(request.requested,true,request.error);box.DLeadRatingWorkbench.hold(record);
    record.ratingEvaluation.simulation={status:'success',value:ai};return request;
  }
  const bridge=box.DLeadRatingWorkbench;
  return {box,state,record,root,ui,bridge,counts,timers,toasts,stage,
    persist:()=>ui.save('正式回访保存'),schedule:()=>bridge.schedule(state,state.records[0],root,ui),
    run:async()=>{const callback=timers.shift();assert(callback,'expected scheduled callback');await callback();},
    get persisted(){return persisted;},set latest(value){latest=value;},set failSave(value){failSave=value;},
    leave(){root.isConnected=false;page='PAGE-21022';},set actor(value){actor=value;},operator};
}
async function test(name,run){await run();passed++;console.log('PASS '+name);}

(async()=>{
  await test('formal-submit source schedules only after successful save, and not during draft save',async()=>{
    const formal=workbenchSource.slice(workbenchSource.indexOf('    form.addEventListener("submit", (event) => {'),workbenchSource.indexOf('\n  sections.queue ='));
    const saved=formal.indexOf('if (ui.save(message,rollback)) {');
    assert(saved>=0);assert(formal.indexOf('DLeadRatingWorkbench.schedule',saved)>saved);
    const draft=workbenchSource.slice(workbenchSource.indexOf('form.querySelector("[data-wb-save-draft]")'),workbenchSource.indexOf('    form.elements.result.addEventListener'));
    assert(!draft.includes('DLeadRatingRules.stage'));assert(!draft.includes('DLeadRatingWorkbench.schedule'));
    const h=await harness();h.stage();assert.equal(h.timers.length,0);assert.equal(h.counts.complete,0);h.persist();h.schedule();
    assert.equal(h.persisted.records[0].ratingEvaluation.status,'pending');assert.equal(h.persisted.records[0].skynet.delivery,undefined);
    assert.equal(h.counts.complete,0);assert.equal(h.timers.length,1);
  });
  await test('actual completeRound and completeFollowup pending guards do not reach routing',async()=>{
    for(const name of ['completeRound','completeFollowup']){
      const at=intakeSource.indexOf('  function '+name+'('),offset=intakeSource.slice(at).search(/\n    (?:const|let) latest =/),end=at+offset;
      assert(at>=0&&end>at);const guard=intakeSource.slice(at,end)+'\nreturn {unexpected:true};\n}';
      const box={DReview21:{isLatest:()=>true},DLeadRatingWorkbench:{pending:()=>true}};box.window=box;vm.createContext(box);
      vm.runInContext(guard+'\nthis.result='+name+'({}, {}, {taskStatus:"待处理",waitReason:"等待评级"});',box);
      assert.equal(box.result.action,'线索评级中');assert.equal(box.result.unexpected,undefined);
    }
  });
  await test('one callback writes resolved grade and resumes routing exactly once',async()=>{
    const h=await harness();const imported=clone(h.record.businessImportSnapshot),other=clone(h.state.records[1]);
    h.stage();h.persist();h.schedule();h.schedule();assert.equal(h.timers.length,1);await h.run();
    const record=h.state.records[0];assert.equal(record.intentLevel,'B');assert.equal(record.visitDetails.intentLevel,'等级B');
    assert.equal(record.visitOptionValues.intentLevel,'ID-B');assert.equal(record.followupCount,1);
    assert.equal(record.followupHistory[0].details.other,'保留字段');assert.equal(record.ratingEvaluation.manual,'A');
    assert.equal(record.ratingEvaluation.finalValue,'B');assert.equal(record.taskStatus,'已结束');assert.equal(h.counts.complete,1);
    assert.equal(record.ratingEvaluation.aiValue,'B');assert.equal(record.ratingEvaluation.outputSource,'ai');
    assert.match(h.bridge.card(record,h.ui),/采用 AI 返回值/);
    assert.equal(record.ratingEvaluation.manualMatched,true);assert.equal(record.ratingEvaluation.aiMatched,true);
    assert.equal(record.id,'REC');assert.equal(record.taskId,'TASK');assert.equal(record.tenant,'TEN');assert.equal(record.brandId,'BRAND');
    assert.equal(record.originalKey,'EXT-ONE');assert.equal(record.localLeadCode,'LEAD-ONE');assert.equal(record.categoryContext,'CATEGORY');
    assert.deepEqual(record.businessImportSnapshot,imported);assert.deepEqual(h.state.records[1],other);
    const backfill=record.ratingEvaluation.backfill;assert.equal(backfill.status,'applied');
    assert.deepEqual(JSON.parse(JSON.stringify(backfill)),JSON.parse(JSON.stringify({
      status:'applied',recordId:'REC',taskId:'TASK',leadCode:'LEAD-ONE',categoryId:'CATEGORY',
      fieldId:'intent',optionId:'ID-B',value:'B',at:backfill.at})));
    assert(backfill.at);assert.deepEqual(clone(record.followupHistory[0].ratingEvaluation.backfill),clone(backfill));
    assert.equal(h.persisted.records[0].ratingEvaluation.backfill.value,'B');
    h.schedule();assert.equal(h.timers.length,0);assert.equal(h.counts.complete,1);assert.equal(h.state.effects.length,1);
  });
  await test('leaving workbench persists in background without invoking navigation',async()=>{
    const h=await harness();h.stage();h.persist();h.schedule();h.leave();await h.run();
    assert.equal(h.counts.ui,1);assert.equal(h.counts.background,1);assert.equal(h.counts.go,0);
    assert.equal(h.persisted.records[0].intentLevel,'B');assert.equal(h.persisted.records[0].taskStatus,'已结束');
  });
  await test('already ended task receives audit-only result without another dispatch',async()=>{
    const h=await harness();h.stage();h.persist();h.schedule();h.record.taskStatus='已结束';h.record.skynet.delivery={status:'已下发'};await h.run();
    assert.equal(h.counts.complete,0);assert.equal(h.record.intentLevel,'A');
    assert.equal(h.record.followupHistory[0].ratingEvaluation.historical,true);assert.equal(h.record.ratingEvaluation.status,'settled');
  });
  await test('stale state and tenant switch cannot save callback output',async()=>{
    const stale=await harness();stale.stage();stale.persist();stale.schedule();stale.latest=false;await stale.run();
    assert.equal(stale.record.ratingEvaluation.status,'pending');assert.equal(stale.counts.complete,0);assert.equal(stale.counts.ui,1);
    const switched=await harness();switched.stage();switched.persist();switched.schedule();
    switched.actor={...switched.operator,scope:{kind:'tenant',id:'OTHER',tenant:{brandId:'OTHER-BRAND'}}};await switched.run();
    assert.equal(switched.record.ratingEvaluation.status,'pending');assert.equal(switched.counts.complete,0);assert.equal(switched.counts.ui,1);
  });
  await test('foreground save failure restores pending grade and business state',async()=>{
    const h=await harness();h.stage();h.persist();const before=JSON.stringify(h.state);h.schedule();h.failSave=true;await h.run();
    assert.equal(JSON.stringify(h.state),before);assert.equal(h.persisted.records[0].ratingEvaluation.status,'pending');
    assert.equal(h.persisted.records[0].intentLevel,'A');assert.equal(h.persisted.records[0].skynet.delivery,undefined);
    assert.equal(h.state.records[0].ratingEvaluation.backfill,undefined);
    assert.equal(h.persisted.records[0].ratingEvaluation.backfill,undefined);
    assert.equal(h.state.records[0].followupHistory[0].ratingEvaluation?.backfill,undefined);
  });
  await test('background save failure restores pending request and allows a later reopen retry',async()=>{
    const h=await harness();h.stage();h.persist();const before=JSON.stringify(h.state);h.schedule();h.leave();h.failSave=true;await h.run();
    assert.equal(JSON.stringify(h.state),before);h.failSave=false;h.schedule();await h.run();
    assert.equal(h.persisted.records[0].ratingEvaluation.status,'settled');assert.equal(h.persisted.records[0].intentLevel,'B');
    assert.equal(h.persisted.effects.length,1);assert.equal(h.counts.go,0);
  });
  await test('owner or submitted-fact changes archive output and release only the obsolete hold',async()=>{
    for(const mutate of [record=>{record.ownerId='NEW-OWNER';},record=>{record.followupHistory[0].factsVersion='NEW-FACTS';}]){
      const h=await harness();h.stage();h.persist();h.schedule();mutate(h.record);await h.run();
      const record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(h.counts.complete,0);
      assert.equal(record.ratingEvaluation.status,'settled');assert.equal(record.ratingEvaluation.historical,true);
      assert.equal(record.skynet.processing.waitingForLeadRating,undefined);
      assert.equal(record.skynet.processing.destination,'待处理队列');assert.match(record.waitReason,/只保留历史/);
    }
  });
  await test('old-round callback cannot release or route a newer round',async()=>{
    const h=await harness();h.stage();h.persist();h.schedule();
    h.record.roundId='NEW-ROUND';h.record.skynet.roundId='NEW-ROUND';
    h.record.taskStatus='待办理';h.record.waitReason='新轮次等待处理';
    h.record.skynet.processing={status:'待办理',destination:'原跟进坐席',followupRoundId:'NEW-ROUND'};
    const expected=JSON.stringify(h.record.skynet.processing);await h.run();
    assert.equal(h.counts.complete,0);assert.equal(h.record.roundId,'NEW-ROUND');assert.equal(h.record.taskStatus,'待办理');
    assert.equal(h.record.waitReason,'新轮次等待处理');assert.equal(JSON.stringify(h.record.skynet.processing),expected);
  });
  await test('an older callback in the same round cannot release a newer request hold',async()=>{
    const h=await harness();h.stage();h.persist();h.schedule();
    const previous=clone(h.record.ratingEvaluation);
    h.record.ratingEvaluation={...clone(previous),request:{...clone(previous.request),id:'NEW-REQUEST',requestId:'NEW-REQUEST'},history:[previous]};
    h.record.skynet.processing.leadRatingRequestId='NEW-REQUEST';
    await h.run();assert.equal(h.counts.complete,0);assert.equal(h.record.ratingEvaluation.request.id,'NEW-REQUEST');
    assert.equal(h.record.ratingEvaluation.status,'pending');assert.equal(h.record.skynet.processing.waitingForLeadRating,true);
  });
  await test('invalid field schema saves a visible error and retries only on explicit action',async()=>{
    const h=await harness();const schema=h.box.DReview21DccFollowupFields.taskForm;
    const request=h.stage().request;h.persist();h.schedule();
    h.box.DReview21DccFollowupFields.taskForm=()=>({fields:[]});await h.run();
    let record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(record.ratingEvaluation.status,'pending');
    assert(record.ratingEvaluation.resumeError);assert(h.bridge.card(record,h.ui).includes('重试评级结算'));
    assert.equal(h.persisted.records[0].ratingEvaluation.resumeError,record.ratingEvaluation.resumeError);
    h.schedule();assert.equal(h.timers.length,0);h.box.DReview21DccFollowupFields.taskForm=schema;
    h.bridge.schedule(h.state,record,h.root,h.ui,{retry:true});assert.equal(h.timers.length,1);await h.run();
    record=h.state.records[0];assert.equal(record.ratingEvaluation.request.id,request.id);
    assert.equal(record.ratingEvaluation.status,'settled');assert.equal(record.intentLevel,'B');
    assert.equal(record.followupCount,1);assert.equal(h.counts.complete,1);
  });
  await test('routing failure rolls back its mutations and explicitly retries the same request',async()=>{
    const h=await harness();const complete=h.box.DSkynetIntake.completeRound;
    const request=h.stage().request;h.persist();h.schedule();
    h.box.DSkynetIntake.completeRound=(state,context,record)=>{state.effects.push('UNSAVED');record.skynet.delivery={status:'已下发'};return null;};
    await h.run();let record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(record.skynet.delivery,undefined);
    assert.equal(record.ratingEvaluation.status,'pending');assert(record.ratingEvaluation.resumeError);assert.equal(h.state.effects.length,0);
    h.schedule();assert.equal(h.timers.length,0);h.box.DSkynetIntake.completeRound=complete;
    h.bridge.schedule(h.state,record,h.root,h.ui,{retry:true});await h.run();record=h.state.records[0];
    assert.equal(record.ratingEvaluation.request.id,request.id);assert.equal(record.taskStatus,'已结束');assert.equal(h.state.effects.length,1);
    h.schedule();assert.equal(h.timers.length,0);assert.equal(h.counts.complete,1);
  });
  await test('retry-intent save failure retains the error and does not schedule another callback',async()=>{
    const h=await harness();h.stage();h.persist();h.schedule();
    h.box.DReview21DccFollowupFields.taskForm=()=>({fields:[]});await h.run();
    const record=h.state.records[0],error=record.ratingEvaluation.resumeError;assert(error);
    h.failSave=true;h.bridge.schedule(h.state,record,h.root,h.ui,{retry:true});
    assert.equal(h.timers.length,0);assert.equal(record.ratingEvaluation.resumeError,error);
    assert.equal(record.ratingEvaluation.status,'pending');assert.equal(h.counts.complete,0);
  });
  await test('manual outside configured set falls back even when AI matches',async()=>{
    const h=await harness({manual:'B',ai:'B',expectedFinal:'C'});h.stage();h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(record.ratingEvaluation.manualMatched,false);assert.equal(record.ratingEvaluation.aiMatched,true);
    assert.equal(record.ratingEvaluation.outputSource,'fallback');assert.equal(record.intentLevel,'C');
    assert.equal(record.visitDetails.intentLevel,'等级C');assert.equal(record.visitOptionValues.intentLevel,'ID-C');
    assert.equal(record.ratingEvaluation.backfill.value,'C');assert.equal(record.ratingEvaluation.backfill.optionId,'ID-C');
  });
  await test('AI outside configured set falls back despite matching manual value',async()=>{
    const h=await harness({manual:'A',ai:'A',expectedFinal:'C'});h.stage();h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(record.ratingEvaluation.manualMatched,true);assert.equal(record.ratingEvaluation.aiMatched,false);
    assert.equal(record.ratingEvaluation.outputSource,'fallback');assert.equal(record.intentLevel,'C');
    assert.equal(record.ratingEvaluation.backfill.value,'C');assert.equal(h.persisted.records[0].intentLevel,'C');
  });
  await test('unfilled manual grade always falls back even when AI matches',async()=>{
    const h=await harness({manual:null,ai:'B',expectedFinal:'C'});h.stage();h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(record.ratingEvaluation.manual,null);assert.equal(record.ratingEvaluation.manualMatched,false);
    assert.equal(record.ratingEvaluation.aiMatched,true);assert.equal(record.ratingEvaluation.outputSource,'fallback');
    assert.equal(record.intentLevel,'C');assert.equal(record.ratingEvaluation.backfill.value,'C');
  });
  await test('retired version-one evaluation is historical only and never scheduled',async()=>{
    const h=await harness();h.stage();h.record.ratingEvaluation.version=1;h.persist();
    const before=JSON.stringify(h.state);h.schedule();assert.equal(h.timers.length,0);assert.equal(h.counts.complete,0);
    assert.equal(h.bridge.pending(h.record),false);assert.equal(h.bridge.card(h.record,h.ui),'');assert.equal(JSON.stringify(h.state),before);
  });
  await test('field linkage rejects AI backfill atomically without routing or replacing the saved manual value',async()=>{
    const h=await harness();const checks=[];
    const snapshot={revision:3,tenantId:'TEN',brandId:'BRAND',categoryId:'CATEGORY',rules:[{id:'LOCK-GRADE'}]};
    h.record.followupHistory[0].fieldLinkageSnapshot=clone(snapshot);
    h.box.DFieldLinkageWorkbench={values:()=>({intent:'ID-A'})};
    h.box.DFieldLinkageRules={validate:input=>{checks.push(clone(input));return {ok:false,errors:['意向等级必须为A']};}};
    h.stage();h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(checks.length,1);
    assert.equal(checks[0].categoryId,'CATEGORY');assert.equal(checks[0].values.intent,'ID-B');
    assert.deepEqual(checks[0].snapshot,snapshot);assert.equal(record.intentLevel,'A');
    assert.equal(record.ratingEvaluation.status,'pending');assert.equal(record.ratingEvaluation.backfill,undefined);
    assert.match(record.ratingEvaluation.resumeError,/填写联动/);assert.equal(record.followupHistory[0].details.intentLevel,'等级A');
    assert.equal(h.counts.complete,0);assert.equal(record.skynet.delivery,undefined);assert.equal(h.state.effects.length,0);
    assert.equal(h.persisted.records[0].intentLevel,'A');
  });
  await test('field linkage permits a compatible AI result using the original visit snapshot',async()=>{
    const h=await harness();let checked=false;
    const snapshot={revision:4,tenantId:'TEN',brandId:'BRAND',categoryId:'CATEGORY',rules:[]};
    h.record.followupHistory[0].fieldLinkageSnapshot=clone(snapshot);
    h.box.DFieldLinkageWorkbench={values:()=>({intent:'ID-A'})};
    h.box.DFieldLinkageRules={validate:input=>{checked=true;assert.equal(input.values.intent,'ID-B');
      assert.deepEqual(clone(input.snapshot),snapshot);return {ok:true,snapshot};}};
    h.stage();h.persist();h.schedule();await h.run();
    assert(checked);assert.equal(h.state.records[0].intentLevel,'B');assert.equal(h.counts.complete,1);
    assert.equal(h.state.records[0].ratingEvaluation.backfill.status,'applied');
  });
  await test('a visit with saved linkage constraints cannot bypass validation when the helper is unavailable',async()=>{
    const h=await harness();h.record.followupHistory[0].fieldLinkageSnapshot={revision:5};
    h.stage();h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(record.ratingEvaluation.status,'pending');
    assert.match(record.ratingEvaluation.resumeError,/填写联动/);assert.equal(h.counts.complete,0);
  });
  await test('AI backfill revalidates the same round store policy that permitted the submitted empty store',async()=>{
    for(const r18 of [true,false]){
      const h=await harness(),original=h.box.DReview21DccFollowupFields.taskForm;
      const store={id:'store',label:'意向门店',businessKey:'intentStore',type:'select',required:true,options:[{id:'A',businessKey:'0012'}]};
      h.box.DReview21DccFollowupFields.taskForm=(...args)=>{const s=original(...args);return {...s,fields:[...s.fields,store]};};
      vm.runInContext(fs.readFileSync(path.join(base,'js/intent-store-identity.js'),'utf8'),h.box);
      h.box.DSkynetIntake.usesRoundIntentStores=(state,context,record)=>r18 && state.records.includes(record) && record.roundId==='ROUND';
      h.record.followupHistory[0].fieldLinkageSnapshot={revision:4,tenantId:'TEN',brandId:'BRAND',categoryId:'CATEGORY',rules:[]};
      let checked=false;
      h.box.DFieldLinkageWorkbench={values:()=>({intent:'ID-A',store:''})};
      h.box.DFieldLinkageRules={validate:input=>{const field=input.fields.find(row=>row.id==='store');checked=true;
        assert.equal(field.required,!r18);assert.equal(field.allowEmptyRoundStore===true,r18);assert.equal(input.values.store,'');return {ok:true};}};
      h.stage();h.persist();h.schedule();await h.run();
      assert(checked,JSON.stringify(h.toasts));assert.equal(h.counts.complete,1);assert.equal(store.required,true);
    }
  });
  await test('old pending visits do not adopt linkage rules created after the original submission',async()=>{
    const h=await harness();let checked=false;
    h.box.DFieldLinkageRules={validate:()=>{checked=true;return {ok:false,errors:['新规则不应作用于旧回访']};}};
    h.stage();h.persist();h.schedule();await h.run();
    assert.equal(checked,false);assert.equal(h.state.records[0].intentLevel,'B');assert.equal(h.counts.complete,1);
  });
  await test('saved stable linkage inputs survive option label changes before the AI result arrives',async()=>{
    const h=await harness();let checked=false;
    const snapshot={revision:6,tenantId:'TEN',brandId:'BRAND',categoryId:'CATEGORY',rules:[],values:{upstream:'STABLE-OPTION',intent:'ID-A'}};
    h.record.followupHistory[0].fieldLinkageSnapshot=clone(snapshot);
    h.box.DFieldLinkageWorkbench={values:()=>({upstream:'已更名的历史标签',intent:'旧等级标签'})};
    h.box.DFieldLinkageRules={validate:input=>{checked=true;assert.equal(input.values.upstream,'STABLE-OPTION');
      assert.equal(input.values.intent,'ID-B');assert.deepEqual(clone(input.snapshot.values),snapshot.values);return {ok:true,snapshot};}};
    h.stage();h.persist();h.schedule();await h.run();
    assert(checked);assert.equal(h.state.records[0].intentLevel,'B');assert.equal(h.counts.complete,1);
  });
  await test('scoped linkage snapshot validation receives the actual task-bound assignment rule and version',async()=>{
    const h=await harness();let checked=false;
    const snapshot={version:1,scopeType:'assignmentRule',assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0',revision:7,
      tenantId:'TEN',brandId:'BRAND',categoryId:'CATEGORY',rules:[],values:{intent:'ID-A'}};
    h.record.followupHistory[0].fieldLinkageSnapshot=clone(snapshot);
    h.box.DFieldLinkageWorkbench={values:()=>({intent:'ID-A'})};
    h.box.DFieldLinkageRules={validate:input=>{checked=true;assert.equal(input.assignmentRuleId,'RULE-A');assert.equal(input.assignmentRuleVersion,'1.0');
      assert.deepEqual(clone(input.snapshot),snapshot);return {ok:true};}};
    h.stage();assert.deepEqual(clone(h.record.ratingEvaluation.assignmentRuleScope),{assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0'});
    h.persist();h.schedule();await h.run();assert(checked);assert.equal(h.state.records[0].intentLevel,'B');assert.equal(h.counts.complete,1);
  });
  await test('assignment or version changes before scheduling or during an AI request archive output without backfill or routing',async()=>{
    for(const phase of ['beforeSchedule','afterSchedule'])for(const field of ['assignmentRuleId','assignmentRuleVersion']){
      const h=await harness();h.stage();h.persist();
      if(phase==='afterSchedule')h.schedule();
      h.record.skynet[field]=field==='assignmentRuleId'?'RULE-B':'1.1';
      if(phase==='beforeSchedule')h.schedule();
      await h.run();const record=h.state.records[0];
      assert.equal(record.skynet[field],field==='assignmentRuleId'?'RULE-B':'1.1');assert.equal(record.intentLevel,'A');assert.equal(record.visitDetails.intentLevel,'等级A');
      assert.equal(record.ratingEvaluation.historical,true);assert.equal(record.ratingEvaluation.applied,false);assert.equal(record.ratingEvaluation.backfill,undefined);
      assert.equal(h.counts.complete,0);assert.equal(record.skynet.delivery,undefined);
    }
  });
  await test('reopened pending work recovers assignment provenance from the saved linkage snapshot instead of the current template',async()=>{
    const h=await harness();h.record.followupHistory[0].fieldLinkageSnapshot={version:1,scopeType:'assignmentRule',
      assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0',categoryId:'CATEGORY',rules:[]};
    h.stage();delete h.record.ratingEvaluation.assignmentRuleScope;h.record.skynet.assignmentRuleId='RULE-B';h.persist();h.schedule();await h.run();
    const record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(record.ratingEvaluation.historical,true);assert.equal(h.counts.complete,0);
  });
  await test('rating callback validates linkage with the submitted human mode even though the provider is an AI service',async()=>{
    const h=await harness();let checked=false;
    h.record.followupHistory[0].fieldLinkageSnapshot={version:1,scopeType:'assignmentRule',assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0',callModeGroup:'human',rules:[]};
    h.box.DFieldLinkageWorkbench={values:()=>({intent:'ID-A'})};
    h.box.DFieldLinkageRules={validate:input=>{checked=true;assert.equal(input.callMode,'人工外呼');assert.equal(input.snapshot.callModeGroup,'human');return {ok:true};}};
    h.stage();assert.deepEqual(clone(h.record.ratingEvaluation.callModeScope),{callMode:'人工外呼',callModeGroup:'human'});
    h.persist();h.schedule();await h.run();assert(checked);assert.equal(h.state.records[0].intentLevel,'B');assert.equal(h.counts.complete,1);
  });
  await test('switching the task to AI or an unknown call mode archives an in-flight human rating without backfill or routing',async()=>{
    for(const mode of ['AI 外呼','unknown-mode'])for(const phase of ['beforeSchedule','afterSchedule']){
      const h=await harness();h.stage();h.persist();if(phase==='afterSchedule')h.schedule();
      h.record.callMode=mode;if(phase==='beforeSchedule')h.schedule();await h.run();
      const record=h.state.records[0];assert.equal(record.intentLevel,'A');assert.equal(record.ratingEvaluation.historical,true);
      assert.equal(record.ratingEvaluation.backfill,undefined);assert.equal(h.counts.complete,0);assert.equal(record.skynet.delivery,undefined);
    }
  });
  await test('manual and predictive share their human configuration while reopened jobs recover original mode provenance',async()=>{
    const shared=await harness();shared.stage();shared.persist();shared.record.callMode='预外呼';shared.schedule();await shared.run();
    assert.equal(shared.state.records[0].intentLevel,'B');assert.equal(shared.counts.complete,1);
    const reopened=await harness();reopened.stage();delete reopened.record.ratingEvaluation.callModeScope;
    reopened.record.callMode='AI 外呼';reopened.persist();reopened.schedule();await reopened.run();
    assert.equal(reopened.state.records[0].intentLevel,'A');assert.equal(reopened.state.records[0].ratingEvaluation.historical,true);assert.equal(reopened.counts.complete,0);
  });
  console.log('\n'+passed+' real-source rule/workbench bridge checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
