const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const ctx = {window:{Pages:{}}, DUI:{esc:value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')},
  DNav:{pages:[]}, DRolePermissions:{}, DSkynetIntake:{nurtureMethod:value=>value, deliveryState:task=>task.skynet.delivery}};
function load(filename,transform) {
  const text=fs.readFileSync(path.join(root,filename),'utf8');
  vm.runInNewContext(transform?transform(text):text,ctx,{filename});
}
load('js/workbench-followup-history.js');
ctx.DWorkbenchFollowupHistory=ctx.window.DWorkbenchFollowupHistory;
load('js/nurture-task-report.js', src=>src.replace('  window.Pages[id]=','  window.project=project;\n  window.Pages[id]='));
load('js/nurture-report-rule-comparison.js');
load('mock/nurture-report.js');
const {build,render}=ctx.window.DNurtureRuleComparison;
const sample=ctx.window.DNurtureReportMock.sample('2026-12-02');
const tasks=ctx.window.project(sample.snapshot,sample.delivery);
const args={tasks,calls:sample.snapshot.calls,from:'2026-11-03',to:'2026-12-02',asOfDay:'2026-12-02',receiptsReady:true};
const model=build(args);
const group=model.groups.find(x=>x.category==='DEMO-NEW'&&x.batch==='DEMO-BATCH-01');
const rule=group.rules.find(x=>x.id==='DEMO-R-N');
const rule2=group.rules.find(x=>x.id==='DEMO-R-N2');
const totals=r=>[r.rows.filter(x=>x.mature).length,r.rows.filter(x=>x.firstVisit).length,r.rows.filter(x=>x.receipt).length];
assert.deepEqual(totals(rule),[4,3,2]);
assert.deepEqual(totals(rule2),[3,2,1]);
assert.deepEqual(Array.from(rule.rows.filter(x=>x.firstCall),x=>x.roundKey).sort(),['1','2','3']);
assert(rule.rows.some(x=>x.id==='DEMO-TASK-14' && !x.mature));
assert(!group.rules.some(r=>r.rows.some(x=>x.id==='DEMO-TASK-04')));
const byRule=model.views.rules.find(g=>g.category==='DEMO-NEW').rules;
const a=byRule.find(r=>r.id==='DEMO-R-N'), b=byRule.find(r=>r.id==='DEMO-R-N2');
assert.deepEqual(totals(a),[7,5,3]);
assert.deepEqual(totals(b),[4,3,2]);
assert.deepEqual([...a.batches.keys()].sort(),['DEMO-BATCH-01','DEMO-BATCH-03','DEMO-BATCH-05']);
const versions=model.views.versions.find(g=>g.category==='DEMO-NEW'&&g.rules[0].id===a.id).rules;
assert.deepEqual(Array.from(versions,r=>r.version),['1.0','1.1','']);
assert.deepEqual(totals(versions[0]),[2,2,1]);
assert.deepEqual(totals(versions[1]),[4,3,2]);
assert.deepEqual(totals(versions[2]),[1,0,0]);
assert.equal(versions[2].rows[0].id,'DEMO-TASK-25');
assert.equal(versions[0].rows.find(r=>r.id==='DEMO-TASK-22').roundKey,'2');

const t=tasks.find(x=>x.id==='DEMO-TASK-16');
const onset=t.entryDay;
const midnight=ctx.DWorkbenchFollowupHistory.stamp(onset);
const at=n=>new Date(midnight+n).toISOString();
const week=7*86400000;
const r1=t.rounds[0].roundId, r2=t.rounds[1].roundId;
const call=(roundId,id,time,connected)=>({taskId:t.id,roundId,callId:id,at:at(time),mode:'人工外呼',connected});
const seen=(task,calls=[],changes={})=>build({...args,tasks:[{...t,...task}],calls,...changes}).groups[0].rules[0].rows[0];
assert.equal(seen({},[call(r1,'unknown',100,null),call(r2,'later',200,true)]).roundKey,'2');
assert.equal(seen({},[call(r1,'last',week-1,true)]).roundKey,'1');
assert.equal(seen({},[call(r1,'boundary',week,true)]).firstCall,null);
assert.equal(seen({},[call(r1,'old',-1,true)]).firstCall,null);
assert.equal(seen({},[call(r1,'C1',100,true),call(r2,'C2',100,true)]).roundKey,'unknown');
assert.equal(seen({rounds:[],currentRoundId:r2,currentRoundNumber:0},[call(r2,'C1',100,true)]).roundKey,'unknown');
assert.equal(seen({rounds:[],currentRoundId:r2,currentRoundNumber:2},[call(r2,'C1',100,true)]).roundKey,'2');
assert(seen({},[],{asOfDay:at(week-1).slice(0,10)}).mature===false);
const out=seen({deliveryTargetsIncomplete:true,receipts:[]});
assert(out.issues.includes('原提交目标明细待核')&&!out.receipt);
const sent=t.receipts[0];
for(const change of [{taskId:'elsewhere'},{targetKey:''},{requestId:''},{roundId:'wrong'},
  {resultAt:'Bad time'},{resultAt:at(1),sentAt:at(2)},{resultAt:at(week)},{sentAt:at(10)}]) {
  assert.equal(seen({receipts:[{...sent,...change}]}).receipt,null);
}
assert.equal(seen({receipts:[sent,{...sent,targetKey:'extra'}]}).receipt.requestId,sent.requestId);
const missing=build({...args,tasks:[{...t,batch:''},{...t,id:'missingRule',rule:null},{...t,id:'noEntry',entryDay:''}]});
assert.equal(missing.groups.length,0);
assert.equal(missing.excluded.length,2);
assert.equal(missing.views.rules.length,1);
assert.equal(missing.scopeMissing.length,1);
assert.equal(missing.views.rules[0].rules[0].batches.get(''),1);
const sameVersionDifferentRule=build({...args,tasks:[
  {...t,rule:{id:'RULE1',name:'同名规则',version:'1.0'}},
  {...t,id:'other-rule',rule:{id:'RULE2',name:'同名规则',version:'1.0'}},
  {...t,id:'bad-version',rule:{id:'RULE1',name:'同名规则',version:{}}}
]});
assert.equal(sameVersionDifferentRule.views.versions.length,2);
const sameNameSeries=sameVersionDifferentRule.views.versions.find(g=>g.rules[0].id==='RULE1').rules;
assert.deepEqual(Array.from(sameNameSeries,r=>r.version),['1.0','']);
const separated=build({...args,tasks:[t,{...t,id:'other-category',category:{value:'B'}},{...t,id:'other-batch',batch:'B'}]});
assert.equal(separated.groups.length,3);
assert.equal(build({...args,from:'invalid'}).groups.length,0);
assert.match(render(build({...args,receiptsReady:false})),/回执暂时无法读取/);
assert.doesNotMatch(render(build({...args,receiptsReady:false})),/data-nr-compare-detail="delivery"/);
assert.match(render(model),/data-nr-compare-detail="rounds"/);
console.log('Verified rule comparison with projected report records, 7 calendar days, round attribution, submission/receipt checks and unknowns.');
