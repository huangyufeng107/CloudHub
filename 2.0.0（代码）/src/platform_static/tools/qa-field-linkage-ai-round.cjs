'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../js',name),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function harness(){
 const context={account:{id:'OP'},scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND'}}};let actor=context;
 const fields=[{id:'CONTACT',businessKey:'contactStatus',label:'接触状态',type:'select',required:true,options:[{id:'connected',label:'已接通',businessKey:'connected'}]},
  {id:'GRADE',businessKey:'intentLevel',label:'意向级别',type:'select',options:['A','B','C'].map(id=>({id,label:id,businessKey:id}))}];
 const branch=value=>({conditions:[{fieldId:'CONTACT',values:['connected']}],targetFieldId:'GRADE',action:'fixed',values:[value],required:true});
 let rules=[{id:'FLR',name:'按方式分别固定等级',assignmentRuleId:'AR',categoryId:'CAT',enabled:true,modeConfigs:{ai:branch('A'),human:branch('C')}}];
 const task={id:'REC',taskId:'TASK',roundId:'ROUND',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',ownerId:'SEAT',requiredMode:'AI 外呼',callMode:'AI 外呼',taskStatus:'待AI外呼',
  followupResult:'完成',visitDetails:{contactStatus:'已接通',intentLevel:'B'},visitOptionValues:{contactStatus:'connected',intentLevel:'B'},
  followupHistory:[{taskId:'TASK',roundId:'ROUND',seat:'SEAT',result:'完成',callMode:'AI 外呼',details:{contactStatus:'已接通',intentLevel:'B'},options:{contactStatus:'connected',intentLevel:'B'}}],
  skynet:{roundId:'ROUND',roundNumber:1,assignmentRuleId:'AR',assignmentRuleVersion:'1.0',nurtureTemplateId:'NT',nurtureTemplateVersion:'1.0',processing:{method:'AI 外呼'}}};
 const state={tenant:'TEN',seatId:'SEAT',records:[task],seats:[{id:'SEAT',tenant:'TEN',brandId:'BRAND',accountId:'OP',enabled:true,bindingState:'已关联'}],
  skynetConfig:{rules:[{id:'AR',version:'1.0',categoryId:'CAT',tenantId:'TEN',brandId:'BRAND'}],nurtureTemplates:[],deliveryTemplates:[]}};
 const box={console,structuredClone,Date,Math,Map,Set,
  DSession:{prefix:'qa:',context:()=>actor,allowed:()=>true,can:()=>true,roleKey:()=> 'hq_ops'},DRolePermissions:{moduleEnabled:()=>true},
  DReview21:{state:()=>state,isLatest:()=>true},
  DSkynetIntakeFixtures:{categoryId:'CAT',sourceApplicationId:'SOURCE',source:'来源',fields:[]},
  DSkynetConfig:{roundCompleteEvent:'本轮培育完成',read:row=>row.skynetConfig,version:(book,kind,id,version)=>book[kind]?.find(row=>row.id===id&&row.version===version),outboundFields:{},deliveryTypes:[]},
  DReview21DccFollowupFields:{fieldKey:field=>field.businessKey,taskForm:()=>({categoryId:'CAT',fields})},
  localStorage:{getItem:key=>key==='qa:field-linkage-rules-v1:BRAND:TEN'?JSON.stringify({version:1,tenantId:'TEN',brandId:'BRAND',revision:1,rules}):null}};
 box.window=box;vm.createContext(box);
 for(const file of ['field-linkage-rules.js','field-linkage-workbench.js'])vm.runInContext(source(file),box,{filename:file});
 const marker='  window.DSkynetIntake = Object.freeze({';
 vm.runInContext(source('skynet-intake.js').replace(marker,'  window.AiRoundTest={applyAiFieldLinkage,holdAiFieldLinkage,saveRoundMutation};\n'+marker),box,{filename:'skynet-intake.js'});
 return{box,context,task,state,fields,branch,run:()=>box.AiRoundTest.applyAiFieldLinkage(state,context,task,task.followupHistory.at(-1)),
  complete:()=>box.DSkynetIntake.completeRound(state,context,task),set rules(value){rules=value;},set actor(value){actor=value;}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('AI round applies only AI fixed values and stores source values plus a mode-scoped snapshot',()=>{
 const h=harness(),original=h.task.followupHistory.at(-1);const output=h.run();assert(output?.visit,output?.error);
 assert.equal(h.task.intentLevel,'A');assert.equal(h.task.visitDetails.intentLevel,'A');assert.equal(output.visit.details.intentLevel,'A');
 assert.equal(output.visit.fieldLinkageOriginalValues.GRADE,'B');assert.equal(output.visit.fieldLinkageSnapshot.callModeGroup,'ai');
 assert.equal(original.details.intentLevel,'B','original visit object must not be mutated before the enclosing transaction commits');
 assert.equal(output.visit.fieldLinkageSnapshot.rules[0].values[0],'A');
});
test('AI helper mutation can roll back without touching the original stored visit or unrelated fields',()=>{
 const h=harness(),before=clone(h.task);const output=h.run();output.rollback();assert.deepEqual(clone(h.task),before);
});
test('the enclosing round transaction restores AI field changes and snapshot after storage failure',()=>{
 const h=harness(),before=clone(h.task);h.box.DReview21.save=()=>false;h.box.DReview21.saveFailure=()=> '写入失败';
 const result=h.box.AiRoundTest.saveRoundMutation(h.state,h.task,()=>{const applied=h.run();assert(applied.visit);return {ok:true};},'失败');
 assert.equal(result.error,'写入失败');assert.deepEqual(clone(h.task),before);
});
test('human-only and legacy flat rules do not change AI results',()=>{
 const h=harness();h.rules=[{id:'OLD',name:'旧人工配置',assignmentRuleId:'AR',categoryId:'CAT',enabled:true,...h.branch('C')}];
 const before=JSON.stringify(h.task);assert.equal(h.run(),null);assert.equal(JSON.stringify(h.task),before);
});
test('missing required AI return facts are held before round routing without rewriting their original details',()=>{
 const h=harness();delete h.task.followupHistory[0].details.contactStatus;delete h.task.followupHistory[0].options.contactStatus;
 const before=clone(h.task.followupHistory);const output=h.complete();assert.equal(output.status,'待处理');assert.match(output.warning,/AI 外呼填写联动/);
 assert.equal(h.task.skynet.processing.waitingForFieldLinkage,true);assert.deepEqual(clone(h.task.followupHistory),before);assert.equal(h.task.intentLevel,undefined);
});
test('unknown assignment versions hold AI routing while preserving original returned values',()=>{
 const h=harness();h.task.skynet.assignmentRuleVersion='missing';const before=clone(h.task.followupHistory);
 assert.equal(h.complete().status,'待处理');assert.deepEqual(clone(h.task.followupHistory),before);
});
test('an AI round cannot reuse a human snapshot',()=>{
 const h=harness(),latest=h.task.followupHistory.at(-1);
 latest.fieldLinkageSnapshot=h.box.DFieldLinkageRules.evaluate({context:h.context,categoryId:'CAT',assignmentRuleId:'AR',assignmentRuleVersion:'1.0',
  callMode:'人工外呼',fields:h.fields,values:{CONTACT:'connected',GRADE:'C'}}).snapshot;
 const before=clone(h.task.followupHistory);assert.equal(h.complete().status,'待处理');assert.deepEqual(clone(h.task.followupHistory),before);
});
test('foreign actors cannot mutate AI return fields or create a held task',()=>{
 const h=harness();h.actor={...h.context,account:{id:'OTHER'}};const before=JSON.stringify(h.task);assert.equal(h.complete(),null);assert.equal(JSON.stringify(h.task),before);
});
test('already completed AI history is never retrofitted with current configurations',()=>{
 for (const status of ['已结束','已取消']) for (const roundAlreadyRecorded of [true,false]) {
  const h=harness();h.task.taskStatus=status;if(roundAlreadyRecorded)h.task.skynet.processing.followupRoundId='ROUND';
  if(status==='已取消')h.task.skynet.processing.waitingForFieldLinkage=true;const before=JSON.stringify(h.task);
  assert.equal(h.run().skip,true);assert.equal(h.complete(),null);
  assert.equal(h.box.DSkynetIntake.completeFollowup(h.state,h.context,h.task),null);assert.equal(JSON.stringify(h.task),before);
 }
});
test('AI prefill writes blank text fields without fabricating an enum option or replacing source prose',()=>{
 const h=harness();
 h.fields.push({id:'NOTE',businessKey:'visitDesc',label:'回访描述',type:'textarea',required:true});
 const branch={targetFieldId:'NOTE',conditions:[{fieldId:'CONTACT',values:['connected']}],values:[],action:'prefill',prefillText:'人工检查文案',required:true};
 h.rules=[{id:'TEXT',name:'补充文案',assignmentRuleId:'AR',categoryId:'CAT',enabled:true,modeConfigs:{ai:branch,human:null}}];
 const latest=h.task.followupHistory.at(-1),before=clone(h.task);
 const applied=h.run();assert(applied.visit,applied.error);
 assert.equal(h.task.followupNote,branch.prefillText);assert.equal(applied.visit.note,branch.prefillText);
 assert.equal(applied.visit.details.visitDesc,branch.prefillText);assert.equal(applied.visit.options.visitDesc,undefined);
 assert.equal(applied.visit.fieldLinkageOriginalValues.NOTE,'');assert.equal(latest.note,undefined);
 applied.rollback();assert.deepEqual(clone(h.task),before);
 h.task.followupHistory[0].note='原始 AI 摘要';h.task.followupHistory[0].details.visitDesc='';
 const retained=h.run();assert(retained.visit,retained.error);assert.equal(retained.visit.note,'原始 AI 摘要');
 assert.equal(retained.visit.fieldLinkageOriginalValues.NOTE,'原始 AI 摘要');
});
console.log('\n'+passed+' real-source AI round linkage checks passed.');
