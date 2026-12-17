/** v1.2.0 local demonstration ledger. Identity is brandId + leadCode. */
(function () {
  'use strict';
  const KEY = 'brand-lead-ledger-v120';
  const clone = value => JSON.parse(JSON.stringify(value));
  let ledger;
  function load() {
    if (ledger) return ledger;
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try { ledger = JSON.parse(raw); if (ledger.schema !== 1 || !['brands','bindings','leads'].every(key => Array.isArray(ledger[key]))) throw Error(); }
      catch (_) { ledger = undefined; throw Error('线索数据加载失败，请检查本版模拟数据'); }
    } else { ledger = BrandLeadMock.create(); localStorage.setItem(KEY, JSON.stringify(ledger)); }
    return ledger;
  }
  function syncTenantIdentity() {
    const rows = load().bindings;
    (window.CloudCallData?.tenants || []).forEach(t => {
      const b = rows.find(row => row.tenantId === t.tenantId);
      if (b?.known && b.brandId && ['HQ','STORE'].includes(b.kind)) {
        t.organizationScope = b.kind === 'HQ' ? 'HEADQUARTERS' : 'STORE';
        t.organizationLabel = b.kind === 'HQ' ? '总部' : '门店';
      }
    });
  }
  document.addEventListener('DOMContentLoaded', () => {try {syncTenantIdentity();} catch (_) { /* Page displays explicit ledger load failure. */ }});
  window.addEventListener('cloudcall:datachange', () => {try {syncTenantIdentity();} catch (_) {}});
  function write(next) { localStorage.setItem(KEY, JSON.stringify(next)); ledger = next; syncTenantIdentity(); window.dispatchEvent(new CustomEvent('brand-leads:change')); }
  function mutate(action) { const next = clone(fresh()); const result = action(next); write(next); return clone(result ?? true); }
  // Management identity and its brand binding share one atomic localStorage record.
  // A known stale editor must refresh instead of replacing another tab's identity.
  function managementValue(rows) {
    if (!Object.hasOwn(rows,'management')) return null;
    const value=rows.management;
    if (!value || value.version!==2 || !['accounts','memberships','tenants'].every(key=>Array.isArray(value[key]))) throw Error('管理资料无法可靠恢复，请先恢复原记录');
    return value;
  }
  function managementSnapshot() { return clone(managementValue(fresh())); }
  function commitManagement(snapshot, options = {}) {
    const next = clone(fresh());
    if (JSON.stringify(managementValue(next)) !== options.expectedToken) throw Error('租户或账号资料已在其他页面更新，请刷新后重新打开表单');
    const association = options.association;
    if (association) {
      requireSuper();
      const target = snapshot.tenants.find(t => t.tenantId === association.tenantId);
      if (!target || window.CloudCallRuntime?.tenant(target.tenantId)) throw Error('创建对象已存在，请刷新后重新打开表单');
      if (!next.brands.some(b => b.brandId === association.brandId) || !['HQ','STORE'].includes(association.kind)) throw Error('请选择本平台品牌及总部/门店身份');
      if (target.organizationScope !== (association.kind === 'HQ' ? 'HEADQUARTERS' : 'STORE')) throw Error('租户类型与品牌身份不一致，请重新选择');
      if (next.bindings.some(b => b.tenantId === target.tenantId)) throw Error('租户原关联已存在或待核，请刷新后重新打开表单');
      if (association.kind === 'HQ' && next.bindings.some(b => b.brandId === association.brandId && b.kind === 'HQ')) throw Error('该品牌已有总部租户，一个品牌只能关联一个总部');
      const storeCode = validateStoreCode(next,target.tenantId,association.brandId,association.kind,association.storeCode);
      next.bindings.push({tenantId:target.tenantId,brandId:association.brandId,kind:association.kind,storeCode,mappingVersion:storeCode?1:0,hasLeads:false,known:true});
    }
    next.management = clone(snapshot);
    // Do not publish the candidate to the in-memory ledger until this one write succeeds.
    localStorage.setItem(KEY, JSON.stringify(next));
    ledger = next;
    return clone(snapshot);
  }
  function context() { return window.AppState?.effectiveAccess() || {valid:false}; }
  // New-model history only contributes a read-only binding lock; ownership stays in its own ledger.
  function newBusinessLock(tenantId) {
    try { return {known:true,hasLeads:!!window.BusinessFlowStore?.hasBusinessForTenant(tenantId)}; }
    catch (_) { return {known:false,hasLeads:false}; }
  }
  function binding(tenantId) { const all=load(),row=all.bindings.find(row => row.tenantId === tenantId) || {tenantId,brandId:'',kind:'',hasLeads:false,known:true},extra=newBusinessLock(tenantId);return {...row,known:row.known!==false&&extra.known,hasLeads:!!row.hasLeads||extra.hasLeads||all.leads.some(l=>l.ownerTenantId===tenantId||l.rounds.some(r=>r.tenantId===tenantId))}; }
  function lead(brandId, leadCode) { return load().leads.find(row => row.brandId === brandId && row.leadCode === leadCode); }
  function personnelVisible(tenantId,row,access) {
    if (access.roleCode === 'ADMIN') return true;
    if (access.roleCode !== 'OPERATOR') return false;
    if (row.ownerTenantId === tenantId) {
      const current = row.rounds.at(-1);
      return row.assignedAccountId === access.accountId || current?.tenantId === tenantId && (current.operatorAccountIds || []).includes(access.accountId);
    }
    return row.rounds.some(r => r.tenantId === tenantId && (r.operatorAccountIds || []).includes(access.accountId)) || row.departures.some(d => d.tenantId === tenantId && (d.authorizedAccountIds || []).includes(access.accountId));
  }
  function visible(tenantId, row, access) {
    const b=binding(tenantId);
    if (!access.valid || !tenantId || access.roleCode === 'SUPER_ADMIN' || !b.known || b.brandId !== row.brandId) return false;
    return personnelVisible(tenantId,row,access) && (row.ownerTenantId === tenantId || row.departures.some(item => item.tenantId === tenantId));
  }
  function project(brandId, leadCode) {
    fresh();
    const row = lead(brandId, leadCode), access = context(), tenantId = access.tenantId;
    if (!row || !visible(tenantId, row, access)) return null;
    if (row.scopeKnown === false) throw Error('范围待核：不能可靠取得本次身份或截止范围');
    if (row.ownerTenantId === tenantId) return {...clone(row),viewIdentity:'current',scopeLabel:'当前负责 · 基本信息与历轮结果'};
    const candidates = row.departures.filter(item => item.tenantId === tenantId);
    if (candidates.some(item => !item.cutoffAt || !Number.isFinite(Date.parse(item.cutoffAt)) || !Number.isInteger(item.roundNumber) || item.roundNumber < 1 || !row.rounds.some(r=>r.number===item.roundNumber&&r.tenantId===tenantId))) throw Error('范围待核：转出截止候选无法可靠核定');
    const cutoff = candidates.sort((a,b) => Date.parse(b.cutoffAt) - Date.parse(a.cutoffAt) || b.roundNumber-a.roundNumber)[0];
    if (!cutoff?.cutoffAt || !Number.isFinite(Date.parse(cutoff.cutoffAt)) || !Number.isInteger(cutoff.roundNumber)) throw Error('范围待核：历史截止不能可靠核定');
    if (row.rounds.some(r => r.number <= cutoff.roundNumber && r.segments.some(s => s.saved && (!s.occurredAt || !Number.isFinite(Date.parse(s.occurredAt)))))) throw Error('范围待核：历史结果的实际发生时间无法可靠核定');
    const rounds = row.rounds.filter(item => item.number <= cutoff.roundNumber).map(item => ({roundId:item.roundId,number:item.number,tenantId:item.tenantId,openedAt:item.openedAt,segments:item.segments.filter(segment => segment.saved && Date.parse(segment.occurredAt) <= Date.parse(cutoff.cutoffAt)).map(segment => ({segmentId:segment.segmentId,roundId:segment.roundId,method:segment.method,accepted:true,ended:true,saved:true,occurredAt:segment.occurredAt,fieldsSnapshot:clone(segment.fieldsSnapshot || []),result:clone(segment.result || {})}))}));
    return {brandId:row.brandId,leadCode:row.leadCode,rounds,viewIdentity:'history',cutoffAt:cutoff.cutoffAt,scopeLabel:'本租户转出前历史'};
  }
  function list() {
    fresh();
    const access = context(),b=binding(access.tenantId);
    if (b.known === false) throw Error('范围待核：租户当前品牌关系未可靠取得');
    return load().leads.filter(row => visible(access.tenantId,row,access)).map(row => project(row.brandId,row.leadCode));
  }
  function managementAllowed(tenantId) {
    const a = context(), tenant = window.CloudCallRuntime?.tenant(tenantId);
    return a.valid && a.roleCode === 'SUPER_ADMIN' && tenant && tenant.enterpriseId === AppState.get().enterpriseId;
  }
  function requireSuper() { if (!context().valid || !AppState.isSuper()) throw Error('仅平台超级管理员可维护品牌资料'); }
  function fresh() { ledger = undefined; return load(); }
  function saveBrand(id, name, remark, outcome) {
    requireSuper(); name = String(name || '').trim();
    if (!name) throw Error('请输入去除首尾空格后非空的品牌名称');
    if (outcome === 'fail') throw Error('模拟保存失败，本次资料未保存');
    if (outcome === 'unknown') throw Error('模拟保存结果待核，未确认成功；请核对档案后另次发起');
    fresh();
    return mutate(next => {
      let row = id && next.brands.find(b => b.brandId === id);
      if (id && !row) throw Error('品牌档案已不存在，请重新加载');
      if (!row) { row = {brandId:'BRAND-' + crypto.randomUUID()}; next.brands.push(row); }
      Object.assign(row, {name,remark:String(remark || '').trim()}); return row;
    });
  }
  function bindingReason(id) {
    const b = binding(id);
    return !b.known ? '原关联或已有线索情况待核，不能提交' : b.brandId && b.hasLeads ? '已有线索且已绑定：品牌和总部/门店身份已锁定' : b.hasLeads ? '历史未关联：允许首次绑定；绑定后锁定，不迁移旧历史' : '可维护关联；每租户单品牌、每品牌唯一总部';
  }
  function validateBinding(id, brandId, kind, rows) {
    const all = rows || load();
    if (!managementAllowed(id)) throw Error('当前工作范围无权维护该租户品牌关联');
    const stored = all.bindings.find(b => b.tenantId === id) || binding(id);
    const extra = newBusinessLock(id);
    const old = {...stored,known:stored.known!==false&&extra.known,hasLeads:!!stored.hasLeads||extra.hasLeads||all.leads.some(l=>l.ownerTenantId===id||l.rounds.some(r=>r.tenantId===id))};
    if (!old.known) throw Error('原关联或已有线索情况待核，不能作为未关联处理');
    if (!all.brands.some(b => b.brandId === brandId) || !['HQ','STORE'].includes(kind)) throw Error('请选择本平台品牌及总部/门店身份');
    if (old.brandId && old.hasLeads && (brandId !== old.brandId || kind !== old.kind)) throw Error('已有线索且已绑定，禁止更换品牌或总部/门店身份');
    if (kind === 'HQ' && all.bindings.some(b => b.tenantId !== id && b.brandId === brandId && b.kind === 'HQ')) throw Error('该品牌已有总部租户，一个品牌只能关联一个总部');
    return old;
  }
  function bindingToken(id) { return JSON.stringify(fresh().bindings.find(b=>b.tenantId===id)||null); }
  function validateStoreCode(all,id,brandId,kind,value) {
    const code=kind==='STORE'?String(value??'').trim():'';
    if(code.length>80)throw Error('门店业务编码最多80个字符');
    if(code&&all.bindings.some(b=>b.tenantId!==id&&b.brandId===brandId&&b.kind==='STORE'&&String(b.storeCode??'').trim()===code))throw Error('该品牌已有关联此门店业务编码的门店租户，请使用唯一编码');
    return code;
  }
  function saveBinding(id, brandId, kind, outcome, storeCode, expectedToken) {
    fresh(); validateBinding(id,brandId,kind);
    if(expectedToken!==undefined&&bindingToken(id)!==expectedToken)throw Error('该租户门店关联已变化，请重新打开后确认');
    if (outcome === 'fail') throw Error('模拟保存失败，本次关联未生效');
    if (outcome === 'unknown') throw Error('模拟保存结果待核，请核对实际关联；不展示成功');
    const result = mutate(next => {
      const old = validateBinding(id,brandId,kind,next);
      if(expectedToken!==undefined&&JSON.stringify(next.bindings.find(b=>b.tenantId===id)||null)!==expectedToken)throw Error('门店映射已在其他页面更新，请重新打开');
      const code=validateStoreCode(next,id,brandId,kind,storeCode===undefined?old.storeCode:storeCode);
      const changed=code!==String(old.storeCode??'')||old.brandId!==brandId||old.kind!==kind;
      const row = {...old,tenantId:id,brandId,kind,storeCode:code,mappingVersion:Number(old.mappingVersion||0)+(changed?1:0)};
      const index = next.bindings.findIndex(b => b.tenantId === id);
      if (index < 0) next.bindings.push(row); else next.bindings[index] = row;
      return row;
    });
    // The association ledger is the single durable source for this version's brand identity.
    const t = CloudCallRuntime.tenant(id);
    if (t) {t.organizationScope = kind === 'HQ' ? 'HEADQUARTERS' : 'STORE'; t.organizationLabel = kind === 'HQ' ? '总部' : '门店';}
    return result;
  }
  function validateTenantKind(id, organizationScope) {
    const b = binding(id);
    if (!b.known) throw Error('品牌关联或已有线索情况待核，不能修改租户身份');
    if (b.brandId && organizationScope !== (b.kind === 'HQ' ? 'HEADQUARTERS' : 'STORE')) throw Error('品牌关联中的总部/门店身份不可从租户资料入口变更，请核对关联限制');
    return true;
  }
  function currentLead(brandId,code) {
    const row=lead(brandId,code),a=context();
    if (!row || row.ownerTenantId !== a.tenantId || !visible(a.tenantId,row,a)) throw Error('当前人员无权操作该租户当前负责线索');
    if(row.scopeKnown===false)throw Error('本次身份范围待核，不能办理业务动作');
    if((row.transferRequests||[]).some(r=>r.status==='unknown'))throw Error('本条转交办理结果待核，请先核对同次实际办理，不能发起新的培育或业务动作');
    if (!['ADMIN','OPERATOR'].includes(a.roleCode)) throw Error('当前身份不具备执行资格');
    return row;
  }
  function resources(method) {
    const a=context(),tenantId=a.tenantId;
    if (!a.valid || !['ADMIN','OPERATOR'].includes(a.roleCode)) return [];
    if (method === 'AI') return (load().resources || BrandLeadMock.create().resources).filter(r=>r.tenantId===tenantId&&r.method===method&&r.enabled).map(clone);
    if (method === 'PREDICTIVE') return [...(CloudCallData.callPlans||[]),...BrandLeadMock.predictiveConfigurations(tenantId,a.enterpriseId)].filter(r=>r.tenantId===tenantId&&r.enterpriseId===a.enterpriseId&&r.callType==='预外呼'&&r.status==='已发布'&&!window.CloudResourceRules?.validatePlan(r,true)).map(r=>({resourceId:r.callPlanId,name:r.name,tenantId,method}));
    if (method === 'MANUAL' && !window.ManualSkillAccess?.numbers(a).filter(n=>/^\d+$/.test(String(n.alictiNumber?.hotline||n.number||''))).length) return [];
    if (method === 'MANUAL') return (CloudCallData.agents||[]).filter(r=>r.tenantId===tenantId&&r.enterpriseId===a.enterpriseId&&r.lifecycleStatus==='已启用'&&r.callEnabled&&r.acceptNewTasks!==false&&r.syncStatus==='同步成功'&&!r.currentCall&&r.accountId&&CloudCallData.accounts.some(ac=>ac.accountId===r.accountId&&ac.status==='启用')&&(!window.SeatPhoneConfig||(SeatPhoneConfig.read(r).ok&&SeatPhoneConfig.read(r).value))&&(a.roleCode==='ADMIN'||r.accountId===a.accountId)&&CloudCallData.memberships.some(m=>m.tenantId===tenantId&&m.accountId===r.accountId&&m.status==='启用')).map(r=>({resourceId:r.agentRecordId,name:r.userName+' · '+r.cno,tenantId,method,accountId:r.accountId}));
    return [];
  }
  function startSegment(brandId,code,method,resourceId,outcome,requestId) {
    fresh();const row=currentLead(brandId,code),a=context(),round=row.rounds.at(-1);
    const existing=round.segments.find(s=>s.requestId===requestId);if(existing)return clone(existing);
    if (!['AI','PREDICTIVE','MANUAL'].includes(method)) throw Error('请选择本次培育方式');
    const previous=round.segments.at(-1);
    if (previous && (!previous.ended || !previous.saved)) throw Error('上一段必须执行结束且结果已保存，人员才能另次启动');
    if (row.execution?.state && !['ended','idle'].includes(row.execution.state)) throw Error('该条线索仍有执行安排或状态待核，不能并行启动');
    if (!AppState.canAction('task.create')) throw Error('当前岗位没有本次方式执行权限');
    const resource=resources(method).find(r=>r.resourceId===resourceId);
    if (!resource || outcome==='resource') throw Error('本次方式缺少可用的合法任务或坐席资源');
    if (outcome==='fail') throw Error('模拟启动失败，未确认本段已受理');
    return mutate(next=>{
      const live=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code),r=live.rounds.at(-1);
      const seg={segmentId:'SEG-'+crypto.randomUUID(),roundId:r.roundId,requestId,method,resourceId,assignedAccountId:method==='MANUAL'?resource.accountId:'',actorAccountId:a.accountId,accepted:outcome==='unknown'?null:true,ended:false,saved:false,resultState:'none',remoteId:outcome==='unknown'?'':'MOCK-EXEC-'+crypto.randomUUID(),startedAt:new Date().toISOString(),events:[],fieldsSnapshot:[]};
      r.segments.push(seg);r.operatorAccountIds=[...new Set([...(r.operatorAccountIds||[]),a.accountId])];
      if(method==='MANUAL') live.assignedAccountId=resource.accountId;
      live.execution={state:outcome==='unknown'?'unknown':'running',noMoreCalls:false};return seg;
    });
  }
  function applyResult(next,row,round,segment,summary,occurredAt) {
    if (segment.saved) return '重复结果已识别，原快照保持不变';
    segment.result={summary};segment.occurredAt=occurredAt||segment.endedAt;
    segment.fieldsSnapshot=(next.fieldDefinitions||BrandLeadMock.create().fieldDefinitions).map(f=>({...clone(f),value:summary}));
    segment.saved=true;segment.resultState='saved';segment.savedAt=new Date().toISOString();return '结果已明确保存至原轮次及原执行段';
  }
  function segmentEvent(brandId,code,segmentId,type,options={}) {
    fresh();const view=project(brandId,code);if(!view)throw Error('当前无权查看本线索，不能使用模拟事件控制');
    return mutate(next=>{
      const row=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code),round=row?.rounds.find(r=>r.segments.some(s=>s.segmentId===segmentId)),seg=round?.segments.find(s=>s.segmentId===segmentId);
      if(!seg)throw Error('事件不能唯一关联到原段和原轮次');
      seg.events=seg.events||[];
      if(options.eventId&&seg.events.includes(options.eventId))return '重复事件已识别，未重复归档或建轮';
      if(type==='result'&&seg.saved)return '重复或迟到结果已识别，原结果快照不变';
      const isCurrent=row.rounds.at(-1).roundId===round.roundId&&row.rounds.at(-1).segments.at(-1).segmentId===seg.segmentId;
      if(type==='accepted') {seg.accepted=true;seg.remoteId=seg.remoteId||'MOCK-EXEC-'+crypto.randomUUID();if(isCurrent&&!seg.ended)row.execution={state:'running',noMoreCalls:false};}
      else {
        if(!seg.accepted||!seg.remoteId)throw Error('本段受理或唯一执行关联待核，不能推定执行结束或结果已保存');
        if(type==='endUnknown'){if(!seg.ended){seg.endState='unknown';if(isCurrent)row.execution={state:'unknown',noMoreCalls:false};}}
        else if(type==='end'){
          const wasEnded=seg.ended;seg.ended=true;seg.endedAt=seg.endedAt||new Date().toISOString();seg.endState='ended';
          if(isCurrent&&!wasEnded)row.execution={state:'ended',noMoreCalls:false};
          if(seg.pendingResult&&seg.method!=='MANUAL'){applyResult(next,row,round,seg,seg.pendingResult.summary,seg.pendingResult.occurredAt);delete seg.pendingResult;}
        }
        else if(type==='manualResponse') {
          if(seg.method!=='MANUAL'||!seg.manualSubmission)throw Error('没有转出前已提交的人工请求，不能用迟到响应新增人工结果');
          if(seg.saved)return '重复人工响应已识别，原结果不变';
          if(options.outcome==='unknown')return '原人工提交保存结果仍待核';
          if(options.outcome==='fail'){seg.resultState='failed';return '原人工提交明确保存失败';}
          const message=applyResult(next,row,round,seg,seg.manualSubmission.summary,seg.manualSubmission.occurredAt);
          if(options.eventId)seg.events.push(options.eventId);return message;
        }
        else if(type==='result') {
          if(seg.saved)return '重复或迟到结果已识别，原结果快照不变';
          if(seg.method==='MANUAL')throw Error('人工段必须由有权人员提交跟进结果，自动事件不代替人工提交');
          if(options.outcome==='fail'){seg.resultState='failed';return '模拟结果保存失败，下一段保持关闭';}
          if(options.outcome==='unknown'){seg.resultState='unknown';return '模拟结果保存待核，下一段保持关闭';}
          const occurredAt=options.occurredAt||seg.endedAt||new Date().toISOString();
          if(!Number.isFinite(Date.parse(occurredAt)) || Date.parse(occurredAt)<Date.parse(seg.startedAt||round.openedAt) || Date.parse(occurredAt)>Date.now())throw Error('事件实际发生时间无法核定');
          if(!seg.ended){if(seg.pendingResult)return '已有待核结果事件，未覆盖原事件内容';seg.pendingResult={summary:options.summary||'自动培育结果已取得',occurredAt};if(options.eventId)seg.events.push(options.eventId);return '结果事件已缓存，执行结束待核，尚未归档';}
          const message=applyResult(next,row,round,seg,options.summary||'自动培育完成，客户同意继续跟进。',occurredAt);
          if(options.eventId)seg.events.push(options.eventId);return message;
        }
        else throw Error('未知模拟事件');
      }
      if(options.eventId)seg.events.push(options.eventId);return type==='end'?'执行已确认结束，结果保存单独核定':type==='accepted'?'本段受理及唯一关联已核定':'执行结束仍待核';
    });
  }
  function saveManual(brandId,code,segmentId,summary,outcome) {
    fresh();const row=currentLead(brandId,code),a=context();
    const round=row.rounds.at(-1),seg=round?.segments.at(-1);
    if(round?.tenantId!==a.tenantId||seg?.segmentId!==segmentId)throw Error('仅当前负责身份可向本轮原人工段提交新结果');
    if(!seg||seg.method!=='MANUAL')throw Error('本次结果无法唯一关联本租户原人工段');
    if(!seg.accepted||!seg.remoteId||!seg.ended)throw Error('人工通话真实结束及唯一关联未确认，填写不代表已结束');
    const seat=resources('MANUAL').find(r=>r.resourceId===seg.resourceId);
    if(!seat||(a.roleCode!=='ADMIN'&&seg.assignedAccountId!==a.accountId))throw Error('原人工分配或坐席资源无效，不能提交结果');
    if(seg.saved)return '重复提交已识别，原人工结果快照不变';
    if(seg.resultState==='unknown'&&seg.manualSubmission)throw Error('原人工提交保存待核，请先核对同次保存响应，不能另次覆盖提交');
    if(!String(summary||'').trim())throw Error('请填写本次人工跟进结果');
    return mutate(next=>{const live=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code),r=live.rounds.find(r=>r.roundId===round.roundId),s=r.segments.find(s=>s.segmentId===segmentId);if(outcome==='fail'){s.resultState='failed';return '模拟人工结果保存失败，填写内容未归档';}if(outcome==='unknown'){s.manualSubmission={submissionId:'MANUAL-'+crypto.randomUUID(),summary:String(summary).trim(),occurredAt:s.endedAt,actorAccountId:a.accountId,tenantId:a.tenantId,submittedAt:new Date().toISOString()};s.resultState='unknown';return '模拟人工结果保存待核，未确认归档';}return applyResult(next,live,r,s,String(summary).trim(),s.endedAt);});
  }
  function setFieldLabel(label) {requireSuper();return mutate(next=>{next.fieldDefinitions=[{fieldId:'followup-result',label:String(label||'跟进结果').trim()||'跟进结果'}];});}
  function transferTargets(brandId,code) {
    fresh();const row=currentLead(brandId,code),source=binding(context().tenantId),all=load();
    if(!source.known||!source.brandId||!['HQ','STORE'].includes(source.kind))throw Error('当前品牌关联待核，不能取得合法目标');
    const headquarters=all.bindings.filter(b=>b.brandId===row.brandId&&b.kind==='HQ');
    const hqTenant=headquarters.length===1&&CloudCallRuntime.tenant(headquarters[0].tenantId);
    const hqInstance=hqTenant&&CloudCallRuntime.instance(hqTenant.enterpriseId);
    if(all.bindings.some(b=>b.brandId===row.brandId&&!b.known)||headquarters.length!==1||!headquarters[0].known||hqTenant?.status!=='启用'||hqInstance?.status!=='RUNNING')throw Error('本品牌不能核定唯一有效总部，当前关联结构不允许转交');
    if(source.kind==='HQ'&&headquarters[0].tenantId!==source.tenantId)throw Error('本次源方不是该品牌唯一有效总部');
    const candidates=all.bindings.filter(b=>b.known&&b.brandId===row.brandId&&b.tenantId!==source.tenantId&&b.kind===(source.kind==='HQ'?'STORE':'HQ')).filter(b=>{
      const t=CloudCallRuntime.tenant(b.tenantId),i=t&&CloudCallRuntime.instance(t.enterpriseId);return t?.status==='启用'&&i?.status==='RUNNING';
    });
    if(source.kind==='STORE'&&candidates.length!==1)throw Error('本品牌没有可核定的唯一有效总部');
    return clone(candidates);
  }
  function transferStatus(brandId,code) {
    fresh();const row=lead(brandId,code),a=context();
    if(!row||!visible(a.tenantId,row,a))return null;
    const record=(row.transferRequests||[]).filter(r=>r.sourceTenantId===a.tenantId&&(['ADMIN'].includes(a.roleCode)||r.actorAccountId===a.accountId)).at(-1);
    return record?{requestId:record.requestId,status:record.status,message:record.message,targetTenantId:record.targetTenantId,sourceRoundId:record.sourceRoundId}:null;
  }
  function transfer(brandId,code,targetTenantId,requestId,expectedRoundId,outcome) {
    fresh();const raw=lead(brandId,code),a=context();
    const prior=(raw?.transferRequests||[]).find(r=>r.requestId===requestId);
    if(prior){if(prior.sourceTenantId!==a.tenantId||!visible(a.tenantId,raw,a))throw Error('当前范围无权核对此次办理');return {requestId:prior.requestId,status:prior.status,message:prior.message};}
    const row=currentLead(brandId,code),source=binding(a.tenantId);
    if(row.rounds.at(-1).roundId!==expectedRoundId)throw Error('本线索归属轮次已变化，请重新核对后发起');
    if((row.transferRequests||[]).some(r=>r.sourceTenantId===a.tenantId&&r.status==='unknown'))throw Error('同次转交结果待核，请先核对实际办理，不可重复转交');
    if(!['ADMIN','OPERATOR'].includes(a.roleCode))throw Error('当前岗位不具备转交资格');
    const target=transferTargets(brandId,code).find(t=>t.tenantId===targetTenantId);
    if(!target)throw Error('目标不满足同品牌总部/门店方向或已失效');
    const latest=row.rounds.at(-1).segments.at(-1);
    if(latest&&(!latest.accepted||latest.ended!==true))throw Error('本条当前段实际结束未确认，不能用安排证明代替本段结束');
    if(!row.execution||row.execution.state!=='ended'||row.execution.noMoreCalls!==true)throw Error('该条执行安排未结束或不再呼叫证明待核；通话、排队、待重呼均不能转交');
    return mutate(next=>{
      const live=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code),round=live.rounds.at(-1);
      if(live.ownerTenantId!==a.tenantId||round.roundId!==expectedRoundId)throw Error('原归属或轮次变化，不能保存本次转交');
      const at=new Date().toISOString(),record={requestId,sourceTenantId:a.tenantId,targetTenantId,sourceRoundId:round.roundId,actorAccountId:a.accountId,status:'failed',actualState:'failed',message:'模拟转交失败，归属与轮次未改变'};
      live.transferRequests=live.transferRequests||[];
      if(outcome!=='fail'&&outcome!=='unknown-uncommitted'&&outcome!=='unknown-pending'){
        live.departures.push({tenantId:a.tenantId,cutoffAt:at,roundNumber:round.number,authorizedAccountIds:[...new Set([live.assignedAccountId,...(round.operatorAccountIds||[]),a.accountId].filter(Boolean))]});
        round.operatorAccountIds=[...new Set([...(round.operatorAccountIds||[]),live.assignedAccountId,a.accountId].filter(Boolean))];
        const nextRound={roundId:'ROUND-'+crypto.randomUUID(),number:round.number+1,tenantId:targetTenantId,openedAt:at,segments:[],operatorAccountIds:[]};
        next.bindings.filter(b=>[a.tenantId,targetTenantId].includes(b.tenantId)).forEach(b=>b.hasLeads=true);
        live.ownerTenantId=targetTenantId;live.assignedAccountId='';live.rounds.push(nextRound);live.revision=(live.revision||0)+1;live.execution={state:'ended',noMoreCalls:true};record.actualState='success';record.targetRoundId=nextRound.roundId;
      }
      if(String(outcome).startsWith('unknown')){record.status='unknown';record.actualState=outcome==='unknown-pending'?'unknown':record.actualState;record.message='办理响应待核；尚未确认本次归属和接续轮次一致保存，请核对同次实际结果';}
      else if(outcome!=='fail'){record.status='success';record.message='转交成功，归属及接续轮次已一致保存；无需接收确认';}
      live.transferRequests.push(record);return {requestId,status:record.status,message:record.message};
    });
  }
  function reconcileTransfer(brandId,code,requestId) {
    fresh();const row=lead(brandId,code),a=context(),r=row?.transferRequests?.find(r=>r.requestId===requestId);
    if(!row||!r||!visible(a.tenantId,row,a)||r.sourceTenantId!==a.tenantId||!['ADMIN','OPERATOR'].includes(a.roleCode))throw Error('当前人员无权核对此次转交');
    if(r.status!=='unknown')return {status:r.status,message:r.message};
    return mutate(next=>{
      const live=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code),record=live.transferRequests.find(item=>item.requestId===requestId);
      if(record.actualState==='success'){
        const sourceIndex=live.rounds.findIndex(round=>round.roundId===record.sourceRoundId);
        const targetIndex=live.rounds.findIndex(round=>round.roundId===record.targetRoundId);
        const targetRound=live.rounds[targetIndex],sourceRound=live.rounds[sourceIndex],lastRound=live.rounds.at(-1);
        const consistent=sourceIndex>=0&&targetIndex===sourceIndex+1&&sourceRound.tenantId===record.sourceTenantId&&targetRound?.tenantId===record.targetTenantId&&targetRound.number===sourceRound.number+1&&lastRound?.tenantId===live.ownerTenantId&&live.departures.some(d=>d.tenantId===record.sourceTenantId&&d.roundNumber===sourceRound.number&&Date.parse(d.cutoffAt)===Date.parse(targetRound.openedAt));
        if(consistent){record.status='success';record.message='核对同次实际办理：归属及接续轮次已一致保存，转交成功';}
      } else if(record.actualState==='failed'){record.status='failed';record.message='核对同次实际办理：本次明确未成功，未切换归属或建立轮次';}
      if(record.status==='unknown')record.message='同次实际办理仍待核，继续保持待核；未重发转交';
      return {status:record.status,message:record.message};
    });
  }
  function simulateExecution(brandId,code,state) {
    fresh();currentLead(brandId,code);
    if(!['running','queued','retry','unknown','ended-unconfirmed','ended'].includes(state))throw Error('未知模拟状态');
    return mutate(next=>{const row=next.leads.find(l=>l.brandId===brandId&&l.leadCode===code);row.execution={state:state==='ended-unconfirmed'?'ended':state,noMoreCalls:state==='ended'};return state==='ended'?'模拟该条安排已结束且确认不再呼叫；这不是正式供方证明':'模拟该条执行/不再呼叫条件未满足';});
  }
  window.BrandLeadStore = {bindingToken,validateStoreCode,managementSnapshot,commitManagement,transferTargets,transferStatus,transfer,reconcileTransfer,simulateExecution,resources,startSegment,segmentEvent,saveManual,setFieldLabel,managementAllowed,saveBrand,saveBinding,bindingReason,validateTenantKind,fresh,key:KEY,load:()=>clone(load()),context,binding,project,list,mutate,write,clone,
    reset(){ const previous=clone(fresh()),next=BrandLeadMock.create(); if(previous.management){next.management=previous.management;next.brands=previous.brands;next.bindings=previous.bindings;} write(next); },
    brand(id){ return clone(load().brands.find(row=>row.brandId===id)||null); },
    tenant(id){ return window.CloudCallData?.tenants.find(row=>row.tenantId===id)||null; }
  };
})();
