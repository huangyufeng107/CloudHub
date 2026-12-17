import { get, post, put, remove, queryString } from './api.js';
import { createDcc } from './dcc.js';
import { createNurture } from './nurture.js';

/* Platform pages consume server facts, schema and navigation only. No fixture database. */
export function createPlatform(ctx) {
  const { $, $$, esc, icon, button, chip, date, field, input, section, readOnly, empty, titleRow, footer, toast, confirmDialog, state } = ctx;
  const routeKinds = { accounts:'accounts', tenants:'tenants', 'agent-maintenance':'agents', 'skill-mappings':'skills', 'outbound-group-management':'outbound-groups', 'queue-management':'queues', numbers:'numbers', 'number-pools':'number-pools', extensions:'extensions', 'time-conditions':'time-conditions', 'alicti-accounts':'alicti-accounts', 'application-access':'applications' };
  const reportViews = { 'cloud-overview-report':'overview', 'cloud-lead-report':'leads', 'cloud-customer-report':'customers', 'cloud-outbound-report':'outbound', 'cloud-agent-report':'agents', 'cloud-inbound-report':'inbound', 'cloud-skill-report':'skills' };
  const labels = { home:'运营工作台', 'seat-workbench':'坐席工作台', 'customer-directory':'客户档案', 'customer-tasks':'导入与分配', 'business-categories':'业务分类', 'predictive-tasks':'预外呼', 'ivr-tasks':'自动外呼', 'inbound-service':'呼入服务', 'cloud-call-records':'通话记录', 'sync-records':'配置记录', 'event-callbacks':'通话数据异常', audit:'操作审计' };
  const text = { draft:'草稿', ready:'待启动', running:'执行中', paused:'已暂停', completed:'已完成', terminated:'已终止', error:'异常', pending:'待确认', success:'成功', resolved:'已核对', failed:'失败', connected:'已接通', unanswered:'未接通', inbound:'呼入', import:'批量导入', manual:'人工外呼', predictive:'预外呼', ivr:'自动外呼', offline:'离线', online:'在线', busy:'忙碌', idle:'空闲', ringing:'待接听', wrapup:'话后处理', available:'可用', not_recorded:'未录音', unassigned:'待分配', assigned:'已分配', partial:'部分分配', unrouted:'未匹配路由', no_agent:'无可用坐席', outbound:'呼出', synthetic:'合成样例', unavailable:'未取得', missing:'未取得', timeout:'超时', abandoned:'放弃', continue:'继续跟进' };
  const human = value => text[value] || String(value ?? '—');
  const arr = value => Array.isArray(value) ? value : value?.items || [];
  const clone = value => structuredClone(value);
  const P = '/platform';
  const cache = new Map();
  let activeRoute = '', sequence = 0, modal = null, seats = [], opened = new Set(['cloud', 'customers']);
  let taskOptions = [], batchOptions = [];
  const dcc=createDcc({...ctx,parentOpen:()=>!!modal,afterWrite:async id=>{await load(state.route);if(modal?.type==='task'&&modal.data.task.id===id){modal.data=await get(P+'/tasks/'+encodeURIComponent(id));renderModal();}}});
  const nurture=createNurture(ctx);
  const page = route => { if (!cache.has(route)) cache.set(route,{ filters:{},draft:{},page:1,page_size:10,data:null,loading:false,error:'' }); return cache.get(route); };
  const navNodes = () => arr(state.platform?.navigation);
  function flatten(nodes = navNodes(), parents = []) { return nodes.flatMap(n => [{...n,parents}, ...flatten(arr(n.children), [...parents,n.label])]); }
  const routeNode = route => flatten().find(n => n.key === route);
  const allowed = route => !!routeNode(route) && !arr(routeNode(route)?.children).length;
  const title = route => routeNode(route)?.label || labels[route] || route;
  const lookups = kind => arr(state.platform?.lookups?.[kind]);
  const schema = kind => state.platform?.forms?.[kind];
  const hasMembershipForm = () => (schema('accounts')?.fields||[]).some(f=>f.key==='memberships');
  const admin = () => ['SUPER','ADMIN'].includes(state.session?.effective_role || state.session?.user?.effective_role || state.session?.user?.role);
  const operator = () => ['SUPER','ADMIN','OPERATOR'].includes(state.session?.effective_role || state.session?.user?.effective_role || state.session?.user?.role);
  const isSuper = () => (state.session?.effective_role || state.session?.user?.effective_role || state.session?.user?.role) === 'SUPER';
  const permitted = (kind, operation) => schema(kind)?.[`can_${operation}`] === true;
  const lookupName = (kind,id) => lookups(kind).find(x => x.id === id)?.name || id || '—';
  const status = value => chip(human(value), ['connected','completed','success','resolved','ready','idle','online'].includes(value) ? 'green' : ['error','failed','terminated'].includes(value) ? 'red' : 'amber');
  const loading = () => '<div class="loading-row" role="status"><span class="spinner"></span>正在读取服务端数据…</div>';
  const localMediaUrl = value => { if(typeof value!=='string'||!value.trim())return '';try { const base=globalThis.location?.origin||'http://localhost',url=new URL(value,base);return ['http:','https:'].includes(url.protocol)&&url.origin===base?url.pathname+url.search:''; } catch { return ''; } };
  const json = value => `<pre class="json-view">${esc(JSON.stringify(value ?? {},null,2))}</pre>`;
  function navigation() {
    return navNodes().map(group => {
      const children = arr(group.children), selected = children.some(x => x.key === state.route), open = selected || opened.has(group.key);
      if (!children.length) return `<button data-action="route" data-route="${esc(group.key)}" class="${state.route === group.key ? 'active' : ''}"${state.route === group.key ? ' aria-current="page"' : ''}>${icon(group.key === 'home' ? 'grid' : 'phone')}<span class="nav-label">${esc(group.label)}</span></button>`;
      return `<div class="nav-group ${open ? 'open' : ''}"><button data-action="p-group" data-id="${esc(group.key)}" class="nav-group-title ${selected?'selected':''}" aria-expanded="${open}">${icon(({customers:'users',cloud:'cloud',records:'records',reports:'chart','account-tenant':'building',agents:'users',system:'layers'})[group.key] || 'grid')}<span class="nav-label">${esc(group.label)}</span><span class="nav-chevron">${open?'⌃':'⌄'}</span></button><div class="nav-children" ${open?'':'hidden'}>${children.map(n => `<button data-action="route" data-route="${esc(n.key)}" class="${state.route === n.key ? 'active' : ''}"${state.route===n.key?' aria-current="page"':''}><span class="nav-label">${esc(n.label)}</span></button>`).join('')}</div></div>`;
    }).join('');
  }
  function breadcrumb() { const n = routeNode(state.route); return [...(n?.parents || []),title(state.route)].map(esc).join('<span>/</span>'); }
  function filters(fields = '') {
    const p = page(activeRoute);
    return `<form class="filter-bar" data-form="p-filter">${field('关键词',input('q',p.draft.q,'名称 / 号码 / 编号'))}${fields}<div class="filter-buttons">${button('重置','p-reset')}<button type="submit" class="btn primary">${icon('search')}查询</button></div></form>`;
  }
  function select(name,value,options,placeholder='全部') { const known=options.some(o=>String(o.value??o.id??o)===String(value));return `<select name="${esc(name)}"><option value="">${esc(placeholder)}</option>${value&&!known?`<option value="${esc(value)}" selected>原筛选：${esc(value)}（保留）</option>`:''}${options.map(o => { const v = o.value ?? o.id ?? o; return `<option value="${esc(v)}" ${String(value ?? '') === String(v)?'selected':''}>${esc(o.label ?? o.name ?? human(v))}</option>`; }).join('')}</select>`; }
  function lookupField(name,label,kind,value) { return field(label,select(name,value,lookups(kind))); }
  function pagination(data = page(activeRoute).data) {
    const p = page(activeRoute), total = Number(data?.total || 0), current = Number(data?.page || p.page), size = Number(data?.page_size || p.page_size), pages = Math.max(1,Math.ceil(total/size));
    return `<div class="pagination"><span>共 ${total} 条 · 每页 ${size} 条</span><div class="pagination-controls"><button data-action="p-page" data-page="${current-1}" ${current<=1?'disabled':''} aria-label="上一页">‹</button><span>${current} / ${pages}</span><button data-action="p-page" data-page="${current+1}" ${current>=pages?'disabled':''} aria-label="下一页">›</button></div></div>`;
  }
  function table(columns,items,none='暂无符合条件的数据') {
    if (!arr(items).length) return empty(none,'可调整筛选或使用页面操作创建业务数据。');
    return `<div class="table-scroll"><table><thead><tr>${columns.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${arr(items).map((r,i)=>`<tr>${columns.map(c=>`<td>${c.render?c.render(r,i):esc(r[c.key] ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const link = (label,action,id,extra='') => `<button class="text-btn" data-action="${action}" data-id="${esc(id)}" ${extra}>${esc(label)}</button>`;
  function panel(label,body,actions='') { return `<section class="panel"><header class="panel-header"><h2>${esc(label)}</h2><div class="actions">${actions}</div></header>${body}</section>`; }
  const exportButton = dataset => button(icon('records')+'导出CSV','p-export','',`data-dataset="${esc(dataset)}"`);
  function errorBanner(p) { return p.error ? `<div class="error-banner" role="alert">${esc(p.error)}${button('重新读取','p-refresh','small')}</div>` : ''; }
  function has(route) { return route !== 'seat-workbench' && route !== 'business-categories'; }
  async function load(route) {
    activeRoute = route; const p = page(route), stamp = ++sequence; p.loading = true; p.error = ''; renderInto();
    const draftAtRequest={...p.draft};
    const f = {...p.filters,page:p.page,page_size:p.page_size};
    let endpoint;
    if (routeKinds[route]) endpoint = '/resources/'+routeKinds[route];
    else if (reportViews[route]) endpoint = '/reports/'+reportViews[route];
    else endpoint = ({home:'/overview','customer-directory':'/customers','customer-tasks':'/batches','predictive-tasks':'/tasks','ivr-tasks':'/tasks','inbound-service':'/resources/inbound-rules','cloud-call-records':'/call-records','sync-records':'/config-records','event-callbacks':'/issues',audit:'/audit'})[route];
    if (route === 'predictive-tasks') f.type = 'predictive';
    if (route === 'ivr-tasks') f.type = 'ivr';
    if (!endpoint) { p.error = '服务端导航返回了当前版本尚未注册的路由，请核对契约。'; p.loading=false; renderInto(); return; }
    try {
      const data = await get(P+endpoint+'?'+queryString(f));
      if (stamp !== sequence || activeRoute!==route) return;
      p.data=data;
      if (reportViews[route] && data.filters) {
        p.filters={...p.filters,...data.filters};
        for(const [key,value] of Object.entries(data.filters)) if(p.draft[key]===draftAtRequest[key]) p.draft[key]=value;
      }
      if (route==='home') { await loadSeats(false); }
      if (reportViews[route] || route==='customer-tasks') await loadBusinessLookups();
    } catch(e) { if(stamp===sequence) p.error=e.message; }
    finally { if(stamp===sequence) {p.loading=false;renderInto();} }
  }
  async function allPages(endpoint) {
    let current=1,result=[],total=Infinity;
    while(result.length<total){const data=await get(P+endpoint+'?'+queryString({page:current,page_size:200}));const rows=arr(data);result.push(...rows);total=Number(data.total??result.length);if(!rows.length)break;current++;}
    return result;
  }
  async function loadBusinessLookups() {
    const result = await Promise.allSettled([allPages('/tasks'),allPages('/batches')]);
    if (result[0].status==='fulfilled') taskOptions=result[0].value;
    if (result[1].status==='fulfilled') batchOptions=result[1].value;
  }
  function renderInto() { if ($('#page') && has(state.route) && activeRoute===state.route) $('#page').innerHTML=render(); }
  function render() {
    activeRoute=state.route; const p=page(activeRoute); let body;
    if(routeKinds[activeRoute]) body=resourcePage(routeKinds[activeRoute]);
    else if(reportViews[activeRoute]) body=reportPage(reportViews[activeRoute]);
    else if(activeRoute==='home') body=overviewPage();
    else if(activeRoute==='customer-tasks') body=batchPage();
    else if(activeRoute==='customer-directory') body=customerPage();
    else if(['predictive-tasks','ivr-tasks'].includes(activeRoute)) body=taskPage();
    else if(activeRoute==='inbound-service') body=inboundPage();
    else if(activeRoute==='cloud-call-records') body=recordsPage();
    else body=ledgerPage();
    return `${errorBanner(p)}${p.loading?'<div class="page-progress" role="status"><span class="spinner"></span>正在读取…</div>':''}${body}${footer()}`;
  }
  function resourceColumns(kind,actions=true) {
    const fields=(schema(kind)?.fields || []).filter(f=>!['password','memberships','tenant_ids'].includes(f.key)).slice(0,4);
    return [{label:'名称 / 标识',render:r=>`${link(r.name||r.username||r.id,'p-resource-detail',r.id,`data-kind="${kind}"`)}<small class="subtext mono">${esc(r.id)}</small>`},...fields.filter(f=>f.key!=='name').slice(0,3).map(f=>({label:esc(f.label),render:r=>resourceValue(f,r[f.key])})),{label:'状态',render:r=>chip(r.enabled===false?'已停用':'已启用',r.enabled===false?'':'green')},{label:'更新时间',render:r=>date(r.updated_at)},...(actions?[{label:'操作',render:r=>`<div class="table-actions">${link('详情','p-resource-detail',r.id,`data-kind="${kind}"`)}${permitted(kind,'edit')?link('编辑','p-resource-edit',r.id,`data-kind="${kind}"`)+link(r.enabled===false?'启用':'停用','p-resource-toggle',r.id,`data-kind="${kind}"`):''}${permitted(kind,'delete')?link('删除','p-resource-delete',r.id,`data-kind="${kind}" class="danger-text"`):''}</div>`}]:[])];
  }
  function resourceValue(f,value) {
    if(value===undefined||value===null||value==='') return '<span class="muted">未配置</span>';
    if(f.type==='password') return '<span class="muted">不返回凭据</span>';
    if(f.type==='checkbox') return value?'是':'否';
    if(f.resource) return esc((Array.isArray(value)?value:[value]).map(id=>lookupName(f.resource,id)).join('、'));
    if(f.options) return esc((Array.isArray(value)?value:[value]).map(v=>f.options.find(o=>String(o.value)===String(v))?.label||v).join('、'));
    if(typeof value==='object') return esc(JSON.stringify(value));
    return esc(value);
  }
  function resourcePage(kind) {
    const s=schema(kind),p=page(activeRoute),f=p.draft;
    if(!s) return empty('资源表单注册表不可用','请刷新平台引导信息；不自行构造业务字段。');
    return `${titleRow(title(activeRoute),s.description||'本地模拟资源配置 · 由服务端校验引用与权限。',`${permitted(kind,'create')?button(icon('plus')+'新增'+s.label,'p-resource-new','primary',`data-kind="${kind}"`):''}${exportButton(kind)}`)}${panel(s.label,filters(field('启用状态',select('enabled',f.enabled,[{value:'true',label:'已启用'},{value:'false',label:'已停用'}])))+(p.loading&&!p.data?loading():table(resourceColumns(kind),p.data?.items))+pagination())}`;
  }
  function overviewPage() {
    const data=page(activeRoute).data || {},summary=data.summary || {};
    const summaryLabels={customers:'客户档案',customer_count:'客户档案',pending_customers:'待联系客户',batches:'导入批次',active_tasks:'活动任务',calls:'通次总量',call_count:'通次总量',connected_calls:'已接通',saved_records:'已保存跟进',online_agents:'在线坐席',today_calls:'今日通次',unconfirmed_calls:'今日结果待确认',issues:'待核对异常'};
    const metrics=Object.entries(summary).filter(([,v])=>['number','string'].includes(typeof v));
    return `${titleRow(title(activeRoute),'运营数据来自客户名单、任务、通次与坐席同源事实。',button(icon('refresh')+'刷新运营数据','p-refresh'))}<div class="info-banner">本地验证环境：电话、Mapping、DCC、配置同步均仅模拟。不会自动执行任务；所有执行需明确操作。</div><div class="stats platform-stats">${metrics.map(([k,v])=>`<article class="stat-card"><div class="stat-icon">${icon('chart')}</div><div><label>${esc(summaryLabels[k]||k)}</label><strong>${esc(v)}</strong><small>当前租户 · 实际持久化事实</small></div></article>`).join('')||empty('暂无运营指标')}</div>${nurture.workspacePanel()}${panel('活动任务',table([{label:'任务名称',render:r=>link(r.name,'p-task-detail',r.id)},{key:'type',label:'类型',render:r=>human(r.type)},{label:'状态',render:r=>status(r.status)},{label:'名单数',render:r=>esc(r.total??r.customer_count??0)}],data.active_tasks))}${panel('班长监控 / 坐席状态',seatTable())}${panel('近期通次',callTable(data.recent_calls))}${panel('待核对异常',table([{key:'id',label:'异常编号'},{label:'异常',render:r=>link(r.message||r.reason||r.name||r.id,'p-ledger-detail',r.id,'data-ledger="issues"')},{label:'状态',render:r=>status(r.status)}],data.issues))}`;
  }
  async function loadSeats(render=true) {
    const response=await get(P+'/seats'); seats=arr(response);
    if(render) { if(state.route==='seat-workbench') ctx.renderPage();else renderInto(); }
    return response;
  }
  function seatTable() {
    return table([{label:'坐席',render:r=>`<strong>${esc(r.name||lookupName('agents',r.agent_id||r.id))}</strong><small class="subtext">${esc(lookupName('extensions',r.extension_id))}</small>`},{label:'状态',render:r=>`${status(r.status||r.presence||'offline')}${r.muted?chip('已静音','amber'):''}`},{label:'当前通话',render:r=>(r.active_call_id||r.call_id)?link(r.active_call_id||r.call_id,'p-call-detail',r.active_call_id||r.call_id):esc(r.phase||'空闲')},{label:'操作',render:r=>`<div class="table-actions">${['online','offline','ready','busy','mute','unmute'].map(action=>link(({online:'上线',offline:'下线',ready:'就绪',busy:'忙碌',mute:'静音',unmute:'取消静音'})[action],'p-presence',r.agent_id||r.id,`data-seat-action="${action}"`)).join('')}</div>`}],seats,'当前范围没有可查看的坐席');
  }
  function callControls() { const seat=seats.find(r=>r.user_id===state.session?.user?.id);return seat&&state.call?.phase==='connected'?button(seat.muted?'取消静音':'模拟静音','p-presence','small',`data-id="${esc(seat.agent_id||seat.id)}" data-seat-action="${seat.muted?'unmute':'mute'}"`):''; }
  function seatPanel() { return panel('坐席状态与班长监控',`<div class="info-banner">上下线、就绪、忙碌及静音由服务端检查身份和在途通话。预外呼 / 呼入已分配电话请点击「恢复待接来电」后接听；不会自动假接听。</div>${seatTable()}`,`${button('刷新坐席','p-seats-refresh','small')}${button('恢复待接来电','p-recover-call','small primary')}`)+nurture.workspacePanel(); }
  function customerPage() {
    const p=page(activeRoute),f=p.draft;
    return `${titleRow('客户档案','同租户按号码聚合档案，保留各批次名单与每通业务快照。',button('刷新档案','p-refresh'))}${panel('多维客户档案',filters(field('来源',select('source',f.source,[{value:'import',label:'批量导入'},{value:'manual',label:'人工'},{value:'inbound',label:'呼入'}]))+field('跟进状态',select('status',f.status,[{value:'pending',label:'待跟进'},{value:'completed',label:'已完成'}]))+field('最近跟进开始日期',input('from',f.from,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.from||'').includes('T')?'text':'date'}"`))+field('最近跟进结束日期',input('to',f.to,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.to||'').includes('T')?'text':'date'}"`)))+table([{label:'客户',render:r=>`${link(r.name||r.customer_name||r.phone,'p-customer-detail',r.id)}<small class="subtext mono">${esc(r.phone)}</small>`},{label:'来源',render:r=>esc(String(r.source||'').split(',').map(human).join('、')||'—')},{label:'跟进状态',render:r=>status(r.status)},{key:'followup_count',label:'跟进次数'},{label:'最近跟进',render:r=>date(r.last_followup_at)},{key:'batch_count',label:'批次数'},{label:'操作',render:r=>link('查看业务与通次','p-customer-detail',r.id)}],p.data?.items)+pagination())}`;
  }
  function batchPage() {
    const p=page(activeRoute),f=p.draft;
    return `${titleRow('导入与分配','CSV文件或粘贴预览 → 核对错误行 → 明确提交 → 选择实际名单分配。',`${operator()?button(icon('plus')+'导入客户','p-import-open','primary'):''}${exportButton('batches')}`)}${panel('客户批次',filters(field('批次状态',select('status',f.status,['unassigned','assigned','partial'])))+table([{label:'批次名称',render:r=>link(r.name||r.filename||r.id,'p-batch-detail',r.id)},{key:'total',label:'名单数'},{key:'assigned_count',label:'已分配'},{label:'状态',render:r=>status(r.status)},{label:'导入时间',render:r=>date(r.created_at)},{label:'操作',render:r=>link('名单 / 多选分配','p-batch-detail',r.id)}],p.data?.items)+pagination())}`;
  }
  function taskPage() {
    const p=page(activeRoute),f=p.draft,type=activeRoute==='predictive-tasks'?'predictive':'ivr';
    return `${titleRow(title(activeRoute)+'任务',type==='predictive'?'接通后分配当前有效的在线空闲坐席。暂停和终止不挂断在途电话。':'按受限本地语音流程模拟执行，不伪造人工业务完成。',`${operator()?button(icon('plus')+'新建任务','p-task-new','primary',`data-type="${type}"`):''}${exportButton('tasks')}`)}${panel('任务列表',filters(field('任务状态',select('status',f.status,['draft','ready','running','paused','completed','terminated','error'])))+table([{label:'任务名称',render:r=>`${link(r.name,'p-task-detail',r.id)}<small class="subtext mono">${esc(r.id)}</small>`},{label:'状态',render:r=>status(r.status)},{label:'业务分类',render:r=>esc(lookupName('categories',r.category_id))},{label:'名单数',render:r=>esc(r.total??r.customer_count??0)},{label:'通次数',render:r=>esc(r.attempt_count??r.call_count??0)},{label:'计划时间',render:r=>date(r.schedule_at)},{label:'操作',render:r=>`<div class="table-actions">${link('任务中心','p-task-detail',r.id)}${operator()&&r.can_edit!==false?link('编辑配置','p-task-edit',r.id):''}</div>`}],p.data?.items)+pagination())}`;
  }
  function inboundPage() {
    const p=page(activeRoute),f=p.draft,kind='inbound-rules';
    return `${titleRow('呼入服务','按接入号码、优先级、时间和前缀匹配去向。真实CTI未接入。',`${permitted(kind,'create')?button('新建呼入规则','p-resource-new','primary',`data-kind="${kind}"`):''}${operator()?button('显式模拟来电','p-inbound-open','soft'):''}${button('语音流程管理','p-ivr-list')}${exportButton(kind)}`)}<div class="steps-guide"><b>客户来电</b><span>→ 匹配已启用规则</span><span>→ 队列 / IVR / 电话 / 分机</span><span>→ 查看实际通次事实</span></div>${panel('呼入规则',filters(field('启用状态',select('enabled',f.enabled,[{value:'true',label:'已启用'},{value:'false',label:'已停用'}])))+table(resourceColumns(kind),p.data?.items)+pagination())}`;
  }
  function callTable(items) {
    return table([{label:'通次 / 客户',render:r=>`${link(r.customer_name||r.name||r.phone||r.id,'p-call-detail',r.id||r.call_id)}<small class="subtext mono">${esc(r.phone||'—')}</small>`},{label:'类型',render:r=>human(r.call_type||r.type)},{label:'结果',render:r=>status(r.result||r.outcome||(r.answered?'connected':'unanswered'))},{label:'坐席',render:r=>esc(r.agent_name||lookupName('agents',r.agent_id))},{label:'任务',render:r=>r.task_id?link(r.task_name||r.task_id,'p-task-detail',r.task_id):'—'},{label:'开始时间',render:r=>date(r.started_at||r.created_at)},{label:'时长',render:r=>`${esc(r.duration_seconds ?? r.duration ?? '—')} 秒`},{label:'媒体',render:r=>esc(human(r.recording_status||r.media?.status||'真实录音未接入'))},{label:'详情',render:r=>link('查看通次','p-call-detail',r.id||r.call_id)}],items,'暂无符合条件的通次');
  }
  function recordsPage() {
    const p=page(activeRoute),f=p.draft;
    return `${titleRow('通话记录','人工外呼、预外呼、自动外呼、呼入四类通次；包含结束但未保存业务表单的通次。',exportButton('call-records'))}<div class="tabs"><button class="tab ${!p.filters.type?'active':''}" data-action="p-record-type" data-type="">全部通次</button>${['manual','predictive','ivr','inbound'].map(type=>`<button class="tab ${p.filters.type===type?'active':''}" data-action="p-record-type" data-type="${type}">${human(type)}</button>`).join('')}</div>${panel('通次检索',filters(field('通话结果',select('result',f.result,['connected','unanswered','failed','timeout','abandoned']))+field('开始日期',input('from',f.from,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.from||'').includes('T')?'text':'date'}"`))+field('结束日期',input('to',f.to,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.to||'').includes('T')?'text':'date'}"`))+lookupField('agent_id','坐席','agents',f.agent_id)+field('任务编号',input('task_id',f.task_id,'筛选任务编号'))+field('录音状态',select('recording',f.recording,[{value:'not_recorded',label:'未录音'},{value:'unavailable',label:'尚未取得'},{value:'synthetic',label:'合成音频样例'}])))+callTable(p.data?.items)+pagination())}`;
  }
  function reportPage(view) {
    const p=page(activeRoute),f=p.draft,data=p.data||{},summary=data.summary||{};
    const cols=arr(data.columns).map(c=>typeof c==='string'?{key:c,label:c}:c);
    const sum=Array.isArray(summary)?summary.map((v,i)=>[v.key||String(i),v]):Object.entries(summary);
    const extra=arr(data.extra_filters).map(def=>field(def.label,def.type==='select'?select(def.key,f[def.key],arr(def.options)):input(def.key,f[def.key],'',`type="${def.type==='date'?'date':'text'}"`))).join('');
    const distributions=Object.entries(data.distributions||{}).map(([key,buckets])=>`<details class="panel"><summary class="panel-header">${esc(arr(data.extra_filters).find(d=>d.key===key)?.label||metricLabel(key))}分布（点击展开）</summary><div class="check-group">${arr(buckets).map(bucket=>button(`${esc(bucket.label)} · ${esc(bucket.count)}`,'p-report-drill','soft small',`data-key="${esc(bucket.drill)}"`)).join('')}</div></details>`).join('');
    const bucket=Object.entries(data.distributions||{}).flatMap(([key,values])=>arr(values).map(value=>({...value,field:key}))).find(value=>value.drill===p.filters.drill);
    const drillTitle=data.summary?.[p.filters.drill]?.label||(bucket?(arr(data.extra_filters).find(def=>def.key===bucket.field)?.label||metricLabel(bucket.field))+' · '+bucket.label:metricLabel(p.filters.drill));
    const scope=data.filters?.period?`<div class="info-banner">实际统计周期：${esc(({today:'今日','7d':'近7天',month:'本月',custom:'自定义',all:'全期'})[data.filters.period]||data.filters.period)}${data.filters.from?' · '+esc(data.filters.from)+' 至 '+esc(data.filters.to||''):''}。导出及穿透保留此范围。</div>`:'';
    return `${titleRow(title(activeRoute),'所有指标与明细基于同一组客户、任务和通次；点击指标查看事实明细。',exportButton('report:'+view))}${data.definition?`<div class="info-banner">${esc(data.definition)}</div>`:''}${scope}${panel('报表筛选',filters(field('统计周期',select('period',f.period,[{value:'today',label:'今日'},{value:'7d',label:'近7天'},{value:'month',label:'本月'},{value:'custom',label:'自定义'},...(['leads','customers'].includes(view)?[{value:'all',label:'全期'}]:[])]))+field('开始日期',input('from',f.from,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.from||'').includes('T')?'text':'date'}"`))+field('结束日期',input('to',f.to,'YYYY-MM-DD 或 ISO 时间',`type="${String(f.to||'').includes('T')?'text':'date'}"`))+lookupField('agent_id','坐席','agents',f.agent_id)+field('任务',select('task_id',f.task_id,taskOptions))+field('批次',select('batch_id',f.batch_id,batchOptions))+lookupField('skill_id','服务技能','skills',f.skill_id)+field('通话类型',select('type',f.type,['manual','predictive','ivr','inbound']))+extra))}<div class="stats platform-stats">${sum.map(([key,raw])=>{const item=raw&&typeof raw==='object'?raw:{value:raw};return `<button class="stat-card report-metric" data-action="p-report-drill" data-key="${esc(key)}"><div><label>${esc(item.label||metricLabel(key))}</label><strong>${esc(item.value??item.count??'—')}</strong><small>点击穿透实际明细</small></div>${icon('arrow')}</button>`;}).join('')||empty('当前筛选没有指标')}</div>${panel(p.filters.drill?'指标明细：'+drillTitle:'统计明细',table(cols.length?cols.map(c=>({label:esc(c.label||c.key),render:r=>cellDrill(c,r)})):[{label:'对象',render:r=>rowDrill(r)}],data.items)+pagination(),p.filters.drill?button('返回报表汇总','p-report-undrill','small'):'')}${distributions}${data.excluded_count?`<details class="panel"><summary class="panel-header">未纳入口径 ${esc(data.excluded_count)} 项（查看原因）</summary>${json(data.reasons)}</details>`:''}`;
  }
  function metricLabel(key) { return ({calls:'通次总量',total_calls:'通次总量',connected:'接通通次',connected_calls:'接通通次',connection_rate:'接通率',customers:'客户数',leads:'线索数',completed:'已完成',saved:'已保存跟进',duration_seconds:'通话时长',avg_duration:'平均通话时长',tasks:'任务数',batches:'导入批次',online_agents:'在线坐席',total:'来源条数',assigned:'已分配',contacted:'已联系',intention_recorded:'意向已记录',visit_intended:'有到店意向',test_drive_intended:'有试驾意向',planned_visit:'计划到店',missing_code:'缺线索编码',lead_level:'线索等级',intention_level:'意向等级',visit_intention:'到店意向',test_drive_intention:'试驾意向',planned_store:'计划到店门店',pending:'待跟进',followups:'跟进次数',inbound:'呼入量',outbound:'外呼量'})[key]||key; }
  function isCallRow(r) { return !!(r.id&&r.started_at&&r.result); }
  function rowDrill(r) {
    if(r.row_drill?.filters)return link(r.name||r.lead_code||r.phone||'查看该行通次','p-report-business-row',r.report_row_id||r.id,`data-filters="${esc(encodeURIComponent(JSON.stringify(r.row_drill.filters)))}"`);
    if(r.call_id||isCallRow(r))return link(r.customer_name||r.call_id||r.id,'p-call-detail',r.call_id||r.id);
    if(r.customer_id)return link(r.name||r.customer_id,'p-customer-detail',r.customer_id);
    if(r.task_id)return link(r.name||r.task_id,'p-task-detail',r.task_id);
    if(r.batch_id&&r.batch_id!=='seed')return link(r.name||r.batch_id,'p-batch-detail',r.batch_id);
    const view=reportViews[activeRoute],filter={overview:'type',agents:'agent_id',skills:'skill_id'}[view];
    if(filter&&r.id)return link(r.name||r.id,'p-report-row',r.id,`data-filter="${filter}"`);
    return esc(r.name||r.id||JSON.stringify(r));
  }
  function cellDrill(c,r) {
    const v=r[c.key];
    if(c.key==='call_id'&&(v||isCallRow(r)))return link(v||r.id,'p-call-detail',v||r.id);
    if(['customer_id','task_id','batch_id'].includes(c.key)&&v)return link(v,({customer_id:'p-customer-detail',task_id:'p-task-detail',batch_id:'p-batch-detail'})[c.key],v);
    if(c.key==='name'||c.key==='customer_name')return rowDrill(r);
    if(['type','status','result','business_result'].includes(c.key))return esc(human(v));
    if(v===null||v===undefined)return '—';
    if(typeof v==='boolean')return v?'是':'否';
    return typeof v==='object'?esc(JSON.stringify(v)):esc(v??'—');
  }
  function ledgerPage() {
    const p=page(activeRoute),f=p.draft,ledger=({'sync-records':'config-records','event-callbacks':'issues',audit:'audit'})[activeRoute];
    return `${titleRow(title(activeRoute),ledger==='config-records'?'供应商配置记录仅为本地模拟核对，不代表生产同步成功。':ledger==='issues'?'仅补核合成供方通话事实，不重拨、不修改客户业务结果。':'业务变更与导出轨迹由服务端记录；敏感值不展示。',ledger==='audit'?exportButton('audit'):button('刷新记录','p-refresh'))}${panel(title(activeRoute),filters(ledger==='audit'?field('操作类型',input('action',f.action,'输入审计动作')):field('核对状态',select('status',f.status,ledger==='issues'?['pending','error','resolved']:['success','error','pending'])))+table([{label:'编号 / 对象',render:r=>`${link(r.name||r.object_id||r.id,'p-ledger-detail',r.id,`data-ledger="${ledger}"`)}<small class="subtext">${esc(r.kind||r.action||'')}</small>`},{label:'说明',render:r=>esc(r.message||r.reason||r.action||r.error||'—')},{label:'状态',render:r=>ledger==='audit'?esc(r.user_name||r.user_id):status(r.status)},{label:'时间',render:r=>date(r.updated_at||r.created_at)},{label:'操作',render:r=>`${link('详情 / 轨迹','p-ledger-detail',r.id,`data-ledger="${ledger}"`)}${ledger!=='audit'&&operator()?` · ${link('显式核对','p-recheck-open',r.id,`data-ledger="${ledger}"`)}`:''}`}],p.data?.items)+pagination())}`;
  }
  function openModal(next) { modal=next;modal.error=''; renderModal(); }
  function modalFrame(label,subtitle,body,foot='',wide=true) {
    return `<div class="overlay platform-overlay"><section class="drawer ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="platform-modal-title"><header class="drawer-header"><div><h2 id="platform-modal-title">${esc(label)}</h2><p>${esc(subtitle)}</p></div><button class="close" data-action="p-close" aria-label="关闭">${icon('close')}</button></header><div class="drawer-body">${body}<div class="inline-error" id="platform-error" role="alert" tabindex="-1">${esc(modal?.error||'')}${modal?.errorDetails?json(modal.errorDetails):''}</div></div><footer class="drawer-footer">${foot||button('关闭','p-close')}</footer></section></div>`;
  }
  function renderModal() {
    const root=$('#platform-root');if(!modal){root.innerHTML='';document.body.style.overflow=state.drawer?'hidden':'';return;}
    document.body.style.overflow='hidden';const m=modal;
    if(m.type==='resource-edit') renderResourceEditor();
    else if(m.type==='resource-detail') renderResourceDetail();
    else if(m.type==='import') renderImport();
    else if(m.type==='batch') renderBatch();
    else if(m.type==='task-edit') renderTaskEditor();
    else if(m.type==='task') renderTaskDetail();
    else if(m.type==='inbound') renderInboundSimulator();
    else if(m.type==='call') renderCallDetail();
    else if(m.type==='customer') renderCustomerDetail();
    else if(m.type==='ledger') renderLedgerDetail();
    else if(m.type==='recheck') root.innerHTML=modalFrame('显式本地核对','不会连接厂商、重拨客户或更改客户业务处理结果。',`<form data-form="p-recheck" id="p-recheck-form">${field('模拟核对结果',select('scenario',m.scenario||'success',[{value:'success',label:'成功（本地合成）'},{value:'error',label:'失败（保留异常）'},{value:'pending',label:'待确认'}],'请选择'))}</form>`,`${button('取消','p-close')}<button class="btn primary" type="submit" form="p-recheck-form">执行本地核对</button>`,false);
    else if(m.type==='credential') root.innerHTML=modalFrame('一次展示 · 非生产演示凭据','本凭据仅供本地交互验证；关闭后不会再次显示。',`<div class="info-banner amber">不是生产鉴权服务。不会进入日志或历史明文。</div>${readOnly([['演示App ID',esc(m.value.app_id||m.row.app_id||'—')]])}<label class="field"><span>本次演示凭据</span><input type="text" readonly value="${esc(m.value.demo_credential||m.value.credential||m.value.secret||'')}"></label>`,`${button('复制演示凭据','p-credential-copy')}${button('已妥善处理并关闭','p-close','primary')}`,false);
    else if(m.type==='ivr-list') renderIvrList();
    else root.innerHTML=modalFrame('正在读取','',loading());
    if(m.busy) $$('input,textarea,select,button',root).forEach(n=>n.disabled=true);
  }
  function dirty() { return dcc.dirty()||!!modal&&(!!modal.busy||modal.type==='batch'&&modal.selected?.size>0||['resource-edit','task-edit','import','inbound'].includes(modal.type)&&JSON.stringify(modal.values)!==modal.initial); }
  async function close(force=false) {
    if(dcc.isOpen()){if(!force)return dcc.close();dcc.reset();}
    if(modal?.busy&&!force){toast('请求正在执行，请等待服务端确认。','error');return false;}
    if(!force&&dirty()&&!await confirmDialog('关闭未提交表单？','当前输入尚未提交；关闭将放弃本次输入，不修改服务端已保存数据。','放弃本次输入',true)) return false;
    modal=null;renderModal();return true;
  }
  async function beforeNavigate() { if(!await dcc.close())return false;return await close(); }
  function showError(e) { if(!modal){toast(e.message,'error');return;} modal.error=e.message;modal.errorDetails=e.details;const node=$('#platform-error');if(node){node.innerHTML=esc(e.message)+(e.details?json(e.details):'');node.focus();node.scrollIntoView({block:'nearest'});} }
  async function openResource(kind,id,edit=false) {
    const previous=modal;try{const row=id?await get(P+`/resources/${kind}/${encodeURIComponent(id)}`):{};const fields=schema(kind)?.fields;
      if(!fields)throw new Error('服务端未提供资源表单注册表，不能自造字段。');
      if(edit||!id){const values={};fields.forEach(f=>{values[f.key]=clone(row[f.key]??f.default??(f.type==='checkbox'?false:f.type==='multireference'||f.multiple?[]:f.type==='json'?(['memberships','steps','weekdays'].includes(f.key)||/数组/.test(f.description||'')?[]:{}):''));});values.enabled=row.enabled??true;if(kind==='accounts'){values.password='';values.role=row.role||'AGENT';} openModal({type:'resource-edit',kind,row,values,initial:JSON.stringify(values),creating:!id});}
      else openModal({type:'resource-detail',kind,row});
    }catch(e){modal=previous;showError(e);}
  }
  function registeredControl(f,values) {
    const value=values[f.key],attrs=`name="${esc(f.key)}" data-p-field="${esc(f.key)}" ${f.required?'required':''} ${f.read_only?'readonly disabled':''} ${f.max_length?`maxlength="${Number(f.max_length)}"`:''}`;
    if(f.key==='memberships'&&modal.kind==='accounts') return membershipEditor(value);
    if(f.key==='weekdays'&&f.type==='json') return `<div class="check-group">${[1,2,3,4,5,6,7].map(day=>`<label class="check-label"><input type="checkbox" data-weekday="${day}" ${f.read_only?'disabled':''} ${arr(value).includes(day)?'checked':''}>${['一','二','三','四','五','六','日'][day-1]}</label>`).join('')}</div>`;
    if(f.key==='skill_levels'&&f.type==='json') return `<div class="skill-levels">${arr(values.skill_ids).map(id=>`<label class="row"><span class="spacer">${esc(lookupName('skills',id))}</span><input type="number" min="1" max="10" ${f.read_only?'disabled':''} data-skill-level="${esc(id)}" value="${esc(value?.[id]??5)}" aria-label="${esc(lookupName('skills',id))}技能等级"></label>`).join('')||'<span class="hint">先勾选关联技能，再逐一配置1至10级；留空由服务端使用默认级别。</span>'}</div>`;
    if(f.type==='checkbox')return `<label class="check-label"><input type="checkbox" ${attrs} ${value?'checked':''}>${esc(f.label)}</label>`;
    if(f.key==='retry_policy'&&modal.type==='task-edit')return retryEditor(value);
    if(f.type==='multireference'||f.multiple&&f.type==='reference')return `<div class="check-group">${[...lookups(f.resource),...arr(value).filter(id=>!lookups(f.resource).some(r=>r.id===id)).map(id=>({id,name:id+'（原引用暂不可用，保留，可明确取消）'}))].map(row=>`<label class="check-label"><input type="checkbox" data-p-multi="${esc(f.key)}" value="${esc(row.id)}" ${f.read_only?'disabled':''} ${arr(value).includes(row.id)?'checked':''}>${esc(row.name||row.id)}</label>`).join('')||'<span class="hint">当前没有可选资源，请先维护对应对象。</span>'}</div>`;
    if(f.type==='reference')return `<select ${attrs}><option value="">请选择</option>${value&&!lookups(f.resource).some(row=>row.id===value)?`<option value="${esc(value)}" selected>${esc(value)}（原引用暂不可用）</option>`:''}${lookups(f.resource).map(row=>`<option value="${esc(row.id)}" ${row.id===value?'selected':''}>${esc(row.name||row.id)}</option>`).join('')}</select>`;
    if(f.type==='select') return `<select ${attrs}><option value="">请选择</option>${arr(f.options).filter(o=>!(modal.kind==='accounts'&&f.key==='role'&&o.value==='SUPER'&&(!isSuper()||modal.reuseConfirmed))).map(o=>`<option value="${esc(o.value)}" ${String(o.value)===String(value)?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;
    if(f.type==='json') return `${f.key==='steps'?'<div class="actions">'+button('填入提示+结束节点示例','p-ivr-template','small soft')+'</div>':''}<textarea ${attrs} rows="${f.key==='steps'?8:4}" spellcheck="false" class="code-input">${esc(typeof value==='string'?value:JSON.stringify(value,null,2))}</textarea><small>${esc(f.description||jsonHint(f.key))}</small>`;
    if(f.key==='avatar'&&modal.kind==='accounts')return `<textarea ${attrs} rows="3" placeholder="可上传本地头像或粘贴图片data URI；不请求外部图片地址">${esc(value)}</textarea>${!f.read_only?'<input type="file" data-avatar-file accept="image/png,image/jpeg,image/webp,image/gif"><small>仅本地PNG/JPEG/WebP/GIF，建议512KB以内；上传只改本次草稿，保存后才写服务器。</small>':''}${/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\r\n]+$/.test(value||'')?`<img class="account-avatar-preview" src="${esc(value)}" alt="本次账号头像草稿">`:''}`;
    if(f.type==='datetime')return `<input ${attrs} type="datetime-local" step="1" value="${esc(String(value||'').replace(' ','T').slice(0,19))}">`;
    if(f.type==='textarea')return `<textarea ${attrs} rows="3">${esc(value)}</textarea>`;
    return `<input ${attrs} type="${f.type==='password'?'password':f.type==='number'?'number':['date_start','date_end'].includes(f.key)?'date':['time_start','time_end'].includes(f.key)?'time':'text'}" value="${esc(value)}" ${f.type==='password'?'autocomplete="new-password" minlength="8" maxlength="256"':''} ${f.step!==undefined?`step="${f.step}"`:''} ${f.min!==undefined?`min="${f.min}"`:''} ${f.max!==undefined?`max="${f.max}"`:''}>`;
  }
  function jsonHint(key) { return ({weekdays:'JSON数字数组：周一为1，周日为7。例如 [1,2,3,4,5]。',skill_levels:'JSON对象，键为已选择技能ID，值为级别。仅保存服务端允许的整数范围。',steps:'受限本地流程节点JSON数组，不允许脚本。节点type仅play/menu/queue/extension/phone/hangup；id需唯一，next指向节点id，menu choices为按键到节点id映射。示例 [{"id":"end","type":"hangup"}]；禁止代码与循环。',script:'仅本地语音提示文本，不会生成真实录音。'})[key]||'仅JSON数据，不执行代码。字段形状由服务端注册表与业务校验决定，未知字段将被拒绝。'; }
  function membershipEditor(value) {
    const members=arr(value),tenantRows=lookups('tenants').filter(t=>!modal.reuseConfirmed||t.id===state.session.tenant?.id),roles=arr(schema('accounts')?.fields?.find(f=>f.key==='role')?.options).filter(o=>o.value!=='SUPER');
    return `<div class="info-banner">按租户单独配置角色和成员启停。管理员不能提升为超级管理员或修改其他租户成员；服务端会再次校验。</div><div class="membership-grid">${tenantRows.map(t=>{const m=members.find(x=>x.tenant_id===t.id);return `<div class="membership-row"><label class="check-label"><input type="checkbox" data-membership="include" data-tenant="${esc(t.id)}" ${m?'checked':''}>${esc(t.name)}</label><select data-membership="role" data-tenant="${esc(t.id)}" ${m?'':'disabled'}>${(roles.length?roles:[{value:'ADMIN',label:'租户管理员'},{value:'OPERATOR',label:'运营人员'},{value:'AGENT',label:'坐席'}]).map(o=>`<option value="${o.value}" ${m?.role===o.value?'selected':''}>${esc(o.label)}</option>`).join('')}</select><label class="check-label"><input type="checkbox" data-membership="enabled" data-tenant="${esc(t.id)}" ${m?.enabled!==false?'checked':''} ${m?'':'disabled'}>成员启用</label></div>`;}).join('')}</div>`;
  }
  function renderResourceEditor() {
    const m=modal,s=schema(m.kind),fields=(s.fields||[]).filter(f=>!(m.kind==='accounts'&&(f.key==='reuse_existing'||f.key==='tenant_ids'&&hasMembershipForm()||f.key==='memberships'&&m.values.role==='SUPER'||f.key==='role'&&hasMembershipForm()&&(!m.creating&&!isSuper()||m.reuseConfirmed))));
    $('#platform-root').innerHTML=modalFrame((m.creating?'新增':'编辑')+s.label,s.description||'只保存注册字段；取消不写服务端。',`${m.kind==='accounts'&&!m.creating&&!isSuper()?'<div class="info-banner">当前管理员仅维护本租户成员。全局名称、登录账号与密码只读，不会提交修改。</div>':''}<form data-form="p-resource-save" data-resource-kind="${esc(m.kind)}" data-resource-id="${esc(m.row.id||'')}" id="p-resource-form"><div class="form-grid">${fields.map(f=>field(`${f.required?'<b class="required">*</b>':''}${esc(f.label)}`,registeredControl({...f,...(m.kind==='accounts'&&m.creating&&f.type==='password'&&!m.reuseConfirmed?{required:true}:{}),...(m.kind==='accounts'&&((!m.creating&&!isSuper()&&['username','name','password','mobile','avatar'].includes(f.key))||(m.reuseConfirmed&&['username','name','password','mobile','avatar'].includes(f.key)))?{read_only:true}:{} )},m.values),f.type==='password'?(m.creating&&!m.reuseConfirmed?'请由用户输入8–256位初始密码，源码不提供默认密码。':'留空表示不修改密码；不显示旧密码。'):'', ['json','multireference'].includes(f.type)||f.key==='memberships'?'full':'')).join('')}${m.kind==='accounts'&&m.creating&&fields.some(f=>f.key==='mobile')?`<div class="full account-lookup-panel">${button('查询手机号是否已有账号','p-account-lookup','soft',m.reuseConfirmed?'disabled':'')}${m.mobileLookup?section('手机号查询结果',m.mobileLookup.found?`${readOnly([['已有账号',esc(m.mobileLookup.account.name)],['登录账号',esc(m.mobileLookup.account.username)],['手机号',esc(m.mobileLookup.account.mobile)],['当前租户成员',m.mobileLookup.member?'已存在':'尚未加入']])}<div class="info-banner ${m.mobileLookup.can_join?'amber':''}">${m.reuseConfirmed?'已明确选择复用：仅加入当前租户成员，不更改全局资料或密码。':m.mobileLookup.member?'该账号已属于当前租户，请在列表编辑成员，不要重复新建。':m.mobileLookup.can_join?'该手机号已注册。必须明确确认复用；不覆盖其全局资料与密码。':'该账号当前不可复用，请核对启用状态。'}</div><div class="actions">${m.mobileLookup.can_join&&!m.reuseConfirmed?button('明确确认复用并加入当前租户','p-account-reuse','primary'):''}${m.reuseConfirmed?button('取消复用并返回新建填写','p-account-new-mode'):''}${m.mobileLookup.member?button('编辑已有成员','p-resource-edit','soft',`data-kind="accounts" data-id="${esc(m.mobileLookup.account.id)}"`):''}</div>`:'<div class="info-banner">未发现相同手机号账号。请继续填写新账号资料，并由用户输入初始密码。</div>'):''}</div>`:''}${!fields.some(f=>f.key==='enabled')?field('使用状态','<label class="check-label"><input type="checkbox" data-p-field="enabled" '+(m.values.enabled?'checked':'')+'>启用</label>'):''}</div></form>`,`${button('取消','p-close')}<button type="submit" form="p-resource-form" class="btn primary">${m.busy?'正在保存…':'保存'+s.label}</button>`);
  }
  function resourcePayload(m) {
    const payload={};(schema(m.kind)?.fields||[]).forEach(f=>{if(f.read_only)return;let v=m.values[f.key];if(f.type==='json'&&f.key!=='memberships'&&typeof v==='string'){try{v=JSON.parse(v);}catch{throw new Error(f.label+'不是有效JSON，输入已保留。');}}if(f.type==='number'&&v!=='')v=Number(v);if(f.type==='password'&&!v&&!m.creating)return;if(m.kind==='accounts'&&!m.creating&&!isSuper()&&(['username','name','password','mobile','avatar'].includes(f.key)||f.key==='role'&&hasMembershipForm()))return;if(m.reuseConfirmed&&!['mobile','reuse_existing','role','tenant_ids','memberships','enabled'].includes(f.key))return;if(m.creating&&v===''&&!f.required)return;payload[f.key]=v;});
    if(m.kind==='accounts'&&hasMembershipForm()){payload.memberships=m.values.role==='SUPER'?[]:arr(m.values.memberships);payload.tenant_ids=payload.memberships.map(r=>r.tenant_id);}
    payload.enabled=m.kind==='accounts'&&hasMembershipForm()&&!m.creating&&!isSuper()?(payload.memberships.find(r=>r.tenant_id===state.session.tenant?.id)?.enabled??m.values.enabled):m.values.enabled;if(!m.creating)payload.revision=m.row.revision;return payload;
  }
  async function saveResource() {
    const m=modal;if(m?.type!=='resource-edit'||m.busy)return;
    try {
      const body=resourcePayload(m);m.busy=true;renderModal();
      const result=await(m.creating?post(P+'/resources/'+m.kind,body):put(P+`/resources/${m.kind}/${encodeURIComponent(m.row.id)}`,body));
      if(modal!==m)return;
      await close(true);toast((schema(m.kind)?.label||'资源')+'已持久化保存');
      try {await ctx.reloadBootstrap();await load(state.route);} catch(e) {toast('保存已成功，但列表刷新失败：'+e.message+'。请手动刷新，不要重复新建。','error');}
      return result;
    } catch(e) {if(modal===m)showError(e);}
    finally {m.busy=false;if(modal===m)renderModal();}
  }

  function renderResourceDetail() {
    const m=modal,s=schema(m.kind),r=m.row,fields=s?.fields||[];
    $('#platform-root').innerHTML=modalFrame((s?.label||m.kind)+'详情','服务端实际对象 · 修改须通过安全表单，不能覆盖整库。',section('基本信息',readOnly([['标识',esc(r.id)],['名称',esc(r.name||r.username||'—')],['版本',esc(r.revision)],['状态',r.enabled===false?'已停用':'已启用'],['创建时间',date(r.created_at)],['更新时间',date(r.updated_at)]]))+section('配置与引用',readOnly(fields.filter(f=>f.type!=='password').map(f=>[f.label,resourceValue(f,r[f.key]),['json','multireference'].includes(f.type)||f.key==='memberships'])))+(r.references?section('引用反馈',json(r.references)):'')+(m.kind==='applications'?'<div class="info-banner amber">应用仅本地模拟。轮换生成非生产演示凭据，只展示一次，不会发送外部回调。</div>':''),`${m.kind==='applications'&&permitted(m.kind,'edit')?button('轮换演示凭据','p-rotate','soft',`data-id="${esc(r.id)}"`):''}${permitted(m.kind,'edit')?button('编辑','p-resource-edit','primary',`data-kind="${m.kind}" data-id="${esc(r.id)}"`):''}${button('关闭','p-close')}`);
  }
  async function mutateResource(kind,id,action) {
    const row=await get(P+`/resources/${kind}/${encodeURIComponent(id)}`);
    if(!await confirmDialog(action==='delete'?'确认删除资源？':`确认${row.enabled===false?'启用':'停用'}资源？`,'服务端将重新核对引用、成员权限及在线/在途依赖。失败会明确反馈，不会自动删除关联对象。',action==='delete'?'删除':'确认',action==='delete'))return;
    if(action==='delete')await remove(P+`/resources/${kind}/${encodeURIComponent(id)}`,{revision:row.revision});else await put(P+`/resources/${kind}/${encodeURIComponent(id)}`,{revision:row.revision,enabled:row.enabled===false});
    await ctx.reloadBootstrap();await load(state.route);toast('资源状态已持久化更新');
  }
  function renderImport() {
    const m=modal,v=m.values,preview=m.preview;
    $('#platform-root').innerHTML=modalFrame('客户导入 · 预览与确认','最多2000位客户、1MB；同号保留首条有效记录；不同批次不合并；错误行须明确核对。',`<form data-form="p-import-preview" data-preview-id="${esc(m.preview?.id||'')}" id="p-import-form">${field('CSV文件（可选）','<input type="file" accept=".csv,text/csv" data-import-file>','只在浏览器读取文本，预览和提交均由服务端处理。')}<div class="form-grid">${field('文件 / 批次名称',input('filename',v.filename,'例如：客户名单.csv','data-p-field="filename" required'))}${field('业务分类',`<select name="category_id" data-p-field="category_id" required><option value="">请选择有效业务分类</option>${lookups('categories').filter(x=>!x.deleted&&x.enabled!==false).map(x=>`<option value="${esc(x.id)}" ${v.category_id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`)}</div>${field('CSV / 粘贴内容',`<textarea rows="9" name="csv_text" data-p-field="csv_text" required placeholder="姓名,手机号,线索编码,车系编码,车系名称,计划到店门店">${esc(v.csv_text)}</textarea>`,'带表头支持name/phone、客户称呼/客户号码、分类业务编码显示名及原型六项选填。无表头按姓名、号码、备注、业务编码，再依次填意向门店编码/名称、意向车系编码/车系、Smartcode、留资时间；选填原字符串及前导零保留。')}<button class="btn primary" type="submit">${m.busy?'正在预览…':'请求服务端预览'}</button></form>${preview?section('预览结果',`<div class="import-summary">${chip('总行数 '+preview.total,'blue')}${chip('有效 '+preview.valid_count,'green')}${chip('错误 '+preview.error_count,preview.error_count?'red':'green')}</div>${m.previewStale?'<div class="error-banner">输入已变化，旧预览不可提交。请重新预览。</div>':''}${table([{label:'行号',render:(r,i)=>esc(r.row_number||r.line||r.row||i+2)},{label:'姓名',render:r=>esc(r.name||r.data?.name||r.values?.name||'—')},{label:'手机号',render:r=>esc(r.phone||r.data?.phone||r.values?.phone||'—')},{label:'校验',render:r=>r.valid===false||r.errors?.length?`<span class="danger-text">${esc(arr(r.errors).map(x=>x.message||x).join('；')||r.error||'无效')}</span>`:chip('有效','green')}],preview.rows)}${preview.error_count?section('错误行与原因',json(preview.errors)) : ''}${preview.error_count?'<label class="check-label"><input type="checkbox" data-import-partial '+(m.allowPartial?'checked':'')+'>我已核对错误，明确只提交有效行（错误行不导入）</label>':''}`):''}`,`${button('取消','p-close')}${preview?button('明确提交'+(preview.error_count?'有效行':'批次'),'p-import-commit','primary',m.previewStale||!preview.valid_count||preview.error_count&&!m.allowPartial?'disabled':''):''}`);
  }
  async function previewImport() { const m=modal;if(!m||m.busy)return;try{m.busy=true;renderModal();const result=await post(P+'/import/preview',clone(m.values));if(modal!==m)return;m.preview=result;m.previewStale=false;m.allowPartial=false;m.error='';m.errorDetails=null;}catch(e){showError(e);}finally{m.busy=false;if(modal===m)renderModal();} }
  async function commitImport() {
    const m=modal;if(!m?.preview||m.busy)return;if(m.previewStale){showError(new Error('导入内容或分类已变化，请重新请求服务端预览后再提交。'));return;}
    if(m.preview.error_count&&!m.allowPartial){showError(new Error('请先明确确认仅提交有效行。'));return;}
    if(!await confirmDialog('提交导入批次？',`将持久化 ${m.preview.valid_count} 条有效客户。${m.preview.error_count?'错误行不会导入。':''}`,'确认提交'))return;
    try{m.busy=true;renderModal();const result=await post(P+`/import/${encodeURIComponent(m.preview.id)}/commit`,{revision:m.preview.revision,allow_partial:!!m.allowPartial});await close(true);await load(state.route);toast('已导入 '+result.imported_count+' 条客户'+(result.duplicate?'（幂等返回原批次）':''));if(result.batch?.id)await batchDetail(result.batch.id);}catch(e){showError(e);}finally{m.busy=false;if(modal===m)renderModal();}
  }
  async function batchDetail(id) { await loadBusinessLookups();const data=await get(P+'/batches/'+encodeURIComponent(id));openModal({type:'batch',data,selected:new Set(),listPage:1,listQ:'',assign:{mode:'manual',agent_id:'',task_id:''}}); }
  function renderBatch() {
    const m=modal,{batch,items=[]}=m.data,filtered=items.filter(r=>!m.listQ||`${r.name} ${r.phone}`.toLowerCase().includes(m.listQ.toLowerCase())),pages=Math.max(1,Math.ceil(filtered.length/50));m.listPage=Math.min(m.listPage||1,pages);const visible=filtered.slice((m.listPage-1)*50,m.listPage*50);
    $('#platform-root').innerHTML=modalFrame('批次名单与分配',batch.name||batch.filename||batch.id,section('批次概况',readOnly([['批次编号',esc(batch.id)],['名单数',esc(m.data.total??items.length)],['版本',esc(batch.revision)],['业务分类',esc(lookupName('categories',batch.category_id))]]))+`<form class="filter-bar" data-form="p-batch-filter">${field('批次内搜索',input('batch_q',m.listQ,'姓名 / 手机号'))}<button class="btn primary" type="submit">筛选名单</button></form><div class="list-toolbar"><label class="check-label"><input type="checkbox" data-batch-page-all ${visible.length&&visible.every(r=>m.selected.has(r.id))?'checked':''}>选择本页 ${visible.length} 条</label><label class="check-label"><input type="checkbox" data-batch-all ${items.length&&m.selected.size===items.length?'checked':''}>选择当前批次全部 ${items.length} 条</label><span>已选择 ${m.selected.size} 条（空集合不会隐式全量）</span></div>${table([{label:'选择',render:r=>`<input type="checkbox" data-batch-select="${esc(r.id)}" ${m.selected.has(r.id)?'checked':''} aria-label="选择${esc(r.name)}">`},{key:'name',label:'姓名'},{key:'phone',label:'手机号'},{label:'归属坐席',render:r=>esc(lookupName('agents',r.agent_id||r.owner_id))},{label:'任务',render:r=>r.task_id?link(r.task_id,'p-task-detail',r.task_id):'—'},{label:'分配模式',render:r=>human(r.assignment_mode)},{key:'followup_count',label:'跟进次数'},{label:'档案',render:r=>link('查看','p-customer-detail',r.id)}],visible)}<div class="pagination"><span>筛选 ${filtered.length} 条 / 批次 ${items.length} 条 · 已选 ${m.selected.size} 条（跨页保留）</span><div class="pagination-controls"><button data-action="p-batch-page" data-page="${m.listPage-1}" ${m.listPage<=1?'disabled':''}>‹</button><span>${m.listPage} / ${pages}</span><button data-action="p-batch-page" data-page="${m.listPage+1}" ${m.listPage>=pages?'disabled':''}>›</button></div></div>${operator()?section('分配已选客户',`<form data-form="p-batch-assign" id="p-assign-form"><div class="form-grid">${field('分配模式',`<select name="mode" data-assign="mode">${[{value:'manual',label:'人工坐席待办'},{value:'predictive',label:'预外呼任务'},{value:'ivr',label:'自动外呼任务'}].map(o=>`<option value="${o.value}" ${m.assign.mode===o.value?'selected':''}>${o.label}</option>`).join('')}</select>`)}${m.assign.mode==='manual'?field('坐席',select('agent_id',m.assign.agent_id,lookups('agents'),'请选择坐席')):field('目标任务',select('task_id',m.assign.task_id,taskOptions.filter(t=>t.type===m.assign.mode),'请选择可分配任务'))}</div><div class="info-banner">活动通话客户或运行中任务不可重分配；只操作明确选择的客户，历史通话不删除。</div></form>`):''}`,`${button('关闭','p-close')}${operator()?`<button class="btn primary" type="submit" form="p-assign-form" ${m.selected.size?'':'disabled'}>分配 ${m.selected.size} 条已选客户</button>`:''}`);
  }
  const baseTaskFields = () => [
    {key:'name',label:'任务名称',type:'text',required:true,max_length:80},{key:'category_id',label:'业务分类',type:'reference',resource:'categories',required:true},{key:'group_id',label:'外呼组',type:'reference',resource:'outbound-groups'},{key:'queue_id',label:'接听队列',type:'reference',resource:'queues'},{key:'number_pool_id',label:'号码池',type:'reference',resource:'number-pools',required:true},{key:'time_condition_id',label:'时间条件',type:'reference',resource:'time-conditions'},{key:'ivr_flow_id',label:'语音流程',type:'reference',resource:'ivr-flows'},{key:'schedule_at',label:'计划执行时间',type:'text'},{key:'retry_count',label:'未接通重试次数',type:'number',min:0,max:10},{key:'retry_interval_seconds',label:'重试间隔（秒）',type:'number',min:0,max:86400}
  ];
  const taskFields = type => [...baseTaskFields(),...arr(state.platform?.task_form?.fields)].filter(f=>(!type||!f.types||f.types.includes(type)) && !(type==='predictive'&&['retry_count','retry_interval_seconds'].includes(f.key)));

  function retryEditor(value) {
    const policy=value&&typeof value==='object'?value:{version:1,mode:'unset'},advanced=policy.mode==='advanced',codes=arr(state.platform?.task_form?.number_statuses);
    const mode=`<select data-retry="mode"><option value="unset" ${advanced?'':'selected'}>不启用高级状态条件重呼</option><option value="advanced" ${advanced?'selected':''}>启用供应商状态条件重呼（仅本地）</option></select>`;
    if(!advanced)return `<div class="retry-editor">${mode}<p class="hint">高级规则关闭；本地仅在明确模拟请求时执行允许的重呼，不启动真实电话或定时器。</p></div>`;
    return `<div class="retry-editor">${mode}<div class="info-banner">仅保存本地重呼规则。首呼起算需各轮等待总时长严格递增；上次呼叫起算为逐轮间隔。不是自动拨号服务。</div><label class="field"><span>等待时间起算</span><select data-retry="time_type"><option value="first" ${policy.time_type==='first'?'selected':''}>从首次呼叫起算（累计）</option><option value="last" ${policy.time_type==='last'?'selected':''}>从上次呼叫起算（间隔）</option></select></label><label class="field"><span>明确选择允许重呼的官方号码状态</span></label><div class="check-group">${codes.map(o=>`<label class="check-label"><input type="checkbox" data-retry-code="${Number(o.value)}" ${arr(policy.codes).includes(Number(o.value))?'checked':''}>${esc(o.label||o.value)}${ctx.numberStatuses?.some(x=>x[0]===Number(o.value))?' · '+esc([...new Set(ctx.numberStatuses.filter(x=>x[0]===Number(o.value)).map(x=>x[1]))].join('/')):''}</label>`).join('')}</div><div class="retry-rounds">${arr(policy.rounds).map((round,i)=>`<div class="retry-round"><strong>第 ${i+1} 轮</strong>${['days','hours','minutes'].map((key,j)=>`<label><span>${['天','小时','分钟'][j]}</span><input type="number" min="0" max="${[6254999482459,23,59][j]}" required data-retry-round="${i}" data-retry-part="${key}" value="${esc(round[key]??0)}"></label>`).join('')}${button('删除本轮','p-retry-remove','small',`data-index="${i}"`)}</div>`).join('')}</div>${button('添加一轮等待时间','p-retry-add','soft small')}<p class="hint">所有设置随「保存任务配置」一起请求服务器校验；取消不写入。</p></div>`;
  }

  async function openTaskEditor(id,type) {
    const data=id?await get(P+'/tasks/'+encodeURIComponent(id)):null,row=data?.task||{};
    const values={type:row.type||type||'predictive'},defaults=state.platform?.task_form?.defaults?.[row.type||type||'predictive']||{};
    taskFields(values.type).forEach(f=>{values[f.key]=clone(row[f.key]??defaults[f.key]??f.default??(f.type==='number'?0:f.type==='checkbox'?false:f.type==='multireference'?[]:f.key==='retry_policy'?null:''));});
    openModal({type:'task-edit',row,values,initial:JSON.stringify(values),creating:!id});
  }
  function renderTaskEditor() {
    const m=modal,fields=taskFields(m.values.type).filter(f=>f.key!=='ivr_flow_id'||m.values.type==='ivr');
    $('#platform-root').innerHTML=modalFrame((m.creating?'新建':'编辑')+human(m.values.type)+'任务','配置保存后仍需分配名单、启动，再显式模拟执行；不会自动拨号。',`${!state.platform?.task_form?'<div class="error-banner">服务端尚未提供高级任务注册表，请刷新平台引导信息，勿将基础表单视作完整任务配置。</div>':''}<form data-form="p-task-save" data-task-type="${esc(m.values.type)}" data-task-id="${esc(m.row.id||'')}" id="p-task-form"><div class="form-grid">${fields.map(f=>field(`${f.required?'<b class="required">*</b>':''}${esc(f.label)}`,f.key==='schedule_at'?`<input type="datetime-local" data-p-field="schedule_at" value="${esc(String(m.values.schedule_at||'').slice(0,16))}">`:registeredControl({...f,...(!m.creating&&['import_source','assignment_mode'].includes(f.key)?{read_only:true}:{})},m.values),f.description||'',f.key==='retry_policy'||f.type==='textarea'||f.type==='multireference'?'full':'')).join('')}</div><div class="info-banner">预外呼需有效组/队列/号码资源与在线空闲坐席；自动外呼需本地语音流程。资源有效性和状态由服务器核查。</div></form>`,`${button('取消','p-close')}${m.creating||['draft','ready'].includes(m.row.status)?'<button class="btn" form="p-task-form" type="submit" formnovalidate data-save-draft="true">保存草稿</button>':''}<button class="btn primary" form="p-task-form" type="submit">保存任务配置</button>`);
  }
  function executionReason(reason) { return ({explicit_start_or_resume_required:'需要明确启动或恢复任务',schedule_not_due:'尚未到计划开始时间',scheduled_started:'已按当前时刻启动计划',scheduled_stop:'已到结束时刻，停止新呼叫',scheduled_force_end:'已按确认配置终止任务',force_end_confirmation_required:'强制结束尚未明确确认，仅暂停新呼叫',task_held_or_pending:'任务配置或控制待核，未恢复执行',execution_configuration_pending:'执行配置资料不足或待确认',insufficient_agents:'可用坐席不足，已暂停',no_effective_customers:'没有有效待执行名单，已暂停',no_confirmed_customers:'没有已明确受理的客户',waiting_for_eligible_customer:'等待在途、话后、受理核对或重呼间隔完成',list_finished:'本轮名单已执行结束（不是业务成交或到店）',task_ended:'任务已结束，不会复活',running:'执行中'})[reason] || reason || '无额外阻挡'; }
  async function taskDetail(id) { const data=await get(P+'/tasks/'+encodeURIComponent(id));openModal({type:'task',data,simulate:{outcome:'connected',count:1}}); }
  function renderTaskDetail() {
    const m=modal,{task:t,customers=[],calls=[],config_records=[]}=m.data;const validAction=action=>action==='copy'||({start:['ready'],pause:['running'],resume:['paused'],terminate:['running','paused','error']})[action]?.includes(t.status);
    $('#platform-root').innerHTML=modalFrame('任务中心 · '+t.name,'名单、配置、控制、执行事实和通次穿透。暂停 / 终止不挂断在途电话。',dcc.entryButtons(t)+section('任务与配置',readOnly([['任务编号',esc(t.id)],['类型',human(t.type)],['状态',status(t.status)],['版本',esc(t.revision)],...taskFields(t.type).filter(f=>f.key!=='name').map(f=>[f.label,resourceValue(f,t[f.key])])]))+(operator()&&t.can_control!==false?`<div class="task-controls">${['start','pause','resume','terminate','copy'].map(action=>button(({start:'启动任务',pause:'暂停任务',resume:'继续任务',terminate:'终止任务',copy:'复制为草稿'})[action],'p-task-control',action==='terminate'?'danger small':'small',`data-id="${esc(t.id)}" data-task-action="${action}" ${validAction(action)?'':'disabled title="当前任务状态不可执行此动作"'}`)).join('')}${t.can_edit!==false?button('编辑配置','p-task-edit','small',`data-id="${esc(t.id)}"`):''}${admin()?button('删除未开始任务','p-task-delete','small',`data-id="${esc(t.id)}"`):''}${button('核对计划与执行规则','p-task-evaluate','small',`data-id="${esc(t.id)}" ${['completed','terminated'].includes(t.status)?'disabled':''}`)}</div>`:'')+section('本轮执行口径',readOnly([['有效名单',esc(t.execution_summary?.effective??t.total)],['本轮执行已结束',esc(t.execution_summary?.completed??t.completed)],['尚未结束 / 待核',esc(t.execution_summary?.pending??'—')],['跳过重复',esc(t.execution_summary?.skipped??0)],['已解除关联',esc(t.execution_summary?.removed??0)],['本轮状态说明',esc(executionReason(t.pause_reason||''))]]))+section('已分配名单',table([{key:'name',label:'姓名'},{key:'phone',label:'号码'},{label:'状态',render:r=>status(r.status)},{key:'followup_count',label:'跟进次数'},{label:'档案',render:r=>link('查看档案','p-customer-detail',r.id)}],customers))+section('通次事实',callTable(calls))+section('配置记录',table([{key:'id',label:'配置编号'},{label:'状态',render:r=>status(r.status)},{key:'message',label:'说明'}],config_records))+(operator()&&t.can_control!==false?section('显式本地模拟执行',`<div class="info-banner amber">只有运行中的任务可执行。每次请求写入同源通次事实，不真实拨号。预外呼接通将分配在线空闲坐席，坐席必须另行接听和保存话后处理。</div><form data-form="p-task-simulate" id="p-simulate-form"><div class="form-grid">${field('模拟结果',select('outcome',m.simulate?.outcome||'connected',[{value:'connected',label:'接通（分配实际可用坐席）'},{value:'unanswered',label:'未接通'},{value:'failed',label:'失败'}],'请选择'))}${field('执行条数',`<input name="count" type="number" min="1" max="100" value="${esc(m.simulate?.count??1)}" required>`)}</div><button class="btn primary" type="submit" ${t.status==='running'?'':'disabled title="请先启动任务"'}>明确执行一次本地模拟</button></form>`):''),`${button('关闭任务','p-close')}${operator()?button('去批次选择名单','p-task-to-batches','soft'):''}`);
  }
  async function saveTask(asDraft=false) {
    const m=modal;if(m.busy)return;const body={...clone(m.values),save_as_draft:asDraft};taskFields(m.values.type).filter(f=>f.type==='number').forEach(f=>body[f.key]=Number(body[f.key]));if(!m.creating)body.revision=m.row.revision;
    const grant=m.row.execution_cleanup_confirmation||{},reasons=[];
    if(body.retry_today!=='none' && (body.retry_today!==m.row.retry_today || grant.retry_today!==body.retry_today))reasons.push('跨日解除对应待呼/待重呼名单的任务关联；原始客户与历史通次保留');
    if(body.type==='ivr' && body.duplicate_policy!=='keep' && (body.duplicate_policy!==m.row.duplicate_policy || grant.duplicate_policy!==body.duplicate_policy))reasons.push('按选定范围跳过未执行的重复行；跳过不是业务完成');
    if(body.force_end && (!m.row.force_end || body.stop_at!==m.row.stop_at || !grant.force_end))reasons.push('到结束时刻强制终止任务且不可重开；在途电话与话后处理不挂断');
    if(reasons.length){if(!await confirmDialog('确认危险执行配置？',reasons.join('；')+'。只保存配置，之后须明确核对计划或模拟执行才应用，不自动拨号。','确认保存这些配置',true))return;if(modal!==m)return;body.confirm_cleanup=true;}
    try{m.busy=true;renderModal();const result=await(m.creating?post(P+'/tasks',body):put(P+'/tasks/'+encodeURIComponent(m.row.id),body));await close(true);await load(state.route);await taskDetail(result.task?.id||result.id||m.row.id);toast('任务配置已持久化保存');}catch(e){showError(e);}finally{m.busy=false;if(modal===m)renderModal();}
  }
  function renderInboundSimulator() {
    const m=modal,v=m.values;
    $('#platform-root').innerHTML=modalFrame('显式模拟来电','按当前已启用规则路由；不会拨打真实电话。',`<form data-form="p-inbound-simulate" id="p-inbound-form"><div class="form-grid">${field('接入号码',`<select name="number_id" data-p-field="number_id" required><option value="">请选择</option>${lookups('numbers').map(n=>`<option value="${esc(n.id)}" ${v.number_id===n.id?'selected':''}>${esc(n.name)} ${esc(n.phone||'')}</option>`).join('')}</select>`)}${field('来电客户姓名',input('name',v.name,'可选','data-p-field="name"'))}${field('来电号码',input('phone',v.phone,'输入模拟来电号码','data-p-field="phone" required'))}${field('模拟结果',`<select name="outcome" data-p-field="outcome">${['connected','timeout','abandoned'].map(x=>`<option value="${x}" ${v.outcome===x?'selected':''}>${human(x)}</option>`).join('')}</select>`)}</div></form>${m.result?section('本次路由反馈',`${m.result.call?.id?link('打开实际通次','p-call-detail',m.result.call.id):''}${json(m.result)}`):''}`,`${button('取消','p-close')}<button class="btn primary" type="submit" form="p-inbound-form">明确模拟一次来电</button>`);
  }

  async function ivrList(filters={},pageNumber=1) {
    const data=await get(P+'/resources/ivr-flows?'+queryString({...filters,page:pageNumber,page_size:10}));openModal({type:'ivr-list',data,filters:{...filters},draft:{...filters},page:pageNumber});
  }
  function renderIvrList() {
    const m=modal,f=m.draft,total=Number(m.data.total||0),pages=Math.max(1,Math.ceil(total/10));
    $('#platform-root').innerHTML=modalFrame('语音流程管理','受限本地节点，不执行脚本代码；列表、维护和导出均由服务器持久化。',`<form class="filter-bar" data-form="p-ivr-filter">${field('流程名称',input('q',f.q,'输入名称'))}${field('启用状态',select('enabled',f.enabled,[{value:'true',label:'已启用'},{value:'false',label:'已停用'}]))}<button class="btn primary" type="submit">查询</button></form>${table(resourceColumns('ivr-flows'),m.data.items)}<div class="pagination"><span>共 ${total} 条</span><div class="pagination-controls"><button data-action="p-ivr-page" data-page="${m.page-1}" ${m.page<=1?'disabled':''}>‹</button><span>${m.page} / ${pages}</span><button data-action="p-ivr-page" data-page="${m.page+1}" ${m.page>=pages?'disabled':''}>›</button></div></div>`,`${permitted('ivr-flows','create')?button('新建语音流程','p-resource-new','primary','data-kind="ivr-flows"'):''}${exportButton('ivr-flows')}${button('关闭','p-close')}`);
  }

  async function callDetail(id) { const data=await get(P+'/call-records/'+encodeURIComponent(id));openModal({type:'call',data}); }
  function renderCallDetail() {
    const raw=modal.data,r=raw.call||raw,snapshot=r.snapshot||raw.snapshot||r.core?.snapshot||{},values=r.values||raw.values||r.core?.values||{},media=r.media||raw.media||{};
    const fields=arr(snapshot.fields).filter(x=>x.visible!==false).sort((a,b)=>(a.order||0)-(b.order||0));
    $('#platform-root').innerHTML=modalFrame('通次详情 · '+(r.customer_name||r.phone||r.id),'只读固定通次事实；未保存的业务字段明确标识，不从后续配置补值。',section('通话事实',readOnly([['通次编号',esc(r.id||r.call_id)],['客户',esc(r.customer_name||r.name||'—')],['号码',esc(r.phone)],['方向 / 类型',esc(human(r.direction))+' / '+esc(human(r.call_type||r.type))],['结果',status(r.result||r.outcome||(r.answered?'connected':'unanswered'))],['坐席',esc(r.agent_name||lookupName('agents',r.agent_id))],['任务',r.task_id?link(r.task_name||r.task_id,'p-task-detail',r.task_id):'无'],['开始时间',date(r.started_at||r.created_at)],['结束时间',date(r.ended_at)],['排队秒数',esc(r.queue_seconds??r.queue_duration_seconds??'—')],['通话秒数',esc(r.duration_seconds??'—')],['业务保存状态',r.business_saved||r.saved||r.saved_at||r.record?'已保存本通业务表单':'未保存业务表单'],['处理结果',esc(human(r.business_result||r.handling_result))],['坐席标注',esc(r.agent_call_status?.description||'—')],['备注',esc(r.note||'未填写'),true]]))+section('本通字段快照',`${!r.business_saved&&!r.saved&&!r.saved_at&&!r.record?'<div class="info-banner amber">以下为本通尚未提交的草稿/当前值，不代表已保存业务结果；未从其他通次补值。</div>':''}`+(fields.length?readOnly(fields.map(f=>[f.label,ctx.savedValue(values[f.id]),true])):empty('本通无业务字段快照','不会用当前配置伪造历史数据。')))+section('导入资料',json(r.imported||raw.imported||snapshot.imported||{}))+section('录音与转写',`<div class="info-banner amber">真实外部录音和AI转写未接入。${esc(media.label||media.message||media.reason||r.recording_status||'本地模拟通话不会伪造录音或转写。')}</div>${media.synthetic===true&&localMediaUrl(media.url)?`<div class="synthetic-label">显著标识：合成音频样例（不是本通真实录音）</div><audio controls preload="none" src="${esc(localMediaUrl(media.url))}"></audio>${media.transcript?json(media.transcript):''}`:''}`)+section('错误与执行轨迹',json(r.errors||r.trace||raw.trace||[])),button('关闭通次','p-close'));
  }
  async function customerDetail(id) { const data=await get(P+'/customers/'+encodeURIComponent(id));openModal({type:'customer',data}); }
  function renderCustomerDetail() {
    const {customer:c,items=[],calls=[],batches=[]}=modal.data;
    $('#platform-root').innerHTML=modalFrame('客户档案 · '+(c.name||c.phone),'多批次原始名单与每通业务信息独立保存，不跨通次拼接意向。',section('客户概况',readOnly([['客户姓名',esc(c.name)],['客户号码',esc(c.phone)],['跟进状态',status(c.status)],['跟进次数',esc(c.followup_count??0)],['最近跟进',date(c.last_followup_at)],['批次数',esc(batches.length)]]))+section('所属批次',table([{label:'批次',render:r=>link(r.name||r.filename||r.id,'p-batch-detail',r.id)},{label:'导入时间',render:r=>date(r.created_at)}],batches))+section('原始名单与分配',table([{key:'name',label:'姓名'},{key:'phone',label:'号码'},{label:'归属坐席',render:r=>esc(lookupName('agents',r.agent_id||r.owner_id))},{label:'原始资料',render:r=>json(r.imported||{})}],items))+section('具体通次与业务结果',callTable(calls)),button('关闭档案','p-close'));
  }
  async function ledgerDetail(ledger,id) {
    let data;if(ledger==='config-records'){const p=page('sync-records');data=arr(p.data).find(r=>r.id===id);if(!data){const response=await get(P+'/config-records?q='+encodeURIComponent(id));data=arr(response).find(r=>r.id===id);}if(!data)throw new Error('配置记录不在当前授权范围。');}
    else data=await get(P+'/'+ledger+'/'+encodeURIComponent(id));openModal({type:'ledger',ledger,data});
  }
  function renderLedgerDetail() {
    const m=modal,r=m.data.issue||m.data.record||m.data,canRecheck=['issues','config-records'].includes(m.ledger);
    const refs=arr(r.references||r.refs);
    $('#platform-root').innerHTML=modalFrame(m.ledger==='audit'?'业务审计详情':m.ledger==='issues'?'通话数据异常详情':m.ledger==='resource-reference'?'资源引用阻挡':'本地配置记录详情','实际服务端记录与操作轨迹；不显示口令或生产凭据。',json(r)+(refs.length?section('可维护的引用',refs.map(ref=>`<div class="ref-row row"><span class="spacer">${esc(ref.name||ref.label||ref.kind)} · ${esc(ref.id)}</span>${schema(ref.kind)?link('查看引用','p-resource-detail',ref.id,`data-kind="${esc(ref.kind)}"`):''}</div>`).join('')):''),`${canRecheck&&operator()?button('显式本地核对','p-recheck-open','primary',`data-id="${esc(r.id)}" data-ledger="${m.ledger}"`):''}${button('关闭','p-close')}`);
  }
  async function recheckOpen(ledger,id) { let row;if(modal?.type==='ledger')row=modal.data.issue||modal.data.record||modal.data;else row=arr(page(activeRoute).data).find(r=>r.id===id);if(!row)throw new Error('未取得当前版本记录，请刷新后重试。');openModal({type:'recheck',ledger,row,scenario:'success'}); }
  async function exportCsv(dataset) {
    const f={...(dataset==='ivr-flows'&&modal?.type==='ivr-list'?modal.filters:page(activeRoute).filters)};if(activeRoute==='predictive-tasks')f.type='predictive';if(activeRoute==='ivr-tasks')f.type='ivr';
    const result=await post(P+'/export',{dataset,filters:f});const url=URL.createObjectURL(new Blob(['\uFEFF'+result.csv_text],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=result.filename||dataset+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('已下载服务端生成CSV，共 '+result.count+' 条（当前筛选全部合法对象）。');
  }
  async function action(node) {
    if(node.dataset.action?.startsWith('p-dcc-'))return dcc.action(node);
    if(node.dataset.action?.startsWith('p-nurture-'))return nurture.action(node);
    const a=node.dataset.action,id=node.dataset.id,kind=node.dataset.kind;
    if(a==='p-group'){opened.has(id)?opened.delete(id):opened.add(id);ctx.renderNavigation();return;}
    if(a==='p-close')return close();
    if(a==='p-refresh')return load(state.route);
    if(a==='p-page'){page(activeRoute).page=Number(node.dataset.page);return load(activeRoute);}
    if(a==='p-reset'){const p=page(activeRoute);p.filters={};p.draft={};p.page=1;return load(activeRoute);}
    if(a==='p-export')return exportCsv(node.dataset.dataset);

    if(a==='p-account-lookup'){
      const m=modal,mobile=String(m?.values?.mobile||'').trim();if(m?.kind!=='accounts'||!m.creating)return;
      if(!/^1\d{10}$/.test(mobile)){showError(new Error('请先输入11位手机号再查询。'));return;}
      const result=await get(P+'/resources/accounts/lookup?'+queryString({mobile}));
      if(modal!==m||m.values.mobile!==mobile){toast('手机号已变化，旧查询结果未覆盖当前输入。','error');return;}
      m.mobileLookup=result;m.error='';m.errorDetails=null;renderModal();return;
    }
    if(a==='p-account-reuse'){
      const m=modal;if(!m?.mobileLookup?.can_join)return;
      if(!await confirmDialog('明确复用已有账号？','只把已有账号加入当前租户，不修改原用户名、名称、头像或密码。','确认复用并加入'))return;
      m.newAccountValues=clone(m.values);m.newAccountValues.password='';const account=m.mobileLookup.account;
      for(const key of ['username','name','mobile','avatar'])m.values[key]=account[key]||'';
      m.values.password='';m.values.reuse_existing=true;m.values.role=m.values.role==='SUPER'?'AGENT':m.values.role||'AGENT';m.values.tenant_ids=[state.session.tenant.id];
      if(hasMembershipForm())m.values.memberships=[{tenant_id:state.session.tenant.id,role:m.values.role,enabled:m.values.enabled!==false}];
      m.reuseConfirmed=true;renderModal();return;
    }
    if(a==='p-account-new-mode'){const m=modal;if(m?.newAccountValues)m.values=clone(m.newAccountValues);m.values.reuse_existing=false;m.reuseConfirmed=false;m.mobileLookup=null;renderModal();return;}
    if(a==='p-resource-new')return openResource(kind,null,true);
    if(a==='p-resource-edit'){if(dirty()&&!await close())return;return openResource(kind,id,true);}
    if(a==='p-resource-detail')return openResource(kind,id,false);
    if(a==='p-resource-toggle'||a==='p-resource-delete') { try{return await mutateResource(kind,id,a.endsWith('delete')?'delete':'toggle');}catch(e){if(e.details)openModal({type:'ledger',ledger:'resource-reference',data:{message:e.message,...e.details}});else throw e;return;} }
    if(a==='p-import-open'){const values={filename:'',category_id:'',csv_text:''};openModal({type:'import',values,initial:JSON.stringify(values)});return;}
    if(a==='p-import-commit')return commitImport();
    if(a==='p-batch-detail')return batchDetail(id);
    if(a==='p-batch-page'){modal.listPage=Number(node.dataset.page);renderModal();return;}
    if(a==='p-retry-add'){const policy=modal?.values?.retry_policy;if(policy?.mode!=='advanced')return;if(arr(policy.rounds).length>=1000){showError(new Error('最多1000轮等待配置。'));return;}policy.rounds.push({days:0,hours:0,minutes:1});renderModal();return;}
    if(a==='p-retry-remove'){const policy=modal?.values?.retry_policy;if(policy?.rounds)policy.rounds.splice(Number(node.dataset.index),1);renderModal();return;}
    if(a==='p-task-new')return openTaskEditor(null,node.dataset.type);
    if(a==='p-task-edit')return openTaskEditor(id);
    if(a==='p-task-detail')return taskDetail(id);
    if(a==='p-task-control'){
      const t=modal?.data?.task;if(!t)return;
      const command=node.dataset.taskAction,dangerousCopy=command==='copy'&&(t.retry_today!=='none'||t.duplicate_policy!=='keep'||t.force_end);
      const message=command==='copy'?'仅复制配置为新草稿，不复制名单、通次或受理历史。'+(dangerousCopy?'将一并复制跨日移除、去重或强制结束设置；后续明确检查时才应用，请确认这些执行规则。':''):'暂停和终止不会挂断在途电话；终止不可重开。操作由服务端核对版本和资源。';
      if(!await confirmDialog('确认'+node.textContent+'？',message,node.textContent,command==='terminate'||dangerousCopy))return;
      const result=await post(P+'/tasks/'+encodeURIComponent(id)+'/actions',{revision:t.revision,action:command,...(dangerousCopy?{confirm_cleanup:true}:{})});await load(state.route);await taskDetail(result.task?.id||result.id||id);toast(result.reason?executionReason(result.reason):'任务状态已持久化更新');return;
    }
    if(a==='p-task-evaluate'){
      const t=modal?.data?.task;if(!t)return;
      if(!await confirmDialog('核对当前计划与执行规则？','仅使用服务器当前时刻，按已确认配置检查计划开始/结束、跨日解除关联和去重。不真实拨号，不挂断在途电话或话后处理。','明确核对一次'))return;
      const result=await post(P+'/tasks/'+encodeURIComponent(id)+'/evaluate-schedule',{revision:t.revision,request_id:crypto.randomUUID(),confirmed:true});await load(state.route);await taskDetail(id);toast(executionReason(result.reason));return;
    }
    if(a==='p-task-delete'){const t=modal?.data?.task;if(!t)return;if(!await confirmDialog('删除未开始任务？','仅未开始且无执行事实的任务可删除；服务端重新核对。','确认删除',true))return;await remove(P+'/tasks/'+encodeURIComponent(id),{revision:t.revision});await close(true);await load(state.route);return;}
    if(a==='p-task-to-batches'){if(await close())return ctx.navigate('customer-tasks');return;}
    if(a==='p-inbound-open'){const values={number_id:'',phone:'',name:'',outcome:'connected'};openModal({type:'inbound',values,initial:JSON.stringify(values),request_id:crypto.randomUUID()});return;}
    if(a==='p-ivr-template'){if(modal?.type!=='resource-edit'||modal.kind!=='ivr-flows')return;modal.values.steps=[{id:'welcome',type:'play',text:'您好，这是本地合成语音提示。',next:'end'},{id:'end',type:'hangup'}];renderModal();return;}
    if(a==='p-ivr-list')return ivrList();
    if(a==='p-ivr-page')return ivrList(modal.filters,Number(node.dataset.page));
    if(a==='p-call-detail')return callDetail(id);
    if(a==='p-customer-detail')return customerDetail(id);
    if(a==='p-record-type'){const p=page(activeRoute);p.filters.type=node.dataset.type;p.draft.type=node.dataset.type;p.page=1;return load(activeRoute);}
    if(a==='p-report-business-row'){const p=page(activeRoute),filters=JSON.parse(decodeURIComponent(node.dataset.filters));p.filters={...p.filters,...filters};p.page=1;return load(activeRoute);}
    if(a==='p-report-row'){const p=page(activeRoute);p.filters[node.dataset.filter]=id;p.draft[node.dataset.filter]=id;p.filters.drill='calls';p.page=1;return load(activeRoute);}
    if(a==='p-report-drill'){const p=page(activeRoute);p.filters.drill=node.dataset.key;p.page=1;return load(activeRoute);}
    if(a==='p-report-undrill'){const p=page(activeRoute);delete p.filters.drill;delete p.filters.report_row_id;delete p.draft.drill;delete p.draft.report_row_id;p.page=1;return load(activeRoute);}
    if(a==='p-ledger-detail')return ledgerDetail(node.dataset.ledger,id);
    if(a==='p-recheck-open')return recheckOpen(node.dataset.ledger,id);
    if(a==='p-seats-refresh')return loadSeats();
    if(a==='p-recover-call'){await ctx.recoverCall();await loadSeats();return;}
    if(a==='p-presence'){await loadSeats(false);const row=seats.find(s=>(s.agent_id||s.id)===id);if(!row)throw new Error('请先刷新坐席状态。');await post(P+`/seats/${encodeURIComponent(id)}/presence`,{revision:row.revision,action:node.dataset.seatAction});await loadSeats();ctx.renderCallControls?.();toast('坐席状态已更新（本地模拟）');return;}
    if(a==='p-rotate'){const row=modal.row;if(!await confirmDialog('轮换非生产演示凭据？','新凭据仅当前一次展示，不写日志和历史明文；不是生产鉴权。','生成一次性展示'))return;const result=await post(P+`/resources/applications/${encodeURIComponent(id)}/rotate-demo-credential`,{revision:row.revision});openModal({type:'credential',value:result,row});return;}
    if(a==='p-credential-copy'){await navigator.clipboard.writeText(modal.value.demo_credential||modal.value.credential||modal.value.secret||'');toast('已复制非生产演示凭据');}
  }
  async function submit(form,values,submitter) {
    if(form.dataset.form?.startsWith('p-dcc-'))return dcc.submit(form,values);
    const a=form.dataset.form,m=modal;
    if(a==='p-filter'){const p=page(activeRoute);p.draft={...values};p.filters={...p.filters,...values};delete p.filters.drill;delete p.filters.report_row_id;p.page=1;return load(activeRoute);}
    if(a==='p-ivr-filter')return ivrList(values);
    if(a==='p-batch-filter'){m.listQ=values.batch_q||'';m.listPage=1;renderModal();return;}
    if(a==='p-resource-save')return saveResource();
    if(a==='p-import-preview')return previewImport();
    if(a==='p-task-save')return saveTask(submitter?.dataset.saveDraft==='true');
    if(a==='p-batch-assign'){
      if(!m.selected.size){showError(new Error('请明确选择客户，空集合不会隐式全量。'));return;}
      if(values.mode==='predictive'&&values.task_id){const current=await get(P+'/tasks/'+encodeURIComponent(values.task_id)),task=current.task||current;if(modal!==m)return;if(dcc.managed(task)){if(task.import_source==='api'){showError(new Error('该DCC任务为API锁定来源，禁止旧批次分配。请到任务中心「本次API模拟导入」明确提供应用、线索、号码与priority。'));return;}const selected=arr(m.data.items).filter(row=>m.selected.has(row.id));await dcc.openImport(task,selected,async result=>{arr(result.items).forEach(row=>{const source=row.original_data?.source_customer_id;if(source)m.selected.delete(source);});renderModal();});return;}}
      if(!await confirmDialog('分配已选客户？',`只分配选中的 ${m.selected.size} 条客户，不删除历史。`,'确认分配'))return;
      try{m.busy=true;renderModal();const result=await post(P+'/batches/'+encodeURIComponent(m.data.batch.id)+'/assign',{revision:m.data.batch.revision,customer_ids:[...m.selected],...values});await batchDetail(m.data.batch.id);await load(state.route);toast('已分配 '+result.assigned_count+' 条客户');}catch(e){showError(e);}finally{m.busy=false;if(modal===m)renderModal();}return;
    }
    if(a==='p-task-simulate'){
      if(!await confirmDialog('明确执行本地模拟？','将创建持久化通次事实，不真实拨号；接通的人工通话需坐席接听并完成话后保存。','执行一次模拟'))return;
      const t=m.data.task;m.simulate={...values};const signature=JSON.stringify({outcome:values.outcome,count:Number(values.count)});if(m.requestSignature!==signature){m.request_id=crypto.randomUUID();m.requestSignature=signature;}m.request_id ||= crypto.randomUUID();try{m.busy=true;renderModal();const result=await post(P+'/tasks/'+encodeURIComponent(t.id)+'/simulate',{revision:t.revision,request_id:m.request_id,outcome:values.outcome,count:Number(values.count)});await taskDetail(t.id);await load(state.route);toast(result.created_count?'本次已形成 '+result.created_count+' 条本地模拟通次事实':executionReason(result.reason));}catch(e){showError(e);}finally{m.busy=false;if(modal===m)renderModal();}return;
    }
    if(a==='p-inbound-simulate'){
      if(!await confirmDialog('明确模拟一次来电？','按当前规则形成路由和通次事实，不拨打真实电话。','模拟来电'))return;
      try{m.busy=true;renderModal();m.result=await post(P+'/inbound/simulate',{...clone(m.values),request_id:m.request_id});m.initial=JSON.stringify(m.values);m.request_id=crypto.randomUUID();m.error='';m.errorDetails=null;toast('本次来电模拟已由服务端处理，请核对路由反馈');}catch(e){showError(e);}finally{m.busy=false;renderModal();}return;
    }
    if(a==='p-recheck'){try{await post(P+'/'+m.ledger+'/'+encodeURIComponent(m.row.id)+'/recheck',{revision:m.row.revision,scenario:values.scenario});await close(true);await load(state.route);toast('本地核对结果与轨迹已持久化');}catch(e){showError(e);}return;}
  }
  function change(t) {
    if(dcc.change(t))return;
    const m=modal;
    if(t.closest('[data-form="p-ivr-filter"]')&&m&&t.name){m.draft[t.name]=t.value;return;}
    if(t.closest('[data-form="p-filter"]')&&t.name){
      const p=page(activeRoute);p.draft[t.name]=t.value;
      if(reportViews[activeRoute] && t.name==='period' && t.value!=='custom'){
        p.draft.from='';p.draft.to='';for(const name of ['from','to']){const control=t.form?.elements.namedItem(name);if(control)control.value='';}
      }
      if(reportViews[activeRoute] && ['from','to'].includes(t.name) && t.value){p.draft.period='custom';const control=t.form?.elements.namedItem('period');if(control)control.value='custom';}
      return;
    }
    if(t.matches('[data-retry]')&&m?.type==='task-edit'){const key=t.dataset.retry;if(key==='mode'){if(t.value==='advanced')m.values.retry_policy=m.retryBackup||{version:1,mode:'advanced',time_type:'last',codes:[],rounds:[{days:0,hours:0,minutes:1}]};else{if(m.values.retry_policy?.mode==='advanced')m.retryBackup=clone(m.values.retry_policy);m.values.retry_policy={version:1,mode:'unset'};}}else m.values.retry_policy[key]=t.value;renderModal();return;}
    if(t.matches('[data-retry-code]')&&m?.type==='task-edit'){const set=new Set(arr(m.values.retry_policy.codes)),code=Number(t.dataset.retryCode);t.checked?set.add(code):set.delete(code);m.values.retry_policy.codes=[...set];return;}
    if(t.matches('[data-retry-round]')&&m?.type==='task-edit'){m.values.retry_policy.rounds[Number(t.dataset.retryRound)][t.dataset.retryPart]=t.value===''?'':Number(t.value);return;}
    if(t.matches('[data-p-field]')&&m?.values){m.values[t.dataset.pField]=t.type==='checkbox'?t.checked:t.value;if(m.type==='inbound')m.request_id=crypto.randomUUID();if(m.type==='import'&&m.preview)m.previewStale=true;if(m.reuseConfirmed&&t.dataset.pField==='enabled'&&hasMembershipForm()){const member=arr(m.values.memberships).find(r=>r.tenant_id===state.session.tenant?.id);if(member)member.enabled=!!m.values.enabled;}if(m.kind==='accounts'&&t.dataset.pField==='mobile'&&!m.reuseConfirmed)m.mobileLookup=null;if(m.kind==='accounts'&&t.dataset.pField==='role')renderModal();return;}
    if(t.matches('[data-p-multi]')&&m?.values){const key=t.dataset.pMulti,set=new Set(arr(m.values[key]));t.checked?set.add(t.value):set.delete(t.value);m.values[key]=[...set];if(key==='skill_ids'){m.values.skill_levels=Object.fromEntries([...set].map(id=>[id,m.values.skill_levels?.[id]??5]));renderModal();}return;}
    if(t.matches('[data-weekday]')&&m?.values){const days=new Set(arr(m.values.weekdays));t.checked?days.add(Number(t.dataset.weekday)):days.delete(Number(t.dataset.weekday));m.values.weekdays=[...days].sort();return;}
    if(t.matches('[data-skill-level]')&&m?.values){m.values.skill_levels ||= {};m.values.skill_levels[t.dataset.skillLevel]=Number(t.value);return;}
    if(t.matches('[data-membership]')&&m?.values){const id=t.dataset.tenant,rows=arr(m.values.memberships),i=rows.findIndex(r=>r.tenant_id===id);if(t.dataset.membership==='include'){if(t.checked&&i<0)rows.push({tenant_id:id,role:'AGENT',enabled:true});if(!t.checked&&i>=0)rows.splice(i,1);}else if(i>=0)rows[i][t.dataset.membership]=t.type==='checkbox'?t.checked:t.value;m.values.memberships=rows;m.values.tenant_ids=rows.map(r=>r.tenant_id);if(!isSuper()||m.reuseConfirmed){const current=rows.find(r=>r.tenant_id===state.session.tenant?.id);if(current)m.values.enabled=current.enabled;}renderModal();return;}
    if(t.matches('[data-import-partial]')&&m){m.allowPartial=t.checked;renderModal();return;}
    if(t.matches('[data-avatar-file]')&&m?.kind==='accounts'){const file=t.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size>512*1024){showError(new Error('请选择512KB以内的PNG/JPEG/WebP/GIF本地图片，不请求外部图片地址。'));return;}const reader=new FileReader();reader.onload=()=>{if(modal!==m)return;m.values.avatar=String(reader.result);renderModal();};reader.onerror=()=>showError(new Error('本地头像读取失败，请保留表单输入并重试。'));reader.readAsDataURL(file);return;}
    if(t.matches('[data-import-file]')&&m){const f=t.files?.[0];if(!f)return;if(f.size>1024*1024){showError(new Error('文件超过1MB，请缩减至2000位客户以内并重试。'));return;}f.text().then(value=>{if(modal!==m)return;m.values.csv_text=value;m.values.filename=f.name;m.previewStale=!!m.preview;renderModal();}).catch(showError);return;}
    if(t.matches('[data-batch-page-all]')&&m){const filtered=arr(m.data.items).filter(r=>!m.listQ||`${r.name} ${r.phone}`.toLowerCase().includes(m.listQ.toLowerCase())).slice((m.listPage-1)*50,m.listPage*50);filtered.forEach(r=>t.checked?m.selected.add(r.id):m.selected.delete(r.id));renderModal();return;}
    if(t.matches('[data-batch-select]')&&m){t.checked?m.selected.add(t.dataset.batchSelect):m.selected.delete(t.dataset.batchSelect);renderModal();return;}
    if(t.matches('[data-batch-all]')&&m){m.selected=t.checked?new Set(arr(m.data.items).map(r=>r.id)):new Set();renderModal();return;}
    if(t.matches('[data-assign]')&&m){m.assign[t.dataset.assign]=t.value;renderModal();return;}
    if(t.closest('[data-form="p-batch-assign"]')&&m){m.assign[t.name]=t.value;return;}
    if(t.closest('[data-form="p-task-simulate"]')&&m){m.simulate ||= {};m.simulate[t.name]=t.value;return;}
    if(t.closest('[data-form="p-recheck"]')&&m)m.scenario=t.value;
  }
  function reset() { dcc.reset();cache.clear();modal=null;seats=[];activeRoute='';sequence++;renderModal(); }
  return {has,allowed,title,navigation,breadcrumb,load,render,action,submit,change,dirty,close,beforeNavigate,seatPanel,callControls,loadSeats,reset,modalOpen:()=>!!modal||dcc.isOpen()};
}
