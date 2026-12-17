'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..'),box={window:{},Date};
for(const file of ['workbench-followup-history.js','workbench-ai-profile.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root,'js',file),'utf8'),box,{filename:file});
}
const model=box.window.DWorkbenchAIProfile;
const scope={tenantId:'TEN',brandId:'BRAND',enterpriseId:'7522240'};
const plain=value=>JSON.parse(JSON.stringify(value));
const record=(taskId='TASK',patch={})=>({id:'REC-'+taskId,taskId,tenant:'TEN',brandId:'BRAND',ownerId:'SEAT',
  categoryId:'CATEGORY',sourceApplicationId:'APP',originalKey:'LEAD',taskStatus:'待处理',roundId:'R3',
  followupHistory:[],skynet:{completedRounds:[]},...patch});
const call=(taskId='TASK',roundId='R1',callId='CALL',patch={})=>({taskId,roundId,callId,tenantId:'TEN',brandId:'BRAND',
  callMode:'AI 外呼',endedAt:'2026-11-25 10:00:00',tags:['有明确购车需求'],...patch});
const visit=(roundId='R1',patch={})=>({roundId,visitId:'VISIT-'+roundId,callMode:'AI 外呼',at:'2026-11-25 10:00:00',tags:['偏好SUV'],...patch});
const round=(roundId='R1',patch={})=>({roundId,callMethod:'AI 外呼',at:'2026-11-25 10:00:00',callTags:['预算明确'],...patch});
const collect=(selected,calls=[],records=[selected],patch={})=>model.collect(records,selected,{...scope,calls,...patch});
function freeze(value){if(value&&typeof value==='object'){Object.freeze(value);for(const child of Object.values(value))freeze(child);}return value;}
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name);}

