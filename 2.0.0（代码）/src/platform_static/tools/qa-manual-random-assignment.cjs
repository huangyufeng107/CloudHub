'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const tenant='TEN-NISSAN-HQ',brandId='BRAND-NISSAN';
const admin={scope:{kind:'tenant',id:tenant,tenant:{id:tenant,brandId}},account:{id:'ACC-ADMIN-018',name:'管理员'},role:'hq_admin'};
let latest=()=>true, draws=0, number=0, now=Date.parse('2026-11-26T12:00:00+08:00');
class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : [now])); }
  static now() { return now; }
}
const box={
  DSession:{context:()=>admin,roleKey:c=>c.role,allowed:()=>true,can:()=>true},DRolePermissions:{moduleEnabled:()=>true},
  DReview21:{allowedScope:()=>true,isAdmin:()=>true,isLatest:()=>latest()},
  DOrganization:{members:()=>[{account:{id:'ACT-A',enabled:true},member:{enabled:true,modules:['cloud'],pages:['PAGE-2202']}}]},
  structuredClone,Date:FixedDate,Math:Object.assign(Object.create(Math),{random:()=>{draws++;return number;}})};
box.window=box;
vm.createContext(box);
for(const name of ['js/foundation-dictionary-seed.js','mock/skynet-intake.js','js/skynet-config.js',
  'js/skynet-intake.js','js/workbench.js','js/operations.js','js/skynet-seat-assignment.js']){
  let source=fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  if(name==='js/skynet-config.js')source=source.replace('  window.DSkynetConfig =','  window.TestShape=manualAssignmentShape;\n  window.DSkynetConfig =');
  vm.runInContext(source,box,{filename:name});
}
assert.deepEqual(Array.from(box.TestShape({filterSteps:['random','leastLoad','online']}).filterSteps),['leastLoad','random']);
assert.throws(()=>box.TestShape({filterSteps:['random','random']}),/不可重复/);
const manual='人工外呼';
function fixture(modes={A:manual,B:manual,C:manual,OFF:'',PRE:'预外呼'}){
  const task={id:'LEAD',taskId:'TASK',tenant,brandId,phone:'13800001234',taskStatus:'待分配',
    requiredMode:manual,skynet:{roundId:'ROUND',processing:{method:manual}}};
  const seats=['A','B','C','OFF','PRE'].map(id=>({id,name:id,tenant,brandId,accountId:'ACT-'+id,bindingState:'已关联',enabled:true}));
  seats.push({...seats[0],id:'OTHER',tenant:'OTHER'});
  return {state:{tenant,today:'2026-11-26',seatModes:modes,records:[task],seats},task};
}
const select=(f,filterSteps,scores={},preview=false)=>box.DSkynetSeatAssignment.apply(
  f.state,admin,f.task,{filterSteps,scores},1,preview?f.state:undefined);
for(const [value,expected] of [[0,'A'],[0.999,'C']]){
  number=value;const f=fixture();
  const r=select(f,['random','highestScore'],{A:90,B:10,C:90,OFF:100,PRE:100});
  assert.equal(r.seatId,expected);
  assert.equal(f.task.ownerId,expected);
  assert.equal(r.tieBreak,'随机分配');
  assert.equal(f.task.skynet.assignment.tieBreak,'随机分配');
  assert.deepEqual(Array.from(r.filterStages,v=>v.step),['highestScore','random']);
  assert.equal(r.filterStages.at(-1).inputCount,2);
  assert.equal(f.state.skynetSeatRotation,undefined);
  assert.ok(!r.candidates.some(row=>row.seatId==='OTHER'));
  assert.equal(r.candidates.find(row=>row.seatId==='OFF').reason,'坐席未上线');
  assert.equal(r.candidates.find(row=>row.seatId==='PRE').reason,'外呼方式不匹配');
}
assert.equal(draws,2);
let f=fixture({A:manual});
assert.equal(select(f,['random']).tieBreak,'唯一候选');
f=fixture({});
assert.equal(select(f,['random']).outcome,'pending');
f=fixture();
assert.equal(select(f,['highestScore','random']).outcome,'pending','must not bypass the scoring filter when no seat has a score');
assert.equal(draws,2);
f=fixture();
assert.equal(select(f,[]).tieBreak,'轮询');
f=fixture();
assert.equal(select(f,['random'],{},true).preview,true);
assert.equal(f.task.ownerId,undefined);
let calls=0;
latest=()=>++calls===1;
f=fixture();
assert.equal(select(f,['random']).outcome,'pending');
assert.equal(f.task.ownerId,undefined);
console.log('PASS random allocation draws only among remaining eligible seats, preserves guards and legacy turn-taking');

latest=()=>true;
const allocation=box.DSkynetSeatAssignment;
assert.deepEqual(Array.from(allocation.workHours({})),['09:00','20:55']);
for(const [time,status] of [['08:59:59','closed'],['09:00:00','open'],['20:55:59','open'],['20:56:00','closed'],['00:00:00','closed']]){
  now=Date.parse('2026-11-26T'+time+'+08:00');
  assert.equal(allocation.workWindow({},now).status,status,time);
  const f=fixture();
  const result=select(f,['random']);
  assert.equal(result.outcome,status==='open'?'assigned':'pending',time);
  if(status==='closed'){
    assert.match(result.reason,/非工作时间.*等待管理员分配/);
    assert.equal(f.task.ownerId,undefined);
    assert.ok(!f.task.dailyCounts);
    assert.ok(!f.state.skynetSeatRotation);
    assert.equal(result.filterStages.length,0);
  }
}
now=Date.parse('2026-11-26T10:14:00+08:00');
const custom=fixture();custom.state.manualAssignmentWorkHours=['10:15','19:30'];
assert.equal(select(custom,['random']).outcome,'pending');
const invalid=fixture();invalid.state.manualAssignmentWorkHours=['21:00','09:00'];
assert.match(select(invalid,['random']).reason,/工作时间配置无法核对/);
const adminManual=fixture();adminManual.task.skynet.processing.allocation={workWindow:{status:'closed'},reason:'非工作时间，等待管理员分配。'};
assert.match(box.DReview21Operations.waitReason(adminManual.state,adminManual.task),/非工作时间/);
assert.equal(box.DReview21Operations.assign(adminManual.state,adminManual.task,adminManual.state.seats[0]),true);
console.log('PASS Beijing business-hour boundaries, tenant override, paused allocation and unchanged manual authority');
