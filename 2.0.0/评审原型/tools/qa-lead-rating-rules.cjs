'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname,'../js/lead-rating-rules.js'),'utf8');
let passed = 0;
const clone = value => JSON.parse(JSON.stringify(value));

function harness() {
  const admin = {account:{id:'ADMIN'},role:'admin',scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'ENT'}}};
  const operator = {...admin,account:{id:'OP'},role:'ops'};
  let actor = admin, connected = true, editable = true, latest = true, writes = true;
  const storage = new Map();
  const state = {tenant:'TEN',seatId:'SEAT',records:[],seats:[{id:'SEAT',tenant:'TEN',accountId:'OP',enabled:true,bindingState:'已关联'}]};
  let catalog = {ok:true,brandId:'BRAND',scope:{tenantId:'TEN',brandId:'BRAND'},revision:1,
    rows:[{id:'CATEGORY',enabled:true,configurationVersion:1,fields:[{fieldId:'intent',enabled:true}]},
      {id:'SECOND',enabled:true,fields:[{fieldId:'custom'}]}],
    fields:[{id:'intent',businessKey:'intentLevel',type:'select',usage:'FOLLOWUP',enabled:true,
      options:['H','A','B','C','E','F','L','N'].map(value=>({id:value,label:value,businessKey:value}))},
      {id:'custom',businessKey:'intentLevel',type:'select',enabled:true,
        options:[...['H','A','B','C','E','F','L','N'].map(value=>({id:value,label:value,businessKey:value})),
          {id:'custom-id',label:'自定义等级',businessKey:'CUSTOM'}]}]};
  const box = {console,Date,Math,structuredClone,
    localStorage:{getItem:key=>storage.get(key) ?? null,setItem(key,value){if(!writes)throw Error('disk');storage.set(key,value);}},
    DSession:{prefix:'qa:',context:()=>actor,canWrite:()=>actor.role==='admin',allowed:()=>true,can:()=>true},
    DIntegrationApplications:{canManage:()=>actor.role==='admin',tenants:()=>[{id:'TEN',brandId:'BRAND'}],
      bindings:()=>({ok:true,rows:[{type:'leadRating',editable}]}),
      status:()=>connected ? {status:'connected',application:{id:'AGENT-1'}} : {status:'unconnected'}},
    DModuleHost:{readCatalog:async()=>clone(catalog),currentCatalog:()=>clone(catalog)},
    DReview21DccFollowupFields:{fieldKey:field=>field.businessKey},
    DReview21:{state:()=>state,isLatest:()=>latest,canUseWorkbench:()=>true}};
  box.window=box;vm.runInNewContext(source,box,{filename:'lead-rating-rules.js'});
  const engine=box.DLeadRatingRules;
  let options;
  async function configure(patch={}) {
    actor=admin;
    options=await engine.loadOptions(admin,'TEN');assert.equal(options.ok,true,options.error);
    const rows=[{id:'highIntent',manualValues:['A','B','CUSTOM'],aiValues:['H','A','B'],fallback:'C'},
      {id:'lost',manualValues:['E','F'],aiValues:['E','F'],fallback:'N'}];
    const old=engine.readConfig(admin,'TEN');
    const saved=engine.saveConfig(admin,{tenantId:'TEN',expectedRevision:old.revision,optionsRevision:options.revision,
      enabled:true,sceneIds:['highIntent','lost'],categoryIds:['CATEGORY','SECOND'],rows,...patch});assert.equal(saved.ok,true,saved.error);return saved;
  }
  function record(manual='A',suffix='1') {
    actor=operator;
    const display=manual==='CUSTOM'?'自定义等级':manual;
    const row={id:'REC-'+suffix,taskId:'TASK-'+suffix,tenant:'TEN',brandId:'BRAND',ownerId:'SEAT',categoryId:'CATEGORY',
      taskStatus:'待处理',roundId:'ROUND-'+suffix,intentLevel:manual,visitDetails:{intentLevel:display},skynet:{roundId:'ROUND-'+suffix},
      followupHistory:[{visitId:'VISIT-'+suffix,roundId:'ROUND-'+suffix,factsVersion:'FACT-'+suffix,seat:'SEAT',result:'意向线索下发',
        details:{intentLevel:display,custom:'原字段'},note:'原备注'}]};
    state.records.push(row);return row;
  }
  function args(row,patch={}) {
    const visit=row.followupHistory.at(-1);
    return {roundId:row.roundId,visitId:visit.visitId,factsVersion:visit.factsVersion,mode:'人工外呼',
      leadStatus:'HQ_HIGH_INTENT',result:'意向线索下发',contact:'已接通',manual:row.intentLevel,
      manualOriginal:visit.details.intentLevel,allowed:options.options.map(option=>option.value),actor:{id:'OP'},...patch};
  }
  function stage(row,patch={}) {return engine.stage(row,operator,args(row,patch));}
  function settle(row,request,patch={}) {return engine.settle(row,operator,{requestId:request.id,roundId:request.roundId,
    visitId:request.visitId,factsVersion:request.factsVersion,status:'success',value:'B',allowed:options.options.map(option=>option.value),...patch});}
  return {engine,admin,operator,state,storage,box,configure,record,args,stage,settle,
    get catalog(){return catalog;},set catalog(value){catalog=value;},get options(){return options;},
    set actor(value){actor=value;},set connected(value){connected=value;},set editable(value){editable=value;},
    set latest(value){latest=value;},set writes(value){writes=value;}};
}
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}

