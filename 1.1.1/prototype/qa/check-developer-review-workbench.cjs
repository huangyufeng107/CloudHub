/* Developer-review workbench behavior: actual call save, customer journal,
 * DCC runtime, scoped pending query and pagination. No network or user data. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {setup}=require(path.join(base,'qa/check-workbench-form-version.cjs'));
const copy=value=>structuredClone(value);let passed=0;
const check=(value,message)=>{assert.ok(value,message);passed++;};
const equal=(a,b,message)=>{assert.deepEqual(copy(a),copy(b),message);passed++;};
const results=['待继续跟进','已完成'];
function load(h,file){vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),h.w,{filename:file});}
function pendingEnvironment(){
 const h=setup(),tables=[],navigations=[];
 h.w.RouteRuntime.canRoute=()=>true;
 Object.assign(h.w.PlatformUI,{table(columns,rows,options={}){tables.push({columns,rows:copy(rows),options});return '<table>'+rows.map(row=>'<tr data-pending-row="'+row.id+'">'+columns.map(column=>'<td>'+String(column.render?column.render(row[column.key],row):row[column.key]??'')+'</td>').join('')+'</tr>').join('')+'</table>'+(options.footer||'');},pagination(total,page,size,handler){return '<div data-pending-pagination="'+total+'" data-page="'+page+'" data-size="'+size+'" data-handler="'+handler+'"></div>';}});
 load(h,'js/components/report-metrics.js');load(h,'js/components/workbench-overview.js');
 h.document.body.innerHTML='<div id="page-content"></div>';
 const render=options=>{const node=h.document.getElementById('page-content');node.innerHTML=h.A.renderSeat(options);return node;};
 h.w.navigateTo=(page,options)=>{navigations.push({page,options:copy(options)});render(options);};
 function seed(rows,extra=[]){h.storage.set('customer-task-batches-v1',JSON.stringify([{id:'REVIEW-PENDING-BATCH',name:'待联系筛选验证',...h.scope,rows},...extra]));}
 function query(values){for(const [key,value]of Object.entries(values))h.A.setPendingFilter(key,value);return h.A.queryPending();}
 function row(index,extra={}){return {id:'REVIEW-PENDING-'+index,name:'李客户'+String(index).padStart(2,'0'),phone:'1380000'+String(index).padStart(4,'0'),method:'人工外呼',ownerId:h.state.accountId,followup:'待继续跟进',calls:[],history:[],...extra};}
 const pending=()=>tables.filter(table=>table.columns.some(column=>column.key==='followupCount')).at(-1);
 const state=()=>h.w.Pages['seat-workbench'].captureNavigationState().seatOptions;
 return Object.assign(h,{tables,navigations,render,seed,query,row,pending,queryState:state});
}

for(const result of results){
 const h=setup(),call=h.preview('lead');h.A.openDialog();h.connect();
 equal(h.d.nativeWorkbench.outcomes,results,'native result source exposes precisely two reviewed values');
 const options=h.document.getElementById('seat-disposition').querySelectorAll('option').map(node=>node.textContent);
 equal(options,['请选择',...results],'actual connected-call select has only the two results');
 const formVersion=JSON.stringify(call.businessFormVersion);h.A.setDisposition(result);h.A.end();h.A.saveDisposition();
 check(h.peek().phase==='idle','reviewed result '+result+' completes the actual wrap-save');
 const saved=h.d.calls.find(row=>row.callId===call.callId),item=h.w.CustomerTasks.row(call.customerTaskItemId).r;
 check(saved.agentDisposition===result&&saved.processingStatus==='已完成','completed call persists the exact reviewed result');
 check(item.followup===(result==='待继续跟进'?'待继续跟进':'已完成'),'customer pending state follows the reviewed result');
 check(item.calls[0].processingStatus==='已完成'&&item.calls[0].dispositionAt===saved.dispositionAt,'row snapshot preserves actual save completion and time');
 check(JSON.stringify(saved.businessFormVersion)===formVersion,'changing result preserves the original call form version');
}
for(const retired of ['已完成沟通','需要再次联系','客户暂无需求','号码有误','客户拒绝联系']){
 const h=setup();h.preview();h.connect();h.A.end();h.A.setDisposition(retired);h.A.saveDisposition();
 check(h.peek().phase==='wrap'&&h.peek().error.includes('请选择本次联系的处理结果'),'retired result cannot be submitted: '+retired);
 check(!h.d.nativeWorkbench.blockedNumbers.length,'retired rejection never creates a new do-not-contact decision');
}
{
 const h=setup();h.preview();h.A.end();h.A.setDisposition('已完成');h.A.saveDisposition();
 check(h.peek().phase==='wrap'&&h.peek().error==='请选择本次通话状态','unanswered-outbound call status remains independently required');
}
{
 const h=pendingEnvironment(),rows=Array.from({length:23},(_,i)=>h.row(i));h.seed(rows);h.render();
 check(h.pending().rows.length===10,'unfiltered pending list paginates at ten');
 check(h.pending().options.footer.includes('data-pending-pagination="23"'),'pagination total uses all scoped pending customers');
 h.A.setPendingPage(3);check(h.pending().rows.length===3,'third page contains the remaining records');
 check(h.query({customerName:'客户22'}),'customer name query succeeds');
 equal(h.pending().rows.map(row=>row.id),[rows[22].id],'name filter finds a row outside the previous page');
 check(h.queryState().pendingPage===1&&h.pending().options.rowOffset===0,'query filters before pagination and resets page');
 check(h.document.getElementById('seat-pending-customerName').value==='客户22','applied query keeps the operator input visible');
 h.A.resetPending();check(h.pending().rows.length===10&&h.queryState().pendingPage===1,'reset clears filter and returns to first page');
 check(h.document.getElementById('seat-pending-customerName').value==='','reset clears the displayed customer name');
}
{
 const h=pendingEnvironment(),first=h.row(1),second=h.row(2),zero=h.row(3),at='2026-10-20 10:10:45';
 first.calls=[{callId:'saved-once',disposition:'待继续跟进',processingStatus:'已完成',dispositionAt:at,at:'2026-10-20 09:00:00'},
  {callId:'saved-once',disposition:'待继续跟进',processingStatus:'已完成',dispositionAt:at},
  {callId:'attempt-only',result:'未接通',at:'2026-10-22 10:00:00'},
  {callId:'not-completed',disposition:'已完成',processingStatus:'待填写',dispositionAt:'2026-10-22 11:00:00'}];
 second.calls=[{callId:'historical-saved',disposition:'需要再次联系',at:'2026-10-20 10:10:00'},
  {callId:'historical-second',disposition:'已完成沟通',at:'2026-10-21 10:10:00'}];
 zero.updatedAt='2026-10-23 15:00:00';zero.history=[{action:'分配人工跟进',at:'2026-10-23 15:00:00'}];
 h.seed([first,second,zero]);h.d.calls.push({...h.scope,callId:'saved-once',customerTaskItemId:first.id,processingStatus:'已完成',agentDisposition:'待继续跟进',dispositionAt:at},
  {...h.scope,callId:'other-row',customerTaskItemId:'someone-else',processingStatus:'已完成',agentDisposition:'已完成',dispositionAt:'2026-10-23 16:00:00'},
  {...h.scope,tenantId:'OTHER-TENANT',callId:'cross-tenant',customerTaskItemId:first.id,processingStatus:'已完成',agentDisposition:'已完成',dispositionAt:'2026-10-23 16:00:00'});
 h.render();const summary=new Map(h.pending().rows.map(row=>[row.id,row]));
 check(summary.get(first.id).followupCount===1,'same saved call is counted once across snapshot, duplicates and full journal');
 check(summary.get(first.id).lastFollowupAt===Date.parse(at),'last follow-up uses saved result time, not end or dial time');
 check(summary.get(second.id).followupCount===2,'existing saved snapshots retain historical result semantics without changing options');
 check(summary.get(zero.id).followupCount===0&&summary.get(zero.id).lastFollowupAt===null,'import and assignment updates never fabricate a follow-up');
 check(h.query({customerName:'李',lastFollowupFrom:'2026-10-20T10:10',lastFollowupTo:'2026-10-20T10:10',followupMin:'1',followupMax:'1'}),'combined name/time/count query succeeds');
 equal(h.pending().rows.map(row=>row.id),[first.id],'inclusive minute endpoints and exact count bounds combine as intersection');
 h.A.resetPending();h.query({followupMin:'0',followupMax:'0'});
 equal(h.pending().rows.map(row=>row.id),[zero.id],'zero to zero returns only customers with no saved follow-up');
 h.A.resetPending();h.query({followupMin:'2'});equal(h.pending().rows.map(row=>row.id),[second.id],'empty maximum leaves upper bound unrestricted');
 h.A.resetPending();h.query({followupMax:'1'});equal(h.pending().rows.map(row=>row.id),[first.id,zero.id],'empty minimum leaves lower bound unrestricted');
 h.A.resetPending();h.query({lastFollowupFrom:'2026-10-21T00:00'});equal(h.pending().rows.map(row=>row.id),[second.id],'time-only lower bound excludes uncontacted customers');
}
for(const values of [{followupMin:'3',followupMax:'2'},{followupMin:'-1'},{followupMax:'1.5'},{followupMin:'9007199254740992'},{lastFollowupFrom:'2026-02-30T10:00'},{lastFollowupFrom:'2026-10-21T10:00',lastFollowupTo:'2026-10-20T10:00'}]){
 const h=pendingEnvironment();h.seed([h.row(1),h.row(2)]);h.render();h.query({customerName:'客户01'});const before=copy(h.pending().rows);
 check(h.query(values)===false,'invalid filter range is rejected: '+JSON.stringify(values));
 equal(h.pending().rows,before,'invalid query preserves the previous results');
 for(const [key,value]of Object.entries(values))check(h.queryState().pendingDraft[key]===value,'invalid query retains typed boundary '+key);
 check(!!h.document.getElementById('seat-pending-filter-error').textContent,'invalid range shows actionable feedback in the filter bar');
 check(h.document.activeElement?.getAttribute('aria-invalid')==='true','invalid range focuses the affected filter');
 h.A.resetPending();check(!h.queryState().pendingFilterError&&h.pending().rows.length===2,'reset clears invalid range and query error');
}
{
 const h=pendingEnvironment(),mine=h.row(1),other=h.row(2,{ownerId:'OTHER-AGENT'});h.seed([mine,other],[{id:'FOREIGN-BATCH',name:'不可见租户',tenantId:'OTHER-TENANT',enterpriseId:h.scope.enterpriseId,rows:[h.row(3)]}]);h.render();
 equal(h.pending().rows.map(row=>row.id),[mine.id],'pending query preserves current owner and tenant permissions');
 h.render({pendingScope:'different-owner-scope',pendingFilters:{customerName:'never-match'},pendingDraft:{customerName:'old-private-query'},pendingPage:8});
 equal(h.pending().rows.map(row=>row.id),[mine.id],'scope mismatch drops stale filters and pagination');
 check(h.document.getElementById('seat-pending-customerName').value==='','scope mismatch never displays previous-scope input');
 h.setValid(false);check(h.A.setPendingFilter('customerName','x')===false&&h.A.queryPending()===false&&h.A.resetPending()===false,'revoked access rejects all filter actions');
}
{
 const h=pendingEnvironment();h.seed([h.row(1)]);h.render();const call=h.preview();h.connect();h.A.setRemark('筛选不应丢失本通备注');const version=JSON.stringify(call.businessFormVersion),draft=JSON.stringify(h.peek().followup);
 h.query({customerName:'不会匹配'});h.A.resetPending();
 check(h.peek().call.callId===call.callId&&h.peek().phase==='connected','query/reset do not end or replace an ongoing call');
 check(h.peek().remark==='筛选不应丢失本通备注'&&JSON.stringify(h.peek().followup)===draft&&JSON.stringify(h.peek().call.businessFormVersion)===version,'query/reset preserve in-call remark, form values and version');
}
for(const disposition of results){
 const h=setup(),task={taskId:'REVIEW-DCC-TASK',...h.scope,dccManaged:true,dccSourceLocked:true,dccImportSource:'manual',dccSupplierTaskId:'SUPPLIER-REVIEW-TASK',providerStatusCode:'2',status:'已暂停',callType:'预外呼'},call={callId:'REVIEW-DCC-CALL',...h.scope,callSource:'NATIVE_WORKBENCH',simulation:true,accountId:h.account.accountId,contactCenterIdentityId:h.agent.contactCenterIdentityId,customerTaskItemId:'REVIEW-DCC-RECORD',callee:'13800009988',processingStatus:'已完成',agentDisposition:disposition,dispositionAt:'2026-10-23 10:00:00',endedAt:'2026-10-23 09:59:00'};
 const entry={task:{...task,source:'manual',supplierTaskId:task.dccSupplierTaskId},records:[{recordId:call.customerTaskItemId,phone:call.callee,batchId:'DCC-REVIEW-BATCH',source:'manual',workbenchAssignment:{accountId:h.account.accountId,seatIdentityId:h.agent.contactCenterIdentityId,callIds:[call.callId],activeCallId:call.callId,followup:'待联系'}}],localFailures:[],submissions:[],actualResults:[{nativeWorkbenchCallId:call.callId}]};
 h.d.tasks.push(task);h.d.calls.push(call);h.storage.set('dcc-task-ledger-v1.1.0',JSON.stringify({schemaVersion:'1.1.0',sequence:0,tasks:{[task.taskId]:entry}}));load(h,'js/components/dcc-runtime.js');
 check(h.w.DccRuntime.syncWorkbenchCall(call)===true,'actual DCC ledger saves reviewed disposition '+disposition);
 const saved=JSON.parse(h.storage.get('dcc-task-ledger-v1.1.0')).tasks[task.taskId].records[0].workbenchAssignment;
 check(saved.followup===disposition&&saved.activeCallId==='','DCC assignment follows reviewed disposition and clears active call');
 check(disposition==='已完成'||saved.followupAssignment.ownerId===h.account.accountId,'continuing DCC result retains a personal follow-up assignment');
}
{
 const h=setup(),seed=h.seed(),call={...h.scope,callId:'REVIEW-COMPLETION-CALL',customerTaskItemId:seed.item.id,callType:'人工外呼',callee:seed.item.phone,endedAt:'2026-10-23 10:00:00',processingStatus:'已完成'},origin={...h.scope,callMode:'manual',sourceApplicationId:'DEMO-DCC-APP-REVIEW',recordId:'REVIEW-RECORD',phone:seed.item.phone,callbackUrlSnapshot:'https://example.invalid/review'};
 const batches=JSON.parse(h.storage.get('customer-task-batches-v1'));batches[0].rows[0].apiOrigin=origin;h.storage.set('customer-task-batches-v1',JSON.stringify(batches));call.apiOrigin=origin;
 const business={fields:[],values:{},savedBusinessVersion:'review-version'};call.communicationCompletion={eventId:'review-completion-event',frozenCallSnapshot:copy(call),frozenBusinessSnapshot:business};h.d.calls.push(call);load(h,'js/components/dcc-runtime.js');
 for(const disposition of ['待继续跟进','已完成沟通','需要再次联系']){call.agentDisposition=disposition;const result=h.w.DccRuntime.recordCommunicationCompletion({call,savedBusinessSnapshot:business,eventId:'review-completion-event'});check(!result.ok&&result.code==='COMMUNICATION_NOT_COMPLETED','actual DCC completion rejects noncompleted current result '+disposition);}
 call.agentDisposition='已完成';const completed=h.w.DccRuntime.recordCommunicationCompletion({call,savedBusinessSnapshot:business,eventId:'review-completion-event'});
 check(completed.ok&&completed.data.stage==='communication_completed','actual DCC completion accepts saved reviewed completed result');
}
console.log(JSON.stringify({ok:true,passed,scope:'reviewed two outcomes, actual native/customer/DCC save semantics, scoped pending filters with saved followup aggregation, inclusive boundaries, validation, pagination, permissions and ongoing call preservation'}));
