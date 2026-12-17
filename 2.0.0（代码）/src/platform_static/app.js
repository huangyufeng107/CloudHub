import { get, post, put, remove, queryString } from './api.js';
import { createPlatform } from './modules.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = value => structuredClone(value);
const list = value => Array.isArray(value) ? value : value?.items || [];
const icons = {
  phone: '<path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/><path d="M16 3a4 4 0 0 1 0 8"/>',
  records: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  chart: '<path d="M3 3v18h18M7 16v-5m5 5V7m5 9v-3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  circleCheck: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
  building: '<path d="M4 21V5l8-3v19m0-14h8v14M2 21h20M7 7h2m-2 4h2m-2 4h2m7-4h1m-1 4h1"/>',
  logout: '<path d="M9 21H4V3h5m5 5 5 4-5 4m-5-4h10"/>',
  swap: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
  shield: '<path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6l9-4Z"/><path d="m8 12 3 3 5-6"/>',
  cloud: '<path d="M6 18a4 4 0 1 1 0-8 6 6 0 0 1 11-3 5 5 0 1 1 1 11H6Z"/>',
  alert: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
  empty: '<path d="m3 8 9-5 9 5v10l-9 5-9-5V8Zm0 0 9 5 9-5m-9 5v10"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.grid}</svg>`;
const button = (label, action, cls = '', attrs = '') => `<button type="button" class="btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const chip = (label, tone = '') => `<span class="chip ${tone}"><i class="dot"></i>${esc(label)}</span>`;
const date = value => { if (!value) return '—'; const d = new Date(value); return Number.isNaN(+d) ? esc(value) : d.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replaceAll('/', '-'); };
const phaseNames = { dialing: '正在呼叫', ringing: '振铃中', connected: '通话中', wrapup: '话后处理', saved: '已保存' };
const typeNames = { text: '单行文本', textarea: '多行文本', number: '数字', select: '单选', multiselect: '多选', date: '日期', datetime: '日期时间', interface: '接口取数' };
const roleNames = { SUPER: '超级管理员', ADMIN: '租户管理员', OPERATOR: '运营人员', AGENT: '外呼坐席' };
const numberStatuses = [[710,'占线'],[711,'暂时无人接听'],[712,'拒接'],[713,'空号'],[714,'关机'],[715,'用户线故障'],[715,'暂时无法接通'],[715,'秘书台'],[716,'停机'],[717,'呼叫受限'],[718,'无人接听'],[719,'正在通话中'],[720,'暂停服务'],[721,'来电提醒'],[722,'不再使用'],[723,'来电助手'],[724,'号码格式不正确'],[183,'嘟嘟'],[183,'静音'],[183,'未知']];
const state = {
  session: null, boot: {}, platform: {}, route: 'home', kind: 'categories', loading: false, error: '',
  customers: [], total: 0, page: 1, pageSize: 10, filters: {}, filterDraft: {},
  records: [], allCustomers: [], drawer: null, picker: null, call: null, callDraft: null,
  draftSeq: 0, persistedSeq: 0, draftStatus: '', drawerError: '', configKeyword: '', configStatus: ''
};
let pageRequest = 0, draftTimer, draftChain = Promise.resolve(), busyAction = false, modalReturnFocus = null;
const canManage = () => ['SUPER', 'ADMIN'].includes(state.session?.effective_role || state.session?.user?.effective_role || state.session?.user?.role);
const entityList = kind => list(state.boot[kind]);
const collectionNames = { categories: '业务分类', fields: '自定义字段', dictionaries: '取数接口' };
const scopeKey = () => `unified-platform-ui-unsubmitted:${state.session?.user?.id}:${state.session?.tenant?.id}`;
const getError = error => error?.message || '操作未完成，请稍后重试。';
function safeAiUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password; } catch { return false; }
}
function toast(message, tone = 'success') {
  const node = document.createElement('div'); node.className = `toast ${tone}`;
  node.innerHTML = `${icon(tone === 'error' ? 'alert' : 'circleCheck')}<span>${esc(message)}</span>`;
  const root=$('#toast-root');
  for(const previous of [...root.children])if(previous.dataset.message===String(message)&&previous.dataset.tone===tone)previous.remove();
  node.dataset.message=String(message);node.dataset.tone=tone;root.append(node);
  while(root.children.length>3)root.firstElementChild.remove();
  setTimeout(() => node.remove(), 4800);
}
function empty(title = '暂无数据', description = '') { return `<div class="empty">${icon('empty')}<strong>${esc(title)}</strong><p>${esc(description)}</p></div>`; }
let fieldCounter = 0;
function field(label, control, hint = '', cls = '') {
  const id = 'ui-field-' + (++fieldCounter), hasControl = /<(input|select|textarea)(\s|>)/.test(control);
  const tagged = hasControl ? control.replace(/<(input|select|textarea)(?=\s|>)/, `<$1 id="${id}"`) : control;
  return `<div class="field ${cls}"><label${hasControl ? ` for="${id}"` : ''}>${label}</label>${tagged}${hint ? `<small>${hint}</small>` : ''}</div>`;
}
function input(name, value = '', placeholder = '', attrs = '') { return `<input name="${esc(name)}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${attrs}>`; }
function section(title, body, n = '') { return `<section class="form-section"><div class="section-heading"><h3>${n ? `<span>${n}</span>` : ''}${esc(title)}</h3></div>${body}</section>`; }
function readOnly(rows) { return `<div class="readonly-grid">${rows.map(([label, value, full]) => `<div${full ? ' class="full"' : ''}><label>${esc(label)}</label><span>${value ?? '未提供'}</span></div>`).join('')}</div>`; }
function footer() { return `<footer class="page-footer"><span class="row">${icon('shield')}数据范围由服务端实时校验 · 当前租户数据隔离</span><span>统一外呼平台 &nbsp; / &nbsp; v2.2.0</span></footer>`; }

const platform = createPlatform({ $, $$, esc, icon, button, chip, date, field, input, section, readOnly, empty, titleRow, footer, toast, confirmDialog, state, renderPage, navigate, savedValue, numberStatuses,
  reloadBootstrap: () => loadBootstrap(false),
  renderNavigation: () => { const nav = $('.nav'); if (nav) nav.innerHTML = platform.navigation(); },
  recoverCall,
  renderCallControls: () => { renderCallBar(); if (state.drawer?.type === 'call') renderCallDrawerPreservingFocus(); }
});
async function recoverCall() {
  const session = await get('/session'); state.session = session;
  if (!session.active_call) { toast('当前账号没有分配中的待接来电；请核对在线坐席和任务/呼入结果。', 'error'); return; }
  if (state.call && state.call.id !== session.active_call.id) throw new Error('当前仍有未完成通话，请先处理。');
  if (!state.call) adoptCall(session.active_call);
  state.drawer = { type: 'call', tab: 'fill' }; state.drawerError = ''; renderDrawer(); renderCallBar();
  toast(state.call.awaiting_accept && state.call.phase === 'dialing' ? '已恢复待接来电，请明确接听或拒接。' : '已恢复当前通话及服务端草稿。');
}

function renderAuth(error = '') {
  const s = state.session || {}, step = !s.authenticated ? 0 : !s.platform ? 1 : 2;
  const cloudSelected = s.platform === 'cloud';
  let content;
  if (!s.authenticated) {
    content = `<h2>登录工作空间</h2><p class="subtitle">连接每一次沟通，让客户服务更有温度。</p>
      <form class="auth-form" data-form="login">
        ${field('账号', input('username', '', '请输入登录账号', 'autocomplete="username" required autofocus'))}
        ${field('密码', '<input name="password" type="password" placeholder="请输入登录密码" autocomplete="current-password" required>')}
        <div class="inline-error" role="alert">${esc(error)}</div>
        <button class="btn primary" type="submit">登录 ${icon('arrow')}</button>
      </form><div class="test-account-note"><strong>本地验证账号</strong><br>super 超级管理员 · admin 租户管理员<br>operator 运营人员 · agent / other 外呼坐席<br>首次启动密码见服务终端，或使用启动时配置的密码。</div>
      <p class="auth-note">仅用于本地产品验证，不连接真实线路或业务系统。</p>`;
  } else if (!s.platform) {
    content = `<h2>选择服务平台</h2><p class="subtitle">你好，${esc(s.user.name)}。请选择本次使用的工作空间。</p>
      <button class="platform-choice" data-action="platform" data-platform="cloud"><span class="choice-icon">${icon('cloud')}</span><span><strong>统一外呼平台</strong><small>客户联络 · 通话记录 · 业务管理</small></span>${icon('chevron')}</button>
      <button class="platform-choice ai" data-action="platform" data-platform="ai"><span class="choice-icon">${icon('spark')}</span><span><strong>AI 外呼平台</strong><small>独立平台 · 选择租户后进入</small></span>${icon('chevron')}</button>
      <div class="inline-error" role="alert">${esc(error)}</div><button class="back-link" data-action="logout">${icon('back')}退出并使用其他账号</button>`;
  } else {
    content = `<h2>选择本次租户</h2><p class="subtitle">${cloudSelected ? '统一外呼平台' : 'AI 外呼平台'} · 每次进入都需要明确选择租户。</p>
      ${list(s.tenants).map(t => `<button class="platform-choice tenant-choice" data-action="tenant" data-id="${esc(t.id)}"><span class="choice-icon">${icon('building')}</span><span><strong>${esc(t.name)}</strong><small>${esc(roleNames[s.user.role] || s.user.role)} · 授权工作范围</small></span>${icon('chevron')}</button>`).join('') || empty('暂无可用租户', '请联系管理员核对当前账号成员资格。')}
      ${!cloudSelected && !s.ai_url ? '<div class="info-banner amber">AI 平台地址尚未配置。不会跳转，也不会传递账号、租户或凭据。</div>' : ''}
      <div class="inline-error" role="alert">${esc(error)}</div><button class="back-link" data-action="back-platform">${icon('back')}重新选择平台</button>`;
  }
  $('#app').innerHTML = `<div class="auth"><aside class="auth-hero"><div class="auth-brand"><span class="brand-mark">${icon('phone')}</span><span>统一外呼<small>CLOUD CONTACT CENTER</small></span></div><div class="auth-hero-content"><div class="eyebrow">ONE WORKSPACE. EVERY CONVERSATION.</div><h1>让每一次沟通<br><span>创造更多价值</span></h1><p>统一客户与业务信息，连接服务的每个环节。<br>在清晰、高效的工作空间中，专注每一位客户。</p><div class="auth-hero-features"><div class="auth-feature">${icon('users')}客户信息与沟通记录，始终在一起</div><div class="auth-feature">${icon('layers')}灵活配置业务字段，匹配服务场景</div><div class="auth-feature">${icon('shield')}基于角色与租户的清晰权限边界</div></div></div><div class="auth-footer">LOCAL VALIDATION EDITION &nbsp; · &nbsp; v2.2.0</div></aside><main class="auth-main"><div class="auth-card"><div class="auth-progress">${['账号登录', '选择平台', '选择租户'].map((label, index) => `${index ? '<i></i>' : ''}<span class="step ${index === step ? 'active' : ''}"><b>${index < step ? '✓' : index + 1}</b>${label}</span>`).join('')}</div>${content}</div></main></div>`;
  $('input[autofocus]')?.focus();
}
function shell() {
  const s = state.session, currentRole = s.effective_role || s.user.effective_role || s.user.role;
  $('#app').innerHTML = `<aside class="sidebar"><div class="brand"><span class="brand-mark">${icon('phone')}</span><span class="brand-name">统一外呼<small>UNIFIED CONTACT CENTER</small></span></div><div class="nav-caption">云呼叫平台 / 业务导航</div><nav class="nav" aria-label="主导航">${platform.navigation()}</nav><div class="sidebar-bottom"><div class="environment"><strong><i class="dot"></i>本地模拟环境</strong>电话、Mapping 与 DCC 均未接生产。<br>所有业务记录由本地服务保存。</div><div class="sidebar-version"><span>完整平台 · LOCAL</span><span>v2.2.0</span></div></div></aside>
    <header class="topbar"><div class="breadcrumb">${platform.breadcrumb()}</div><div class="top-tools"><button class="platform-link" data-action="switch-ai">${icon('swap')}切换 AI 外呼</button><div class="top-divider"></div><label class="tenant-pill">${icon('building')}<select aria-label="当前租户" data-context-tenant>${list(s.tenants).map(t => `<option value="${esc(t.id)}" ${t.id === s.tenant?.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label><div class="top-divider"></div><div class="row"><span class="avatar">${esc(s.user.name?.slice(0, 1) || '用')}</span><div class="user-meta">${esc(s.user.name)}<small>${roleNames[currentRole] || esc(currentRole)}</small></div><button class="logout" data-action="logout" aria-label="退出登录" title="退出登录">${icon('logout')}</button></div></div></header><main class="main ${state.call ? 'has-active-call' : ''}" id="main-content"><div class="page" id="page" data-route-key="${esc(state.route)}"></div></main><div id="call-bar-root"></div>`;
  renderPage(); renderCallBar();
}

function titleRow(title, subtitle, actions = '') { return `<div class="page-heading"><div><div class="eyebrow">CLOUD CONTACT CENTER</div><h1>${title}</h1><p>${subtitle}</p></div><div class="actions">${actions}</div></div>`; }
function statCard(label, value, ico, tone, note) { return `<article class="stat-card"><div class="stat-icon ${tone}">${icon(ico)}</div><div><label>${label}</label><strong>${esc(value ?? '—')}</strong><small>${note}</small></div></article>`; }
function renderPage() {
  if (!$('#page')) return;
  $('#page').innerHTML = platform.has(state.route) ? platform.render() : state.route === 'seat-workbench' ? workbenchPage() : configPage();
}
function workbenchPage() {
  const stats = state.boot.stats || {};
  return `${titleRow('坐席工作台', '专注每一次客户沟通，跟进每一个服务机会。', `<span class="date-label">${icon('calendar')}${new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}</span>${button(icon('refresh') + '刷新数据', 'refresh')}`)}
    <section class="overview-banner"><div class="row"><div class="banner-icon">${icon('phone')}</div><div><h2>你好，${esc(state.session.user.name)}<span style="font-weight:400">，开始今天的客户联络吧</span></h2><p>待联系名单仅包含当前租户分配给你的客户，保存跟进后会自动更新。</p></div></div><div class="actions">${chip('本地模拟电话', 'blue')}</div></section>
    <div class="stats">${statCard('待联系客户', stats.pending_count ?? stats.pending ?? state.total, 'users', '', '当前本人待办')}${statCard('已保存跟进', stats.followup_count ?? stats.saved_records ?? stats.records, 'records', 'green', '同一通话仅计一次')}${statCard('已完成客户', stats.completed_count ?? stats.completed, 'circleCheck', 'purple', '处理结果为「已完成」')}${statCard('本次通话', state.call ? phaseNames[state.call.phase] : '空闲', 'phone', 'amber', state.call ? '当前有未完成通话' : '准备好联系下一位客户')}</div>
    <section class="panel"><div class="panel-header"><div><h2>待联系客户</h2><p>仅本人范围 · 查询后按跟进情况筛选</p></div><span class="chip">${state.total} 位客户</span></div>${pendingFilter()}
    ${state.error ? `<div class="error-banner" role="alert" style="margin:16px 23px 0">${esc(state.error)}</div>` : ''}
    <div class="list-toolbar"><span class="toolbar-note">上次跟进与次数只统计已保存沟通记录，纯拨号不计入。</span>${button(icon('refresh') + '刷新名单', 'refresh', 'small')}</div>
    ${state.loading && !state.customers.length ? '<div class="loading-row"><span class="spinner"></span>正在读取待联系客户…</div>' : pendingTable()}${pagination()}</section>${platform.seatPanel()}${footer()}`;
}
function pendingFilter() {
  const f = state.filterDraft;
  return `<form class="filter-bar" data-form="pending" novalidate>
    ${field('客户名称', `<div class="input-icon">${icon('search')}${input('name', f.name, '输入客户名称')}</div>`)}
    ${field('上次跟进时间', `<div class="range">${input('from', f.from, '', 'type="datetime-local" aria-label="上次跟进开始时间"')}<span>至</span>${input('to', f.to, '', 'type="datetime-local" aria-label="上次跟进结束时间"')}</div>`, '', 'range-field')}
    ${field('跟进次数', `<div class="range">${input('min_count', f.min_count, '最少', 'type="number" min="0" step="1" aria-label="最小跟进次数"')}<span>至</span>${input('max_count', f.max_count, '最多', 'type="number" min="0" step="1" aria-label="最大跟进次数"')}</div>`, '', 'count-range')}
    <div class="filter-buttons">${button('重置', 'reset-pending')}<button class="btn primary" type="submit">${icon('search')}查询</button></div></form>`;
}
function pendingTable() {
  if (!state.customers.length) return empty('暂无符合条件的待联系客户', '可以调整查询条件，或重置查看全部本人待办。');
  return `<div class="table-scroll"><table><thead><tr><th style="width:60px">序号</th><th>客户名称</th><th>客户号码</th><th>业务分类</th><th>上次跟进时间</th><th>跟进次数</th><th>跟进状态</th><th>操作</th></tr></thead><tbody>${state.customers.map((c, index) => `<tr><td>${(state.page - 1) * state.pageSize + index + 1}</td><td><div class="customer-cell"><span class="customer-avatar">${esc(c.name?.slice(0, 1))}</span><strong>${esc(c.name)}</strong></div></td><td class="mono">${esc(c.phone)}</td><td>${esc(c.category_name || categoryName(c.category_id))}</td><td>${date(c.last_followup_at)}</td><td>${c.followup_count ?? 0}<span class="muted"> 次</span></td><td>${chip('待继续跟进', 'amber')}</td><td><div class="table-actions"><button class="text-btn" data-action="call-start" data-id="${esc(c.id)}">联系客户</button><span class="divider"></span><button class="text-btn" data-action="customer-detail" data-id="${esc(c.id)}">档案</button></div></td></tr>`).join('')}</tbody></table></div>`;
}
function pagination() {
  const pages = Math.max(1, Math.ceil(state.total / state.pageSize));
  return `<div class="pagination"><span>共 ${state.total} 条 &nbsp; 每页 ${state.pageSize} 条</span><div class="pagination-controls"><button data-action="pending-page" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''} aria-label="上一页">‹</button><button class="current" aria-current="page">${state.page}</button><button data-action="pending-page" data-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''} aria-label="下一页">›</button><span style="margin-left:8px">共 ${pages} 页</span></div></div>`;
}
function recordsPage() {
  return `${titleRow('通话记录', '每一次联系，都有迹可循。按具体通次查看已保存的信息。', button(icon('refresh') + '刷新记录', 'refresh'))}
    <section class="panel"><div class="panel-header"><div><h2>沟通记录</h2><p>已保存通话快照 · 历史只读，不按新配置重算</p></div><span class="chip">${state.records.length} 条记录</span></div>${state.error ? `<div class="error-banner" role="alert">${esc(state.error)}</div>` : ''}${state.loading ? '<div class="loading-row"><span class="spinner"></span>正在读取记录…</div>' : recordsTable(state.records)}</section>${footer()}`;
}
const recordId = r => r.call_id || r.callId || r.id;
const recordTime = r => r.saved_at || r.created_at || r.ended_at || r.call?.ended_at;
const resultText = value => value === 'completed' ? '已完成' : value === 'continue' ? '待继续跟进' : '未填写';
function recordsTable(rows, compact = false) {
  if (!rows.length) return empty('暂无已保存的沟通记录', '通话结束后，在话后处理中保存本次跟进。');
  return `<div class="table-scroll"><table><thead><tr><th>客户名称</th>${compact ? '' : '<th>客户号码</th><th>业务分类</th>'}<th>保存时间</th><th>通话结果</th><th>处理结果</th><th>操作</th></tr></thead><tbody>${rows.map(r => `<tr><td><strong>${esc(r.customer_name || r.call?.customer_name || '客户')}</strong></td>${compact ? '' : `<td class="mono">${esc(r.phone || r.call?.phone || '—')}</td><td>${esc(r.category_name || r.snapshot?.category?.name || r.call?.category_name || '—')}</td>`}<td>${date(recordTime(r))}</td><td>${chip(r.connected || r.answered === true || r.call?.answered === true ? '已接通' : '未接通', r.connected || r.answered === true ? 'green' : '')}</td><td>${chip(resultText(r.handling_result), r.handling_result === 'completed' ? 'green' : 'amber')}</td><td><button class="text-btn" data-action="record-detail" data-id="${esc(recordId(r))}">查看详情</button></td></tr>`).join('')}</tbody></table></div>`;
}
function customersPage() {
  return `${titleRow('客户档案', '把每一位客户的业务信息与沟通历程，汇聚在一起。', button(icon('refresh') + '刷新档案', 'refresh'))}
    <section class="panel"><div class="panel-header"><div><h2>客户列表</h2><p>${canManage() ? '当前租户授权范围' : '仅本人客户范围'} · 业务汇总与具体通次分开呈现</p></div><span class="chip">${state.allCustomers.length} 位客户</span></div><form class="filter-bar" data-form="customer-search">${field('客户名称', `<div class="input-icon">${icon('search')}${input('name', state.customerKeyword, '搜索客户名称')}</div>`)}<button class="btn primary" type="submit">查询</button></form>${state.error ? `<div class="error-banner">${esc(state.error)}</div>` : ''}${state.loading ? '<div class="loading-row"><span class="spinner"></span>正在读取客户档案…</div>' : state.allCustomers.length ? `<div class="table-scroll"><table><thead><tr><th>客户名称</th><th>客户号码</th><th>业务分类</th><th>上次跟进时间</th><th>跟进次数</th><th>跟进状态</th><th>操作</th></tr></thead><tbody>${state.allCustomers.map(c => `<tr><td><div class="customer-cell"><span class="customer-avatar">${esc(c.name?.slice(0, 1))}</span><strong>${esc(c.name)}</strong></div></td><td class="mono">${esc(c.phone)}</td><td>${esc(c.category_name || categoryName(c.category_id))}</td><td>${date(c.last_followup_at)}</td><td>${c.followup_count ?? 0} 次</td><td>${chip(c.status === 'completed' ? '已完成' : '待继续跟进', c.status === 'completed' ? 'green' : 'amber')}</td><td><button class="text-btn" data-action="customer-detail" data-id="${esc(c.id)}">查看档案 ${icon('chevron')}</button></td></tr>`).join('')}</tbody></table></div>` : empty('暂无符合条件的客户', '当前账号只能查看授权范围内的客户档案。')}</section>${footer()}`;
}
function categoryName(id) { return entityList('categories').find(c => c.id === id)?.name || '—'; }
function fieldName(id) { return entityList('fields').find(f => f.id === id)?.label || id; }
function capabilityName(id) { return entityList('capabilities').find(c => c.id === id)?.name || id; }
function kindLabel(f) { return f.kind === 'interface' ? `接口取数（${f.selection_mode === 'multiple' ? '多选' : '单选'}）` : f.kind === 'select' && f.selection_mode === 'multiple' ? '多选' : typeNames[f.kind] || f.kind; }
function dictionaryEditable(row) { return state.session.user.role === 'SUPER' || row.scope === 'private' && row.owner_tenant_id === state.session.tenant.id; }
function configPage() {
  if (!canManage()) return empty('当前账号没有业务配置权限');
  const kind = state.kind;
  const rows = entityList(kind).filter(row => !row.deleted && (!state.configKeyword || (row.name || row.label).toLowerCase().includes(state.configKeyword.toLowerCase())) && (!state.configStatus || (row.enabled !== false) === (state.configStatus === 'enabled')));
  let headers, body;
  if (kind === 'categories') {
    headers = '<th>业务分类名称</th><th>编码定义</th><th>客服填写字段</th><th>使用状态</th><th>操作</th>';
    body = rows.map(r => `<tr><td><strong>${esc(r.name)}</strong><small class="subtext">业务分类 · ${esc(r.id)}</small></td><td class="mono">${esc(r.code_label||'旧分类（兼容）')}<small class="subtext">${esc(r.code)}${r.prefix?' · '+esc(r.prefix):''}</small></td><td>${r.refs.filter(ref => ref.visible).length} 个显示字段<small class="subtext">${esc(r.refs.filter(ref => ref.visible).slice(0, 4).map(ref => fieldName(ref.field_id)).join('、') || '未配置填写字段')}</small></td><td>${chip(r.enabled!==false?'启用':'停用',r.enabled!==false?'green':'')}</td><td>${configActions(kind, r)}</td></tr>`).join('');
  } else if (kind === 'fields') {
    headers = '<th>字段名称</th><th>填写方式</th><th>上游依赖</th><th>使用状态</th><th>操作</th>';
    body = rows.map(r => `<tr><td><strong>${esc(r.label)}</strong>${r.semantic ? `<small class="subtext">${r.semantic === 'intention_series' ? '意向车系' : '计划到店门店'}</small>` : ''}</td><td>${esc(kindLabel(r))}</td><td>${r.bindings?.length ? `<strong>${esc(fieldName(r.bindings[0].source_field_id))}</strong><small class="subtext">${r.bindings.length} 行参数 · ${r.bindings.some(b => b.required) ? '包含必需条件' : '可选条件'}</small>` : '<span class="muted">无</span>'}</td><td>${chip(r.enabled ? '启用' : '停用', r.enabled ? 'green' : '')}</td><td>${configActions(kind, r)}</td></tr>`).join('');
  } else {
    headers = '<th>接口名称</th><th>取数能力</th><th>适用范围</th><th>使用状态</th><th>操作</th>';
    body = rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${esc(capabilityName(r.capability))}</td><td>${chip(r.scope === 'shared' ? '共享接口' : '本租户专用', r.scope === 'shared' ? 'blue' : '')}<small class="subtext">${esc(r.tenant_ids?.map(id => list(state.boot.tenants).find(t => t.id === id)?.name || id).join('、') || '未授权租户')}</small></td><td>${chip(r.enabled ? '启用' : '停用', r.enabled ? 'green' : '')}</td><td>${dictionaryEditable(r) ? configActions(kind, r) : '<span class="muted">共享条目 · 只读</span>'}</td></tr>`).join('');
  }
  return `${titleRow('业务分类', '灵活定义业务信息，让每次服务都清晰、有序。', button(icon('plus') + '新增' + collectionNames[kind], 'config-new', 'primary'))}
    ${hasConfigDraft() && state.drawer?.type !== 'config' ? `<div class="info-banner amber row"><span class="spacer">此工作范围有未提交配置草稿，尚未生效。</span>${button('继续编辑', 'draft-restore', 'small')}${button('放弃草稿', 'draft-discard', 'small')}</div>` : ''}
    <div class="tabs" role="tablist" aria-label="业务配置">${Object.entries(collectionNames).map(([k, name]) => `<button role="tab" aria-selected="${k === kind}" class="tab ${k === kind ? 'active' : ''}" data-action="config-tab" data-kind="${k}">${name === '取数接口' ? '取数接口字典' : name}</button>`).join('')}</div>
    <div class="steps-guide"><b>首次配置</b><span><i class="step-circle">1</i>维护自定义字段</span><span>→</span><span><i class="step-circle">2</i>加入业务分类</span><span>→</span><span><i class="step-circle">3</i>保存分类，下一通生效</span></div>
    <section class="panel"><form class="filter-bar" data-form="config-filter">${field(collectionNames[kind] + '名称', `<div class="input-icon">${icon('search')}${input('keyword', state.configKeyword, '输入名称查询')}</div>`)}${field('使用状态', `<select name="status"><option value="">全部状态</option><option value="enabled" ${state.configStatus === 'enabled' ? 'selected' : ''}>启用</option><option value="disabled" ${state.configStatus === 'disabled' ? 'selected' : ''}>停用</option></select>`) }<div class="filter-buttons">${button('重置', 'config-reset')}<button class="btn primary" type="submit">查询</button></div></form><div class="list-toolbar"><span class="toolbar-note">${kind === 'fields' ? '字段独立保存后，再加入分类；历史通话保留当时定义。' : kind === 'categories' ? '字段的显示、必填与顺序按分类单独设置。' : '管理员维护本租户专用接口；共享接口由超级管理员维护。'}</span>${button(icon('refresh') + '刷新', 'refresh', 'small')}</div>${state.error ? `<div class="error-banner">${esc(state.error)}</div>` : ''}${rows.length ? `<div class="table-scroll"><table><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table></div>` : empty('暂无符合条件的' + collectionNames[kind], '可重置查询条件，或新增一条配置。')}<div class="pagination"><span>共 ${rows.length} 条</span><span>仅当前授权范围</span></div></section>${footer()}`;
}
function configActions(kind, row) { return `<div class="table-actions"><button class="text-btn" data-action="config-edit" data-kind="${kind}" data-id="${esc(row.id)}">编辑</button><button class="text-btn" data-action="config-toggle" data-kind="${kind}" data-id="${esc(row.id)}">${row.enabled!==false ? '停用' : '启用'}</button><button class="text-btn danger-text" data-action="config-delete" data-kind="${kind}" data-id="${esc(row.id)}">删除</button></div>`; }

