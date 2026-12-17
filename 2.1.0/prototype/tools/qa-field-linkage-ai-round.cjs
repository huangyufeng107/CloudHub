'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'../js',name),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function harness(legacy=false){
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
  skynetConfig:{rules:[{id:'AR',version:'1.0',categoryId:'CAT',tenantId:'TEN',brandId:'BRAND'}],
    nurtureTemplates:[{id:'NT',version:'1.0',categoryId:'CAT',roundFlow:!legacy,rules:[
      {event:legacy?'回访完成':'本轮培育完成',conditions:[{field:'always'}],actions:['结束培育']}]}],deliveryTemplates:[]}};
 const box={console,structuredClone,Date,Math,Map,Set,
  DSession:{prefix:'qa:',context:()=>actor,allowed:()=>true,can:()=>true,roleKey:()=> 'hq_ops'},DRolePermissions:{moduleEnabled:()=>true},
  DReview21:{state:()=>state,isLatest:()=>true},
  DSkynetIntakeFixtures:{categoryId:'CAT',sourceApplicationId:'SOURCE',source:'来源',fields:[]},
  DSkynetConfig:{roundCompleteEvent:'本轮培育完成',read:row=>row.skynetConfig,version:(book,kind,id,version)=>book[kind]?.find(row=>row.id===id&&row.version===version),outboundFields:{},deliveryTypes:[],durationSeconds:value=>value ?? null,unlimitedStrategyField:{key:'always',label:'不限'}},
  DReview21DccFollowupFields:{fieldKey:field=>field.businessKey,taskForm:()=>({categoryId:'CAT',fields})},
  localStorage:{getItem:key=>key==='qa:field-linkage-rules-v1:BRAND:TEN'?JSON.stringify({version:1,tenantId:'TEN',brandId:'BRAND',revision:1,rules}):null}};
 box.window=box;vm.createContext(box);
 for(const file of ['field-linkage-rules.js','field-linkage-workbench.js'])vm.runInContext(source(file),box,{filename:file});
 vm.runInContext(source('skynet-intake.js'),box,{filename:'skynet-intake.js'});
 const run=()=>legacy?box.DSkynetIntake.completeFollowup(state,context,task):box.DSkynetIntake.completeRound(state,context,task);
 return{box,context,task,state,run,set actor(value){actor=value;}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('AI completes against its effective nurture rule without loading any field linkage configuration',()=>{
 const h=harness(),visit=clone(h.task.followupHistory[0]);
 Object.defineProperty(h.box,'DFieldLinkageRules',{get(){throw Error('AI must never look up filling rules');}});
 assert.equal(h.run().status,'已结束');
 assert.equal(h.task.skynet.lastRound.intentLevel,'B');
 assert.deepEqual(clone(h.task.followupHistory[0]),visit);
 assert.equal(h.task.skynet.processing.waitingForFieldLinkage,undefined);
});
test('an AI result previously held by obsolete filling linkage can settle on the original round',()=>{
 for(const legacy of [false,true]){
   const h=harness(legacy);
   h.task.taskStatus='待处理';
   Object.assign(h.task.skynet.processing,{waitingForFieldLinkage:true,followupRoundId:'ROUND',event:'接入后'});
   const visit=h.task.followupHistory[0];
   delete visit.details.contactStatus;
   delete visit.options.contactStatus;
   visit.fieldLinkageSnapshot={callModeGroup:'ai',rules:[{id:'HISTORICAL'}]};
   const before=clone(visit);
   assert.equal(h.run().status,'已结束');
   assert.deepEqual(clone(h.task.followupHistory[0]),before);
   assert.equal(h.task.skynet.processing.waitingForFieldLinkage,undefined);
 }
});
test('the existing actor and settled-round guards still prevent AI reprocessing',()=>{
 const foreign=harness();foreign.actor={...foreign.context,account:{id:'OTHER'}};
 const before=clone(foreign.task);assert.equal(foreign.run(),null);assert.deepEqual(clone(foreign.task),before);
 for(const legacy of [false,true])for(const status of ['已结束','已取消']){
   const h=harness(legacy);h.task.taskStatus=status;
   Object.assign(h.task.skynet.processing,{waitingForFieldLinkage:true,followupRoundId:'ROUND'});
   const before=clone(h.task);assert.equal(h.run(),null);assert.deepEqual(clone(h.task),before);
 }
});
console.log('\n'+passed+' AI round execution checks passed.');
