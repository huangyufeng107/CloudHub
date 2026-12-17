'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const box={window:{},Date};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/workbench-followup-history.js'),'utf8'),box,
  {filename:'workbench-followup-history.js'});
const history=box.window.DWorkbenchFollowupHistory;
const scope={tenantId:'TEN1',brandId:'BRAND1'};
const plain=value=>JSON.parse(JSON.stringify(value));
const visit=(at,result='回访结果',patch={})=>({at,result,...patch});
const record=(id,patch={})=>({id,taskId:'TASK-'+id,tenant:'TEN1',brandId:'BRAND1',categoryId:'CATEGORY',
  sourceApplicationId:'APP',originalKey:'LEAD-1',taskStatus:'已完成',followupHistory:[],...patch});
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name);}
function freeze(value){if(value && typeof value==='object'){Object.freeze(value);for(const child of Object.values(value))freeze(child);}return value;}

test('ISO offsets and all unzoned local dates use their actual Shanghai instant',()=>{
  const expected=Date.parse('2026-11-25T01:02:03.123Z');
  for(const value of ['2026-11-25T01:02:03.123Z','2026-11-25T09:02:03.123+08:00',
    '2026-11-24T20:02:03.123-05:00','2026-11-25 09:02:03.123','2026/11/25 09:02:03.123','2026年11月25日 09:02:03.123']){
    assert.equal(history.stamp(value),expected,value);
  }
  assert.equal(history.stamp('2026-11-25'),Date.parse('2026-11-24T16:00:00Z'));
  assert.equal(history.stamp('2026-11-25 09:02'),Date.parse('2026-11-25T01:02:00Z'));
});
test('invalid calendar days, clock fields and malformed offsets never roll forward',()=>{
  for(const value of ['2026-02-30','2026-02-29','1900-02-29','2026-04-31','2026-00-01','2026-13-01',
    '2026-11-00','2026-11-25 24:00:00','2026-11-25 23:60:00','2026-11-25 23:59:60',
    '2026-11-25T01:00:00+24:00','2026-11-25T01:00:00+08:60','2026-11-25Z','bad','',null,0]){
    assert.equal(history.stamp(value),-Infinity,String(value));
  }
  assert(Number.isFinite(history.stamp('2024-02-29')));assert(Number.isFinite(history.stamp('2000-02-29')));
  assert.equal(history.stamp('0099-01-01T00:00:00Z'),Date.parse('0099-01-01T00:00:00Z'));
});
test('visits are sorted by actual timestamps rather than array reverse',()=>{
  const selected=record('1',{followupHistory:[visit('2026-11-25 12:00:00','new'),visit('2026-11-25 09:00:00','old'),visit('2026-11-25 11:00:00','middle')]});
  assert.deepEqual(plain(history.collect([selected],selected,scope)[0].visits.map(row=>row.visit.result)),['new','middle','old']);
});
test('bad at falls back to valid date while valid at takes priority',()=>{
  const selected=record('1',{followupHistory:[visit('bad','fallback',{date:'2026-11-25 10:00:00'}),
    visit('2026-11-25 09:00:00','at-wins',{date:'2026-11-26'})]});
  const visits=history.collect([selected],selected,scope)[0].visits;
  assert.equal(visits[0].visit.result,'fallback');assert.equal(visits[0].timeText,'2026-11-25 10:00:00');
  assert.equal(visits[1].timeText,'2026-11-25 09:00:00');
});
test('same instant ties use original visit index descending and unknown text remains original',()=>{
  const selected=record('1',{followupHistory:[visit('2026-11-25T01:00:00Z','first'),visit('bad-original','unknown'),
    visit('2026-11-25 09:00:00','second'),visit('','missing')]});
  const rows=history.collect([selected],selected,scope)[0].visits;
  assert.deepEqual(plain(rows.map(row=>row.visit.result)),['second','first','missing','unknown']);
  assert.equal(rows[3].timeText,'bad-original');assert.equal(rows[3].time,-Infinity);assert.equal(rows[2].timeText,'时间未记录');
});
test('Shanghai day boundary produces correct multi-task group order',()=>{
  const old=record('OLD',{followupHistory:[visit('2026-11-25')]}),recent=record('NEW',{followupHistory:[visit('2026-11-24T16:01:00Z')]}),
    middle=record('MID',{followupHistory:[visit('2026-11-24T16:00:30Z')]}),selected=record('CUR',{followupHistory:[visit('2026-11-24T16:00:10Z')]});
  const groups=history.collect([recent,old,selected,middle],selected,scope);
  assert.deepEqual(plain(groups.map(row=>row.taskId)),['TASK-NEW','TASK-MID','TASK-CUR','TASK-OLD']);
});
test('group time uses newest valid visit, not record creation time or array tail',()=>{
  const selected=record('A',{createdAt:'2030-01-01',followupHistory:[visit('2026-11-25 11:00:00'),visit('bad')]}),
    other=record('B',{createdAt:'2020-01-01',followupHistory:[visit('2026-11-25 12:00:00')]}),
    noTime=record('C',{createdAt:'2040-01-01',followupHistory:[visit('unknown')]});
  const groups=history.collect([noTime,selected,other],selected,scope);
  assert.deepEqual(plain(groups.map(row=>row.taskId)),['TASK-B','TASK-A','TASK-C']);assert.equal(groups[2].latestTime,-Infinity);
});
test('unknown group timestamps fall back to stable task ids, not input order',()=>{
  const a=record('A'),b=record('B'),selected=record('Z');
  assert.deepEqual(plain(history.collect([selected,b,a],selected,scope).map(group=>group.taskId)),['TASK-A','TASK-B','TASK-Z']);
});
test('strong lineage includes tenant, brand, category, source application and original key',()=>{
  const selected=record('CUR'),same=record('SAME'),different=[record('TEN',{tenant:'TEN2'}),record('BRAND',{brandId:'BRAND2'}),
    record('CAT',{categoryId:'OTHER'}),record('APP',{sourceApplicationId:'OTHER'}),record('KEY',{originalKey:'OTHER'})];
  const groups=history.collect([selected,...different,same],selected,scope);
  assert.deepEqual(plain(groups.map(group=>group.taskId)),['TASK-CUR','TASK-SAME']);
  assert.equal(history.collect([selected],selected,{tenantId:'TEN2',brandId:'BRAND1'}).length,0);
  assert.equal(history.collect([selected],selected,{tenantId:'TEN1',brandId:'BRAND2'}).length,0);
});
test('supported lineage aliases remain exact and categoryContext has precedence',()=>{
  const selected=record('CUR',{categoryContext:'LINKED',categoryId:'OLD',sourceApplicationId:'',skynet:{sourceApplicationId:'APP'},originalKey:'',sourceLeadCode:'CODE'}),
    same=record('SAME',{categoryId:'LINKED',originalKey:'',localLeadCode:'CODE'}),
    wrong=record('WRONG',{categoryId:'OLD',originalKey:'CODE'});
  const groups=history.collect([selected,same,wrong],selected,scope);
  assert.deepEqual(plain(groups.map(group=>group.taskId)),['TASK-CUR','TASK-SAME']);
});
test('missing strong keys never group by phone, customer name or coincidental original id',()=>{
  for(const missing of ['categoryId','sourceApplicationId','originalKey']){
    const selected=record('CUR',{[missing]:'',phone:'13800000000',name:'同名客户'}),other=record('OTHER',{[missing]:'',phone:selected.phone,name:selected.name});
    const groups=history.collect([selected,other],selected,scope);assert.equal(groups.length,1);assert.equal(groups[0].record,selected);
  }
});
test('only authorized object identities participate, including the selected record',()=>{
  const selected=record('CUR'),other=record('OTHER');
  assert.equal(history.collect([other],selected,scope).length,0);assert.equal(history.collect([selected],cloneForAuth(selected),scope).length,0);
  function cloneForAuth(row){return {...row};}
});
test('missing legacy brand is scoped by the supplied brand while explicit foreign brands are isolated',()=>{
  const selected=record('CUR'),legacy=record('OLD',{brandId:undefined}),foreign=record('FOREIGN',{brandId:'BRAND2'});
  assert.deepEqual(plain(history.collect([foreign,legacy,selected],selected,scope).map(group=>group.taskId)),['TASK-CUR','TASK-OLD']);
});
test('completed definition excludes cancellations and withdrawals unless real delivery was sent',()=>{
  for(const status of ['已完成','已结束','已下发','已归档','已结案'])assert.equal(history.completed(record(status,{taskStatus:status})),true);
  for(const status of ['已取消','已撤回','待处理','下次回访','待下发','待下发审核'])assert.equal(history.completed(record(status,{taskStatus:status})),false);
  assert.equal(history.completed(record('SENT',{taskStatus:'已取消',skynet:{delivery:{status:'已下发'}}})),true);
  assert.equal(history.completed(record('PENDING',{taskStatus:'待处理',skynet:{delivery:{status:'待下发'}}})),false);
});
test('current ongoing saved followups remain current without being labeled completed',()=>{
  const selected=record('CUR',{taskStatus:'待办理',followupHistory:[visit('2026-11-25')]}),
    unfinished=record('ONGOING',{taskStatus:'待办理',followupHistory:[visit('2026-11-26')]}),done=record('DONE');
  const groups=history.collect([unfinished,done,selected],selected,scope);
  assert.equal(groups.length,2);const current=groups.find(group=>group.record===selected);assert.equal(current.isCurrent,true);assert.equal(current.completed,false);
});
test('completed task without followups retains its real id and an empty visit list',()=>{
  const selected=record('CUR'),other=record('EMPTY');const groups=history.collect([selected,other],selected,scope);
  assert.equal(groups.length,2);assert.equal(groups[1].taskId,'TASK-EMPTY');assert.equal(groups[1].visits.length,0);assert.equal(groups[1].latestTime,-Infinity);
});
test('drafts and empty objects cannot manufacture saved followups',()=>{
  const selected=record('CUR',{taskStatus:'待办理',followupDraft:{result:'草稿结果',note:'未提交'},
    followupHistory:[null,{},[],{result:'未保存',draft:true},{result:'未保存',saved:false},{result:'未保存',status:'draft'}]});
  assert.equal(history.collect([selected],selected,scope).length,0);assert.equal(history.completed(null),false);
});
test('explicit mismatched visit task ids are excluded while missing task ids use their own group',()=>{
  const selected=record('CUR',{followupHistory:[visit('2026-11-25','wrong',{taskId:'TASK-OTHER'}),
    visit('2026-11-24','own',{taskId:'TASK-CUR'}),visit('2026-11-23','unmarked')]});
  const group=history.collect([selected],selected,scope)[0];assert.deepEqual(plain(group.visits.map(row=>row.visit.result)),['own','unmarked']);assert.equal(group.taskId,'TASK-CUR');
});
test('old summary fallback uses only each owning record fields, round and timestamp',()=>{
  const selected=record('CUR',{followupResult:'当前结果',followupNote:'当前备注',lastFollowupAt:'2026-11-25',visitDetails:{intentLevel:'A'}}),
    older=record('OLD',{followupHistory:undefined,followupResult:'旧任务结果',followupNote:'旧任务备注',lastFollowupAt:'2026-11-24',roundId:'OLD-ROUND',
      visitDetails:{intentLevel:'C',custom:'旧字段'},detailFields:[['custom','自定义字段']]});
  const groups=history.collect([selected,older],selected,scope),visit=groups.find(group=>group.record===older).visits[0].visit;
  assert.equal(visit.taskId,'TASK-OLD');assert.equal(visit.roundId,'OLD-ROUND');assert.equal(visit.result,'旧任务结果');assert.equal(visit.note,'旧任务备注');assert.equal(visit.details.intentLevel,'C');assert.equal(visit.date,'2026-11-24');assert.deepEqual(plain(visit.detailFields),[['custom','自定义字段']]);
});
test('existing formal history is not duplicated by summaries or completed rounds',()=>{
  const selected=record('CUR',{followupResult:'摘要',followupHistory:[visit('2026-11-25')],skynet:{completedRounds:[{at:'2026-11-25',result:'重复轮次'}]}});
  assert.equal(history.collect([selected],selected,scope)[0].visits.length,1);
});
test('same task ids on distinct records never merge and missing task ids remain missing',()=>{
  const selected=record('A',{taskId:'SAME'}),other=record('B',{taskId:'SAME'}),missing=record('C',{taskId:undefined,followupHistory:[visit('2026-11-25')]});
  const groups=history.collect([selected,other,missing],selected,scope);assert.equal(groups.length,3);assert.equal(new Set(groups.map(group=>group.key)).size,3);assert.equal(groups.find(group=>group.record===missing).taskId,'');
  const duplicateId={...other,id:'A'};const duplicates=history.collect([selected,duplicateId],selected,scope);assert.equal(new Set(duplicates.map(group=>group.key)).size,2);
});
test('collector never mutates arrays, records, visits or nested field metadata',()=>{
  const selected=record('CUR',{followupHistory:[visit('2026-11-25 12:00','new'),visit('2026-11-25 10:00','old')]}),
    legacy=record('OLD',{followupResult:'旧结果',lastFollowupAt:'2026-11-24',visitDetails:{custom:'原值'},detailFields:[['custom','名称']]});
  const input=[selected,legacy,null,{}],before=JSON.stringify(input);freeze(input);const groups=history.collect(input,selected,scope);
  assert.equal(groups.length,2);assert.equal(JSON.stringify(input),before);assert.equal(input[0].followupHistory[0].result,'new');
  assert.equal(history.collect([selected,selected],selected,scope).length,1);
});
console.log('\n'+passed+' workbench followup history projection checks passed.');