async function loadPage() {
  if (platform.has(state.route)) return platform.load(state.route);
  const requestId = ++pageRequest, route = state.route;
  state.loading = true; state.error = ''; renderPage();
  try {
    if (route === 'seat-workbench') {
      const response = await get('/customers?' + queryString({ status: 'pending', ...state.filters, page: state.page, page_size: state.pageSize }));
      if (requestId !== pageRequest) return;
      state.customers = response.items; state.total = response.total; state.page = response.page || state.page;
      await platform.loadSeats(false);
    } else if (route === 'records') {
      const response = await get('/records'); if (requestId !== pageRequest) return; state.records = list(response);
    } else if (route === 'customers') {
      const response = await get('/customers?' + queryString({ status: 'all', name: state.customerKeyword, page_size: 100 }));
      if (requestId !== pageRequest) return; state.allCustomers = list(response);
    } else { await loadBootstrap(false); }
  } catch (error) { if (requestId === pageRequest) state.error = getError(error); }
  finally { if (requestId === pageRequest) { state.loading = false; renderPage(); } }
}
async function loadBootstrap(updateCall = true) {
  const [response, platformResponse] = await Promise.all([get('/bootstrap'), get('/platform/bootstrap')]);
  state.boot = response; state.platform = platformResponse;
  if (platformResponse.session || response.session) state.session = platformResponse.session || response.session;
  if (updateCall && state.session.active_call && !state.call) adoptCall(state.session.active_call);
  if ($('.nav')) {
    if (!platform.allowed(state.route)) {
      const first = list(state.platform.navigation).flatMap(n => n.children?.length ? n.children : [n])[0]?.key;
      if (first) { state.route = first; history.replaceState(null, '', '#' + first); shell(); }
    } else {
      $('.nav').innerHTML = platform.navigation();
      if ($('.breadcrumb')) $('.breadcrumb').innerHTML = platform.breadcrumb();
      const role = state.session.effective_role || state.session.user.effective_role || state.session.user.role;
      if ($('.user-meta')) $('.user-meta').innerHTML = `${esc(state.session.user.name)}<small>${esc(roleNames[role] || role)}</small>`;
    }
  }
  return response;
}
async function enterWorkspace() {
  platform.reset(); await loadBootstrap();
  const requested = location.hash.slice(1);
  const first = list(state.platform.navigation).flatMap(n => n.children?.length ? n.children : [n])[0]?.key;
  state.route = platform.allowed(requested) ? requested : platform.allowed('home') ? 'home' : first || 'seat-workbench';
  history.replaceState(null, '', '#' + state.route);
  shell(); await loadPage();
  if (state.call) { state.drawer = { type: 'call', tab: 'fill' }; renderDrawer(); toast(state.call.awaiting_accept && state.call.phase === 'dialing' ? '已恢复分配来电，请明确接听或拒接。' : '已恢复当前通话与服务端暂存内容'); }
  else restoreConfigDraft();
}
async function navigate(route) {
  if (!platform.allowed(route)) { toast('当前角色的服务端导航不包含该功能。', 'error'); return; }
  if (!await platform.beforeNavigate()) { history.replaceState(null, '', '#' + state.route); return; }
  if (state.drawer?.type === 'config' && dirtyConfig() && !await confirmDialog('离开当前配置？', '当前修改尚未提交。离开后保留未提交草稿，可稍后继续。', '保留草稿并离开')) { history.replaceState(null, '', '#' + state.route); return; }
  if (state.drawer?.type === 'config') cacheConfigDraft();
  closeDrawer(true);
  state.route = route; history.replaceState(null, '', '#' + route); shell(); await loadPage();
}

