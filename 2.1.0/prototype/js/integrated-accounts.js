(function () {
  'use strict';
  const storageKey = 'd-contact-cloud-v210:member-external-accounts';
  const fieldLabels = { workWeChat: '企微员工号' };
  let activeAssociation = null;

  // Offline demo directory. No WeCom calls or production credentials.
  function directory(tenant) {
    if (!tenant?.enabled) return [];
    const corpId = 'demo-corp:' + (tenant.enterpriseId || tenant.id);
    const dept = tenant.organization === '门店' ? '门店培育组' : '总部培育组';
    return [
      ['lin01', '林小禾', dept],
      ['lin02', '林小禾', '运营支持组'],
      ['chen01', '陈小舟', dept],
      ['zhou01', '周小北', '运营支持组'],
      ['xu01', '许小宁', dept]
    ].map(([id, name, department]) => ({
      corpId, userId: 'demo.' + tenant.id.toLowerCase() + '.' + id, name, department
    }));
  }

  function load() {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return { rows: {}, audit: [] };
    const data = JSON.parse(raw);
    if (!data?.rows || !Array.isArray(data.audit)) throw Error('外部账号资料暂时无法读取，请重试。');
    return data;
  }

  function read(tenantId, accountId) {
    try {
      const data = load();
      const row = data.rows[tenantId]?.[accountId];
      // Keep older fields and audit rows intact, but expose only the WeCom association.
      const latest = data.audit.findLast(entry => entry?.tenantId === tenantId && entry.accountId === accountId && entry.field === 'workWeChat');
      return {
        workWeChat: row?.workWeChat || '', updatedAt: latest?.at || '',
        ...(row?.workWeChat && row.wecomCorpId ? { corpId: row.wecomCorpId } : {})
      };
    } catch {
      return { workWeChat: '', updatedAt: '', unavailable: true };
    }
  }

  function canManage(tenantId) {
    const session = window.DSession;
    const store = window.DOrganization;
    const context = session?.context();
    if (!tenantId || !context || !session.allowed('PAGE-2003') || !store) return false;
    const role = session.roleKey(context);
    const scoped = role === 'super'
      ? session.platformAuthority(context)?.tenantIds?.includes(tenantId)
      : ['hq_admin', 'store_admin'].includes(role) && context.scope.kind === 'tenant' && context.scope.id === tenantId;
    return Boolean(scoped && store.permission('member.manage', tenantId));
  }

  function member(tenantId, accountId) {
    return window.DOrganization?.members(tenantId).find(row => row.account.id === accountId);
  }

  function activeTenant() {
    return document.querySelector('.d-org-accounts .account-tenant-card.active[data-org-tenant]')?.dataset.orgTenant;
  }

  function saveField(tenantId, accountId, selected, expected) {
    const field = 'workWeChat';
    const target = member(tenantId, accountId);
    const tenant = DOrganization.tenants().find(row => row.id === tenantId);
    if (activeTenant() !== tenantId || !canManage(tenantId) || !target) throw Error('当前成员范围已变化，请重新打开。');
    if (!tenant?.enabled || !target.account.enabled || !target.member.enabled) throw Error('启用该租户及成员后可维护外部账号。');
    const data = load();
    const rows = data.rows[tenantId] ||= {};
    const row = rows[accountId] ||= {};
    const previous = row[field] || '';
    const previousCorp = row.wecomCorpId || '';
    if (previous !== expected.workWeChat || previousCorp !== (expected.corpId || '')) {
      throw Error('该关联已更新，请刷新后再保存。');
    }
    const candidate = selected && directory(tenant).find(entry =>
      entry.userId === selected.userId && entry.corpId === selected.corpId);
    if (selected && !candidate) throw Error('该成员不在当前企业的可选范围，请重新选择。');
    const value = candidate?.userId || '', corpId = candidate?.corpId || '';
    if (previous === value && previousCorp === corpId) return false;
    if (value && DOrganization.members(tenantId).some(entry => entry.account.id !== accountId && rows[entry.account.id]?.[field] === value)) {
      throw Error('此' + fieldLabels[field] + '已关联本租户其他成员。');
    }
    const at = new Date().toISOString();
    row[field] = value;
    if (candidate) row.wecomCorpId = corpId;
    else delete row.wecomCorpId;
    row.updatedAt = at;
    data.audit.push({ tenantId, accountId, field, before: previous, after: value, beforeCorp: previousCorp, afterCorp: corpId, by: DSession.actor().id, at });
    localStorage.setItem(storageKey, JSON.stringify(data));
    return true;
  }

  function open(tenantId, accountId) {
    const target = member(tenantId, accountId);
    const tenant = DOrganization.tenants().find(row => row.id === tenantId);
    if (activeTenant() !== tenantId || !canManage(tenantId) || !target || !tenant) {
      DUI.toast('当前无法查看此成员的外部账号。');
      return;
    }
    activeAssociation?.close();
    const e = DUI.esc;
    const editable = tenant.enabled && target.account.enabled && target.member.enabled;
    const actorId = DSession.actor().id;
    const scope = DSession.context().scope;
    const candidates = editable ? directory(tenant) : [];
    const dialog = DUI.dialog('企微员工号关联',
      '<p><strong>' + e(target.account.name) + '</strong> · ' + e(tenant.name) + '</p>' +
      '<div class="wecom-link-current"><span>当前关联</span><strong data-wecom-current></strong>' +
      '<small class="field-hint" data-v21-updated></small></div>' +
      (editable ? '<form class="d-org-form wecom-directory" data-v21-field="workWeChat">' +
        '<p class="field-hint">从当前企业的企微通讯录选择 1 位成员。原型仅展示模拟成员。</p>' +
        '<label class="field"><span>搜索成员</span><input type="search" autocomplete="off" ' +
        'placeholder="搜索姓名或企微账号" aria-label="搜索企微成员"></label>' +
        '<div class="wecom-directory-results" role="group" aria-label="企微员工" data-wecom-list></div>' +
        '<p class="field-hint" aria-live="polite" data-wecom-selection></p>' +
        '<div class="table-actions"><button type="submit" class="btn btn-primary" disabled>保存关联</button>' +
        '<button type="button" class="btn" data-v21-clear>清空关联</button></div>' +
        '<p class="form-error" role="alert"></p></form>'
        : '<p class="field-hint">当前成员或租户已停用，关联仅供查看。</p>'),
      [{ label: '关闭', run: close => close() }, { label: '刷新当前关联', run: () => refresh() }],
      { drawer: true, stack: true, dismissible: true }
    );
    const current = () => {
      const live = DSession.context()?.scope;
      return dialog.element.isConnected && window.DApp?.currentPage() === 'PAGE-2003' &&
        DSession.actor()?.id === actorId && live?.kind === scope.kind && live.id === scope.id &&
        activeTenant() === tenantId && canManage(tenantId) && Boolean(member(tenantId, accountId));
    };
    activeAssociation = { current, close: dialog.close };
    const form = dialog.element.querySelector('form');
    const search = form?.querySelector('input[type="search"]');
    const list = form?.querySelector('[data-wecom-list]');
    const submitButton = form?.querySelector('[type="submit"]');
    const clearButton = form?.querySelector('[data-v21-clear]');
    let loaded, selected = null;

    function showSelected() {
      form.querySelector('[data-wecom-selection]').textContent = selected ? '已选：' + selected.name + ' · ' + selected.userId : '请选择一位员工后保存。';
      submitButton.disabled = Boolean(loaded.unavailable || !selected);
    }

    function renderList() {
      const keyword = search.value.trim().toLowerCase();
      const rows = candidates.filter(row => (row.name + ' ' + row.userId).toLowerCase().includes(keyword));
      list.innerHTML = rows.length ? rows.map(row =>
        '<label class="wecom-directory-row"><input type="radio" name="wecomMember" value="' + e(row.userId) + '"' +
        (selected?.userId === row.userId ? ' checked' : '') + (loaded.unavailable ? ' disabled' : '') + '>' +
        '<span><strong>' + e(row.name) + '</strong><small>' + e(row.userId) + '</small></span>' +
        '<span class="wecom-department">' + e(row.department) + '</span></label>'
      ).join('') : '<p class="wecom-directory-empty">未找到可选成员，请检查关键词或企微应用的可见范围。</p>';
    }

    function refresh() {
      if (!current()) { dialog.close(); return; }
      loaded = read(tenantId, accountId);
      const saved = candidates.find(row => row.corpId === loaded.corpId && row.userId === loaded.workWeChat);
      dialog.element.querySelector('[data-wecom-current]').textContent = loaded.unavailable ? '读取失败，请刷新'
        : saved ? saved.name + ' · ' + saved.userId : loaded.workWeChat || '未关联';
      dialog.element.querySelector('[data-v21-updated]').textContent = loaded.updatedAt
        ? '最近更新 ' + new Date(loaded.updatedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }) : '';
      if (!form) return;
      selected = null;
      search.value = '';
      search.disabled = Boolean(loaded.unavailable);
      clearButton.disabled = Boolean(loaded.unavailable || !loaded.workWeChat);
      form.querySelector('.form-error').textContent = '';
      renderList();
      showSelected();
    }

    function submit(clear) {
      if (!current()) { dialog.close(); return; }
      const error = form.querySelector('.form-error');
      if (loaded.unavailable || !clear && !selected) return;
      try {
        const changed = saveField(tenantId, accountId, clear ? null : selected, loaded);
        refresh();
        mount('PAGE-2003');
        DUI.toast(changed ? (clear ? '关联已清空' : '关联已保存') : '关联保持原值');
      } catch (problem) {
        error.textContent = problem instanceof Error ? problem.message : '保存失败，请重试。';
      }
    }

    search?.addEventListener('input', renderList);
    search?.addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault(); });
    list?.addEventListener('change', event => {
      if (!event.target.matches('[name="wecomMember"]')) return;
      selected = candidates.find(row => row.userId === event.target.value) || null;
      form.querySelector('.form-error').textContent = '';
      showSelected();
    });
    form?.addEventListener('submit', event => { event.preventDefault(); submit(false); });
    clearButton?.addEventListener('click', () => submit(true));
    refresh();
  }

  function mount(pageId) {
    if (activeAssociation && (pageId !== 'PAGE-2003' || !activeAssociation.current())) {
      activeAssociation.close();
      activeAssociation = null;
    }
    if (pageId !== 'PAGE-2003') return;
    const tenantId = activeTenant();
    if (!canManage(tenantId)) return;
    const context = DSession.context();
    if (DSession.roleKey(context).endsWith('_admin')) {
      const description = document.querySelector('.d-org-accounts .d-page-heading p');
      if (description) {
        description.textContent = '当前租户 · ' + context.scope.tenant.name + '。可新增或关联账号、管理成员权限和状态' +
          (DSession.allowed('PAGE-2210', context) ? '，并为成员关联坐席。' : '。');
      }
    }
    const permitted = new Set(DOrganization.members(tenantId).map(({ account }) => account.id));
    for (const row of document.querySelectorAll('.d-org-accounts .account-content-panel tbody tr')) {
      const actions = row.querySelector('.table-actions');
      const accountId = actions?.querySelector('[data-org-action="account-view"][data-id]')?.dataset.id;
      if (!accountId || !permitted.has(accountId)) continue;
      let button = actions.querySelector('[data-v21-external-account]');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn-link';
        button.dataset.v21ExternalAccount = '';
        button.textContent = '企微关联';
        button.onclick = () => open(tenantId, accountId);
        actions.append(button);
      }
      const values = read(tenantId, accountId);
      const label = values.unavailable ? '外部账号资料暂时无法读取'
        : '企微 ' + (values.workWeChat ? '已关联' : '未关联');
      if (button.title !== label) button.title = label;
    }
  }

  window.DReview21Accounts = { mount, read };
})();
