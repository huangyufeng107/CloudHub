'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const box=vm.createContext({window:{},Intl,Date});
for(const f of ['js/workbench-followup-history.js','js/nurture-report-followup.js','mock/nurture-report.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),box);
}
const project=box.window.DNurtureReportFollowup.project;
const snapshot=box.window.DNurtureReportMock.sample('2026-12-02').snapshot;
const cutoff='2026-12-02T08:15:00+08:00';
const run=(s,now=cutoff)=>Array.from(project(s,{now}));
const ids=rows=>rows.map(r=>[r.taskId,r.kind]);
const pending=run(snapshot);
A.deepEqual(ids(pending),[['DEMO-TASK-02','appointment'],['DEMO-TASK-13','wecom'],['DEMO-TASK-14','firstCall'],['DEMO-TASK-15','assignment']]);
const due=pending[0];A.equal(due.ownerAccountId,'DEMO-SEAT-A');A.equal(due.dueAt,'2026-12-01T16:30:00+08:00');
const lookup=id=>snapshot.records.find(t=>t.taskId==='DEMO-TASK-'+id);
const only=(record,extra={})=>({...snapshot,records:[record],...extra});
const appointment={...lookup('02'),nextAt:'2026-12-02T08:15'};
A.deepEqual(ids(run(only(appointment),'2026-12-02T00:14:59Z')),[]);
A.deepEqual(ids(run(only(appointment),'2026-12-02T00:15:00Z')),[['DEMO-TASK-02','appointment']]);
for(const nextAt of ['invalid','2026-02-30T04:00','']) A.deepEqual(ids(run(only({...appointment,nextAt}))),[]);
const first=lookup('14');
// First contact remains complete if the original team member is outside this seat report's historical-actor view.
A.deepEqual(ids(run(only(first,{calls:[],calledTaskIds:[first.taskId]}))),[]);
A.deepEqual(ids(run(only({...first,taskStatus:'已结束'}))),[]);
A.deepEqual(ids(run(only({...first,skynet:{...first.skynet,delivery:{event:'接入后',action:'不经培育直接下发'}}}))),[]);
A.deepEqual(ids(run(only(first,{records:[first,first]}))),[[first.taskId,'firstCall']]);
const wecom=lookup('13');
for(const change of [{status:'待推送企微移交包'},{roundId:'past'},{firstPushedAt:'invalid'},{completedAt:cutoff},{handoff:{taskId:'OTHER'}}]) {
  A.deepEqual(ids(run(only({...wecom,skynet:{...wecom.skynet,wecom:{...wecom.skynet.wecom,...change}}}))),[]);
}
console.log('PASS report backlog projects the four actionable states, tracks the current owner, deduplicates tasks, handles Beijing due times and prior callers, and excludes direct dispatch, closed tasks and stale WeCom round evidence.');
