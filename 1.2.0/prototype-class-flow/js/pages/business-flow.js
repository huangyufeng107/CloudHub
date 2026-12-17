/* PAGE-11203/04: one business ledger, separate query and action authorization. */
(function () {
  'use strict';
  const ui = window.PlatformUI, e = value => ui.escape(String(value ?? ''));
  const S = () => window.BusinessFlowStore;
  const methodNames = { AI: 'AI 外呼', PREDICTIVE: '预外呼', MANUAL: '人工跟进' };
  const nodeTypes = { ASSIGN: '租户内分配', PROCESS: '现有方式处理', TRANSFER: '租户转交', END: '结束' };
  const dutyNames = { CURRENT: '当前负责租户', HQ: '品牌总部', STORE: '品牌门店' };
  const executionNames = { idle: '尚无执行安排', accepted: '已受理', running: '执行中', queued: '排队中', retry: '待重呼', unknown: '执行状态待核', ended: '已结束' };
  const identityNames = { current: '当前负责', history: '转出历史', regulator: '监管只读' };
  let filters = {}, activeContext = '', selectedId = '', feedback = null, lastImport = null, dialog = null;
  let listState = { status: 'loading', rows: [], catalogs: null, batches: [] };
  let importDraft = null, manualDrafts = {}, detailsEnabled = true, detailOrigin=null, batchDataContext=null;
  const pendingKey = 'business-flow-pending-ui-v1', selectionKey = 'business-flow-selection-v1';
  let pending = [];
  try { pending = JSON.parse(sessionStorage.getItem(pendingKey) || '[]'); if (!Array.isArray(pending)) pending = []; selectedId = sessionStorage.getItem(selectionKey) || ''; } catch (_) { pending = []; }
  function call(name, ...args) {
    try { const fn = S()?.[name]; const result = typeof fn === 'function' ? fn(...args) : { status: 'failed', message: '业务数据能力尚未就绪，请刷新后重试。' }; if (['importRecords','assign','start','advance','transfer','switchBackup','saveResult','simulateExecution','executionEvent','reconcile'].includes(name) && ['success','unknown'].includes(result.status)) listState.status = 'loading'; return result; }
    catch (error) { return { status: 'failed', message: error.message || '读取失败，请保留当前条件后重新查询。' }; }
  }
  function contextKey() { const a = window.AppState?.effectiveAccess() || {}; return [a.accountId, a.tenantId, a.enterpriseId, a.roleCode, window.AppState?.get().activeDomain].join('|'); }
  function syncContext() {
    const key = contextKey();
    if (key !== activeContext) { activeContext = key; filters = {}; feedback = null; lastImport = null; importDraft = null; dialog = null; manualDrafts = {}; detailOrigin=null; batchDataContext=null; listState = { status: 'loading', rows: [], catalogs: null, batches: [] }; }
  }
  function context() { return call('context'); }
  function isRegulator() { return window.AppState?.effectiveAccess().roleCode === 'SUPER_ADMIN'; }
  function canImport() { return !isRegulator() && !!window.AppState?.canAction('customer.import'); }
  function nameTenant(id) { return (window.CloudCallData?.tenants || []).find(row => row.tenantId === id)?.name || id || '按有权历史展示'; }
  function nameAccount(id) { return (window.CloudCallData?.accounts || []).find(row => row.accountId === id)?.nickname || (window.CloudCallData?.accounts || []).find(row => row.accountId === id)?.name || id || '未安排'; }
  function time(value) { if (!value) return '—'; const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString('zh-CN', { hour12: false }); }
  function ref(value) { return value ? (value.name || value.templateId || '模板') + ' · v' + value.version : '未配置'; }
  function tag(text, kind = '') { return '<span class="bf-tag ' + e(kind) + '">' + e(text) + '</span>'; }
  function action(text, fn, feature, className = 'btn', disabled = false) { return '<button type="button" class="' + className + '" onclick="BusinessFlow.' + fn + '"' + (feature ? ' data-feature="' + feature + '"' : '') + (disabled ? ' disabled' : '') + '>' + e(text) + '</button>'; }
  function arg(value) { return e(JSON.stringify(String(value))); }
  function readStatus(result) { return ['SCOPE_UNKNOWN','IDENTITY_UNKNOWN'].includes(result?.error?.code) ? 'unknown' : result?.status; }
  function notice(result = feedback) { return result ? '<div class="bf-note ' + (readStatus(result) === 'failed' ? 'red' : readStatus(result) === 'unknown' ? 'amber' : '') + '" role="status">' + e(result.message) + '</div>' : ''; }
  function empty(title, text) { return '<div class="bf-empty"><strong>' + e(title) + '</strong>' + e(text || '') + '</div>'; }
  function selectOptions(rows, value, getId, getName, first = '全部') { return '<option value="">' + e(first) + '</option>' + rows.map(row => '<option value="' + e(getId(row)) + '"' + (getId(row) === value ? ' selected' : '') + '>' + e(getName(row)) + '</option>').join(''); }
  function latest(category) { return category?.versions?.find(item => item.version === category.latestVersion) || category?.versions?.at(-1) || category; }
  function readPending() { return pending.filter(item => item.context === activeContext); }
  function kindName(kind) { return ({ import: '导入', assign: '分配', start: '主动启动', advance: '节点推进', transfer: '租户转交', switchBackup: '备用切换', saveResult: '人工结果保存', event: '原段结果事件', simulate: '执行状态模拟' })[kind] || kind; }
  function rememberPending(result, kind, recordId) {
    if (result.status === 'unknown' && result.requestId && !pending.some(item => item.requestId === result.requestId)) pending.push({ requestId: result.requestId, kind: kindName(kind), recordId, context: activeContext });
    try { sessionStorage.setItem(pendingKey, JSON.stringify(pending)); } catch (_) { /* Store retains the authoritative request. */ }
  }
  function pendingView(recordId) {
    return readPending().filter(item => !recordId || item.recordId === recordId).map(item => '<div class="bf-note amber bf-pending"><p>本次' + e(kindName(item.kind)) + '结果待核，请核对同次实际办理。<small class="bf-muted">' + e(item.requestId) + '</small></p>' + action('核对同次结果', 'reconcile(' + arg(item.requestId) + ')') + '</div>').join('');
  }
  function fieldSummary(row) {
    if (row.viewIdentity === 'history') return '<span class="bf-muted">按转出截止 ' + e(time(row.cutoffAt)) + ' 展示</span>';
    const fields = row.categorySnapshot?.fields || [];
    return fields.slice(0, 3).map(field => '<small>' + e(field.label) + '：' + e(row.fields?.[field.key] ?? '—') + '</small>').join('') || '<span class="bf-muted">暂无分类字段</span>';
  }
  function destinationSummary(row) {
    const d=row.storeDestination;
    if(!d||row.viewIdentity==='history')return '<span class="bf-muted">'+(row.viewIdentity==='history'?'历史截止范围':'—')+'</span>';
    return tag(d.label||({MATCHED:'目标已定位',UNASSIGNED:'待指派门店',PENDING:'门店匹配待处理'}[d.status]||'目标待核'),d.status==='MATCHED'?'green':'amber')+'<small>'+e(d.target?.name||d.reason||'')+'</small>';
  }
  function conditionPanel(row) {
    if(row.viewIdentity==='history'||!row.edgeEvaluations?.length)return '';
    const snapshot=row.categorySnapshot||{},definitions=snapshot.conditionFieldDefinitions||snapshot.followupFields||[];
    const fieldDefinition=id=>definitions.find(f=>f.id===id||f.fieldId===id)||([snapshot.tagFieldDefinition].filter(Boolean).find(f=>f.id===id||f.fieldId===id));
    const fieldName=id=>fieldDefinition(id)?.label||'多选字段待核';
    const names=(id,ids)=>(ids||[]).map(optionId=>fieldDefinition(id)?.options?.find(o=>o.id===optionId)?.label||'选项待核').join('、');
    const statusName=status=>({MATCHED:'符合',UNMATCHED:'不符合',PENDING:'待核'}[status]||'待核');
    const terminal=value=>({ANSWERED:'已接通',UNANSWERED:'未接通'}[value]||'终态待核');
    return '<div class="bf-card"><h3>后续路径与流转条件</h3><p class="bf-muted">条件直接读取业务分类字段中当前有效的已保存值；多条路径符合时由人员选择一条确认。</p>'+row.edgeEvaluations.map(path=>{
      const callSource=path.sources?.call||{},rules=path.conditions?.enabled?path.conditions.rules||[]:[],fieldIds=[...new Set(rules.filter(rule=>rule.fieldId).map(rule=>rule.fieldId))];
      const sourceFor=id=>{const evaluated=path.rules?.find(rule=>rule.fieldId===id);if(evaluated?.source)return evaluated.source;const map=path.sources?.tagFields||{};return Object.hasOwn(map,id)?map[id]:path.sources?.tags?.fieldId===id?path.sources.tags:{state:'PENDING',fieldId:id,reason:'字段取值来源待核'};};
      const actualValue=(id,source)=>source.state==='KNOWN'?(names(id,source.optionIds)||'已明确保存为空'):source.state==='ABSENT'?'尚无已保存值':'取值待核';
      const ruleHtml=(path.rules||[]).map(result=>{const rule=rules.find(item=>item.ruleId===result.ruleId)||{},label=rule.operator==='CALL_STATUS_IN'?'通话状态属于：'+(rule.values||[]).map(terminal).join('、'):fieldName(rule.fieldId)+'包含'+(rule.operator==='TAGS_CONTAINS_ALL'?'全部':'任一')+'所选项：'+names(rule.fieldId,rule.optionIds);return '<p class="bf-muted">'+e(label)+' · '+e(statusName(result.status))+(result.status==='PENDING'?'（'+e(result.reason||'取值来源待核')+'）':'')+'</p>';}).join('');
      const facts=[];if(rules.some(rule=>rule.operator==='CALL_STATUS_IN'))facts.push('当前轮最近结束通话：'+(callSource.state==='KNOWN'?terminal(callSource.status):callSource.state==='ABSENT'?'本轮尚无已结束通话':'终态待核'));fieldIds.forEach(id=>facts.push(fieldName(id)+'当前已保存值：'+actualValue(id,sourceFor(id))));
      const origins=(rules.some(rule=>rule.operator==='CALL_STATUS_IN')?'<small>通话结束：'+e(time(callSource.endedAt))+' · 版本 '+e(callSource.version||0)+'<br>通话原段：'+e(callSource.segmentId||'无')+'</small>':'')+fieldIds.map(id=>{const source=sourceFor(id);return '<small>'+e(fieldName(id))+'原段：'+e(source.sourceSegmentId||'无')+' · 版本 '+e(source.version||0)+'</small>';}).join('<br>');
      return '<div class="bf-segment"><strong>'+e(path.toName||path.toNodeId)+'</strong> '+tag(statusName(path.status),path.status==='MATCHED'?'green':'amber')+'<p>'+e(path.reason||'无附加条件，仍需满足原办理准入')+'</p>'+(path.conditions?.enabled?'<p class="bf-muted">条件关系：'+(path.conditions.mode==='ALL'?'全部满足':'任一满足')+'</p>':'')+ruleHtml+(facts.length?'<p class="bf-muted">'+facts.map(value=>e(value)).join('<br>')+'</p><details><summary>查看取值来源</summary>'+origins+'</details>':'')+'</div>';
    }).join('')+'</div>';
  }
  function destinationFilter(){return '<label class="field">门店目标状态<select id="bfDestinationStatus"><option value="">全部有权记录</option>'+[['MATCHED','目标已定位'],['UNASSIGNED','待指派门店'],['PENDING','门店匹配待处理']].map(([v,n])=>'<option value="'+v+'"'+(filters.destinationStatus===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';}
  function statusSummary(row) {
    if (row.mechanism === 'LEGACY') return tag('存量原处理', 'gray');
    if (row.viewIdentity === 'history') { const last = row.rounds?.flatMap(round => round.segments || []).filter(seg => seg.saved).at(-1); return tag('历史截止', 'amber') + '<small>' + e(last?.result?.summary || '截止前暂无已保存结果') + '</small>'; }
    const seg = row.rounds?.flatMap(round => round.segments || []).at(-1);
    return tag(executionNames[row.execution?.state] || '状态待核', row.execution?.state === 'ended' ? 'green' : 'gray') + '<small>' + (seg ? '受理：' + (seg.accepted ? '已受理' : '待核') + ' · 结果：' + (seg.saved ? '已保存' : seg.resultState === 'unknown' ? '保存待核' : '待保存') : '尚未主动启动') + '</small>';
  }
  function renderList() {
    syncContext();
    const catalogs = listState.catalogs || { brands: [], categories: [] }, categories = catalogs.categories || [];
    const tenants = listState.tenants || [], regulator = isRegulator();
    const rows = listState.rows || [], batchRows = [...(listState.batches || [])];
    rows.forEach(row => { if (row.batchId && !batchRows.some(batch => batch.batchId === row.batchId)) batchRows.push({ batchId: row.batchId }); });
    return '<section class="platform-page business-flow-page" data-page="PAGE-11203" data-feature="FUNC-11213,FUNC-11214,FUNC-11217,FUNC-11207"><div class="page-title-row"><div><h1>业务数据</h1><p>按业务分类查询同一台账，定位导入批次与记录。</p></div><div class="page-actions">' + (canImport() ? action('按分类导入', 'openImport()', 'FUNC-11213', 'btn btn-primary') : '') + '</div></div>' +
      '<div class="bf-note">' + (regulator ? '监管查看 · 当前登录身份保持不变，按管理范围查看同一业务台账。' : '业务视角 · 当前负责记录与有权转出历史分别授权，处理动作在提交时再次复核。') + '</div>' + notice() + pendingView() +
      '<div class="bf-card"><div class="bf-filters"><label>品牌范围<select id="bfBrand"' + (regulator ? '' : ' disabled') + '>' + selectOptions(catalogs.brands || [], filters.brandId || (!regulator ? catalogs.brands?.[0]?.brandId || '' : ''), r => r.brandId, r => r.name + ' · ' + r.brandId) + '</select></label><label>租户范围<select id="bfTenant"' + (regulator ? '' : ' disabled') + '>' + selectOptions(tenants, filters.tenantId || '', r => r.tenantId, r => r.name || r.tenantId, regulator ? '全部有权租户' : '本租户有权范围') + '</select></label><label>业务分类<select id="bfCategory">' + selectOptions(categories.filter(r => !filters.brandId || r.brandId === filters.brandId), filters.categoryId || '', r => r.categoryId, r => latest(r)?.name || r.name) + '</select></label><label>业务编码<input id="bfCode" value="' + e(filters.code || '') + '" placeholder="按分类业务编码查询"></label><label>当前负责 / 有权历史<select id="bfIdentity"><option value="">全部有权记录</option><option value="current"' + (filters.identity === 'current' ? ' selected' : '') + '>当前负责</option><option value="history"' + (filters.identity === 'history' ? ' selected' : '') + '>有权转出历史</option></select></label><label>导入批次<select id="bfBatch">' + selectOptions(batchRows, filters.batchId || '', r => r.batchId, r => r.batchId) + '</select></label><label>数据机制<select id="bfMechanism"><option value="">全部</option><option value="TEMPLATE"' + (filters.mechanism === 'TEMPLATE' ? ' selected' : '') + '>新模板机制</option><option value="LEGACY"' + (filters.mechanism === 'LEGACY' ? ' selected' : '') + '>存量原模型</option></select></label><div class="bf-actions">' + action('重置', 'resetFilters()') + action('查询', 'query()', 'FUNC-11217', 'btn btn-primary') + '</div></div></div>' +
      '<div class="bf-card"><div class="bf-toolbar"><h2>业务台账 <span class="bf-heading-id">' + (listState.status === 'success' ? rows.length + ' 条有权记录' : '') + '</span></h2><div class="bf-actions">' + (!regulator && window.AppState?.canMenu('cloud.view') ? action('存量线索查询', 'legacy(\'leads\')', 'FUNC-11217', 'btn') : '') + (!regulator && window.AppState?.canMenu('cloud.tasks') ? action('存量导入与分配', 'legacy(\'batches\')', 'FUNC-11217') : '') + '</div></div>' +
      (listState.status === 'loading' ? empty('正在加载业务数据', '正在核对当前身份与查询范围…') : listState.status !== 'success' ? empty(listState.status === 'unknown' ? '查询范围待核' : '读取失败', listState.message) : rows.length ? '<div class="bf-table-wrap"><table class="bf-table"><thead><tr><th>业务记录</th><th>分类字段摘要</th><th>负责租户 / 查看身份</th><th>模板与节点</th><th>处理及结果状态</th><th>批次 / 数据机制</th><th>操作</th></tr></thead><tbody>' + rows.map(row => '<tr><td><span class="bf-code">' + e(row.businessCode || row.leadCode || row.recordId) + '</span><small>' + e(row.categorySnapshot?.name || row.categoryName || '存量分类') + ' · ' + e(row.categorySnapshot?.codeLabel || row.codeLabel || '业务编码') + '</small><small>' + e(row.recordId) + '</small></td><td class="bf-field-summary">' + fieldSummary(row) + '</td><td>' + e(row.viewIdentity === 'history' ? '转出时有权历史' : nameTenant(row.ownerTenantId)) + '<small>' + e(identityNames[row.viewIdentity] || '按当前资格') + '</small></td><td>' + (row.mechanism === 'LEGACY' ? '<span class="bf-muted">沿存量原模型</span>' : row.viewIdentity === 'history' ? '<span class="bf-muted">后续节点不在历史范围</span>' : e(ref(row.templateRef)) + '<small>' + e(row.currentNode?.name || row.nodeId || '节点待核') + '</small>') + '</td><td>' + statusSummary(row) + '</td><td>' + e(row.batchId || '—') + '<small>' + (row.mechanism === 'LEGACY' ? '存量原模型' : '新模板机制') + '</small></td><td><div class="bf-actions">' + action('详情', 'open(' + arg(row.recordId) + ')', 'FUNC-11207', 'bf-link') + (row.permissions?.assign ? action('分配', 'openAssign(' + arg(row.recordId) + ')', 'FUNC-11214', 'bf-link') : '') + '</div></td></tr>').join('') + '</tbody></table></div><div class="bf-footer"><span>字段与版本按记录保存快照展示</span><span>列表与详情分别核对资格</span></div>' : empty('当前条件下暂无有权记录', '可调整筛选条件后重新查询。')) + '</div>' + renderImportResult(lastImport) + '</section>';
  }
  function loadList() {
    const result = call('query', filters), catalogResult = call('catalogs'), batches = call('batches');
    if (result.status !== 'success') listState = { status: readStatus(result), message: result.message, rows: [], catalogs: catalogResult.status === 'success' ? catalogResult.data : null, batches: [] };
    else if (catalogResult.status !== 'success') listState = { status: readStatus(catalogResult), message: catalogResult.message, rows: [], catalogs: null, batches: [] };
    else {
      const scope = context(), ids = new Set(scope.data?.brandIds || []), tenantIds = new Set(scope.data?.managedTenantIds || scope.data?.tenantIds || [scope.data?.tenantId].filter(Boolean));
      listState = { status: 'success', rows: result.data || [], catalogs: catalogResult.data, batches: batches.status === 'success' ? batches.data || [] : [], tenants: (window.CloudCallData?.tenants || []).filter(t => { if (!tenantIds.has(t.tenantId)) return false; try { const b = window.BrandLeadStore?.binding(t.tenantId); return b?.known && ids.has(b.brandId); } catch (_) { return false; } }) };
    }
    if (filters.batchId) lastImport = listState.batches?.find(batch => batch.batchId === filters.batchId) || null;
    refresh();
  }
  function query() {
    if(batchDataContext){filters={code:document.getElementById('bfCode')?.value.trim()||'',identity:document.getElementById('bfIdentity')?.value||'',destinationStatus:document.getElementById('bfDestinationStatus')?.value||''};return refresh();}
    filters = { brandId: document.getElementById('bfBrand')?.value || '', tenantId: document.getElementById('bfTenant')?.value || '', categoryId: document.getElementById('bfCategory')?.value || '', code: document.getElementById('bfCode')?.value.trim() || '', identity: document.getElementById('bfIdentity')?.value || '', batchId: document.getElementById('bfBatch')?.value || '', mechanism: document.getElementById('bfMechanism')?.value || '' };
    listState.status = 'loading'; refresh(); setTimeout(loadList, 80);
  }
  function resetFilters() { if(batchDataContext){filters={};return refresh();} filters = {}; listState.status = 'loading'; refresh(); setTimeout(loadList, 80); }
  function refresh() { window.RouteRuntime?.refreshCurrent(); }
  function renderImportResult(result, preview = false) {
    if (!result) return '';
    const rows = result.rows || [], counts = result.counts || {};
    return '<div class="bf-card" data-feature="FUNC-11213"><div class="bf-toolbar"><h3>' + (preview ? '导入校验预览' : '导入实际结果') + '</h3>' + (result.batchId ? action('定位此批记录', 'locateBatch(' + arg(result.batchId) + ')', 'FUNC-11217') : '') + '</div><p class="bf-muted">' + e(result.batchId || '本次尚未确认批次') + '</p><div class="bf-counts">' + Object.entries(counts).map(([key, value]) => '<span>' + e(({ success: preview ? '校验可接收' : '成功', duplicate: '重复', failed: '失败', error: '错误', unknown: '待核', total: '合计' })[key] || key) + ' ' + e(value) + '</span>').join('') + '</div><div class="bf-table-wrap"><table class="bf-table"><thead><tr><th>行</th><th>业务编码</th><th>' + (preview ? '校验结论' : '实际结果') + '</th><th>记录定位</th></tr></thead><tbody>' + rows.map((row, i) => '<tr><td>' + e((row.index ?? i) + 1) + '</td><td>' + e(row.code || row.businessCode || '—') + '</td><td>' + tag(({ success: preview ? '校验可接收' : '成功', duplicate: '重复', failed: '失败', error: '错误', unknown: '待核', valid: '校验可接收' })[row.status] || row.status, row.status === 'success' ? 'green' : row.status === 'duplicate' ? 'gray' : 'amber') + '<small>' + e(row.message || '') + '</small></td><td>' + (row.recordId ? action('查看同一记录', 'open(' + arg(row.recordId) + ')', 'FUNC-11207', 'bf-link') : '—') + '</td></tr>').join('') + '</tbody></table></div></div>';
  }
  function outcomeControl() { return '<details class="bf-simulation"><summary>Mock：本次办理响应</summary><div class="bf-form"><label>模拟响应<select id="bfOutcome"><option value="success">明确成功</option><option value="fail">明确失败，未保存</option><option value="unknown-committed">响应未知，实际已保存</option><option value="unknown-uncommitted">响应未知，实际未保存</option><option value="unknown-pending">响应未知，实际仍待核</option></select></label></div><p>仅本地模拟，待核时先核对同次实际结果。</p></details>'; }
  function openLayer(title, body, submitLabel, kind, small = false) {
    ui.openLayer('business-flow-dialog', '<div class="layer-header"><h2>' + e(title) + '</h2><button type="button" aria-label="关闭" onclick="BusinessFlow.closeDialog()">×</button></div><div class="layer-body">' + body + '<div id="bfDialogFeedback" class="bf-feedback" role="status"></div></div><div class="layer-footer">' + action('取消', 'closeDialog()') + action(submitLabel, 'submitDialog()', '', 'btn btn-primary') + '</div>', 'bf-dialog' + (small ? ' small' : ''));
    const layer = document.getElementById('business-flow-dialog'); if (layer) layer.dataset.businessAction = kind;
  }
  function setDialogFormDisabled(disabled) { document.querySelectorAll('#business-flow-dialog .layer-body input,#business-flow-dialog .layer-body select,#business-flow-dialog .layer-body textarea,#business-flow-dialog .layer-body button').forEach(el => { el.disabled = disabled; }); }
  function lockUnknownDialog(ctx, requestId) {
    ctx.unknown = true; ctx.unknownRequestId = requestId;
    document.querySelectorAll('#business-flow-dialog .layer-body input,#business-flow-dialog .layer-body select,#business-flow-dialog .layer-body textarea,#business-flow-dialog .layer-body button').forEach(el => { el.disabled = true; });
    const footer = document.querySelector('#business-flow-dialog .layer-footer'); if (footer) footer.innerHTML = action('关闭', 'closeDialog()') + action('核对同次结果', 'reconcile(' + arg(requestId) + ')', '', 'btn btn-primary');
  }
  function setDialogFeedback(result) { const el = document.getElementById('bfDialogFeedback'); if (el) { el.className = 'bf-feedback ' + result.status; el.textContent = result.message; } }
  function closeDialog() { if (dialog?.busy) return; dialog = null; ui.closeLayer('business-flow-dialog'); }
  function openImport() { return window.CustomerTasks?.openNewImport(); }
  function legacyImportDialog() {
    if (readPending().some(item => item.kind === '导入' || item.kind === 'import')) { feedback = { status: 'unknown', message: '此前导入结果仍待核，请先核对同次实际结果。' }; refresh(); return; }
    const result = call('categories'); if (result.status !== 'success') { feedback = result; refresh(); return; }
    const categories = result.data || [], scope = context();
    if (!canImport()) { feedback = { status: 'failed', message: '当前身份没有导入资格。' }; refresh(); return; }
    if (!importDraft || importDraft.context !== activeContext) importDraft = { context: activeContext, categoryId: categories[0]?.categoryId || '', rows: [{ code: '', fields: {} }], paste: '' };
    dialog = { kind: 'import', requestId: 'BF-IMPORT-' + crypto.randomUUID(), context: activeContext, categories, category: latest(categories.find(c => c.categoryId === importDraft.categoryId)), busy: false };
    renderImportDialog(scope);
  }
  function renderImportDialog() {
    const category = dialog.category, fields = category?.fields || [];
    openLayer('按业务分类导入', '<div class="bf-form"><label>导入分类<select id="bfImportCategory" onchange="BusinessFlow.importCategory(this.value)">' + selectOptions(dialog.categories, importDraft.categoryId, r => r.categoryId, r => (latest(r)?.name || r.name) + ' · v' + (latest(r)?.version || r.latestVersion), '请选择分类') + '</select></label></div><div class="bf-note">' + (category ? '编码名称：' + e(category.codeLabel) + '；分类版本 v' + e(category.version || category.latestVersion) + '；主模板：' + e(ref(category.main)) : '请选择业务分类') + '<br>同品牌、同分类编码唯一；跨分类同码独立。重复记录保留原字段、归属、模板与历史。</div><div>' + fields.map(f => '<span class="bf-field-chip">' + e(f.label) + ' · ' + e(f.type) + (f.required ? ' <b>必填</b>' : '') + '</span>').join('') + '</div><div class="bf-table-wrap"><table class="bf-table bf-edit-table"><thead><tr><th>' + e(category?.codeLabel || '业务编码') + ' *</th>' + fields.map(f => '<th>' + e(f.label) + (f.required ? ' *' : '') + '</th>').join('') + '<th></th></tr></thead><tbody>' + importDraft.rows.map((row, index) => '<tr><td><input class="bf-code-input" data-bf-row="' + index + '" data-bf-field="code" aria-label="第' + (index + 1) + '行' + e(category?.codeLabel || '业务编码') + '" value="' + e(row.code) + '"></td>' + fields.map(f => '<td>' + importField(f, row.fields?.[f.key], index) + '</td>').join('') + '<td>' + action('移除', 'removeImportRow(' + index + ')', '', 'bf-link', importDraft.rows.length < 2) + '</td></tr>').join('') + '</tbody></table></div><div class="bf-actions" style="margin-top:12px">' + action('添加一行', 'addImportRow()') + action('预览校验', 'previewImport()') + '</div><details class="bf-simulation"><summary>粘贴或选择 CSV / TSV 数据</summary><p>第一行无需列名，按 ' + e([category?.codeLabel || '业务编码', ...fields.map(f => f.label)].join('、')) + ' 顺序填写。</p><div class="bf-form"><textarea id="bfImportPaste" placeholder="每行一条，字段用逗号或制表符分隔">' + e(importDraft.paste) + '</textarea></div><div class="bf-file-row"><input id="bfImportFile" type="file" accept=".csv,.tsv,.txt" onchange="BusinessFlow.readImportFile(this)">' + action('解析为预览表', 'parseImportPaste()') + '</div></details><div id="bfImportPreview"></div>' + outcomeControl(), '确认导入', 'import');
    if (dialog?.unknown) lockUnknownDialog(dialog, dialog.unknownRequestId);
  }
  function importField(field, value, index) {
    const attrs = ' data-bf-row="' + index + '" data-bf-field="' + e(field.key) + '" aria-label="第' + (index + 1) + '行' + e(field.label) + '"';
    if (field.type === 'select') return '<select' + attrs + '>' + selectOptions((field.options || []).map(v => ({ value: v })), value || '', r => r.value, r => r.value, '请选择') + '</select>';
    return '<input type="' + ({ number: 'number', date: 'date', phone: 'tel' }[field.type] || 'text') + '"' + attrs + ' value="' + e(value ?? '') + '">';
  }
  function collectImport() {
    document.querySelectorAll('#business-flow-dialog [data-bf-row]').forEach(input => { const row = importDraft.rows[Number(input.dataset.bfRow)]; if (!row) return; if (input.dataset.bfField === 'code') row.code = input.value.trim(); else row.fields[input.dataset.bfField] = input.value.trim(); });
    importDraft.paste = document.getElementById('bfImportPaste')?.value || '';
  }
  function importCategory(categoryId) { collectImport(); importDraft.categoryId = categoryId; importDraft.rows = [{ code: '', fields: {} }]; dialog.category = latest(dialog.categories.find(c => c.categoryId === categoryId)); renderImportDialog(); }
  function addImportRow() { collectImport(); importDraft.rows.push({ code: '', fields: {} }); renderImportDialog(); }
  function removeImportRow(index) { collectImport(); if (importDraft.rows.length > 1) importDraft.rows.splice(index, 1); renderImportDialog(); }
  function parseDelimited(text) {
    const delimiter = text.includes('\t') ? '\t' : ',', rows = []; let row = [], value = '', quoted = false;
    for (let i = 0; i < text.length; i++) { const ch = text[i]; if (ch === '"') { if (quoted && text[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; } else if (!quoted && (ch === delimiter || ch === '\n' || ch === '\r')) { row.push(value.trim()); value = ''; if (ch !== delimiter) { if (row.some(Boolean)) rows.push(row); row = []; if (ch === '\r' && text[i + 1] === '\n') i++; } } else value += ch; }
    row.push(value.trim()); if (row.some(Boolean)) rows.push(row); return rows;
  }
  function parseImportPaste() { collectImport(); const fields = dialog.category?.fields || [], rows = parseDelimited(importDraft.paste); if (!rows.length) return setDialogFeedback({ status: 'failed', message: '请先粘贴或选择待导入数据。' }); importDraft.rows = rows.map(values => ({ code: values[0] || '', fields: Object.fromEntries(fields.map((f, index) => [f.key, values[index + 1] || ''])) })); renderImportDialog(); }
  function readImportFile(input) { const file = input.files?.[0]; if (!file) return; const ctx = dialog; const reader = new FileReader(); reader.onload = () => { if (dialog !== ctx || dialog.busy || dialog.unknown) return; const target = document.getElementById('bfImportPaste'); if (target) target.value = String(reader.result || ''); parseImportPaste(); }; reader.onerror = () => setDialogFeedback({ status: 'failed', message: '文件读取失败，原填写内容已保留。' }); reader.readAsText(file); }
  function importPayload() { collectImport(); return { categoryId: importDraft.categoryId, categoryVersion: dialog.category?.version || dialog.category?.latestVersion, rows: importDraft.rows }; }
  function previewImport() { const result = call('previewImport', importPayload()); const el = document.getElementById('bfImportPreview'); if (el) el.innerHTML = result.status === 'success' ? renderImportResult(result.data, true) : notice(result); }
  function openAssign(recordId) {
    const result = call('detail', recordId), targets = call('assignmentTargets', recordId);
    if (result.status !== 'success' || targets.status !== 'success') { feedback = result.status !== 'success' ? result : targets; refresh(); return; }
    const row = result.data; if (!row.permissions?.assign) { feedback = { status: 'failed', message: row.reasons?.assign || '当前记录不可分配。' }; refresh(); return; }
    dialog = { kind: 'assign', row, targets: targets.data, requestId: 'BF-ASSIGN-' + crypto.randomUUID(), context: activeContext, busy: false };
    openLayer('分配本租户执行责任', '<div class="bf-note">' + e(row.businessCode) + ' · ' + e(nameTenant(row.ownerTenantId)) + '<br>分配只安排本租户责任，保存后仍由人员主动启动处理。</div><div class="bf-form"><label>安排类型<select id="bfAssignType" onchange="BusinessFlow.changeAssignmentType()"><option value="SEAT">合法坐席</option><option value="TASK">未运行任务</option></select></label><label>执行资源<select id="bfAssignResource"></select></label></div>' + outcomeControl(), '确认分配', 'assign', true);
    changeAssignmentType();
  }
  function changeAssignmentType() {
    const type = document.getElementById('bfAssignType')?.value || 'SEAT', el = document.getElementById('bfAssignResource'), rows = type === 'SEAT' ? dialog?.targets?.seats || [] : dialog?.targets?.tasks || [];
    if (el) el.innerHTML = selectOptions(rows, '', r => r.resourceId || r.agentRecordId || r.taskId, r => r.name || r.userName || r.resourceId, rows.length ? '请选择本租户资源' : '暂无可用资源');
  }
  function submitDialog() {
    if (!dialog || dialog.busy || dialog.unknown) return;
    const ctx = dialog; if (ctx.context !== contextKey()) return setDialogFeedback({ status: 'failed', message: '当前登录或租户范围已变化，请关闭后重新办理。' });
    let invoke;
    const options = { requestId: ctx.requestId, expectedRevision: ctx.row?.revision, outcome: document.getElementById('bfOutcome')?.value || 'success' };
    if (ctx.kind === 'import') { const payload = importPayload(); invoke = () => call('importRecords', payload, options); }
    else if (ctx.kind === 'assign') { const payload = { type: document.getElementById('bfAssignType').value, resourceId: document.getElementById('bfAssignResource').value }; invoke = () => call('assign', ctx.row.recordId, payload, options); }
    else invoke = detailDialogAction(ctx, options);
    if (!invoke) return;
    ctx.busy = true; setDialogFormDisabled(true); document.querySelectorAll('#business-flow-dialog .layer-footer button').forEach(el => { el.disabled = true; }); setDialogFeedback({ status: 'loading', message: '正在复核当前资格、归属、节点及同次办理…' });
    setTimeout(() => {
      if (dialog !== ctx || ctx.context !== contextKey()) return;
      const result = invoke(); ctx.busy = false; feedback = result; rememberPending(result, { import: '导入', assign: '分配', start: '主动启动', advance: '节点推进', transfer: '租户转交', switchBackup: '备用切换', saveResult: '人工结果保存' }[ctx.kind] || '办理', ctx.row?.recordId);
      if (ctx.kind === 'import' && result.status === 'success') lastImport = result.data;
      if (result.status === 'success') { closeDialog(); if (ctx.kind === 'import') { importDraft = null; loadList(); } else refresh(); }
      else { setDialogFormDisabled(false); if (result.status === 'failed') ctx.requestId = 'BF-' + ctx.kind.toUpperCase() + '-' + crypto.randomUUID(); setDialogFeedback(result); document.querySelectorAll('#business-flow-dialog .layer-footer button').forEach(el => { el.disabled = false; }); if (result.status === 'unknown') lockUnknownDialog(ctx, result.requestId || ctx.requestId); }
    }, 150);
  }
  function reconcile(requestId) {
    const result = call('reconcile', requestId); feedback = result;
    const actual = result.data?.result;
    if (['success','failed'].includes(result.data?.status)) {
      const item = pending.find(p => p.requestId === requestId); if (item?.kind === '导入' && result.status === 'success' && actual?.batchId) lastImport = actual;
      pending = pending.filter(p => p.requestId !== requestId); try { sessionStorage.setItem(pendingKey, JSON.stringify(pending)); } catch (_) { /* Store remains authoritative. */ }
      if (dialog?.requestId === requestId) closeDialog();
    }
    if (document.getElementById('business-flow-dialog')) setDialogFeedback(result); else if (window.RouteRuntime?.snapshot()?.key === 'business-records') loadList(); else refresh();
  }
  function locateBatch(batchId) { return window.CustomerTasks?.openBatchProjection(batchId); }
  function legacy(kind) { navigateTo(kind === 'batches' ? 'legacy-customer-tasks' : 'legacy-brand-leads'); }
  function open(recordId,options={}) {
    const result = call('detail', recordId); if (result.status !== 'success') { feedback = result; refresh(); return; }
    if (result.data.mechanism === 'LEGACY' && !isRegulator()) { legacy(result.data.legacyRef?.kind === 'batch' ? 'batches' : 'leads'); return; }
    selectedId = recordId; detailOrigin=options.originBatch||batchDataContext?.originBatch||null; feedback = null; try { sessionStorage.setItem(selectionKey, selectedId); } catch (_) { /* Navigation keeps recordId as well. */ }
    navigateTo('business-record-detail', { recordId,originBatch:detailOrigin,refreshOnClose:true });
  }
  function renderDetail(options) {
    syncContext(); selectedId = options?.recordId || selectedId; if(options?.originBatch)detailOrigin=options.originBatch;
    const result = call('detail', selectedId);
    if (result.status !== 'success') return '<section class="platform-page business-flow-page"><div class="page-title-row"><h1>业务记录详情</h1></div>' + notice(result) + action('返回业务数据', 'back()', '', 'btn') + '</section>';
    const row = result.data;
    for (const request of row.pendingRequests || []) rememberPending({ status: 'unknown', requestId: request.requestId }, request.kind || '办理', row.recordId);
    if (row.mechanism === 'LEGACY') return '<section class="platform-page business-flow-page" data-page="PAGE-11204" data-feature="FUNC-11207"><div class="page-title-row"><div><h1>' + (isRegulator() ? '存量记录监管' : '存量原处理') + '</h1><p>' + e(row.businessCode) + ' · ' + e(row.recordId) + '</p></div></div><div class="bf-card"><h3>' + e(row.label || '存量业务引用') + '</h3><div class="bf-note">此记录保留存量原模型，未建立新模板实例。' + (isRegulator() ? ' 当前监管视角只读展示管理范围内的存量引用，原查询与处理仍按原业务资格访问。' : '') + '</div>' + (isRegulator() ? '' : action('打开原查询与处理', 'legacy(\'leads\')', 'FUNC-11207')) + action('返回业务数据', 'back()') + '</div></section>';
    return '<section class="platform-page business-flow-page" data-page="PAGE-11204" data-feature="FUNC-11207,FUNC-11204,FUNC-11205,FUNC-11206,FUNC-11214,FUNC-11215"><div class="page-title-row"><div><h1>' + e(row.businessCode) + ' ' + tag(identityNames[row.viewIdentity] || '有权详情', row.viewIdentity === 'current' ? '' : 'amber') + '</h1><p>' + e(row.categorySnapshot?.name || row.categoryName || '业务记录') + ' · ' + e(row.recordId) + '</p></div><div class="page-actions">' + action('返回业务数据', 'back()') + '</div></div>' + notice() + pendingView(row.recordId) + (row.viewIdentity === 'history' ? '<div class="bf-note amber">转出历史只读 · 仅展示截止 ' + e(time(row.cutoffAt)) + ' 前已经发生的有权结果。</div>' : row.viewIdentity === 'regulator' ? '<div class="bf-note">监管只读 · 业务处理仍由当前负责租户人员发起。</div>' : '') + '<div class="bf-detail-grid"><div class="bf-main">' + detailFacts(row) + conditionPanel(row) + renderHistory(row) + '</div><aside class="bf-side">' + (detailsEnabled ? renderControls(row) : '<div class="bf-card"><h3>当前节点</h3><p>' + e(row.currentNode?.name || '历史范围只读') + '</p>' + (row.permissions?.assign ? action('分配本租户责任', 'openAssign(' + arg(row.recordId) + ')', 'FUNC-11214', 'btn btn-primary') : '') + '<p class="bf-muted">详情办理按步骤接续。</p></div>') + '</aside></div></section>';
  }
  function detailFacts(row) {
    const snapshot = row.categorySnapshot || {}, fields = snapshot.fields || [];
    const facts = [['所属品牌', row.brandId], ['业务编码名称', snapshot.codeLabel || row.codeLabel || '业务编码'], ['平台记录身份', row.recordId], ['分类配置版本', (snapshot.name || row.categoryName || '—') + (snapshot.version ? ' · v' + snapshot.version : '')]];
    if (row.viewIdentity !== 'history') facts.push(['门店目标', row.storeDestination?.target?.name || row.storeDestination?.label || '不适用'], ['客户原意向门店', [row.fields?.intentionStoreCode,row.fields?.intentionStoreName].filter(Boolean).join(' · ') || '未提供'], ['路由配置版本', row.routeVersion || row.categorySnapshot?.routeVersion || row.categorySnapshot?.flowBinding?.version || '原保存配置'], ['当前负责租户', nameTenant(row.ownerTenantId)], ['关联模板', ref(row.main)], ['当前办理模板', ref(row.templateRef)], ['当前节点', row.currentNode ? row.currentNode.name + ' · ' + (nodeTypes[row.currentNode.type] || row.currentNode.type) : row.nodeId], ['节点职责', dutyNames[row.currentNode?.duty] || '—'], ['本租户执行责任', row.assignment ? (row.assignment.name || row.assignment.resourceId || nameAccount(row.assignedAccountId)) : '尚未安排']);
    return '<div class="bf-card"><h3>基本信息与固定配置</h3><dl class="bf-facts">' + facts.map(([label, value]) => '<div><dt>' + e(label) + '</dt><dd>' + e(value || '—') + '</dd></div>').join('') + (row.viewIdentity !== 'history' ? fields.map(field => '<div><dt>' + e(field.label) + '</dt><dd>' + e(row.fields?.[field.key] ?? '—') + '</dd></div>').join('') : '') + '</dl>' + (row.viewIdentity !== 'history' ? '<div class="bf-note">固定版本在新记录进入时保存，后续配置修改只影响新记录。' + '</div>' : '') + '</div>';
  }
  function renderHistory(row) {
    const rounds = row.rounds || [], runs = row.nodeRuns || [], events = row.events || [];
    return '<div class="bf-card"><h3>历轮与原执行段</h3>' + (rounds.length ? rounds.map(round => '<div class="bf-round"><h4>第 ' + e(round.number) + ' 轮 · ' + e(nameTenant(round.tenantId)) + '</h4><small class="bf-muted">' + e(round.roundId) + '</small>' + ((round.segments || []).length ? round.segments.map(seg => '<div class="bf-segment"><strong>' + e(methodNames[seg.method] || seg.method) + ' · ' + e(seg.segmentId) + '</strong><small class="bf-muted">原节点 ' + e(seg.nodeId) + ' · ' + e(ref(seg.templateRef)) + ' · ' + e(seg.nodeRunId) + '</small><div class="bf-status-row"><span>受理：' + (seg.accepted ? '已受理' : '待核') + '</span><span>执行：' + (seg.ended ? '已结束' : ({ accepted: '已受理，尚未结束', running: '执行中', unknown: '执行待核' }[seg.status] || '执行未确认结束')) + '</span><span>结果：' + (seg.saved ? '已保存' : seg.resultState === 'unknown' ? '保存待核' : '待保存') + '</span></div><p>' + e(typeof seg.result === 'object' ? seg.result?.summary || JSON.stringify(seg.result) : seg.result || '尚无已保存结果') + '</p>' + savedFollowup(seg) + (seg.occurredAt || seg.result?.occurredAt ? '<small class="bf-muted">结果发生：' + e(time(seg.occurredAt || seg.result?.occurredAt)) + '</small>' : '') + '</div>').join('') : '<p class="bf-muted">' + (row.viewIdentity === 'history' ? '本轮截止前暂无已保存的有权结果。' : '本轮尚无主动启动的执行段。') + '</p>') + '</div>').join('') : empty('暂无有权执行结果')) + '</div><div class="bf-card"><h3>节点与流转轨迹</h3>' + (runs.map(run => '<div class="bf-event"><time>' + e(time(run.enteredAt || run.at)) + '</time><div>进入节点 ' + e(run.name || run.nodeId) + '<p>' + e(ref(run.templateRef)) + ' · ' + e(run.nodeRunId) + ' · ' + e(run.roundId || '') + ' · ' + e(nameTenant(run.tenantId)) + '</p></div></div>').join('') || '<p class="bf-muted">当前历史范围无可见节点轨迹。</p>') + events.map(event => '<div class="bf-event"><time>' + e(time(event.at || event.occurredAt)) + '</time><div>' + e(({ SWITCH_BACKUP: '主动切换备用', TRANSFER: '租户归属转交', ADVANCE: '人工推进节点', ASSIGN: '本租户责任分配', IMPORT: '新业务导入' })[event.type] || event.type) + '<p>' + e(event.reason || event.message || '') + (event.sourceTenantId || event.targetTenantId ? e(nameTenant(event.sourceTenantId)) + ' → ' + e(nameTenant(event.targetTenantId)) : event.assignment ? '执行责任：' + e(event.assignment.name || event.assignment.resourceId) : event.nodeId ? '节点：' + e(event.nodeId) : '') + (event.actorAccountId ? ' · 操作者：' + e(nameAccount(event.actorAccountId)) : '') + (event.from || event.to ? '<br>原：' + e(eventRef(event.from)) + '<br>新：' + e(eventRef(event.to)) : '') + '</p></div></div>').join('') + '</div>';
  }
  function eventRef(value) { return typeof value === 'object' && value ? [value.templateRef ? ref(value.templateRef) : value.templateId ? ref(value) : '', value.nodeId, value.tenantId ? nameTenant(value.tenantId) : ''].filter(Boolean).join(' · ') : value || '—'; }
  function renderControls(row) {
    if (row.viewIdentity !== 'current') return '<div class="bf-card"><h3>' + e(identityNames[row.viewIdentity] || '只读查看') + '</h3><p class="bf-muted">当前有权视角仅可查询记录与已授权轨迹。</p></div>' + renderManualResult(row);
    const permission = row.permissions || {}, reasons = row.reasons || {}, node = row.currentNode;
    const actions = [
      ['分配本租户责任', 'openAssign(' + arg(row.recordId) + ')', 'assign', 'FUNC-11214'],
      ['主动启动本次处理', 'openStart()', 'start', 'FUNC-11205'],
      ['确认推进后续节点', 'openAdvance()', 'advance', 'FUNC-11215'],
      ['转交租户归属', 'openTransfer()', 'transfer', 'FUNC-11204']
    ];
    return '<div class="bf-card bf-control"><h3>当前节点办理</h3><div>' + tag(nodeTypes[node?.type] || '当前节点') + '<p>' + e(node?.name || row.nodeId) + '</p><p class="bf-muted">职责：' + e(dutyNames[node?.duty] || node?.duty || '—') + '<br>允许方式：' + e((node?.methods || []).map(method => methodNames[method]).join('、') || '本节点无处理方式') + '</p></div><div class="bf-note">执行：' + e(executionNames[row.execution?.state] || '待核') + '<br>不再呼叫：' + (row.execution?.noMoreCalls === true ? '已核定（Mock）' : '尚未核定') + '</div>' + actions.map(([label, fn, key, feature]) => '<div>' + action(label, fn, feature, key === 'start' ? 'btn btn-primary' : 'btn', !permission[key]) + (!permission[key] ? '<p class="bf-blocked">' + e(reasons[key] || '当前节点或资格不支持本次办理。') + '</p>' : '') + '</div>').join('') + '</div>' + renderManualResult(row) + renderSimulation(row);
  }
  function ownManualSegments(row) { const round = row.rounds?.at(-1), segment = round?.segments?.at(-1); return segment?.method === 'MANUAL' && segment.tenantId === window.AppState?.effectiveAccess().tenantId && !segment.saved ? [{ ...segment, roundNumber: round.number }] : []; }
  function manualResultSegments(row) {
    if (row.viewIdentity === 'regulator') return [];
    if (row.pendingManualResults?.length) return row.pendingManualResults;
    return row.viewIdentity === 'current' ? ownManualSegments(row).map(seg => ({ ...seg, canSave: !!row.permissions?.saveResult, reason: row.reasons?.saveResult || '请先核定本段实际结束。' })) : [];
  }
  function renderManualResult(row) {
    const segments=manualResultSegments(row);if(!segments.length)return '';
    return segments.map(seg => {
      const original = row.viewIdentity === 'history' || seg.roundNumber !== row.rounds?.at(-1)?.number;
      return '<div class="bf-card bf-control" data-feature="FUNC-11206" data-bf-original-manual="'+e(seg.segmentId)+'"><h3>'+(original?'待补录的原人工结果':'本段人工结果')+'</h3><p class="bf-muted">第 '+e(seg.roundNumber)+' 轮 · '+e(time(seg.endedAt))+'</p><p class="bf-muted">'+(original?'仅补齐本租户已结束人工段的结果，不改变当前归属或节点。':'沿用本记录固定的客户业务表单，导入信息、接口查询与字段必填均在原段核对。')+'</p>'+action(original?'补录原人工结果':'填写并保存人工结果','openSaveResult('+arg(seg.segmentId)+')','FUNC-11206','btn btn-primary',!seg.canSave)+(!seg.canSave?'<p class="bf-blocked">'+e(seg.reason||'当前资格或原执行段状态不允许提交。')+'</p>':'')+'</div>';
    }).join('');
  }
  function renderSimulation(row) {
    const access = window.AppState.effectiveAccess(), segments = (row.rounds || []).flatMap(round => (round.segments || []).map(seg => ({ ...seg, roundNumber: round.number }))).filter(seg => seg.tenantId === access.tenantId && (access.roleCode === 'ADMIN' || seg.assignedAccountId === access.accountId || seg.actorAccountId === access.accountId));
    return '<details class="bf-card bf-simulation"><summary>Mock：执行事件与原段结果</summary><p>仅模拟本地执行侧状态与事件，原执行段身份保持固定。</p><div class="bf-form"><label>该条执行安排<select id="bfExecutionState"><option value="running">执行中</option><option value="queued">排队</option><option value="retry">待重呼</option><option value="unknown">执行证明待核</option><option value="ended-unconfirmed">结束，不再呼叫待核</option><option value="ended">该条结束且不再呼叫</option></select></label>' + action('应用模拟状态', 'simulateExecution()') + (segments.length ? '<label>事件关联原执行段<select id="bfEventSegment">' + segments.map(seg => '<option value="' + e(seg.segmentId) + '"' + (seg.segmentId === segments.at(-1).segmentId ? ' selected' : '') + '>第' + e(seg.roundNumber) + '轮 · ' + e(methodNames[seg.method]) + ' · ' + e(seg.nodeId) + ' · ' + e(seg.segmentId) + '</option>').join('') + '</select></label><label>本轮通话终态（仅本地模拟）<select id="bfCallStatus"><option value="">未提供终态</option><option value="ANSWERED">已接通</option><option value="UNANSWERED">未接通</option><option value="PENDING">终态待核</option></select></label><label>结果实际发生时间（选填）<input type="datetime-local" step="1" id="bfEventAt"></label><label>模拟结果摘要<input id="bfEventSummary" placeholder="自动处理结果"></label><label>结果保存响应<select id="bfEventOutcome"><option value="success">明确保存</option><option value="fail">保存失败</option><option value="unknown-committed">响应未知，实际已保存</option><option value="unknown-uncommitted">响应未知，实际未保存</option><option value="unknown-pending">响应未知，实际仍待核</option></select></label><div class="bf-actions">' + action('模拟受理事件', 'segmentEvent(\'accepted\')') + action('模拟执行中事件', 'segmentEvent(\'running\')') + action('模拟本段结束', 'segmentEvent(\'end\')') + action('模拟终态核对', 'segmentEvent(\'call-result\')') + action('模拟自动结果事件', 'segmentEvent(\'result\')') + action('重放同一结果事件', 'segmentEvent(\'result\',true)') + '</div>' : '<p class="bf-muted">主动启动后可选择本租户有权原执行段。</p>') + '</div></details>';
  }
  function currentDetail() { const result = call('detail', selectedId); if (result.status !== 'success') { feedback = result; refresh(); return null; } return result.data; }
  function beginDetailDialog(kind, permission) {
    const row = currentDetail(); if (!row) return null;
    if (!row.permissions?.[permission || kind]) { feedback = { status: 'failed', message: row.reasons?.[permission || kind] || '当前身份或节点不支持本次办理。' }; refresh(); return null; }
    dialog = { kind, row, requestId: 'BF-' + kind.toUpperCase() + '-' + crypto.randomUUID(), context: activeContext, busy: false }; return row;
  }
  function openStart() {
    const row = beginDetailDialog('start'); if (!row) return;
    const methods = (row.currentNode?.methods || []).map(method => ({ method, result: call('resources', method) })).filter(item => item.result.status === 'success' && item.result.data?.length);
    dialog.methods = methods;
    openLayer('主动启动本次处理', '<div class="bf-note">' + e(row.businessCode) + ' · ' + e(row.currentNode?.name) + '<br>本次仅受理一个执行段；执行结束、结果保存与节点推进分别确认。</div><div class="bf-form"><label>本次处理方式<select id="bfStartMethod" onchange="BusinessFlow.changeStartMethod()">' + selectOptions(methods, methods[0]?.method || '', r => r.method, r => methodNames[r.method], methods.length ? '请选择本次方式' : '当前无合法方式资源') + '</select></label><label>本租户执行资源<select id="bfStartResource"></select></label></div>' + outcomeControl(), '确认主动启动', 'start', true);
    changeStartMethod();
  }
  function changeStartMethod() { const method = document.getElementById('bfStartMethod')?.value, result = dialog?.methods?.find(item => item.method === method)?.result, el = document.getElementById('bfStartResource'); if (el) el.innerHTML = selectOptions(result?.data || [], '', r => r.resourceId, r => r.name || r.resourceId, result?.data?.length ? '请选择本租户资源' : '暂无合法资源'); }
  function openAdvance() {
    const row=beginDetailDialog('advance');if(!row)return;
    const ret=call('evaluatePaths',row.recordId);if(ret.status!=='success'){feedback=ret;dialog=null;refresh();return;}
    dialog.evaluationToken=ret.data.evaluationToken;
    const allowed=new Set((row.allowedNext||[]).map(x=>x.nodeId));
    dialog.paths=(ret.data.edgeEvaluations||[]).filter(x=>x.status==='MATCHED'&&x.selectable!==false&&allowed.has(x.toNodeId));
    openLayer('确认推进后续节点','<div class="bf-note">当前：'+e(row.currentNode?.name)+'<br>请选择一条符合条件的本租户路径；确认后不会自动执行下一处理。</div><div class="bf-form"><label>后续路径<select id="bfNextEdge">'+selectOptions(dialog.paths,'',x=>x.edgeId,x=>x.toName||x.toNodeId,'请选择符合条件的路径')+'</select></label></div>'+outcomeControl(),'确认推进','advance',true);
  }
  function openTransfer() {
    const row=beginDetailDialog('transfer');if(!row)return;
    const ret=call('transferContext',row.recordId);if(ret.status!=='success'){feedback=ret;dialog=null;refresh();return;}
    const ctx=ret.data,d=ctx.storeDestination||{};dialog.transferContext=ctx;dialog.evaluationToken=ctx.evaluationToken;
    const allowed=new Set((row.transferNext||[]).map(x=>x.nodeId));dialog.paths=(ctx.edgeEvaluations||[]).filter(x=>x.status==='MATCHED'&&x.selectable!==false&&allowed.has(x.toNodeId));
    let target='';
    if(d.status==='UNASSIGNED'&&d.manualAllowed)target='<label>本次承接门店<select id="bfTransferTarget">'+selectOptions(d.candidates||[],'',x=>x.tenantId,x=>x.name||x.tenantId,'请选择同品牌有效门店')+'</select></label><p class="bf-note">由总部管理员本次人工指派；保留客户原意向信息。</p>';
    else target='<label>本次目标租户<input readonly value="'+e(d.target?.name||d.reason||'目标待核')+'"></label>';
    openLayer(ctx.direction==='STORE_TO_HQ'?'上交品牌总部':'下发门店','<div class="bf-note">'+e(row.businessCode)+' · '+e(d.label||'目标定位')+'<br>'+e(d.reason||'核对目标和路径后确认转交，成功即切换归属。')+'</div><div class="bf-form">'+target+'<label>目标接续路径<select id="bfTransferNextEdge">'+selectOptions(dialog.paths,'',x=>x.edgeId,x=>x.toName||x.toNodeId,'请选择符合条件的接续路径')+'</select></label></div><p class="bf-note">该条执行须已结束且不再呼叫；条件依赖值须可核，转交不额外要求全部前段结果先保存。</p>'+outcomeControl(),'确认转交','transfer',true);
  }
  function keepManualDraft() { const id = document.getElementById('bfManualSegment')?.value; if (id) manualDrafts[id] = document.getElementById('bfManualSummary')?.value || ''; }
  function manualSegmentChanged() { const id = document.getElementById('bfManualSegment')?.value, el = document.getElementById('bfManualSummary'); if (el) el.value = manualDrafts[id] || ''; }
  function openSaveResult(segmentId) {
    const row=currentDetail();if(!row)return;
    const segments=manualResultSegments(row),seg=segmentId?segments.find(item=>item.segmentId===segmentId):segments.find(item=>item.canSave);
    if(!seg?.canSave){feedback={status:'failed',message:seg?.reason||'当前身份或原执行段不允许保存人工结果。'};refresh();return;}
    dialog={kind:'saveResult',row,requestId:'BF-SAVERESULT-'+crypto.randomUUID(),context:activeContext,busy:false};
    const ret=call('followupContext',row.recordId,seg.segmentId);if(ret.status!=='success'){feedback=ret;dialog=null;refresh();return;}
    if(!Number.isSafeInteger(ret.data?.revision)){feedback={status:'failed',message:'原执行段版本无法核定，请刷新后重试。'};dialog=null;refresh();return;}
    dialog.row={...row,revision:ret.data.revision};
    const draft=manualDrafts[seg.segmentId];dialog.segmentId=seg.segmentId;dialog.providedFields=new Set(draft?.providedFieldIds||[]);dialog.followup={call:ret.data.call,values:draft?.values||ret.data.values};
    const summary=typeof draft==='string'?draft:draft?.summary||'';
    openLayer('提交原执行段人工结果','<div class="bf-note">原执行段：'+e(seg.segmentId)+'<br>字段与接口控件使用本记录固定表单，保存至同一原段。</div>'+CustomerFollowup.form(dialog.followup.values,dialog.followup.call,'bf-followup','BusinessFlow.updateFollowup')+'<div class="bf-form"><label>跟进摘要（选填）<textarea id="bfSaveSummary">'+e(summary)+'</textarea></label></div>'+outcomeControl(),'确认保存人工结果','saveResult');
  }
  function detailDialogAction(ctx, options) {
    let payload;
    if (ctx.evaluationToken) options.expectedEvaluationToken=ctx.evaluationToken;
    if (ctx.kind === 'start') payload = { method: document.getElementById('bfStartMethod')?.value, resourceId: document.getElementById('bfStartResource')?.value };
    else if(ctx.kind==='advance'){const edge=ctx.paths?.find(x=>x.edgeId===document.getElementById('bfNextEdge')?.value);if(!edge){setDialogFeedback({status:'failed',message:'请先选择本次后续路径。'});return null;}payload={edgeId:edge.edgeId,nextNodeId:edge.toNodeId};}
    else if(ctx.kind==='transfer'){const edge=ctx.paths?.find(x=>x.edgeId===document.getElementById('bfTransferNextEdge')?.value),d=ctx.transferContext?.storeDestination||{};if(!edge){setDialogFeedback({status:'failed',message:'请先选择本次接续路径。'});return null;}payload={edgeId:edge?.edgeId,nextNodeId:edge?.toNodeId,targetTenantId:d.status==='UNASSIGNED'?document.getElementById('bfTransferTarget')?.value:d.target?.tenantId,resolutionToken:d.resolutionToken};}
    else if (ctx.kind === 'saveResult') { const validated=CustomerFollowup.validate(ctx.followup?.values,ctx.followup?.call);if(!validated.ok){setDialogFeedback({status:'failed',message:validated.message});if(validated.field){CustomerFollowup.revealField('bf-followup',ctx.followup.call);document.getElementById('bf-followup-'+validated.field)?.focus();}return null;}payload = { segmentId: ctx.segmentId, summary: document.getElementById('bfSaveSummary')?.value, values:validated.values, providedFieldIds:[...(ctx.providedFields||[])] }; manualDrafts[ctx.segmentId] = {summary:payload.summary||'',values:ctx.followup.values,providedFieldIds:[...(ctx.providedFields||[])]}; }
    else return null;
    return () => call(ctx.kind, ctx.row.recordId, payload, options);
  }
  function simulateExecution() { const row = currentDetail(); if (!row || row.viewIdentity !== 'current') return; const state = document.getElementById('bfExecutionState')?.value; feedback = call('simulateExecution', row.recordId, state, { requestId: 'BF-SIM-' + crypto.randomUUID(), expectedRevision: row.revision }); refresh(); }
  function segmentEvent(type, repeat) {
    const row = currentDetail(); if (!row || row.viewIdentity !== 'current') return;
    const segmentId = document.getElementById('bfEventSegment')?.value, rawTime = document.getElementById('bfEventAt')?.value, summary = document.getElementById('bfEventSummary')?.value;
    const eventId = type === 'call-result' ? 'MOCK-CALL-RESULT-'+crypto.randomUUID() : type === 'result' ? 'MOCK-RESULT-' + segmentId : 'MOCK-' + type.toUpperCase() + '-' + segmentId;
    const payload = { segmentId, eventId, type, summary: summary || 'Mock 自动处理结果', occurredAt: rawTime ? new Date(rawTime).toISOString() : undefined };
    if(type==='end'||type==='call-result'){const terminal=document.getElementById('bfCallStatus')?.value;const original=row.rounds?.flatMap(x=>x.segments||[]).find(x=>x.segmentId===segmentId);if(type==='call-result'&&!terminal){feedback={status:'failed',message:'请先选择待核或明确通话终态。'};refresh();return;}if(terminal)payload.callEvidence={callId:original?.callEvidence?.callId||'MOCK-CALL-'+segmentId,endedAt:type==='call-result'?original?.endedAt:payload.occurredAt||new Date().toISOString(),status:terminal==='PENDING'?null:terminal,known:terminal!=='PENDING',simulation:true};}
    const result = call('executionEvent', row.recordId, payload, { requestId: 'BF-EVENT-' + crypto.randomUUID(), outcome: type === 'result' ? document.getElementById('bfEventOutcome')?.value || 'success' : 'success' });
    feedback = result; rememberPending(result, '原段结果事件', row.recordId); refresh();
  }
  function init(options) { if (!options?.batchKey && options?.routeKey === 'business-records' && listState.status === 'loading') setTimeout(loadList, 60); }
  function renderBatchRecords(options) {
    syncContext(); if(batchDataContext?.batchKey!==options.batchKey)filters.destinationStatus=options.originBatch?.destinationStatusFilter||''; batchDataContext={batchKey:options.batchKey,originBatch:options.originBatch||batchDataContext?.originBatch||null};
    const ret=call('batchRecords',options.batchKey);
    if(ret.status!=='success')return '<section class="platform-page business-flow-page"><h1>批次业务数据</h1>'+notice(ret)+action('返回导入详情','back()')+'</section>';
    const b=ret.data,records=(b.records||[]).filter(r=>(!filters.code||(r.businessCode||'').includes(filters.code))&&(!filters.identity||r.viewIdentity===filters.identity)&&(!filters.destinationStatus||r.storeDestination?.direction==='HQ_TO_STORE'&&r.storeDestination.status===filters.destinationStatus));
    return '<section class="platform-page business-flow-page" data-page="PAGE-11203"><div class="page-title-row"><div><h1>'+e(b.name)+' · 业务数据</h1><p>'+e(b.categoryName)+' · '+records.length+' 条有权记录</p></div><div class="page-actions">'+action('返回导入详情','back()')+'</div></div>'+(b.partialVisibility?'<div class="bf-note amber">仅显示当前身份有权记录，原批次其他行不在本次范围。</div>':'')+notice()+'<div class="filter-panel"><label class="field">业务编码<input id="bfCode" value="'+e(filters.code||'')+'" placeholder="按原业务编码查询"></label><label class="field">查看身份<select id="bfIdentity"><option value="">全部有权记录</option><option value="current"'+(filters.identity==='current'?' selected':'')+'>当前负责</option><option value="history"'+(filters.identity==='history'?' selected':'')+'>转出历史</option><option value="regulator"'+(filters.identity==='regulator'?' selected':'')+'>监管只读</option></select></label>'+destinationFilter()+action('查询','query()','FUNC-11217','btn btn-primary')+action('重置','resetFilters()')+'</div><div class="bf-card">'+ui.table([{key:'businessCode',label:b.records?.[0]?.categorySnapshot?.codeLabel||'业务编码'},{key:'categorySnapshot',label:'业务分类',render:(_,r)=>e(r.categorySnapshot?.name||r.categoryName||b.categoryName)},{key:'fields',label:'分类字段摘要',render:(_,r)=>fieldSummary(r)},{key:'viewIdentity',label:'查看范围',render:(v,r)=>e(identityNames[v]||r.scopeLabel||'有权资料')},{key:'currentNode',label:'当前模板与节点',render:(v,r)=>r.viewIdentity==='history'?'历史截止范围':r.mechanism==='LEGACY'?'原查询与处理':e(ref(r.templateRef))+'<small>'+e(v?.name||'—')+'</small>'},{key:'storeDestination',label:'门店目标',render:(_,r)=>destinationSummary(r)},{key:'execution',label:'处理与保存',render:(_,r)=>statusSummary(r)},{key:'recordId',label:'操作',render:v=>'<button class="btn-link" onclick="CustomerTasks.openBatchRecord('+arg(v)+','+arg(options.batchKey)+')">查看记录详情</button>'}],records,{emptyText:'当前条件下暂无有权记录'})+'</div></section>';
  }
  function returnToBatch() {
    const target=detailOrigin||batchDataContext?.originBatch;
    if(target){if(window.RouteRuntime?.secondaryDepth()>0)return RouteRuntime.back();return window.CustomerTasks?.restoreBatchContext(target);}
    if(window.RouteRuntime?.secondaryDepth()>0)return RouteRuntime.back();
    return navigateTo('customer-tasks');
  }
  function canEditFollowup(source) {
    if(!source||!dialog||dialog.kind!=='saveResult'||dialog.busy||dialog.unknown||!dialog.followup||dialog.context!==contextKey())return false;
    if(source.businessFlowRecordId!==dialog.row.recordId||source.businessFlowSegmentId!==dialog.segmentId)return false;
    const ret=call('followupContext',source.businessFlowRecordId,source.businessFlowSegmentId);
    if(ret.status!=='success')return false;
    return ['businessFlowRecordId','businessFlowSegmentId','callId','tenantId','enterpriseId','accountId','businessType'].every(key=>String(ret.data.call[key]||'')===String(source[key]||''));
  }
  function updateFollowup(field,value) {
    if(!dialog?.followup||!canEditFollowup(dialog.followup.call))return;
    const next=window.CustomerFollowup?.update(dialog.followup.values,dialog.followup.call,field,value);if(!next)return;
    dialog.providedFields=dialog.providedFields||new Set();dialog.providedFields.add(field);dialog.followup.values=next;manualDrafts[dialog.segmentId]={summary:document.getElementById('bfSaveSummary')?.value||'',values:next,providedFieldIds:[...dialog.providedFields]};
    const error=document.getElementById('bfDialogFeedback');if(error)error.textContent='';
    if(field==='businessType'){const host=document.querySelector('#business-flow-dialog .customer-followup-form');if(host)host.outerHTML=CustomerFollowup.form(next,dialog.followup.call,'bf-followup','BusinessFlow.updateFollowup');}
  }
  function savedFollowup(seg){return seg.result?.values&&window.CustomerFollowup?CustomerFollowup.detail(seg.result.values,{}):'';}

  const api = {canEditFollowup,updateFollowup, openStart, changeStartMethod, openAdvance, openTransfer, keepManualDraft, manualSegmentChanged, openSaveResult, simulateExecution, segmentEvent, render(options) { return options?.view === 'detail' || options?.routeKey === 'business-record-detail' ? renderDetail(options) : options?.batchKey ? renderBatchRecords(options) : window.CustomerTasks.render({routeKey:'customer-tasks',preserveFilters:true}); }, init, query, resetFilters, open, openImport, importCategory, addImportRow, removeImportRow, previewImport, parseImportPaste, readImportFile, openAssign, changeAssignmentType, submitDialog, closeDialog, reconcile, locateBatch, legacy, back:returnToBatch, refresh, selected: () => selectedId, filters: () => ({ ...filters }), captureNavigationState: () => ({ filters: { ...filters }, selectedId,detailOrigin,batchDataContext }), restoreNavigationState(state) { if (state) { filters = state.filters || {}; selectedId = state.selectedId || selectedId;detailOrigin=state.detailOrigin||null;batchDataContext=state.batchDataContext||null; } } };
  window.BusinessFlow = api; window.Pages = window.Pages || {}; window.Pages['business-records'] = api; window.Pages['business-record-detail'] = api;
})();
