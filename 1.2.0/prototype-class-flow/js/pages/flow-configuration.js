/** PAGE-11205 / PAGE-11206: brand shared category and immutable template versions. */
(function () {
  'use strict';
  const ui = PlatformUI, e = ui.escape;
  const layerId = 'flow-configuration-editor',deleteLayerId='flow-template-delete',routeLayerId='flow-category-route';
  const nodeTypes = {ASSIGN:'租户内分配',PROCESS:'现有方式处理',TRANSFER:'租户转交',END:'结束'};
  const duties = {CURRENT:'当前负责租户',HQ:'总部',STORE:'门店'};
  const methods = {AI:'AI',PREDICTIVE:'预外呼',MANUAL:'人工'};
  let brandId = '', scopeKey = '', activeView = 'template', keyword = '', editor = null, saved = null, pendingFeedback = null,deletion=null,routeEditor=null;
  const clone = value => JSON.parse(JSON.stringify(value));
  const S = () => window.BusinessFlowStore;
  const call = (name,...args) => e('FlowConfiguration.'+name+'('+args.map(x=>JSON.stringify(x)).join(',')+')');
  const versionNumber = row => Number(row?.latestVersion || row?.version || 0);
  const versionOf = (row,num) => row?.versions?.find(v=>Number(v.version)===Number(num || versionNumber(row))) || row;
  const identity = row => row?.categoryId || row?.templateId || row?.id || '';
  const context = () => S()?.context?.() || {status:'failed',message:'业务配置模块尚未载入'};
  const ctxKey = data => JSON.stringify(['enterpriseId','tenantId','roleCode','accountId','userId'].map(k=>data?.access?.[k] ?? data?.[k] ?? ''));
  const canConfigure = id => S()?.canConfigure?.(id) === true;
  const getCatalog = id => S()?.catalogs?.(id || undefined) || {status:'failed',message:'业务配置模块尚未载入'};
  const newRequestId = () => 'fc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  const options = (items,value,empty) => (empty===undefined?'':'<option value="">'+e(empty)+'</option>')+items.map(x=>'<option value="'+e(x.value)+'"'+(String(x.value)===String(value)?' selected':'')+'>'+e(x.label)+'</option>').join('');
  const message = (text,kind='error') => '<div class="fc-'+kind+'" role="'+(kind==='error'?'alert':'status')+'">'+e(text)+'</div>';
  function refresh() { if(window.RouteRuntime?.refreshCurrent) RouteRuntime.refreshCurrent(); else if(typeof navigateTo==='function') navigateTo(activeView==='template'?'flow-templates':'brand-business-categories'); }
  function close(force) { if(editor?.busy && !force) return; editor=null; ui.closeLayer(layerId); }
  function catalogForCurrent() {
    const ctx=context();
    if(ctx.status!=='success') return ctx;
    const next=ctxKey(ctx.data);
    if(next!==scopeKey) {scopeKey=next;brandId='';saved=null;pendingFeedback=null;keyword='';close(true);closeDelete(true);closeRoute(true);}
    const all=getCatalog(); if(all.status!=='success') return all;
    const brands=(all.data?.brands || []).filter(b=>canConfigure(b.brandId || b.id));
    if(!brands.some(b=>(b.brandId || b.id)===brandId)) brandId=brands[0]?.brandId || brands[0]?.id || '';
    if(!brandId) return {status:'failed',message:'当前账号无品牌共用配置维护资格'};
    const selected=getCatalog(brandId);
    return selected.status==='success'?{...selected,data:{...selected.data,brands}}:selected;
  }
  function selectBrand(value) {
    if(!canConfigure(value)) return showToast('当前无该品牌配置权限','warning');
    close(true);closeDelete(true);closeRoute(true);brandId=value;keyword='';saved=null;pendingFeedback=null;refresh();
  }
  function query() {keyword=document.getElementById('fcKeyword')?.value.trim() || '';refresh();}
  function tableStatus(v) {return v?.main?'<span class="fc-badge">配置可用</span>':'<span class="fc-badge incomplete">模板未关联</span>';}
  function refLabel(ref,data) {
    if(!ref) return '未配置';
    const t=data.templates?.find(x=>identity(x)===ref.templateId),v=versionOf(t,ref.version);
    return (v?.name || t?.name || ref.templateId)+' · V'+ref.version;
  }
  function pendingConfigurations() {
    const result=S()?.pendingConfigurationRequests?.(brandId);
    if(!result || result.status!=='success') return message(result?.message || '本次待核配置请求未能可靠读取，请重新查询。');
    const rows=(result.data || []).filter(r=>r.brandId===brandId && ['saveCategory','saveTemplate','deleteTemplate','saveRoute','saveRouting'].includes(r.kind));
    if(!rows.length) return '';
    return '<section class="fc-pending-list" aria-label="本品牌待核配置办理"><div class="fc-pending-title">此前配置办理结果待核</div>'+rows.map(r=>'<div class="fc-pending-row"><div><strong>'+e(r.kind==='deleteTemplate'?'模板删除':r.kind==='saveTemplate'?'模板保存':['saveRoute','saveRouting'].includes(r.kind)?'分类路由保存':'分类配置保存')+'</strong><p>'+e(r.message || '先核对同次保存结果，避免重复提交。')+'</p><small>'+e(r.requestId)+' · '+e(r.at?new Date(r.at).toLocaleString('zh-CN',{hour12:false}):'时间待核')+'</small></div><button class="btn" onclick="'+call('reconcilePending',r.requestId)+'">核对同次办理结果</button></div>').join('')+'</section>';
  }
  function reconcilePending(requestId) {
    if(!canConfigure(brandId)) return showToast('当前无本品牌配置维护资格','warning');
    const rows=S()?.pendingConfigurationRequests?.(brandId);
    if(rows?.status!=='success' || !(rows.data || []).some(r=>r.brandId===brandId && r.requestId===requestId)) {
      pendingFeedback={brandId,status:'failed',message:rows?.message || '该请求不在本次有权待核范围，请刷新后核对。'};refresh();return;
    }
    const kind=(rows.data || []).find(r=>r.requestId===requestId)?.kind;
    const result=S().reconcile(requestId);
    pendingFeedback={brandId,status:result.status,message:kind==='deleteTemplate'&&result.data?.status==='success'?'模板删除结果已核对：此前已删除。':result.message || (result.status==='unknown'?'同次配置保存结果仍待核。':'已核对同次配置保存结果。')};
    // This only reconciles the persisted request. It never submits a new save.
    refresh();
  }
  function render() {
    activeView='template';
    const result=catalogForCurrent();
    if(result.status!=='success')return '<section class="platform-page flow-config-page">'+ui.pageHeader('流转规则模板','按业务需要逐个添加节点，保存后关联业务分类。')+message(result.message || '无法读取当前有权配置')+'</section>';
    const data=result.data,brand=data.brands.find(b=>(b.brandId || b.id)===brandId);
    const scope='<div class="fc-scope"><label class="field"><span>所属品牌</span><select id="fcBrand" onchange="FlowConfiguration.selectBrand(this.value)">'+options(data.brands.map(b=>({value:b.brandId || b.id,label:b.name+' · '+(b.brandId || b.id)})),brandId)+'</select></label><label class="field grow"><span>模板名称</span><input id="fcKeyword" value="'+e(keyword)+'" placeholder="输入名称或标识"></label><button class="btn btn-primary" onclick="FlowConfiguration.query()">查询</button><span class="fc-scope-copy">保存新版本后，原分类关联及已有记录保持原引用</span></div>';
    const rows=(data.templates || []).filter(r=>r.brandId===brandId || !r.brandId).filter(r=>((versionOf(r)?.name || r.name || '')+' '+identity(r)).toLowerCase().includes(keyword.toLowerCase()));
    const note=(saved?.brandId===brandId?message(saved.text,'success'):'')+(pendingFeedback?.brandId===brandId?message(pendingFeedback.message,pendingFeedback.status==='unknown'?'pending':pendingFeedback.status==='success'?'success':'error'):'');
    return '<section class="platform-page flow-config-page" data-page="PAGE-11206" data-feature="FUNC-11211 FUNC-11212">'+ui.pageHeader('流转规则模板','按业务需要逐个添加节点，保存后关联业务分类。')+scope+note+pendingConfigurations()+'<div class="fc-card"><div class="fc-card-head"><div><h2>'+e(brand?.name || brandId)+' · 流转规则模板</h2><p>查看模板详情，或按业务需要编辑、删除。</p></div><button class="btn btn-primary" data-action="ACTION-11212" onclick="'+call('open','template')+'">+ 新增模板</button></div>'+templateList(rows,data)+'</div></section>';
  }
  function templateList(rows) {
    if(!rows.length)return '<div class="fc-empty">'+(keyword?'没有匹配的模板，请调整查询。':'暂无流转规则模板，点击“新增模板”开始。')+'</div>';
    return '<div class="fc-template-table-wrap">'+ui.table([{key:'name',label:'模板名称',render:(_,r)=>'<div class="fc-template-name"><strong>'+e(versionOf(r)?.name || r.name)+'</strong><span class="fc-version">V'+e(versionNumber(r))+'</span></div><small class="fc-muted">'+e(identity(r))+'</small>'},{key:'versions',label:'节点数量',render:(_,r)=>e(versionOf(r)?.nodes?.length || 0)+' 个节点'},{key:'versions',label:'最近保存时间',render:(_,r)=>{const at=versionOf(r)?.savedAt;return e(at?new Date(at).toLocaleString('zh-CN',{hour12:false}):'—');}},{key:'templateId',label:'操作',render:(_,r)=>'<div class="fc-template-actions"><button class="fc-link" data-local-action="template-details" onclick="'+call('viewDetails',identity(r))+'">查看详情</button><button class="fc-link" data-action="ACTION-11213" onclick="'+call('open','template',identity(r))+'">编辑</button><button class="fc-link fc-danger-link" data-local-action="delete-template" onclick="'+call('openDelete',identity(r))+'">删除</button></div>'}],rows,{emptyText:'暂无模板'})+'</div>';
  }
  function initial() {return {brandId,name:'',startNodeId:'',nodes:[],edges:[]};}
  function open(kind,id,viewOptions={}) {
    if(kind!=='template')return;
    const catalog=catalogForCurrent();
    if(catalog.status!=='success' || !canConfigure(brandId)) return showToast(catalog.message || '当前无配置资格','warning');
    const row=id?(kind==='template'?catalog.data.templates:catalog.data.categories).find(x=>identity(x)===id):null;
    if(id && !row) return showToast('该配置已不存在或不在当前有权品牌','warning');
    const values=row?clone(versionOf(row,viewOptions.version)):initial();
    if(row) values[kind==='template'?'templateId':'categoryId']=id;
    values.brandId=brandId;
    const sourceEdges=values.edges || S()?.templateEdges?.(values) || [];
    values.edges=clone(sourceEdges).map(edge=>({...edge,edgeId:!viewOptions.readOnly&&String(edge.edgeId || '').startsWith('LEGACY:')?stableId('EDGE'):edge.edgeId || stableId('EDGE')}));
    editor={kind,id:id || '',values,initial:JSON.stringify(values),scopeKey,brandId,expectedVersion:row?versionNumber(row):undefined,requestId:newRequestId(),busy:false,pending:false,status:'',statusKind:'error',outcome:'success',readOnly:!!viewOptions.readOnly,viewVersion:Number(viewOptions.version || (row?versionNumber(row):0)),historyOpen:!!viewOptions.historyOpen,versions:row?clone(row.versions || []):[],expanded:new Set(values.nodes.map(n=>n.nodeId)),usedNodeIds:new Set([...(row?.versions || []).flatMap(version=>(version.nodes || []).map(n=>n.nodeId)),...values.nodes.map(n=>n.nodeId)])};
    syncEdges();draw();
  }
  function viewDetails(id) {open('template',id,{readOnly:true});}
  function viewVersions(id) {viewDetails(id);}
  function toggleHistory(value) {if(editor?.readOnly)editor.historyOpen=!!value;}
  function selectHistoryVersion(num) {if(!editor?.readOnly || !editor.versions.some(v=>Number(v.version)===Number(num)))return;open('template',editor.id,{readOnly:true,version:Number(num),historyOpen:true});}
  function viewLatest() {if(editor?.readOnly)viewDetails(editor.id);}
  function isActive() {return editor && editor.scopeKey===ctxKey(context().data) && editor.brandId===brandId && canConfigure(editor.brandId);}
  function read(id) {return document.getElementById(id)?.value || '';}
  function touch() {if(editor && !editor.pending && !editor.busy && !editor.readOnly){editor.status='';editor.dirty=true;editor.requestId=newRequestId();}}
  function section(title,hint,body,extra) {return '<section class="fc-section"><div class="fc-section-head"><div><h3>'+title+'</h3>'+(hint?'<p>'+hint+'</p>':'')+'</div>'+(extra || '')+'</div>'+body+'</section>';}
  function field(label,control,hint,full) {return '<label class="fc-field'+(full?' full':'')+'"><span>'+label+'</span>'+control+(hint?'<small>'+hint+'</small>':'')+'</label>';}
  function nodeLabel(node,index) {return node.name || '未命名节点 '+(index+1);}
  function nodeFieldId(nodeId,key) {return 'fc-node-'+nodeId+'-'+key;}
  function templateEditor(v) {
    const nodes=v.nodes || [],readonly=editor.readOnly,startItems=nodes.map((n,i)=>({value:n.nodeId,label:nodeLabel(n,i)+' · '+n.nodeId}));
    const versionText=editor.id?'原 V'+editor.expectedVersion+' · 本次保存为 V'+(editor.expectedVersion+1):'首次保存为 V1';
    const historical=readonly&&editor.viewVersion!==editor.expectedVersion;
    const history=readonly&&editor.versions.length>1?'<details id="fcHistoryPanel" class="fc-history-panel"'+(editor.historyOpen?' open':'')+' ontoggle="FlowConfiguration.toggleHistory(this.open)"><summary>历史配置 <span>'+e(editor.versions.length-1)+' 个历史版本</span></summary><div class="fc-history-body">'+field('已保存配置','<select id="fcHistoryVersion" onchange="FlowConfiguration.selectHistoryVersion(this.value)">'+options(editor.versions.map(x=>({value:x.version,label:'V'+x.version+(Number(x.version)===editor.expectedVersion?' · 当前配置':' · 历史配置')})),editor.viewVersion)+'</select>','历史配置仅供只读查看，已有业务记录保持原引用。')+'</div></details>':'';
    const notice=historical?'<div id="fcHistoryNotice" class="fc-history-notice"><div><strong>当前查看历史配置 V'+e(editor.viewVersion)+'</strong><span>仅供只读查看；最新配置为 V'+e(editor.expectedVersion)+'。</span></div><button id="fcViewLatest" class="btn" onclick="FlowConfiguration.viewLatest()">返回最新配置</button></div>':readonly?'<div class="fc-detail-status"><span class="fc-version">当前配置 V'+e(editor.viewVersion)+'</span><span>只读详情</span></div>':'';
    const top='<div class="fc-form-grid">'+field('模板名称'+(readonly?'':' <span class="required">*</span>'),'<input id="fcName" value="'+e(v.name || '')+'"'+(readonly?' readonly':' placeholder="请输入模板名称" oninput="FlowConfiguration.touch()"')+'>')+field('模板系统标识','<input readonly value="'+e(editor.id || '保存时由系统生成')+'">')+(readonly?'':field('保存版本','<input readonly value="'+e(versionText)+'">'))+field('起始节点'+(readonly?'':' <span class="required">*</span>'),'<select id="fcStart"'+(readonly?' disabled':' onchange="FlowConfiguration.touch()"')+'>'+options(startItems,v.startNodeId || '',readonly?'未配置':'请选择起始节点')+'</select>',readonly?'':'需要您明确选择，不随添加节点自动设置。')+'</div>';
    const body=nodes.length?'<div id="fcNodes" class="fc-node-list">'+nodes.map((n,i)=>nodeCard(n,i,nodes)).join('')+'</div>':'<div id="fcNodes" class="fc-node-empty"><div class="fc-node-empty-symbol" aria-hidden="true">'+(readonly?'—':'＋')+'</div><h4>'+(readonly?'暂无节点配置':'尚未添加节点')+'</h4>'+(readonly?'':'<p>点击“添加节点”，逐个填写节点名称、类型、职责与后续路径。</p><button id="fcAddFirstNode" class="btn btn-primary" onclick="FlowConfiguration.addRow(\'node\')">添加第一个节点</button>')+'</div>';
    return notice+top+section('节点配置',readonly?'节点职责、处理方式与后续路径如下。':'按业务需要逐个配置。处理方式和节点流转均由人员主动发起。',body,readonly?'':'<button id="fcAddNode" class="btn" onclick="FlowConfiguration.addRow(\'node\')">+ 添加节点</button>')+history;
  }
  function nodeCard(n,index,nodes) {
    const expanded=editor.expanded.has(n.nodeId),readonly=editor.readOnly;
    const input=(key,label,control,hint,wide=false)=>'<div class="fc-node-field'+(wide?' wide':'')+'"><label for="'+e(nodeFieldId(n.nodeId,key))+'">'+label+'</label>'+control+(hint?'<small>'+hint+'</small>':'')+'</div>';
    const blank=!n.type,isProcess=n.type==='PROCESS',isTransfer=n.type==='TRANSFER',isEnd=n.type==='END',required=readonly?'':' <em>*</em>',disabled=readonly?' disabled':'';
    const next=nodes.filter(x=>(x.nodeId!==n.nodeId || (n.next || []).includes(n.nodeId))&&(!readonly || (n.next || []).includes(x.nodeId)));
    const paths=next.length?'<div id="'+e(nodeFieldId(n.nodeId,'next'))+'" class="fc-node-next-options" tabindex="-1">'+next.map(x=>'<label><input type="checkbox" data-node-next value="'+e(x.nodeId)+'"'+((n.next || []).includes(x.nodeId)?' checked':'')+(readonly||blank||isEnd?' disabled':'')+(readonly?'':' onchange="FlowConfiguration.pathChanged()"')+'><span data-next-label="'+e(x.nodeId)+'">'+e(nodeLabel(x,nodes.indexOf(x)))+'</span><small>'+e(x.nodeId)+'</small></label>').join('')+'</div>':'<p class="fc-muted">'+(readonly?'未配置后续节点。':'添加其他节点后可选择后续路径。')+'</p>';
    const methodHint=isProcess?(readonly?'此节点允许以下处理方式，由人员每次选择并启动。':'至少选择一种，由人员每次选择并启动，不自动执行。'):blank?(readonly?'尚未配置节点类型与处理方式。':'选“现有方式处理”后配置允许处理方式。'):'此节点类型不适用处理方式。';
    const methodField='<div class="fc-node-field wide fc-node-method-field" data-method-state="'+(isProcess?'applicable':blank?'unselected':'not-applicable')+'"><span>允许处理方式'+(isProcess?required:'')+'</span><div id="'+e(nodeFieldId(n.nodeId,'methods'))+'" class="fc-checks" tabindex="-1">'+Object.entries(methods).map(([value,label])=>'<label><input type="checkbox" data-node-method value="'+value+'"'+(isProcess&&(n.methods || []).includes(value)?' checked':'')+(readonly||!isProcess?' disabled':'')+(readonly?'':' onchange="FlowConfiguration.touch()"')+'>'+label+'</label>').join('')+'</div><small>'+methodHint+'</small></div>';
    return '<article class="fc-node-card" data-node-id="'+e(n.nodeId)+'"><div class="fc-node-card-head"><div class="fc-node-heading"><span class="fc-node-number">'+(index+1)+'</span><div><h4 data-node-title>'+e(nodeLabel(n,index))+'</h4><small>系统标识：'+e(n.nodeId)+' · 只读</small></div></div><div class="fc-actions"><button type="button" class="fc-link fc-node-toggle" aria-expanded="'+expanded+'" onclick="'+call('toggleNode',n.nodeId)+'">'+(expanded?'收起':readonly?'展开查看':'展开编辑')+'</button>'+(readonly?'':'<button type="button" class="fc-delete-row" onclick="'+call('removeRow','node',index)+'">删除节点</button>')+'</div></div><div class="fc-node-body"'+(expanded?'':' hidden')+'><div class="fc-node-form-grid">'+input('name','节点名称'+required,'<input id="'+e(nodeFieldId(n.nodeId,'name'))+'" data-node="name" aria-label="节点名称" value="'+e(n.name || '')+'"'+(readonly?' readonly':' placeholder="请输入节点名称" oninput="'+e('FlowConfiguration.updateNodeName('+JSON.stringify(n.nodeId)+',this.value)')+'"')+'>')+input('type','节点类型'+required,'<select id="'+e(nodeFieldId(n.nodeId,'type'))+'" data-node="type" aria-label="节点类型"'+disabled+(readonly?'':' onchange="'+call('redraw',n.nodeId)+'"')+'>'+options(Object.entries(nodeTypes).map(([value,label])=>({value,label})),n.type || '',readonly?'未配置':'请选择节点类型')+'</select>')+input('duty','节点职责'+required,'<select id="'+e(nodeFieldId(n.nodeId,'duty'))+'" data-node="duty" aria-label="节点职责"'+disabled+(readonly?'':' onchange="FlowConfiguration.touch()"')+'>'+options(Object.entries(duties).map(([value,label])=>({value,label})),n.duty || '',readonly?'未配置':'请选择节点职责')+'</select>',readonly?'':'本节点由哪个租户职责办理。')+methodField+'<div class="fc-node-field fc-node-target-field"'+(isTransfer?'':' hidden')+'><label for="'+e(nodeFieldId(n.nodeId,'target'))+'">转交目标类型'+required+'</label><select id="'+e(nodeFieldId(n.nodeId,'target'))+'" data-node="target" aria-label="转交目标类型"'+(readonly||!isTransfer?' disabled':'')+(readonly?'':' onchange="FlowConfiguration.touch()"')+'>'+options([{value:'STORE',label:'同品牌门店'},{value:'HQ',label:'同品牌总部'}],n.targetKind || '',readonly?'未配置':'请选择目标类型')+'</select>'+(readonly?'':'<small>总部下发门店、门店上交总部，不能门店互转。</small>')+'</div><div class="fc-node-field wide"><span>允许后续节点'+(!isEnd?required:'')+'</span>'+(isEnd?'<p class="fc-node-end-note">结束节点没有后续出口。</p>':paths)+(blank&&!readonly?'<small>选择节点类型后再配置后续路径。</small>':'')+'</div></div>'+edgeConditions(n,nodes)+'</div></article>';
  }
  const conditionNames={CALL_STATUS_IN:'通话状态属于任一所选值',TAGS_CONTAINS_ANY:'多选字段包含任一所选项',TAGS_CONTAINS_ALL:'多选字段包含全部所选项'};
  function stableId(prefix) {return prefix+'-'+(window.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));}
  function conditionDirectory() {
    try{return S()?.conditionCatalog?.(editor?.brandId || routeEditor?.brandId || brandId) || {status:'failed',message:'条件选项暂不可读取，请稍后重试。'};}
    catch(error){return {status:'failed',message:error.message || '条件选项读取失败。'};}
  }
  function syncEdges() {
    if(!editor)return;const v=editor.values,prior=v.edges || [];
    v.edges=(v.nodes || []).flatMap(n=>(n.type==='END'?[]:n.next || []).map(to=>{
      const old=prior.find(edge=>edge.fromNodeId===n.nodeId&&edge.toNodeId===to);
      return old || {edgeId:stableId('EDGE'),fromNodeId:n.nodeId,toNodeId:to,conditions:{enabled:false,mode:'',rules:[]}};
    }));
  }
  function edgeControlId(id) {return 'fc-edge-'+id;}
  function edgeConditions(node,nodes) {
    const rows=(editor.values.edges || []).filter(edge=>edge.fromNodeId===node.nodeId);
    if(!rows.length)return '';
    const readonly=editor.readOnly,directory=conditionDirectory(),data=directory.status==='success'?directory.data:null;
    return '<div class="fc-edge-list"><div class="fc-edge-intro">后续路径附加条件 <small>仅在人员确认推进或转交时核对；本节点启动处理方式沿用原准入。</small></div>'+
      rows.map(edge=>{
        const c=edge.conditions || {enabled:false,mode:'',rules:[]},target=nodes.find(n=>n.nodeId===edge.toNodeId),disabled=readonly?' disabled':'';
        return '<section id="'+e(edgeControlId(edge.edgeId))+'" class="fc-edge-card" data-edge-id="'+e(edge.edgeId)+'" tabindex="-1"><div class="fc-edge-head"><strong>'+e(nodeLabel(node,nodes.indexOf(node)))+' → '+e(target?nodeLabel(target,nodes.indexOf(target)):edge.toNodeId)+'</strong><label class="fc-edge-switch"><input type="checkbox" data-edge-enabled'+(c.enabled?' checked':'')+disabled+(readonly?'':' onchange="FlowConfiguration.conditionChanged()"')+'>启用附加条件</label></div>'+
          (!c.enabled?'<p class="fc-muted">沿用原节点准入，无附加条件。</p>':(data?'':message(directory.message || '条件目录未能可靠读取。'))+'<div class="fc-edge-mode">'+field('组合方式'+(readonly?'':' <span class="required">*</span>'),'<select data-edge-mode'+disabled+(readonly?'':' onchange="FlowConfiguration.conditionChanged()"')+'>'+options([{value:'ALL',label:'满足全部条件（ALL）'},{value:'ANY',label:'满足任一条件（ANY）'}],c.mode,'请选择组合方式')+'</select>')+'<p>每条通话状态内多选为任一匹配；多条路径同时符合时仍由人员选择。</p></div><div class="fc-condition-rules">'+(c.rules || []).map((rule,i)=>conditionRule(edge,rule,i,data,readonly)).join('')+'</div>'+(!c.rules?.length?'<p class="fc-condition-empty">尚未添加条件。开启后至少添加一条，并明确选择判断值。</p>':'')+(readonly?'':'<button type="button" class="btn" onclick="'+call('addConditionRule',edge.edgeId)+'">+ 添加条件</button>'))+'</section>';
      }).join('')+'<p class="fc-condition-source">通话取当前负责租户本轮最近一次已结束通话；多选字段取记录当前有效已保存值。读取或定义冲突时待核，不会自动推进。如果当前尚无通话且节点没有产生取值的合法动作，请调整条件或保留合法的无附加条件路径。</p></div>';
  }
  function conditionRule(edge,rule,index,data,readonly) {
    const disabled=readonly?' disabled':'',isCall=rule.operator==='CALL_STATUS_IN',isTags=['TAGS_CONTAINS_ANY','TAGS_CONTAINS_ALL'].includes(rule.operator);
    const ops=(data?.operators || Object.keys(conditionNames)).map(value=>({value,label:conditionNames[value] || value}));
    let body='';
    if(isCall){const known=data?.callStatuses || [],missing=(rule.values || []).filter(value=>!known.some(x=>x.value===value));body='<div class="fc-condition-values" data-condition-values>'+known.concat(missing.map(value=>({value,label:value+'（当前目录不可用）'}))).map(value=>'<label><input type="checkbox" data-rule-value value="'+e(value.value)+'"'+((rule.values || []).includes(value.value)?' checked':'')+(readonly||!data?' disabled':'')+(readonly?'':' onchange="FlowConfiguration.touch()"')+'>'+e(value.label)+'</label>').join('')+'</div>';}
    if(isTags){const fields=data?.tagFields || [],selected=fields.find(f=>(f.id || f.fieldId)===rule.fieldId),missing=rule.fieldId&&!selected;const fieldItems=fields.map(f=>({value:f.id || f.fieldId,label:f.label}));if(missing)fieldItems.push({value:rule.fieldId,label:rule.fieldId+'（当前字段不可用）'});
      body=field('业务分类多选字段','<select data-rule-field'+disabled+(readonly?'':' onchange="'+call('changeConditionField',edge.edgeId,rule.ruleId)+'"')+'>'+options(fieldItems,rule.fieldId,'请选择业务分类多选字段')+'</select>','直接选择参与判断的多选字段和选项。关联模板的业务分类中需已添加并显示该字段。')+(selected?'<div class="fc-condition-values">'+(selected.options || []).map(option=>'<label><input type="checkbox" data-rule-option value="'+e(option.id)+'"'+((rule.optionIds || []).includes(option.id)?' checked':'')+disabled+(readonly?'':' onchange="FlowConfiguration.touch()"')+'>'+e(option.label)+'</label>').join('')+((rule.optionIds || []).filter(id=>!selected.options?.some(o=>o.id===id)).map(id=>'<label class="fc-condition-invalid"><input type="checkbox" data-rule-option checked disabled value="'+e(id)+'">'+e(id)+'（选项不可用）</label>').join(''))+'</div>':rule.fieldId?'<p class="fc-condition-invalid">原字段或选项不可读取，请核对后配置。</p>':'');
    }
    return '<div class="fc-condition-rule" data-rule-id="'+e(rule.ruleId)+'"><div class="fc-condition-rule-head"><span>条件 '+(index+1)+'</span>'+(readonly?'':'<button type="button" class="fc-delete-row" onclick="'+call('removeConditionRule',edge.edgeId,rule.ruleId)+'">删除条件</button>')+'</div>'+field('判断内容'+(readonly?'':' <span class="required">*</span>'),'<select data-rule-operator'+disabled+(readonly?'':' onchange="'+call('changeConditionOperator',edge.edgeId,rule.ruleId)+'"')+'>'+options(ops,rule.operator,'请选择判断内容')+'</select>')+body+'</div>';
  }
  function readEdgeValues() {
    if(!editor||editor.readOnly)return;
    document.querySelectorAll('#fcNodes [data-edge-id]').forEach(card=>{
      const edge=editor.values.edges?.find(x=>x.edgeId===card.dataset.edgeId);if(!edge)return;
      const c=edge.conditions ||= {enabled:false,mode:'',rules:[]};c.enabled=card.querySelector('[data-edge-enabled]')?.checked===true;
      // The switch changes before this handler runs. Capture any still-visible
      // controls when disabling; when re-enabling, absent controls keep the draft.
      const mode=card.querySelector('[data-edge-mode]');if(mode)c.mode=mode.value;
      (c.rules || []).forEach(rule=>{const row=Array.from(card.querySelectorAll('[data-rule-id]')).find(x=>x.dataset.ruleId===rule.ruleId);if(!row)return;
        rule.operator=row.querySelector('[data-rule-operator]')?.value || '';
        if(rule.operator==='CALL_STATUS_IN'){rule.values=Array.from(row.querySelectorAll('[data-rule-value]:checked')).map(x=>x.value);delete rule.fieldId;delete rule.optionIds;}
        else if(['TAGS_CONTAINS_ANY','TAGS_CONTAINS_ALL'].includes(rule.operator)){rule.fieldId=row.querySelector('[data-rule-field]')?.value || '';rule.optionIds=Array.from(row.querySelectorAll('[data-rule-option]:checked')).map(x=>x.value);delete rule.values;}
      });
    });
  }
  function pathChanged() {if(!editor||editor.readOnly||editor.busy||editor.pending)return;readValues();touch();draw();}
  function conditionChanged() {pathChanged();}
  function addConditionRule(edgeId) {if(!editor||editor.readOnly||editor.busy||editor.pending)return;readValues();const edge=editor.values.edges.find(x=>x.edgeId===edgeId);if(!edge?.conditions?.enabled)return;edge.conditions.rules.push({ruleId:stableId('RULE'),operator:''});touch();draw();}
  function removeConditionRule(edgeId,ruleId) {if(!editor||editor.readOnly||editor.busy||editor.pending)return;readValues();const c=editor.values.edges.find(x=>x.edgeId===edgeId)?.conditions;if(!c)return;c.rules=c.rules.filter(r=>r.ruleId!==ruleId);touch();draw();}
  function changeConditionOperator(edgeId,ruleId) {if(!editor||editor.readOnly||editor.busy||editor.pending)return;readValues();const r=editor.values.edges.find(x=>x.edgeId===edgeId)?.conditions?.rules?.find(x=>x.ruleId===ruleId);if(!r)return;delete r.values;delete r.fieldId;delete r.optionIds;if(r.operator==='CALL_STATUS_IN')r.values=[];else if(r.operator){r.fieldId='';r.optionIds=[];}touch();draw();}
  function changeConditionField(edgeId,ruleId) {if(!editor||editor.readOnly||editor.busy||editor.pending)return;readValues();const r=editor.values.edges.find(x=>x.edgeId===edgeId)?.conditions?.rules?.find(x=>x.ruleId===ruleId);if(!r)return;r.optionIds=[];touch();draw();}
  function validateConditions() {
    const rows=(editor.values.edges || []).filter(edge=>edge.conditions?.enabled);if(!rows.length)return null;
    const dir=conditionDirectory(),bad=(edge,text)=>({text,id:edgeControlId(edge.edgeId)});
    if(dir.status!=='success')return bad(rows[0],dir.message || '条件目录尚不可核，不能保存条件配置。');
    for(const edge of rows){const c=edge.conditions;if(!['ALL','ANY'].includes(c.mode))return bad(edge,'请为已启用的路径条件选择组合方式。');if(!c.rules?.length)return bad(edge,'启用路径条件后，请至少添加一条规则。');
      for(const r of c.rules){if(!dir.data.operators.includes(r.operator))return bad(edge,'请选择有效的条件判断内容。');if(r.operator==='CALL_STATUS_IN'){if(!r.values?.length||r.values.some(v=>!dir.data.callStatuses.some(x=>x.value===v)))return bad(edge,'请明确选择至少一个有效通话状态。');}
        else{const f=dir.data.tagFields.find(f=>(f.id || f.fieldId)===r.fieldId);if(!f||!r.optionIds?.length||r.optionIds.some(id=>!f.options.some(o=>o.id===id)))return bad(edge,'请为多选字段条件选择可用业务分类字段及至少一个有效选项。');}}
    }return null;
  }
  function readValues() {
    if(!editor || editor.pending || editor.readOnly)return;
    const v=editor.values;v.name=read('fcName');editor.outcome=read('fcOutcome') || editor.outcome;v.startNodeId=read('fcStart');
    readEdgeValues();
    v.nodes=Array.from(document.querySelectorAll('#fcNodes .fc-node-card')).map(card=>({nodeId:card.dataset.nodeId,name:card.querySelector('[data-node="name"]').value.trim(),type:card.querySelector('[data-node="type"]').value,duty:card.querySelector('[data-node="duty"]').value,methods:Array.from(card.querySelectorAll('[data-node-method]:checked')).map(x=>x.value),next:Array.from(card.querySelectorAll('[data-node-next]:checked')).map(x=>x.value),targetKind:card.querySelector('[data-node="target"]')?.value || ''}));
    syncEdges();
  }
  function toggleNode(nodeId) {
    if(!editor || editor.busy || editor.pending)return;
    if(editor.expanded.has(nodeId))editor.expanded.delete(nodeId);else editor.expanded.add(nodeId);
    const card=Array.from(document.querySelectorAll('#fcNodes .fc-node-card')).find(el=>el.dataset.nodeId===nodeId);if(!card)return;
    card.querySelector('.fc-node-body').hidden=!editor.expanded.has(nodeId);const button=card.querySelector('.fc-node-toggle');button.setAttribute('aria-expanded',String(editor.expanded.has(nodeId)));button.textContent=editor.expanded.has(nodeId)?'收起':editor.readOnly?'展开查看':'展开编辑';
  }
  function updateNodeName(nodeId,value) {
    if(!editor || editor.busy || editor.pending || editor.readOnly)return;touch();
    const node=editor.values.nodes.find(n=>n.nodeId===nodeId);if(!node)return;node.name=value;
    const label=nodeLabel(node,editor.values.nodes.indexOf(node));
    document.querySelectorAll('[data-next-label]').forEach(el=>{if(el.dataset.nextLabel===nodeId)el.textContent=label;});
    const card=Array.from(document.querySelectorAll('#fcNodes .fc-node-card')).find(el=>el.dataset.nodeId===nodeId);if(card)card.querySelector('[data-node-title]').textContent=label;
    const option=Array.from(document.getElementById('fcStart')?.options || []).find(el=>el.value===nodeId);if(option)option.textContent=label+' · '+nodeId;
  }
  function focusNodeField(nodeId,key) {
    if(nodeId){editor?.expanded.add(nodeId);const card=Array.from(document.querySelectorAll('#fcNodes .fc-node-card')).find(el=>el.dataset.nodeId===nodeId);if(card)card.querySelector('.fc-node-body').hidden=false;}
    const target=document.getElementById(nodeId?nodeFieldId(nodeId,key):key);const edgeCard=target?.closest?.('.fc-node-card');if(edgeCard){editor?.expanded.add(edgeCard.dataset.nodeId);edgeCard.querySelector('.fc-node-body').hidden=false;const toggle=edgeCard.querySelector('.fc-node-toggle');toggle?.setAttribute('aria-expanded','true');if(toggle)toggle.textContent='收起';}target?.focus();target?.scrollIntoView?.({block:'nearest'});
  }
  function validateEditor() {
    const v=editor.values,problem=(text,nodeId,key)=>({text,nodeId,key});
    if(!String(v.name || '').trim())return problem('请输入模板名称。',null,'fcName');
    if(!v.nodes.length)return problem('请至少添加一个节点，再配置起始和结束路径。',null,'fcAddNode');
    for(let i=0;i<v.nodes.length;i++){
      const n=v.nodes[i],prefix='第'+(i+1)+'个节点';
      if(!n.name.trim())return problem(prefix+'：请输入节点名称。',n.nodeId,'name');
      if(!Object.hasOwn(nodeTypes,n.type))return problem(prefix+'：请选择节点类型。',n.nodeId,'type');
      if(!Object.hasOwn(duties,n.duty))return problem(prefix+'：请选择节点职责。',n.nodeId,'duty');
      if(n.type==='PROCESS'&&(!n.methods.length||n.methods.some(m=>!Object.hasOwn(methods,m))))return problem(prefix+'：请至少选择一种允许处理方式。',n.nodeId,'methods');
      if(n.type==='TRANSFER'){
        if(!['HQ','STORE'].includes(n.duty))return problem(prefix+'：转交节点职责须明确为总部或门店。',n.nodeId,'duty');
        if(!['HQ','STORE'].includes(n.targetKind))return problem(prefix+'：请选择转交目标类型。',n.nodeId,'target');
        if(n.targetKind!==(n.duty==='HQ'?'STORE':'HQ'))return problem(prefix+'：总部只能下发门店，门店只能上交总部。',n.nodeId,'target');
      }
      if(n.type!=='END'&&!n.next.length)return problem(prefix+'：请选择至少一个后续节点。',n.nodeId,'next');
      if(n.next.some(id=>!v.nodes.some(target=>target.nodeId===id)))return problem(prefix+'：后续路径指向已不存在的节点，请重新选择。',n.nodeId,'next');
    }
    if(!v.startNodeId||!v.nodes.some(n=>n.nodeId===v.startNodeId))return problem('请选择有效的起始节点。',null,'fcStart');
    if(!v.nodes.some(n=>n.type==='END'))return problem('请添加并配置结束节点，保证流程有可达的结束路径。',null,'fcAddNode');
    const reachable=id=>{const seen=new Set(),queue=[id];while(queue.length){const next=queue.shift();if(seen.has(next))continue;seen.add(next);const n=v.nodes.find(n=>n.nodeId===next);if(n)queue.push(...n.next);}return seen;};
    const entered=reachable(v.startNodeId);for(const n of v.nodes){if(!entered.has(n.nodeId))return problem('节点“'+n.name+'”无法从起始节点到达，请检查后续路径。',n.nodeId,'type');if(![...reachable(n.nodeId)].some(id=>v.nodes.find(n=>n.nodeId===id)?.type==='END'))return problem('节点“'+n.name+'”没有可达的结束路径，请检查后续节点。',n.nodeId,'type');}
    const conditionProblem=validateConditions();if(conditionProblem)return problem(conditionProblem.text,null,conditionProblem.id);
    return null;
  }
  function redraw(nodeId) {
    if(!editor || editor.pending || editor.busy || editor.readOnly)return;readValues();touch();
    const n=editor.values.nodes.find(n=>n.nodeId===nodeId);if(n){if(n.type!=='PROCESS')n.methods=[];if(n.type!=='TRANSFER')n.targetKind='';if(!n.type||n.type==='END')n.next=[];}
    syncEdges();draw();
  }
  function addRow(kind) {
    if(!editor || editor.pending || editor.busy || editor.readOnly || kind!=='node')return;readValues();touch();
    let i=1;while(editor.usedNodeIds.has('node-'+i))i++;const nodeId='node-'+i;editor.usedNodeIds.add(nodeId);
    editor.values.nodes.push({nodeId,name:'',type:'',duty:'',methods:[],next:[],targetKind:''});editor.expanded.add(nodeId);draw();requestAnimationFrame(()=>focusNodeField(nodeId,'name'));
  }
  function removeRow(kind,index) {
    if(!editor || editor.pending || editor.busy || editor.readOnly || kind!=='node')return;readValues();touch();
    const removed=editor.values.nodes.splice(index,1)[0];if(!removed)return;
    editor.expanded.delete(removed.nodeId);editor.values.nodes.forEach(n=>{n.next=n.next.filter(id=>id!==removed.nodeId);});
    if(editor.values.startNodeId===removed.nodeId){editor.values.startNodeId='';editor.status='已删除起始节点，请重新选择起始节点并检查路径。';editor.statusKind='pending';}
    syncEdges();draw();
  }
  function simulation() {return '<details class="fc-simulation"><summary>本地模拟场景</summary><div class="fc-form-grid">'+field('本次保存响应','<select id="fcOutcome" onchange="FlowConfiguration.touch()">'+options([{value:'success',label:'明确保存成功'},{value:'fail',label:'明确保存失败'},{value:'unknown-committed',label:'已保存，响应待核'},{value:'unknown-uncommitted',label:'未保存，响应待核'},{value:'unknown-pending',label:'结果仍待核'}],editor.outcome)+'</select>','只模拟本方保存与响应，不连接正式服务。')+'</div></details>';}
  // Reconcile this editor in place. Reopening a PlatformUI layer resets its
  // scroll container and focuses the panel, even for a single condition change.
  function editorElementKey(node) {
    if(node.nodeType!==1)return '';
    if(node.id)return 'id:'+node.id;
    for(const name of ['data-node-id','data-edge-id','data-rule-id','data-node','data-next-label','data-node-title','data-edge-enabled','data-edge-mode','data-rule-operator','data-rule-field','data-node-next','data-node-method','data-rule-value','data-rule-option']) {
      if(node.hasAttribute(name))return node.tagName+':'+name+':'+node.getAttribute(name)+':'+(node.getAttribute('value') || '');
    }
    if(node.tagName==='OPTION')return 'option:'+node.value;
    if(node.tagName==='LABEL') {
      const control=Array.from(node.children).find(child=>['INPUT','SELECT','TEXTAREA'].includes(child.tagName));
      const key=control && editorElementKey(control);if(key)return 'label:'+key;
    }
    return '';
  }
  function syncEditorElement(target,source) {
    if(target.nodeType!==1) {if(target.nodeValue!==source.nodeValue)target.nodeValue=source.nodeValue;return;}
    // Details are local presentation state, independent of the saved template.
    const keepOpen=target.tagName==='DETAILS';
    for(const attr of Array.from(target.attributes))if(!(keepOpen&&attr.name==='open')&&!source.hasAttribute(attr.name))target.removeAttribute(attr.name);
    for(const attr of Array.from(source.attributes))if(!(keepOpen&&attr.name==='open')&&target.getAttribute(attr.name)!==attr.value)target.setAttribute(attr.name,attr.value);
    const children=Array.from(target.childNodes),used=new Set(),keyed=new Map(children.map(child=>[editorElementKey(child),child]).filter(([key])=>key));
    let cursor=target.firstChild;
    for(const next of Array.from(source.childNodes)) {
      const key=editorElementKey(next),matches=child=>child&&!used.has(child)&&child.nodeType===next.nodeType&&child.nodeName===next.nodeName&&editorElementKey(child)===key;
      let child=key?keyed.get(key):matches(cursor)?cursor:children.find(matches);
      if(!matches(child))child=null;
      if(child) {if(child!==cursor)target.insertBefore(child,cursor);used.add(child);syncEditorElement(child,next);}
      else {child=next.cloneNode(true);target.insertBefore(child,cursor);}
      cursor=child.nextSibling;
    }
    for(const child of children)if(!used.has(child))child.remove();
    // Dirty form controls have live properties which HTML attributes cannot reset.
    if(['INPUT','SELECT','TEXTAREA'].includes(target.tagName)) {
      if(target.tagName==='INPUT'&&['checkbox','radio'].includes(target.type))target.checked=source.checked;
      if(target.type!=='file'&&target.value!==source.value)target.value=source.value;
    }
  }
  function updateEditorLayer(layer,content) {
    const fragment=document.createElement('template');fragment.innerHTML=content;
    const body=layer.querySelector('.fc-editor-body'),scrollTop=body.scrollTop,scrollLeft=body.scrollLeft;
    // Only the body/footer belong to this renderer; PlatformUI owns the header,
    // navigation, discard baseline and return focus for the lifetime of the view.
    syncEditorElement(body,fragment.content.querySelector('.fc-editor-body'));
    syncEditorElement(layer.querySelector('.layer-footer'),fragment.content.querySelector('.layer-footer'));
    body.scrollTop=scrollTop;body.scrollLeft=scrollLeft;
  }
  function draw() {
    if(!editor) return;
    const data=getCatalog(editor.brandId);
    if(data.status!=='success') {editor.status=data.message;editor.statusKind='error';}
    const v=editor.values,kind=editor.kind,title=kind==='template'?(editor.readOnly?'模板详情':editor.id?'编辑模板':'新增流转规则模板'):(editor.id?'修改业务分类配置':'创建业务分类');
    const body=templateEditor(v);
    const current=editor;
    const content='<div class="layer-header"><div><h2>'+title+'</h2><p>品牌 '+e(editor.brandId)+(editor.readOnly?' · 查看配置 V'+e(editor.viewVersion):editor.id?' · 原保存版本 V'+editor.expectedVersion:' · 新建配置')+'</p></div><button aria-label="关闭" onclick="FlowConfiguration.cancel()">×</button></div><div class="layer-body fc-editor-body">'+body+(editor.id&&!editor.readOnly?'<div class="fc-historical">本次保存会生成新版本；原有分类关联和记录继续使用已固定版本。</div>':'')+(editor.readOnly?'':simulation())+'<div id="fcStatus" class="fc-status">'+(editor.status?message(editor.status,editor.statusKind):'')+'</div></div><div class="layer-footer"><span class="fc-editor-footer-note">'+(editor.readOnly?'模板配置只读展示。':editor.pending?'结果待核，请先核对同次保存结果。':'本次仅保存配置版本，不会启动呼叫、推进节点或迁移存量。')+'</span><button class="btn" onclick="FlowConfiguration.cancel()" '+(editor.busy?'disabled':'')+'>'+(editor.readOnly?'关闭':'取消')+'</button>'+(editor.readOnly?'':editor.pending?'<button class="btn btn-primary" id="fcReconcile" onclick="FlowConfiguration.reconcile()">核对同次办理结果</button>':'<button class="btn btn-primary" id="fcSave" onclick="FlowConfiguration.save()">'+(editor.busy?'正在提交…':editor.id?'保存新版本':'保存模板')+'</button>')+'</div>';
    let layer=document.getElementById(layerId);
    if(layer?._flowEditor===current)updateEditorLayer(layer,content);
    else {
      ui.openLayer(layerId,content,'fc-editor-dialog'+(editor.readOnly?' fc-readonly-dialog':''),{objectKey:'flow-config-'+kind+'-'+(editor.id || 'new'),isDirty:()=>editor===current && (editor.dirty || JSON.stringify(editor.values)!==editor.initial),onBackdropClick:()=>cancel()});
      layer=document.getElementById(layerId);layer._flowEditor=current;
    }
    if(editor.readOnly)document.querySelectorAll('#'+layerId+' .fc-editor-body input, #'+layerId+' .fc-editor-body select, #'+layerId+' .fc-editor-body textarea').forEach(n=>{if(n.id!=='fcHistoryVersion')n.disabled=true;});
    if(editor.pending || editor.busy) document.querySelectorAll('#'+layerId+' .fc-editor-body input, #'+layerId+' .fc-editor-body select, #'+layerId+' .fc-editor-body textarea, #'+layerId+' .fc-editor-body button').forEach(n=>{n.disabled=true;});
  }
  function status(text,kind) {if(!editor)return;editor.status=text;editor.statusKind=kind;draw();}
  function cancel() {if(editor?.busy)return;if(editor?.pending)return status('本次已经提交且结果待核，请先核对同次保存结果后再结束。','pending');close();}
  function successful(result) {
    const num=result.data?.version || editor.expectedVersion && editor.expectedVersion+1 || 1;
    saved={brandId:editor.brandId,text:(editor.kind==='template'?'模板':'分类配置')+'已明确保存为 V'+num+'；原版本与既有记录保持。'};
    close(true);refresh();showToast('已明确保存成功','success');
  }
  function handleResult(result) {
    if(!editor)return;
    editor.busy=false;
    if(result?.status==='success') return successful(result);
    editor.pending=result?.status==='unknown';if(!editor.pending)editor.requestId=newRequestId();
    status(result?.message || (editor.pending?'本次保存结果待核，请先核对同次实际结果':'保存未成功，请核对填写内容'),editor.pending?'pending':'error');
  }
  function save() {
    if(!editor || editor.busy || editor.pending || editor.readOnly)return;
    readValues();
    const invalid=validateEditor();if(invalid){status(invalid.text,'error');requestAnimationFrame(()=>focusNodeField(invalid.nodeId,invalid.key));return;}
    if(!isActive())return status('当前工作范围或配置资格已变化，请重新打开表单。','error');
    const current=editor;editor.busy=true;editor.status='提交中，正在复核当前资格、原版本与配置条件…';editor.statusKind='pending';draw();
    setTimeout(()=>{
      if(editor!==current)return;
      if(!isActive()){editor.busy=false;return status('当前资格已变化，本次未继续提交。','error');}
      try {handleResult(S().saveTemplate(clone(editor.values),{requestId:editor.requestId,expectedVersion:editor.expectedVersion,outcome:editor.outcome}));}
      catch(err){editor.busy=false;status(err.message || '配置保存无法完成','error');}
    },180);
  }
  function reconcile() {
    if(!editor || !editor.pending || editor.busy)return;
    if(!isActive())return status('当前资格已变化，不能读取本次保存结果。','pending');
    let result;try{result=S().reconcile(editor.requestId);}catch(error){return status(error.message || '核对失败，本次保存仍待核。','pending');}
    if(result.data?.status==='success')return successful({status:'success',data:result.data.result,message:result.message});
    if(result.data?.status==='failed'){editor.pending=false;editor.requestId=newRequestId();return status(result.message || '此前未保存成功，填写内容已保留。','error');}
    status(result.message || '同次保存结果仍待核，请保留当前上下文。','pending');
  }
  function templateUsage(id) {try{return S()?.templateUsage?.(id) || {status:'failed',message:'模板引用状态暂不可读取，请重新查询。'};}catch(error){return {status:'failed',message:error.message || '模板引用状态读取失败。'};}}
  function deleteActive() {return deletion && deletion.scopeKey===ctxKey(context().data) && deletion.brandId===brandId && canConfigure(deletion.brandId);}
  function openDelete(id) {
    const data=catalogForCurrent();if(data.status!=='success'||!canConfigure(brandId))return showToast(data.message || '当前无模板维护资格','warning');
    const row=data.data.templates.find(t=>identity(t)===id);if(!row)return showToast('该模板已不存在或不在当前品牌范围。','warning');
    const usage=templateUsage(id);deletion={templateId:id,brandId,scopeKey,expectedVersion:versionNumber(row),usage:usage.status==='success'?usage.data:null,name:versionOf(row)?.name || row.name,requestId:newRequestId(),busy:false,pending:false,outcome:'success',status:usage.status==='success'?'':usage.message,statusKind:'error'};drawDelete();
  }
  function drawDelete() {
    if(!deletion)return;const d=deletion,u=d.usage,references=u?.references || [],allowed=u?.canDelete===true;
    const reason=!u?message(d.status || '未能可靠读取模板引用，请关闭后重试。'):allowed?'<div class="fc-note">确认删除此模板？删除后不再出现在可选模板中。本次操作不会解除分类关联或改动业务记录。</div>':'<div class="fc-delete-blocked" role="status"><strong>此模板正在使用，暂不能删除</strong><p>请根据以下引用核对配置。已有记录固定使用的版本会继续保留。</p>'+(references.length?'<ul>'+references.map(r=>'<li>'+e(r.label || r.kind)+(r.count!==undefined?' · '+e(r.count)+' 处':'')+'</li>').join('')+'</ul>':'<p>引用状态尚未满足删除条件。</p>')+'</div>';
    const status=d.status?message(d.status,d.statusKind):'';
    const simulation=allowed?'<details class="fc-simulation"><summary>本地模拟场景</summary>'+field('本次删除响应','<select id="fcDeleteOutcome" onchange="FlowConfiguration.setDeleteOutcome(this.value)">'+options([{value:'success',label:'明确删除成功'},{value:'fail',label:'明确删除失败'},{value:'unknown-committed',label:'已删除，响应待核'},{value:'unknown-uncommitted',label:'未删除，响应待核'},{value:'unknown-pending',label:'结果仍待核'}],d.outcome)+'</select>')+'</details>':'';
    ui.openLayer(deleteLayerId,'<div class="layer-header"><h2>删除流转规则模板</h2><button aria-label="关闭" onclick="FlowConfiguration.closeDelete()">×</button></div><div class="layer-body fc-delete-body"><dl class="fc-delete-facts"><div><dt>模板名称</dt><dd>'+e(u?.name || d.name)+'</dd></div><div><dt>模板标识</dt><dd>'+e(d.templateId)+'</dd></div><div><dt>所属品牌</dt><dd>'+e(d.brandId)+'</dd></div><div><dt>最新保存版本</dt><dd>V'+e(u?.latestVersion || d.expectedVersion)+'</dd></div></dl>'+reason+simulation+'<div id="fcDeleteStatus">'+status+'</div></div><div class="layer-footer"><button class="btn" onclick="FlowConfiguration.closeDelete()"'+(d.busy?' disabled':'')+'>'+(d.pending?'关闭':'取消')+'</button>'+(d.pending?'<button id="fcDeleteReconcile" class="btn btn-primary" onclick="FlowConfiguration.reconcileDelete()">核对同次删除结果</button>':'<button id="fcDeleteConfirm" class="btn btn-danger" data-local-action="delete-template" onclick="FlowConfiguration.confirmDelete()"'+(!allowed||d.busy?' disabled':'')+'>'+(d.busy?'正在提交…':'确认删除')+'</button>')+'</div>','small fc-delete-dialog',{objectKey:'delete-flow-template-'+d.templateId,onBackdropClick:()=>closeDelete()});
    if(d.pending||d.busy)document.querySelectorAll('#'+deleteLayerId+' .layer-body input,#'+deleteLayerId+' .layer-body select,#'+deleteLayerId+' .layer-body button').forEach(el=>{el.disabled=true;});
  }
  function setDeleteOutcome(value) {if(deletion&&!deletion.busy&&!deletion.pending)deletion.outcome=value;}
  function closeDelete(force) {if(deletion?.busy&&!force)return;deletion=null;ui.closeLayer(deleteLayerId);}
  function deleteSuccessful(result) {const target=deletion;if(!target)return;saved={brandId:target.brandId,text:'模板“'+(target.usage?.name || target.name)+'”已删除。'};closeDelete(true);refresh();showToast('模板已删除','success');}
  function confirmDelete() {
    if(!deletion||deletion.busy||deletion.pending||deletion.usage?.canDelete!==true)return;
    if(!deleteActive()){deletion.status='当前品牌或维护资格已变化，请重新打开删除确认。';deletion.statusKind='error';return drawDelete();}
    const current=deletion;current.busy=true;current.status='正在核对模板版本、引用与当前资格…';current.statusKind='pending';drawDelete();
    setTimeout(()=>{
      if(deletion!==current)return;
      if(!deleteActive()){current.busy=false;current.status='当前资格已变化，未继续提交删除。';current.statusKind='error';return drawDelete();}
      let result;try{result=S().deleteTemplate({templateId:current.templateId,brandId:current.brandId},{requestId:current.requestId,expectedVersion:current.expectedVersion,expectedUsageFingerprint:current.usage.fingerprint,outcome:current.outcome});}catch(error){result={status:'failed',message:error.message || '删除未能完成，请保留当前上下文。'};}
      current.busy=false;if(result.status==='success')return deleteSuccessful(result);
      current.pending=result.status==='unknown';current.status=result.message || (current.pending?'删除结果待核，请核对同次结果。':'删除失败，模板未确认删除。');current.statusKind=current.pending?'pending':'error';
      if(!current.pending){
        current.requestId=newRequestId();const usage=templateUsage(current.templateId);
        if(usage.status==='success')current.usage=usage.data;else{current.usage=null;current.status+=' 引用状态未能重新读取：'+(usage.message || '请关闭后重新打开确认。');}
        if(['STALE_VERSION','VERSION_CONFLICT','TEMPLATE_VERSION_CHANGED'].includes(result.error?.code)||/版本.*变化|版本.*更新/.test(result.message || '')){current.usage=null;current.status+=' 请关闭后重新打开，核对最新版本再删除。';}
      }
      drawDelete();if(current.pending)refresh();
    },180);
  }
  function reconcileDelete() {
    if(!deletion||!deletion.pending||deletion.busy)return;
    if(!deleteActive()){deletion.status='当前资格已变化，不能核对本次删除。';deletion.statusKind='pending';return drawDelete();}
    let result;try{result=S().reconcile(deletion.requestId);}catch(error){deletion.status=error.message || '核对失败，原删除仍待核。';deletion.statusKind='pending';return drawDelete();}
    if(result.data?.status==='success')return deleteSuccessful(result);
    if(result.data?.status==='failed'){
      deletion.pending=false;deletion.requestId=newRequestId();deletion.status=result.message || '同次结果已核对：此前未成功删除。';deletion.statusKind='error';const usage=templateUsage(deletion.templateId);if(usage.status==='success')deletion.usage=usage.data;else{deletion.usage=null;deletion.status+=' 引用状态未能重新读取：'+(usage.message || '请关闭后重新打开确认。');}
    }else{deletion.status=result.message || '同次删除结果仍待核，请保留本次请求。';deletion.statusKind='pending';}
    drawDelete();refresh();
  }
  function bindingCatalog(scope) {
    if(!scope?.brandId || !canConfigure(scope.brandId))return {status:'failed',message:'当前无该品牌流转模板配置资格'};
    return getCatalog(scope.brandId);
  }
  function bindingTemplate(data,ref) {if(!ref)return null;const row=data.templates?.find(t=>identity(t)===ref.templateId);if(!row)return null;return row.versions?.length?row.versions.find(v=>Number(v.version)===Number(ref.version)) || null:Number(row.version || row.latestVersion)===Number(ref.version)?row:null;}
  function bindingRefLabel(data,ref) {const row=bindingTemplate(data,ref);return ref?(row?.name || ref.templateId)+' · V'+ref.version:'未配置';}
  function flowBindingSummary(binding,scope) {
    const data=bindingCatalog(scope);if(data.status!=='success')return '<span class="business-category-error">'+e(data.message)+'</span>';
    return '<span>'+e(bindingRefLabel(data.data,binding?.main))+'</span>';
  }
  // Routing is an independent operation; category BASE forms never submit it.
  function flowBindingEditor() {return '';}
  const routeStates={UNCONFIGURED:'未配置路由',READY:'路由已配置',REVIEW_REQUIRED:'路由需复核'};
  function routeDraftKey(d) {return 'fc-route-draft:'+JSON.stringify([d.brandId,d.categoryId,d.baseContext]);}
  function rememberRoute(d) {try{window.sessionStorage?.setItem(routeDraftKey(d),JSON.stringify({requestId:d.requestId,values:d.values}));}catch(_){} }
  function forgetRoute(d) {try{window.sessionStorage?.removeItem(routeDraftKey(d));}catch(_){} }
  function restoreRouteDraft(d) {try{const raw=window.sessionStorage?.getItem(routeDraftKey(d));if(!raw)return;const saved=JSON.parse(raw);if(saved.requestId===d.requestId&&saved.values){d.values={main:clone(saved.values.main || null)};d.dirty=true;}}catch(_){} }
  function routeSummary(category,scope) {
    let r;try{r=S()?.routeReadiness?.({brandId:scope?.brandId,categoryId:category.id || category.categoryId});}catch(error){r={status:'failed',message:error.message};}
    if(r?.status!=='success')return '<span class="business-category-error">路由状态待核</span>';
    return '<span class="fc-badge'+(r.data.routeState==='READY'&&r.data.ready?'':' incomplete')+'">'+e(r.data.routeState==='READY'?(r.data.ready?'可接收新数据':'暂不可接收新数据'):routeStates[r.data.routeState] || '路由状态待核')+'</span>'+(r.data.issues?.length?'<span class="business-category-sub">'+e(r.data.issues[0])+'</span>':'');
  }
  function routeActive() {return routeEditor && routeEditor.scopeKey===ctxKey(context().data) && routeEditor.baseContext===window.CustomerBusiness?.context?.() && canConfigure(routeEditor.brandId);}
  function routePayload() {const d=routeEditor;return {brandId:d.brandId,categoryId:d.categoryId,main:clone(d.values.main),backup:null,mappings:[]};}
  function routeRead(brand,category) {try{return S()?.routeContext?.({brandId:brand,categoryId:category}) || {status:'failed',message:'路由配置模块尚未载入。'};}catch(error){return {status:'failed',message:error.message || '路由配置读取失败。'};}}
  function routePending(brand,category) {try{const ret=S()?.pendingConfigurationRequests?.(brand);if(ret?.status!=='success')return ret || {status:'failed',message:'待核路由请求不可读取。'};return {...ret,data:(ret.data || []).filter(r=>['saveRoute','saveRouting'].includes(r.kind)&&r.categoryId===category)};}catch(error){return {status:'failed',message:error.message};}}
  function openRoute(categoryId,scope,label) {
    const ctx=context(),targetBrand=scope?.brandId;if(ctx.status!=='success'||!targetBrand||!canConfigure(targetBrand))return showToast(ctx.message || '当前无本品牌路由配置资格。','warning');
    const ret=routeRead(targetBrand,categoryId);if(ret.status!=='success')return showToast(ret.message || '路由配置暂不可读取。','warning');
    const data=ret.data,pending=routePending(targetBrand,data.categoryId),request=pending.status==='success'?pending.data[0]:null;
    routeEditor={brandId:targetBrand,categoryId:data.categoryId,label:label || data.category?.label || data.categoryId,scopeKey:ctxKey(ctx.data),baseContext:window.CustomerBusiness?.context?.(),data,values:{main:clone(data.flowBinding?.main || null)},requestId:request?.requestId || newRequestId(),busy:false,pending:!!request,pendingReadFailed:pending.status!=='success',outcome:'success',message:request?.message || (pending.status!=='success'?pending.message:''),messageKind:request?'pending':'error',dirty:false};
    if(request)restoreRouteDraft(routeEditor);
    drawRoute();
  }
  function closeRoute(force) {if(routeEditor?.busy&&!force)return;ui.closeLayer('fc-route-discard',false);routeEditor=null;ui.closeLayer(routeLayerId);}
  function cancelRoute() {if(!routeEditor||routeEditor.busy)return;const current=routeEditor;if(current.dirty&&!current.pending){ui.confirm({id:'fc-route-discard',title:'放弃本次路由修改？',body:'<p>尚未保存的流转模板关联将被放弃。</p>',cancelText:'继续配置',confirmText:'放弃修改',danger:true,onConfirm:()=>{if(routeEditor!==current)return false;closeRoute(true);return false;}});return;}closeRoute();}
  function routeRef(value) {const [templateId,version]=String(value || '').split('::');return templateId&&Number.isInteger(Number(version))&&Number(version)>0?{templateId,version:Number(version)}:null;}
  function routeChanged() {if(!routeEditor||routeEditor.busy||routeEditor.pending)return;routeEditor.dirty=true;routeEditor.requestId=newRequestId();routeEditor.message='';}
  function setRouteReference(key,value) {if(!routeActive()||routeEditor.busy||routeEditor.pending||key!=='main')return;routeChanged();routeEditor.values.main=routeRef(value);drawRoute();}
  function setRouteOutcome(value) {if(routeEditor&&!routeEditor.busy&&!routeEditor.pending)routeEditor.outcome=value;}
  function routeValidate() {try{return S()?.validateRoute?.(routePayload()) || {status:'failed',message:'路由校验暂不可用。'};}catch(error){return {status:'failed',message:error.message};}}
  function routeConditionDescription(rule,data) {
    if(rule.operator==='CALL_STATUS_IN'){
      const labels={ANSWERED:'已接通',UNANSWERED:'未接通'};
      return '本轮最近一次已结束通话为：'+(rule.values || []).map(v=>labels[v] || '状态不可用').join('、');
    }
    if(['TAGS_CONTAINS_ANY','TAGS_CONTAINS_ALL'].includes(rule.operator)){
      const fields=Array.isArray(data.conditionFields)?data.conditionFields:(data.tagField?[data.tagField]:[]);
      const field=fields.find(item=>(item.fieldId || item.id)===rule.fieldId);
      return (field?.label || '业务分类多选字段待核')+'包含'+(rule.operator==='TAGS_CONTAINS_ALL'?'全部':'任一')+'所选项：'+(rule.optionIds || []).map(id=>field?.options?.find(option=>option.id===id)?.label || '选项待核').join('、');
    }
    return '条件定义待核，请检查模板配置。';
  }
  function routeNodePurpose(node) {
    if(node.type==='ASSIGN')return '由人员将本租户内的业务分配给运营人员或坐席。';
    if(node.type==='PROCESS')return '由人员选择允许的方式并主动启动，依次处理并保存结果。';
    if(node.type==='TRANSFER')return node.targetKind==='STORE'?'由总部转交至线索意向门店；无意向门店时留总部待指派。':node.targetKind==='HQ'?'由门店将业务交回同品牌总部继续办理。':'转交目标待核，请检查模板配置。';
    if(node.type==='END')return '由人员确认本次业务办理结束。';
    return '节点类型待核，请检查模板配置。';
  }
  function routeTemplateDescription(template,ref,data) {
    if(!ref)return '<div id="fcRouteTemplateDescription" class="fc-route-template-empty"><strong>先关联流转模板</strong><p>选择模板后，这里会显示各节点的办理说明与后续路径。</p></div>';
    if(!template)return '<div id="fcRouteTemplateDescription" class="fc-route-template-empty">'+message('所关联的模板版本暂不可读取，请重新选择可用版本。','pending')+'</div>';
    const nodes=template.nodes || [],start=nodes.find(n=>n.nodeId===template.startNodeId);
    const edges=Array.isArray(template.edges)?template.edges:S()?.templateEdges?.(template) || [];
    const cards=nodes.map((node,index)=>{
      const nextIds=Array.isArray(node.next)?node.next:[],paths=nextIds.map(toId=>{
        const target=nodes.find(n=>n.nodeId===toId),edge=edges.find(x=>x.fromNodeId===node.nodeId&&x.toNodeId===toId),conditions=edge?.conditions;
        const conditionsHtml=conditions?.enabled?'<div class="fc-route-path-conditions"><span>'+(conditions.mode==='ALL'?'需满足以下全部条件':conditions.mode==='ANY'?'需满足以下任一条件':'条件组合待核')+'</span>'+((conditions.rules || []).length?'<ul>'+conditions.rules.map(rule=>'<li>'+e(routeConditionDescription(rule,data))+'</li>').join('')+'</ul>':'<p>尚无有效条件，请检查模板配置。</p>')+'</div>':'<span class="fc-route-path-open">无附加条件</span>';
        return '<li><strong>'+e(target?.name || '后续节点待核')+'</strong>'+conditionsHtml+'</li>';
      }).join('');
      const allowed=node.type==='PROCESS'?(node.methods || []).map(m=>methods[m] || '处理方式待核').join('、') || '未配置':'此节点不启动处理方式';
      return '<article class="fc-route-node-summary" data-route-node-id="'+e(node.nodeId)+'"><div class="fc-route-node-summary-head"><span class="fc-node-number">'+(index+1)+'</span><h4>'+e(node.name || '未命名节点')+'</h4>'+(node.nodeId===template.startNodeId?'<span class="fc-route-start-badge">起始节点</span>':'')+'<span class="fc-route-node-type">'+e(nodeTypes[node.type] || '类型待核')+'</span></div><p class="fc-route-node-purpose">'+e(routeNodePurpose(node))+'</p><dl class="fc-route-node-facts"><div><dt>负责方</dt><dd>'+e(duties[node.duty] || '待核')+'</dd></div><div><dt>允许处理方式</dt><dd>'+e(allowed)+'</dd></div></dl><div class="fc-route-node-paths"><span>后续可进入</span>'+(node.type==='END'?'<p>无后续节点，流程在此结束。</p>':paths?'<ul>'+paths+'</ul>':'<p>尚未配置后续节点，请检查模板配置。</p>')+'</div></article>';
    }).join('');
    return '<section id="fcRouteTemplateDescription" class="fc-route-template-description" aria-label="关联模板节点说明"><div class="fc-route-template-title"><div><h3>'+e(template.name || '流转模板')+'</h3><p>起始节点：'+e(start?.name || '待配置')+' · 共 '+nodes.length+' 个节点</p></div><span class="fc-version">V'+e(ref.version)+'</span></div><p class="fc-route-template-hint">以下按模板配置顺序展示，不代表固定执行顺序；实际按各节点的后续路径办理。处理方式与节点推进仍由人员主动确认。</p>'+(cards?'<div class="fc-route-node-summaries">'+cards+'</div>':'<p class="fc-route-template-empty">模板尚未配置节点，请先在流转规则模板中维护。</p>')+'</section>';
  }
  function drawRoute() {
    if(!routeEditor)return;const d=routeEditor,data=d.data,b=d.values,disabled=d.busy||d.pending||d.pendingReadFailed?' disabled':'',templates=data.templates || [],refs=templates.flatMap(t=>(t.versions?.length?t.versions:[t]).map(v=>({value:identity(t)+'::'+Number(v.version || versionNumber(t)),label:(v.name || t.name)+' · V'+Number(v.version || versionNumber(t))}))),catalog={templates},template=bindingTemplate(catalog,b.main),selected=b.main?b.main.templateId+'::'+b.main.version:'';
    if(selected&&!refs.some(r=>r.value===selected))refs.push({value:selected,label:'原关联版本不可用，请重新选择'});
    const reference=field('关联流转模板 <span class="required">*</span>','<select id="fcRouteMain"'+disabled+' onchange="'+e('FlowConfiguration.setRouteReference("main",this.value)')+'">'+options(refs,selected,'请选择流转模板及版本')+'</select>','关联固定的模板版本。模板后续编辑不会追改本次关联；需要更新时在此重新选择。',true);
    const check=routeValidate(),compat=check.status==='success'?message('关联模板与分类字段兼容。','success'):message(check.message || '请关联有效模板，并核对字段兼容。','pending');
    const body='<div class="fc-route-context"><div><strong>'+e(d.label)+'</strong><span>基础配置 V'+e(data.baseVersion)+' · 路由配置 V'+e(data.routeVersion)+'</span></div><span class="fc-badge'+(data.routeState==='READY'?'':' incomplete')+'">'+e(routeStates[data.routeState] || '状态待核')+'</span></div>'+section('关联流转模板','保存后供新进入的数据使用，已有记录保留原配置。','<div class="fc-form-grid fc-route-template-select">'+reference+'</div>')+routeTemplateDescription(template,b.main,data)+'<div id="fcRouteCompatibility">'+compat+'</div>'+(d.message?'<div id="fcRouteStatus">'+message(d.message,d.messageKind)+'</div>':'<div id="fcRouteStatus"></div>')+'<details class="fc-simulation"><summary>本地模拟场景</summary>'+field('本次保存响应','<select id="fcRouteOutcome"'+disabled+' onchange="FlowConfiguration.setRouteOutcome(this.value)">'+options([{value:'success',label:'明确保存成功'},{value:'fail',label:'明确保存失败'},{value:'unknown-committed',label:'已保存，响应待核'},{value:'unknown-uncommitted',label:'未保存，响应待核'},{value:'unknown-pending',label:'结果仍待核'}],d.outcome)+'</select>')+'</details>';
    ui.openLayer(routeLayerId,'<div class="layer-header"><div><h2>路由配置</h2><p>为本分类关联流转模板，查看节点办理说明</p></div><button aria-label="关闭" onclick="FlowConfiguration.cancelRoute()">×</button></div><div class="layer-body fc-editor-body">'+body+'</div><div class="layer-footer"><span class="fc-editor-footer-note">保存关联后，由人员按模板节点办理业务。</span><button class="btn"'+(d.busy?' disabled':'')+' onclick="FlowConfiguration.cancelRoute()">'+(d.pending?'关闭':'取消')+'</button>'+(d.pending?'<button id="fcRouteReconcile" class="btn btn-primary" onclick="FlowConfiguration.reconcileRoute()">核对同次保存结果</button>':'<button id="fcRouteReload" class="btn"'+(d.busy?' disabled':'')+' onclick="FlowConfiguration.reloadRoute()">重读最新配置</button><button id="fcRouteSave" class="btn btn-primary"'+disabled+' data-action="ACTION-11220" onclick="FlowConfiguration.saveRoute()">'+(d.busy?'正在提交…':'保存路由配置')+'</button>')+'</div>','fc-editor-dialog fc-route-dialog',{objectKey:'category-route-'+d.brandId+'-'+d.categoryId,isDirty:()=>routeEditor===d&&d.dirty,onBackdropClick:()=>cancelRoute()});
  }
  function routeStatus(text,kind='error') {if(!routeEditor)return;routeEditor.message=text;routeEditor.messageKind=kind;drawRoute();}
  function reloadRoute() {
    if(!routeEditor||routeEditor.busy||routeEditor.pending)return;if(!routeActive())return routeStatus('当前工作范围或配置资格已变化，请关闭后重新打开。');
    const ret=routeRead(routeEditor.brandId,routeEditor.categoryId);if(ret.status!=='success'){routeEditor.pendingReadFailed=true;return routeStatus(ret.message || '最新配置未能可靠读取，当前输入已保留。');}
    const pending=routePending(routeEditor.brandId,routeEditor.categoryId);if(pending.status!=='success'){routeEditor.pendingReadFailed=true;return routeStatus(pending.message || '待核状态读取失败，当前输入已保留。');}
    routeEditor.data=ret.data;routeEditor.pendingReadFailed=false;
    if(pending.data.length){routeEditor.pending=true;routeEditor.requestId=pending.data[0].requestId;return routeStatus(pending.data[0].message || '该分类此前路由保存待核，请先核对同次结果。','pending');}
    routeEditor.requestId=newRequestId();routeStatus('已重读最新配置并保留本次输入，请核对关联模板版本及字段兼容后再保存。','pending');
  }
  function saveRoute() {
    if(!routeEditor||routeEditor.busy||routeEditor.pending||routeEditor.pendingReadFailed)return;if(!routeActive())return routeStatus('当前工作范围或配置资格已变化，请重新打开路由配置。');
    const checked=routeValidate();if(checked.status!=='success')return routeStatus(checked.message || '请关联有效流转模板，并核对分类字段兼容。');
    const d=routeEditor,payload=routePayload(),opts={requestId:d.requestId,expectedBaseVersion:d.data.baseVersion,expectedFieldsVersion:d.data.fieldsVersion,expectedRouteVersion:d.data.routeVersion,contextToken:d.data.contextToken,outcome:d.outcome};rememberRoute(d);d.busy=true;d.message='正在复核当前权限、基础配置、字段和路由版本…';d.messageKind='pending';drawRoute();
    setTimeout(()=>{if(routeEditor!==d)return;if(!routeActive()){d.busy=false;return routeStatus('当前资格已变化，本次未继续提交。');}let ret;try{ret=S().saveRoute(payload,opts);}catch(error){ret={status:'failed',message:error.message || '路由保存未能完成。'};}d.busy=false;
      if(ret.status==='success')return routeSuccessful();d.pending=ret.status==='unknown';if(!d.pending){forgetRoute(d);d.requestId=newRequestId();}routeStatus(ret.message || (d.pending?'保存结果待核，请核对同次结果。':'路由保存失败，本次输入已保留。'),d.pending?'pending':'error');
    },180);
  }
  function routeSuccessful() {if(routeEditor)forgetRoute(routeEditor);closeRoute(true);if(window.BusinessConfiguration?.refresh)BusinessConfiguration.refresh();else refresh();showToast('路由配置已明确保存，新数据使用本次配置。','success');}
  function reconcileRoute() {
    if(!routeEditor||!routeEditor.pending||routeEditor.busy)return;if(!routeActive())return routeStatus('当前资格已变化，不能核对本次路由保存。','pending');let ret;try{ret=S().reconcile(routeEditor.requestId);}catch(error){return routeStatus(error.message || '核对未完成，原保存仍待核。','pending');}
    if(ret.data?.status==='success')return routeSuccessful();if(ret.data?.status==='failed'){forgetRoute(routeEditor);routeEditor.pending=false;routeEditor.requestId=newRequestId();return routeStatus(ret.message || '此前未保存成功，本次输入已保留；重读最新配置后可再次核对。','error');}routeStatus(ret.message || '同次路由保存结果仍待核。','pending');
  }
  window.FlowConfiguration={routeSummary,openRoute,closeRoute,cancelRoute,setRouteReference,setRouteOutcome,reloadRoute,saveRoute,reconcileRoute,pathChanged,conditionChanged,addConditionRule,removeConditionRule,changeConditionOperator,changeConditionField,viewDetails,viewVersions,toggleHistory,selectHistoryVersion,viewLatest,updateNodeName,toggleNode,focusNodeField,openDelete,closeDelete,setDeleteOutcome,confirmDelete,reconcileDelete,flowBindingEditor,flowBindingSummary,render,open,save,reconcile,reconcilePending,cancel,selectBrand,query,touch,redraw,addRow,removeRow};
  window.Pages=window.Pages || {};
  window.Pages['flow-templates']={render:()=>render('template')};
})();
