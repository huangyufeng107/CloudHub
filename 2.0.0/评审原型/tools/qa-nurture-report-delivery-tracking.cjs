'use strict';
const assert=require('node:assert/strict'),{readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const box={Intl,Date};box.window=box;
vm.createContext(box);
for (const name of ['base/js/common.js','js/workbench-followup-history.js','js/nurture-report-delivery-tracking.js']) {
  vm.runInContext(readFileSync(path.join(__dirname,'..',name),'utf8'),box);
}
const api=box.DNurtureReportDeliveryTracking;
const at='2026-12-01T16:01:00Z',successAt='2026-12-03T01:10:00+08:00';
const row=(id,status,key,rid='REQ-'+id)=>({taskId:id,targetKey:key,roundId:id+'-01',sentAt:at,requestId:rid,
  target:'<目标>',status,resultAt:['accepted','received','failed','unknown'].includes(status)?successAt:undefined});
const task=(id,targets,extra={})=>({id,deliveryRoundId:id+'-01',sentAt:at,receipts:targets,category:{label:'意向'},...extra});
const opt={from:'2026-12-02',to:'2026-12-02',receiptReady:true};
const convert=(ts,o={})=>api.project(ts,{...opt,...o});
const checkCounts=(m,expected)=>assert.deepEqual(JSON.parse(JSON.stringify(m.counts)),expected);
const success=row('A','accepted','externalSystem:X','REQ-A/to/X');
const failed=row('A','failed','externalSystem:Y','REQ-A/to/Y');
const pending=row('B','awaitingReceipt','internalTenant:STORE');pending.failures=['2026-12-01T18:00:00Z'];
const real=[task('A',[success,failed]),task('B',[pending]),task('C',[row('C','unknown','externalSystem:ZX')])];
const model=convert(real);
checkCounts(model,{all:4,success:1,failed:1,pending:1,unknown:1});
assert.equal(model.tasks[0].result,'已有成功回执');assert.equal(model.tasks[0].follow,1);
assert.equal(model.tasks[1].result,'暂无成功回执');assert.equal(model.tasks[2].result,'成功情况待核');
assert.equal(model.targets[2].resultAt,'');assert.equal(model.targets[0].resultAt,successAt);
assert.equal(convert(real,{from:'2026-12-03',to:'2026-12-03'}).counts.all,0);
assert.equal(convert(real,{from:'2026-12-01',to:'2026-12-01'}).counts.all,0);
assert.equal(convert([task('A',[success,...Array(5).fill(success)]),task('A',[success])]).counts.all,1);
const retry=convert([task('B',[{...pending,attempt:2,failures:['2026-12-02T10:00:00+08:00']}])]);
checkCounts(retry,{all:1,success:0,failed:0,pending:1,unknown:0});
const partial=convert([task('A',[success],{deliveryTargetsIncomplete:true}),task('EMPTY',[])]);
assert.equal(partial.incomplete,2);assert.equal(partial.tasks.find(t=>t.id==='EMPTY').result,'成功情况待核');
const partialHTML=api.render(partial);assert.match(partialHTML,/另有目标待核/);assert.match(partialHTML,/原提交目标/);
const unavailable=convert(real,{receiptReady:false});
assert(unavailable.tasks.every(t=>t.result==='成功情况待核'));
assert(unavailable.targets.every(t=>t.status==='unknown'&&!t.resultAt));
assert.match(api.render(unavailable),/data-nr-tracking-metric="success" disabled><span>成功<\/span><strong>—/);
const unknown=convert([task('A',[{...success,taskId:'OTHER'}]),
  task('D',[row('D','accepted','internalTenant:STORE')]),task('E',[{...row('E','failed','externalSystem:X'),resultAt:'2025-12-01T00:00:00Z'}]),
  task('F',[{...row('F','accepted','externalSystem:X'),requestId:''}]),task('G',[{...row('G','failed','externalSystem:X'),roundId:'G-02'}])]);
assert(unknown.targets.length===5 && unknown.targets.every(t=>t.status==='unknown'));
const direct=task('DIRECT',[row('DIRECT','received','internalTenant:Z')],{entryDay:'',direct:true});
assert.equal(convert([direct]).counts.success,1);
const conflict=convert([task('A',[success,{...success,status:'failed'}])]);assert.equal(conflict.counts.all,1);assert.equal(conflict.counts.unknown,1);
const slot={innerHTML:'',querySelector:()=>null};
const panel={querySelector:()=>slot,contains:()=>true},container={querySelector:()=>panel};
const button={dataset:{nrTrackingExpand:'0'},hasAttribute:k=>k==='data-nr-tracking-expand'};
const event={target:{closest:()=>button}};
let current=true;api.bind(container,model,{scopeMatches:()=>current});panel.onclick(event);
assert.match(slot.innerHTML,/data-nr-tracking-expanded="A"/);assert.match(slot.innerHTML,/REQ-A\/to\/X/);assert.match(slot.innerHTML,/REQ-A\/to\/Y/);
assert.match(slot.innerHTML,/&lt;目标&gt;/);assert.doesNotMatch(slot.innerHTML,/<目标>/);
panel.onclick(event);assert.doesNotMatch(slot.innerHTML,/data-nr-tracking-expanded/);
current=false;const before=slot.innerHTML;panel.onclick(event);assert.equal(slot.innerHTML,before);
console.log('PASS original-send cohort and Beijing day, partial success, exact request/target identity, pending retry, missing targets, unavailable evidence, direct dispatch, date boundaries, target drill and scope guard');

const sent={status:'已下发',roundId:'T-2',taskId:'T'};
const gate=type=>({outcome:'matched',type});
const sourceTask=(skynet={})=>({taskId:'T',skynet,followupHistory:[{result:'意向线索下发',details:{intentLevel:'H'}}]});
const type=(delivery={},skynet={},direct=false)=>api.businessType(sourceTask(skynet),{...sent,...delivery},direct);
assert.equal(type({type:'intent'}),'unknown');
assert.equal(type({typeLabel:'意向下发',mode:'oneToOne',trigger:'manual'}),'unknown');
assert.equal(type({type:'intent',typeSource:'compatibilityDefault'}),'unknown');
assert.equal(type({type:'lowQuality',trigger:'automatic'}),'lowQuality');
assert.equal(type({type:'intent',typeRuleNumber:1}),'intent');
assert.equal(type({type:'intent',typeSource:'deliveryGate'}),'intent');
assert.equal(type({type:'intent'},{completedRounds:[{roundId:'T-2',deliveryGate:gate('intent')}]}),'intent');
assert.equal(type({type:'intent'},{completedRounds:[{roundId:'T-1',deliveryGate:gate('intent')}]}),'unknown');
assert.equal(type({},{processing:{followupRoundId:'T-2',deliveryGate:gate('intent')}}),'intent');
assert.equal(type({},{processing:{followupRoundId:'T-1',deliveryGate:gate('intent')}}),'unknown');
assert.equal(type({decisionEvidence:{deliveryGate:gate('lowQuality')}}),'lowQuality');
assert.equal(type({decisionEvidence:{deliveryGate:{...gate('lowQuality'),outcome:'missing'}}}),'unknown');
assert.equal(type({type:'intent',typeSource:'deliveryGate'},{lastRound:{roundId:'T-2',deliveryGate:gate('lowQuality')}}),'unknown');
assert.equal(type({decisionEvidence:{deliveryGate:gate('intent')}},{lastRound:{roundId:'T-2',deliveryGate:gate('lowQuality')}}),'unknown');
assert.equal(type({type:'intent'}, {}, true),'direct');
assert.equal(type({event:'接入后',action:'不经培育直接下发'}),'direct');
assert.equal(type({status:'待下发',type:'lowQuality'}),'unknown');
assert.equal(type({taskId:'OTHER',type:'lowQuality'}),'unknown');
const show=api.render(convert([task('A',[success],{deliveryBusinessType:'lowQuality'})]));
assert.match(show,/原下发类型/);assert.match(show,/低质线索下发/);
vm.runInContext(readFileSync(path.join(__dirname,'../mock/nurture-report.js'),'utf8'),box);
const sample=box.DNurtureReportMock.sample('2026-12-02').snapshot;
for (const [id,expected] of [['01','intent'],['10','intent'],['12','lowQuality'],['05','lowQuality'],['04','direct'],['16','unknown']]) {
  const t=sample.records.find(r=>r.taskId==='DEMO-TASK-'+id), origin=sample.receipts.find(r=>r.id===t.skynet.intakeId);
  assert.equal(api.businessType(t,t.skynet.delivery,origin.entryRoute==='不经培育直接下发'),expected,id);
}
console.log('PASS original business type, legacy defaults, matched-gate evidence, wrong scope and conflicting types, independent mock submissions and visible tracking column');

for(const candidate of [...real,direct,task('A',[success,failed],{deliveryTargetsIncomplete:true}),
    task('A',[{...success,taskId:undefined}]),task('A',[success],{deliveryRoundId:undefined}),
    task('A',[success,{...success,status:'failed'}]),task('A',[{...success,sentAt:'wrong'}]),
    task('A',[{...success,resultAt:'2025-01-01T00:00Z'}]),task('A',[{...success,requestId:''}]),task('A',[])]) {
  assert.equal(api.hasConfirmedTarget(candidate),convert([candidate]).counts.success>0);
}
assert.equal(api.hasConfirmedTarget(task('A',[success],{deliveryTargetsIncomplete:true})),true);
assert.equal(api.hasConfirmedTarget(task('A',[{...success,taskId:undefined}])),false);
assert.equal(api.hasConfirmedTarget(task('A',[success],{deliveryRoundId:undefined})),false);
console.log('PASS per-type task success and receipt tracking share verified target eligibility, retry conflicts and partial successes');