function dirtyConfig() { return state.drawer?.type === 'config' && JSON.stringify(state.drawer.values) !== state.drawer.initial; }
function hasConfigDraft() { if (dirtyConfig()) return true; try { return !!sessionStorage.getItem(scopeKey()); } catch { return false; } }
function canLeaveContext() {
  if (state.call && state.call.phase !== 'saved') { toast('请先结束当前通话，并保存话后处理结果。', 'error'); return false; }
  if (hasConfigDraft() || platform.dirty()) { toast('请先保存或明确放弃未提交草稿，再切换工作范围。', 'error'); return false; }
  return true;
}

function drawerFrame(title, subtitle, body, foot = '', wide = false) {
  return `<div class="overlay" data-overlay="drawer"><section class="drawer ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><header class="drawer-header"><div><h2 id="drawer-title">${esc(title)}</h2><p>${esc(subtitle)}</p></div><button class="close" data-action="drawer-close" aria-label="关闭">${icon('close')}</button></header><div class="drawer-body">${body}</div><footer class="drawer-footer">${foot}</footer></section></div>`;
}
function renderDrawer() {
  const d = state.drawer;
  if (!d) { $('#drawer-root').innerHTML = ''; document.body.style.overflow = ''; return; }
  document.body.style.overflow = 'hidden';
  if (d.type === 'call') renderCallDrawer();
  else if (d.type === 'config') renderConfigDrawer();
  else if (d.type === 'customer') renderCustomerDrawer();
  else if (d.type === 'record') renderRecordDrawer();
  else if (d.type === 'deletion') renderDeletionDrawer();
  else $('#drawer-root').innerHTML = drawerFrame('正在读取', '', '<div class="loading-row"><span class="spinner"></span>正在读取资料…</div>');
}
function closeDrawer(force = false) {
  if (!force && dirtyConfig()) {
    confirmDialog('放弃未保存的修改？', '关闭将放弃本次未提交内容，已保存配置保持不变。', '放弃修改', true).then(ok => { if (ok) { clearConfigDraft(); state.drawer = null; renderDrawer(); } }); return;
  }
  state.drawer = null; state.drawerError = ''; renderDrawer(); modalReturnFocus?.focus?.();
}
function confirmDialog(title, description, label = '确认', danger = false) {
  return new Promise(resolve => {
    const root = $('#confirm-root'), oldFocus = document.activeElement;
    root.innerHTML = `<div class="modal-overlay"><section class="modal small" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"><header class="drawer-header"><h2 id="confirm-title">${esc(title)}</h2></header><div class="drawer-body">${esc(description)}</div><footer class="drawer-footer"><button type="button" class="btn" data-confirm="no">取消</button><button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-confirm="yes">${esc(label)}</button></footer></section></div>`;
    const finish = result => { root.innerHTML = ''; root.onclick = null; root.onkeydown = null; oldFocus?.focus?.(); resolve(result); };
    root.onclick = event => { if (event.target.closest('[data-confirm]')) finish(event.target.closest('[data-confirm]').dataset.confirm === 'yes'); };
    root.onkeydown = event => { if (event.key === 'Escape') { event.stopPropagation(); finish(false); } };
    $('[data-confirm="no"]', root).focus();
  });
}
function cacheConfigDraft() {
  if (state.drawer?.type !== 'config') return;
  try { if (dirtyConfig()) sessionStorage.setItem(scopeKey(), JSON.stringify({ ...state.drawer, cached: true })); else sessionStorage.removeItem(scopeKey()); } catch { /* This temporary cache is not a business write. */ }
}
function clearConfigDraft() { try { sessionStorage.removeItem(scopeKey()); } catch { /* Cache is optional. */ } }
function restoreConfigDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(scopeKey()) || 'null');
    if (!d || d.type !== 'config' || !['categories', 'fields', 'dictionaries'].includes(d.kind) || !canManage()) return;
    state.drawer = d; state.drawerError = ''; renderDrawer(); toast('未提交配置草稿已恢复，请核对后保存。');
  } catch { /* An invalid UI cache never overwrites service data. */ }
}
function newEntity(kind) {
  if (kind === 'categories') return { name: '', code: '', code_label: '业务编码', prefix: 'BIZ', enabled: true, refs: [] };
  if (kind === 'fields') return { label: '', business_key: '', kind: 'text', selection_mode: 'single', dictionary_id: null, options: [], enabled: true, semantic: null, bindings: [] };
  return { name: '', capability: entityList('capabilities')[0]?.id || 'mapping_series', enabled: true, scope: state.session.user.role === 'SUPER' ? 'shared' : 'private', owner_tenant_id: state.session.user.role === 'SUPER' ? null : state.session.tenant.id, tenant_ids: [state.session.tenant.id] };
}
function openConfig(kind, id) {
  const row = id ? entityList(kind).find(r => r.id === id) : newEntity(kind);
  if (!row) return;
  modalReturnFocus = document.activeElement;
  state.drawer = { type: 'config', kind, values: clone(row), initial: JSON.stringify(row), creating: !id, cached: false };
  state.drawerError = ''; renderDrawer();
}
function renderConfigDrawer() {
  const d = state.drawer, v = d.values, kind = d.kind;
  let body;
  if (kind === 'categories') body = categoryEditor(v);
  else if (kind === 'fields') body = fieldEditor(v);
  else body = dictionaryEditor(v);
  $('#drawer-root').innerHTML = drawerFrame((d.creating ? '新增' : '编辑') + collectionNames[kind], '修改不会影响已开始通话与历史记录；保存成功后才生效。', `${d.cached ? '<div class="info-banner amber">已恢复未提交草稿。请核对内容与当前配置版本后保存。</div>' : ''}<form data-form="config-save" id="config-form" novalidate>${body}<div id="config-error" class="inline-error" role="alert" tabindex="-1">${esc(state.drawerError)}</div></form>`, `<span class="hint">${dirtyConfig() ? '有未提交的修改' : '配置由服务端保存'}</span>${button('取消', 'drawer-close')}<button type="submit" form="config-form" class="btn primary">保存${kind === 'categories' ? '分类' : kind === 'fields' ? '字段' : '接口'}</button>`);
}
const configInput = (key, value, placeholder = '', attrs = '') => input(key, value, placeholder, `data-config="${key}" ${attrs}`);
function categoryEditor(v) {
  const fields = entityList('fields'), selected = new Set(v.refs.map(r => r.field_id));
  return section('分类基础信息', `<div class="form-grid">${field('<b class="required">*</b>业务分类名称', configInput('name', v.name, '例如：销售线索', 'required maxlength="40"'))}${field('<b class="required">*</b>分类内部编码', configInput('code', v.code, '例如：SALES', `required ${state.drawer.creating?'':'readonly'}`),'保存后不可改；不是客户名单的业务单号。')}${field('名单业务编码显示名',configInput('code_label',v.code_label??'','例如：线索编码','maxlength="40"'),'新分类必填；旧分类未设置时可保持兼容，一旦设置，新导入的该业务编码必填。')}${field('编码前缀',configInput('prefix',v.prefix??'','例如：LEAD','maxlength="20"'),'用于说明或构造示例，不替用户自动编造真实单据号。')}${field('使用状态',`<select data-config="enabled"><option value="true" ${v.enabled!==false?'selected':''}>启用</option><option value="false" ${v.enabled===false?'selected':''}>停用</option></select>`,'停用后禁止新建任务和新导入；已开始通话与历史快照不改。')}</div>`, '1') + section('客服填写字段', `<div class="info-banner">字段先独立保存到字段库，再加入分类。显示、客服必填与查询参数必需性相互独立。</div><div>${v.refs.map((ref, index) => `<div class="ref-row"><div class="ref-main"><span class="ref-order">${String(index + 1).padStart(2, '0')}</span><strong>${esc(fields.find(f => f.id === ref.field_id)?.label || ref.field_id)}</strong><span class="chip">${esc(kindLabel(fields.find(f => f.id === ref.field_id) || {}))}</span><button class="text-btn danger-text" type="button" data-action="ref-remove" data-index="${index}">移除</button></div><div class="ref-controls"><label class="check-label"><input type="checkbox" data-ref="visible" data-index="${index}" ${ref.visible ? 'checked' : ''}>显示此字段</label><label class="check-label"><input type="checkbox" data-ref="required" data-index="${index}" ${ref.required ? 'checked' : ''}>客服必须填写</label><span class="spacer"></span><button class="text-btn" type="button" data-action="ref-move" data-index="${index}" data-delta="-1" ${index === 0 ? 'disabled' : ''}>上移</button><button class="text-btn" type="button" data-action="ref-move" data-index="${index}" data-delta="1" ${index === v.refs.length - 1 ? 'disabled' : ''}>下移</button></div></div>`).join('') || '<p class="hint" style="padding:10px 0 20px">尚未添加字段。可以明确保存空分类字段集合。</p>'}</div><div class="row"><div class="field spacer"><select id="add-field"><option value="">请选择已保存字段</option>${fields.filter(f => f.enabled && !selected.has(f.id)).map(f => `<option value="${esc(f.id)}">${esc(f.label)} · ${esc(kindLabel(f))}</option>`).join('')}</select></div>${button(icon('plus') + '添加字段', 'ref-add')}</div>`, '2');
}
function fieldEditor(v) {
  const effectiveType = v.kind === 'interface' ? `interface-${v.selection_mode}` : v.kind === 'select' && v.selection_mode === 'multiple' ? 'multiselect' : v.kind;
  const types = [['text', '单行文本'], ['textarea', '多行文本'], ['number', '数字'], ['select', '单选'], ['multiselect', '多选'], ['date', '日期'], ['datetime', '日期时间'], ['interface-single', '接口取数（单选）'], ['interface-multiple', '接口取数（多选）']];
  let body = section('字段基础信息', `<div class="form-grid">${field('<b class="required">*</b>字段名称', configInput('label', v.label, '请输入字段名称', 'required maxlength="40"'))}${field('业务字段编码', configInput('business_key', v.business_key || '', '例如：followup_date', 'maxlength="80"'), '字段的稳定业务编码，由服务端核验唯一性；历史通话仍使用本通快照。')}${field('填写方式', `<select data-config="field_type">${types.map(([key, label]) => `<option value="${key}" ${effectiveType === key ? 'selected' : ''}>${label}</option>`).join('')}</select>`)}${field('业务语义', `<select data-config="semantic"><option value="">普通自定义字段</option><option value="intention_series" ${v.semantic === 'intention_series' ? 'selected' : ''}>意向车系</option><option value="planned_store" ${v.semantic === 'planned_store' ? 'selected' : ''}>计划到店门店（普通文本）</option></select>`)}${field('使用状态', `<select data-config="enabled"><option value="true" ${v.enabled ? 'selected' : ''}>启用</option><option value="false" ${!v.enabled ? 'selected' : ''}>停用</option></select>`)}</div>`, '1');
  if (['select','multiselect'].includes(v.kind)) body += section('可选项', field('每行一个选项', `<textarea data-config="options" rows="5" placeholder="例如：\n高意向\n一般意向">${esc(v.options.join('\n'))}</textarea>`, '每个选项名称最多 80 字，不使用逗号合并多个选项。'));
  if (v.kind !== 'interface') return body;
  body += section('取数接口', field('<b class="required">*</b>选择可用接口', `<select data-config="dictionary_id"><option value="">请选择取数接口</option>${entityList('dictionaries').filter(r => r.enabled || r.id === v.dictionary_id).map(r => `<option value="${esc(r.id)}" ${v.dictionary_id === r.id ? 'selected' : ''}>${esc(r.name)}${!r.enabled ? '（已停用）' : ''}</option>`).join('')}</select>`, '仅选择研发已接入的能力，不在此配置 URL、鉴权或接口 schema。'), '2');
  body += section('查询条件与参数映射', `<div class="form-grid">${field('是否需要其他字段作为条件', `<select data-config="use_bindings"><option value="no" ${!v.bindings.length ? 'selected' : ''}>不使用其他字段</option><option value="yes" ${v.bindings.length ? 'selected' : ''}>使用一个上游字段</option></select>`, '', 'full')}${v.bindings.length ? field('<b class="required">*</b>从哪个字段取条件', `<select data-config="source_field_id"><option value="">请选择一个上游字段</option>${entityList('fields').filter(f => f.id !== v.id && (f.enabled || f.id === v.bindings[0].source_field_id)).map(f => `<option value="${esc(f.id)}" ${v.bindings[0].source_field_id === f.id ? 'selected' : ''}>${esc(f.label)} · ${esc(kindLabel(f))}</option>`).join('')}</select>`, '同一个上游字段可以映射多个参数；普通字段属性名只能填写 value。', 'full') : ''}</div>${v.bindings.length ? `<div style="margin-top:20px">${v.bindings.map((b, i) => `<div class="mapping-row"><div class="mapping-row-title"><span>参数映射 ${i + 1}</span><button class="text-btn danger-text" data-action="binding-remove" data-index="${i}" type="button" ${v.bindings.length === 1 ? 'disabled' : ''}>移除</button></div><div class="form-grid">${field('上游属性名', `<input data-binding="source_property" data-index="${i}" value="${esc(b.source_property)}" placeholder="如 value / code">`)}${field('下游入参名', `<input data-binding="target_param" data-index="${i}" value="${esc(b.target_param)}" placeholder="如 brand_id">`)}${field('此参数', `<select data-binding="required" data-index="${i}"><option value="false" ${!b.required ? 'selected' : ''}>可选</option><option value="true" ${b.required ? 'selected' : ''}>必需</option></select>`)}</div></div>`).join('')}${button(icon('plus') + '新增参数映射', 'binding-add', 'soft small')}<div class="info-banner" style="margin:18px 0 0">${v.bindings.length} 行映射来自同一个字段。必需参数缺值不查询；可选空值仅省略自身，0 / false 保留。保存字段后，还需另行保存分类。</div></div>` : ''}`, '3');
  return body;
}
function dictionaryEditor(v) {
  const superAdmin = state.session.user.role === 'SUPER';
  return section('接口基础信息', `<div class="form-grid">${field('<b class="required">*</b>接口名称', configInput('name', v.name, '输入可识别的业务名称', 'required maxlength="60"'), 'trim 后 1–60 字，全局不重名，英文忽略大小写。', 'full')}${field('取数能力', `<select data-config="capability">${entityList('capabilities').map(c => `<option value="${esc(c.id)}" ${c.id === v.capability ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`, '被配置或保留资料引用后，服务端将禁止更换能力。')}${field('使用状态', `<select data-config="enabled"><option value="true" ${v.enabled ? 'selected' : ''}>启用</option><option value="false" ${!v.enabled ? 'selected' : ''}>停用</option></select>`)}</div>`, '1') + section('使用范围与授权', `${superAdmin ? `<div class="form-grid">${field('接口范围', `<select data-config="scope"><option value="shared" ${v.scope === 'shared' ? 'selected' : ''}>共享接口</option><option value="private" ${v.scope === 'private' ? 'selected' : ''}>当前租户专用</option></select>`, '', 'full')}</div><div style="margin-top:17px" class="check-group">${list(state.boot.tenants || state.session.tenants).map(t => `<label class="check-label"><input type="checkbox" data-grant="${esc(t.id)}" ${v.tenant_ids.includes(t.id) ? 'checked' : ''} ${v.scope === 'private' ? 'disabled' : ''}>${esc(t.name)}</label>`).join('')}</div><p class="hint" style="margin-top:10px">空授权集合不代表全部；启用与授权是两个独立条件。</p>` : `<div class="info-banner">本租户专用 · ${esc(state.session.tenant.name)}<br>本租户管理员不能授予其他租户，也不能修改共享接口。</div>`}`, '2');
}
function mutateConfig(key, value, target) {
  const d = state.drawer; if (d?.type !== 'config') return;
  const v = d.values;
  let redraw = false;
  if (key === 'field_type') {
    v.kind = value.startsWith('interface') ? 'interface' : value;
    v.selection_mode = value.includes('multiple') || value === 'multiselect' ? 'multiple' : 'single';
    if (v.kind !== 'interface') { v.dictionary_id = null; v.bindings = []; } redraw = true;
  } else if (key === 'semantic') v.semantic = value || null;
  else if (key === 'enabled') v.enabled = value === 'true';
  else if (key === 'options') v.options = value.split('\n');
  else if (key === 'use_bindings') { v.bindings = value === 'yes' ? [{ source_field_id: '', source_property: 'value', target_param: '', required: false }] : []; redraw = true; }
  else if (key === 'source_field_id') { v.bindings.forEach(b => { b.source_field_id = value; }); redraw = true; }
  else if (key === 'scope') { v.scope = value; v.owner_tenant_id = value === 'private' ? state.session.tenant.id : null; if (value === 'private') v.tenant_ids = [state.session.tenant.id]; redraw = true; }
  else v[key] = value;
  d.cached = false; state.drawerError = ''; cacheConfigDraft(); if (redraw) renderConfigDrawer();
}
async function saveConfig() {
  const d = state.drawer; if (d?.type !== 'config') return;
  const payload = clone(d.values);
  if (payload.options) payload.options = [...new Set(payload.options.map(s => s.trim()).filter(Boolean))];
  if (payload.refs) payload.refs.forEach((ref, index) => { ref.order = index + 1; });
  try {
    await (d.creating ? post('/' + d.kind, payload) : put(`/${d.kind}/${encodeURIComponent(payload.id)}`, payload));
    clearConfigDraft(); state.drawer = null; renderDrawer(); await loadBootstrap(false); renderPage(); toast(collectionNames[d.kind] + '已保存，新配置下一通生效。');
  } catch (error) { state.drawerError = getError(error); configErrorDetails(error); }
}
function configErrorDetails(error) {
  const el = $('#config-error'); if (!el) return;
  let refs = error?.details?.references || error?.details?.refs;
  el.innerHTML = esc(getError(error)) + (Array.isArray(refs) ? `<div style="margin-top:9px">${refs.map(r => `<p>${esc(r.name || r.label || r.message || JSON.stringify(r))}</p>`).join('')}</div>` : '');
  el.focus(); el.scrollIntoView({ block: 'nearest' }); cacheConfigDraft();
}
async function configToggle(kind, id) {
  const row = entityList(kind).find(r => r.id === id); if (!row) return;
  if (!await confirmDialog(`${row.enabled ? '停用' : '启用'}${collectionNames[kind]}？`, row.enabled ? '停止新的使用，历史记录保持不变。当前配置约束会在服务端再次核对。' : '重新启用后，之前未提交的接口值仍需重新查询并明确确认。')) return;
  await put(`/${kind}/${encodeURIComponent(id)}`, { ...row, enabled: row.enabled === false }); await loadBootstrap(false); renderPage(); toast('使用状态已更新');
}
async function configDelete(kind, id) {
  const row = entityList(kind).find(r => r.id === id); if (!row) return;
  if (!await confirmDialog('删除' + collectionNames[kind] + '？', `“${row.name || row.label}”${kind === 'categories' ? '将被逻辑归档，既有客户与通话快照继续保留。' : '仅在无阻挡引用时可删除，确认时服务端将重新核对。'}`, '确认删除', true)) return;
  try { await remove(`/${kind}/${encodeURIComponent(id)}`, { revision: row.revision }); await loadBootstrap(false); renderPage(); toast(kind === 'categories' ? '业务分类已归档' : '已删除未使用配置'); }
  catch (error) {
    const refs = [];
    if (kind === 'fields') {
      entityList('categories').filter(c => !c.deleted && c.refs.some(ref => ref.field_id === id)).forEach(c => refs.push({ kind: 'categories', id: c.id, label: '业务分类：' + c.name }));
      entityList('fields').filter(f => f.bindings.some(binding => binding.source_field_id === id)).forEach(f => refs.push({ kind: 'fields', id: f.id, label: '依赖字段：' + f.label }));
    } else if (kind === 'dictionaries') entityList('fields').filter(f => f.dictionary_id === id).forEach(f => refs.push({ kind: 'fields', id: f.id, label: '接口字段：' + f.label }));
    state.drawer = { type: 'deletion', kind, row, error: getError(error), refs }; renderDrawer();
  }
}
function renderDeletionDrawer() {
  const d = state.drawer;
  $('#drawer-root').innerHTML = drawerFrame('当前配置阻止删除', '只列出当前可见配置引用；历史资料不会被级联改写。', `<div class="error-banner">${esc(d.error)}</div>${d.refs.length ? section('请先修改以下当前配置', d.refs.map(ref => `<div class="ref-row row"><span class="spacer">${esc(ref.label)}</span>${button('去修改', 'reference-edit', 'small soft', `data-kind="${ref.kind}" data-id="${esc(ref.id)}"`)}</div>`).join('')) : '<p class="hint">服务端已重新核对使用关系。请核对有权维护的当前配置，或联系管理员处理保留来源引用；不会自动删除或解除依赖。</p>'}<div class="info-banner">进入修改只打开编辑草稿，不会自动解除引用。请明确保存修改，再重新删除。</div>`, button('关闭', 'drawer-close'));
}

function adoptCall(call, preserveDraft = false) {
  state.call = call;
  if (!preserveDraft) {
    state.callDraft = { values: clone(call.draft?.values || call.values || {}), note: call.draft?.note ?? call.note ?? '', handling_result: call.draft?.handling_result || call.handling_result || '', agent_call_status: clone(call.draft?.agent_call_status || call.agent_call_status || null) };
    state.draftSeq = 0; state.persistedSeq = 0;
  }
  renderCallBar();
}
function callFields() { return list(state.call?.snapshot?.fields).filter(f => f.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0)); }
function unanswered(call) { return !!call?.ended_at && call.direction === 'outbound' && ['manual', 'predictive', '人工外呼', '预外呼'].includes(call.call_type) && call.answered === false; }
async function startCall(id) {
  if (state.call) { state.drawer = { type: 'call', tab: 'fill' }; renderDrawer(); toast('请先完成当前通话，再联系下一位客户。', 'error'); return; }
  const c = state.customers.find(c => c.id === id);
  if (!c || !await confirmDialog('联系' + c.name, `将为 ${c.phone} 建立本地模拟通话，不会真实拨号。本通业务表单在开始时固定。`, '开始模拟通话')) return;
  const call = await post('/calls', { customer_id: id }); adoptCall(call); modalReturnFocus = document.activeElement; state.drawer = { type: 'call', tab: 'fill' }; state.drawerError = ''; renderDrawer(); shell();
}
function callDraftChanged() {
  state.draftSeq++; state.draftStatus = '尚未暂存'; updateDraftStatus(); clearTimeout(draftTimer);
  draftTimer = setTimeout(() => flushDraft().catch(() => {}), 500);
}
function updateDraftStatus() { $$('[data-draft-status]').forEach(node => { node.textContent = state.draftStatus; node.classList.toggle('error', state.draftStatus.includes('失败')); }); }
// Every revision-changing command uses the same queue. Queries are intentionally
// outside it: a slow/failed interface request must never prevent hanging up.
function queueCallMutation(task) {
  const callId = state.call?.id;
  const pending = draftChain.catch(() => {}).then(() => {
    if (!callId || state.call?.id !== callId || state.call.phase === 'saved') return;
    return task(callId);
  });
  draftChain = pending;
  return pending;
}
async function persistDraftOnce(callId) {
  if (state.call?.id !== callId || state.draftSeq === state.persistedSeq) return;
  const captured = state.draftSeq, values = clone(state.callDraft);
  state.draftStatus = '正在暂存…'; updateDraftStatus();
  try {
    const call = await put(`/calls/${encodeURIComponent(callId)}/draft`, { revision: state.call.revision, ...values });
    if (state.call?.id !== callId) return;
    state.call = call; state.persistedSeq = captured;
    // The HTTP response acknowledges only captured input. It must not replace
    // keystrokes entered while the request was in flight, even in other fields.
    state.draftStatus = state.draftSeq === captured ? '已暂存至服务端' : '尚未暂存';
    updateDraftStatus(); updateInterfaceSummaries();
  } catch (error) { state.draftStatus = '暂存失败，请保留页面重试'; updateDraftStatus(); throw error; }
}
async function flushDraft() {
  clearTimeout(draftTimer);
  const callId = state.call?.id;
  await queueCallMutation(persistDraftOnce);
  // Requeue rather than looping inside the lock, so a telephone command already
  // queued can proceed between writes while the user continues typing.
  if (callId && state.call?.id === callId && state.draftSeq !== state.persistedSeq) return flushDraft();
}
function mergeSelectionResponse(call, fieldId, before) {
  if (state.call?.id !== call.id) return;
  state.call = call;
  const previous = before.values[fieldId], current = state.callDraft.values[fieldId];
  if (JSON.stringify(previous) === JSON.stringify(current)) {
    const saved = call.draft?.values || call.values || {};
    if (Object.hasOwn(saved, fieldId)) state.callDraft.values[fieldId] = clone(saved[fieldId]);
    else delete state.callDraft.values[fieldId];
  }
  // Selection only owns its target field. Notes, results, ordinary fields and
  // any newer edits remain local until their own queued draft write succeeds.
  renderCallBar(); updateInterfaceSummaries();
}
async function transitionCall(action) {
  const callId = state.call?.id;
  await queueCallMutation(async id => {
    // A transition changes phase, not form values. Do not flush invalid/unsaved
    // fields here: telephone controls remain usable even if draft saving fails.
    const call = await post(`/calls/${encodeURIComponent(id)}/transition`, { revision: state.call.revision, action });
    if (state.call?.id !== id) return;
    state.call = call; // Deliberately preserve callDraft, draftSeq and persistedSeq.
    state.drawerError = '';
    if (state.drawer?.type === 'call') renderCallDrawerPreservingFocus();
    renderCallBar();
  });
  if (callId && state.call?.id === callId && state.draftSeq !== state.persistedSeq) {
    clearTimeout(draftTimer); draftTimer = setTimeout(() => flushDraft().catch(() => {}), 0);
  }
}
function renderCallBar() {
  document.body.classList.toggle('has-call', !!state.call);
  const root = $('#call-bar-root'); if (!root) return;
  $('.main')?.classList.toggle('has-active-call', !!state.call);
  const c = state.call;
  if (!c) { root.innerHTML = ''; return; }
  root.innerHTML = `<section class="call-bar" aria-label="通话控制工具条"><span class="phone-indicator ${c.phase === 'connected' ? 'connected' : ''}">${icon('phone')}</span><div class="call-bar-person"><strong>${esc(c.customer_name)} &nbsp; <span class="mono">${esc(c.phone)}</span></strong><p>${esc((c.awaiting_accept && c.phase === 'dialing' ? '待接听来电' : phaseNames[c.phase]))} · ${esc(c.category_name || c.snapshot?.category?.name || '')}</p></div><span class="call-simulated">本地模拟 · 不真实拨号</span><span class="spacer"></span><span class="draft-status" data-draft-status>${esc(state.draftStatus)}</span><div class="actions">${platform.callControls()}${c.phase === 'dialing' ? button(c.awaiting_accept && c.phase === 'dialing' ? '接听来电' : '模拟接通', 'call-connect', 'soft small') : ''}${['dialing', 'connected', 'ringing'].includes(c.phase) ? button(c.awaiting_accept && c.phase === 'dialing' ? '拒接来电' : c.phase === 'dialing' ? '取消呼叫' : '结束通话', 'call-hangup', 'small') : ''}${button(c.phase === 'wrapup' ? '话后处理' : '客户与记录', 'call-open', 'primary small')}</div></section>`;
}
function displaySelection(value, selectionState) {
  const rows = Array.isArray(value) ? value : value && typeof value === 'object' ? [value] : [];
  const pending = ['pending', 'source_unavailable'].includes(selectionState);
  return rows.map(item => `<span class="selected-value ${pending || item.valid === false || item.state && item.state !== 'valid' ? 'invalid' : ''}">${esc(item.name || item.code)}${item.code ? ` <small>${esc(item.code)}</small>` : ''}${pending || item.valid === false || item.state && item.state !== 'valid' ? selectionState === 'source_unavailable' ? ' · 来源不可用，原值保留' : ' · 待重新确认' : ''}</span>`).join('');
}
function updateInterfaceSummaries() {
  if (!state.call || state.drawer?.type !== 'call') return;
  $$('[data-interface-control]').forEach(node => {
    const f = callFields().find(f => f.id === node.dataset.interfaceControl);
    if (f) node.outerHTML = callControl(f, state.callDraft.values[f.id]);
  });
}
function callControl(f, value) {
  if (f.kind === 'interface') return `<div class="selection-control" data-interface-control="${esc(f.id)}"><div class="selection-content">${displaySelection(value, state.call?.selection_states?.[f.id]) || '尚未选择'}</div><div class="actions">${button('选择', 'picker-open', 'small soft', `data-id="${esc(f.id)}"`)}${value && (!Array.isArray(value) || value.length) ? `<button type="button" class="text-btn muted" data-action="selection-clear" data-id="${esc(f.id)}">清除</button>` : ''}</div></div>`;
  if (f.kind === 'textarea') return `<textarea rows="3" maxlength="2000" data-call-value="${esc(f.id)}" placeholder="请输入${esc(f.label)}">${esc(value ?? '')}</textarea>`;
  if (f.kind === 'multiselect' || f.kind === 'select' && f.selection_mode === 'multiple') return `<div class="check-group">${list(f.options).map(option => `<label class="check-label"><input type="checkbox" data-call-multi="${esc(f.id)}" value="${esc(option)}" ${Array.isArray(value) && value.includes(option) ? 'checked' : ''}>${esc(option)}</label>`).join('')}</div>`;
  if (f.kind === 'select') return `<select data-call-value="${esc(f.id)}"><option value="">请选择</option>${list(f.options).map(option => `<option value="${esc(option)}" ${value === option ? 'selected' : ''}>${esc(option)}</option>`).join('')}</select>`;
  if (f.kind === 'date') return `<input type="date" data-call-value="${esc(f.id)}" value="${esc(value ?? '')}">`;
  if (f.kind === 'datetime') return `<input type="datetime-local" step="1" data-call-value="${esc(f.id)}" value="${esc(String(value ?? '').replace(' ', 'T').slice(0,19))}">`;
  return `<input type="${f.kind === 'number' ? 'number' : 'text'}" ${f.kind === 'number' ? 'step="any"' : 'maxlength="200"'} data-call-value="${esc(f.id)}" value="${esc(value ?? '')}" placeholder="请输入${esc(f.label)}">`;
}
function renderCallDrawerPreservingFocus() {
  const active = document.activeElement;
  const key = active?.dataset?.callValue !== undefined ? 'callValue' : active?.dataset?.callMeta !== undefined ? 'callMeta' : active?.dataset?.callMulti !== undefined ? 'callMulti' : null;
  const value = key ? active.dataset[key] : null, start = active?.selectionStart, end = active?.selectionEnd;
  const scroll = $('#drawer-root .drawer-body')?.scrollTop || 0;
  renderCallDrawer();
  if (key) {
    const replacement = $$('[data-call-value], [data-call-meta], [data-call-multi]').find(node => node.dataset[key] === value && (key !== 'callMulti' || node.value === active.value));
    replacement?.focus({ preventScroll: true });
    if (replacement?.setSelectionRange && typeof start === 'number') { try { replacement.setSelectionRange(start, end); } catch { /* Number/select controls do not expose text selection. */ } }
  }
  const body = $('#drawer-root .drawer-body'); if (body) body.scrollTop = scroll;
}
function renderCallDrawer() {
  if (!state.call) return closeDrawer(true);
  const c = state.call, d = state.callDraft, tab = state.drawer.tab || 'fill', wrap = c.phase === 'wrapup';
  const customer = state.customers.find(x => x.id === c.customer_id) || state.allCustomers.find(x => x.id === c.customer_id);
  const imported = c.imported || c.snapshot?.imported || customer?.imported || {};
  const series = callFields().find(f => f.semantic === 'intention_series');
  const summary = `<div class="summary-card"><div class="summary-person"><span class="avatar">${esc(c.customer_name?.slice(0, 1))}</span><div><h3>${esc(c.customer_name)}</h3><p class="mono">${esc(c.phone)} · ${esc(c.category_name || c.snapshot?.category?.name || '')}</p></div></div><div class="call-state">${platform.callControls()}${chip((c.awaiting_accept && c.phase === 'dialing' ? '待接听来电' : phaseNames[c.phase]), c.phase === 'connected' ? 'green' : 'blue')}${c.phase === 'dialing' ? button(c.awaiting_accept && c.phase === 'dialing' ? '接听来电' : '模拟接通', 'call-connect', 'small primary') : ''}${!wrap ? button(c.awaiting_accept && c.phase === 'dialing' ? '拒接来电' : c.phase === 'dialing' ? '取消呼叫' : '结束通话', 'call-hangup', 'small') : ''}</div></div>`;
  const businessForm = tab === 'fill' ? `<div class="call-notice">本通按开始时的整版规则填写；新配置下一通生效。门店为独立普通文本字段。</div><div class="call-field-list">${callFields().map(f => field((f.required && !unanswered(c) ? '<b class="required">*</b>' : '') + esc(f.label), callControl(f, d.values[f.id]), f.kind === 'interface' ? '打开弹窗查询，明确确认才写入本通。' : f.kind === 'datetime' ? '按北京时间填写日期和时间；不与其他通次混用。' : '', 'full')).join('') || '<p class="hint">此业务分类未配置可见填写字段。</p>'}</div>` : `<div class="info-banner">以下为导入时的原始资料，只读保留，不会自动覆盖本次填写。</div>${importedDetail(imported)}${series && imported.series_code ? `<div style="margin-top:18px">${button('核对并选择导入车系', 'import-series', 'soft', `data-id="${esc(series.id)}"`)}<p class="hint" style="margin-top:9px">精确匹配官方编码后，仍需在弹窗明确确认；不会自动带入门店。</p></div>` : ''}`;
  const statusKey = d.agent_call_status ? JSON.stringify([d.agent_call_status.code, d.agent_call_status.description]) : '';
  const after = section('沟通记录与处理结果', `<div class="form-grid">${field('沟通备注 <span class="muted">（选填）</span>', `<textarea data-call-meta="note" maxlength="1000" rows="3" placeholder="记录客户诉求、沟通要点或下次联系约定">${esc(d.note)}</textarea>`, '最多 1000 字；保存失败时保留所有输入。', 'full')}${unanswered(c) ? field('<b class="required">*</b>通话状态 <span class="muted">（坐席记录）</span>', `<select data-call-meta="agent_call_status"><option value="">请选择本次通话状态</option>${numberStatuses.map(([code, description]) => { const key = JSON.stringify([code, description]); return `<option value="${esc(key)}" ${statusKey === key ? 'selected' : ''}>${esc(description)} · ${code}</option>`; }).join('')}</select>`, '该坐席记录与线路接通事实、处理结果彼此独立。', 'full') : ''}${field('<b class="required">*</b>处理结果', `<select data-call-meta="handling_result"><option value="continue" ${d.handling_result === 'continue' ? 'selected' : ''}>待继续跟进</option><option value="completed" ${d.handling_result === 'completed' ? 'selected' : ''}>已完成</option></select>`, '两项均可保存本通；仅「已完成」结束客户跟进并登记适用的 DCC 模拟完成事件。', 'full')}</div>`);
  $('#drawer-root').innerHTML = drawerFrame('客户与沟通记录', '电话为本地状态模拟；不会拨打真实客户号码。', `${summary}<div class="tabs compact" role="tablist"><button role="tab" class="tab ${tab === 'fill' ? 'active' : ''}" aria-selected="${tab === 'fill'}" data-action="call-tab" data-tab="fill">本次填写</button><button role="tab" class="tab ${tab === 'import' ? 'active' : ''}" aria-selected="${tab === 'import'}" data-action="call-tab" data-tab="import">导入信息</button></div><section class="form-section">${businessForm}</section>${after}<div id="call-error" class="inline-error" role="alert" tabindex="-1">${esc(state.drawerError)}</div>`, `<span class="draft-status" data-draft-status>${esc(state.draftStatus || '已恢复服务端草稿')}</span>${button('收起记录', 'drawer-close')}${wrap ? button('保存并完成本通', 'call-save', 'primary') : button('通话结束后保存', 'call-save', 'primary', 'disabled')}`);
  if (state.callSaving) freezeCallEditing(true);
}
function freezeCallEditing(frozen) {
  state.callSaving = frozen;
  $$('[data-call-value], [data-call-meta], [data-call-multi], [data-action="picker-open"], [data-action="selection-clear"], [data-action="call-save"]').forEach(node => { node.disabled = frozen; });
}
async function saveCall() {
  if (!state.call || state.call.phase !== 'wrapup' || state.callSaving) return;
  // Only the final irreversible submission freezes editing, never a telephone
  // transition or interface query. Failure unlocks and preserves every value.
  freezeCallEditing(true); clearTimeout(draftTimer);
  try {
    const result = await queueCallMutation(async callId => {
      await persistDraftOnce(callId);
      const response = await post(`/calls/${encodeURIComponent(callId)}/save`, { revision: state.call.revision, ...clone(state.callDraft) });
      if (state.call?.id !== callId) return;
      clearTimeout(draftTimer); state.call = null; state.callDraft = null; state.draftStatus = ''; state.drawer = null;
      return response;
    });
    if (!result) return;
    renderDrawer(); renderCallBar();
    await loadBootstrap(false); await loadPage(); toast(result.record?.handling_result === 'completed' ? '本通已保存，客户跟进已完成。DCC 仅登记模拟事件。' : '本通已保存，客户保留后续联系资格。');
  } catch (error) {
    state.drawerError = getError(error);
    if (state.call) { state.drawer = { type: 'call', tab: 'fill' }; renderCallDrawer(); }
    const el = $('#call-error'); el?.focus(); el?.scrollIntoView({ block: 'nearest' });
  } finally { freezeCallEditing(false); }
}

async function openPicker(fieldId, importedCode = '') {
  if (!state.call) return;
  await flushDraft();
  const f = callFields().find(f => f.id === fieldId); if (!f) return;
  const raw = state.callDraft.values[fieldId], values = Array.isArray(raw) ? raw : raw ? [raw] : [];
  state.picker = { field: f, callId: state.call.id, queryId: null, items: [], selected: new Map(values.map(v => [String(v.code), clone(v)])), name: '', code: importedCode, importedCode, scenario: 'success', loading: false, error: '', request: 0, queried: false };
  renderPicker(); await queryPicker();
}
function renderPicker() {
  const p = state.picker, root = $('#picker-root'); if (!p) { root.innerHTML = ''; return; }
  const multiple = p.field.selection_mode === 'multiple', noun = p.field.semantic === 'intention_series' ? '车系' : '选项';
  root.innerHTML = `<div class="modal-overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="picker-title"><header class="drawer-header"><div><h2 id="picker-title">选择${esc(p.field.label)}</h2><p>${multiple ? '可选择多项' : '请选择一项'} · 取消不改变本通已填写内容</p></div><button class="close" data-action="picker-close" aria-label="关闭选择弹窗">${icon('close')}</button></header><div class="drawer-body"><form class="filter-bar picker-filter" data-form="picker-query">${field(noun + '名称', input('name', p.name, '输入名称模糊搜索'))}${field(noun + '编码', input('code', p.code, '输入编码模糊搜索'))}<div class="filter-buttons">${button('重置', 'picker-reset')}<button type="submit" class="btn primary" ${p.loading ? 'disabled' : ''}>${icon('search')}查询</button></div></form>${p.importedCode ? `<div class="info-banner">正在核对导入编码 ${esc(p.importedCode)}；只允许精确匹配该编码的记录，确认后才带入。</div>` : ''}${p.error ? `<div class="error-banner" role="alert">${esc(p.error)}<br>原已选内容与输入均保留，不将异常当成空结果。</div>` : ''}<div class="picker-table">${p.loading ? '<div class="loading-row"><span class="spinner"></span>正在查询完整候选…</div>' : p.items.length ? `<div class="table-scroll"><table><thead><tr><th>序号</th><th>${noun}名称</th><th>${noun}编码</th><th>选择</th></tr></thead><tbody>${p.items.map((item, i) => `<tr class="${p.selected.has(String(item.code)) ? 'selected' : ''}"><td>${i + 1}</td><td><strong>${esc(item.name)}</strong></td><td class="mono">${esc(item.code)}</td><td><input type="${multiple ? 'checkbox' : 'radio'}" name="picker-choice" data-picker-code="${esc(item.code)}" aria-label="选择${esc(item.name)}" ${p.selected.has(String(item.code)) ? 'checked' : ''} ${!p.queryId || p.error || p.importedCode && String(item.code) !== p.importedCode ? 'disabled' : ''}></td></tr>`).join('')}</tbody></table></div>` : empty(p.queried && !p.error ? '查询成功，暂无可选项' : '尚未取得完整候选', '不支持自由创建候选项。')}</div><p class="selection-note">跨筛选保留暂选；来源或查询条件发生变化时，服务端会拒绝过期确认。</p><details class="hint"><summary>本地接口模拟场景</summary><div class="field" style="margin-top:10px"><select data-picker-scenario>${[['success', '正常返回'], ['empty', '成功空集'], ['error', '接口异常'], ['timeout', '接口超时'], ['conflict', '重复编码冲突']].map(([k, label]) => `<option value="${k}" ${p.scenario === k ? 'selected' : ''}>${label}</option>`).join('')}</select></div></details></div><footer class="drawer-footer"><span class="picker-selection">已暂选 <b>${p.selected.size}</b> 项</span>${button('取消', 'picker-close')}${button('确认选择', 'picker-confirm', 'primary', p.loading || !p.queryId || p.error || !p.selected.size ? 'disabled' : '')}</footer></section></div>`;
  if (p.confirming) $$('input, select, button', root).forEach(node => { node.disabled = true; });
}
async function queryPicker() {
  const p = state.picker; if (!p) return;
  const request = ++p.request, callId = state.call?.id;
  p.loading = true; p.error = ''; p.queryId = null; renderPicker();
  try {
    await flushDraft();
    if (state.picker !== p || state.call?.id !== callId) return;
    const queryDraftSeq = state.draftSeq;
    const response = await post(`/calls/${encodeURIComponent(callId)}/query`, { field_id: p.field.id, values: clone(state.callDraft.values), name: p.name, code: p.code, scenario: p.scenario });
    if (state.picker !== p || p.request !== request || state.call?.id !== callId) return;
    p.items = response.items; p.queryId = response.query_id; p.queried = true;
    const latest = await get(`/calls/${encodeURIComponent(callId)}`);
    if (state.picker !== p || p.request !== request || state.call?.id !== callId) return;
    if (state.draftSeq !== queryDraftSeq) { p.queryId = null; throw new Error('查询期间本通填写已变化，请按当前条件重新查询。'); }
    // This GET is read-only metadata. Never let an older query response replace
    // the call revision, phase, local draft, or a newer validity assessment.
    if (latest.revision === state.call.revision) { state.call.selection_states = latest.selection_states; updateInterfaceSummaries(); }
    if (p.importedCode) {
      const exact = p.items.find(item => String(item.code) === p.importedCode);
      p.selected = new Map(exact ? [[String(exact.code), exact]] : []);
      if (!exact) p.error = '导入车系编码未精确匹配当前完整候选，不能带入。';
    }
  } catch (error) { if (state.picker === p && p.request === request) { p.error = getError(error); p.items = []; } }
  finally { if (state.picker === p && p.request === request) { p.loading = false; renderPicker(); } }
}
async function confirmPicker() {
  const p = state.picker; if (!p || !p.queryId || p.loading || p.error || p.confirming) return;
  const selectedCodes = [...p.selected.keys()], queryId = p.queryId;
  p.confirming = true; renderPicker();
  try {
    const confirmed = await queueCallMutation(async callId => {
      if (state.picker !== p || callId !== p.callId) return false;
      await persistDraftOnce(callId);
      if (state.picker !== p || state.call?.id !== callId) return false;
      if (state.draftSeq !== state.persistedSeq) throw new Error('填写内容在暂存期间已变化，输入已保留，请再次确认。');
      const before = clone(state.callDraft);
      const call = await post(`/calls/${encodeURIComponent(callId)}/selection`, { revision: state.call.revision, field_id: p.field.id, query_id: queryId, codes: selectedCodes });
      mergeSelectionResponse(call, p.field.id, before);
      return true;
    });
    if (!confirmed) return;
    if (state.picker === p) { state.picker = null; renderPicker(); }
    if (state.drawer?.type === 'call') { state.drawer.tab = 'fill'; renderCallDrawerPreservingFocus(); }
    toast('已确认本次选择');
  } catch (error) { if (state.picker === p) { p.error = getError(error); renderPicker(); } }
  finally { p.confirming = false; if (state.picker === p) renderPicker(); }
}
async function clearSelection(fieldId) {
  await queueCallMutation(async callId => {
    // Clearing is explicit and must work even when another draft field is
    // invalid or a source was revoked. It owns only this selected field.
    const before = clone(state.callDraft);
    const call = await post(`/calls/${encodeURIComponent(callId)}/selection`, { revision: state.call.revision, field_id: fieldId, query_id: '', codes: [] });
    mergeSelectionResponse(call, fieldId, before);
    if (state.drawer?.type === 'call') renderCallDrawerPreservingFocus();
  });
}

async function customerDetail(id) {
  modalReturnFocus = document.activeElement; state.drawer = { type: 'loading' }; renderDrawer();
  try { const response = await get('/customers/' + encodeURIComponent(id)); state.drawer = { type: 'customer', ...response }; renderDrawer(); }
  catch (error) { closeDrawer(true); throw error; }
}
function renderCustomerDrawer() {
  const { customer: c, records = [] } = state.drawer;
  $('#drawer-root').innerHTML = drawerFrame('客户档案', '仅展示实际已保存信息，不调用接口刷新历史。', `<div class="summary-card"><div class="summary-person"><span class="avatar">${esc(c.name?.slice(0, 1))}</span><div><h3>${esc(c.name)}</h3><p class="mono">${esc(c.phone)}</p></div></div>${chip(c.status === 'completed' ? '已完成' : '待继续跟进', c.status === 'completed' ? 'green' : 'amber')}</div>${section('客户概况', readOnly([['业务分类', esc(c.category_name || categoryName(c.category_id))], ['跟进次数', esc(c.followup_count ?? records.length) + ' 次'], ['上次跟进时间', date(c.last_followup_at)], ['数据范围', esc(state.session.tenant.name)]]))}${section('导入原始资料', importedDetail(c.imported))}${section('业务信息与沟通历程', `<p class="hint" style="margin-bottom:14px">业务结果按具体通次完整保留，不将不同通次的车系和门店拼成一组意向。请选择通次追溯。</p>${recordsTable(records, true)}`)}`, button('关闭档案', 'drawer-close'), true);
}
function importedDetail(imported = {}) {
  return readOnly([['意向门店编码','store_code'],['意向门店名称','store_name'],['意向车系编码','series_code'],['意向车系','series_name'],['Smartcode','smart_code'],['留资时间','lead_created_at'],['原始计划到店门店（旧字段）','planned_store'],['导入联系备注','contact_note']].map(([label,key])=>[label,esc(imported[key]!==undefined&&imported[key]!==null&&imported[key]!==''?imported[key]:'未提供'),key==='contact_note']));
}
async function recordDetail(id) {
  const inCustomer = state.drawer?.type === 'customer' ? clone(state.drawer) : null;
  let row = state.records.find(r => recordId(r) === id) || inCustomer?.records?.find(r => recordId(r) === id);
  if (!row) row = list(await get('/records')).find(r => recordId(r) === id);
  if (!row) throw new Error('未找到当前权限下的通话记录。');
  state.drawer = { type: 'record', record: row, parent: inCustomer }; renderDrawer();
}
function renderRecordDrawer() {
  const r = state.drawer.record;
  const snapshot = r.snapshot || r.business_snapshot || r.call?.snapshot || {}, values = r.values || r.business_values || r.call?.values || {};
  const fields = list(snapshot.fields).filter(f => f.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  const rows = fields.map(f => [f.label, savedValue(values[f.id]), true]);
  const body = `<div class="summary-card"><div class="summary-person"><span class="avatar">${esc((r.customer_name || r.call?.customer_name || '客').slice(0, 1))}</span><div><h3>${esc(r.customer_name || r.call?.customer_name || '客户')}</h3><p class="mono">${esc(r.phone || r.call?.phone || '—')}</p></div></div>${chip(resultText(r.handling_result), r.handling_result === 'completed' ? 'green' : 'amber')}</div>${section('通话与处理记录', readOnly([['本通编号', esc(recordId(r))], ['保存时间', date(recordTime(r))], ['业务分类', esc(r.category_name || snapshot.category?.name || '—')], ['通话结果', r.connected || r.answered === true ? '已接通' : '未接通'], ...(r.agent_call_status ? [['坐席记录的通话状态', esc(r.agent_call_status.description)]] : []), ['沟通备注', esc(r.note || '未提供'), true]]))}${section('本次客户业务信息', rows.length ? readOnly(rows) : empty('暂无本次业务信息', '不从其他通次或最新配置补值。'))}${section('导入原始资料', importedDetail(r.imported || snapshot.imported || r.call?.imported))}<div class="info-banner">此页只读展示当时保存的字段名称、模式与全部已选项。配置改名、停用或归档不会改写历史。</div>${r.handling_result === 'completed' ? '<p class="hint">适用的 DCC 完成事件仅在本地登记，不代表真实业务回传成功。</p>' : ''}`;
  $('#drawer-root').innerHTML = drawerFrame('通话详情', '固定通次快照 · 只读信息', body, `${state.drawer.parent ? button('返回客户档案', 'record-back') : ''}${button('关闭详情', 'drawer-close')}`, true);
}
function savedValue(value) {
  if (value === null || value === undefined || value === '' || Array.isArray(value) && !value.length) return '<span class="muted">未提供</span>';
  if (Array.isArray(value)) return value.map(v => typeof v === 'object' ? `<span class="selected-value">${esc(v.name || v.code)}${v.code ? ` · ${esc(v.code)}` : ''}</span>` : `<span class="tag">${esc(v)}</span>`).join('');
  if (typeof value === 'object') return `<span class="selected-value">${esc(value.name || value.code || '已保存选项')}${value.code ? ' · ' + esc(value.code) : ''}</span>`;
  return esc(value);
}

async function handleAction(buttonNode) {
  const action = buttonNode.dataset.action, id = buttonNode.dataset.id, kind = buttonNode.dataset.kind;
  if (action.startsWith('p-')) return platform.action(buttonNode);
  if (action === 'retry-connect') { window.location.reload(); return; }
  if (action === 'route') return navigate(buttonNode.dataset.route);
  if (action === 'platform') { state.session = await post('/context', { platform: buttonNode.dataset.platform }); renderAuth(); return; }
  if (action === 'tenant') {
    state.session = await post('/context', { platform: state.session.platform, tenant_id: id });
    if (state.session.platform === 'ai') { if (!state.session.ai_url) { renderAuth('AI 平台地址尚未配置，请重新选择统一外呼平台。'); return; } if (!safeAiUrl(state.session.ai_url)) throw new Error('AI 平台地址格式无效，未执行跳转。'); window.location.assign(state.session.ai_url); return; }
    await enterWorkspace(); return;
  }
  if (action === 'back-platform') { state.session = await post('/context', { platform: null }); renderAuth(); return; }
  if (action === 'logout') {
    if (!canLeaveContext()) return;
    await post('/logout'); state.session = { authenticated: false }; state.boot = {}; platform.reset(); closeDrawer(true); renderAuth(); return;
  }
  if (action === 'switch-ai') {
    if (!canLeaveContext()) return;
    if (!state.session.ai_url) { toast('AI 平台地址尚未配置，当前工作空间保持不变。', 'error'); return; }
    if (!safeAiUrl(state.session.ai_url)) throw new Error('AI 平台地址格式无效，未执行跳转。');
    if (await confirmDialog('切换 AI 外呼平台？', '这是独立平台导航，不会附带账号、租户、凭据或业务数据。', '切换平台')) window.location.assign(state.session.ai_url);
    return;
  }
  if (action === 'refresh') { await loadBootstrap(false); await loadPage(); return; }
  if (action === 'pending-page') { state.page = Number(buttonNode.dataset.page); return loadPage(); }
  if (action === 'reset-pending') { state.filters = {}; state.filterDraft = {}; state.page = 1; return loadPage(); }
  if (action === 'config-tab') { state.kind = kind; state.configKeyword = ''; state.configStatus = ''; renderPage(); return; }
  if (action === 'draft-restore') { restoreConfigDraft(); return; }
  if (action === 'draft-discard') { if (await confirmDialog('放弃未提交草稿？', '只清除本窗口的临时编辑内容，不修改已保存配置。', '放弃草稿', true)) { clearConfigDraft(); renderPage(); } return; }
  if (action === 'config-new') { if (hasConfigDraft()) { restoreConfigDraft(); toast('请先处理已存在的未提交草稿。', 'error'); return; } return openConfig(state.kind); }
  if (action === 'config-edit') { if (hasConfigDraft()) { restoreConfigDraft(); toast('请先处理已存在的未提交草稿。', 'error'); return; } return openConfig(kind, id); }
  if (action === 'reference-edit') { state.kind = kind; renderPage(); return openConfig(kind, id); }
  if (action === 'config-toggle') return configToggle(kind, id);
  if (action === 'config-delete') return configDelete(kind, id);
  if (action === 'config-reset') { state.configKeyword = ''; state.configStatus = ''; renderPage(); return; }
  if (action === 'drawer-close') return closeDrawer();
  if (action === 'ref-add') { const value = $('#add-field').value; if (!value) return; state.drawer.values.refs.push({ field_id: value, visible: true, required: false, order: state.drawer.values.refs.length + 1 }); cacheConfigDraft(); renderConfigDrawer(); return; }
  if (action === 'ref-remove') { state.drawer.values.refs.splice(Number(buttonNode.dataset.index), 1); cacheConfigDraft(); renderConfigDrawer(); return; }
  if (action === 'ref-move') { const refs = state.drawer.values.refs, index = Number(buttonNode.dataset.index), dest = index + Number(buttonNode.dataset.delta); if (dest < 0 || dest >= refs.length) return; [refs[index], refs[dest]] = [refs[dest], refs[index]]; refs.forEach((ref, i) => { ref.order = i + 1; }); cacheConfigDraft(); renderConfigDrawer(); return; }
  if (action === 'binding-add') { const rows = state.drawer.values.bindings; rows.push({ source_field_id: rows[0]?.source_field_id || '', source_property: rows[0]?.source_property === 'value' ? 'value' : '', target_param: '', required: false }); cacheConfigDraft(); renderConfigDrawer(); return; }
  if (action === 'binding-remove') { state.drawer.values.bindings.splice(Number(buttonNode.dataset.index), 1); cacheConfigDraft(); renderConfigDrawer(); return; }
  if (action === 'call-start') return startCall(id);
  if (action === 'call-open') { state.drawer = { type: 'call', tab: 'fill' }; state.drawerError = ''; renderDrawer(); return; }
  if (action === 'call-connect') return transitionCall('connect');
  if (action === 'call-hangup') return transitionCall('hangup');
  if (action === 'call-tab') { state.drawer.tab = buttonNode.dataset.tab; renderCallDrawer(); return; }
  if (action === 'call-save') return saveCall();
  if (action === 'picker-open') return openPicker(id);
  if (action === 'import-series') {
    const customer = state.customers.find(x => x.id === state.call.customer_id), imported = state.call.imported || state.call.snapshot?.imported || customer?.imported || {};
    return openPicker(id, String(imported.series_code || ''));
  }
  if (action === 'picker-close') { state.picker = null; renderPicker(); return; }
  if (action === 'picker-reset') { state.picker.name = ''; state.picker.code = state.picker.importedCode || ''; return queryPicker(); }
  if (action === 'picker-confirm') return confirmPicker();
  if (action === 'selection-clear') return clearSelection(id);
  if (action === 'customer-detail') return customerDetail(id);
  if (action === 'record-detail') return recordDetail(id);
  if (action === 'record-back') { state.drawer = state.drawer.parent; renderDrawer(); }
}

document.addEventListener('click', async event => {
  const target = event.target.closest('[data-action]'); if (!target || target.disabled) return;
  event.preventDefault();
  // A narrow per-control guard prevents duplicate commands, without disabling telephone controls during unrelated queries.
  if (target.dataset.busy) return;
  target.dataset.busy = 'true'; target.setAttribute('aria-busy', 'true');
  try { await handleAction(target); }
  catch (error) { toast(getError(error), 'error'); }
  finally { delete target.dataset.busy; target.removeAttribute('aria-busy'); }
});
document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-form]'); if (!form) return; event.preventDefault();
  if (form.dataset.busy) return; form.dataset.busy = 'true';
  const submit = $('button[type="submit"]', form); if (submit) submit.disabled = true;
  try {
    const values = Object.fromEntries(new FormData(form));
    if (form.dataset.form.startsWith('p-')) { await platform.submit(form, values, event.submitter); return; }
    if (form.dataset.form === 'login') {
      try { state.session = await post('/login', { ...values, username: values.username.trim() }); renderAuth(); }
      catch (error) { const node = $('.inline-error', form); node.textContent = getError(error); }
    } else if (form.dataset.form === 'pending') {
      state.filterDraft = values;
      const error = validatePending(values);
      if (error) { state.error = error.message; renderPage(); $(`[name="${error.field}"]`, $('#page'))?.focus(); return; }
      state.filters = { ...values, name: values.name.trim() }; state.page = 1; await loadPage();
    } else if (form.dataset.form === 'config-filter') { state.configKeyword = values.keyword.trim(); state.configStatus = values.status || ''; renderPage(); }
    else if (form.dataset.form === 'config-save') await saveConfig();
    else if (form.dataset.form === 'customer-search') { state.customerKeyword = values.name.trim(); await loadPage(); }
    else if (form.dataset.form === 'picker-query') { state.picker.name = values.name; state.picker.code = values.code; await queryPicker(); }
  } catch (error) { toast(getError(error), 'error'); }
  finally { if (submit?.isConnected) submit.disabled = false; delete form.dataset.busy; }
});
function validatePending(f) {
  for (const key of ['from', 'to']) if (f[key] && !Number.isFinite(new Date(f[key]).getTime())) return { field: key, message: '请输入有效的上次跟进时间。原查询结果已保留。' };
  if (f.from && f.to && new Date(f.from) > new Date(f.to)) return { field: 'to', message: '结束时间不能早于开始时间。原查询结果已保留。' };
  for (const key of ['min_count', 'max_count']) if (f[key] !== '' && (!/^\d+$/.test(f[key]) || !Number.isSafeInteger(Number(f[key])))) return { field: key, message: '跟进次数须为非负整数。原查询结果已保留。' };
  if (f.min_count !== '' && f.max_count !== '' && Number(f.min_count) > Number(f.max_count)) return { field: 'max_count', message: '最大跟进次数不能小于最小跟进次数。原查询结果已保留。' };
  return null;
}
function handleValueChange(event) {
  const t = event.target;
  platform.change(t);
  if (t.closest('form[data-form="pending"]') && ['name','from','to','min_count','max_count'].includes(t.name)) {
    // Presence refreshes may redraw the workbench before this filter is submitted.
    // Keep input drafts separate from the last successfully applied query.
    state.filterDraft[t.name] = t.value;
    return;
  }
  if (state.callSaving && t.matches('[data-call-value], [data-call-meta], [data-call-multi]')) return;
  if (t.matches('[data-config]')) { mutateConfig(t.dataset.config, t.value, t); return; }
  if (t.matches('[data-binding]') && state.drawer?.type === 'config') { state.drawer.values.bindings[Number(t.dataset.index)][t.dataset.binding] = t.dataset.binding === 'required' ? t.value === 'true' : t.value; cacheConfigDraft(); return; }
  if (t.matches('[data-grant]') && state.drawer?.type === 'config') { const set = new Set(state.drawer.values.tenant_ids); if (t.checked) set.add(t.dataset.grant); else set.delete(t.dataset.grant); state.drawer.values.tenant_ids = [...set]; cacheConfigDraft(); return; }
  if (t.matches('[data-ref]') && state.drawer?.type === 'config') { state.drawer.values.refs[Number(t.dataset.index)][t.dataset.ref] = t.checked; cacheConfigDraft(); return; }
  if (t.matches('[data-call-value]') && state.callDraft) {
    state.callDraft.values[t.dataset.callValue] = t.type === 'number' && t.value !== '' ? Number(t.value) : t.value;
    callDraftChanged(); return;
  }
  if (t.matches('[data-call-multi]') && state.callDraft) {
    const values = new Set(state.callDraft.values[t.dataset.callMulti] || []); if (t.checked) values.add(t.value); else values.delete(t.value);
    state.callDraft.values[t.dataset.callMulti] = [...values]; callDraftChanged(); return;
  }
  if (t.matches('[data-call-meta]') && state.callDraft) {
    const key = t.dataset.callMeta;
    if (key === 'agent_call_status') { const pair = t.value ? JSON.parse(t.value) : null; state.callDraft.agent_call_status = pair ? { code: pair[0], description: pair[1] } : null; }
    else state.callDraft[key] = t.value;
    callDraftChanged(); return;
  }
  if (t.matches('[data-picker-code]') && state.picker) {
    const p = state.picker, item = p.items.find(i => String(i.code) === t.dataset.pickerCode); if (!item || !p.queryId) return;
    if (p.field.selection_mode !== 'multiple') p.selected.clear();
    if (t.checked) p.selected.set(String(item.code), item); else p.selected.delete(String(item.code)); renderPicker(); return;
  }
  if (t.matches('[data-picker-scenario]') && state.picker) { state.picker.scenario = t.value; return; }
}
document.addEventListener('input', event => { if (event.target.tagName !== 'SELECT' && !['checkbox', 'radio'].includes(event.target.type)) handleValueChange(event); });
document.addEventListener('change', async event => {
  if (event.target.matches('[data-context-tenant]')) {
    const id = event.target.value;
    if (!canLeaveContext()) { event.target.value = state.session.tenant.id; return; }
    try { state.session = await post('/context', { platform: 'cloud', tenant_id: id }); state.page = 1; state.filters = {}; state.filterDraft = {}; await enterWorkspace(); }
    catch (error) { toast(getError(error), 'error'); event.target.value = state.session.tenant.id; }
    return;
  }
  if (event.target.tagName === 'SELECT' || ['checkbox', 'radio', 'file'].includes(event.target.type)) handleValueChange(event);
});
document.addEventListener('keydown', event => {
  const root = $('#confirm-root').firstElementChild || $('#picker-root').firstElementChild || $('#dcc-root').firstElementChild || $('#platform-root').firstElementChild || $('#drawer-root').firstElementChild;
  if (!root) return;
  if (event.key === 'Escape' && !$('#confirm-root').firstElementChild) { event.preventDefault(); if (state.picker?.confirming) return; if (state.picker) { state.picker = null; renderPicker(); } else if (platform.modalOpen()) platform.close(); else closeDrawer(); return; }
  if (event.key === 'Tab') {
    const focusable = $$('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]', root).filter(node => node.getClientRects().length);
    if (!focusable.length) return; const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  }
});
window.addEventListener('beforeunload', event => {
  cacheConfigDraft();
  if (state.call || dirtyConfig() || platform.dirty()) { event.preventDefault(); event.returnValue = ''; }
});
window.addEventListener('hashchange', () => {
  const route = location.hash.slice(1);
  if (route !== state.route && state.session?.tenant) navigate(route);
});

(async function init() {
  try {
    state.session = await get('/session');
    if (state.session.authenticated && state.session.platform === 'cloud' && state.session.tenant) await enterWorkspace();
    else renderAuth();
  } catch (error) {
    $('#app').innerHTML = `<div class="initial-loading"><div style="text-align:center"><h2>暂时无法连接本地服务</h2><p style="margin:10px 0 20px">${esc(getError(error))}</p><button class="btn primary" data-action="retry-connect">重新连接</button></div></div>`;
  }
})();
