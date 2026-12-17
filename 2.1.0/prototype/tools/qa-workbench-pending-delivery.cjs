/* Exercise the actual workbench queue and action render with isolated fixtures. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname,'../js/workbench.js'),'utf8');
const marker = '  window.DReview21Workbench = {';
assert.equal(source.split(marker).length,2);
const context = {scope:{tenant:{organization:'门店'}}};
const box = {
  DSession:{context:()=>context},
  DReview21DccFollowupFields:{taskForm:()=>({fields:[]}),leadImports:()=>[]},
  DSkynetIntake:{
    inScope:(_context,task)=>task.brandId === 'B',
    hasWorkbenchSamples:()=>true,
    nurtureMethod:value=>value,
    deliveryState:task=>task.skynet?.delivery,
    canDispatchDelivery:(_state,_context,task)=>task.skynet.delivery.status === '待下发' && !task.blocked,
    deliveryReviewRequired:(_state,_context,task)=>Boolean(task.skynet.delivery.review)
  }
};
box.window = box;
vm.createContext(box);
vm.runInContext(source.replace(marker, '  window.testWorkbench = {workbenchView,focusWorkbenchTask,dccQueue,openDeliveryDialog};\n'+marker),box);
const {workbenchView,focusWorkbenchTask,dccQueue} = box.testWorkbench;
const task = (id,status,options={})=>({
  id,taskId:id,name:id,tenant:'T',brandId:'B',ownerId:'SELF',taskStatus:status || '已完成',
  requiredMode:'人工外呼',skynet:{delivery:status ? {status} : undefined},...options
});
const direct = task('DIRECT','待下发',{requiredMode:undefined,skynet:{delivery:{status:'待下发',event:'接入后'}}});
const ordinary = task('ORDINARY','');
const pending = task('PENDING','待下发');
const review = task('REVIEW','待下发审核',{skynet:{delivery:{status:'待下发审核',review:{status:'pending',targets:[]}}}});
const sent = task('SENT','已下发');
const ai = task('AI','待下发',{requiredMode:'AI 外呼'});
const predictive = task('PREDICTIVE','待下发',{requiredMode:'预外呼'});
const blocked = task('BLOCKED','待下发',{blocked:true});
const state = {tenant:'T',seatId:'SELF',today:'2026-11-26',seats:[{id:'SELF',tenant:'T'}],
  records:[ordinary,pending,review,sent,direct,ai,predictive,blocked,
    task('FOREIGN-SEAT','待下发',{ownerId:'OTHER'}),task('FOREIGN-BRAND','待下发',{brandId:'OTHER'}),
    task('FOREIGN-TENANT','待下发',{tenant:'OTHER'})]};
let workingMode = '4';
const ui = {esc:String,root:{hasAttribute:()=>false,ownerDocument:{defaultView:{
  matchMedia:()=>({matches:true}), AgentWorkbench:{telephoneStatus:()=>({online:true})},
  AliCtiSeatOperations:{current:()=>({workingMode})}
}}}};
const render = ()=>box.reviewSections.workbench.render(state,ui);
const rowIds = html=>[...html.matchAll(/data-wb-select="([^"]+)"/g)].map(match=>match[1]);
const press = key=>{workbenchView(state).queue=key;return render();};
const focus = record=>{focusWorkbenchTask(workbenchView(state),record,state.today);return render();};

render();
let html = focus(pending);
assert.match(html,/aria-pressed="true" data-wb-queue="pendingDelivery"><span>待下发<\/span><b>4<\/b>/);
assert.deepEqual(rowIds(html),['PENDING','DIRECT','AI','BLOCKED']);
assert.match(html,/data-wb-action="open-delivery" data-record="PENDING">下发<\/button>/);
assert.match(html,/data-wb-scroll="queue:pendingDelivery"/);
assert.deepEqual(rowIds(press('followed')),['REVIEW','ORDINARY']);
assert.doesNotMatch(focus(review),/data-wb-action="open-delivery"/);
assert.match(focus(review),/data-wb-awaiting-delivery-review/);
assert.deepEqual(rowIds(press('sent')),['SENT']);
assert.doesNotMatch(focus(blocked),/data-wb-action="open-delivery"/);
assert.equal(dccQueue({...pending,callState:'aftercall'}),'followed');
assert.equal(dccQueue({...pending,callState:'active'}),'following');

workingMode = '5';
render();
html = focus(predictive);
assert.match(html,/aria-pressed="true" data-wb-queue="pendingDelivery"><span>待下发<\/span><b>3<\/b>/);
assert.deepEqual(rowIds(html),['DIRECT','AI','PREDICTIVE']);
assert.match(html,/data-wb-action="open-delivery" data-record="PREDICTIVE"/);
assert.doesNotMatch(html,/data-wb-queue="pendingFollowup"/);

ai.taskStatus='待下发审核';
Object.assign(ai.skynet.delivery,{status:'待下发审核',review:{status:'pending',targets:[]}});
assert.deepEqual(rowIds(focus(ai)),['AI']);
assert.match(focus(ai),/data-wb-awaiting-delivery-review/);
ai.taskStatus='待下发';
Object.assign(ai.skynet.delivery,{status:'待下发',review:{status:'rejected',reason:'请补录'}});
assert.match(focus(ai),/data-wb-action="open-delivery" data-record="AI">重新提交审核/);
ai.taskStatus='已下发';
Object.assign(ai.skynet.delivery,{status:'已下发',review:{status:'approved'}});
assert.deepEqual(rowIds(focus(ai)),['AI']);
assert.match(focus(ai),/aria-pressed="true" data-wb-queue="sent"/);
state.records = [];
assert.match(press('pendingDelivery'),/暂无待下发线索/);
console.log('PASS separate delivery queue, counts, seat scope, both modes, dispatch and review lifecycle');

// The filter has always meant no appointment, not a newly assigned task.
workingMode = '4';
state.records.push(
  task('UNSCHEDULED','待办理',{nextAt:'',assignedAt:'2026-11-10T10:00',followupHistory:[{date:'2026-11-20'}]}),
  task('TODAY','待办理',{nextAt:'2026-11-26T09:00'}),
  task('FUTURE','待办理',{nextAt:'2026-11-27T09:00'}),
  task('OVERDUE','待办理',{nextAt:'2026-11-25T09:00'})
);
render();
const follow = workbenchView(state);
follow.queue = 'pendingFollowup';
follow.followupFilter = 'new';
html = render();
assert.match(html,/<option value="new" selected>未安排跟进<\/option>/);
assert.doesNotMatch(html,/<option value="new"[^>]*>新任务<\/option>/);
assert.deepEqual(rowIds(html),['UNSCHEDULED']);
assert.match(html,/data-wb-queue="pendingFollowup"><span>待跟进<\/span><b>4<\/b>/);
follow.followupFilter = 'today';
assert.deepEqual(rowIds(render()),['TODAY']);
follow.followupFilter = 'future';
assert.deepEqual(rowIds(render()),['FUTURE']);
follow.followupFilter = 'overdue';
assert.deepEqual(rowIds(render()),['OVERDUE']);
console.log('PASS follow-up filter label, existing date classification and totals');

// Report links must select the exact owned round in the real queue renderer.
context.account={id:'A'};
Object.assign(context.scope,{id:'T',tenant:{brandId:'B',organization:'门店'}});
Object.assign(state.seats[0],{enabled:true,bindingState:'已关联',accountId:'A'});
state.seatModes={SELF:'人工外呼'};
const addressed=state.records.find(row=>row.taskId==='TODAY');
addressed.roundId='TODAY-02';
box.DSession.allowed=()=>true;
box.DReview21={state:()=>state,canUseWorkbench:()=>true};
let accepted=true,opens=[];
box.DApp={openPage:(page,options)=>{opens.push([page,options?.nativeOptions?.workspaceTab]);return accepted;}};
const jump=()=>box.DReview21Workbench.openReportTask(addressed.taskId,addressed.roundId);
follow.queue='sent';follow.followupFilter='future';follow.keyword='不可匹配';
assert.equal(jump(),true);
assert.deepEqual(opens.at(-1),['PAGE-2202','outbound']);
assert.equal(box.DReview21Workbench.hasReportTaskFocus(context),true);
html=render();
assert.match(html,/data-wb-select="TODAY" aria-current="true"/);
assert.match(html,/aria-pressed="true" data-wb-queue="pendingFollowup"/);
assert.match(html,/data-wb-scroll="queue:pendingFollowup"/);
assert.equal(box.DReview21Workbench.hasReportTaskFocus(context),false);
accepted=false;assert.equal(jump(),false);assert.equal(box.DReview21Workbench.hasReportTaskFocus(context),false);
accepted=true;
workingMode='5';state.seatModes.SELF='预外呼';render();const before=opens.length;
assert.equal(jump(),false);assert.equal(opens.length,before);
workingMode='4';state.seatModes.SELF='人工外呼';assert.equal(jump(),true);
assert.match(render(),/data-wb-select="TODAY" aria-current="true"/);
assert.equal(box.DReview21Workbench.openReportTask(addressed.taskId,'OLD'),false);
addressed.ownerId='OTHER';assert.equal(jump(),false);addressed.ownerId='SELF';
state.records[0].callState='active';assert.equal(jump(),false);delete state.records[0].callState;
box.DSession.allowed=()=>false;assert.equal(jump(),false);
console.log('PASS report navigation, active target and queue, mode changes, rejected routing, ownership, active call, round and page checks');

// Stateful modal check against the actual workbench handlers. The source catalog
// uses option IDs distinct from external store codes (including a leading zero).
{
  const record=task('R18','下发待确认',{roundId:'R18-01'});
  const delivery=record.skynet.delivery;
  Object.assign(delivery,{roundId:record.roundId,dispatchScope:'roundIntentStores'});
  assert.equal(dccQueue(record),'pendingDelivery');
  delivery.status='下发待核对';assert.equal(dccQueue(record),'pendingDelivery');
  delivery.status='下发待确认';
  const flow=box.DSkynetIntake;
  let plan={stage:'empty',reason:'本轮未选意向门店',stores:[],targets:[],auditEnabled:true,confirmationAllowed:true,
    candidates:[{value:'opt1',store:{code:'001',name:'一店'}},{value:'opt2',store:{code:'002',name:'二店'}}],
    multiple:true,signature:'v1'};
  let selected=[],input=null,resumed=0,fail=false;
  const submit={},cancel={},alert={},form={
    querySelector:s=>s==='[data-wb-confirm-delivery]'?submit:s==='[role="alert"]'?alert:cancel,
    querySelectorAll:()=>selected.map(value=>({value}))
  };
  const dialog={open:false,querySelector:()=>form,showModal(){this.open=true;},close(){this.open=false;}};
  Object.defineProperty(dialog,'innerHTML',{set(v){this.html=v;submit.disabled=/<button[^>]*data-wb-confirm-delivery disabled/.test(v);}});
  const root={querySelector:()=>dialog},toasts=[],localUI={esc:String,toast:message=>toasts.push(message)};
  flow.canDispatchDelivery=()=>true;flow.r18Preview=()=>plan;
  flow.r18Resume=(_s,_c,_r,args)=>{input=JSON.parse(JSON.stringify(args));return fail?{error:'来源已变化'}:{ok:true,delivery:{status:'待下发'}};};
  const show=()=>box.testWorkbench.openDeliveryDialog(state,record,root,localUI,()=>resumed++);
  const confirm=()=>form.onsubmit({preventDefault(){}});
  show();
  assert.match(dialog.html,/确认意向门店/);assert.match(dialog.html,/type="checkbox" name="roundStore"/);
  assert.match(dialog.html,/一店（001）/);assert.doesNotMatch(dialog.html,/下发方式|赛马优先/);
  confirm();assert.equal(input,null);
  selected=['opt2'];form.onchange();confirm();
  assert.deepEqual(input,{expectedSignature:'v1',values:['opt2']});assert.equal(resumed,1);assert.equal(dialog.open,false);
  selected=['opt1','opt2'];show();form.onchange();fail=true;confirm();
  assert.deepEqual(input.values,['opt1','opt2']);assert.equal(dialog.open,true);
  assert.equal(alert.textContent,'来源已变化');assert.equal(resumed,1);cancel.onclick();
  delivery.status='下发待核对';
  plan={...plan,stage:'blocked',confirmationAllowed:false,correctionAllowed:true,lockedStores:[{id:'009',name:'保留店'}],
    problemValues:['失效门店'],neededReplacements:1,signature:'fix-v2'};
  selected=[];show();assert.match(dialog.html,/保留店（009）/);assert.match(dialog.html,/失效门店/);
  assert.doesNotMatch(dialog.html,/value="009"/);selected=['opt1','opt2'];form.onchange();assert.equal(submit.disabled,true);
  selected=['opt2'];form.onchange();fail=false;confirm();assert.deepEqual(input,{expectedSignature:'fix-v2',values:['opt2']});
  assert.equal(resumed,2);
  delivery.status='待下发';plan={stage:'ready',stores:[{id:'001',name:'一店'},{id:'002',name:'二店'}],
    targets:[{id:'HQ',label:'总部',type:'internalTenant'}],auditEnabled:true,signature:'v2'};
  show();assert.match(dialog.html,/提交下发审核/);assert.match(dialog.html,/一店（001）、二店（002）/);
  assert.match(dialog.html,/内部租户 · 总部/);assert.doesNotMatch(dialog.html,/name="roundStore"|name="receiverTenantId|name="storeIds"|赛马门店排序/);
  fail=false;confirm();assert.deepEqual(input,{expectedSignature:'v2'});assert.equal(resumed,3);
  flow.canDispatchDelivery=()=>false;show();assert.equal(dialog.open,false);
  console.log('PASS round-scoped waiting, no submission before choosing, one/multiple confirmation, stale source feedback, locked review and exact eligibility');
}
