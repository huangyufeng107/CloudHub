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
vm.runInContext(source.replace(marker, '  window.testWorkbench = {workbenchView,focusWorkbenchTask,dccQueue};\n'+marker),box);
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
