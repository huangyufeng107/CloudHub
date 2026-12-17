/* Fictional, in-memory review data. This file defines no production API. */
(function (root) {
  'use strict';
  const copy = value => JSON.parse(JSON.stringify(value));
  const ok = (message = '操作完成', extra = {}) => ({ ok: true, message, ...extra });
  const fail = message => ({ ok: false, message });
  const wait = mode => new Promise(resolve => setTimeout(resolve, mode === 'delay' ? 1400 : 180));
  const M = { onChange: null }, emit = () => { if (typeof M.onChange === 'function') M.onChange(); };
  let configurations, journal, versions, serial, requests, generation, resultMode;
  const initialFields = () => [
    { id: 'series1', name: '本次意向车系', kind: 'series', dictionaryId: 'd-series', depends: [], required: true },
    { id: 'series2', name: '备选意向车系', kind: 'series', dictionaryId: 'd-series', depends: [], required: false },
    { id: 'store', name: '本次意向门店', kind: 'store', dictionaryId: 'd-store', depends: ['series1', 'series2'], required: true }
  ];
  const blankQuery = message => ({ status: 'idle', items: [], scopeKey: '', failedCodes: [], message: message || '请先选择至少一个车系' });
  const revision = id => versions[M.tenantId + ':' + id] || 0;
  const canConfigure = () => ['super', 'admin'].includes(M.role);
  const canEdit = () => M.role === 'agent' && !M.form.completed && M.call.phase === 'wrap' && M.call.objectAuthorized &&
    M.call.tenantId === M.tenantId && M.call.accountId === 'a-agent' && !!M.call.endedAt && M.call.endedAt !== '—';
  function resetForm() {
    generation += 1;
    M.form = { values: {}, plannedStoreName: '', remark: '', completed: false };
    M.query = blankQuery(); M.seriesQueries = {}; M.saveState = { status: 'idle', message: '' };
    M.call = { id: 'call-' + (++serial), callId: 'demo-' + serial, tenantId: M.tenantId, enterpriseId: 'demo-enterprise',
      accountId: 'a-agent', phase: 'wrap', objectAuthorized: true, endedAt: new Date().toISOString(), direction: '呼出', callType: '人工外呼', answered: true };
    resultMode = 'answered';
  }
  function init() {
    M.role = 'super'; M.tenantId = 't1'; serial = 0; requests = 0; generation = (generation || 0) + 1; journal = []; versions = {};
    M.capabilities = [{ id: 'c-series', name: '车系查询（模拟预置）', kind: 'series' }, { id: 'c-store', name: '专营店查询（模拟预置）', kind: 'store' }];
    M.tenants = [{ id: 't1', name: '星河汽车（模拟）' }, { id: 't2', name: '远山汽车（模拟）' }];
    M.dictionaries = [{ id: 'd-series', name: '意向车系数据', capabilityId: 'c-series', tenants: ['t1', 't2'], enabled: true },
      { id: 'd-store', name: '专营店数据', capabilityId: 'c-store', tenants: ['t1', 't2'], enabled: true }];
    configurations = { t1: initialFields(), t2: initialFields() };
    M.series = [{ code: 'NEV-A', name: '星云 A（模拟）', type: 'NEV' }, { code: 'NEV-B', name: '星云 B（模拟）', type: 'NEV' }, { code: 'ICE-A', name: '山海 A（模拟）', type: 'ICE' }];
    M.stores = [{ code: 'N01', name: '星河新能源一店（模拟）', type: 'NEV' }, { code: 'N02', name: '星河新能源中心店（模拟）', type: 'NEV' },
      { code: 'N03', name: '星河新能源三店（模拟）', type: 'NEV' }, { code: 'I01', name: '远山燃油专营店（模拟）', type: 'ICE' }];
    M.original = Object.freeze({ customerName: '林先生（模拟）', phone: '138****0011', series: '星云 A（导入原值）', store: '星河新能源一店（导入原值）',
      intentSeries: '星云 A（导入原值）', intentStore: '星河新能源一店（导入原值）', seriesCode: 'NEV-A', storeCode: 'N01' });
    M.env = { query: 'normal', saveFail: false }; resetForm(); emit(); return ok('已恢复初始模拟数据');
  }
  Object.defineProperties(M, {
    fields: { get: () => configurations[M.tenantId] },
    records: { get: () => copy(journal.filter(record => record.tenantId === M.tenantId)) },
    callResult: { get: () => resultMode, set: value => {
      if (!['answered', 'unanswered', 'inbound', 'unknown'].includes(value)) return;
      resultMode = value; M.call.direction = value === 'inbound' ? '呼入' : '呼出';
      M.call.callType = value === 'inbound' ? '呼入通话' : '人工外呼';
      M.call.answered = value === 'unknown' ? null : value === 'answered'; emit();
    } }
  });
  M.field = id => M.fields.find(field => field.id === id);
  M.entry = id => M.dictionaries.find(entry => entry.id === id);
  M.capability = id => M.capabilities.find(capability => capability.id === id);
  M.seriesFields = () => M.fields.filter(field => field.kind === 'series');
  M.storeField = () => M.fields.find(field => field.kind === 'store');
  M.available = id => !!M.entry(id)?.enabled && M.entry(id).tenants.includes(M.tenantId);
  M.references = id => Object.entries(configurations).flatMap(([tenantId, fields]) => fields.filter(field => field.dictionaryId === id).map(field => ({ tenantId, fieldId: field.id, name: field.name })));
  M.canEdit = canEdit;
  M.selectionValid = id => {
    const field = M.field(id), value = M.form.values[id];
    return !!field && !!value && value.state === 'valid' && value.entryId === field.dictionaryId && M.available(field.dictionaryId) &&
      (field.kind === 'store' ? M.storeEffective() : M.series.some(series => series.code === value.code));
  };
  const seriesInputs = () => (M.storeField()?.depends || []).map(id => ({ field: M.field(id), value: M.form.values[id] })).filter(row => row.field && row.value);
  const currentCodes = () => [...new Set(seriesInputs().filter(row => M.selectionValid(row.field.id)).map(row => row.value.code))].sort();
  M.currentScope = () => JSON.stringify({ tenant: M.tenantId, store: [M.storeField()?.dictionaryId, revision(M.storeField()?.dictionaryId)],
    sources: [...new Set(seriesInputs().map(row => row.field.dictionaryId))].sort().map(id => [id, revision(id)]), codes: currentCodes() });
  M.storeEffective = () => {
    const field = M.storeField(), value = field && M.form.values[field.id];
    return !!value && value.state === 'valid' && M.available(field.dictionaryId) && value.entryId === field.dictionaryId &&
      currentCodes().length > 0 && value.verifiedScope === M.currentScope();
  };
  function conditionsChanged() {
    requests += 1; M.query = blankQuery(currentCodes().length ? '车系条件已更新，请查询门店' : '请先选择至少一个车系');
    const field = M.storeField(), value = field && M.form.values[field.id];
    if (value && !seriesInputs().length && value.state !== 'unavailable') value.state = 'pending';
  }
  function sourceChanged(id, tenantIds) {
    tenantIds.forEach(tenantId => { const key = tenantId + ':' + id; versions[key] = (versions[key] || 0) + 1; });
    if (!tenantIds.includes(M.tenantId)) return;
    M.fields.filter(field => field.dictionaryId === id).forEach(field => {
      if (M.form.values[field.id] && !M.available(id)) M.form.values[field.id].state = 'unavailable';
      if (field.kind === 'series') M.seriesQueries[field.id] = { status: 'idle', items: [], message: '来源已变化，请重新查询' };
    });
    conditionsChanged();
  }
  M.saveDictionary = values => {
    if (M.role !== 'super') return fail('仅超级管理员可维护接口字典');
    const name = String(values.name || '').trim(), existing = values.id && M.entry(values.id);
    if (!name) return fail('请填写接口名称');
    if (values.id && !existing) return fail('接口条目不存在');
    if (existing) {
      if (values.capabilityId && values.capabilityId !== existing.capabilityId) return fail('此处仅编辑名称；更换能力请新增条目');
      existing.name = name;
    } else {
      if (!M.capability(values.capabilityId) || typeof values.enabled !== 'boolean') return fail('请选择预置能力和启用状态');
      if (!Array.isArray(values.tenants) || values.tenants.some(id => !M.tenants.some(tenant => tenant.id === id))) return fail('请选择有效租户');
      M.dictionaries.push({ id: 'dictionary-' + (++serial), name, capabilityId: values.capabilityId, tenants: [...new Set(values.tenants)], enabled: values.enabled });
    }
    emit(); return ok('接口条目已保存');
  };
  M.setEnabled = (id, enabled) => {
    const entry = M.entry(id); if (M.role !== 'super' || !entry) return fail('无权维护此接口');
    if (entry.enabled !== !!enabled) { entry.enabled = !!enabled; sourceChanged(id, M.tenants.map(tenant => tenant.id)); }
    emit(); return ok(enabled ? '已启用；旧值需重查确认' : '已停用；原配置与历史保留');
  };
  M.setTenants = (id, ids) => {
    const entry = M.entry(id); if (M.role !== 'super' || !entry) return fail('无权维护此接口');
    if (!Array.isArray(ids) || ids.some(value => !M.tenants.some(tenant => tenant.id === value))) return fail('租户范围无效');
    const next = [...new Set(ids)], changed = M.tenants.filter(tenant => entry.tenants.includes(tenant.id) !== next.includes(tenant.id)).map(tenant => tenant.id);
    entry.tenants = next; sourceChanged(id, changed); emit(); return ok('租户范围已保存；原配置与历史保留');
  };
  M.saveField = values => {
    if (!canConfigure()) return fail('当前身份不能配置字段');
    const previous = values.id && M.field(values.id), entry = M.entry(values.dictionaryId), name = String(values.name || '').trim();
    const kind = values.kind || previous?.kind;
    if (!name || !['series', 'store'].includes(kind) || !entry || M.capability(entry.capabilityId)?.kind !== kind) return fail('请填写名称并选择类型对应的接口');
    if (!M.available(entry.id) && previous?.dictionaryId !== entry.id) return fail('只能新增引用当前租户可用的接口');
    const depends = kind === 'store' ? [...new Set(values.depends || [])] : [];
    if (depends.some(id => M.field(id)?.kind !== 'series')) return fail('关联字段必须为车系字段');
    const field = { id: previous?.id || 'field-' + (++serial), name, kind, dictionaryId: entry.id, depends, required: !!values.required };
    if (previous) Object.assign(previous, field); else M.fields.push(field);
    if (field.kind === 'series') M.seriesQueries[field.id] = { status: 'idle', items: [], message: '字段配置已保存，请重新查询' };
    const selected = M.form.values[field.id];
    if (selected && selected.entryId !== field.dictionaryId) selected.state = 'pending';
    conditionsChanged(); emit(); return ok('字段来源配置已保存');
  };
  M.setRequired = (id, required) => {
    if (!canConfigure() || !M.field(id)) return fail('当前身份不能配置此字段');
    M.field(id).required = !!required; emit(); return ok('分类必填设置已保存');
  };
  M.querySeries = async id => {
    const field = M.field(id); if (!canEdit() || field?.kind !== 'series') return fail('当前不可填写此车系字段');
    if (!M.available(field.dictionaryId)) return fail('来源不可用');
    const tenant = M.tenantId, entryId = field.dictionaryId, stamp = revision(entryId), gen = generation, request = ++serial, mode = M.env.query;
    M.seriesQueries[id] = { status: 'loading', items: [], message: '正在查询车系', request }; emit(); await wait(mode);
    if (gen !== generation || tenant !== M.tenantId || M.seriesQueries[id]?.request !== request || M.field(id)?.dictionaryId !== entryId || stamp !== revision(entryId) || !M.available(entryId)) return fail('旧查询已失效，未应用返回结果');
    const failed = ['failure', 'partial'].includes(mode);
    M.seriesQueries[id] = { entryId, revision: stamp, status: failed ? 'failed' : 'complete', items: failed || mode === 'empty' ? [] : copy(M.series), message: failed ? '车系查询失败，请重试' : mode === 'empty' ? '暂无匹配车系' : '车系查询完成' };
    emit(); return failed ? fail(M.seriesQueries[id].message) : ok(M.seriesQueries[id].message);
  };
  M.selectSeries = (id, code) => {
    const field = M.field(id), query = M.seriesQueries[id], series = query?.items.find(item => item.code === code);
    if (!canEdit() || field?.kind !== 'series' || !M.available(field.dictionaryId) || query?.status !== 'complete' || query.entryId !== field.dictionaryId || query.revision !== revision(field.dictionaryId) || !series) return fail('请先查询当前可用车系后选择或确认');
    M.form.values[id] = { code: series.code, name: series.name, type: series.type, entryId: field.dictionaryId, state: 'valid' };
    conditionsChanged(); emit(); return ok('车系已确认，请按当前条件查询门店');
  };
  M.queryStores = async () => {
    const field = M.storeField(), codes = currentCodes();
    if (!canEdit() || !field) return fail('当前不可填写门店');
    if (!codes.length) { conditionsChanged(); emit(); return fail('请先选择至少一个有效车系'); }
    if (!M.available(field.dictionaryId)) return fail('门店来源不可用');
    if (seriesInputs().some(row => !M.selectionValid(row.field.id))) return fail('请先重新确认或清除已失效的车系');
    const scope = M.currentScope(), gen = generation, request = ++requests, mode = M.env.query;
    M.query = { status: 'loading', items: [], scopeKey: scope, failedCodes: [], message: '正在按当前车系查询全部门店' }; emit(); await wait(mode);
    if (gen !== generation || request !== requests || scope !== M.currentScope() || !M.available(field.dictionaryId)) return fail('旧条件返回已失效，未提供新选择');
    if (mode === 'failure' || mode === 'partial') {
      M.query = { status: mode === 'failure' ? 'failed' : 'partial', items: [], scopeKey: scope, failedCodes: mode === 'failure' ? codes : codes.slice(-1), message: '查询未完成，请重试；保留原填写，查全后才能新选' };
      emit(); return fail(M.query.message);
    }
    // Fictional provider responses only; there is no editable relationship table.
    const responses = { 'NEV-A': ['N01', 'N02'], 'NEV-B': ['N02', 'N03'], 'ICE-A': ['I01'] };
    const stores = codes.flatMap(code => M.stores.filter(store => (responses[code] || []).includes(store.code) && store.type === M.series.find(series => series.code === code)?.type));
    const items = mode === 'empty' ? [] : [...new Map(stores.map(store => [store.type + ':' + store.code, copy(store)])).values()];
    M.query = { status: 'complete', items, scopeKey: scope, failedCodes: [], message: items.length ? '全部条件查询完成，门店已并集去重' : '查询完成，暂无匹配门店' };
    const value = M.form.values[field.id], match = value && items.some(store => store.code === value.code && store.type === value.type);
    if (value) { if (!match || value.state === 'unavailable') value.state = 'pending'; else if (value.state === 'valid') value.verifiedScope = scope; }
    emit(); return ok(M.query.message);
  };
  M.selectStore = code => {
    const field = M.storeField(), item = M.query.items.find(store => store.code === code);
    if (!canEdit() || !field || !M.available(field.dictionaryId) || M.query.status !== 'complete' || M.query.scopeKey !== M.currentScope() || !item) return fail('当前条件未查全或门店不匹配，不能选择');
    M.form.values[field.id] = { ...copy(item), entryId: field.dictionaryId, state: 'valid', verifiedScope: M.currentScope() }; emit(); return ok('门店已确认');
  };
  M.confirmStore = () => M.selectStore(M.form.values[M.storeField()?.id]?.code);
  M.clear = id => {
    if (!canEdit() || !M.field(id)) return fail('当前不能清除此字段');
    delete M.form.values[id]; if (M.field(id).kind === 'series') conditionsChanged(); emit(); return ok('已清除当前选择');
  };
  M.bringOriginal = async () => {
    if (!canEdit()) return fail('当前不能确认带入');
    const field = M.seriesFields()[0]; if (!field) return fail('未配置车系字段');
    const seriesResult = await M.querySeries(field.id); if (!seriesResult.ok) return seriesResult;
    const selected = M.selectSeries(field.id, M.original.seriesCode); if (!selected.ok) return selected;
    const storeResult = await M.queryStores(); if (!storeResult.ok) return storeResult;
    return M.selectStore(M.original.storeCode);
  };
  function validate() {
    if (!canEdit()) return fail('仅本人当前话后填写可保存');
    const optional = !!M.call.endedAt && M.call.endedAt !== '—' && M.call.direction === '呼出' && ['人工外呼', '预外呼'].includes(M.call.callType) && M.call.answered === false;
    for (const field of M.fields) {
      const value = M.form.values[field.id];
      if (!value && field.required && !optional) return fail('请填写' + field.name);
      if (value && !M.selectionValid(field.id)) return fail(field.name + '尚未有效确认，请重查确认或清除');
    }
    return ok();
  }
  M.save = async () => {
    if (M.saveState.status === 'saving') return fail('正在保存，请稍候');
    let checked = validate(); if (!checked.ok) { M.saveState = { status: 'invalid', message: checked.message }; emit(); return checked; }
    const gen = generation, inputs = JSON.stringify(M.form), saveFail = M.env.saveFail;
    M.saveState = { status: 'saving', message: '正在模拟保存' }; emit(); await wait('normal');
    if (gen !== generation) return fail('填写上下文已变化，请重新保存');
    if (inputs !== JSON.stringify(M.form)) { M.saveState = { status: 'invalid', message: '填写已变化，请重新保存' }; emit(); return fail(M.saveState.message); }
    checked = validate();
    if (!checked.ok || saveFail) { const message = checked.ok ? '模拟保存失败，当前填写已保留，请重试' : checked.message; M.saveState = { status: 'error', message }; emit(); return fail(message); }
    const fields = Object.fromEntries(M.fields.filter(field => M.form.values[field.id]).map(field => [field.id, { fieldName: field.name, code: M.form.values[field.id].code, name: M.form.values[field.id].name }]));
    const record = { id: 'record-' + (++serial), tenantId: M.tenantId, callId: M.call.callId, customerName: M.original.customerName, savedAt: new Date().toISOString(),
      fields, values: copy(fields), original: copy(M.original), plannedStoreName: M.form.plannedStoreName, remark: M.form.remark };
    journal.unshift(copy(record)); M.form.completed = true; M.saveState = { status: 'success', message: '模拟保存成功' }; emit(); return ok(M.saveState.message, { record: copy(record) });
  };
  M.startNext = () => { if (M.role !== 'agent') return fail('请切换为坐席演示身份'); resetForm(); emit(); return ok('已进入下一条模拟话后填写'); };
  M.setRole = role => { if (!['super', 'admin', 'agent'].includes(role)) return fail('身份无效'); M.role = role; emit(); return ok('演示身份已切换'); };
  M.setTenant = id => { if (!M.tenants.some(tenant => tenant.id === id)) return fail('租户无效'); if (id !== M.tenantId) { M.tenantId = id; resetForm(); } emit(); return ok('演示租户已切换'); };
  M.upstreamRename = () => { M.series.forEach(row => { row.name += '·新'; }); M.stores.forEach(row => { row.name += '·新'; }); emit(); return ok('已模拟上游改名，历史快照不变'); };
  M.reset = init; root.Mock = M; init();
})(window);
