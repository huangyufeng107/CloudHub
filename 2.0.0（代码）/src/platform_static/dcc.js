import { get, post, queryString } from './api.js';

/* DCC has a separate server ledger. It is never reconstructed from call-save,
   browser storage, or the retired RepeatPredictive path. */
export function createDcc(ctx) {
  const { $, $$, esc, icon, button, chip, date, field, input, section, readOnly, empty, toast, confirmDialog, state } = ctx;
  const arr = v => Array.isArray(v) ? v : v?.items || [];
  const clone = v => structuredClone(v);
  const json = v => `<pre class="json-view">${esc(JSON.stringify(v ?? {},null,2))}</pre>`;
  const text = v => v === null || v === undefined || v === '' ? '—' : String(v);
  const names = { pending:'等待明确提交',accepted:'导入已受理',rejected:'导入明确拒绝',unknown:'结果待确认',submitted:'已发出提交',pending_review:'待核对',not_observed:'未观察到通话',in_flight:'在途',ringing:'振铃',connected:'已接通',ended:'已结束',none:'无',success:'本地模拟成功',error:'本地模拟失败',queued:'等待自动类补提交',manual_required:'需人工补提交',automatic:'自动类',manual:'人工类',failed:'失败',completed:'已完成',terminated:'已终止',deleted:'已删除',dispatching:'请求处理中',main:'主批次',child:'子批次',last:'最后一轮',not_last:'非最后一轮',confirmed:'已确认',not_short:'非秒挂',answered:'接通',not_answered:'未接通',call:'通话结果',no_cdr_failure:'无话单失败',sip_update:'SIP晚更新' };
  const human = v => names[v] || text(v);
  const status = v => chip(human(v), ['accepted','success','completed'].includes(v)?'green':['rejected','error','failed'].includes(v)?'red':'amber');
  const actionNames = {submit:'明确提交供应商',reconcile:'核对原提交/删除结果',result:'记录本地结果证据',retry:'失败补提交',delete:'删除本供应商批次号码',callback:'核对/补送本地回传',evaluate:'明确推进到期自动类补提交','reconcile-delete':'核对原删除结果'};
  const P = '/platform/tasks/';
  const endpoint = task => P+encodeURIComponent(task.id);
  let modal = null, sequence = 0, rulesByTask=new Map();
  const root = () => $('#dcc-root');
  const lookups = kind => arr(state.platform?.lookups?.[kind]);
  function isOpen() { return !!modal; }
  function dirty() { return !!modal&&(!!modal.busy||modal.type==='import'&&JSON.stringify(modal.values)!==modal.initial||['action','settings'].includes(modal.type)&&JSON.stringify(modal.values)!==modal.initial); }
  function frame(title,subtitle,body,foot='') {
    return `<div class="overlay dcc-overlay"><section class="drawer wide dcc-drawer" role="dialog" aria-modal="true" aria-labelledby="dcc-title"><header class="drawer-header"><div><h2 id="dcc-title">${esc(title)}</h2><p>${esc(subtitle)}</p></div><button type="button" class="close" data-action="p-dcc-close" aria-label="关闭DCC界面">${icon('close')}</button></header><div class="drawer-body">${modal.loading?'<div class="page-progress" role="status"><span class="spinner"></span>正在读取服务器DCC流水…</div>':''}${body}<div id="dcc-error" class="inline-error" role="alert" tabindex="-1">${esc(modal.error||'')}${modal.errorDetails?json(modal.errorDetails):''}</div></div><footer class="drawer-footer">${foot||button('关闭','p-dcc-close')}</footer></section></div>`;
  }
  function render() {
    if(!modal){if(root())root().innerHTML='';document.body.style.overflow=ctx.parentOpen?.()||state.drawer?'hidden':'';return;}
    document.body.style.overflow='hidden';
    if(modal.type==='ledger')renderLedger();
    else if(modal.type==='import')renderImport();
    else if(modal.type==='record')renderRecord();
    else if(modal.type==='action')renderAction();
    else if(modal.type==='settings')renderSettings();
    else root().innerHTML=frame('正在读取DCC任务','只读取同源服务端数据，未发写请求。','');
    if(modal.committed)$$('input,select,textarea',root()).forEach(n=>n.disabled=true);
    if(modal.busy) $$('input,select,textarea,button',root()).forEach(n=>n.disabled=true);
  }
  function error(e) {if(!modal){toast(e.message,'error');return;}modal.error=e.message;modal.errorDetails=e.details;const node=$('#dcc-error');if(node){node.innerHTML=esc(e.message)+(e.details?json(e.details):'');node.focus();node.scrollIntoView({block:'nearest'});}}
  async function close(force=false) {
    if(!modal)return true;
    if(!force&&modal.busy){toast('DCC请求正在执行，请等待服务端确认，不能重复提交。','error');return false;}
    if(!force&&dirty()&&!await confirmDialog('关闭未提交的DCC表单？','当前编辑尚未写入服务端；关闭会放弃本次输入，原始客户历史不会被覆盖。','放弃本次输入',true))return false;
    modal=null;sequence++;render();return true;
  }
  function reset(){modal=null;sequence++;rulesByTask.clear();render();}
  async function taskCurrent(id) {const data=await get(P+encodeURIComponent(id));return data.task||data;}
  function managed(task) {return task?.type==='predictive'&&task?.dcc_managed===true;}
  function entryButtons(task) {
    if(!managed(task))return '';
    return `<section class="form-section dcc-entry"><div class="section-heading"><h3>本版DCC · 客户与处理记录</h3></div><div class="info-banner">本地入库 ≠ 供应商已受理。新记录等待明确提交；结果待确认时只核对原请求，不重复提交。客户通次、受理流水、11类失败补提交分别保留。</div><div class="actions">${button('客户与处理记录','p-dcc-open','primary',`data-task-id="${esc(task.id)}" data-tab="customers"`)}${button(task.import_source==='api'?'本次API模拟导入':'本次手工导入','p-dcc-import-open','soft',`data-task-id="${esc(task.id)}"`)}${button('失败处理','p-dcc-open','',`data-task-id="${esc(task.id)}" data-tab="failures"`)}</div></section>`;
  }
  async function open(taskOrId,tab='customers',filters={},page=1) {
    const taskId=typeof taskOrId==='string'?taskOrId:taskOrId.id,existing=modal?.type==='ledger'&&modal.task.id===taskId?modal:null;
    const owner=existing||{type:'loading',task:typeof taskOrId==='object'?taskOrId:{id:taskId},loading:true,error:''},stamp=++sequence;modal=owner;
    owner.loading=true;owner.error='';render();
    try{
      const task=typeof taskOrId==='string'?await taskCurrent(taskOrId):taskOrId;if(stamp!==sequence||modal!==owner)return;
      if(!managed(task))throw new Error('此任务不是本版DCC管理任务，不自动迁移旧模型。');
      Object.assign(owner,{type:'ledger',task,tab,filters:{...filters},draft:{...filters},page});render();
      const data=await get(endpoint(task)+'/dcc-records?'+queryString({...filters,...(tab==='failures'?{view:'failures'}:{}),page,page_size:10}));
      if(stamp!==sequence||modal!==owner)return;owner.data=data;owner.stale=false;if(data.task_revision)owner.task.revision=data.task_revision;rulesByTask.set(task.id,data.rules||{});
    }catch(e){if(stamp===sequence&&modal===owner){owner.stale=!!owner.data;error(e);}}
    finally{if(stamp===sequence&&modal===owner){owner.loading=false;render();}}
  }
  function filterControl(name,value,options) {return `<select name="${esc(name)}"><option value="">全部</option>${options.map(v=>`<option value="${esc(v.value??v)}" ${String(value??'')===String(v.value??v)?'selected':''}>${esc(v.label??human(v))}</option>`).join('')}</select>`;}
  function table(columns,rows,message='暂无DCC记录') {
    if(!arr(rows).length)return empty(message,'通过本次任务导入建立服务器记录；不会从旧call-save或客户端存储拼造流水。');
    return `<div class="table-scroll"><table><thead><tr>${columns.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${arr(rows).map(r=>`<tr>${columns.map(c=>`<td>${c.render?c.render(r):esc(text(r[c.key]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const link=(label,action,id,extra='')=>`<button type="button" class="text-btn" data-action="${action}" data-id="${esc(id)}" ${extra}>${esc(label)}</button>`;
  function allowedActions(record) {
    const source=record.allowed_actions;
    if(Array.isArray(source))return source.map(a=>typeof a==='string'?{key:a,allowed:true}:({key:a.action||a.key,allowed:a.allowed!==false,reason:a.reason}));
    if(source&&typeof source==='object')return Object.entries(source).map(([key,value])=>({key,allowed:typeof value==='boolean'?value:value?.allowed===true,reason:typeof value==='object'?value.reason:''}));
    return [];
  }
  function actionsHtml(record,small=false) {
    const actions=allowedActions(record),reasons=record.reasons||record.action_reasons||{};
    if(!record.allowed_actions)return '<span class="hint">可操作项等待服务端核验，不推断按钮</span>';
    return `<div class="table-actions dcc-record-actions">${actions.filter(a=>actionNames[a.key]).map(a=>button(actionNames[a.key],'p-dcc-action-open',small?'small':'',`data-id="${esc(record.id)}" data-operation="${esc(a.key)}" ${a.allowed?'':`disabled title="${esc(a.reason||reasons[a.key]||'服务端当前不允许此操作')}"`}`)).join('')}</div>${!small&&Object.keys(reasons).length?`<div class="dcc-reasons">${Object.entries(reasons).map(([key,value])=>value?`<p><b>${esc(actionNames[key]||key)}</b>：${esc(typeof value==='object'?value.reason||JSON.stringify(value):value)}</p>`:'').join('')}</div>`:''}`;
  }
  function summaryLabel(key){return ({total:'记录总数',saved:'本地入库',calls:'实际结果证据条数',short_hangups:'秒挂只记录',pending:'待提交 / 结果待核',accepted:'已受理',rejected:'导入失败',unknown:'结果待核',failed:'失败记录',short_hangup:'秒挂只记录',retry_pending:'补提交待核',retry_queued:'自动类等待',manual_required:'人工处理',attempts:'失败补提交次数',deliveries:'回传流水',deleted:'供应商已删',imported:'本地入库'})[key]||key;}
  function renderLedger() {
    const m=modal,data=m.data||{},f=m.draft,total=Number(data.total||0),pages=Math.max(1,Math.ceil(total/Number(data.page_size||10))),summary=data.summary||{};
    const registry=data.filters||{};
    const filters=[['import_state','受理状态',registry.import_state||['pending','accepted','rejected','unknown']],['call_state','通话状态',registry.call_state||['not_observed','in_flight','ended']]];
    root().innerHTML=frame('DCC · '+m.task.name,'服务器持久化流水 · 来源 '+(m.task.import_source==='api'?'业务系统接口（本地模拟）':'手工导入')+' · 不使用旧再次联系路径',`${m.stale?'<div class="error-banner">当前筛选读取失败，下表保留上次成功结果；新筛选输入未丢失，请明确重试刷新。</div>':''}<div class="dcc-scope row"><b>${esc(m.task.name)}</b>${chip(m.task.import_source==='api'?'API来源锁定':'手工来源锁定','blue')}<span class="mono">${esc(m.task.id)}</span></div><div class="tabs"><button type="button" class="tab ${m.tab==='customers'?'active':''}" data-action="p-dcc-tab" data-tab="customers">客户与处理记录</button><button type="button" class="tab ${m.tab==='failures'?'active':''}" data-action="p-dcc-tab" data-tab="failures">失败处理</button></div>${m.tab==='failures'?'<div class="info-banner amber">3类自动原因等待至少120秒、另8类需人工明确操作；首次以外人工与自动共享最多2次。秒挂、已接通、在途、冲突或原提交待核均不得盲目重拨。此处仅显式推进本地模拟，无后台拨号计时器。</div>':'<div class="info-banner">导入后只建立本地待提交记录。只有供应商精确1/1/0并返回fileId才标记已受理；pending/unknown只核对原提交，不重复提交。</div>'}<div class="stats platform-stats">${Object.entries(summary).filter(([,v])=>['number','string'].includes(typeof v)).map(([key,value])=>`<article class="stat-card"><div><label>${esc(summaryLabel(key))}</label><strong>${esc(value)}</strong></div></article>`).join('')}</div><form data-form="p-dcc-filter" class="filter-bar">${field('客户 / 号码 / 单号',input('q',f.q,'输入服务器检索条件'))}${filters.map(([key,label,options])=>field(label,filterControl(key,f[key],arr(options)))).join('')}${field('失败原因',input('failure_reason',f.failure_reason,'精确原因或留空'))}<button class="btn primary" type="submit">查询DCC流水</button>${button('重置','p-dcc-filter-reset')}</form>${m.feedback?section('本次显式推进服务端反馈',json(m.feedback)):''}${table([{label:'客户 / 原始号码',render:r=>`${link(r.name||r.phone,'p-dcc-record',r.id)}<small class="subtext mono">${esc(r.phone)}</small>`},{label:'业务关联',render:r=>`<strong>${esc(r.lead_code)}</strong><small class="subtext">外部单据：${esc(text(r.external_document_id))}</small><small class="subtext">优先级：${esc(text(r.priority_raw??r.priority))} · R：${esc(text(r.R))}</small>`},{label:'本次批次',render:r=>`${esc(r.batch_name||r.batch_id)}<small class="subtext">${esc(human(r.batch_kind))} · ${esc(r.batch_id)}</small>`},{label:'受理 / 通话',render:r=>`${status(r.import_state)}<small class="subtext">${esc(human(r.call_state))}${r.short_hangup===true?' · 秒挂（只记录）':''}</small>`},{label:'失败 / 待核',render:r=>`${esc(r.failure_reason||r.results?.at(-1)?.failure_reason||r.import_reason||'—')}<small class="subtext">${esc(arr(r.review_reasons).join('；')||r.retry_reason||'')}</small>`},{label:'最近更新',render:r=>date(r.updated_at)},{label:'服务器可用操作',render:r=>`${link('详情 / 全流水','p-dcc-record',r.id)}${actionsHtml(r,true)}`}],data.items)}<div class="pagination"><span>共 ${total} 条 · 当前第 ${m.page} 页</span><div class="pagination-controls"><button data-action="p-dcc-page" data-page="${m.page-1}" ${m.page<=1?'disabled':''}>‹</button><span>${m.page} / ${pages}</span><button data-action="p-dcc-page" data-page="${m.page+1}" ${m.page>=pages?'disabled':''}>›</button></div></div>`,`${button('关闭','p-dcc-close')}${button('本次任务导入','p-dcc-import-open','primary',`data-task-id="${esc(m.task.id)}"`)}${button('失败补提交前提确认','p-dcc-settings-open','soft')}${button('刷新流水','p-dcc-refresh')}`);
  }
  async function recordDetail(task,id) {
    const owner=modal||{type:'loading',task,error:''},stamp=++sequence;modal=owner;owner.loading=true;render();
    try{const data=await get(endpoint(task)+'/dcc-records/'+encodeURIComponent(id));if(stamp!==sequence||modal!==owner)return;const record=data.record||data;modal={type:'record',task,data,record,error:''};render();}
    catch(e){if(stamp===sequence&&modal===owner){owner.loading=false;error(e);render();}}
  }
  function renderRecord() {
    const m=modal,r=m.record,d=m.data;
    root().innerHTML=frame('DCC客户与处理记录 · '+(r.name||r.phone),'只读服务器实际流水；本地模拟，未发送供应商或外部回调网络。',section('业务关联与受理',readOnly([['DCC记录',esc(r.id)],['客户 / 原号码',esc(r.name)+' / '+esc(r.phone)],['线索编码',esc(r.lead_code)],['外部单据号',esc(text(r.external_document_id))],['原始priority',esc(text(r.priority_raw??r.priority))],['R原始标量',esc(text(r.R))],['本次批次',esc(r.batch_id)],['根批次',esc(r.root_batch_id)],['供应商任务标识',esc(r.supplier_task_id)],['初次供应商fileId',esc(r.supplier_file_id||'尚未取得')],['当前尝试fileId',esc(r.current_file_id||'尚未取得')],['受理状态',status(r.import_state)],['通话状态',status(r.call_state)],['秒挂判定',r.short_hangup===true?'已确认秒挂，只记录不重呼':esc(human(r.short_hangup_state))],['记录版本',esc(r.revision)],['当前原因',esc(arr(r.review_reasons).join('；')||r.import_reason||r.retry_reason||'无'),true]]))+section('服务器可用操作与阻挡原因',actionsHtml(r))+section('原始导入快照',json(r.original_data||r.imported||{}))+(r.source_snapshot?section('原批次来源快照（只读，未覆盖原客户）',json(r.source_snapshot)):'')+section('实际结果 / 秒挂 / SIP证据',json(d.results||r.results||[]))+section('全部初次 / 补提交尝试',json(d.submissions||r.submissions||r.submission_ids||[]))+section('精确受理响应与核对证据',json(d.responses||r.responses||[]))+section('失败补提交计划与共享额度',json({plans:r.retry_plans||d.retry_plans||[],quota:r.retry_quota||d.retry_quota||r.quota||d.quota||null,attempts:d.attempts||r.attempts||r.attempt_ids||[]}))+section('删除轨迹',json(d.deletions||r.deletions||r.deletion_ids||[]))+section('来源回传轨迹（仅本地）',json(d.deliveries||r.deliveries||r.delivery_ids||[])),`${button('返回客户与处理记录','p-dcc-back')}${button('关闭','p-dcc-close')}`);
  }
  const rowKeys=['name','phone','external_document_id','lead_code','priority','note','series_code','series_name','planned_store','category_id','business_type','source_customer_id','row_id','is_new_batch','R'];
  function rowDraft(source={}) {const row={};for(const key of rowKeys)if(Object.hasOwn(source,key))row[key]=clone(source[key]);return {row,rType:Object.hasOwn(row,'R')?(row.R===null?'null':typeof row.R==='boolean'?'boolean':typeof row.R==='number'?'number':'text'):'unset'};}
  async function openImport(taskOrId,sourceRows=null,onImported=null) {
    if(modal&&dirty()&&!await close())return;
    const stamp=++sequence,owner={type:'loading',task:typeof taskOrId==='object'?taskOrId:{id:taskOrId},loading:true,error:''};modal=owner;render();
    const task=typeof taskOrId==='string'?await taskCurrent(taskOrId):taskOrId;if(stamp!==sequence||modal!==owner)return;
    if(!managed(task))throw new Error('只能通过本版DCC任务建立本次导入。');
    if(sourceRows&&task.import_source!=='manual')throw new Error('API来源任务禁止从旧批次分配；请从本次API模拟导入提交明确来源应用数据。');
    const rows=sourceRows?sourceRows.map(item=>rowDraft({name:item.name,phone:item.phone,source_customer_id:item.id,...Object.fromEntries(['external_document_id','lead_code','priority','note','R'].filter(key=>Object.hasOwn(item,key)).map(key=>[key,item[key]])),...Object.fromEntries(['series_code','series_name','planned_store'].filter(key=>Object.hasOwn(item.imported||{},key)).map(key=>[key,item.imported[key]]))})):[rowDraft()];
    const values={batch_name:'',source_application_id:'',category_id:task.category_id||'',rows,bulk:''};
    modal={type:'import',task,values,initial:JSON.stringify(values),sourceRows:sourceRows?clone(sourceRows):null,onImported,request_id:crypto.randomUUID(),localPreview:false,allowValidOnly:false,error:''};render();
  }
  function rowErrors(item,index) {
    const row=item.row,manual=modal.task.import_source==='manual',out=[];
    for(const [key,label]of [...(manual?[['name','客户称呼'],['external_document_id','外部单据号']]:[]),['phone','原始号码'],['lead_code','线索编码'],['priority','priority']])if(row[key]===undefined||row[key]===null||String(row[key]).trim()==='')out.push(label+'必填');
    if(row.phone&&!/^(?:1[3-9][0-9]{9}|0[0-9]{9,11})$/.test(String(row.phone)))out.push('号码须完整手机号或带区号固话，保留前导0');
    if(row.priority!==undefined&&row.priority!==''&&(typeof row.priority==='boolean'||!Number.isFinite(Number(row.priority))))out.push('priority须为有限数值或原始数值文本，0有效');
    if(item.rType==='number'&&typeof row.R!=='number')out.push('R数字尚未填写为有限数值');
    return out;
  }
  function scalarControl(item,index) {const v=item.row.R;return `<select data-dcc-r-type="${index}">${[['unset','不提供'],['text','原文本'],['number','数字'],['boolean','布尔'],['null','null']].map(([key,label])=>`<option value="${key}" ${item.rType===key?'selected':''}>${label}</option>`).join('')}</select>${item.rType==='boolean'?`<select data-dcc-row="${index}" data-key="R"><option value="true" ${v===true?'selected':''}>true</option><option value="false" ${v===false?'selected':''}>false</option></select>`:!['unset','null'].includes(item.rType)?`<input data-dcc-row="${index}" data-key="R" value="${esc(v??'')}" placeholder="保留0/false/原文本">`:''}`;}
  function renderImport() {
    const m=modal,v=m.values,manual=m.task.import_source==='manual',errors=v.rows.flatMap((row,i)=>rowErrors(row,i).map(reason=>({row:i+1,reason}))),valid=v.rows.filter((r,i)=>!rowErrors(r,i).length);
    root().innerHTML=frame('本次'+(manual?'手工':'API模拟')+'任务导入','每次创建新的独立批次；旧客户资料和历史不会被覆盖。',`<div class="info-banner amber">${manual?'每行客户称呼、原始号码、外部单据号、线索编码、priority必填。缺失由用户明确填写，系统不会生成假单据或假线索。':'每行lead_code、phone、priority必填；来源应用须唯一、启用、授权当前租户并配置callback_url。未配置会真实失败，不假受理。'} priority=0有效；R保留数字0/布尔false。导入只本地入库，记录默认等待明确提交。</div>${m.sourceRows?'<div class="info-banner">这些行来自旧批次的明确选择。只预填来源快照，以下编辑仅用于新DCC批次；不会改写原名单归属、字段或历史。</div>':''}<form data-form="p-dcc-import" id="dcc-import-form"><div class="form-grid">${field('本次独立批次名称',input('batch_name',v.batch_name,'用户明确命名本次批次','data-dcc-value="batch_name" required maxlength="80"'))}${field('本次业务分类',`<select name="category_id" data-dcc-value="category_id" ${m.task.category_id?'disabled':''}><option value="">请选择</option>${lookups('categories').filter(c=>!c.deleted).map(c=>`<option value="${esc(c.id)}" ${v.category_id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`)}${!manual?field('来源应用（可留空仅在唯一有效应用时由服务器选择）',`<select name="source_application_id" data-dcc-value="source_application_id"><option value="">由服务端核对唯一有效授权应用</option>${lookups('applications').map(a=>`<option value="${esc(a.id)}" ${v.source_application_id===a.id?'selected':''}>${esc(a.name)} · ${esc(a.id)}</option>`).join('')}</select>`):''}</div><details class="dcc-bulk"><summary>CSV / 粘贴批量编辑预览（不向供应商提交）</summary>${field('带表头的CSV',`<textarea data-dcc-value="bulk" rows="6" placeholder="${manual?'name,phone,external_document_id,lead_code,priority':'lead_code,phone,priority'}">${esc(v.bulk)}</textarea>`,'只生成本地可编辑行。最终提交仍由服务端逐行校验；不把浏览器预览当已保存。')}${field('本地CSV文件','<input type="file" data-dcc-file accept=".csv,text/csv">')}${button('从CSV生成本次行编辑预览','p-dcc-bulk-preview','soft')}</details><div class="dcc-import-toolbar row"><strong class="spacer">本次待确认 ${v.rows.length} 行</strong>${button('添加一行','p-dcc-row-add','small',m.committed?'disabled':'')}</div><div class="table-scroll dcc-edit-table"><table><thead><tr><th>#</th><th>客户称呼${manual?' *':''}</th><th>原始号码 *</th><th>外部单据号${manual?' *':''}</th><th>线索编码 *</th><th>priority *（0有效）</th><th>R原始标量</th><th>备注 / 来源资料</th><th>操作</th></tr></thead><tbody>${v.rows.map((item,i)=>`<tr><td>${i+1}</td>${['name','phone','external_document_id','lead_code','priority'].map(key=>`<td><input data-dcc-row="${i}" data-key="${key}" value="${esc(item.row[key]??'')}" ${key==='phone'?'inputmode="tel"':key==='priority'?'inputmode="decimal"':''} ${['phone','lead_code','priority',...(manual?['name','external_document_id']:[])].includes(key)?'required':''}></td>`).join('')}<td>${scalarControl(item,i)}</td><td><textarea data-dcc-row="${i}" data-key="note" rows="2">${esc(item.row.note??'')}</textarea>${item.row.source_customer_id?`<small class="subtext mono">来源：${esc(item.row.source_customer_id)}</small>`:''}<details><summary>原始资料</summary>${json({source_customer_id:item.row.source_customer_id??null,imported:m.sourceRows?.find(source=>source.id===item.row.source_customer_id)?.imported||Object.fromEntries(['series_code','series_name','planned_store'].filter(k=>Object.hasOwn(item.row,k)).map(k=>[k,item.row[k]]))})}</details></td><td>${button('移除此行','p-dcc-row-remove','small',`data-index="${i}" ${m.committed?'disabled':''}`)}</td></tr>`).join('')}</tbody></table></div>${button('核对本次必填/格式','p-dcc-validate','soft')}${m.localPreview?section('本地编辑核对（未保存）',`<div class="import-summary">${chip('有效 '+valid.length,'green')}${chip('需修改 '+(v.rows.length-valid.length),errors.length?'red':'green')}</div>${errors.length?table([{key:'row',label:'行'},{key:'reason',label:'需明确修改'}],errors):'<div class="info-banner">本地必填检查通过；业务分类、应用授权及关联冲突仍以服务端为准。</div>'}${errors.length?`<label class="check-label"><input type="checkbox" data-dcc-valid-only ${m.allowValidOnly?'checked':''}>我已核对，明确只提交本地检查有效的 ${valid.length} 行；错误行不提交</label>`:''}`):''}</form>${m.result?section('服务器本次导入反馈',`<div class="info-banner">已本地入库 ${m.result.saved_count} 行；服务器拒绝 ${m.result.rejected_count} 行。入库记录仍需逐号明确提交供应商，不等同已受理。</div>${json(m.result.failures||[])}${button('打开服务器处理记录','p-dcc-open','primary',`data-task-id="${esc(m.task.id)}"`)}${m.result.failures?.length?button('只编辑服务器拒绝行重新导入','p-dcc-rejected-edit','soft'):''}${button('开始另一次独立导入','p-dcc-import-open','',`data-task-id="${esc(m.task.id)}"`)}`):''}`,`${button('取消','p-dcc-close')}<button type="submit" form="dcc-import-form" class="btn primary" ${m.committed?'disabled':''}>明确保存本次独立批次（不自动供应商提交）</button>`);
  }
  function parseCsv(content) {
    const matrix=[];let row=[],value='',quoted=false;
    const text=String(content||'').replace(/^\uFEFF/,'');
    for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){value+='"';i++;}else if(quoted||!value)quoted=!quoted;else throw new Error('CSV引号位置无效。');}else if(c===','&&!quoted){row.push(value);value='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(value);if(row.some(v=>v!==''))matrix.push(row);row=[];value='';}else value+=c;}
    if(quoted)throw new Error('CSV双引号未闭合，原输入已保留。');row.push(value);if(row.some(v=>v!==''))matrix.push(row);
    const headers=matrix.shift();if(!headers)throw new Error('请提供包含表头的CSV。');
    const aliases={'姓名':'name','客户称呼':'name','客户名称':'name','电话':'phone','手机号':'phone','客户号码':'phone','外部单据号':'external_document_id','关联单号':'external_document_id','线索编码':'lead_code','优先级':'priority','备注':'note','车系编码':'series_code','车系名称':'series_name','计划到店门店':'planned_store','业务分类':'category_id','业务编码':'business_type'};
    const keys=headers.map(h=>aliases[h.trim()]||h.trim());if(keys.some(key=>!rowKeys.includes(key)))throw new Error('CSV含未注册字段：'+keys.filter(k=>!rowKeys.includes(k)).join('、'));
    if(new Set(keys).size!==keys.length)throw new Error('CSV表头重复，不能猜测覆盖。');
    if(!matrix.length||matrix.length>2000)throw new Error('本次CSV须为1至2000行。');
    return matrix.map((cells,i)=>{if(cells.length!==keys.length)throw new Error('CSV第'+(i+2)+'行列数不一致，原输入已保留。');const row=Object.fromEntries(keys.map((key,j)=>[key,cells[j]]));if(Object.hasOwn(row,'is_new_batch')){if(!['true','false'].includes(row.is_new_batch))throw new Error('is_new_batch须明确填写true/false。');row.is_new_batch=row.is_new_batch==='true';}return rowDraft(row);});
  }
  async function commitImport() {
    const m=modal;if(m.type!=='import'||m.busy||m.committed)return;const invalid=m.values.rows.filter((r,i)=>rowErrors(r,i).length),valid=m.values.rows.filter((r,i)=>!rowErrors(r,i).length);
    if(invalid.length&&!m.allowValidOnly){m.localPreview=true;render();error(new Error('本次存在必填/格式错误，请修改，或明确确认只提交检查有效行。'));return;}
    const rows=(m.allowValidOnly?valid:m.values.rows).map(v=>clone(v.row));if(!rows.length){error(new Error('没有明确可提交的行。'));return;}
    if(!await confirmDialog('明确保存本次DCC独立批次？',`将向本地服务保存 ${rows.length} 行，建立待提交记录；不会自动标记供应商已受理。${m.sourceRows?'原批次客户和历史不覆盖。':''}`,'保存本地待提交批次'))return;
    const body={revision:m.task.revision,request_id:m.request_id,batch_name:m.values.batch_name,category_id:m.values.category_id,rows,...(m.task.import_source==='api'&&m.values.source_application_id?{source_application_id:m.values.source_application_id}:{})};
    try{m.busy=true;render();const result=await post(endpoint(m.task)+'/import-'+m.task.import_source,body);if(modal!==m)return;m.result=result;m.committed=true;m.task.revision=result.task_revision;m.initial=JSON.stringify(m.values);m.request_id=crypto.randomUUID();m.error='';m.errorDetails=null;try{await m.onImported?.(result);await ctx.afterWrite?.(m.task.id);}catch(refreshError){toast('DCC本次导入已保存；背景刷新失败，请手动刷新，不要重复导入。','error');}toast('仅本地入库 '+result.saved_count+' 行；尚需明确供应商提交。');}
    catch(e){error(e);}finally{m.busy=false;if(modal===m)render();}
  }
  async function openAction(task,id,operation) {
    const owner=modal||{type:'loading',task,error:''},stamp=++sequence;modal=owner;owner.loading=true;render();
    const detail=await get(endpoint(task)+'/dcc-records/'+encodeURIComponent(id));if(stamp!==sequence||modal!==owner)return;const record=detail.record||detail;
    const allowed=allowedActions(record).find(a=>a.key===operation);
    if(!allowed?.allowed)throw new Error(allowed?.reason||record.reasons?.[operation]||'服务端未允许此动作，请刷新核对，不根据UI状态推断。');
    task=await taskCurrent(task.id);if(stamp!==sequence||modal!==owner)return;
    if(!rulesByTask.has(task.id)){const ledger=await get(endpoint(task)+'/dcc-records?page=1&page_size=1');rulesByTask.set(task.id,ledger.rules||{});}if(stamp!==sequence||modal!==owner)return;
    const values={scenario:'pending',confirmed:false,simulated_now:'',submission_id:'',delivery_id:'',plan_id:'',kind:'call',event_id:'',call_id:'',file_id:record.current_file_id||record.supplier_file_id||'',customer_answered:'',agent_answered:'',hangup_party:'unknown',customer_bridge_duration:'',duration_is_trusted:false,failure_reason:'',finish_retry_flag:'',evidence_trusted:false,ob_sip_cause:'',ob_sip_code:'',sip_cause:'',sip_code:''};
    modal={type:'action',task,record,detail,operation,values,initial:JSON.stringify(values),request_id:crypto.randomUUID(),error:''};render();
  }
  function actionSelect(key,options,label) {return field(label,`<select data-dcc-action-value="${esc(key)}">${options.map(([value,title])=>`<option value="${esc(value)}" ${String(modal.values[key]??'')===String(value)?'selected':''}>${esc(title)}</option>`).join('')}</select>`);}
  function actionInput(key,label,attrs='') {return field(label,input(key,modal.values[key]??'','','data-dcc-action-value="'+key+'" '+attrs));}
  function check(key,label,required=false) {return `<label class="check-label"><input type="checkbox" data-dcc-action-value="${key}" ${modal.values[key]?'checked':''} ${required?'required':''}>${esc(label)}</label>`;}
  function renderResult() {
    const m=modal,v=m.values,r=m.record,rules=rulesByTask.get(m.task.id)||{},sip=v.kind==='sip_update';
    return `<div class="info-banner amber">这是明确的本地模拟结果证据。只有稳定标识、准确批次/原号码/线索/fileId关联且语义可信，才可能产生处理计划；缺失会待核。只有客户主动挂断且可信客户桥接时长≤2秒才算秒挂，只记录不重呼。</div><div class="form-grid">${actionSelect('kind',[['call','通话结果'],['no_cdr_failure','无话单失败事件'],['sip_update','原稳定通次的SIP晚更新']],'证据类型')}${actionInput('event_id','稳定event_id（无话单事件须明确提供）')}${actionInput('call_id','稳定call_id（通话与SIP晚更新必须明确填写）')}${actionInput('file_id','准确关联已受理fileId','required')}${sip?field('选择原稳定结果用于SIP晚更新',`<select data-dcc-sip-existing><option value="">请选择准确原通次</option>${arr(r.results).filter(row=>row.call_id).map(row=>`<option value="${esc(row.identity)}">${esc(row.identity)} · ${esc(row.kind)}</option>`).join('')}</select>`):''}${!sip?actionSelect('customer_answered',[['','未知/不声明'],['true','明确已接通'],['false','明确未接通']],'客户是否接通（必须明确语义）')+actionSelect('agent_answered',[['','未知/不声明'],['true','坐席已接听'],['false','坐席未接听']],'坐席是否接听')+actionSelect('hangup_party',[['unknown','未知'],['customer','客户主动挂断'],['agent','坐席挂断'],['other','其他挂断方']],'挂断方')+actionInput('customer_bridge_duration','客户桥接时长（秒，0有效，不是振铃时长）','type="number" min="0" step="0.001"')+field('失败原因（可明确输入未注册原因，只记录不盲目重呼）',`<input data-dcc-action-value="failure_reason" value="${esc(v.failure_reason)}" list="dcc-failure-reasons"><datalist id="dcc-failure-reasons">${[...arr(rules.automatic),...arr(rules.manual)].map(reason=>`<option value="${esc(reason)}"></option>`).join('')}</datalist>`)+actionSelect('finish_retry_flag',[['','未知，不假定最后一轮'],['1','明确数字1：原生重呼已结束'],['0','明确数字0：还非最后一轮']],'供应商finish_retry_flag'):''}${['ob_sip_cause','ob_sip_code','sip_cause','sip_code'].map(key=>actionInput(key,key+'（原始SIP文本，可留空）')).join('')}</div><div class="dcc-checks">${check('evidence_trusted','我明确确认本次本地模拟证据的来源与字段语义（不代表生产证据）')}${!sip?check('duration_is_trusted','本地明确确认客户桥接时长可信；未勾选不据此判定秒挂'):''}</div><div class="hint">未勾选可信声明的证据只按待核保存，不用猜测字段语义换取成功。SIP晚更新沿用原稳定标识，只更新SIP字段；不覆盖客户接通、秒挂、重呼轮次和历史结果。</div>`;
  }
  function renderAction() {
    const m=modal,v=m.values,r=m.record;
    const instructions={submit:'本次明确提交一个待提交单号；unknown/pending不能重复提交，只有精确1/1/0+fileId才算受理。',reconcile:'核对原初次/补提交，不新建重复提交或重拨。','reconcile-delete':'只核对原删除请求，不新发删除。',retry:'只有服务器明确允许的失败记录可人工补提交；人工/自动共享首次以外最多2次。',evaluate:'只推进已到期的三类自动失败计划；显式模拟时钟不是真实等待或后台计时器，未到120秒不推进。',delete:'仅删除下方准确供应商批次/原始号码/fileId，不跨其他批次，不删除原客户历史。',callback:'只记录对原应用回调地址快照的本地模拟回传；应用授权或地址变化会被阻挡，不自动改投。'};
    const pendingEntries=arr(r.submissions).filter(row=>['unknown','pending','pending_review','dispatching'].includes(row.state));
    root().innerHTML=frame(actionNames[m.operation]||'DCC操作','仅显式本地模拟 · 不发真实电话、不发供应商或外部回调网络。',`<div class="info-banner amber">${esc(instructions[m.operation]||'记录本地模拟证据，不把假响应冒充生产结果。')}</div>${readOnly([['客户 / 原号码',esc(r.name)+' / '+esc(r.phone)],['记录版本',esc(r.revision)],['本次批次',esc(r.batch_id)],['准确当前fileId',esc(r.current_file_id||r.supplier_file_id||'尚未取得')]])}<form data-form="p-dcc-operation" id="dcc-operation-form">${m.operation==='result'?renderResult():actionSelect('scenario',[['pending','结果待确认（不假成功）'],['success','本地成功场景'],['error','本地明确失败场景']],'明确选择本地响应场景')}${m.operation==='reconcile'?actionSelect('submission_id',[['','服务端选择最近原提交'],...pendingEntries.map(row=>[row.id,row.id+' · '+human(row.state)])],'核对原提交/补提交标识'):''}${m.operation==='callback'?actionSelect('delivery_id',[['','逐个核对所有未成功回传'],...arr(r.deliveries).filter(row=>row.state!=='success').map(row=>[row.id,row.stage+' · '+human(row.state)])],'原回传流水'):''}${m.operation==='retry'?actionSelect('plan_id',[['','由服务端选择最近符合计划'],...arr(r.retry_plans).filter(plan=>plan.mode==='manual').map(plan=>[plan.id,plan.failure_reason+' · '+human(plan.state)])],'失败处理计划'):''}${m.operation==='evaluate'?actionInput('simulated_now','显式模拟时钟（带时区ISO；空=服务器当前北京时间）','placeholder="例如2026-11-06T16:00:00+08:00"')+`<p class="hint">服务端计划next_at：${esc(arr(r.retry_plans).filter(plan=>plan.mode==='automatic').map(plan=>plan.next_at).join('；')||'没有自动类计划')}。可明确填写带时区时钟进行本地到期模拟，不能伪称真实等待。</p>`:''}${['retry','evaluate'].includes(m.operation)?check('confirmed','我明确确认本次失败补提交，已核对供应商原生重呼排除、共享额度和无在途电话',true):''}</form>`,`${button('取消','p-dcc-close')}${button('返回记录详情','p-dcc-record','',`data-id="${esc(r.id)}"`)}<button class="btn primary" form="dcc-operation-form" type="submit">明确执行本次本地操作</button>`);
  }
  async function openSettings(task) {
    const owner=modal||{type:'loading',task,error:''},stamp=++sequence;modal=owner;owner.loading=true;render();task=await taskCurrent(task.id);if(stamp!==sequence||modal!==owner)return;const data=await get(endpoint(task)+'/dcc-records?page=1&page_size=1');if(stamp!==sequence||modal!==owner)return;rulesByTask.set(task.id,data.rules||{});
    const settings=data.settings||{},values={confirmed:false,native_retry_excluded:false,navigation_ready:settings.navigation_ready===true};
    modal={type:'settings',task,settings,rules:data.rules||{},values,initial:JSON.stringify(values),request_id:crypto.randomUUID(),error:''};render();
  }
  function renderSettings(){const m=modal;root().innerHTML=frame('DCC失败补提交前提 · 明确确认','只写服务器的本地规则确认；不修改供应商原生配置或发生产请求。',`${readOnly([['已确认失败重提规则',m.settings.retry_confirmed?'是':'否'],['已确认原生重呼排除',m.settings.native_retry_excluded?'是':'否']])}<div class="info-banner amber">只有确认供方不会对下列11类失败继续原生重呼，才能避免双重补拨。3自动类至少120秒；8人工类必须明确操作，首次以外共享最多2次。秒挂只记录。</div>${section('服务器返回的自动类原因',json(m.rules.automatic||[]))}${section('服务器返回的人工类原因',json(m.rules.manual||[]))}<form data-form="p-dcc-settings" id="dcc-settings-form"><div class="dcc-checks">${check('confirmed','我已核对并明确确认本地失败补提交规则',true)}${check('native_retry_excluded','我明确确认上述失败已排除供应商原生重呼，避免重复拨打',true)}${check('navigation_ready','外显导航已明确核对（如当前任务使用导航）')}</div></form>`,`${button('取消','p-dcc-close')}<button class="btn primary" form="dcc-settings-form" type="submit">明确保存本地规则确认</button>`);}
  function operationBody(m) {
    const v=m.values,body={revision:m.record.revision,request_id:m.request_id};
    if(m.operation==='result'){
      if(v.kind==='no_cdr_failure'&&!v.event_id)throw new Error('无话单失败必须明确提供稳定event_id，不自动生成真实事件标识。');
      if(['call','sip_update'].includes(v.kind)&&!v.call_id)throw new Error('通话结果与SIP晚更新必须明确提供稳定call_id，不用event_id伪造通话标识。');
      const result={kind:v.kind,file_id:v.file_id,phone:m.record.phone,lead_code:m.record.lead_code,batch_id:m.record.batch_id,evidence_trusted:v.evidence_trusted===true,source:'显式本地DCC结果模拟'};
      for(const key of ['event_id','call_id','ob_sip_cause','ob_sip_code','sip_cause','sip_code'])if(v[key]!==''&&v[key]!==undefined)result[key]=v[key];
      if(v.kind==='sip_update')result.sip_cause_async_update_flag=1;
      else {for(const key of ['customer_answered','agent_answered'])if(v[key]!=='')result[key]=v[key]==='true';result.hangup_party=v.hangup_party;result.duration_is_trusted=v.duration_is_trusted===true;if(v.customer_bridge_duration!=='')result.customer_bridge_duration=Number(v.customer_bridge_duration);if(v.failure_reason)result.failure_reason=v.failure_reason;if(v.finish_retry_flag!=='')result.finish_retry_flag=Number(v.finish_retry_flag);}
      return {...body,result};
    }
    body.scenario=v.scenario;
    if(m.operation==='retry'){body.confirmed=v.confirmed===true;if(v.plan_id)body.plan_id=v.plan_id;}
    if(m.operation==='reconcile'&&v.submission_id)body.submission_id=v.submission_id;
    if(m.operation==='callback'&&v.delivery_id)body.delivery_id=v.delivery_id;
    if(m.operation==='delete')Object.assign(body,{file_id:m.record.current_file_id,batch_id:m.record.batch_id,phone:m.record.phone});
    if(m.operation==='evaluate'){body.revision=m.task.revision;body.confirmed=v.confirmed===true;if(v.simulated_now)body.simulated_now=v.simulated_now;}
    return body;
  }
  async function runOperation() {
    const m=modal;if(!['action','settings'].includes(m.type)||m.busy)return;
    const label=m.type==='settings'?'失败补提交前提确认':actionNames[m.operation]||m.operation;
    if(!await confirmDialog('明确执行'+label+'？','只执行一次本地请求，失败保留输入；不会调用真实供应商。','明确执行',m.operation==='delete'))return;
    try{
      const body=m.type==='settings'?{revision:m.task.revision,request_id:m.request_id,...clone(m.values)}:operationBody(m);
      const url=m.type==='settings'?endpoint(m.task)+'/dcc-settings':m.operation==='evaluate'?endpoint(m.task)+'/dcc-evaluate':endpoint(m.task)+'/dcc-records/'+encodeURIComponent(m.record.id)+'/'+m.operation;
      m.busy=true;render();const result=await post(url,body);
      try{await ctx.afterWrite?.(m.task.id);}catch(refreshError){toast('DCC操作已保存；背景刷新失败，请刷新核对，不要重复执行。','error');}
      if(m.type==='settings'){await open(m.task,'failures');toast('本地失败补提交前提已明确保存。');}
      else if(m.operation==='evaluate'){await open(m.task,'failures');if(modal){modal.feedback=result;render();}toast('本地显式推进已返回，已执行与阻挡原因请逐项核对。');}
      else{modal={type:'record',task:m.task,record:result.record||result,data:result,error:''};render();toast('服务器DCC操作结果已保存，请核对实际状态。');}
      return result;
    }catch(e){error(e);}finally{m.busy=false;if(modal===m)render();}
  }
  async function action(node) {
    const a=node.dataset.action,id=node.dataset.id,m=modal;
    if(m?.busy&&a!=='p-dcc-close'){toast('DCC写请求正在确认，不能交叉执行新动作。','error');return;}
    if(a==='p-dcc-close')return close();
    if(a==='p-dcc-open'){if(dirty()&&!await close())return;return open(node.dataset.taskId||m?.task,node.dataset.tab||'customers');}
    if(a==='p-dcc-import-open')return openImport(node.dataset.taskId||m?.task);
    if(a==='p-dcc-tab')return open(m.task,node.dataset.tab,{},1);
    if(a==='p-dcc-refresh')return open(m.task,m.tab,m.filters,m.page);
    if(a==='p-dcc-back')return open(m.task);
    if(a==='p-dcc-filter-reset')return open(m.task,m.tab,{},1);
    if(a==='p-dcc-page')return open(m.task,m.tab,m.filters,Number(node.dataset.page));
    if(a==='p-dcc-record'){if(dirty()&&!await close())return;return recordDetail(m.task,id);}
    if(a==='p-dcc-action-open')return openAction(m.task,id,node.dataset.operation);
    if(a==='p-dcc-row-add'){if(m.values.rows.length>=2000){error(new Error('单次最多2000行。'));return;}m.values.rows.push(rowDraft());m.localPreview=false;m.request_id=crypto.randomUUID();render();return;}
    if(a==='p-dcc-row-remove'){m.values.rows.splice(Number(node.dataset.index),1);m.localPreview=false;m.request_id=crypto.randomUUID();render();return;}
    if(a==='p-dcc-validate'){m.localPreview=true;render();return;}
    if(a==='p-dcc-bulk-preview'){try{const rows=parseCsv(m.values.bulk);if(m.values.rows.some(v=>Object.keys(v.row).length)&&!await confirmDialog('替换本次行编辑预览？','只替换未提交的本地行编辑，不写服务端；原批次历史不改。','替换本次编辑行'))return;m.values.rows=rows;m.localPreview=true;m.allowValidOnly=false;m.request_id=crypto.randomUUID();m.error='';m.errorDetails=null;render();}catch(e){error(e);}return;}
    if(a==='p-dcc-settings-open')return openSettings(m.task);
    if(a==='p-dcc-rejected-edit'){const failures=arr(m.result?.failures),rows=failures.filter(f=>f.original_data&&typeof f.original_data==='object').map(f=>rowDraft(f.original_data));if(!rows.length){error(new Error('服务器未返回可重新编辑的拒绝行快照，请核对详情后新建明确导入。'));return;}m.values.rows=rows;m.values.batch_name='';m.result=null;m.committed=false;m.localPreview=true;m.allowValidOnly=false;m.request_id=crypto.randomUUID();render();return;}
  }
  async function submit(form,values) {
    if(form.dataset.form==='p-dcc-filter'){const m=modal;return open(m.task,m.tab,values,1);}
    if(form.dataset.form==='p-dcc-import')return commitImport();
    if(['p-dcc-operation','p-dcc-settings'].includes(form.dataset.form))return runOperation();
  }
  function change(t) {
    const m=modal;if(!m||m.busy||m.committed)return false;
    if(t.matches('[data-dcc-value]')&&m.type==='import'){m.values[t.dataset.dccValue]=t.value;m.request_id=crypto.randomUUID();m.result=null;m.localPreview=false;return true;}
    if(t.matches('[data-dcc-row]')&&m.type==='import'){const item=m.values.rows[Number(t.dataset.dccRow)],key=t.dataset.key;let v=t.value;if(key==='R'){if(item.rType==='boolean')v=v==='true';else if(item.rType==='number')v=v!==''&&Number.isFinite(Number(v))?Number(v):v;}item.row[key]=v;m.localPreview=false;m.request_id=crypto.randomUUID();m.result=null;return true;}
    if(t.matches('[data-dcc-r-type]')&&m.type==='import'){const item=m.values.rows[Number(t.dataset.dccRType)];item.rType=t.value;if(t.value==='unset')delete item.row.R;else item.row.R=t.value==='null'?null:t.value==='boolean'?false:t.value==='number'?0:'';m.request_id=crypto.randomUUID();m.localPreview=false;render();return true;}
    if(t.matches('[data-dcc-valid-only]')){m.allowValidOnly=t.checked;return true;}
    if(t.matches('[data-dcc-action-value]')&&['action','settings'].includes(m.type)){const key=t.dataset.dccActionValue;m.values[key]=t.type==='checkbox'?t.checked:t.value;if(key==='kind')render();m.request_id=crypto.randomUUID();return true;}
    if(t.matches('[data-dcc-sip-existing]')&&m.type==='action'){const row=arr(m.record.results).find(r=>r.identity===t.value);if(row){m.values.call_id=row.call_id||'';m.values.event_id=row.event_id||'';m.values.file_id=row.file_id||'';m.request_id=crypto.randomUUID();render();}return true;}
    if(t.matches('[data-dcc-file]')&&m.type==='import'){const file=t.files?.[0];if(!file)return true;if(file.size>900000){error(new Error('请选择900KB以内CSV文件，单次最多2000行。'));return true;}file.text().then(value=>{if(modal!==m)return;m.values.bulk=value;m.localPreview=false;m.request_id=crypto.randomUUID();render();}).catch(error);return true;}
    return false;
  }
  async function safeAction(node){const owner=modal;try{return await action(node);}catch(e){if(modal&&(modal===owner||modal.type==='loading')){modal.loading=false;error(e);render();}}}
  return {managed,entryButtons,open,openImport,action:safeAction,submit,change,isOpen,dirty,close,reset};
}