(async()=>{
  await test('new namespace ignores all retired configuration',async()=>{
    const h=harness();h.storage.set('qa:lead-rating-v2:BRAND:TEN',JSON.stringify({enabled:true}));
    h.storage.set('qa:lead-rating-row-rules-v1:BRAND:TEN',JSON.stringify({version:1,enabled:true,revision:7,
      rows:[{manual:'A',aiValues:['H'],fallback:'A'}]}));
    const config=h.engine.readConfig(h.admin,'TEN');assert.equal(config.enabled,false);assert.equal(config.revision,0);assert.equal(config.rows.length,0);
  });
  await test('fixed scene definitions, status pairs, modes and contacts are immutable',async()=>{
    const h=harness(),scenes=h.engine.fixedScenes;
    assert.deepEqual(clone(scenes.map(scene=>scene.id)),['highIntent','lost']);
    assert(Object.isFrozen(scenes));assert(Object.isFrozen(scenes[0]));assert(Object.isFrozen(scenes[0].statusValues));
    assert.throws(()=>scenes.push({id:'custom'}));assert.throws(()=>scenes[0].modes.push('AI 外呼'));
    for(const scene of scenes){assert(h.engine.matches({mode:scene.modes[0],contact:scene.contacts[0],leadStatus:scene.statusValues[0],result:scene.result}));}
  });
  await test('actual referenced field union uses codes, labels and no invented D',async()=>{
    const h=harness();const opts=await h.engine.loadOptions(h.admin,'TEN');assert(opts.ok);assert(!opts.options.some(row=>row.value==='D'));
    assert.equal(opts.options.find(row=>row.value==='CUSTOM').label,'自定义等级');assert.equal(opts.options.length,9);
  });
  await test('disabled fields/options/categories do not enter union',async()=>{
    const h=harness();h.catalog.rows[1].enabled=false;h.catalog.fields[0].options[0].enabled=false;
    const opts=await h.engine.loadOptions(h.admin,'TEN');assert(opts.ok);assert(!opts.options.some(row=>['CUSTOM','H'].includes(row.value)));
  });
  await test('foundation dictionary uses active entries and revision changes',async()=>{
    const h=harness();h.catalog.rows.splice(1);h.catalog.fields[0].foundationDictionaryCode='INTENT';
    let active=[{code:'A',name:'A',status:'启用'},{code:'X',name:'X',status:'停用'}];
    h.box.DReview21FoundationDictionary={read:()=>({items:{INTENT:active}})};
    const first=await h.engine.loadOptions(h.admin,'TEN');assert.deepEqual(clone(first.options),[{value:'A',label:'A'}]);
    active.push({code:'B',name:'B',status:'启用'});const second=await h.engine.loadOptions(h.admin,'TEN');assert.notEqual(first.revision,second.revision);
  });
  await test('save requires exactly two fixed scene ids, valid sets and a required default',async()=>{
    const h=harness();const saved=await h.configure();h.actor=h.admin;
    const attempt=rows=>h.engine.saveConfig(h.admin,{tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,enabled:true,
      sceneIds:saved.sceneIds,categoryIds:saved.categoryIds,rows});
    assert(!attempt(saved.rows.slice(1)).ok);assert(!attempt([...saved.rows,saved.rows[0]]).ok);
    assert(!attempt(saved.rows.map(row=>({...row,fallback:''}))).ok);
    assert(!attempt(saved.rows.map(row=>({...row,id:'custom-scene'}))).ok);
    assert(!attempt(saved.rows.map(row=>({...row,manualValues:['A','A']}))).ok);
    assert(!attempt(saved.rows.map(row=>({...row,aiValues:['D']}))).ok);
  });
  await test('saving requires an explicit association and only associated scenes run',async()=>{
    const h=harness();
    const saved=await h.configure({sceneIds:['highIntent'],rows:[{id:'highIntent',manualValues:['A'],aiValues:['H'],fallback:'C'},
      {id:'lost',manualValues:[],aiValues:[],fallback:''}]});
    assert.deepEqual(clone(saved.sceneIds),['highIntent']);
    const input={tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,enabled:true,categoryIds:saved.categoryIds,rows:saved.rows};
    for(const sceneIds of [undefined,[],Array(1),['highIntent','highIntent'],['unknown']]){
      const result=h.engine.saveConfig(h.admin,{...input,sceneIds});
      assert.equal(result.ok,false);assert.match(result.error,/关联场景/);
    }
    const lost=h.record('A','UNLINKED');
    const before=JSON.stringify(lost);
    assert.equal(h.stage(lost,{leadStatus:'HQ_LOST',result:'战败'}).requested,false);
    assert.equal(JSON.stringify(lost),before);
    const high=h.record('A','LINKED');
    const started=h.stage(high);
    assert.equal(started.requested,true);
    assert.equal(started.request.sceneId,'highIntent');
    await h.configure({sceneIds:['lost']});
    h.actor=h.operator;
    assert.equal(h.settle(high,started.request,{value:'H'}).finalValue,'H');
    assert.equal(h.stage(h.record('B','UNLINKED-AFTER-RECONFIG')).requested,false);
    assert.equal(h.stage(h.record('F','LINKED-AFTER-RECONFIG'),{leadStatus:'HQ_LOST',result:'战败'}).requested,true);
  });
  await test('legacy v2 with no selection field still applies both original rules',async()=>{
    const h=harness();const saved=clone(await h.configure());
    const key='qa:lead-rating-scenario-rules-v2:BRAND:TEN';
    const old=JSON.parse(h.storage.get(key));delete old.sceneIds;delete old.categoryIds;
    const bytes=JSON.stringify(old);h.storage.set(key,bytes);
    assert.deepEqual(clone(h.engine.readConfig(h.admin,'TEN').sceneIds),saved.sceneIds);
    assert.equal(h.engine.readConfig(h.admin,'TEN').categoryIds,null);
    assert.equal(h.storage.get(key),bytes);
    assert.equal(h.stage(h.record('F','OLD-V2'),{leadStatus:'HQ_LOST',result:'战败'}).requested,true);
  });
  await test('only available selected secondary categories may trigger new rating requests',async()=>{
    const h=harness();h.catalog.rows.push({id:'NO-GRADE',label:'缺少评级字段',enabled:true,fields:[]});
    const saved=await h.configure({categoryIds:['CATEGORY'],rows:[
      {id:'highIntent',manualValues:['A'],aiValues:['H'],fallback:'C'},
      {id:'lost',manualValues:[],aiValues:[],fallback:'N'}]});
    assert.deepEqual(clone(saved.categoryIds),['CATEGORY']);
    assert.equal(h.options.categories.find(category=>category.id==='NO-GRADE').options.length,0);
    const input={tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,enabled:true,sceneIds:saved.sceneIds,rows:saved.rows};
    for(const categoryIds of [undefined,[],['CATEGORY','CATEGORY'],['NO-GRADE'],['FOREIGN']]){
      const result=h.engine.saveConfig(h.admin,{...input,categoryIds});
      assert.equal(result.ok,false);assert.match(result.error,/二级分类/);
    }
    const other=h.record('A','OTHER-CATEGORY');other.categoryId='SECOND';
    assert.equal(h.stage(other).requested,false);
    const linked=h.record('A','LINKED-CATEGORY');
    assert.equal(h.stage(linked,{categoryId:'SECOND'}).requested,false);
    const started=h.stage(linked,{categoryId:'CATEGORY'});
    assert.equal(started.request.categoryId,'CATEGORY');
    linked.categoryId='SECOND';
    const done=h.settle(linked,started.request);
    assert.equal(done.applied,false);assert.equal(done.evaluation.historical,true);
  });
  await test('fallback for shared rules must exist in every selected category',async()=>{
    const h=harness();h.catalog.fields[1].options=h.catalog.fields[1].options.filter(option=>['A','CUSTOM'].includes(option.businessKey));
    const saved=await h.configure({rows:[{id:'highIntent',manualValues:['CUSTOM'],aiValues:['H'],fallback:'A'},
      {id:'lost',manualValues:[],aiValues:[],fallback:'A'}]});
    const projected=h.engine.selectionOptions(h.options.categories,saved.categoryIds);
    assert.deepEqual(clone(projected.fallbackOptions.map(option=>option.value)),['A']);
    assert(projected.options.some(option=>option.value==='CUSTOM'));
    const rows=saved.rows.map(row=>({...row,fallback:'C'}));
    assert.equal(h.engine.saveConfig(h.admin,{tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,
      enabled:true,sceneIds:saved.sceneIds,categoryIds:saved.categoryIds,rows}).ok,false);
  });
  await test('either empty reference set is legal and always uses scene default',async()=>{
    for(const empty of ['manualValues','aiValues']){
      const h=harness();await h.configure({rows:[{id:'highIntent',manualValues:['A'],aiValues:['H'],fallback:'C',[empty]:[]},
        {id:'lost',manualValues:[],aiValues:[],fallback:'N'}]});
      const row=h.record('A'),started=h.stage(row);assert(started.requested);
      const done=h.settle(row,started.request,{value:'H'});assert.equal(done.finalValue,'C');assert.equal(done.evaluation.outputSource,'fallback');
    }
  });
  await test('both sets match and use the actual AI value',async()=>{
    const h=harness();await h.configure();const a=h.record('A','A'),b=h.record('B','B');
    const aResult=h.settle(a,h.stage(a).request,{value:'H'}),bResult=h.settle(b,h.stage(b).request,{value:'H'});
    assert.equal(aResult.finalValue,'H');assert.equal(bResult.finalValue,'H');assert.equal(aResult.evaluation.outputSource,'ai');
    assert.equal(aResult.evaluation.manualMatched,true);assert.equal(aResult.evaluation.aiMatched,true);
  });
  await test('manual HABCE and AI HABC adopt C for H/C and use fallback for H/E',async()=>{
    const h=harness();await h.configure({rows:[
      {id:'highIntent',manualValues:['H','A','B','C','E'],aiValues:['H','A','B','C'],fallback:'F'},
      {id:'lost',manualValues:[],aiValues:[],fallback:'N'}]});
    const matched=h.record('H','MATCHED'),missed=h.record('H','MISSED');
    const accepted=h.settle(matched,h.stage(matched).request,{value:'C'});
    const fallback=h.settle(missed,h.stage(missed).request,{value:'E'});
    assert.equal(accepted.finalValue,'C');assert.equal(accepted.evaluation.outputSource,'ai');
    assert.equal(fallback.finalValue,'F');assert.equal(fallback.evaluation.outputSource,'fallback');
    assert.equal(fallback.evaluation.manualMatched,true);assert.equal(fallback.evaluation.aiMatched,false);
  });
  await test('manual miss, AI miss and unfilled manual all output the scene default',async()=>{
    const h=harness();await h.configure();let n=0;
    for(const [manual,ai] of [['N','H'],['A','C'],['N','C'],[null,'H'],[null,'C']]){
      const row=h.record(manual,'MISS-'+n++),result=h.settle(row,h.stage(row).request,{value:ai});
      assert.equal(result.finalValue,'C');assert.equal(result.evaluation.outputSource,'fallback');
      assert(!(result.evaluation.manualMatched && result.evaluation.aiMatched));
    }
  });
  await test('scenario selects a different rule even with identical manual and AI values',async()=>{
    const h=harness();await h.configure();const high=h.record('E','HIGH'),lost=h.record('E','LOST');
    const highReq=h.stage(high).request,lostReq=h.stage(lost,{leadStatus:'战败',result:'战败'}).request;
    assert.equal(highReq.sceneId,'highIntent');assert.equal(highReq.rule.id,'highIntent');assert.equal(lostReq.sceneId,'lost');
    assert.equal(h.settle(high,highReq,{value:'E'}).finalValue,'C');
    const result=h.settle(lost,lostReq,{value:'E'});assert.equal(result.finalValue,'E');assert.equal(result.evaluation.outputSource,'ai');
  });
  await test('failure timeout empty invalid and unsupported success all use row fallback',async()=>{
    const h=harness();await h.configure();
    for(const [index,patch] of [{status:'failure',value:'H'},{status:'timeout'},{status:'empty',value:''},{status:'invalid',value:'D'},{status:'success',value:'D'},{status:'success',value:''}].entries()){
      const row=h.record('A','FAIL-'+index),started=h.stage(row),done=h.settle(row,started.request,patch);
      assert.equal(done.finalValue,'C');assert.equal(done.evaluation.outputSource,'fallback');assert.notEqual(done.evaluation.aiStatus,'pending');
    }
  });
  await test('only paired high-intent/send and lost/lost with connected human modes match',async()=>{
    const h=harness();await h.configure();let n=0;
    for(const [leadStatus,result] of [['HQ_HIGH_INTENT','意向线索下发'],['总部_高意向','意向线索下发'],['高意向','意向线索下发'],['HQ_LOST','战败'],['总部_战败','战败'],['战败','战败']]){
      const row=h.record('A','OK-'+n++);assert(h.stage(row,{leadStatus,result,mode:'预外呼',contact:'正常接通'}).requested);
    }
    for(const patch of [{leadStatus:'HQ_HIGH_INTENT',result:'战败'},{leadStatus:'HQ_LOST',result:'意向线索下发'},
      {mode:'AI 外呼'},{mode:'AI外呼'},{mode:'企微培育'},{contact:'未接听'},{contact:'客户拒绝'},{result:'下次回访'},{leadStatus:'其他'}]){
      const row=h.record('A','NO-'+n++),before=JSON.stringify(row),started=h.stage(row,patch);assert.equal(started.requested,false);assert.equal(JSON.stringify(row),before);
    }
  });
  await test('disabled config never generates fallback or mutates record',async()=>{
    const h=harness();await h.configure({enabled:false});const row=h.record(null),before=JSON.stringify(row);assert.equal(h.stage(row).requested,false);assert.equal(JSON.stringify(row),before);
  });
  await test('runtime uses frozen scene sets/default, not subsequently edited configuration',async()=>{
    const h=harness();const config=await h.configure();const row=h.record('A'),request=h.stage(row).request;
    h.actor=h.admin;const rows=config.rows.map(item=>item.id==='highIntent'?{...item,manualValues:[],aiValues:[],fallback:'N'}:item);
    assert(h.engine.saveConfig(h.admin,{tenantId:'TEN',expectedRevision:config.revision,optionsRevision:h.options.revision,enabled:true,
      sceneIds:config.sceneIds,categoryIds:config.categoryIds,rows}).ok);
    h.actor=h.operator;assert.equal(h.settle(row,request,{value:'H'}).finalValue,'H');
  });
  await test('stage/settle only update audit; business fields and original details unchanged',async()=>{
    const h=harness();await h.configure();const row=h.record('A'),before={intentLevel:row.intentLevel,details:clone(row.followupHistory[0].details),skynet:clone(row.skynet),status:row.taskStatus};
    const request=h.stage(row).request,done=h.settle(row,request,{value:'H',raw:'raw AI',evidence:['录音证据']});assert(done.applied);
    assert.equal(row.intentLevel,before.intentLevel);assert.deepEqual(row.followupHistory[0].details,before.details);assert.deepEqual(row.skynet,before.skynet);assert.equal(row.taskStatus,before.status);
    assert.equal(row.followupHistory[0].ratingEvaluation.raw,'raw AI');assert.equal(row.followupHistory.length,1);
  });
  await test('formal visit idempotency and duplicate callback cannot apply twice',async()=>{
    const h=harness();await h.configure();const row=h.record(),first=h.stage(row),second=h.stage(row);assert(!second.requested);assert.equal(first.request.id,second.request.id);
    assert(h.settle(row,first.request).applied);assert.equal(h.settle(row,first.request).applied,false);assert.equal(row.ratingEvaluation.history.length,0);
  });
  await test('caller persistence rollback can restore pending and settle the same request again',async()=>{
    const h=harness();await h.configure();const row=h.record(),request=h.stage(row).request;
    const before=clone(h.state);assert(h.settle(row,request).applied);
    for(const key of Object.keys(h.state))delete h.state[key];Object.assign(h.state,before);
    const restored=h.state.records[0];assert.equal(restored.ratingEvaluation.status,'pending');assert(h.settle(restored,request).applied);
    assert.equal(h.settle(restored,request).applied,false);
  });
  await test('custom code differs from display label without false fact conflict',async()=>{
    const h=harness();await h.configure();const row=h.record('CUSTOM'),request=h.stage(row).request;assert.equal(request.manual,'CUSTOM');assert.equal(request.manualOriginal,'自定义等级');
    assert(h.settle(row,request,{value:'H'}).applied);assert.equal(row.ratingEvaluation.finalValue,'H');
  });
  await test('human edit while pending leaves current grade intact and archives original AI',async()=>{
    const h=harness();await h.configure();const row=h.record('A'),request=h.stage(row).request;
    row.intentLevel='C';row.followupHistory[0].details.intentLevel='C';const done=h.settle(row,request,{value:'H',raw:'late'});
    assert.equal(done.applied,false);assert.equal(row.intentLevel,'C');assert.equal(row.ratingEvaluation.finalValue,null);
    assert.equal(row.followupHistory[0].ratingEvaluation.raw,'late');assert.equal(row.followupHistory[0].ratingEvaluation.historical,true);
    assert.equal(h.settle(row,request,{value:'H'}).applied,false);
  });
  await test('old round callback archives exact visit and cannot replace new evaluation',async()=>{
    const h=harness();await h.configure();const row=h.record('A'),old=h.stage(row).request;
    row.roundId='ROUND-NEW';row.skynet.roundId=row.roundId;row.followupHistory.push({visitId:'VISIT-NEW',roundId:row.roundId,factsVersion:'FACT-NEW',seat:'SEAT',details:{intentLevel:'A'}});
    const current=h.stage(row).request;assert(current);const done=h.settle(row,old,{value:'H',raw:'old-round'});
    assert(!done.applied);assert.equal(row.ratingEvaluation.request.id,current.id);assert.equal(row.ratingEvaluation.status,'pending');assert.equal(row.followupHistory[0].ratingEvaluation.raw,'old-round');assert.equal(row.followupHistory[1].ratingEvaluation,undefined);
  });
  await test('owner transfer, facts changes and already sent task are audit-only',async()=>{
    const h=harness();await h.configure();let n=0;
    for(const mutate of [r=>r.ownerId='NEW',r=>r.followupHistory[0].factsVersion='CHANGED',r=>r.skynet.delivery={status:'已下发'},
      r=>r.taskStatus='已结束',r=>r.followupHistory[0].result='战败',r=>r.followupHistory[0].note='人工修改录入事实']){
      const row=h.record('A','RACE-'+n++),request=h.stage(row).request;mutate(row);assert.equal(h.settle(row,request,{value:'H'}).applied,false);assert.equal(row.ratingEvaluation.finalValue,null);
    }
  });
  await test('stale request ids and wrong versions do not alter any audit',async()=>{
    const h=harness();await h.configure();const row=h.record(),request=h.stage(row).request,before=JSON.stringify(row);
    assert(!h.settle(row,{...request,id:'UNKNOWN'}).applied);assert(!h.settle(row,request,{factsVersion:'WRONG'}).applied);assert.equal(JSON.stringify(row),before);
  });
  await test('removed current fallback holds instead of assigning unavailable grade',async()=>{
    const h=harness();await h.configure();const row=h.record('A'),request=h.stage(row).request;
    const done=h.settle(row,request,{status:'timeout',allowed:['A','B']});assert.equal(done.ok,false);assert.equal(done.applied,false);assert.equal(row.intentLevel,'A');assert.equal(row.ratingEvaluation.finalValue,null);
  });
  await test('real-time field removal prevents a manual or AI reference match',async()=>{
    const h=harness();await h.configure();const a=h.record('A','MANUAL-REMOVED'),b=h.record('A','AI-REMOVED');
    const first=h.settle(a,h.stage(a).request,{value:'H',allowed:['H','C']});
    assert.equal(first.finalValue,'C');assert.equal(first.evaluation.manualMatched,false);assert.equal(first.evaluation.aiMatched,true);
    const second=h.settle(b,h.stage(b).request,{value:'H',allowed:['A','C']});
    assert.equal(second.finalValue,'C');assert.equal(second.evaluation.manualMatched,true);assert.equal(second.evaluation.aiMatched,false);assert.equal(second.evaluation.aiStatus,'invalid');
  });
  await test('damaged frozen scene cannot silently run as a different rule',async()=>{
    const h=harness();await h.configure();const row=h.record(),request=h.stage(row).request;
    row.ratingEvaluation.request.rule.id='lost';assert.equal(h.settle(row,request).ok,false);assert.equal(row.ratingEvaluation.finalValue,null);
  });
  await test('stage catches incompatible field fallback and damaged saved rules',async()=>{
    const h=harness();await h.configure();const row=h.record('A');assert.equal(h.stage(row,{allowed:['A','B'],manual:null}).ok,false);
    const [key,bytes]=[...h.storage.entries()][0],stored=JSON.parse(bytes);stored.rows.pop();h.storage.set(key,JSON.stringify(stored));assert.equal(h.stage(row).ok,false);assert.equal(row.ratingEvaluation,undefined);
  });
  await test('configuration revision, catalog revision and live dictionary changes block stale save',async()=>{
    const h=harness();const saved=await h.configure();h.actor=h.admin;
    const input={tenantId:'TEN',expectedRevision:0,optionsRevision:h.options.revision,enabled:true,sceneIds:saved.sceneIds,
      categoryIds:saved.categoryIds,rows:saved.rows};assert(!h.engine.saveConfig(h.admin,input).ok);
    input.expectedRevision=saved.revision;h.catalog.fields[0].options.push({id:'Z',label:'Z',businessKey:'Z'});assert(!h.engine.saveConfig(h.admin,input).ok);
  });
  await test('storage write failure preserves the prior saved configuration',async()=>{
    const h=harness();const saved=await h.configure();h.actor=h.admin;const before=JSON.stringify([...h.storage]);h.writes=false;
    assert(!h.engine.saveConfig(h.admin,{tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,enabled:false,
      sceneIds:saved.sceneIds,categoryIds:saved.categoryIds,rows:saved.rows}).ok);
    assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('configuration and runtime tenant isolation, readonly binding and permissions',async()=>{
    const h=harness();const saved=await h.configure();h.actor=h.admin;
    const input={tenantId:'TEN',expectedRevision:saved.revision,optionsRevision:h.options.revision,enabled:true,rows:saved.rows};
    h.editable=false;assert(!h.engine.saveConfig(h.admin,input).ok);h.editable=true;h.connected=false;assert(!h.engine.saveConfig(h.admin,input).ok);h.connected=true;
    h.actor=h.operator;assert(!h.engine.saveConfig(h.operator,input).ok);assert(!h.engine.readConfig(h.operator,'FOREIGN').ok);
    const row=h.record(),request=h.stage(row).request;row.tenant='FOREIGN';assert(!h.settle(row,request).ok);row.tenant='TEN';h.latest=false;assert(!h.stage(row).ok);
  });
  await test('loadOptions rejects another tenant and an in-flight account switch',async()=>{
    const h=harness();assert(!(await h.engine.loadOptions(h.admin,'FOREIGN')).ok);
    let release;h.box.DModuleHost.readCatalog=()=>new Promise(resolve=>{release=resolve;});const pending=h.engine.loadOptions(h.admin,'TEN');h.actor=h.operator;release(h.catalog);assert(!(await pending).ok);
  });
  console.log('\n'+passed+' lead-rating fixed-scenario checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
