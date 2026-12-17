/** Tenant-owned import batches. Local prototype only; no provider dispatch. */
(function(){
  'use strict';
  const ui=PlatformUI,esc=ui.escape,key='customer-task-batches-v1';
  let batchBytes=null,batchReadError='';
  let batches=[],preview=null,selectedBatch='',keyword='',status='',assignmentView='pending',businessFilter='',importRevision=0;
  const methods=['人工外呼','预外呼','IVR 外呼'];
  const sorted=(list,fallback)=>ui.sortByUpdated?.(list,fallback)||list;
  function latestTime(values){return values.reduce((latest,value)=>{const time=ui.timestamp?ui.timestamp(value):typeof value==='number'?(Math.abs(value)<1e11?value*1000:value):Date.parse(value||'');return Number.isFinite(time)&&time>latest?time:latest;},0)||null;}
  function rowUpdatedTime(row){return latestTime([ui.updatedTimestamp?.(row),row.updatedAt,row.updateTime,row.modifiedAt,...(row.history||[]).map(event=>event.at),...(row.calls||[]).flatMap(call=>[ui.updatedTimestamp?.(call),call.updatedAt,call.at,call.endedAt]),row.createdAt])||latestTime([row.batchUpdatedAt,row.batchCreatedAt]);}
  function sortRowsForDisplay(list){return sorted(list.map(row=>({...row,localUpdatedAt:rowUpdatedTime(row)})));}
  function batchUpdatedTime(batch){return latestTime([batch.updatedAt,batch.createdAt,...(batch.rows||[]).map(rowUpdatedTime)]);}
  let assignment=null,importTaskContext=null;
  function taskOptions(method,b){return CloudCallData.tasks.filter(t=>t.tenantId===b.tenantId&&t.enterpriseId===b.enterpriseId&&t.callType===method&&['待分配客户','待启动'].includes(t.status)&&!Number(t.completed)&&guardLegacyTask(t,b,false));}
  const now=()=>new Date().toLocaleString('sv-SE'),id=()=>crypto.randomUUID();
  const ctx=()=>AppState.get(),manager=()=>AppState.effectiveAccess().valid&&['ADMIN','SUPER_ADMIN'].includes(AppState.effectiveAccess().roleCode);
  const valid=()=>AppState.isReady()&&AppState.effectiveAccess().valid&&ctx().activeDomain==='CLOUD_CONTACT_CENTER';
  function canImportCustomers(){return valid()&&AppState.canAction('customer.import');}
  // Resolve row/transaction targets against the task catalog; a forged copy cannot remove the managed marker.
  function guardLegacyTask(taskOrId,where={},notify=true){
    const identity=typeof taskOrId==='string'?{...where,taskId:taskOrId}:taskOrId;
    if(identity?.dccManaged===true){if(notify)showToast('本版任务已锁定导入来源，请使用任务的线索导入入口；旧名单与再次联系不能写入。','warning');return false;}
    if(!identity?.taskId)return true;
    let stored=[];try{stored=window.CloudTaskWorkspace?.storedTasks?.()||[];}catch(_){}
    const candidates=[identity,...[CloudCallData.tasks,CloudCallData.predictiveTasks,CloudCallData.ivrTasks,stored].flatMap(list=>list||[]).filter(task=>task.taskId===identity.taskId)];
    for(const task of candidates){
      const result=window.DccRuntime?.guardLegacyWrite?.(task);
      if(task.dccManaged===true||result?.ok===false){if(notify)showToast(result?.reason||'本版任务已锁定导入来源，请使用任务的线索导入入口；旧名单与再次联系不能写入。','warning');return false;}
    }
    return true;
  }
  function guardLegacyBatch(batch,notify=true){return guardLegacyTask(batch,batch,notify)&&(!batch?.rows||Array.isArray(batch.rows))&&(batch?.rows||[]).every(row=>guardLegacyTask({...row,tenantId:batch.tenantId,enterpriseId:batch.enterpriseId},batch,notify));}
  function load(){try{const raw=localStorage.getItem(key),v=JSON.parse(raw||'[]');if(!Array.isArray(v)||v.some(b=>!b||typeof b.id!=='string'||!Array.isArray(b.rows)||b.rows.some(r=>!r||typeof r.id!=='string'||!Array.isArray(r.calls))))throw Error('Invalid customer journal');batches=v;batchBytes=raw;batchReadError='';return true;}catch(_){batchReadError='客户名单暂时无法读取，原始资料已保留，请核对浏览器存储后重试';return false;}}
  function commit(){try{if(batchReadError||localStorage.getItem(key)!==batchBytes)throw Error('Customer journal changed');const raw=JSON.stringify(batches);localStorage.setItem(key,raw);batchBytes=raw;return true;}catch(_){load();showToast('客户名单未保存：存储不可用或记录已更新，请保留当前内容后重试','error');return false;}}
  const owned = r => r.ownerId === ctx().accountId || r.followupAssignment?.ownerId === ctx().accountId;
  function visible(){if(!load()||!valid())return [];const scoped=AppState.scoped(batches);return manager()?scoped:scoped.filter(b=>b.rows.some(owned));}
  function rows(b){return manager()?b.rows:b.rows.filter(owned);}
  function importTenant(){
    const source=importTaskContext||ctx();
    if(importTaskContext&&(source.accountId!==ctx().accountId||source.scopeTenantId!==ctx().tenantId||source.enterpriseId!==ctx().enterpriseId))return null;
    return AppState.scoped(CloudCallData.tenants).find(t=>t.tenantId===source.tenantId&&t.enterpriseId===source.enterpriseId&&!t.builtIn&&t.tenantId!=='ALL_IN_INSTANCE')||null;
  }
  function importBusiness(type){const tenant=importTenant(),meta=tenant&&CustomerBusiness.get(type,tenant);return meta&&meta.enabled!==false?meta:null;}
  function businessChoices(){
    const choices=new Map();
    const add=meta=>{if(!meta)return;if(!choices.has(meta.id))choices.set(meta.id,{id:meta.id,labels:[]});const row=choices.get(meta.id);if(!row.labels.includes(meta.label))row.labels.push(meta.label);};
    AppState.scoped(CloudCallData.tenants).filter(t=>t.enterpriseId===ctx().enterpriseId&&!t.builtIn).forEach(tenant=>(CustomerBusiness.list?.(tenant,true)||[]).forEach(meta=>{
      add(meta);
    }));
    visible().forEach(batch=>{add(CustomerBusiness.get(batch.businessType,batch));rows(batch).forEach(row=>{const source={...row,enterpriseId:batch.enterpriseId,tenantId:batch.tenantId,batchId:batch.id,businessType:row.businessType||batch.businessType};add(CustomerBusiness.get(source.businessType,source));});});
    return [...choices.values()].map(row=>[row.id,row.labels.join(' / ')]);
  }
  function find(batchId){return visible().find(b=>b.id===batchId);}
  function row(itemId){for(const b of visible()){const r=rows(b).find(r=>r.id===itemId);if(r)return {b,r};}return window.DccRuntime?.workbenchRow?.(itemId)||null;}
  function reportSnapshot(){
    if(!load()||!valid())return [];
    const personalCalls=manager()?[]:(window.CustomerDirectory?.list()||[]).flatMap(customer=>customer.calls||[]);
    return AppState.scoped(batches).map(b=>({...b,rows:manager()?b.rows:b.rows.filter(r=>r.ownerId===ctx().accountId||r.repeatContact&&b.createdBy===ctx().accountId||personalCalls.some(call=>call.tenantId===b.tenantId&&String(call.enterpriseId)===String(b.enterpriseId)&&call.customerTaskItemId===r.id&&call.taskId===r.taskId))})).filter(b=>b.rows.length).map(b=>structuredClone(b));
  }
  function candidates(tenantId){
    if(!valid()||!manager()||!AppState.scoped(CloudCallData.tenants).some(t=>t.tenantId===tenantId))return [];
    return CloudCallData.agents.filter(s=>s.tenantId===tenantId&&s.enterpriseId===ctx().enterpriseId&&s.lifecycleStatus!=='已删除').map(s=>{
      const a=CloudCallData.accounts.find(a=>a.accountId===s.accountId),m=CloudCallData.memberships.find(m=>m.accountId===s.accountId&&m.tenantId===tenantId);
      const reason=!a?'尚未关联中台账号':a.status!=='启用'?'关联账号已停用':!m||m.status!=='启用'?'账号未在本租户启用':!['ADMIN','OPERATOR'].includes(m.roleCode)?'关联账号不是租户管理员或租户运营':s.lifecycleStatus!=='已启用'?'坐席未启用':s.syncStatus!=='同步成功'?'坐席尚未同步成功':!s.acceptNewTasks?'坐席已停止接收新任务':'';
      const skills=CloudCallData.agentSkills.filter(r=>r.identityId===s.contactCenterIdentityId&&r.status==='已生效'&&r.syncStatus==='同步成功').map(r=>CloudCallData.physicalSkillGroups.find(g=>g.physicalGroupId===r.physicalGroupId&&g.tenantId===tenantId&&g.enterpriseId===s.enterpriseId&&g.status==='已启用')?.name).filter(Boolean);
      return {seat:s,account:a,roleCode:m?.roleCode,reason,skills};
    });
  }
  function owners(tenantId){return [...new Map(candidates(tenantId).filter(c=>!c.reason).map(c=>[c.account.accountId,c.account])).values()];}
  function assigned(r){return !!(r.ownerId||r.taskId||r.wizardImportReservation);}
  function pendingForTask(tenantId,enterpriseId){return !valid()||!manager()?[]:visible().filter(b=>b.tenantId===tenantId&&b.enterpriseId===enterpriseId).flatMap(b=>b.rows.filter(r=>!assigned(r)&&!r.activeCallId&&r.followup!=='已完成').map(r=>({...r,wizardSourceSnapshot:structuredClone(r),batchId:b.id,batchName:b.name,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt,tenantId:b.tenantId,enterpriseId:b.enterpriseId})));}
  // A restored wizard selection creates new manual ledger rows. The old row keeps
  // its fields/history and receives only an explicit origin reservation.
  function wizardReservationAccess(task) {
    return valid()&&manager()&&AppState.canAction('task.create')&&task?.callType==='预外呼'&&task.dccManaged===true&&task.dccSourceLocked===true&&task.dccImportSource==='manual'&&task.simulation===true&&task.localPrototypeTask===true&&!!task.taskId&&task.enterpriseId===ctx().enterpriseId&&AppState.authorizeObject('task.create',task);
  }
  function readWizardBatches() {const raw=localStorage.getItem(key),current=JSON.parse(raw||'[]');if(!Array.isArray(current)||current.some(b=>!b||!Array.isArray(b.rows)))throw Error('原客户名单暂时无法读取');return {raw,current};}
  function prepareWizardImportReservation(task,picks,transactionId) {
    if(!wizardReservationAccess(task)||!Array.isArray(picks)||!picks.length||(typeof transactionId!=='string'||!transactionId.trim()))return {ok:false,message:'当前身份不能选择该任务的原客户名单'};
    const changes=[],seen=new Set();
    try{const {current}=readWizardBatches();for(const pick of picks){
      const batch=current.find(b=>b.id===pick.batchId&&b.tenantId===task.tenantId&&b.enterpriseId===task.enterpriseId),matches=batch?.rows.filter(r=>r.id===pick.id)||[],source=matches[0],identity=pick.batchId+'|'+pick.id;
      if(matches.length!==1||seen.has(identity)||!AppState.authorizeObject('task.create',batch)||!source||assigned(source)||source.activeCallId||source.followup==='已完成'||JSON.stringify(source)!==JSON.stringify(pick.sourceSnapshot))return {ok:false,message:'所选名单已更新或被分配，请重新选择'};
      seen.add(identity);const after={...structuredClone(source),wizardImportReservation:{transactionId,taskId:task.taskId,tenantId:task.tenantId,enterpriseId:task.enterpriseId,taskName:task.name||'',state:'imported'}};
      changes.push({batchId:batch.id,rowId:source.id,before:structuredClone(source),after});
    }return {ok:true,kind:'wizard-manual-import',transactionId,taskId:task.taskId,tenantId:task.tenantId,enterpriseId:task.enterpriseId,accountId:ctx().accountId,scopeTenantId:ctx().tenantId,task:structuredClone(task),changes};}catch(_){return {ok:false,message:'原名单存储不可用，请保留所选内容后重试'};}
  }
  function applyWizardImportReservation(prepared,undo=false) {
    if(!prepared?.ok||prepared.kind!=='wizard-manual-import'||!Array.isArray(prepared.changes)||typeof prepared.transactionId!=='string'||!prepared.transactionId||!wizardReservationAccess(prepared.task)||prepared.taskId!==prepared.task.taskId||prepared.tenantId!==prepared.task.tenantId||prepared.enterpriseId!==prepared.task.enterpriseId||prepared.accountId!==ctx().accountId||prepared.scopeTenantId!==ctx().tenantId)return false;
    for(const change of prepared.changes){const expected={...change.before,wizardImportReservation:{transactionId:prepared.transactionId,taskId:prepared.taskId,tenantId:prepared.tenantId,enterpriseId:prepared.enterpriseId,taskName:prepared.task.name||'',state:'imported'}};if(change.before?.id!==change.rowId||JSON.stringify(change.after)!==JSON.stringify(expected))return false;}
    if(!undo){const currentTask=CloudCallData.tasks.find(t=>t.taskId===prepared.taskId);if(!wizardReservationAccess(currentTask)||currentTask.tenantId!==prepared.tenantId||currentTask.enterpriseId!==prepared.enterpriseId||currentTask.status==='已删除')return false;}
    try{const {raw,current}=readWizardBatches(),next=structuredClone(current),seen=new Set();for(const change of prepared.changes){
      const batch=next.find(b=>b.id===change.batchId&&b.tenantId===prepared.tenantId&&b.enterpriseId===prepared.enterpriseId),indices=(batch?.rows||[]).map((r,i)=>r.id===change.rowId?i:-1).filter(i=>i>=0),identity=change.batchId+'|'+change.rowId;
      if(indices.length!==1||seen.has(identity)||!AppState.authorizeObject('task.create',batch))return false;seen.add(identity);
      const index=indices[0],currentRow=batch.rows[index],reservation=currentRow.wizardImportReservation;
      if(undo){if(!reservation)continue;if(reservation.transactionId!==prepared.transactionId||reservation.taskId!==prepared.taskId)return false;const restored={...currentRow};delete restored.wizardImportReservation;batch.rows[index]=restored;}
      else{if(JSON.stringify(currentRow)===JSON.stringify(change.after))continue;if(JSON.stringify(currentRow)!==JSON.stringify(change.before)||assigned(currentRow)||currentRow.activeCallId||currentRow.followup==='已完成')return false;batch.rows[index]=structuredClone(change.after);}
    }
    if(localStorage.getItem(key)!==raw)return false;
    const serialized=JSON.stringify(next);localStorage.setItem(key,serialized);if(localStorage.getItem(key)!==serialized){load();return false;}batches=next;return true;
    }catch(_){load();return false;}
  }
  function commitWizardImportReservation(prepared){return applyWizardImportReservation(prepared,false);}
  function rollbackWizardImportReservation(prepared){return applyWizardImportReservation(prepared,true);}
  function releaseUnstartedTask(task){
    if(!guardLegacyTask(task))return false;
    if(task?.repeatContact)return window.RepeatPredictive?.releaseTask(task)===true;
    if(!valid()||!manager())return false;const scoped=visible().filter(b=>b.tenantId===task.tenantId&&b.enterpriseId===task.enterpriseId),linked=scoped.flatMap(b=>b.rows.filter(r=>r.taskId===task.taskId));
    if(linked.some(r=>r.activeCallId||r.calls?.length||r.followup==='已完成'))return false;
    linked.forEach(r=>{(r.history||(r.history=[])).push({at:now(),action:'删除未启动任务，返回待分配',previousTask:task.taskId});r.taskId='';r.taskName='';r.ownerId='';r.method='';r.updatedAt=now();});return commit();
  }
  function validateTaskSelection(task,ids){if(!guardLegacyTask(task,task,false))return false;const pool=pendingForTask(task.tenantId,task.enterpriseId);return Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>pool.some(r=>r.id===id));}
  function attachToNewTask(task,ids){
    if(!guardLegacyTask(task))return false;
    if(!valid()||!manager()||!['预外呼','IVR 外呼'].includes(task.callType)||task.status!=='待分配客户'||Number(task.completed)||!validateTaskSelection(task,ids))return false;
    if(!ids.length)return true;
    for(const b of batches.filter(b=>b.tenantId===task.tenantId&&b.enterpriseId===task.enterpriseId))for(const r of b.rows.filter(r=>ids.includes(r.id))){r.method=task.callType;r.taskId=task.taskId;r.taskName=task.name;r.ownerId='';r.history=r.history||[];r.history.push({at:now(),action:'创建任务时分配',method:task.callType,targetId:task.taskId});r.updatedAt=now();}
    return commit();
  }
  // Serializable row snapshots let the task wizard compensate a partial local save.
  function prepareTaskAttachment(task,ids){
    if(!guardLegacyTask(task))return {ok:false,message:'本版任务不能使用旧名单分配入口'};
    if(!valid()||!manager()||!['预外呼','IVR 外呼'].includes(task.callType)||task.status!=='待分配客户'||Number(task.completed)||!validateTaskSelection(task,ids))return {ok:false};
    const changes=[];
    for(const b of batches.filter(b=>b.tenantId===task.tenantId&&b.enterpriseId===task.enterpriseId))for(const r of b.rows.filter(r=>ids.includes(r.id))){
      const before=structuredClone(r),after={...structuredClone(r),method:task.callType,taskId:task.taskId,taskName:task.name,ownerId:'',updatedAt:now()};
      after.history=[...(after.history||[]),{at:now(),action:'创建任务时分配',method:task.callType,targetId:task.taskId}];
      changes.push({batchId:b.id,batchName:b.name,rowId:r.id,before,after});
    }
    return {ok:true,taskId:task.taskId,tenantId:task.tenantId,enterpriseId:task.enterpriseId,changes};
  }
  function applyTaskAttachment(prepared,undo=false){
    if(!guardLegacyTask(prepared)||(Array.isArray(prepared?.changes)&&!prepared.changes.every(change=>[change?.before,change?.after].every(row=>guardLegacyTask(row?{...row,tenantId:prepared.tenantId,enterpriseId:prepared.enterpriseId}:null)))))return false;
    if(prepared?.kind==='repeat-predictive')return undo?window.RepeatPredictive?.rollbackAttachment(prepared)===true:window.RepeatPredictive?.commitAttachment(prepared)===true;
    if(!prepared?.ok||!Array.isArray(prepared.changes)||!valid()||!manager()||!AppState.authorizeObject('',prepared))return false;
    load();const next=structuredClone(batches),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    for(const change of prepared.changes){
      const batch=next.find(b=>b.id===change.batchId&&b.tenantId===prepared.tenantId&&b.enterpriseId===prepared.enterpriseId),index=batch?.rows.findIndex(r=>r.id===change.rowId);
      if(!batch||index<0)return false;
      const current=batch.rows[index],desired=undo?change.before:change.after,expected=undo?change.after:change.before;
      if(!guardLegacyTask({...current,tenantId:batch.tenantId,enterpriseId:batch.enterpriseId}))return false;
      if(equal(current,desired))continue;
      if(!equal(current,expected))return false;
      batch.rows[index]=structuredClone(desired);
    }
    try{localStorage.setItem(key,JSON.stringify(next));batches=next;return true;}catch(_){return false;}
  }
  function commitTaskAttachment(prepared){return applyTaskAttachment(prepared);}
  function rollbackTaskAttachment(prepared){return applyTaskAttachment(prepared,true);}
  function reassignable(r,b){return !r.wizardImportReservation&&guardLegacyTask(r.taskId,b,false)&&!r.activeCallId&&r.followup!=='已完成'&&(!r.taskId||taskOptions(r.method,b).some(t=>t.taskId===r.taskId));}
  function setAssignmentView(view){if(!['pending','assigned','all'].includes(view))return;assignmentView=view;navigateTo('customer-tasks',{batchId:selectedBatch});}
  function updateSelection(){
    const all=Array.from(document.querySelectorAll('[name="customer-row"]')).filter(e=>!e.disabled),chosen=all.filter(e=>e.checked);
    const control=document.getElementById('customer-select-all');if(control){control.checked=!!all.length&&chosen.length===all.length;control.indeterminate=chosen.length>0&&chosen.length<all.length;control.disabled=!all.length;}
    const count=document.getElementById('customer-selected-count');if(count)count.textContent='已选择 '+chosen.length+' 位';
    const clear=document.getElementById('customer-clear-selection');if(clear)clear.disabled=!chosen.length;
  }
  function selectAll(checked){if(!valid()||!manager()||!find(selectedBatch))return;document.querySelectorAll('[name="customer-row"]').forEach(e=>{if(!e.disabled)e.checked=!!checked;});updateSelection();}
  function outcome(r){return r.followup||'待联系';}
  function callResult(r){const call=r.calls?.at(-1);return call?CallState.view(call).answerLabel:'未呼叫';}
  function summary(rs){return '客户 '+rs.length+' · 已分配 '+rs.filter(assigned).length+' · 已联系 '+rs.filter(r=>r.calls?.length).length+' · 跟进完成 '+rs.filter(r=>r.followup==='已完成').length;}
  function parse(text){
    text=String(text||'').replace(/^\uFEFF/,'');const separator=text.split('\n')[0].includes('\t')?'\t':',';
    const result=[];let cells=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===separator||c==='\n')){cells.push(cell);cell='';if(c==='\n'){if(cells.some(Boolean))result.push(cells);cells=[];}}else if(c!=='\r')cell+=c;}
    if(quoted)throw Error('引号未闭合，请检查文件格式');cells.push(cell);if(cells.some(value=>value.trim()))result.push(cells);return result;
  }
  function canImportToTask(task){
    return canImportCustomers()&&!!task&&guardLegacyTask(task,task,false)&&task.callType==='预外呼'&&!task.isWizardDraft&&!task.displayOnly&&task.customerSourceMode==='assigned'&&['待分配客户','待启动'].includes(task.status)&&!Number(task.completed)&&!task.startedAt&&!task.campaignId&&!task.alictiTaskControlPending&&!task.alictiTaskUpdatePending&&Number(task.providerStatusCode)!==3&&window.HistorySnapshot?.read_only!==true&&AppState.authorizeObject('task.create',task);
  }
  function importDialog(taskId){
    if(!taskId)return openUnifiedImport();
    templateImport=false;
    if(!canImportCustomers())return showToast('仅租户管理员可导入客户','warning');
    const task=taskId?CloudCallData.tasks.find(t=>t.taskId===taskId):null;
    if(taskId&&!guardLegacyTask(task||taskId))return false;
    if(taskId&&!canImportToTask(task))return showToast('当前任务不可导入客户，请刷新任务状态','warning');
    importTaskContext=task?{taskId:task.taskId,tenantId:task.tenantId,enterpriseId:task.enterpriseId,accountId:ctx().accountId,scopeTenantId:ctx().tenantId}:null;
    const tenant=importTenant();if(!tenant)return showToast('请进入实际业务租户后导入','warning');
    preview=null;importRevision++;
    ui.openLayer('customer-import',`<div class="layer-header"><h2>导入客户名单</h2><button aria-label="关闭" onclick="PlatformUI.closeLayer('customer-import')">×</button></div>
      <div class="layer-body customer-import-body">
        <div class="customer-import-steps"><strong>1 填写名单</strong><span>→</span><span>2 检查数据</span><span>→</span><span>${task?'3 导入并加入当前任务':'3 导入后分配'}</span></div>
        ${task?`<p class="customer-import-hint">${esc(task.callType)} · 导入至任务：${esc(task.name)}</p>`:''}
        <div class="customer-import-basics"><label class="field"><span>业务类型 <em>*</em></span><select id="customer-import-business-type" onchange="CustomerTasks.importTypeChanged()"><option value="">请选择业务类型</option>${(CustomerBusiness.list(tenant)||[]).filter(meta=>meta.enabled!==false).map(meta=>'<option value="'+esc(meta.id)+'">'+esc(meta.label)+'</option>').join('')}</select></label>
        <label class="field customer-import-name"><span>批次名称 <em>*</em></span><input id="customer-batch-name" maxlength="50" placeholder="例如：9月试驾邀约" oninput="CustomerTasks.invalidatePreview()"></label></div>
        <section class="customer-import-section"><div class="customer-import-heading"><h3>准备客户名单</h3><button class="btn" onclick="CustomerTasks.fillSample()">填入示例</button></div>
          <div class="customer-import-upload"><label for="customer-import-file" class="btn">选择 CSV 文件</label><input id="customer-import-file" type="file" hidden accept=".csv,text/csv" onchange="CustomerTasks.readFile(this.files[0])"><span id="customer-import-filename">未选择文件 · UTF-8 格式，最大 1 MB</span></div>
          <div id="customer-import-schema">${importSchema('')}</div>
          <label class="field"><span>粘贴或编辑名单 ${ui.help('按上方必填项顺序填写；备注为空也要保留第三列，末尾新增字段选填。业务编码在 Excel 中设为文本，保留前导零。可带表头，每批最多 2000 位客户，同批重复号码保留第一条有效记录。')}</span><textarea id="customer-import-text" rows="6" oninput="CustomerTasks.invalidatePreview()" placeholder="请选择业务类型后填写名单"></textarea></label>
        </section><div id="customer-import-preview" aria-live="polite"></div>
      </div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer('customer-import')">取消</button><button class="btn" onclick="CustomerTasks.previewImport()">检查名单</button><button class="btn btn-primary" id="customer-import-confirm" disabled onclick="CustomerTasks.confirmImport()">确认导入</button></div>`,'large');
  }
  const importedFields = () => CustomerBusiness.importedFields || [];
  function importSchema(type){const meta=importBusiness(type);return '<table class="customer-import-guide"><thead><tr><th>客户称呼 <em>*</em></th><th>客户号码 <em>*</em></th><th>联系备注（选填）</th><th>'+(meta?esc(meta.codeLabel)+' <em>*</em>':'业务编码 <em>*</em>')+'</th>'+importedFields().map(field=>'<th>'+esc(field.label)+'（选填）</th>').join('')+'</tr></thead><tbody><tr><td>最多40字</td><td>手机号或带区号的固定电话</td><td>本次沟通要点，最多500字</td><td>'+(meta?esc(meta.codeLabel)+'必填，文本格式，最多100字':'选择类型后显示对应字段')+'</td>'+importedFields().map(()=>'<td>按文本保留原值</td>').join('')+'</tr></tbody></table>';}
  function importTypeChanged(){invalidatePreview();const type=document.getElementById('customer-import-business-type')?.value||'',meta=importBusiness(type),schema=document.getElementById('customer-import-schema'),input=document.getElementById('customer-import-text');if(schema)schema.innerHTML=importSchema(type);if(input)input.placeholder=meta?'客户称呼,客户号码,联系备注,'+meta.codeLabel+','+importedFields().map(field=>field.label).join(','):'请选择业务类型后填写名单';}
  function invalidatePreview(){preview=null;importRevision++;const box=document.getElementById('customer-import-preview'),button=document.getElementById('customer-import-confirm');if(box)box.innerHTML='';if(button)button.disabled=true;}
  function fillSample(){
    if(!canImportCustomers())return;const input=document.getElementById('customer-import-text');if(!input)return;
    if(input.value.trim())return showToast('请先清空名单，再填入示例，以免覆盖已填写内容','warning');
    const type=document.getElementById('customer-import-business-type')?.value,meta=importBusiness(type);if(!meta)return showToast('请先选择已启用的业务类型','warning');
    const sample=window.CustomerImportSamples?.[type]||{name:meta.label+'示例名单',rows:[1,2,3].map((n)=>({name:'示例客户'+n,phone:'1380000000'+n,note:n===1?'预约联系':'',externalDocumentId:(meta.prefix||type)+'-00'+n}))};
    const csv=value=>{const text=String(value??'');return /[,"\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
    input.value=['客户称呼','客户号码','联系备注',meta.codeLabel,...importedFields().map(field=>field.label)].map(csv).join(',')+'\n'+sample.rows.map(r=>[r.name,r.phone,r.note,r.externalDocumentId,...importedFields().map(field=>r[field.key]||'')].map(csv).join(',')).join('\n');
    const name=document.getElementById('customer-batch-name');if(name&&!name.value.trim())name.value=sample.name;invalidatePreview();showToast('已填入 '+sample.rows.length+' 位示例客户','success');
  }
  async function readFile(file){if(!file||!canImportCustomers())return;const scope=[ctx().tenantId,ctx().enterpriseId,ctx().accountId].join('|'),revision=++importRevision,el=document.getElementById('customer-import-text');if(file.size>1024*1024)return showToast('文件不能超过1MB','error');if(!/\.csv$/i.test(file.name))return showToast('请将Excel另存为CSV后导入','error');try{const text=await file.text();if(scope!==[ctx().tenantId,ctx().enterpriseId,ctx().accountId].join('|')||!canImportCustomers()||revision!==importRevision||el!==document.getElementById('customer-import-text'))return;if(el)el.value=text;const label=document.getElementById('customer-import-filename');if(label)label.textContent=file.name;invalidatePreview();}catch(_){showToast('文件读取失败，请重新选择','error');}}
  function prepare(name,text,businessType=''){
    if(!guardLegacyTask(importTaskContext))throw Error('本版任务不能使用旧四列名单导入');
    if(!canImportCustomers())throw Error('仅租户管理员可导入客户');const tenant=importTenant();if(!tenant)throw Error('请进入实际业务租户后导入');
    const meta=importBusiness(businessType);if(!meta)throw Error('请选择已启用的业务类型');
    if(!name.trim()||name.trim().length>50)throw Error('请填写50字以内的批次名称');const list=parse(text);if(!list.length||list.length>2001)throw Error('每次导入1至2000位客户');
    let optionalColumns=importedFields();
    if(['客户称呼','客户姓名','姓名'].includes(list[0][0].trim())){
      const header=list.shift().map(value=>value.trim());
      if(meta&&header[3]&&![meta.codeLabel,'外部单据标识'].includes(header[3]))throw Error('当前为'+meta.label+'，第四列表头应为“'+meta.codeLabel+'”，请检查名单或业务类型');
      optionalColumns=header.slice(4).map(label=>importedFields().find(field=>field.label===label||field.key===label));
      if(optionalColumns.some(field=>!field)||new Set(optionalColumns.map(field=>field.key)).size!==optionalColumns.length)throw Error('选填字段表头无法识别或重复，请按字段说明填写');
    }
    if(!list.length||list.length>2000)throw Error('每次导入1至2000位客户');const seen=new Set(),good=[],errors=[];
    list.forEach((raw,i)=>{const c=raw.map((value,index)=>index<4?value.trim():value),phone=(c[1]||'').replace(/[\s-]/g,'');let e='';if(!c[0]||c[0].length>40)e='称呼必填且不超过40字';else if(!/^(1[3-9]\d{9}|0\d{9,11})$/.test(phone))e='客户号码格式不正确';else if(c.length>4+optionalColumns.length)e='名单列数与表头不一致，请检查字段说明';else if(String(c[2]||'').length>500)e='备注不超过500字';else if(meta&&!c[3])e=meta.codeLabel+'必填';else if(meta&&c[3].length>100)e=meta.codeLabel+'不超过100字';else if(seen.has(phone))e='同批号码重复';if(e)errors.push({line:i+1,phone,reason:e});else{seen.add(phone);good.push({name:c[0],phone,note:c[2]||'',externalDocumentId:c[3]||'',businessType:meta?businessType:'',...Object.fromEntries(optionalColumns.filter((field,index)=>raw.length>index+4).map((field,index)=>[field.key,c[index+4]]))});}});
    return {name:name.trim(),text,businessType:meta?businessType:'',tenantId:tenant.tenantId,enterpriseId:tenant.enterpriseId,accountId:ctx().accountId,codeLabel:meta.codeLabel,good,errors};
  }
  function previewImport(){invalidatePreview();if(!canImportCustomers())return showToast('仅租户管理员可导入客户','warning');try{const type=document.getElementById('customer-import-business-type')?.value;if(!importBusiness(type))throw Error('请先选择已启用的业务类型');preview=prepare(document.getElementById('customer-batch-name').value,document.getElementById('customer-import-text').value,type);document.getElementById('customer-import-preview').innerHTML='<p>'+esc(CustomerBusiness.typeLabel(preview))+' · 可导入 '+preview.good.length+' 位，未通过 '+preview.errors.length+' 行。确认后仅导入有效行。</p>'+(preview.good.length?'<h3>有效名单预览（最多展示前10位）</h3>'+ui.table([{key:'name',label:'客户称呼'},{key:'phone',label:'客户号码'},{key:'note',label:'联系备注'},{key:'externalDocumentId',label:CustomerBusiness.codeLabel(preview),render:v=>esc(v||'—')},...importedFields().map(field=>({key:field.key,label:field.label,render:v=>esc(v||'未提供')}))],preview.good.slice(0,10)):'')+(preview.errors.length?ui.table([{key:'line',label:'行'},{key:'phone',label:'号码'},{key:'reason',label:'未通过原因'}],preview.errors.slice(0,30)):'');document.getElementById('customer-import-confirm').disabled=!preview.good.length;}catch(e){preview=null;showToast(e.message,'error');}}
  function confirmImport(){
    if(!canImportCustomers())return showToast('仅租户管理员可导入客户','warning');
    if(!preview||preview.tenantId!==(importTaskContext?.tenantId||ctx().tenantId)||preview.enterpriseId!==ctx().enterpriseId||preview.accountId!==ctx().accountId)return showToast('工作范围已改变，请重新检查名单','error');
    if(document.getElementById('customer-batch-name')?.value.trim()!==preview.name||document.getElementById('customer-import-text')?.value!==preview.text||document.getElementById('customer-import-business-type')?.value!==preview.businessType||!importBusiness(preview.businessType)||importBusiness(preview.businessType).codeLabel!==preview.codeLabel)return showToast('名单或业务类型已修改，请重新检查','warning');
    const task=importTaskContext?CloudCallData.tasks.find(t=>t.taskId===importTaskContext.taskId):null;
    if(!guardLegacyTask(task||importTaskContext))return false;
    if(importTaskContext&&(!canImportToTask(task)||task.tenantId!==importTaskContext.tenantId||task.enterpriseId!==importTaskContext.enterpriseId||ctx().accountId!==importTaskContext.accountId||ctx().tenantId!==importTaskContext.scopeTenantId))return showToast('任务状态或工作范围已改变，请重新打开导入','warning');
    load();const b={id:id(),name:preview.name,businessType:preview.businessType,tenantId:preview.tenantId,enterpriseId:preview.enterpriseId,createdAt:now(),createdBy:ctx().accountId,errors:preview.errors,rows:preview.good.map(c=>({...c,id:id(),ownerId:'',method:'',followup:'待联系',calls:[],history:[]}))};if(task)b.rows.forEach(r=>{r.method=task.callType;r.taskId=task.taskId;r.taskName=task.name;r.history.push({at:now(),action:'从任务导入并分配',method:task.callType,targetId:task.taskId});});
    if(task){const saved=window.CloudTaskWorkspace.commitDirectImport(task,b);if(!saved.ok)return showToast(saved.message,'error');}
    else if(!commitImportBatch(b))return showToast('导入未保存，填写内容已保留，请检查存储后重试','error');
    window.CustomerDirectory?.sync();preview=null;importTaskContext=null;ui.closeLayer('customer-import');
    if(task){window.CloudTaskWorkspace.openTask(task.taskId,'customers');showToast('已导入 '+b.rows.length+' 位客户并加入当前任务，任务待启动','success');}
    else {open(b.id);showToast('已导入 '+b.rows.length+' 位客户','success');}
  }
  // Import transactions change only their own batch, never a cached full list.
  function commitImportBatch(batch) {
    if(!guardLegacyBatch(batch))return false;
    if(!canImportCustomers()||!batch?.id||batch.tenantId!==ctx().tenantId||batch.enterpriseId!==ctx().enterpriseId||!AppState.authorizeObject('customer.import',batch))return false;
    try {
      const raw=localStorage.getItem(key),current=JSON.parse(raw||'[]');if(!Array.isArray(current))return false;
      const existing=current.find(row=>row.id===batch.id);
      if(existing)return JSON.stringify(existing)===JSON.stringify(batch);
      if(localStorage.getItem(key)!==raw)return false;
      const next=[structuredClone(batch),...current];localStorage.setItem(key,JSON.stringify(next));batches=next;return true;
    }catch(_){return false;}
  }
  // API manual imports use the existing customer journal; no predictive task or provider batch is created.
  function apiImportIdentity(identity, input) {
    const resolved=window.DccRuntime?.resolveTenantIdentity?.(identity);
    return resolved?.ok && resolved.data.sourceApplicationId===input.sourceApplicationId && resolved.data.tenantId===input.tenantId &&
      CloudCallData.tenants.some(t=>t.tenantId===input.tenantId&&t.enterpriseId===input.enterpriseId&&t.status==='启用'&&!t.builtIn) ? resolved.data : null;
  }
  function apiSeat(row, input) {
    const matches=CloudCallData.agents.filter(a=>a.enterpriseId===input.enterpriseId&&a.tenantId===input.tenantId&&a.cno===row.agentWorkNo&&a.lifecycleStatus!=='已删除');
    const a=matches[0],account=a&&CloudCallData.accounts.find(v=>v.accountId===a.accountId);
    return matches.length===1&&a.contactCenterIdentityId===row.assignedAgentIdentityId&&a.accountId===row.ownerId&&a.lifecycleStatus==='已启用'&&a.syncStatus==='同步成功'&&a.callEnabled!==false&&a.acceptNewTasks!==false&&account?.status==='启用'&&CloudCallData.memberships.some(m=>m.accountId===a.accountId&&m.tenantId===input.tenantId&&m.status==='启用'&&['ADMIN','OPERATOR'].includes(m.roleCode)) ? a : null;
  }
  function prepareApiImportBatch(input) {
    const bad=reason=>({ok:false,reason});
    if(!apiImportIdentity(input?.identity,input||{})||!Array.isArray(input.rows)||!input.rows.length||typeof input.requestId!=='string'||!input.requestId||typeof input.businessBatchNo!=='string'||!input.businessBatchNo)return bad('接口身份或导入记录不完整，未保存客户分配');
    const ids=new Set(),sourceApplicationId=input.sourceApplicationId;
    for(const r of input.rows){
      if(!r||typeof r.recordId!=='string'||!r.recordId||ids.has(r.recordId)||typeof r.rowId!=='string'||!r.rowId||!apiSeat(r,input)||r.businessType!==input.businessType)return bad('导入行或指定坐席已变化，未保存客户分配');
      ids.add(r.recordId);
    }
    const createdAt=new Date().toISOString(),batchId='API-MANUAL-'+encodeURIComponent(JSON.stringify([sourceApplicationId,input.tenantId,input.requestId]));
    const batch={id:batchId,name:input.businessBatchNo,businessBatchNo:input.businessBatchNo,businessType:input.businessType,businessTypeLabel:input.businessTypeLabel||'',tenantId:input.tenantId,enterpriseId:input.enterpriseId,createdAt,createdBy:sourceApplicationId,sourceApplicationId,requestId:input.requestId,source:'api',simulation:true,errors:[],rows:input.rows.map(r=>{
      const apiOrigin={schemaVersion:'1.1.0',sourceApplicationId,tenantId:input.tenantId,enterpriseId:input.enterpriseId,requestId:input.requestId,rowId:r.rowId,recordId:r.recordId,businessBatchNo:input.businessBatchNo,callMode:'manual',businessType:input.businessType,businessTypeLabel:input.businessTypeLabel||'',callbackUrlSnapshot:r.apiOrigin?.callbackUrlSnapshot||input.callbackUrlSnapshot||'',leadCode:r.leadCode,phone:r.phone,agentWorkNo:r.agentWorkNo,ownerId:r.ownerId};
      return {...structuredClone(r),id:r.recordId,apiOrigin,externalDocumentId:r.externalDocumentId||r.leadCode,name:r.name||r.leadCode,method:'人工外呼',taskId:'',taskName:'',followup:'待联系',activeCallId:'',calls:[],history:[{at:createdAt,action:'接口导入并分配人工坐席',sourceApplicationId,requestId:input.requestId}]};
    })};
    return {ok:true,kind:'api-manual-import',sourceApplicationId,tenantId:input.tenantId,enterpriseId:input.enterpriseId,requestId:input.requestId,batch};
  }
  function commitApiImportBatch(prepared, options={}) {
    const bad=reason=>({ok:false,reason});
    if(!prepared?.ok||prepared.kind!=='api-manual-import'||!apiImportIdentity(options.identity,prepared)||!prepared.batch||prepared.batch.sourceApplicationId!==prepared.sourceApplicationId||prepared.batch.requestId!==prepared.requestId||prepared.batch.tenantId!==prepared.tenantId||prepared.batch.enterpriseId!==prepared.enterpriseId||!Array.isArray(prepared.batch.rows)||!prepared.batch.rows.length)return bad('接口身份或分配事务不一致，未保存客户');
    try{
      const {raw,current}=readWizardBatches(),existing=current.find(b=>b.id===prepared.batch.id);
      if(existing){
        const fields=['recordId','rowId','leadCode','phone','priority','businessType','businessTypeLabel','externalDocumentId',...(CustomerBusiness.importedFields||[]).map(field=>field.key)];
        const sourceMatches=['id','tenantId','enterpriseId','sourceApplicationId','requestId','businessBatchNo','businessType'].every(field=>existing[field]===prepared.batch[field]);
        const originals=prepared.batch.rows;
        const same=sourceMatches&&existing.rows.length===originals.length&&originals.every(original=>{const matches=existing.rows.filter(row=>row.id===original.id),row=matches[0];return matches.length===1&&JSON.stringify(row.apiOrigin)===JSON.stringify(original.apiOrigin)&&fields.every(field=>JSON.stringify(row[field])===JSON.stringify(original[field]));});
        return same?{ok:true,batchId:existing.id,recordIds:originals.map(r=>r.id),replayed:true}:bad('原导入身份或来源字段已变化，保留原客户及分配');
      }
      if(prepared.batch.rows.some(r=>!apiSeat(r,prepared)||r.id!==r.recordId||r.apiOrigin?.recordId!==r.id||r.apiOrigin?.sourceApplicationId!==prepared.sourceApplicationId||r.apiOrigin?.tenantId!==prepared.tenantId||r.apiOrigin?.requestId!==prepared.requestId))return bad('指定坐席或原导入身份已变化，未保存客户');
      if(localStorage.getItem(key)!==raw)return bad('名单已更新，请重试原请求');
      const next=[structuredClone(prepared.batch),...current];localStorage.setItem(key,JSON.stringify(next));batches=next;
      return {ok:true,batchId:prepared.batch.id,recordIds:prepared.batch.rows.map(r=>r.id)};
    }catch(_){return bad('客户分配尚未保存，请保留原请求核对后重试');}
  }
  function rollbackApiImportBatch(prepared,options={}) {
    if(!prepared?.ok||prepared.kind!=='api-manual-import'||!apiImportIdentity(options.identity,prepared))return false;
    try{const {raw,current}=readWizardBatches(),existing=current.find(b=>b.id===prepared.batch?.id);if(!existing)return true;
      if(JSON.stringify(existing)!==JSON.stringify(prepared.batch)||existing.rows.some(r=>r.activeCallId||r.calls.length)||localStorage.getItem(key)!==raw)return false;
      const next=current.filter(b=>b.id!==existing.id);localStorage.setItem(key,JSON.stringify(next));batches=next;return true;
    }catch(_){return false;}
  }
  function rollbackImportBatch(batch) {
    if(!guardLegacyBatch(batch))return false;
    if(!batch?.id)return false;
    try {
      const raw=localStorage.getItem(key),current=JSON.parse(raw||'[]');if(!Array.isArray(current))return false;
      const existing=current.find(row=>row.id===batch.id);if(!existing)return true;
      if(!guardLegacyBatch(existing))return false;
      if(JSON.stringify(existing)!==JSON.stringify(batch)||localStorage.getItem(key)!==raw)return false;
      const next=current.filter(row=>row.id!==batch.id);localStorage.setItem(key,JSON.stringify(next));batches=next;return true;
    }catch(_){return false;}
  }
  function missingTaskRecoverable(r,b) {
    if(!guardLegacyTask(r?.taskId,b,false))return false;
    if(!valid()||!manager()||!r?.taskId||r.activeCallId||r.calls?.length||r.followup==='已完成')return false;
    const directoryStatus=window.CustomerDirectory?.status?.();
    if(directoryStatus?.storageIssue||directoryStatus?.conflictingCallIds?.length)return false;
    try {
      if(window.CloudTaskWorkspace?.taskStorageStatus?.())return false;
      const stored=window.CloudTaskWorkspace?.storedTasks?.()||[];
      if([...CloudCallData.tasks,...stored].some(task=>task.taskId===r.taskId&&task.tenantId===b.tenantId&&task.enterpriseId===b.enterpriseId&&task.status!=='已删除'))return false;
      return !(CloudCallData.calls||[]).some(call=>call.tenantId===b.tenantId&&call.enterpriseId===b.enterpriseId&&(call.customerTaskItemId===r.id||call.taskId===r.taskId));
    }catch(_){return false;}
  }
  function recoverMissingTask(itemId,confirmed=false) {
    window.CustomerDirectory?.sync();window.CloudTaskWorkspace?.refreshStoredTasks?.();
    const item=row(itemId);if(!item||!missingTaskRecoverable(item.r,item.b))return showToast('任务或客户状态已变化，无法恢复分配，请刷新后核对','warning');
    if(!guardLegacyTask(item.r.taskId,item.b))return false;
    if(!confirmed)return ui.confirm({id:'customer-recover-task',title:'恢复到待分配',body:'<p>当前浏览器未找到原任务“'+esc(item.r.taskName||item.r.taskId)+'”，该客户尚无通话或处理中记录。确认解除旧任务关联，将客户恢复为待分配？原任务编号会保留在分配历史中。</p>',confirmText:'恢复待分配',onConfirm(){recoverMissingTask(itemId,true);}});
    const r=item.r;r.history=r.history||[];r.history.push({at:now(),action:'原任务记录缺失，手动恢复待分配',previousTask:r.taskId,previousTaskName:r.taskName||''});
    r.taskId='';r.taskName='';r.method='';r.ownerId='';r.updatedAt=now();
    if(!commit())return false;
    ui.closeLayer('customer-recover-task');open(item.b.id);showToast('客户已恢复待分配，原任务编号保留在分配历史中','success');return true;
  }
  function assign(itemIds,method,ownerId){
    if(!valid()||!manager()||!methods.includes(method))return false;load();const b=find(selectedBatch);if(!b)return false;
    if(method!=='人工外呼'&&!guardLegacyTask(ownerId,b))return false;
    const task=method!=='人工外呼'?taskOptions(method,b).find(t=>t.taskId===ownerId):null;
    if(method==='人工外呼'?!owners(b.tenantId).some(a=>a.accountId===ownerId):!task)return false;
    const chosen=b.rows.filter(r=>itemIds.includes(r.id));if(!chosen.length||chosen.length!==new Set(itemIds).size||chosen.some(r=>r.activeCallId||r.followup==='已完成'))return false;
    if(!chosen.every(r=>guardLegacyTask(r.taskId,b)))return false;
    if(chosen.some(r=>r.taskId&&!taskOptions(r.method,b).some(t=>t.taskId===r.taskId)))return false;
    chosen.forEach(r=>{r.history.push({at:now(),action:'分配',method,targetId:ownerId,previousOwner:r.ownerId,previousTask:r.taskId||''});r.method=method;r.ownerId=task?'':ownerId;r.taskId=task?.taskId||'';r.taskName=task?.name||'';r.updatedAt=now();});if(!commit())return false;window.CloudTaskWorkspace?.syncAssignedCustomers();return true;
  }
  function assignSelected(itemId){
    const ids=typeof itemId==='string'?[itemId]:Array.from(document.querySelectorAll('[name="customer-row"]:checked')).map(e=>e.value),b=find(selectedBatch);
    if(!manager()||!b)return;if(!ids.length)return showToast('请先勾选需要分配的客户','warning');
    if(ids.some(id=>!b.rows.some(r=>r.id===id&&reassignable(r,b)&&(!assigned(r)||typeof itemId==='string'))))return showToast('客户状态已变化，请刷新后重新选择','warning');
    assignment={ids,batchId:b.id,tenantId:ctx().tenantId,accountId:ctx().accountId};
    ui.openLayer('customer-assign',`<div class="layer-header"><h2>分配客户</h2><button onclick="PlatformUI.closeLayer('customer-assign')">×</button></div><div class="layer-body customer-import-body"><strong>已选择 ${ids.length} 位客户</strong><label class="field"><span>外呼方式 *</span><select id="customer-method" onchange="CustomerTasks.assignmentTarget()"><option value="">请选择外呼方式</option>${methods.map(m=>'<option value="'+esc(m)+'">'+esc(ui.callTypeLabel(m))+'</option>').join('')}</select></label><div id="customer-assignment-target">选择外呼方式后，设置坐席或外呼任务。</div></div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer('customer-assign')">取消</button><button class="btn btn-primary" onclick="CustomerTasks.confirmAssignment()">确认分配</button></div>`,'small');
  }
  function assignmentTarget(){
    const b=find(assignment?.batchId),method=document.getElementById('customer-method')?.value,box=document.getElementById('customer-assignment-target');if(!b||!box)return;
    if(!method){box.textContent='请选择外呼方式';return;}
    const manual=method==='人工外呼',options=manual?candidates(b.tenantId).filter(c=>!c.reason).map(c=>({id:c.account.accountId,name:c.seat.userName+' · '+(c.roleCode==='ADMIN'?'租户管理员':'租户运营')+(c.seat.userName===c.account.name?'':' · 账号：'+c.account.name)})):taskOptions(method,b).map(t=>({id:t.taskId,name:t.name}));
    box.innerHTML='<label class="field"><span>'+ (manual?'分配坐席':'外呼任务')+' *</span><select id="customer-target"><option value="">请选择'+(manual?'坐席':'任务')+'</option>'+options.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join('')+'</select></label>'+(!options.length?'<p>暂无可选'+(manual?'坐席，请先在账号管理为租户管理员或运营关联有效坐席。':'任务，请先在对应外呼页面创建并保存任务配置。')+'</p>':'')+(manual&&candidates(b.tenantId).some(c=>c.reason)?'<button class="btn-link" onclick="CustomerTasks.candidateDetails()">查看不可选坐席</button>':'');
  }
  function candidateDetails(){
    const b=find(assignment?.batchId);if(!b||!manager())return;
    ui.openLayer('customer-candidates','<div class="layer-header"><h2>坐席可分配情况</h2><button aria-label="关闭" onclick="PlatformUI.closeLayer(\'customer-candidates\')">×</button></div><div class="layer-body">'+ui.table([{key:'seat',label:'坐席',render:s=>esc(s.userName)},{key:'account',label:'关联账号',render:a=>esc(a?.name||'未关联')},{key:'skills',label:'生效技能',render:s=>esc(s.join('、')||'暂无')},{key:'reason',label:'分配状态',render:r=>r?esc(r):ui.status('可分配')}],sorted(candidates(b.tenantId),['seat.updatedAt','seat.createTime','account.updatedAt']))+'</div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer(\'customer-candidates\')">关闭</button></div>','large');
  }
  function confirmAssignment(){if(!assignment||assignment.accountId!==ctx().accountId||assignment.tenantId!==ctx().tenantId||assignment.batchId!==selectedBatch)return showToast('工作范围已变化，请重新选择客户','warning');if(!assign(assignment.ids,document.getElementById('customer-method')?.value,document.getElementById('customer-target')?.value))return showToast('请选择有效分配对象；已开始或完成的客户不能重新分配','warning');assignment=null;ui.closeLayer('customer-assign');open(selectedBatch);showToast('分配已保存','success');}
  function taskExecutionCustomers(task){
    if(!guardLegacyTask(task,task,false))return null;
    if(!valid()||!task?.taskId||!AppState.authorizeObject('task.create',task)||!CloudCallData.tasks.some(t=>t.taskId===task.taskId&&t.tenantId===task.tenantId&&t.enterpriseId===task.enterpriseId))return null;
    load();return AppState.scoped(batches).filter(b=>b.tenantId===task.tenantId&&b.enterpriseId===task.enterpriseId).flatMap(b=>b.rows.filter(r=>r.taskId===task.taskId).map(r=>({...r,batchId:b.id,batchName:b.name,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt,tenantId:b.tenantId,enterpriseId:b.enterpriseId,repeatCreatedBy:b.createdBy})));
  }
  function taskCustomers(task){return (taskExecutionCustomers(task)||[]).filter(r=>manager()||r.ownerId===ctx().accountId||r.repeatContact&&r.repeatCreatedBy===ctx().accountId);}
  function openNewImport(){
    if(!canImportCustomers())return showToast('当前身份没有导入资格','warning');
    navigateTo('business-records');
    if(RouteRuntime.snapshot()?.key==='business-records')window.BusinessFlow?.openImport();
  }
  function open(batchId){
    const target=batchId||'', current=RouteRuntime.snapshot();
    if(current?.key==='customer-tasks'&&(current.options?.batchId||'')===target)return navigateTo('customer-tasks',{batchId:target});
    return RouteRuntime.openSecondary('customer-tasks',{batchId:target,refreshOnClose:true});
  }
  function render(options){
    if(!valid())return ui.empty('请进入云联络中心');if(!load())return '<section class="platform-page">'+ui.pageHeader('存量导入与分配')+ui.alert('warning','客户名单暂时无法读取',esc(batchReadError))+'</section>';if(!options?.preserveFilters||Object.hasOwn(options||{},'batchId')){const requested=options?.batchId||'';if(requested!==selectedBatch){keyword='';status='';assignmentView='pending';}selectedBatch=requested;}
    const b=find(selectedBatch);if(b)return detail(b);
    const bs=sorted(visible().filter(b=>(!keyword||b.name.includes(keyword))&&(!businessFilter||(b.businessType||'legacy')===businessFilter)).map(b=>({...b,localUpdatedAt:batchUpdatedTime(b)}))); return '<section class="platform-page customer-task-page">'+ui.pageHeader('存量导入与分配',canImportCustomers()?'存量批次保留原查询与处理；新数据通过业务数据按分类导入。':manager()?'管理客户分配，按批次查看联系进度；新名单由租户管理员导入。':'查看分配给我的客户及跟进进度。')+'<div class="filter-panel"><label class="field">批次名称<input id="customer-search" value="'+esc(keyword)+'" placeholder="请输入批次名称"></label><label class="field">业务类型<select id="customer-business-filter"><option value="">全部类型</option>'+[...businessChoices(),['legacy','未分类']].map(([v,t])=>'<option value="'+esc(v)+'"'+(businessFilter===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><button class="btn btn-primary" onclick="CustomerTasks.query()">查询</button><button class="btn" onclick="CustomerTasks.reset()">重置</button></div><article class="panel-card"><div class="panel-header"><h2>导入批次</h2>'+(canImportCustomers()?'<button class="btn btn-primary" onclick="CustomerTasks.openNewImport()">按分类导入新数据</button>':'')+'</div>'+ui.table([{key:'name',label:'批次名称'},{key:'businessType',label:'业务类型',render:(_,b)=>esc(CustomerBusiness.typeLabel(b))},{key:'createdAt',label:'导入时间'},{key:'id',label:'联系进度',render:(_,b)=>esc(summary(rows(b)))},{key:'id',label:'操作',render:id=>'<button class="btn-link" onclick="CustomerTasks.open(\''+id+'\')">查看客户</button>'}],bs,{emptyText:canImportCustomers()?'尚未导入名单，请先导入客户':manager()?'暂无客户名单，请由租户管理员导入':'暂无分配给我的客户名单'})+'</article></section>';
  }
  function detail(b){
    const rs=sortRowsForDisplay(rows(b).filter(r=>(!manager()||assignmentView==='all'||(assignmentView==='assigned'?assigned(r):!assigned(r)))&&(!keyword||(r.name+r.phone+(r.externalDocumentId||'')).includes(keyword))&&(!status||outcome(r)===status)).map(r=>({...r,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt})));
    const showAssignment=!manager()||assignmentView!=='pending'||rs.some(r=>r.method||assigned(r));
    return '<section class="platform-page customer-task-page">'+ui.pageHeader(b.name,CustomerBusiness.typeLabel(b)+' · '+summary(rows(b)),'<button class="btn" onclick="RouteRuntime.openSecondary(\'customer-directory\')">客户档案</button> <button class="btn" onclick="RouteRuntime.back({fallback:\'legacy-customer-tasks\'})">返回</button>')+(manager()?'<div class="customer-status-tabs" role="group" aria-label="客户分配状态">'+[['pending','待分配'],['assigned','已分配'],['all','全部客户']].map(([v,label])=>'<button class="btn '+(assignmentView===v?'btn-primary':'')+'" aria-pressed="'+(assignmentView===v)+'" onclick="CustomerTasks.setAssignmentView(\''+v+'\')">'+label+' · '+rows(b).filter(r=>v==='all'||(v==='assigned'?assigned(r):!assigned(r))).length+'</button>').join('')+'</div>':'')+'<div class="filter-panel"><label class="field">客户<input id="customer-search" value="'+esc(keyword)+'" placeholder="称呼、号码或单据标识"></label><label class="field">跟进状态<select id="customer-status"><option value="">全部</option>'+['待联系','待继续跟进','已完成'].map(s=>'<option'+(s===status?' selected':'')+'>'+s+'</option>').join('')+'</select></label><button class="btn btn-primary" onclick="CustomerTasks.query()">查询</button><button class="btn" onclick="CustomerTasks.reset()">重置</button></div><article class="panel-card"><div class="panel-header"><h2>客户名单</h2></div>'+(manager()&&assignmentView!=='assigned'?'<div class="customer-assignment-toolbar"><button class="btn btn-primary" onclick="CustomerTasks.assignSelected()">分配客户</button><span id="customer-selected-count" class="customer-selected-count" aria-live="polite">已选择 0 位</span><button id="customer-clear-selection" class="btn-link" disabled onclick="CustomerTasks.selectAll(false)">取消选择</button></div>':'')+ui.table([
      ...(manager()&&assignmentView!=='assigned'?[{key:'id',label:'选择',width:'70px',headerRender:()=>'<label class="customer-select-label"><input id="customer-select-all" type="checkbox" aria-label="全选当前筛选下可分配客户" onchange="CustomerTasks.selectAll(this.checked)"'+(!rs.some(r=>!assigned(r)&&reassignable(r,b))?' disabled':'')+'> 全选</label>',render:(_,r)=>'<input type="checkbox" name="customer-row" onchange="CustomerTasks.updateSelection()" value="'+r.id+'" aria-label="选择'+esc(r.name)+'"'+(assigned(r)||!reassignable(r,b)?' disabled':'')+'>'}]:[]),
      {key:'name',label:'客户称呼'},{key:'phone',label:'客户号码'},{key:'externalDocumentId',label:CustomerBusiness.codeLabel(b),render:v=>esc(v||'—')},...(showAssignment?[{key:'method',label:'外呼方式',render:(m,r)=>esc(r.wizardImportReservation?'预外呼（已导入）':ui.callTypeLabel(m)||'待分配')},{key:'ownerId',label:'分配对象',render:(v,r)=>esc(r.wizardImportReservation?(r.wizardImportReservation.taskName||r.wizardImportReservation.taskId):r.taskId?(r.taskName||r.taskId):(CloudCallData.accounts.find(a=>a.accountId===v)?.name||'待分配'))}]:[]),{key:'id',label:'本批次最近通话',render:(_,r)=>esc(callResult(r))},{key:'id',label:'跟进状态',render:(_,r)=>esc(outcome(r))},{key:'id',label:'操作',render:(_,r)=>'<button class="btn-link" onclick="CustomerTasks.history(\''+r.id+'\')">客户档案</button>'+(manager()&&assigned(r)&&reassignable(r,b)?' <button class="btn-link" onclick="CustomerTasks.assignSelected(\''+r.id+'\')">重新分配</button>':'')+(missingTaskRecoverable(r,b)?' <button class="btn-link" onclick="CustomerTasks.recoverMissingTask(\''+r.id+'\')">原任务缺失 · 恢复待分配</button>':'')+(canCall(r)?' <button class="btn-link" onclick="CustomerTasks.pick(\''+r.id+'\')">联系客户</button>':'')+(r.method&&r.method!=='人工外呼'&&!r.taskId?'<span> 需重新分配任务</span>':'')}
    ],rs,{emptyText:manager()&&assignmentView==='pending'?'暂无待分配客户；可切换已分配查看跟进进度':'暂无符合条件的客户'})+'</article>'+(manager()&&b.errors?.length?'<details class="technical-details"><summary>导入未通过记录 · '+b.errors.length+' 行</summary>'+ui.table([{key:'line',label:'行'},{key:'phone',label:'号码'},{key:'reason',label:'原因'}],b.errors)+'</details>':'')+'</section>';
  }
  function followupBlock(r,b) {
    if(!r.followupAssignment)return '';
    const tasks=CloudCallData.tasks.filter(t=>t.taskId===r.followupAssignment.originalTaskId&&t.tenantId===b.tenantId&&t.enterpriseId===b.enterpriseId);
    const task=tasks[0];
    if(tasks.length!==1||!task.simulation||task.alictiTaskControlPending||task.alictiTaskUpdatePending||!['已暂停','已终止','已完成'].includes(task.status))return '请先暂停原预外呼任务并确认结果，再人工联系；真实任务排他仍待验证';
    return '';
  }
  function pendingRow(r){return !r.wizardImportReservation&&valid()&&owned(r)&&r.followup!=='已完成'&&!r.activeCallId&&(r.method==='人工外呼'&&r.ownerId===ctx().accountId||r.followupAssignment?.ownerId===ctx().accountId);}
  function callBlockedReason(r){if(r?.ledgerRecord===true)return window.DccRuntime?.workbenchCallBlockedReason?.(r)||'';if(!r||!pendingRow(r))return '当前客户不属于本人可联系名单';const candidates=batches.filter(b=>b.tenantId===(r.tenantId||ctx().tenantId)&&b.enterpriseId===(r.enterpriseId||ctx().enterpriseId)&&b.rows.some(item=>item.id===r.id));const batch=batches.find(b=>b.rows.includes(r))||(candidates.length===1?candidates[0]:r);return followupBlock(r,batch);}
  function canCall(r){if(r?.ledgerRecord===true)return window.DccRuntime?.workbenchCanCall?.(r)===true;return pendingRow(r)&&!callBlockedReason(r);}
  function mine(){return visible().flatMap(b=>rows(b).filter(pendingRow).map(r=>({...r,...(r.followupAssignment?{method:'人工外呼',ownerId:r.followupAssignment.ownerId}:{}),batchId:b.id,batchName:b.name,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt,tenantId:b.tenantId,enterpriseId:b.enterpriseId}))).concat(window.DccRuntime?.workbenchMine?.()||[]);}
  function pick(itemId){const item=row(itemId);if(!item||!canCall(item.r))return showToast('该客户已不可联系或不属于当前账号','warning');AgentWorkbench.selectAssigned(item.r);}
  function claim(itemId,call){const item=row(itemId);if(item?.r.ledgerRecord===true)return window.DccRuntime?.claimWorkbenchCall?.(itemId,call)===true;if(!item||!guardLegacyTask(item.r.taskId,item.b)||!canCall(item.r))return false;item.r.activeCallId=call.callId;if(!item.r.calls.some(row=>row.callId===call.callId))item.r.calls.push(callSnapshot(call));item.r.updatedAt=now();return commit();}
  // A routed predictive call identifies a task row; it does not grant ownership of its batch.
  function receivingItem(taskId,itemId,agent){
    if(window.DccRuntime?.isManagedTask?.(taskId))return window.DccRuntime?.predictiveReceivingItem?.(taskId,itemId,agent)||null;
    if(!valid()||!taskId||!itemId||!agent?.contactCenterIdentityId)return null;
    const context=ctx(),seats=CloudCallData.agents.filter(a=>a.contactCenterIdentityId===agent.contactCenterIdentityId&&a.accountId===context.accountId&&a.tenantId===context.tenantId&&a.enterpriseId===context.enterpriseId);
    if(seats.length!==1||agent.accountId!==context.accountId||agent.tenantId!==context.tenantId||agent.enterpriseId!==context.enterpriseId)return null;
    const tasks=CloudCallData.tasks.filter(t=>t.taskId===taskId&&t.callType==='预外呼'&&t.tenantId===context.tenantId&&t.enterpriseId===context.enterpriseId);
    if(tasks.length!==1)return null;
    let saved;try{saved=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(saved))return null;}catch(_){return null;}
    const matches=saved.filter(b=>b.tenantId===context.tenantId&&b.enterpriseId===context.enterpriseId).flatMap(batch=>batch.rows.filter(item=>item.id===itemId&&item.taskId===taskId&&item.method==='预外呼'&&!item.ownerId).map(item=>({task:tasks[0],batch,item})));
    if(matches.length!==1)return null;
    const match=matches[0];return structuredClone({...match,batch:{...match.batch,rows:[match.item]}});
  }
  function callSnapshot(call,remark){return {callId:call.callId,...CustomerBusiness.snapshot(call),...(window.RepeatPredictive?.callMetadata(call)||{}),result:call.result,at:call.endedAt,agentName:call.agentName,disposition:call.agentDisposition||'',dispositionAt:call.dispositionAt||'',processingStatus:call.processingStatus||'',remark:remark===undefined?call.dispositionRemark||'':remark,...(call.telephony?{telephony:structuredClone(call.telephony)}:{}),...(call.workbenchKind==='predictive'?{callSource:call.callSource,workbenchKind:call.workbenchKind,taskId:call.taskId,customerTaskItemId:call.customerTaskItemId,accountId:call.accountId,contactCenterIdentityId:call.contactCenterIdentityId,tenantId:call.tenantId,enterpriseId:call.enterpriseId,callee:call.callee,agentAnswerResult:call.agentAnswerResult,agentAnsweredAt:call.agentAnsweredAt}:{})};}
  function acceptTaskDemoResult(task,call){
    if(!guardLegacyTask(task))return false;
    if(!valid()||!manager()||!call.simulation||task.status!=='执行中'||call.taskId!==task.taskId)return false;
    const item=row(call.customerTaskItemId);if(!item||item.b.tenantId!==task.tenantId||item.b.enterpriseId!==task.enterpriseId||item.r.taskId!==task.taskId||item.r.activeCallId)return false;
    if(item.r.calls.some(c=>c.callId===call.callId))return true;
    item.r.calls.push(callSnapshot(call,'本地任务演示'));
    const answered=CallState.view(call).answered===true;
    item.r.followup=answered&&!['待继续跟进','需要再次联系','继续跟进'].includes(call.agentDisposition)&&(task.callType!=='预外呼'||window.CloudReportMetrics?.humanAnswer(call)===true)?'已完成':'待继续跟进';item.r.updatedAt=now();return commit();
  }
  function syncCall(call){
    if(call?.apiOrigin?.callMode==='predictive'||window.DccRuntime?.isManagedTask?.(call?.taskId)||window.DccRuntime?.workbenchRow?.(call?.customerTaskItemId)?.r.ledgerRecord===true)return window.DccRuntime?.syncWorkbenchCall?.(call)===true;
    if(!guardLegacyTask(call))return false;
    if(!call.customerTaskItemId)return call.workbenchKind!=='predictive';if(!load())return false;
    const b=batches.find(b=>b.tenantId===call.tenantId&&b.enterpriseId===call.enterpriseId&&b.rows.some(r=>r.id===call.customerTaskItemId)),r=b?.rows.find(r=>r.id===call.customerTaskItemId);
    if(r&&!guardLegacyTask(r.taskId,b))return false;
    if(!r)return false;const beforeRow=JSON.stringify(r),i=r.calls.findIndex(c=>c.callId===call.callId),active=r.activeCallId===call.callId;
    let receiving=false;
    if(call.workbenchKind==='predictive'){
      const agent=CloudCallData.agents.find(a=>a.contactCenterIdentityId===call.contactCenterIdentityId&&a.tenantId===call.tenantId&&a.enterpriseId===call.enterpriseId),linked=receivingItem(call.taskId,call.customerTaskItemId,agent);
      if(!linked||linked.batch.id!==b.id||!call.callId||call.callSource!=='NATIVE_WORKBENCH'||call.simulation!==true||call.callType!=='预外呼'||call.direction!=='呼出'||call.accountId!==ctx().accountId||call.tenantId!==ctx().tenantId||call.enterpriseId!==ctx().enterpriseId||call.callee!==linked.item.phone||(call.agentIdentityId&&call.agentIdentityId!==agent.contactCenterIdentityId))return false;
      if(Object.entries(CustomerBusiness.snapshot({...linked.item,tenantId:linked.batch.tenantId,enterpriseId:linked.batch.enterpriseId})).some(([field,value])=>CustomerBusiness.snapshot(call)[field]!==value))return false;
      if(i>=0&&['callSource','workbenchKind','taskId','customerTaskItemId','accountId','contactCenterIdentityId','tenantId','enterpriseId','callee'].some(field=>r.calls[i][field]!==call[field]))return false;
      if(i<0&&(r.activeCallId||r.followup==='已完成'))return false;
      receiving=true;
    }
    if(!active&&i<0&&!receiving)return false;
    const snapshot=callSnapshot(call);if(i<0)r.calls.push(snapshot);else r.calls[i]=snapshot;
    if(receiving&&i<0&&call.processingStatus!=='已完成')r.activeCallId=call.callId;
    // Late telephony calibration updates this call's snapshot, never a newer call or saved business follow-up.
    if((active||receiving&&i<0)&&call.processingStatus==='已完成'){
      const receivedAnswer=call.agentAnswerResult==='已接听'||(window.CloudReportMetrics?.timestamp(call.agentAnsweredAt)>0);
      const continueFollowup=['待继续跟进','需要再次联系','继续跟进'].includes(call.agentDisposition);
      r.followup=continueFollowup?'待继续跟进':'已完成';
      if(receiving&&continueFollowup)r.followupAssignment={ownerId:call.accountId,seatIdentityId:call.contactCenterIdentityId,originalTaskId:call.taskId,originCallId:call.callId,assignedAt:call.dispositionAt||now()};
      r.activeCallId='';
    }
    if(JSON.stringify(r)!==beforeRow)r.updatedAt=now();return commit();
  }
  function history(itemId){const item=row(itemId);if(!item)return;window.CustomerDirectory?.open(item.r.phone,item.b.tenantId,item.b.enterpriseId);}
  function sidebar(selectedId){const list=sortRowsForDisplay(mine());return '<aside class="seat-sidebar"><article class="panel-card"><div class="panel-header"><h2>分配给我的客户 · '+list.length+'</h2><button class="btn-link" onclick="CustomerTasks.open()">导入与分配</button></div><div class="seat-recent">'+(list.map(r=>'<button class="seat-recent-row" onclick="CustomerTasks.pick(\''+r.id+'\')"><span><strong>'+esc(r.name)+(r.id===selectedId?' · 已选择':'')+'</strong><small>'+esc(r.phone)+'</small><small>'+esc(r.batchName)+'</small></span><span>'+esc(r.followup)+'</span></button>').join('')||'<div class="seat-empty-recent">暂无其他待联系客户</div>')+'</div></article></aside>';}
  // The existing batch workflow also renders authorized template-batch projections.
  let selectedMechanism='LEGACY',selectedBatchKey='',batchMethodFilter='',batchAssignmentFilter='',destinationStatusFilter='',templatePreview=null,templateImport=false,templateImportMeta=null,templateImportBusy=false,templateFeedback=null;
  const templateMethodLabels={AI:'AI 外呼',PREDICTIVE:'预外呼',MANUAL:'人工外呼'};
  const flowCall=(method,...args)=>{try{const fn=window.BusinessFlowStore?.[method];return typeof fn==='function'?fn(...args):{status:'failed',message:'业务数据暂未就绪，请刷新后重试'};}catch(error){return {status:'failed',message:error.message};}};
  const flowLatest=c=>c?.versions?.find(v=>v.version===c.latestVersion)||c?.versions?.at(-1)||c;
  const rowCode=r=>r.businessCode||r.externalDocumentId||r.leadCode||'';
  const rowAssigned=r=>!!r.assignment;
  const flowText=ret=>'<p class="customer-followup-error" role="status">'+esc(ret?.message||'本次操作未完成')+'</p>';
  const flowFields=r=>r.fields||r.basic||{};
  const flowStatus=r=>r.currentNode?.type==='END'?'已完成':r.rounds?.some(q=>q.segments?.length)?'待继续跟进':'待联系';
  let templatePending=[];try{templatePending=JSON.parse(sessionStorage.getItem('customer-template-pending-v1')||'[]');if(!Array.isArray(templatePending))templatePending=[];}catch(_){}
  const batchContext=()=>[ctx().accountId,ctx().tenantId,ctx().enterpriseId].join('|');
  function saveTemplatePending(ret,kind,batchKey){if(ret.status==='unknown'&&ret.requestId&&!templatePending.some(r=>r.requestId===ret.requestId))templatePending.push({requestId:ret.requestId,kind,batchKey,context:batchContext()});try{sessionStorage.setItem('customer-template-pending-v1',JSON.stringify(templatePending));}catch(_){}}
  function pendingTemplateMarkup(){return templatePending.filter(p=>p.context===batchContext()).map(p=>'<div class="bf-note amber bf-pending"><span>'+esc(p.kind)+'结果待核，请先核对同次实际结果。</span><button class="btn" onclick="CustomerTasks.reconcileTemplate('+esc(JSON.stringify(p.requestId))+')">核对同次结果</button></div>').join('');}
  function batchFilters(){return {keyword,batchId:'',categoryId:businessFilter,destinationStatus:destinationStatusFilter};}
  function renderUnified(options={}){
    if(!valid())return ui.empty('请进入云联络中心');
    if(Object.hasOwn(options,'batchId')||Object.hasOwn(options,'batchKey')){
      const next=options.batchKey||options.batchId||'';
      const sameBatch=options.batchKey?options.batchKey===selectedBatchKey:(options.batchId||'')===selectedBatch;
      if(!sameBatch&&!options.preserveFilters){keyword='';status='';assignmentView=AppState.effectiveAccess().roleCode==='ADMIN'?'pending':'all';}
      selectedBatch=options.batchId||'';selectedBatchKey=options.batchKey||'';selectedMechanism=options.mechanism|| (selectedBatchKey?'TEMPLATE':'LEGACY');if(options.assignmentView)assignmentView=options.assignmentView;
    }else if(!options.preserveFilters){selectedBatch='';selectedBatchKey='';}
    if(selectedBatch||selectedBatchKey){
      const found=flowCall('templateBatchDetail',selectedBatchKey||selectedBatch);
      if(found.status!=='success')return '<section class="platform-page customer-task-page">'+ui.pageHeader('导入详情','', '<button class="btn" onclick="CustomerTasks.openList()">返回导入批次</button>')+ui.alert('warning','批次详情暂不可用',esc(found.message))+'</section>';
      const batch=found.data;selectedMechanism=batch.mechanism;selectedBatchKey=batch.batchKey;selectedBatch=batch.sourceBatchId||batch.batchId;
      if(batch.mechanism==='LEGACY'&&batch.sourceKind==='CUSTOMER_TASK_BATCH'&&AppState.effectiveAccess().roleCode!=='SUPER_ADMIN'&&batch.tenantId===ctx().tenantId){
        const original=find(batch.sourceBatchId||batch.batchId);if(original)return pendingTemplateMarkup()+detail(original);
      }
      return templateBatchDetail(batch);
    }
    const result=flowCall('queryBatches',batchFilters());
    if(result.status!=='success')return '<section class="platform-page customer-task-page">'+ui.pageHeader('导入与分配')+ui.alert('warning','导入批次暂时无法读取',esc(result.message))+'</section>';
    const choices=flowCall('categories'),categories=choices.status==='success'?choices.data:[];
    const methodAliases={MANUAL:['MANUAL','人工外呼'],PREDICTIVE:['PREDICTIVE','预外呼'],AI:['AI'],IVR:['IVR','IVR 外呼']};
    for(const b of result.data||[])for(const q of b.pendingRequests||[])saveTemplatePending({status:'unknown',requestId:q.requestId},q.kind==='assignMany'?'分配':'办理',b.batchKey);
    const bs=sorted((result.data||[]).filter(b=>!batchMethodFilter||(methodAliases[batchMethodFilter]||[batchMethodFilter]).some(key=>b.methodCounts?.[key]>0)).filter(b=>!batchAssignmentFilter||(batchAssignmentFilter==='pending'?b.assignmentCounts?.pending>0:b.assignmentCounts?.assigned>0)).map(b=>({...b,localUpdatedAt:b.updatedAt||b.createdAt||b.at})));
    return '<section class="platform-page customer-task-page" data-page="PAGE-11203" data-feature="FUNC-11213,FUNC-11214,FUNC-11217">'+ui.pageHeader('导入与分配',canImportCustomers()?'按批次导入名单、检查实际结果，再分配本租户执行责任。':'按有权范围查看批次、业务记录与跟进进度。')+pendingTemplateMarkup()+(templateFeedback?flowText(templateFeedback):'')+'<div class="filter-panel"><label class="field">批次名称<input id="customer-search" value="'+esc(keyword)+'" placeholder="请输入批次名称"></label><label class="field">业务类型<select id="customer-business-filter"><option value="">全部类型</option>'+categories.map(c=>'<option value="'+esc(c.categoryId)+'"'+(businessFilter===c.categoryId?' selected':'')+'>'+esc(flowLatest(c).name||c.name)+'</option>').join('')+'</select></label><label class="field">分配状态<select id="customer-batch-assignment"><option value="">全部状态</option><option value="pending"'+(batchAssignmentFilter==='pending'?' selected':'')+'>含待分配</option><option value="assigned"'+(batchAssignmentFilter==='assigned'?' selected':'')+'>含已分配</option></select></label><label class="field">门店目标状态<select id="customer-destination-filter"><option value="">全部目标状态</option>'+[['MATCHED','目标已定位'],['UNASSIGNED','待指派门店'],['PENDING','门店匹配待处理']].map(([v,t])=>'<option value="'+v+'"'+(destinationStatusFilter===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><label class="field">外呼方式<select id="customer-batch-method"><option value="">全部方式</option>'+[['MANUAL','人工外呼'],['PREDICTIVE','预外呼'],['AI','AI 外呼'],['IVR','IVR 外呼']].map(([v,t])=>'<option value="'+v+'"'+(batchMethodFilter===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><button class="btn btn-primary" onclick="CustomerTasks.unifiedQuery()">查询</button><button class="btn" onclick="CustomerTasks.unifiedReset()">重置</button></div><article class="panel-card"><div class="panel-header"><h2>导入批次</h2>'+(canImportCustomers()?'<button class="btn btn-primary" onclick="CustomerTasks.openNewImport()">导入客户名单</button>':'')+'</div>'+ui.table([{key:'name',label:'批次名称',render:(v,b)=>esc(v)+'<small class="table-sub">'+esc(b.partialVisibility?'本租户有权接续记录':b.mechanism==='TEMPLATE'?'模板业务批次':'原导入批次')+'</small>'},{key:'categoryName',label:'业务类型',render:(v,b)=>esc(v||b.businessTypeLabel||'未分类')},{key:'createdAt',label:'导入时间',render:(v,b)=>esc(v||b.at||'—')},{key:'assignmentCounts',label:'分配进度',render:v=>esc('记录 '+(v?.total||0)+' · 待分配 '+(v?.pending||0)+' · 已分配 '+(v?.assigned||0))},{key:'destinationCounts',label:'门店目标',render:(v,b)=>b.mechanism==='TEMPLATE'?esc('待指派 '+(v?.UNASSIGNED??v?.unassigned??0)+' · 匹配待处理 '+(v?.PENDING??v?.pending??0)):'—'},{key:'mechanism',label:'数据机制',render:v=>esc(v==='TEMPLATE'?'分类固定模板':'原查询与处理')},{key:'batchKey',label:'操作',render:(v,b)=>'<button class="btn-link" onclick="CustomerTasks.openBatchProjection('+esc(JSON.stringify(v))+')">查看导入详情</button>'}],bs,{emptyText:'暂无符合条件的导入批次',emptyDetail:canImportCustomers()?'可导入新名单，或调整筛选条件。':'当前身份暂无有权批次。'})+'</article></section>';
  }
  function openBatchProjection(batchKey,extra={}){const r=flowCall('templateBatchDetail',batchKey);if(r.status!=='success')return showToast(r.message,'warning');const b=r.data;const opts={batchKey:b.batchKey,batchId:b.sourceBatchId||b.batchId,mechanism:b.mechanism,...extra,refreshOnClose:true};return RouteRuntime.snapshot()?.key==='customer-tasks'&&RouteRuntime.snapshot()?.options?.batchKey===b.batchKey?navigateTo('customer-tasks',opts):RouteRuntime.openSecondary('customer-tasks',opts);}
  function openUnified(batchId){const opts={batchId:batchId||'',mechanism:'LEGACY',refreshOnClose:true};return RouteRuntime.snapshot()?.key==='customer-tasks'&&(RouteRuntime.snapshot()?.options?.batchId||'')===(batchId||'')?navigateTo('customer-tasks',opts):RouteRuntime.openSecondary('customer-tasks',opts);}
  function openList(){selectedBatch='';selectedBatchKey='';return navigateTo('customer-tasks',{batchId:'',batchKey:'',preserveFilters:true});}
  function unifiedQuery(){keyword=document.getElementById('customer-search')?.value.trim()||'';status=document.getElementById('customer-status')?.value||'';if(!selectedBatch&&!selectedBatchKey){businessFilter=document.getElementById('customer-business-filter')?.value||'';batchMethodFilter=document.getElementById('customer-batch-method')?.value||'';batchAssignmentFilter=document.getElementById('customer-batch-assignment')?.value||'';destinationStatusFilter=document.getElementById('customer-destination-filter')?.value||'';}navigateTo('customer-tasks',{batchId:selectedBatch,batchKey:selectedBatchKey,mechanism:selectedMechanism,preserveFilters:true});}
  function unifiedReset(){keyword='';status='';businessFilter='';batchMethodFilter='';batchAssignmentFilter='';destinationStatusFilter='';navigateTo('customer-tasks',{batchId:selectedBatch,batchKey:selectedBatchKey,mechanism:selectedMechanism,preserveFilters:true});}
  function unifiedAssignmentView(view){if(!['pending','assigned','all'].includes(view))return;assignmentView=view;navigateTo('customer-tasks',{batchId:selectedBatch,batchKey:selectedBatchKey,mechanism:selectedMechanism,preserveFilters:true});}
  function templateBatchDetail(b){
    for(const q of b.pendingRequests||[])saveTemplatePending({status:'unknown',requestId:q.requestId},q.kind==='assignMany'?'分配':'办理',b.batchKey);
    b.rows=(b.rows||[]).map(row=>({...row,code:row.code||b.records?.find(record=>record.recordId===row.recordId)?.businessCode||''}));
    const records=b.records||[],rs=records.filter(r=>(assignmentView==='all'||(assignmentView==='assigned'?rowAssigned(r):!rowAssigned(r)))&&(!keyword||[rowCode(r),flowFields(r).name,flowFields(r).phone].join(' ').includes(keyword))&&(!status||flowStatus(r)===status));
    const manage=AppState.effectiveAccess().roleCode==='ADMIN',template=b.mechanism==='TEMPLATE';
    const counts={pending:records.filter(r=>!rowAssigned(r)).length,assigned:records.filter(rowAssigned).length,all:records.length};
    return '<section class="platform-page customer-task-page" data-page="PAGE-11203">'+ui.pageHeader(b.name,(b.categoryName||'业务数据')+' · 有权记录 '+records.length,'<button class="btn" onclick="CustomerTasks.viewBatchBusinessData()">查看本批业务数据</button> <button class="btn" onclick="RouteRuntime.back({fallback:\'customer-tasks\'})">返回</button>')+(b.partialVisibility?'<div class="bf-note amber">仅显示本租户当前负责或有权历史子集；原批次其他记录及私有资料不在本次范围。</div>':'')+pendingTemplateMarkup()+(templateFeedback?flowText(templateFeedback):'')+'<div class="customer-status-tabs" role="group" aria-label="客户分配状态">'+[['pending','待分配'],['assigned','已分配'],['all','全部客户']].map(([v,t])=>'<button class="btn '+(assignmentView===v?'btn-primary':'')+'" aria-pressed="'+(assignmentView===v)+'" onclick="CustomerTasks.setAssignmentView(\''+v+'\')">'+t+' · '+counts[v]+'</button>').join('')+'</div><div class="filter-panel"><label class="field">客户<input id="customer-search" value="'+esc(keyword)+'" placeholder="称呼、号码或业务编码"></label><label class="field">跟进状态<select id="customer-status"><option value="">全部</option>'+['待联系','待继续跟进','已完成'].map(v=>'<option'+(status===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label><button class="btn btn-primary" onclick="CustomerTasks.unifiedQuery()">查询</button><button class="btn" onclick="CustomerTasks.unifiedReset()">重置</button></div><article class="panel-card"><div class="panel-header"><h2>业务记录名单</h2></div>'+(manage&&template&&assignmentView!=='assigned'?'<div class="customer-assignment-toolbar"><button class="btn btn-primary" onclick="CustomerTasks.assignTemplateSelected()">分配客户</button><span id="customer-selected-count" aria-live="polite">已选择 0 位</span><button id="customer-clear-selection" class="btn-link" disabled onclick="CustomerTasks.selectTemplateAll(false)">取消选择</button></div>':'')+ui.table([...(manage&&template&&assignmentView!=='assigned'?[{key:'recordId',label:'选择',width:'70px',headerRender:()=>'<label><input id="customer-select-all" type="checkbox" aria-label="全选当前可分配记录" onchange="CustomerTasks.selectTemplateAll(this.checked)"> 全选</label>',render:(v,r)=>'<input type="checkbox" name="template-customer-row" value="'+esc(v)+'" aria-label="选择'+esc(flowFields(r).name||rowCode(r))+'" onchange="CustomerTasks.updateTemplateSelection()"'+(r.permissions?.assign&&!rowAssigned(r)?'':' disabled')+'>'}]:[]),{key:'fields',label:'客户称呼',render:(_,r)=>esc(flowFields(r).name||'—')},{key:'fields',label:'客户号码',render:(_,r)=>esc(flowFields(r).phone||'—')},{key:'businessCode',label:b.codeLabel||records[0]?.categorySnapshot?.codeLabel||'业务编码',render:(_,r)=>esc(rowCode(r))},{key:'assignment',label:'外呼方式',render:v=>esc(templateMethodLabels[v?.method]||v?.method||'待分配')},{key:'assignment',label:'分配对象',render:v=>esc(v?.name||v?.resourceId||'待分配')},{key:'currentNode',label:'模板节点 / 查看范围',render:(v,r)=>esc(v?.name||r.scopeLabel||'原查询与处理')},{key:'execution',label:'执行与结果',render:(_,r)=>{const seg=r.rounds?.flatMap(q=>q.segments||[]).at(-1);return esc(r.viewIdentity==='history'?'转出截止前历史':seg?(seg.ended?'已结束':'执行中')+' · '+(seg.saved?'结果已保存':'结果待保存'):'尚未主动启动');}},{key:'recordId',label:'操作',render:(v,r)=>'<button class="btn-link" onclick="CustomerTasks.openBatchRecord('+esc(JSON.stringify(v))+')">查看业务数据</button>'+(manage&&template&&rowAssigned(r)&&r.permissions?.assign?' <button class="btn-link" onclick="CustomerTasks.assignTemplateSelected('+esc(JSON.stringify(v))+')">重新分配</button>':'')+(!r.permissions?.assign&&manage&&template?'<small class="table-sub">'+esc(r.reasons?.assign||'当前范围只读')+'</small>':'')}],rs,{emptyText:'当前条件下暂无业务记录'})+'</article>'+((b.rows||[]).length?'<details class="technical-details"><summary>导入逐行实际结果 · '+b.rows.length+' 行</summary>'+ui.table([{key:'index',label:'行',render:v=>esc(Number(v)+1)},{key:'code',label:b.codeLabel||'业务编码'},{key:'status',label:'实际结果',render:v=>esc(({success:'成功',duplicate:'重复',failed:'失败',unknown:'待核'})[v]||v)},{key:'message',label:'说明'}],b.rows)+'</details>':'')+'</section>';
  }
  function updateTemplateSelection(){const all=[...document.querySelectorAll('[name="template-customer-row"]')].filter(el=>!el.disabled),checked=all.filter(el=>el.checked),control=document.getElementById('customer-select-all'),counter=document.getElementById('customer-selected-count'),clear=document.getElementById('customer-clear-selection');if(control){control.checked=all.length>0&&checked.length===all.length;control.indeterminate=checked.length>0&&checked.length<all.length;control.disabled=!all.length;}if(counter)counter.textContent='已选择 '+checked.length+' 位';if(clear)clear.disabled=!checked.length;}
  function selectTemplateAll(value){document.querySelectorAll('[name="template-customer-row"]').forEach(el=>{if(!el.disabled)el.checked=!!value;});updateTemplateSelection();}
  function currentBatchContext(){return {batchKey:selectedBatchKey,batchId:selectedBatch,mechanism:selectedMechanism,keyword,status,assignmentView,businessFilter,batchMethodFilter,batchAssignmentFilter,destinationStatusFilter,scroll:document.getElementById('page-content')?.scrollTop||0};}
  function restoreBatchContext(state){if(!state)return openList();({keyword='',status='',assignmentView='pending',businessFilter='',batchMethodFilter='',batchAssignmentFilter='',destinationStatusFilter=''}=state);selectedBatchKey=state.batchKey||'';selectedBatch=state.batchId||'';selectedMechanism=state.mechanism||'TEMPLATE';navigateTo('customer-tasks',{batchKey:selectedBatchKey,batchId:selectedBatch,mechanism:selectedMechanism,preserveFilters:true});requestAnimationFrame(()=>{const host=document.getElementById('page-content');if(host)host.scrollTop=state.scroll||0;});}
  function openBatchRecord(recordId,batchKey){
    const sourceKey=batchKey||selectedBatchKey||selectedBatch;
    const ret=flowCall('batchRecords',sourceKey);if(ret.status!=='success')return showToast(ret.message,'warning');
    const record=ret.data.records?.find(r=>r.recordId===recordId);if(!record)return showToast('当前身份已无权查看该记录','warning');
    if(record.mechanism==='LEGACY'){
      if(AppState.effectiveAccess().roleCode!=='SUPER_ADMIN'&&record.legacyRef?.batchId)return openUnified(record.legacyRef.batchId);
      if(AppState.effectiveAccess().roleCode!=='SUPER_ADMIN'&&record.legacyRef?.brandId&&record.legacyRef?.leadCode)return window.Pages['brand-leads']?.open(record.legacyRef.brandId,record.legacyRef.leadCode);
      return ui.openLayer('batch-legacy-record','<div class="layer-header"><h2>原业务资料 · 只读</h2><button aria-label="关闭" onclick="PlatformUI.closeLayer(\'batch-legacy-record\')">×</button></div><div class="layer-body"><div class="bf-note">保留原记录身份与处理机制，未建立新模板实例。</div><dl class="bf-facts">'+Object.entries(flowFields(record)).map(([key,value])=>'<div><dt>'+esc({name:'客户称呼',phone:'客户号码',note:'联系备注'}[key]||key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl></div>','small');
    }
    const routeOptions=RouteRuntime.snapshot()?.options||{},selected=currentBatchContext();
    const origin=routeOptions.batchKey===sourceKey&&routeOptions.originBatch?.batchKey===ret.data.batchKey?routeOptions.originBatch:selected.batchKey===ret.data.batchKey?selected:{batchKey:ret.data.batchKey,batchId:ret.data.sourceBatchId||ret.data.batchId,mechanism:ret.data.mechanism,keyword:'',status:'',assignmentView:'all',businessFilter:'',batchMethodFilter:'',batchAssignmentFilter:'',scroll:0};
    window.BusinessFlow?.open(recordId,{originBatch:origin});
  }
  function viewBatchBusinessData(){navigateTo('business-records',{batchKey:selectedBatchKey||selectedBatch,originBatch:currentBatchContext()});}
  function openUnifiedImport(){
    if(!canImportCustomers())return showToast('当前身份没有导入资格','warning');
    if(templatePending.some(p=>p.context===batchContext()&&p.kind==='导入'))return showToast('此前导入结果待核，请先核对同次实际结果','warning');
    const ret=flowCall('categories');if(ret.status!=='success')return showToast(ret.message,'error');
    templateImport=true;templatePreview=null;templateImportBusy=false;templateImportMeta={categories:ret.data||[],requestId:'BATCH-IMPORT-'+id(),context:batchContext(),unknown:false};
    ui.openLayer('customer-import','<div class="layer-header"><h2>导入客户名单</h2><button aria-label="关闭" onclick="PlatformUI.closeLayer(\'customer-import\')">×</button></div><div class="layer-body customer-import-body"><div class="customer-import-steps"><strong>1 填写名单</strong><span>→</span><span>2 检查数据</span><span>→</span><span>3 导入后分配</span></div><div class="customer-import-basics"><label class="field"><span>业务类型 <em>*</em></span><select id="customer-import-business-type" onchange="CustomerTasks.templateTypeChanged()"><option value="">请选择业务类型</option>'+templateImportMeta.categories.map(c=>'<option value="'+esc(c.categoryId)+'">'+esc(flowLatest(c).name||c.name)+'</option>').join('')+'</select></label><label class="field customer-import-name"><span>批次名称 <em>*</em></span><input id="customer-batch-name" maxlength="50" placeholder="例如：本周试驾邀约" oninput="CustomerTasks.invalidateTemplatePreview()"></label></div><section class="customer-import-section"><div class="customer-import-heading"><h3>准备客户名单</h3><button class="btn" onclick="CustomerTasks.fillTemplateSample()">填入示例</button></div><div class="customer-import-upload"><label for="customer-import-file" class="btn">选择 CSV 文件</label><input id="customer-import-file" type="file" hidden accept=".csv,text/csv" onchange="CustomerTasks.readTemplateFile(this.files[0])"><span id="customer-import-filename">未选择文件 · UTF-8 格式，最大 1 MB</span></div><div id="customer-import-schema"></div><label class="field"><span>粘贴或编辑名单 '+ui.help('按字段说明填写；可带表头，每批最多2000行。业务编码按文本保留前导零。同手机号不同编码分别保留，同品牌同分类同码会明确返回重复。')+'</span><textarea id="customer-import-text" rows="6" oninput="CustomerTasks.invalidateTemplatePreview()" placeholder="请选择业务类型后填写名单"></textarea></label></section><div id="customer-import-preview" aria-live="polite"></div><details class="bf-simulation"><summary>Mock：本次导入响应</summary><select id="customer-template-outcome"><option value="success">明确成功</option><option value="fail">明确失败</option><option value="unknown-committed">响应未知，实际已保存</option><option value="unknown-uncommitted">响应未知，实际未保存</option><option value="unknown-pending">响应未知，实际仍待核</option></select></details><p id="customer-template-feedback" role="status"></p></div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer(\'customer-import\')">取消</button><button class="btn" onclick="CustomerTasks.previewTemplateImport()">检查名单</button><button class="btn btn-primary" id="customer-import-confirm" disabled onclick="CustomerTasks.confirmTemplateImport()">确认导入</button></div>','large');
    templateTypeChanged();
  }
  function importCategoryMeta(){const cid=document.getElementById('customer-import-business-type')?.value;return flowLatest(templateImportMeta?.categories.find(c=>c.categoryId===cid));}
  function templateImportColumns(){const meta=importCategoryMeta(),fs=meta?.importSchema||meta?.fields||[],base=['name','phone','note'].flatMap(key=>fs.filter(f=>f.key===key));return [...base,{key:'code',label:meta?.codeLabel||'业务编码',type:'text',required:true},...fs.filter(f=>!['name','phone','note'].includes(f.key))];}
  function templateTypeChanged(){invalidateTemplatePreview();const meta=importCategoryMeta(),columns=templateImportColumns(),host=document.getElementById('customer-import-schema');if(host)host.innerHTML='<table class="customer-import-guide"><thead><tr>'+columns.map(c=>'<th>'+esc(c.label)+(c.required?' <em>*</em>':'（选填）')+'</th>').join('')+'</tr></thead><tbody><tr>'+columns.map(c=>'<td>'+esc(c.key==='code'?'文本保留原值、前导零':c.type==='phone'?'手机号或带区号固定电话':'按'+(c.type||'text')+'字段填写')+'</td>').join('')+'</tr></tbody></table><p class="table-sub">'+(meta?'分类版本 v'+esc(meta.version)+' · 主模板 '+esc(meta.main?.templateId||'未配置')+(meta.main?'':'；请先补齐主模板再导入。'):'请选择业务类型')+'</p>';const input=document.getElementById('customer-import-text');if(input)input.placeholder=columns.map(c=>c.label).join(',');}
  function invalidateTemplatePreview(){if(templateImportMeta?.unknown||templateImportBusy)return;templatePreview=null;importRevision++;const host=document.getElementById('customer-import-preview'),button=document.getElementById('customer-import-confirm');if(host)host.innerHTML='';if(button)button.disabled=true;}
  function fillTemplateSample(){const el=document.getElementById('customer-import-text'),meta=importCategoryMeta(),cid=document.getElementById('customer-import-business-type')?.value;if(!el||!meta)return showToast('请先选择业务类型','warning');if(el.value.trim())return showToast('请先清空名单，再填入示例，以免覆盖已填写内容','warning');const canonical=cid==='CAT-LEAD'?'lead':cid==='CAT-ACTIVITY'?'activity':cid,base=window.CustomerImportSamples?.[canonical]||window.CustomerImportSamples?.lead;if(!base?.rows?.length)return showToast('当前分类暂无示例数据','warning');const columns=templateImportColumns(),csv=v=>/[,"\r\n]/.test(String(v??''))?'"'+String(v??'').replace(/"/g,'""')+'"':String(v??'');el.value=columns.map(c=>csv(c.label)).join(',')+'\n'+base.rows.map((r,i)=>columns.map(c=>csv(c.key==='code'?(meta.prefix||cid)+'-'+String(i+1).padStart(4,'0'):r[c.key]??'')).join(',')).join('\n');const name=document.getElementById('customer-batch-name');if(name&&!name.value.trim())name.value=base.name;invalidateTemplatePreview();}
  async function readTemplateFile(file){if(!file||!canImportCustomers()||templateImportBusy||templateImportMeta?.unknown)return;if(file.size>1024*1024)return showToast('文件不能超过1MB','error');if(!/\.csv$/i.test(file.name))return showToast('请将Excel另存为CSV后导入','error');const guard=templateImportMeta,revision=++importRevision;try{const text=await file.text();if(guard!==templateImportMeta||guard.context!==batchContext()||revision!==importRevision||guard.unknown||templateImportBusy)return;const input=document.getElementById('customer-import-text');if(input)input.value=text;const label=document.getElementById('customer-import-filename');if(label)label.textContent=file.name;invalidateTemplatePreview();}catch(_){showToast('文件读取失败，请重新选择，原填写已保留','error');}}
  function prepareTemplateImport(){const categoryId=document.getElementById('customer-import-business-type')?.value,meta=importCategoryMeta(),name=document.getElementById('customer-batch-name')?.value.trim(),text=document.getElementById('customer-import-text')?.value||'';if(!meta)throw Error('请选择业务类型');if(!name||name.length>50)throw Error('请填写50字以内的批次名称');const raw=parse(text),columns=templateImportColumns();if(!raw.length||raw.length>2001)throw Error('每次导入1至2000行');let cols=columns;const aliases={name:['客户称呼','客户姓名','姓名','联系人'],phone:['客户号码','联系电话','手机号'],note:['联系备注','备注']};if(columns.some(c=>c.label===raw[0][0]?.trim())||aliases.name.includes(raw[0][0]?.trim())){const header=raw.shift().map(v=>v.trim());cols=header.map(label=>columns.find(c=>c.label===label||c.key===label||aliases[c.key]?.includes(label)));if(cols.some(c=>!c)||new Set(cols.map(c=>c.key)).size!==cols.length)throw Error('表头无法识别或重复，请按字段说明填写');}if(!raw.length||raw.length>2000)throw Error('每次导入1至2000行');const rows=raw.map((cells,index)=>{if(cells.length>cols.length)throw Error('第'+(index+1)+'行列数超出字段说明');const fields={};let code='';cols.forEach((c,i)=>{const value=String(cells[i]??'').trim();if(c.key==='code')code=value;else fields[c.key]=value;});return {code,fields};});return {name,text,categoryId,categoryVersion:meta.version,rows};}
  function previewTemplateImport(){if(templateImportBusy||templateImportMeta?.unknown)return;invalidateTemplatePreview();try{const input=prepareTemplateImport(),ret=flowCall('previewImport',input);if(ret.status!=='success')throw Error(ret.message);templatePreview={...input,data:ret.data};const host=document.getElementById('customer-import-preview');if(host)host.innerHTML='<p>'+esc(input.name)+' · 校验可接收 '+ret.data.counts.success+' 行，重复 '+ret.data.counts.duplicate+' 行，错误 '+ret.data.counts.failed+' 行。尚未提交导入。</p>'+ui.table([{key:'index',label:'行',render:v=>esc(Number(v)+1)},{key:'code',label:importCategoryMeta().codeLabel},{key:'status',label:'校验结论',render:v=>esc(({success:'校验可接收',duplicate:'重复',failed:'错误',unknown:'待核'})[v]||v)},{key:'message',label:'说明'}],ret.data.rows.slice(0,30));document.getElementById('customer-import-confirm').disabled=!ret.data.rows.length;}catch(error){showToast(error.message,'error');}}
  function lockTemplateImport(unknown=false){document.querySelectorAll('#customer-import .layer-body input,#customer-import .layer-body textarea,#customer-import .layer-body select,#customer-import .layer-body button,#customer-import .layer-footer button').forEach(el=>{el.disabled=true;});if(unknown){const footer=document.querySelector('#customer-import .layer-footer');footer.innerHTML='<button class="btn" onclick="PlatformUI.closeLayer(\'customer-import\')">关闭</button><button class="btn btn-primary" onclick="CustomerTasks.reconcileTemplate('+esc(JSON.stringify(templateImportMeta.requestId))+')">核对同次结果</button>';}}
  function confirmTemplateImport(){if(!templatePreview||templateImportBusy||templateImportMeta?.unknown)return;try{const input=prepareTemplateImport();if(input.text!==templatePreview.text||input.name!==templatePreview.name||input.categoryId!==templatePreview.categoryId||templateImportMeta.context!==batchContext())throw Error('名单或工作范围已变化，请重新检查');templateImportBusy=true;lockTemplateImport();const outcome=document.getElementById('customer-template-outcome')?.value||'success',ret=flowCall('importRecords',input,{requestId:templateImportMeta.requestId,outcome});templateImportBusy=false;templateFeedback=ret;if(ret.status==='success'){ui.closeLayer('customer-import');templateImport=false;templatePreview=null;openBatchProjection(ret.data.batchKey||ret.data.batchId,{assignmentView:'all'});showToast('导入实际结果已保存，可在本批次核对并分配','success');}else if(ret.status==='unknown'){templateImportMeta.unknown=true;saveTemplatePending(ret,'导入','');lockTemplateImport(true);const feedback=document.getElementById('customer-template-feedback');if(feedback)feedback.textContent=ret.message;}else{templateImportMeta.requestId='BATCH-IMPORT-'+id();document.querySelectorAll('#customer-import input,#customer-import textarea,#customer-import select,#customer-import button').forEach(el=>{el.disabled=false;});const feedback=document.getElementById('customer-template-feedback');if(feedback)feedback.textContent=ret.message;}}catch(error){templateImportBusy=false;showToast(error.message,'warning');}}
  function reconcileTemplate(requestId){const ret=flowCall('reconcile',requestId);templateFeedback=ret;if(['success','failed'].includes(ret.data?.status)){const previous=templatePending.find(p=>p.requestId===requestId);templatePending=templatePending.filter(p=>p.requestId!==requestId);try{sessionStorage.setItem('customer-template-pending-v1',JSON.stringify(templatePending));}catch(_){}if(templateImportMeta?.requestId===requestId)ui.closeLayer('customer-import');if(assignment?.requestId===requestId)ui.closeLayer('customer-assign');if(ret.data.status==='success'&&ret.data.result?.batchId)return openBatchProjection(ret.data.result.batchKey||ret.data.result.batchId,{assignmentView:'all'});if(previous?.batchKey)return openBatchProjection(previous.batchKey,{preserveFilters:true});}const host=document.getElementById('customer-template-feedback')||document.getElementById('template-assignment-feedback');if(host)host.textContent=ret.message;else RouteRuntime.refreshCurrent();}
  function assignTemplateSelected(singleId){const ids=singleId?[singleId]:[...document.querySelectorAll('[name="template-customer-row"]:checked')].map(el=>el.value);if(!ids.length)return showToast('请先勾选需要分配的客户','warning');const records=ids.map(recordId=>flowCall('detail',recordId));if(records.some(r=>r.status!=='success'))return showToast(records.find(r=>r.status!=='success').message,'warning');const choices=ids.map(recordId=>flowCall('assignmentTargets',recordId));if(choices.some(r=>r.status!=='success'))return showToast(choices.find(r=>r.status!=='success').message,'warning');const pool=(choices[0].data.seats||[]).map(r=>({...r,type:'SEAT',method:r.method||'MANUAL'})).concat((choices[0].data.tasks||[]).map(r=>({...r,type:'TASK'}))).filter(r=>choices.every(c=>[...(c.data.seats||[]),...(c.data.tasks||[])].some(candidate=>candidate.resourceId===r.resourceId)));assignment={mechanism:'TEMPLATE',ids,batchKey:selectedBatchKey,context:batchContext(),requestId:'BATCH-ASSIGN-'+id(),records:records.map(r=>r.data),pool,busy:false,unknown:false};ui.openLayer('customer-assign','<div class="layer-header"><h2>分配客户</h2><button aria-label="关闭" onclick="PlatformUI.closeLayer(\'customer-assign\')">×</button></div><div class="layer-body customer-import-body"><strong>已选择 '+ids.length+' 位客户</strong><p class="table-sub">全部记录同次核对后保存；仅安排本租户责任，不自动启动呼叫。</p><label class="field"><span>外呼方式 *</span><select id="template-customer-method" onchange="CustomerTasks.templateAssignmentTarget()"><option value="">请选择外呼方式</option>'+[...new Set(pool.map(r=>r.method))].map(m=>'<option value="'+esc(m)+'">'+esc(templateMethodLabels[m]||m)+'</option>').join('')+'</select></label><div id="template-customer-target">选择外呼方式后，设置共同合法坐席或任务。</div>'+(!pool.length?'<p>所选记录暂无共同可用资源。请核对当前节点允许方式、租户资源及分配资格。</p>':'')+'<details class="bf-simulation"><summary>Mock：本次分配响应</summary><select id="template-assignment-outcome"><option value="success">明确成功</option><option value="fail">明确失败</option><option value="unknown-committed">响应未知，实际已保存</option><option value="unknown-uncommitted">响应未知，实际未保存</option><option value="unknown-pending">响应未知，实际仍待核</option></select></details><div id="template-assignment-feedback" role="status"></div></div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer(\'customer-assign\')">取消</button><button class="btn btn-primary" onclick="CustomerTasks.confirmTemplateAssignment()">确认分配</button></div>','small');}
  function templateAssignmentTarget(){const method=document.getElementById('template-customer-method')?.value,host=document.getElementById('template-customer-target'),options=assignment?.pool.filter(r=>r.method===method)||[];if(host)host.innerHTML='<label class="field"><span>'+(method==='MANUAL'?'分配坐席':'外呼任务')+' *</span><select id="template-customer-resource"><option value="">请选择合法资源</option>'+options.map(r=>'<option value="'+esc(r.resourceId)+'">'+esc(r.name||r.resourceId)+'</option>').join('')+'</select></label>'+(options.length?'':'<p>当前方式暂无所选记录共同可用资源，不能提交分配。</p>');}
  function confirmTemplateAssignment(){if(!assignment||assignment.mechanism!=='TEMPLATE'||assignment.busy||assignment.unknown)return;if(assignment.context!==batchContext())return showToast('工作范围已变化，请重新选择客户','warning');const resourceId=document.getElementById('template-customer-resource')?.value,target=assignment.pool.find(r=>r.resourceId===resourceId);if(!target)return showToast('请选择所选记录共同可用的合法资源','warning');assignment.busy=true;document.querySelectorAll('#customer-assign input,#customer-assign select,#customer-assign button').forEach(el=>el.disabled=true);const ret=flowCall('assignMany',assignment.ids,{type:target.type,resourceId},{requestId:assignment.requestId,expectedRevisions:Object.fromEntries(assignment.records.map(r=>[r.recordId,r.revision])),outcome:document.getElementById('template-assignment-outcome')?.value||'success'});assignment.busy=false;templateFeedback=ret;if(ret.status==='success'){const key=assignment.batchKey;assignment=null;ui.closeLayer('customer-assign');openBatchProjection(key,{preserveFilters:true});showToast('所选客户分配已同次保存','success');}else{const host=document.getElementById('template-assignment-feedback');if(host)host.innerHTML=flowText(ret)+(ret.data?.rows?ui.table([{key:'recordId',label:'记录'},{key:'message',label:'原因'}],ret.data.rows):'');if(ret.status==='unknown'){assignment.unknown=true;saveTemplatePending(ret,'分配',assignment.batchKey);document.querySelector('#customer-assign .layer-footer').innerHTML='<button class="btn" onclick="PlatformUI.closeLayer(\'customer-assign\')">关闭</button><button class="btn btn-primary" onclick="CustomerTasks.reconcileTemplate('+esc(JSON.stringify(ret.requestId))+')">核对同次结果</button>';}else{assignment.requestId='BATCH-ASSIGN-'+id();document.querySelectorAll('#customer-assign input,#customer-assign select,#customer-assign button').forEach(el=>el.disabled=false);}}}

  window.CustomerTasks={openNewImport,canImportCustomers,canImportToTask,render,open,owners,prepare,importDialog,readFile,previewImport,confirmImport,assign,assignSelected,canCall,mine,pick,row,claim,syncCall,history,sidebar,query(){businessFilter=document.getElementById('customer-business-filter')?.value||'';keyword=document.getElementById('customer-search')?.value.trim()||'';status=document.getElementById('customer-status')?.value||'';navigateTo('customer-tasks',{batchId:selectedBatch});},reset(){keyword='';status='';businessFilter='';navigateTo('customer-tasks',{batchId:selectedBatch});}};
  Object.assign(window.CustomerTasks,{selectAll,updateSelection,releaseUnstartedTask,pendingForTask,validateTaskSelection,attachToNewTask,candidateDetails,setAssignmentView,candidates,fillSample,invalidatePreview,importTypeChanged,assignmentTarget,confirmAssignment,taskOptions,taskCustomers,acceptTaskDemoResult});
  Object.assign(window.CustomerTasks,{reportSnapshot,receivingItem,taskExecutionCustomers,rowUpdatedTime,sortRowsForDisplay,callBlockedReason,prepareApiImportBatch,commitApiImportBatch,rollbackApiImportBatch});
  Object.assign(window.CustomerTasks,{prepareWizardImportReservation,commitWizardImportReservation,rollbackWizardImportReservation,prepareTaskAttachment,commitTaskAttachment,rollbackTaskAttachment,commitImportBatch,rollbackImportBatch,missingTaskRecoverable,recoverMissingTask});
  Object.assign(window.CustomerTasks,{render:renderUnified,open:openUnified,openNewImport:openUnifiedImport,openBatchProjection,openList,unifiedQuery,unifiedReset,query:unifiedQuery,reset:unifiedReset,setAssignmentView:unifiedAssignmentView,updateTemplateSelection,selectTemplateAll,currentBatchContext,restoreBatchContext,openBatchRecord,viewBatchBusinessData,templateTypeChanged,invalidateTemplatePreview,fillTemplateSample,readTemplateFile,previewTemplateImport,confirmTemplateImport,reconcileTemplate,assignTemplateSelected,templateAssignmentTarget,confirmTemplateAssignment});
  Pages['legacy-customer-tasks']={render:renderUnified,
    captureNavigationState(){return {...currentBatchContext(),selectedBatch,selectedBatchKey,selectedMechanism,assignment};},
    restoreNavigationState(state){if(state){selectedBatch=state.selectedBatch||state.batchId||'';selectedBatchKey=state.selectedBatchKey||state.batchKey||'';selectedMechanism=state.selectedMechanism||state.mechanism||'LEGACY';({keyword='',status='',assignmentView='pending',businessFilter='',batchMethodFilter='',batchAssignmentFilter='',destinationStatusFilter='',assignment}=state);}},
    init(){updateTemplateSelection();}
  };
  Pages['customer-tasks']=Pages['legacy-customer-tasks'];
})();
