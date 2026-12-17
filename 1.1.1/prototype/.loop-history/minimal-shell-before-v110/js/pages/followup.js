(function () {
  'use strict';
  const T = Trial, M = Mock, h = T.h;
  let picker = null, pickerSerial = 0;
  const button = (label, action, attrs, primary) => { const html = T.button(label, action, attrs || ''); return primary ? html.replace('class="btn"', 'class="btn btn-primary"') : html; };
  const disabled = test => test ? ' disabled' : '';
  const sourceName = field => M.entry(field.dictionaryId)?.name || '来源未配置';
  const formatTime = value => new Date(value).toLocaleString('zh-CN', { hour12: false });
  const matches = (item, term) => (item.name + ' ' + item.code).toLowerCase().includes(term.toLowerCase().trim());
  function valueState(field) {
    const value = M.form.values[field.id];
    if (!value) return ['未选择', ''];
    if (!M.available(field.dictionaryId)) return ['来源不可用', 'red'];
    if (value.state === 'unavailable') return ['恢复后待确认', 'orange'];
    if (value.entryId !== field.dictionaryId) return ['来源已调整，待重选', 'orange'];
    if (value.state === 'pending') return ['待重选／确认', 'orange'];
    if (!M.selectionValid(field.id)) return ['当前条件待核验', 'orange'];
    return ['已确认', 'green'];
  }
  function selectionField(field) {
    const value = M.form.values[field.id], state = valueState(field), series = field.kind === 'series';
    const currentQuery = series ? M.seriesQueries[field.id] : M.query;
    const available = M.available(field.dictionaryId), editable = M.canEdit();
    const attrs = ' data-id="' + h(field.id) + '"';
    let message = !available ? '来源不可用；已填内容保留，请联系管理员或清除后按原规则保存。' : '';
    if (available && value && value.state === 'unavailable') message = '来源已恢复，请重新查询并明确确认当前值。';
    if (!series && !message) message = M.query.message;
    const canConfirm = !series && value && !M.storeEffective() && M.query.status === 'complete' && M.query.scopeKey === M.currentScope() && M.query.items.some(item => item.code === value.code && item.type === value.type);
    return '<section class="intention-field ' + (series ? '' : 'intention-store') + '"><div class="intention-label"><strong>' + h(field.name) + (field.required ? '<span class="required">*</span>' : '') + '</strong>' + T.tag(state[0], state[1]) + '</div><div class="selection-value">' + (value ? '<span class="selection-name">' + h(value.name) + '</span><small>' + h(value.code) + (value.type ? ' · ' + h(value.type) : '') + '</small>' : '<span class="muted">请选择' + (series ? '车系' : '门店') + '</span>') + '</div><div class="selection-actions">' + button(series ? '查询／选择车系' : '查询／选择门店', series ? 'fuOpenSeries' : 'fuOpenStores', attrs + disabled(!editable || !available || currentQuery?.status === 'loading')) + (value ? button('清除', 'fuClear', attrs + disabled(!editable)) : '') + (canConfirm ? button('确认当前门店', 'fuConfirmStore', disabled(!editable), true) : '') + '</div><div class="selection-source">来源：' + h(sourceName(field)) + '</div>' + (message ? '<p class="help ' + (!available || ['partial', 'failed'].includes(currentQuery?.status) ? 'followup-warn' : '') + '">' + h(message) + '</p>' : '') + (!series ? '<div class="store-query-state">' + queryTag(M.query) + '<span>多个车系按结果并集展示，重复门店只显示一次。</span></div>' : '') + '</section>';
  }
  function queryTag(query) {
    const labels = { idle: ['尚未查询', ''], loading: ['查询中', 'blue'], partial: ['部分失败，禁止新选', 'orange'], failed: ['查询失败，禁止新选', 'red'], complete: [query.items.length ? '完整查询成功' : '完整查询：无匹配', query.items.length ? 'green' : ''] };
    const state = labels[query.status] || labels.idle;
    return T.tag(state[0], state[1]);
  }
  function clearSaveFeedback() {
    if (!['invalid', 'error'].includes(M.saveState.status)) return;
    M.saveState = { status: 'idle', message: '' };
    document.querySelector('[data-followup-save-feedback]')?.remove();
  }
  function workbench() {
    const editable = M.canEdit(), saving = M.saveState.status === 'saving', original = M.original;
    const result = { answered: '客户已接通', unanswered: '客户明确未接', inbound: '呼入 · 客户未接', unknown: '接听状态未知' }[M.callResult];
    const saveMessage = M.saveState.message ? '<div class="hint ' + (['error', 'invalid'].includes(M.saveState.status) ? 'warning' : '') + '" role="status" data-followup-save-feedback>' + h(M.saveState.message) + '</div>' : '';
    return '<section class="page"><div class="page-header"><div><h1>坐席工作台</h1><p>客户业务信息 · 本次通话已结束，填写本次跟进</p></div>' + T.tag(M.form.completed ? '本次已保存' : '话后填写', M.form.completed ? 'green' : 'blue') + '</div><div class="followup-layout"><aside><div class="card"><div class="card-head"><h2>客户原始信息</h2>' + T.tag('只读') + '</div><div class="card-body"><div class="customer-heading"><span class="customer-avatar">林</span><div><strong>' + h(original.customerName) + '</strong><small>' + h(original.phone) + '</small></div></div><dl class="original-values"><dt>原导入意向车系</dt><dd>' + h(original.series) + '</dd><dt>原导入意向门店</dt><dd>' + h(original.store) + '</dd></dl><p class="help">原始信息独立保留。确认匹配后，才带入本次填写。</p>' + button('确认原始意向并带入', 'fuBring', disabled(!editable || saving), true) + '</div></div><div class="card"><div class="card-head"><h2>本次通话</h2></div><div class="card-body"><dl class="followup-meta"><dt>通话编号</dt><dd>' + h(M.call.callId) + '</dd><dt>通话类型</dt><dd>' + h(M.call.callType) + ' · ' + h(M.call.direction) + '</dd><dt>客户状态</dt><dd>' + h(result) + '</dd><dt>填写人</dt><dd>当前坐席 · 本人通话</dd></dl></div></div></aside><div><div class="card"><div class="card-head"><h2>本次跟进信息</h2><small>带 * 的项目沿业务分类设置</small></div><div class="card-body"><div class="intention-grid">' + M.seriesFields().map(selectionField).join('') + (M.storeField() ? selectionField(M.storeField()) : '') + '</div><div class="legacy-fields"><label class="field"><span>计划到店门店 <small>原有文本字段</small></span><input aria-label="计划到店门店" data-action="fuText" data-event="input" data-key="plannedStoreName" value="' + h(M.form.plannedStoreName) + '" placeholder="填写原有计划到店门店"' + disabled(!editable || saving) + '></label><label class="field"><span>跟进备注</span><textarea aria-label="跟进备注" data-action="fuText" data-event="input" data-key="remark" placeholder="填写本次跟进说明"' + disabled(!editable || saving) + '>' + h(M.form.remark) + '</textarea></label></div>' + saveMessage + '</div><div class="followup-save-bar"><span class="help">' + (M.form.completed ? '已保存记录在通话详情和客户档案中只读展示。' : '失败时保留当前填写，可补齐后重试。') + '</span><div class="actions">' + (M.form.completed ? button('查看通话记录', 'fuRecords') + button('查看客户档案', 'fuCustomers') : button(saving ? '正在保存…' : '保存本次跟进', 'fuSave', disabled(!editable || saving), true)) + '</div></div></div></div></div></section>';
  }
  function pickerQuery() { return picker?.kind === 'series' ? M.seriesQueries[picker.id] || { status: 'idle', items: [], message: '请查询车系' } : M.query; }
  function pickerResults() {
    if (!picker) return '';
    const query = pickerQuery(), field = M.field(picker.id), term = picker.search || '';
    const current = field && M.form.values[field.id];
    const complete = query.status === 'complete';
    const currentScope = picker.kind === 'series' || query.scopeKey === M.currentScope();
    const canChoose = complete && currentScope && M.canEdit() && M.available(field?.dictionaryId);
    if (query.status === 'loading') return '<div class="picker-empty"><span class="loading-dot"></span><strong>正在查询，请稍候</strong>原填写内容保留。</div>';
    if (!complete) return '<div class="picker-empty"><strong>' + (query.status === 'partial' ? '尚未查全，暂不能新选门店' : query.status === 'failed' ? '查询失败，请重试' : '当前查询已失效') + '</strong><p>' + h(query.message) + '</p>' + button('重新查询', 'fuPickerRetry') + '</div>';
    const rows = query.items.filter(item => matches(item, term));
    return '<p class="picker-count">完整结果 ' + query.items.length + ' 项，当前显示 ' + rows.length + ' 项</p>' + (rows.length ? '<div class="candidate-list">' + rows.map(item => '<div class="candidate-row"><div><strong>' + h(item.name) + '</strong><small>' + h(item.code) + ' · ' + h(item.type) + '</small></div>' + button(current?.code === item.code ? '确认此项' : '选择', 'fuPick', ' data-id="' + h(picker.id) + '" data-code="' + h(item.code) + '"' + disabled(!canChoose)) + '</div>').join('') + '</div>' : '<div class="picker-empty"><strong>' + (query.items.length ? '没有符合搜索条件的结果' : '完整查询成功，暂无匹配数据') + '</strong>' + (query.items.length ? '仅筛选当前显示，不改变已有选择的有效性。' : '请调整车系条件，或稍后重新查询。') + '</div>');
  }
  function refreshPicker() {
    if (!picker || !document.getElementById('trial-dialog').open || T.page !== 'workbench') return;
    const field = M.field(picker.id), query = pickerQuery();
    if (!field) return;
    document.getElementById('dialog-title').textContent = '选择' + field.name;
    document.getElementById('dialog-body').innerHTML = '<div class="picker-summary">' + queryTag(query) + '<p class="help">' + (picker.kind === 'store' ? '按关联车系查询全部门店，查全后才可选择。' : '请选择接口返回的车系，不支持自定义填写。') + '</p></div><label class="field"><span>搜索名称或编码</span><input aria-label="搜索候选名称或编码" data-action="fuSearch" data-event="input" value="' + h(picker.search || '') + '" placeholder="输入名称或编码"></label><div id="followup-picker-results">' + pickerResults() + '</div>';
  }
  async function runPickerQuery() {
    const token = picker?.token;
    if (!picker) return;
    const promise = picker.kind === 'series' ? M.querySeries(picker.id) : M.queryStores();
    refreshPicker();
    const result = await promise;
    if (picker?.token === token) { refreshPicker(); if (!result.ok) T.report(result); }
  }
  function openPicker(kind, id) {
    if (!M.canEdit()) return T.toast('当前不可填写', 'warn');
    picker = { kind, id, search: '', token: ++pickerSerial };
    T.openDialog('查询候选', '', button('关闭', 'fuPickerClose'));
    return runPickerQuery();
  }
  function snapshot(record) {
    return '<section class="drawer-section"><h3>本次意向 · 保存时名称</h3><dl class="snapshot-values">' + Object.values(record.fields).map(value => '<dt>' + h(value.fieldName) + '</dt><dd><strong>' + h(value.name) + '</strong><small>编码：' + h(value.code) + '</small></dd>').join('') + (Object.keys(record.fields).length ? '' : '<dt>本次意向</dt><dd class="muted">未填写（沿原未接通规则保存）</dd>') + '</dl><p class="help">名称取本次保存快照，不随上游改名变化。</p></section><section class="drawer-section"><h3>原导入信息</h3><dl class="snapshot-values"><dt>原意向车系</dt><dd>' + h(record.original.series) + '</dd><dt>原意向门店</dt><dd>' + h(record.original.store) + '</dd></dl></section><section class="drawer-section"><h3>跟进信息</h3><dl class="snapshot-values"><dt>计划到店门店</dt><dd>' + h(record.plannedStoreName || '—') + '</dd><dt>跟进备注</dt><dd class="snapshot-remark">' + h(record.remark || '—') + '</dd><dt>保存时间</dt><dd>' + h(formatTime(record.savedAt)) + '</dd></dl></section>';
  }
  function emptyRecords(kind) {
    return '<div class="card"><div class="empty-state"><div class="empty-record-icon">' + (kind === 'records' ? '话' : '客') + '</div><strong>当前租户暂无已保存的模拟跟进</strong><p>保存本次跟进后，可在这里查看只读结果。</p>' + (M.role === 'agent' ? button('返回坐席填写', 'fuWorkbench', '', true) : '<p class="help">可通过演示工具切换为坐席，完成一次模拟填写。</p>') + '</div></div>';
  }
  function readonlyPage(kind) {
    const records = M.records, customers = kind === 'customers', latest = records[0];
    const rows = customers && latest ? [latest] : records;
    return '<section class="page"><div class="page-header"><div><h1>' + (customers ? '客户目录' : '通话记录') + '</h1><p>' + (customers ? '客户档案展示最近一次已保存的跟进结果' : '打开通话详情，查看该次保存的字段快照') + '</p></div>' + T.tag('只读结果') + '</div>' + (!rows.length ? emptyRecords(kind) : '<div class="card"><div class="card-head"><h2>' + (customers ? '客户列表' : '已保存通话') + '</h2><span class="count">共 ' + rows.length + ' 条</span></div><div class="table-wrap"><table><thead><tr><th>客户</th><th>' + (customers ? '最近跟进时间' : '通话编号') + '</th><th>本次意向门店</th><th>操作</th></tr></thead><tbody>' + rows.map(record => { const store = record.fields[M.storeField()?.id]; return '<tr><td>' + h(record.customerName) + '<span class="sub">' + h(record.original.phone) + '</span></td><td>' + h(customers ? formatTime(record.savedAt) : record.callId) + (!customers ? '<span class="sub">' + h(formatTime(record.savedAt)) + '</span>' : '') + '</td><td>' + h(store?.name || '—') + '</td><td>' + button(customers ? '查看客户档案' : '查看通话详情', customers ? 'fuOpenCustomer' : 'fuOpenRecord', ' data-id="' + h(record.id) + '"') + '</td></tr>'; }).join('') + '</tbody></table></div></div>') + '</section>';
  }
  window.TrialPages = window.TrialPages || {};
  window.TrialPages.followup = page => page === 'workbench' ? workbench() : readonlyPage(page);
  T.actions.fuOpenSeries = node => openPicker('series', node.dataset.id);
  T.actions.fuOpenStores = () => openPicker('store', M.storeField()?.id);
  T.actions.fuPickerClose = () => { picker = null; T.closeDialog(); };
  T.actions.fuPickerRetry = runPickerQuery;
  T.actions.fuSearch = node => { if (!picker) return; picker.search = node.value; document.getElementById('followup-picker-results').innerHTML = pickerResults(); };
  T.actions.fuPick = node => {
    if (!picker || node.dataset.id !== picker.id) return;
    const result = picker.kind === 'series' ? M.selectSeries(picker.id, node.dataset.code) : M.selectStore(node.dataset.code);
    if (result.ok) { clearSaveFeedback(); picker = null; T.closeDialog(); } T.report(result);
  };
  T.actions.fuClear = node => { const result = M.clear(node.dataset.id); if (result.ok) clearSaveFeedback(); return T.report(result); };
  T.actions.fuConfirmStore = () => { const result = M.confirmStore(); if (result.ok) clearSaveFeedback(); return T.report(result); };
  T.actions.fuBring = async () => { const before = JSON.stringify(M.form.values), result = await M.bringOriginal(); if (result.ok || before !== JSON.stringify(M.form.values)) clearSaveFeedback(); return T.report(result); };
  T.actions.fuText = node => { if (M.canEdit() && ['plannedStoreName', 'remark'].includes(node.dataset.key) && M.form[node.dataset.key] !== node.value) { M.form[node.dataset.key] = node.value; clearSaveFeedback(); } };
  T.actions.fuSave = async () => T.report(await M.save());
  T.actions.fuRecords = () => T.setPage('records');
  T.actions.fuCustomers = () => T.setPage('customers');
  T.actions.fuWorkbench = () => T.setPage('workbench');
  function openSnapshot(node, customer) {
    const record = M.records.find(value => value.id === node.dataset.id);
    if (!record) return T.toast('当前租户没有此记录', 'warn');
    T.openDrawer(customer ? '客户档案' : '通话详情', '<div class="snapshot-heading"><strong>' + h(record.customerName) + '</strong>' + T.tag('只读') + '</div><p class="help">' + h(record.callId) + ' · ' + h(formatTime(record.savedAt)) + '</p>' + snapshot(record));
  }
  T.actions.fuOpenRecord = node => openSnapshot(node, false);
  T.actions.fuOpenCustomer = node => openSnapshot(node, true);
})();
