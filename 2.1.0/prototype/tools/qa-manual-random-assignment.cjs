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
box.reviewSections={};
vm.createContext(box);
for(const name of ['js/foundation-dictionary-seed.js','mock/skynet-intake.js','js/skynet-config.js',
  'js/skynet-intake.js','js/workbench.js','js/operations.js','js/skynet-seat-assignment.js','js/schedule-management.js']){
  let source=fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  if(name==='js/skynet-config.js')source=source.replace('  window.DSkynetConfig =','  window.TestShape=manualAssignmentShape;\n  window.DSkynetConfig =');
  vm.runInContext(source,box,{filename:name});
}
assert.deepEqual(Array.from(box.TestShape({filterSteps:['random','leastLoad','online']}).filterSteps),['leastLoad','random']);
assert.throws(()=>box.TestShape({filterSteps:['random','random']}),/不可重复/);
const manual='人工外呼';
function fixture(scheduled=['A','B','C']){
  const task={id:'LEAD',taskId:'TASK',tenant,brandId,phone:'13800001234',taskStatus:'待分配',
    requiredMode:manual,skynet:{roundId:'ROUND',processing:{method:manual}}};
  const seats=['A','B','C','OFF','PRE'].map(id=>({id,name:id,tenant,brandId,accountId:'ACT-'+id,bindingState:'已关联',enabled:true}));
  seats.push({...seats[0],id:'OTHER',tenant:'OTHER'});
  const today='2026-11-26';
  const schedules=Object.fromEntries(scheduled.map(id=>[id,{[today]:'早班'}]));
  return {state:{tenant,today,schedules,seatModes:{A:manual,B:manual,C:manual,OFF:'',PRE:'预外呼'},records:[task],seats},task};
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
  assert.equal(r.candidates.find(row=>row.seatId==='OFF').reason,'今日未排班');
  assert.equal(r.candidates.find(row=>row.seatId==='PRE').reason,'今日未排班');
}
assert.equal(draws,2);
for (const seatId of ['OFF','PRE']) {
  const only=fixture([seatId]);
  const result=select(only,['random']);
  assert.equal(result.tieBreak,'唯一候选');
  assert.equal(only.task.ownerId,seatId);
}
let f=fixture([]);
f.state.schedules.A={'2026-11-25':'早班'};
f.state.schedules.B={'2026-11-26':'休息'};
const noSchedule=select(f,['random']);
assert.equal(noSchedule.outcome,'pending');
assert.match(noSchedule.reason,/当天暂无符合条件的坐席排班/);
assert.match(box.DReview21Operations.waitReason(f.state,f.task),/当天暂无符合条件的坐席排班/);
assert.equal(noSchedule.candidates.find(row=>row.seatId==='B').reason,'今日休息');
assert.equal(box.DReview21Operations.assign(f.state,f.task,f.state.seats[0]),false);
f=fixture(['OFF']);
f.state.seats.find(seat=>seat.id==='OFF').quotaMax=1;
f.state.seats.find(seat=>seat.id==='OFF').newCount=1;
assert.match(select(f,['random']).reason,/接收量已满/);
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
    assert.match(result.reason,/非工作时间.*待分配/);
    assert.equal(f.task.ownerId,undefined);
    assert.ok(!f.task.dailyCounts);
    assert.ok(!f.state.skynetSeatRotation);
    assert.equal(result.candidates.length,0);
    assert.equal(result.filterStages.length,0);
  }
}
now=Date.parse('2026-11-26T10:14:00+08:00');
const custom=fixture();custom.state.manualAssignmentWorkHours=['10:15','19:30'];
assert.equal(select(custom,['random']).outcome,'pending');
const invalid=fixture();invalid.state.manualAssignmentWorkHours=['21:00','09:00'];
assert.match(select(invalid,['random']).reason,/工作时间配置无法核对/);
const adminManual=fixture(['OFF']);
adminManual.state.manualAssignmentWorkHours=['10:15','19:30'];
const offlineSeat=adminManual.state.seats.find(seat=>seat.id==='OFF');
adminManual.task.skynet.processing.allocation=select(adminManual,['random']);
adminManual.task.waitReason=adminManual.task.skynet.processing.allocation.reason;
assert.match(box.DReview21Operations.waitReason(adminManual.state,adminManual.task),/非工作时间/);
assert.equal(box.DReview21Operations.assign(adminManual.state,adminManual.task,offlineSeat),false);
now=Date.parse('2026-11-26T10:15:00+08:00');
assert.equal(box.DReview21Operations.waitReason(adminManual.state,adminManual.task),'等待管理员指派');
assert.equal(box.DReview21Operations.assign(adminManual.state,adminManual.task,offlineSeat),true);
assert.equal(adminManual.task.ownerId,'OFF');
console.log('PASS automatic and administrator assignments share the Beijing work window and accept an offline scheduled seat');

// Run the real local assignment path, not a second implementation of eligibility.
for (const time of ['09:59:59','12:00:00','12:59:59','18:00:00']) {
  now=Date.parse('2026-11-26T'+time+'+08:00');
  const f=fixture(['A']);
  f.state.schedules={A:{[f.state.today]:'stable-shift-id'}};
  f.state.shiftCatalogHistory=[
    {effectiveOn:'2026-11-23',rows:[{id:'stable-shift-id',name:'活动早班',hours:['09:00','17:00'],breakTime:null}]},
    {effectiveOn:f.state.today,rows:[{id:'stable-shift-id',name:'活动班',hours:['10:00','18:00'],breakTime:['12:00','13:00']}]}
  ];
  const existing={id:'OLD',tenant,brandId,taskStatus:'待办理',ownerId:'A',callState:'active'};
  const before=JSON.stringify(existing);
  f.state.records.push(existing);
  const result=select(f,['random']);
  assert.equal(result.outcome,'assigned',time);
  assert.equal(f.task.ownerId,'A');
  assert.equal(JSON.stringify(existing),before);
  if(time.startsWith('12:')) {
    assert.equal(box.DReview21Workbench.seatCapacity(f.state,f.state.seats[0]),'当前是班次休息时间');
    assert.equal(box.DReview21Workbench.seatCapacity(f.state,f.state.seats[0],1,{newAssignment:false}),'');
  }
  assert.equal(box.DReview21Schedule.shiftName(f.state,'stable-shift-id','2026-11-25'),'活动早班');
  assert.deepEqual(Array.from(box.DReview21Schedule.shiftHours(f.state,'stable-shift-id','2026-11-25')),['09:00','17:00']);
  assert.equal(box.DReview21Schedule.shiftName(f.state,'stable-shift-id','2026-11-26'),'活动班');
}
console.log('PASS assignment uses the date of the shift even before or after individual shift hours and during breaks');
