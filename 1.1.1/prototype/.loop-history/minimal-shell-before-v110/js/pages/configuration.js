(function () {
  'use strict';
  const T = Trial, M = Mock, h = T.h;
  const ui = { tab: 'category', keyword: '', status: '' };
  let editor = null;
  const b = (label, action, attrs = '', cls = 'text-button') => `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${h(label)}</button>`;
  const required = '<b class="required">*</b>';
  const cap = entry => M.capability(entry?.capabilityId);
  const footer = id => b('取消', 'cfgCancel', '', 'btn') + `<button type="submit" class="btn btn-primary" form="${id}">保存</button>`;
  const permitted = () => ['super', 'admin'].includes(M.role);
  const availability = id => T.tag(M.available(id) ? '可用' : '来源不可用', M.available(id) ? 'green' : 'orange');
  const tenantName = () => M.tenants.find(row => row.id === M.tenantId)?.name || '';
  const errorLine = '<p id="cfg-error" class="error" role="alert"></p>';
  const finish = result => {
    if (!result.ok) { const n = document.getElementById('cfg-error'); if (n) n.textContent = result.message; else T.report(result); return; }
    editor = null; T.closeDialog(); T.report(result);
  };
  const validEditor = kind => {
    if (!editor || editor.kind !== kind || (kind === 'field' ? !permitted() || editor.tenant !== M.tenantId : M.role !== 'super')) {
      T.toast('当前操作范围已变化，请重新打开配置', 'warn'); return false;
    }
    return true;
  };

  function dictionary() {
    const rows = M.dictionaries.filter(row => (!ui.keyword || row.name.toLowerCase().includes(ui.keyword.toLowerCase())) && (!ui.status || row.enabled === (ui.status === 'on')));
    return `<section class="page configuration-page" data-page-id="PAGE-006"><div class="page-header"><div><h1>业务数据接口</h1><p>统一维护业务数据来源，按租户开放使用。</p></div>${b('＋ 新增接口', 'cfgNewDictionary', '', 'btn btn-primary')}</div>
      <div class="card"><form class="cfg-filter" data-action="cfgFilter"><label class="field"><span>接口名称</span><input name="keyword" value="${h(ui.keyword)}" placeholder="输入接口名称"></label><label class="field"><span>状态</span><select name="status"><option value="">全部状态</option><option value="on" ${ui.status === 'on' ? 'selected' : ''}>启用</option><option value="off" ${ui.status === 'off' ? 'selected' : ''}>停用</option></select></label><button type="submit" class="btn btn-primary">查询</button>${b('重置', 'cfgReset', '', 'btn')}</form></div>
      <div class="card"><div class="card-head"><h2>接口列表 <span class="count">共 ${rows.length} 项</span></h2><span class="count">超级管理员统一维护</span></div><div class="table-wrap"><table class="cfg-table"><thead><tr><th>接口名称</th><th>取数能力</th><th>可用租户</th><th>状态</th><th>字段引用</th><th>操作</th></tr></thead><tbody>${rows.map(row => {
        const refs = M.references(row.id).length;
        return `<tr><td><strong>${h(row.name)}</strong><span class="sub">${h(row.id)}</span></td><td>${h(cap(row)?.name || '')}${refs ? '<span class="sub">已引用 · 取数能力固定</span>' : ''}</td><td><div class="cfg-tenant-list">${row.tenants.map(id => `<span>${h(M.tenants.find(t => t.id === id)?.name || id)}</span>`).join('') || '<span class="muted">尚未开放</span>'}</div></td><td>${T.tag(row.enabled ? '启用' : '停用', row.enabled ? 'green' : '')}</td><td>${refs} <span class="muted">个字段</span></td><td><div class="cfg-row-actions">${b('编辑', 'cfgEditDictionary', `data-id="${h(row.id)}"`)}${b(row.enabled ? '停用' : '启用', 'cfgToggle', `data-id="${h(row.id)}"`)}${b('租户范围', 'cfgTenants', `data-id="${h(row.id)}"`)}</div></td></tr>`;
      }).join('') || '<tr><td colspan="6"><div class="empty-state"><strong>暂无匹配接口</strong>请调整条件，或新增业务数据接口。</div></td></tr>'}</tbody></table></div><p class="cfg-foot">改名保留原引用；停用或撤权后，原配置与已保存历史保留。</p></div></section>`;
  }

  function dictionaryEditor(id) {
    if (M.role !== 'super') return;
    const row = id ? M.entry(id) : null;
    editor = { kind: 'dictionary', id: row?.id };
    T.openDialog(row ? '编辑接口名称' : '新增业务数据接口', `<form id="cfg-entry-form" class="cfg-editor" data-action="cfgSaveDictionary"><label class="field"><span>接口名称${required}</span><input name="name" required value="${h(row?.name || '')}" placeholder="例如：意向车系数据" autocomplete="off" autofocus><small>用于字段配置时识别数据来源。</small></label>${row ? `<label class="field"><span>取数能力</span><input readonly value="${h(cap(row)?.name || '')}"><small>${M.references(row.id).length ? '条目已被引用，绑定能力固定。' : '本次编辑仅修改名称。'}更换能力请新增条目后调整字段引用。</small></label><p class="help">内部标识 ${h(row.id)} · 改名不改变已有引用</p>` : `<label class="field"><span>取数能力${required}</span><select name="capabilityId" required><option value="">请选择预置能力</option>${M.capabilities.map(c => `<option value="${h(c.id)}">${h(c.name)}</option>`).join('')}</select></label><fieldset class="cfg-options"><legend>可用租户</legend>${M.tenants.map(t => `<label class="check-row"><input name="tenants" type="checkbox" value="${h(t.id)}">${h(t.name)}</label>`).join('')}<p class="help">未勾选的租户不能使用该接口。</p></fieldset><label class="field"><span>状态${required}</span><select name="enabled" required><option value="">请选择状态</option><option value="on">启用</option><option value="off">停用</option></select></label>`}${errorLine}</form>`, footer('cfg-entry-form'));
  }

  function tenantsEditor(id) {
    const row = M.entry(id); if (M.role !== 'super' || !row) return;
    editor = { kind: 'tenants', id };
    T.openDialog('设置可用租户', `<form id="cfg-tenants-form" class="cfg-editor" data-action="cfgSaveTenants"><div class="cfg-dialog-heading"><strong>${h(row.name)}</strong><span>${h(cap(row)?.name || '')}</span></div><fieldset class="cfg-options"><legend>允许使用的租户</legend>${M.tenants.map(t => `<label class="check-row"><input name="tenants" type="checkbox" value="${h(t.id)}" ${row.tenants.includes(t.id) ? 'checked' : ''}>${h(t.name)}</label>`).join('')}</fieldset><p class="hint">撤销后停止对应租户的新查询和新选择；原配置及历史保留。重新开放后，未提交旧值仍需重查并确认。</p>${errorLine}</form>`, footer('cfg-tenants-form'));
  }

  function toggleEditor(id) {
    const row = M.entry(id); if (M.role !== 'super' || !row) return;
    editor = { kind: 'toggle', id, enabled: !row.enabled };
    T.openDialog(row.enabled ? '停用接口' : '启用接口', `<div class="cfg-editor"><p>确认${row.enabled ? '停用' : '启用'} <strong>${h(row.name)}</strong>？</p><p class="hint ${row.enabled ? 'warning' : ''}">${row.enabled ? '停用后停止新查询和新选择，未提交旧值保留显示并标记来源不可用；原配置与历史保留。' : '启用后仍受租户范围约束，旧值须按当前条件重查、匹配并经客服确认后才恢复有效。'}</p>${errorLine}</div>`, b('取消', 'cfgCancel', '', 'btn') + b(row.enabled ? '确认停用' : '确认启用', 'cfgConfirmToggle', '', 'btn btn-primary'));
  }

  const requiredControl = field => `<label class="check-row cfg-required"><input type="checkbox" data-action="cfgRequired" data-id="${h(field.id)}" ${field.required ? 'checked' : ''}><span>必填</span></label>`;
  const source = field => `<span>${h(M.entry(field.dictionaryId)?.name || '来源未配置')}</span>${availability(field.dictionaryId)}`;
  const dependencies = field => (field.depends || []).map(id => M.field(id)?.name || id);

  function categoryCards() {
    return `<div class="cfg-category-layout"><aside class="card cfg-category-aside"><div class="card-head"><h2>业务分类</h2><span class="count">1</span></div><div class="cfg-category-selected"><div class="split"><strong>新车咨询</strong>${T.tag('启用', 'green')}</div><p>导入业务类型 · 新车咨询</p><small>${M.fields.length} 个接口字段</small></div><p class="cfg-aside-note">当前租户<br>${h(tenantName())}</p></aside><div class="card"><div class="card-head"><div><h2>新车咨询</h2><p class="help">客服填写字段 · 分别设置是否必填</p></div>${b('＋ 新增车系字段', 'cfgNewField', '', 'btn btn-small')}</div><div class="card-body"><div class="cfg-caption"><span>本次意向信息</span><small>勾选必填后立即保存</small></div>${M.fields.map((field, index) => `<article class="cfg-field-card"><div class="cfg-field-head"><div class="cfg-field-title"><span class="cfg-index">${String(index + 1).padStart(2, '0')}</span><strong>${h(field.name)}</strong>${T.tag('接口取数', 'blue')}</div><div class="actions">${requiredControl(field)}${b('配置来源', 'cfgEditField', `data-id="${h(field.id)}"`)}</div></div><div class="cfg-field-details"><div><small>接口来源</small><div class="cfg-source">${source(field)}</div></div><div><small>${field.kind === 'store' ? '关联车系字段' : '填写方式'}</small><div class="cfg-dependencies">${field.kind === 'store' ? dependencies(field).map(name => `<span>${h(name)}</span>`).join('') || '<span class="muted">尚未关联</span>' : '<span>从接口候选中单选车系</span>'}</div></div></div></article>`).join('')}<article class="cfg-field-card cfg-retained"><div class="cfg-field-head"><div class="cfg-field-title"><span class="cfg-index">${String(M.fields.length + 1).padStart(2, '0')}</span><strong>计划到店门店</strong>${T.tag('原有字段')}</div><span class="count">单行文本</span></div><p>保留原文本字段，与本次从接口选择的意向门店分别保存。</p></article><p class="help">原导入意向只读保留；多个车系字段仅在查门店时合并条件，保存仍区分各字段。</p></div></div></div>`;
  }

  function fieldsTable() {
    return `<div class="card"><div class="card-head"><h2>客服填写字段 <span class="count">共 ${M.fields.length + 1} 项</span></h2>${b('＋ 新增车系字段', 'cfgNewField', '', 'btn btn-primary btn-small')}</div><div class="table-wrap"><table class="cfg-fields-table"><thead><tr><th>字段名称</th><th>填写方式</th><th>接口来源</th><th>关联车系字段</th><th>新车咨询分类</th><th>操作</th></tr></thead><tbody>${M.fields.map(field => `<tr><td><strong>${h(field.name)}</strong><span class="sub">${h(field.id)}</span></td><td>${T.tag('接口取数', 'blue')}<span class="sub">${field.kind === 'store' ? '门店' : '车系'}单选</span></td><td><div class="cfg-table-source">${source(field)}</div></td><td>${field.kind === 'store' ? dependencies(field).map(name => `<span class="cfg-dependency-row">${h(name)}</span>`).join('') || '<span class="muted">尚未关联</span>' : '<span class="muted">—</span>'}</td><td>${requiredControl(field)}</td><td>${b('配置来源', 'cfgEditField', `data-id="${h(field.id)}"`)}</td></tr>`).join('')}<tr class="cfg-retained"><td><strong>计划到店门店</strong><span class="sub">plannedStoreName</span></td><td>单行文本</td><td><span class="muted">原字段保留</span></td><td>—</td><td><span class="muted">沿原配置</span></td><td><span class="muted">保留原填写方式</span></td></tr></tbody></table></div><p class="cfg-foot">必填设置只作用于当前“新车咨询”分类；原计划到店字段继续使用文本填写。</p></div>`;
  }

  function categories() {
    return `<section class="page configuration-page" data-page-id="PAGE-007"><div class="page-header"><div><h1>业务分类</h1><p>设置客服填写字段的数据来源与必填规则。</p></div>${b('切换坐席演示', 'cfgTryFollowup', '', 'btn')}</div><div class="tabs" role="tablist" aria-label="业务分类配置"><button type="button" class="tab ${ui.tab === 'category' ? 'active' : ''}" role="tab" aria-selected="${ui.tab === 'category'}" data-action="cfgTab" data-value="category">业务分类</button><button type="button" class="tab ${ui.tab === 'field' ? 'active' : ''}" role="tab" aria-selected="${ui.tab === 'field'}" data-action="cfgTab" data-value="field">自定义字段</button><span class="cfg-current-tenant">${h(tenantName())}</span></div>${ui.tab === 'category' ? categoryCards() : fieldsTable()}</section>`;
  }

  function fieldEditor(id) {
    if (!permitted()) return;
    const field = id ? M.field(id) : null, kind = field?.kind || 'series';
    editor = { kind: 'field', id: field?.id, fieldKind: kind, tenant: M.tenantId };
    const choices = M.dictionaries.filter(entry => cap(entry)?.kind === kind && (M.available(entry.id) || entry.id === field?.dictionaryId));
    T.openDialog(field ? '配置字段来源 · ' + field.name : '新增车系字段', `<form id="cfg-field-form" class="cfg-editor" data-action="cfgSaveField"><label class="field"><span>字段名称${required}</span><input name="name" value="${h(field?.name || '')}" placeholder="例如：备选意向车系" required autocomplete="off" autofocus></label><div class="form-grid cfg-kind"><label class="field"><span>填写方式</span><input readonly value="接口取数"></label><label class="field"><span>数据类型</span><input readonly value="${kind === 'store' ? '门店' : '车系'}单选"></label></div><label class="field"><span>接口来源${required}</span><select name="dictionaryId" required><option value="">请选择可用接口</option>${choices.map(entry => `<option value="${h(entry.id)}" ${entry.id === field?.dictionaryId ? 'selected' : ''}>${h(entry.name)}${M.available(entry.id) ? '' : '（来源不可用 · 已有引用）'}</option>`).join('')}</select><small>仅列出当前租户可用且类型匹配的接口；已有不可用引用保留展示。</small></label>${kind === 'store' ? `<fieldset class="cfg-options"><legend>关联车系字段</legend>${M.seriesFields().map(f => `<label class="check-row"><input name="depends" type="checkbox" value="${h(f.id)}" ${(field?.depends || []).includes(f.id) ? 'checked' : ''}><span>${h(f.name)}${M.available(f.dictionaryId) ? '' : '（来源不可用）'}</span></label>`).join('')}<p class="help">可关联多个独立车系字段，按各车系查询门店后取并集并去重。至少选择一个有效关联车系后，才查询门店。</p></fieldset>` : ''}<div class="cfg-required-setting"><label class="check-row"><input name="required" type="checkbox" ${field?.required ? 'checked' : ''}>在“新车咨询”分类中必填</label><p class="help">车系与门店分别设置，不因接口联动统一强制必填。</p></div>${errorLine}</form>`, footer('cfg-field-form'));
  }

  T.actions.cfgCancel = () => { editor = null; T.closeDialog(); };
  T.actions.cfgNewDictionary = () => dictionaryEditor();
  T.actions.cfgEditDictionary = n => dictionaryEditor(n.dataset.id);
  T.actions.cfgTenants = n => tenantsEditor(n.dataset.id);
  T.actions.cfgToggle = n => toggleEditor(n.dataset.id);
  T.actions.cfgFilter = form => { const data = new FormData(form); ui.keyword = String(data.get('keyword') || '').trim(); ui.status = String(data.get('status') || ''); T.render(); };
  T.actions.cfgReset = () => { ui.keyword = ''; ui.status = ''; T.render(); };
  T.actions.cfgTab = n => { ui.tab = n.dataset.value === 'field' ? 'field' : 'category'; T.render(); };
  T.actions.cfgRequired = n => { const result = M.setRequired(n.dataset.id, n.checked); T.report(result); if (!result.ok) T.render(); };
  T.actions.cfgNewField = () => fieldEditor();
  T.actions.cfgEditField = n => fieldEditor(n.dataset.id);
  T.actions.cfgTryFollowup = () => { M.setRole('agent'); T.setPage('workbench'); };
  T.actions.cfgSaveDictionary = form => {
    if (!validEditor('dictionary')) return;
    const data = new FormData(form), values = { name: String(data.get('name') || '').trim() };
    if (editor.id) values.id = editor.id;
    else {
      if (!['on', 'off'].includes(data.get('enabled'))) return finish({ ok: false, message: '请选择接口状态' });
      Object.assign(values, { capabilityId: String(data.get('capabilityId') || ''), tenants: data.getAll('tenants').map(String), enabled: data.get('enabled') === 'on' });
    }
    finish(M.saveDictionary(values));
  };
  T.actions.cfgSaveTenants = form => { if (validEditor('tenants')) finish(M.setTenants(editor.id, new FormData(form).getAll('tenants').map(String))); };
  T.actions.cfgConfirmToggle = () => { if (validEditor('toggle')) finish(M.setEnabled(editor.id, editor.enabled)); };
  T.actions.cfgSaveField = form => {
    if (!validEditor('field')) return;
    const data = new FormData(form), values = { name: String(data.get('name') || '').trim(), kind: editor.fieldKind, dictionaryId: String(data.get('dictionaryId') || ''), depends: data.getAll('depends').map(String), required: data.has('required') };
    if (editor.id) values.id = editor.id;
    finish(M.saveField(values));
  };
  window.TrialPages = window.TrialPages || {};
  window.TrialPages.configuration = page => {
    if ((page === 'dictionary' && M.role !== 'super') || (page !== 'dictionary' && !permitted())) return '<div class="card"><div class="empty-state"><strong>当前身份没有配置权限</strong>请通过演示工具切换到具备此操作权限的身份。</div></div>';
    return page === 'dictionary' ? dictionary() : categories();
  };
})();