test('static profile, planned mode, scene settings and manual history do not become AI results',()=>{
  const selected=record('TASK',{requiredMode:'AI 外呼',aiInsight:{tags:['静态洞察']},customerProfile:['静态画像'],customerTraits:['静态特征'],
    importTags:['初始导入标签'],followupHistory:[visit('R1',{callMode:'人工外呼'})],
    skynet:{action:'AI 外呼',lastRound:{roundId:'R2',at:'2026-11-25',action:'AI 外呼',callTags:['计划标签']},strategyPath:[{callTags:['配置标签']}]}});
  assert.equal(collect(selected).length,0);
});
test('precise completed AI call projects actual task, round, call, time and tags',()=>{
  const selected=record('TASK',{skynet:{completedRounds:[round('R1',{number:1})]}});
  const groups=collect(selected,[call()]);assert.equal(groups.length,1);assert.equal(groups[0].record,selected);
  const entry=groups[0].entries[0];assert.equal(entry.source,'call');assert.equal(entry.roundId,'R1');assert.equal(entry.roundNumber,1);assert.equal(entry.callId,'CALL');assert.deepEqual(plain(entry.tags),['有明确购车需求']);assert.equal(entry.timeText,'2026-11-25 10:00:00');
});
test('manual, predictive and unknown mode calls never contribute profile tags',()=>{
  const selected=record();const calls=['人工外呼','预外呼','企微培育','未知','AI_FOLLOWUP'].map((callMode,index)=>call('TASK','R'+index,'C'+index,{callMode,profileTags:['不得展示']}));
  assert.equal(collect(selected,calls).length,0);
  const ambiguous=call('TASK','R1','C',{callMode:'AI',callType:'人工外呼'});assert.equal(collect(selected,[ambiguous]).length,0);
});
test('accepted explicit AI mode aliases are exact, not fuzzy source-name guesses',()=>{
  const selected=record();for(const callMode of ['AI 外呼','AI外呼','AI','ai'])assert.equal(collect(selected,[call('TASK','R1','C',{callMode})]).length,1);
  assert.equal(collect(selected,[call('TASK','R1','C',{callMode:'仅计划AI外呼'})]).length,0);
});
test('call identity, exact round/task scope and a real end timestamp are mandatory',()=>{
  const selected=record();
  for(const patch of [{taskId:''},{taskId:'OTHER'},{roundId:''},{callId:''},{endedAt:'bad'},{endedAt:undefined,callAt:'2026-11-25'},
    {endedAt:undefined,createdAt:'2026-11-25'},{ended:false},{status:'active'},{tenantId:undefined},{brandId:undefined}]) {
    assert.equal(collect(selected,[call('TASK','R1','CALL',patch)]).length,0,JSON.stringify(patch));
  }
  assert.equal(collect(selected,[call('TASK','R1','',{id:'LOCAL-CALL-ID'})])[0].entries[0].callId,'LOCAL-CALL-ID');
});
test('dedicated profile containers take priority and preserve explicitly supplied status-like tags',()=>{
  const selected=record();
  for(const key of ['profileTags','customerProfileTags','portraitTags','aiTags']) {
    const entry=collect(selected,[call('TASK','R1','CALL',{[key]:['已接通','真实画像'],tags:['不应回落']} )])[0].entries[0];
    assert.deepEqual(plain(entry.tags),['已接通','真实画像']);
  }
  assert.deepEqual(plain(collect(selected,[call('TASK','R1','CALL',{profileTags:[],tags:['不得回落']} )])[0].entries[0].tags),[]);
});
test('tag maps, arrays and named values preserve zero/false and discard empty values without object coercion',()=>{
  const selected=record();const value=[{name:'子女数',value:0},{label:'已婚',value:false},{tagName:'预算',value:'20万'},
    {预算明确:true,无内容:null,空值:''},'偏好SUV','偏好SUV',{label:'空对象',value:[]},{name:'未提供',value:''},{}];
  const tags=collect(selected,[call('TASK','R1','CALL',{profileTags:value})])[0].entries[0].tags;
  assert.deepEqual(plain(tags),['子女数：0','已婚：false','预算：20万','预算明确：true','偏好SUV']);
  assert(!tags.some(value=>value.includes('[object Object]')));
});
test('generic tags/labels exclude pure call states while retaining actual profile text',()=>{
  const selected=record(),tags=['已接通','未接听',{name:'通话状态',value:'正常接通'},{已接通:true},'有意向',
    '接通后愿意了解报价',{name:'已婚',value:false}];
  const entry=collect(selected,[call('TASK','R1','CALL',{tags,labels:['有意向','预算不足']})])[0].entries[0];
  assert.deepEqual(plain(entry.tags),['有意向','接通后愿意了解报价','已婚：false','预算不足']);
});
test('an exact completed AI result with no tags remains an explicit empty entry',()=>{
  const selected=record();const entry=collect(selected,[call('TASK','R1','CALL',{tags:undefined})])[0].entries[0];assert.deepEqual(plain(entry.tags),[]);assert.equal(entry.source,'call');
});
test('explicit foreign or unknown label method keeps the AI completion but excludes its labels',()=>{
  const selected=record();for(const labelMode of ['人工外呼','预外呼','企微培育','wecom','未知']){
    const entry=collect(selected,[call('TASK','R1','CALL',{tagCallMode:labelMode,profileTags:['不是AI标签'],tags:['不是AI标签']})])[0].entries[0];
    assert.equal(entry.source,'call');assert.deepEqual(plain(entry.tags),[]);
  }
  selected.followupHistory=[visit('R1',{tagMethod:'人工外呼',tags:['人工回访标签']})];
  assert.deepEqual(plain(collect(selected)[0].entries[0].tags),[]);
  selected.followupHistory=[visit('R1',{tagCallMode:'AI',tagMethod:'未知',tags:['混合来源']})];
  assert.deepEqual(plain(collect(selected)[0].entries[0].tags),[]);
  selected.followupHistory=[visit('R1',{callMode:'人工外呼',tagMethod:'AI',tags:['不能升级回访来源']})];
  assert.equal(collect(selected).length,0);
});
test('each saved AI round keeps its own tags and identical labels across rounds remain history',()=>{
  const selected=record('TASK',{skynet:{completedRounds:[round('R1',{number:1,callTags:['同标签'],at:'2026-11-24'}),
    round('R2',{number:2,callTags:['同标签'],at:'2026-11-25'})]}});
  const entries=collect(selected)[0].entries;assert.equal(entries.length,2);assert.deepEqual(plain(entries.map(entry=>entry.roundId)),['R2','R1']);
  assert.deepEqual(plain(entries.map(entry=>entry.tags)),[['同标签'],['同标签']]);assert.deepEqual(plain(entries.map(entry=>entry.roundNumber)),[2,1]);
});
test('completedRounds and lastRound dedupe by round id without copying the final round into earlier rounds',()=>{
  const second=round('R2',{number:2,at:'2026-11-25',callTags:['第二轮']}),selected=record('TASK',{skynet:{
    completedRounds:[round('R1',{number:1,at:'2026-11-24',callTags:['第一轮']}),second],lastRound:{...second}}});
  const entries=collect(selected)[0].entries;assert.equal(entries.length,2);assert.deepEqual(plain(entries.map(entry=>entry.tags)),[['第二轮'],['第一轮']]);
});
test('precise calls win over same-round visits and summaries, with visit preference on other rounds',()=>{
  const selected=record('TASK',{followupHistory:[visit('R1',{tags:['重复回访']}),visit('R2',{tags:['第二轮回访']})],
    skynet:{completedRounds:[round('R1'),round('R2'),round('R3',{at:'2026-11-23'})]}});
  const entries=collect(selected,[call()])[0].entries;assert.equal(entries.length,3);
  assert.equal(entries.find(entry=>entry.roundId==='R1').source,'call');assert.equal(entries.find(entry=>entry.roundId==='R2').source,'visit');assert.equal(entries.find(entry=>entry.roundId==='R3').source,'round');
});
test('multiple calls in one round remain separate while duplicate exact calls choose the newest saved version',()=>{
  const selected=record(),calls=[call('TASK','R1','C1',{tags:['旧'],endedAt:'2026-11-25 09:00:00'}),
    call('TASK','R1','C2',{tags:['第二通'],endedAt:'2026-11-25 10:00:00'}),
    call('TASK','R1','C1',{tags:['新'],endedAt:'2026-11-25 11:00:00'}),
    call('TASK','R2','C1',{tags:['下一轮'],endedAt:'2026-11-26 11:00:00'})];
  const entries=collect(selected,calls)[0].entries;assert.equal(entries.length,3);assert.deepEqual(plain(entries.map(entry=>entry.tags)),[['下一轮'],['新'],['第二通']]);
});
test('formal AI visits retain distinct actual calls, dedupe exact visit/call copies and reject foreign task ids',()=>{
  const selected=record('TASK',{followupHistory:[visit('R1',{callId:'C1',tags:['旧'],at:'2026-11-25 09:00'}),
    visit('R1',{callId:'C2',tags:['第二通'],at:'2026-11-25 10:00'}),visit('R1',{callId:'C1',tags:['新'],at:'2026-11-25 11:00'}),
    visit('R2',{taskId:'OTHER',tags:['不得展示']}),visit('R3',{at:'bad',date:'2026-11-24',tags:['无taskId但自身归属']})]});
  const entries=collect(selected)[0].entries;assert.equal(entries.length,3);assert.equal(entries.find(entry=>entry.callId==='C1').tags[0],'新');assert(!entries.some(entry=>entry.roundId==='R2'));assert.equal(entries.find(entry=>entry.roundId==='R3').timeText,'2026-11-24');
});
test('draft, missing round and invalid-time visits cannot masquerade as saved AI results',()=>{
  const selected=record('TASK',{followupHistory:[visit('',{}),visit('R1',{draft:true}),visit('R2',{saved:false}),
    visit('R3',{status:'draft'}),visit('R4',{at:'2026-02-30'}),{at:'2026-11-25',tags:['未知方式']}]});
  assert.equal(collect(selected).length,0);
});
test('save failures are excluded while an actually ended AI call failure remains a real empty result',()=>{
  const selected=record();for(const patch of [{status:'保存失败'},{status:'save_failed'},{saveFailed:true}]){
    assert.equal(collect(selected,[call('TASK','R1','CALL',patch)]).length,0);
    selected.followupHistory=[visit('R1',patch)];assert.equal(collect(selected).length,0);
  }
  selected.followupHistory=[];const entry=collect(selected,[call('TASK','R1','CALL',{status:'failed',tags:undefined})])[0].entries[0];assert.deepEqual(plain(entry.tags),[]);
});
test('round projection requires explicit AI method, round id and valid at; only its callTags are used',()=>{
  const selected=record('TASK',{skynet:{completedRounds:[round('',{}),round('R1',{at:'bad'}),round('R2',{callMethod:undefined}),
    round('R3',{callMethod:'人工外呼'}),round('R4',{callTags:undefined,profileTags:['不支持的摘要容器'],tags:['非callTags']})]}});
  const entries=collect(selected)[0].entries;assert.equal(entries.length,1);assert.equal(entries[0].roundId,'R4');assert.deepEqual(plain(entries[0].tags),[]);
});
test('explicit manual/predictive evidence blocks inferred AI round aggregation but cannot erase an actual AI call',()=>{
  const selected=record('TASK',{followupHistory:[visit('R1',{callMode:'人工外呼'})],
    skynet:{completedRounds:[round('R1'),round('R2')]}});
  const predictive=call('TASK','R2','P',{callMode:'预外呼'});assert.equal(collect(selected,[predictive]).length,0);
  const entries=collect(selected,[predictive,call('TASK','R1','REAL-AI')])[0].entries;assert.equal(entries.length,1);assert.equal(entries[0].source,'call');
});
test('strong related task identity and scope isolate history without phone/name matching',()=>{
  const selected=record('CUR'),related=record('PAST'),unrelated=record('OTHER',{originalKey:'OTHER',phone:'13800000000',name:'同名'}),
    foreignTenant=record('FOREIGN-TENANT',{tenant:'FOREIGN'}),foreignBrand=record('FOREIGN-BRAND',{brandId:'FOREIGN'});
  const calls=[selected,related,unrelated,foreignTenant,foreignBrand].map(item=>call(item.taskId));
  const groups=collect(selected,calls,[selected,related,unrelated,foreignTenant,foreignBrand]);assert.deepEqual(plain(groups.map(group=>group.taskId)),['CUR','PAST']);
  assert.equal(collect(selected,[call('PAST')],[selected]).length,0);
  const noKey=record('CUR',{sourceApplicationId:''}),samePhone=record('PAST',{sourceApplicationId:'',phone:'13800000000'});
  assert.equal(collect(noKey,[call('PAST')],[noKey,samePhone]).length,0);
});
test('reverse foreign tenant/brand/enterprise fields are rejected and automatic account ids do not block history',()=>{
  const selected=record();for(const patch of [{tenant:'FOREIGN'},{brandId:'FOREIGN'},{scope:{tenantId:'FOREIGN'}},
    {scope:{brandId:'FOREIGN'}},{enterpriseId:'OTHER'},{scope:{enterpriseId:'OTHER'}}])assert.equal(collect(selected,[call('TASK','R1','CALL',patch)]).length,0);
  assert.equal(collect(selected,[call('TASK','R1','CALL',{enterpriseId:7522240,accountId:'AI-AUTOMATION'})]).length,1);
  assert.equal(collect(selected,[call('TASK','R1','CALL',{accountId:'AI-AUTOMATION'})]).length,1);
  selected.enterpriseId='OTHER';assert.equal(collect(selected,[call()]).length,0);
  selected.enterpriseId=7522240;assert.equal(collect(selected,[call()]).length,1);
});
test('local Shanghai and explicit ISO timestamps determine entry and task order',()=>{
  const selected=record('CUR'),past=record('PAST');const calls=[call('CUR','R1','C1',{endedAt:'2026-11-25 00:00:00'}),
    call('PAST','R1','C2',{endedAt:'2026-11-24T16:01:00Z'}),call('CUR','R2','C3',{endedAt:'2026-11-24T16:00:30Z'})];
  const groups=collect(selected,calls,[selected,past]);assert.deepEqual(plain(groups.map(group=>group.taskId)),['PAST','CUR']);assert.deepEqual(plain(groups[1].entries.map(entry=>entry.callId)),['C3','C1']);
});
test('phone-aggregated AI followups, call analysis, ratings and initial import tags remain excluded',()=>{
  const selected=record();for(const sourceType of ['AI_FOLLOWUP','callAnalysis','CALL_ANALYSIS','leadRating','rating','IMPORT']){
    assert.equal(collect(selected,[call('TASK','R1','CALL',{sourceType,profileTags:['不得展示']})]).length,0);
  }
  const entries=collect(selected,[call('TASK','R1','CALL',{tags:undefined,importTags:['不可导入'],aiInsight:{tags:['不可洞察']},customerProfile:['不可静态']})])[0].entries;
  assert.deepEqual(plain(entries[0].tags),[]);
});
test('projection is pure on deeply frozen authorized records, calls and source tags',()=>{
  const selected=record('TASK',{followupHistory:[visit('R2',{tags:['回访画像']})],skynet:{completedRounds:[round('R3')]}}),
    calls=[call('TASK','R1','CALL',{profileTags:[{name:'预算',value:0},'<img src=x onerror=alert(1)>']})],records=[selected];
  const before=JSON.stringify({records,calls});freeze(records);freeze(calls);const groups=collect(selected,calls,records);
  assert.equal(groups[0].entries.length,3);assert.equal(JSON.stringify({records,calls}),before);
  const exact=groups[0].entries.find(entry=>entry.source==='call');assert.deepEqual(plain(exact.tags),['预算：0','<img src=x onerror=alert(1)>']);
  assert(exact.tags.every(tag=>typeof tag==='string'));
});
console.log('\n'+passed+' workbench AI profile projection checks passed.');
