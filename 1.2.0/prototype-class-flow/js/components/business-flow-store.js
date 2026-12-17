/** 品牌共用业务流转的独立本地 Mock 台账。正式契约仍待研发补证。 */
(function () {
  'use strict';
  const KEY=window.AliCtiStorageNamespace?'business-flow-ledger':'alicti-v120-class-flow:business-flow-ledger';
  const clone=x=>x===undefined?null:JSON.parse(JSON.stringify(x));
  const now=()=>new Date().toISOString();
  const uid=prefix=>prefix+'-'+crypto.randomUUID();
  const fail=(code,message)=>{const e=Error(message);e.code=code;throw e;};
  const requireThat=(test,code,message)=>{if(!test)fail(code,message);};
  const ok=(data,message='已取得实际结果')=>({status:'success',message,data:clone(data)});
  const error=e=>({status:'failed',message:e.message||'业务数据读取失败',data:e.data?clone(e.data):null,error:{code:e.code||'STORAGE_ERROR',message:e.message||'业务数据读取失败'}});
  function read(){
    const raw=localStorage.getItem(KEY);
    if(raw===null){requireThat(window.BusinessFlowMock,'MOCK_MISSING','业务模拟数据未加载');const seed=BusinessFlowMock.create();localStorage.setItem(KEY,JSON.stringify(seed));return seed;}
    let value;try{value=JSON.parse(raw);}catch(_){fail('READ_FAILED','业务台账无法读取，不能视为没有记录');}
    requireThat(value?.schema===1&&['templates','categories','records','batches','requests','legacyRefs'].every(k=>Array.isArray(value[k])),'READ_FAILED','业务台账结构待核，不能视为空或重新初始化');
    requireThat(value.deletedTemplateIds===undefined||Array.isArray(value.deletedTemplateIds)&&value.deletedTemplateIds.every(id=>typeof id==='string'),'READ_FAILED','模板删除记录待核，不能重新初始化');
    if(!value.templates.some(t=>t.templateId==='TPL-AFTERSALES')&&!value.deletedTemplateIds?.includes('TPL-AFTERSALES')){const fixture=window.BusinessFlowMock?.create?.().templates.find(t=>t.templateId==='TPL-AFTERSALES');if(fixture)value.templates.push(fixture);}
    return value;
  }
  function safe(fn){try{return ok(fn());}catch(e){return error(e);}}
  function access(){const a=window.AppState?.effectiveAccess?.();requireThat(a?.valid,'NO_ACCESS','登录身份或当前业务范围不可用');return a;}
  function bindings(){return window.BrandLeadStore?.fresh?.().bindings||fail('IDENTITY_MISSING','租户品牌关联未能可靠读取');}
  function bind(tenantId){const b=bindings().find(x=>x.tenantId===tenantId);requireThat(b?.known,'IDENTITY_UNKNOWN','租户品牌及总部／门店身份待核');return b;}
  function tenant(tenantId){return window.CloudCallRuntime?.tenant?.(tenantId)||window.CloudCallData?.tenants?.find(t=>t.tenantId===tenantId);}
  function tenantValid(tenantId){const t=tenant(tenantId);return t?.status==='启用'&&window.CloudCallRuntime?.instance?.(t.enterpriseId)?.status==='RUNNING';}
  function brandIds(a){const ids=a.roleCode==='SUPER_ADMIN'?(a.tenantIds||[]):[a.tenantId];return [...new Set(bindings().filter(b=>b.known&&ids.includes(b.tenantId)&&b.brandId).map(b=>b.brandId))];}
  function brandAllowed(brandId,a=access()){return brandIds(a).includes(brandId);}
  function canConfigure(brandId){try{const a=access();return ['SUPER_ADMIN','ADMIN'].includes(a.roleCode)&&(brandId?brandAllowed(brandId,a):brandIds(a).length>0);}catch(_){return false;}}
  function configGuard(brandId){requireThat(canConfigure(brandId),'CONFIG_DENIED','仅有权超管或本品牌租户管理员可维护品牌共用配置');}
  function nodeOf(s,ref,nodeId){const v=templateVersion(s,ref);return v.nodes.find(n=>n.nodeId===nodeId)||fail('NODE_MISSING','固定模板节点无法核定');}
  function templateVersion(s,ref){const t=s.templates.find(t=>t.templateId===ref?.templateId),v=t?.versions.find(v=>v.version===Number(ref?.version));return v||fail('VERSION_MISSING','关联的模板保存版本无法核定');}
  const canonicalCategory=id=>window.CustomerBusiness?.canonicalType?.(id)||({'CAT-LEAD':'lead','CAT-ACTIVITY':'activity','CAT-AFTERSALES':'aftersales'}[id]||id);
  function importSchema(){return [{key:'name',label:'客户称呼',type:'text',required:true},{key:'phone',label:'客户号码',type:'phone',required:true},{key:'note',label:'联系备注',type:'text',required:false},...(window.CustomerBusiness?.importedFields||[]).map(f=>({...clone(f),type:'text',required:false}))];}
  // Only the current route is projected as a single template; stored bindings and instance history remain untouched.
  function singleRouteBinding(binding){return {...clone(binding||{}),main:clone(binding?.main||null),backup:null,mappings:[]};}
  function projectedCategories(s,brandId){
    if(!window.CustomerBusiness?.brandCatalog)return s.categories.map(c=>({...clone(c),versions:c.versions.map(v=>({...clone(v),backup:null,mappings:[]}))}));
    const a=access(),ids=brandId?[brandId]:brandIds(a),out=[];
    for(const id of ids){const scope=CustomerBusiness.brandScope(id);let src;
      if(scope.ok)src=scope.scope;else {const b=bind(a.tenantId);requireThat(a.roleCode!=='SUPER_ADMIN'&&b.brandId===id,'BRAND_DENIED','无权读取该品牌配置');src={brandId:id,tenantId:a.tenantId,enterpriseId:tenant(a.tenantId)?.enterpriseId};}
      const cfg=CustomerBusiness.brandCatalog(src);requireThat(cfg.ok,'CONFIG_READ_FAILED',cfg.message||'品牌配置无法可靠读取');
      for(const c of cfg.rows){const binding=singleRouteBinding(c.flowBinding),routeStatus=readinessRaw(s,id,c,cfg.fields),schema=importSchema(),version=Number(c.configurationVersion||1),defs=c.fields.filter(ref=>ref.enabled!==false).map(ref=>{const f=cfg.fields.find(f=>f.id===ref.fieldId);return f?.enabled!==false&&f?{...clone(f),required:!!ref.required}:null;}).filter(Boolean);
        out.push({categoryId:canonicalCategory(c.id),brandId:id,name:c.label,latestVersion:version,enabled:c.enabled!==false,source:'CUSTOMER_BUSINESS',routeState:routeStatus.routeState,issues:routeStatus.issues,versions:[{version,baseVersion:version,routeVersion:CustomerBusiness.routingVersion(c),conditionFieldDefinitions:clone(defs.filter(f=>f.type==='multiselect')),routeState:routeStatus.routeState,name:c.label,kind:c.id==='lead'?'LEAD':'GENERAL',codeLabel:c.codeLabel,fields:schema,importSchema:schema,followupFields:defs,fieldRefs:clone(c.fields),categoryDefinition:{...clone(c),flowBinding:clone(binding)},catalogRevision:cfg.revision,main:clone(binding.main||null),backup:clone(binding.backup||null),mappings:clone(binding.mappings||[]),usable:routeStatus.ready}]});
      }
    }
    return out;
  }
  function categoryVersion(s,id,v){const c=projectedCategories(s).find(c=>canonicalCategory(c.categoryId)===canonicalCategory(id));requireThat(c,'CATEGORY_MISSING','业务分类不存在');const cfg=c.versions.find(x=>x.version===Number(v||c.latestVersion));requireThat(cfg,'VERSION_MISSING','业务分类配置版本不存在或已更新');return {category:c,config:cfg};}

  const refEqual=(a,b)=>a?.templateId===b?.templateId&&Number(a?.version)===Number(b?.version);
  const dutyMatches=(node,b)=>node.duty==='CURRENT'||node.duty===b.kind;
  const lastSegment=r=>r.rounds.flatMap(x=>x.segments).at(-1);
  function pending(s,recordId){return s.requests.some(q=>(q.recordId===recordId||q.recordIds?.includes(recordId))&&q.status==='unknown');}
  function personnel(r,a){return a.roleCode==='ADMIN'||(['OPERATOR','AGENT'].includes(a.roleCode)&&(r.assignedAccountId===a.accountId||(r.rounds.at(-1)?.operatorAccountIds||[]).includes(a.accountId)));}
  function visible(r,a){
    if(a.roleCode==='SUPER_ADMIN')return brandAllowed(r.brandId,a)&&((a.tenantIds||[]).includes(r.ownerTenantId)||r.rounds?.some(q=>(a.tenantIds||[]).includes(q.tenantId)));
    const b=bind(a.tenantId);if(b.brandId!==r.brandId)return false;
    if(r.ownerTenantId===a.tenantId)return personnel(r,a);
    return r.departures?.some(d=>d.tenantId===a.tenantId&&(a.roleCode==='ADMIN'||d.authorizedAccountIds.includes(a.accountId)));
  }
  function current(s,id,options={}){
    const a=access(),r=s.records.find(r=>r.recordId===id);requireThat(r&&a.roleCode!=='SUPER_ADMIN'&&r.ownerTenantId===a.tenantId&&visible(r,a),'BUSINESS_DENIED','当前身份没有本条当前负责业务的办理资格');
    requireThat(r.scopeKnown!==false,'SCOPE_UNKNOWN','记录归属／历史范围待核，不能办理');
    requireThat(!pending(s,id),'PENDING','本条同次办理结果待核，请先核对原请求');
    if(options.expectedRevision!==undefined)requireThat(Number(options.expectedRevision)===r.revision,'STALE','归属／模板节点已变化，请重新打开详情');
    requireThat(tenantValid(a.tenantId),'TENANT_UNAVAILABLE','当前租户或实例不可用');return r;
  }
  function noRunning(r){const seg=lastSegment(r);requireThat(!seg||(seg.accepted===true&&seg.ended===true),'EXECUTION_ACTIVE','原处理段尚未确认实际结束');requireThat(r.execution?.state==='ended'&&r.execution.noMoreCalls===true,'EXECUTION_PROOF','该条通话／排队／待重呼未结束，或不再呼叫证明待核');}
  function previousSaved(r){const seg=lastSegment(r);requireThat(!seg||(seg.accepted===true&&seg.ended===true&&seg.saved===true&&seg.resultState==='saved'),'PREVIOUS_UNSAVED','上一处理段须实际结束且结果已保存，才能启动下一方式');}
  function nodeGuard(s,r,types){const n=nodeOf(s,r.templateRef,r.nodeId);requireThat(types.includes(n.type)&&dutyMatches(n,bind(r.ownerTenantId)),'NODE_ACTION','当前节点职责或类型不允许本次操作');return n;}
  function recordById(s,id){return s.records.find(r=>r.recordId===id)||fail('RECORD_MISSING','业务记录不存在');}
  function requestAllowed(q,a=access()){return q.actorAccountId===a.accountId&&q.sourceTenantId===a.tenantId||a.roleCode==='ADMIN'&&q.sourceTenantId===a.tenantId||a.roleCode==='SUPER_ADMIN'&&q.configuration===true&&brandAllowed(q.brandId,a);}
  function requestView(q){return {kind:q.kind,status:q.status,result:q.status==='unknown'?null:clone(q.result),message:q.message,recordId:q.recordId||null};}
  function commit(kind,recordId,payload,options,fn,beforeWrite){
    options=options||{};
    try{
      const a=access(),s=read(),token=JSON.stringify(s),requestId=options.requestId||uid('REQ');
      const signature=JSON.stringify({kind,recordId,payload});
      const previous=s.requests.find(q=>q.requestId===requestId);
      if(previous){requireThat(requestAllowed(previous,a),'REQUEST_DENIED','无权核对此次办理');requireThat(previous.signature===signature,'REQUEST_CONFLICT','相同请求编号不能用于不同操作或内容');return {status:previous.status,requestId,message:previous.message,data:previous.status==='unknown'?{requestId}:clone(previous.result),...(previous.status==='failed'?{error:{code:'MOCK_FAILED',message:previous.message}}:{})};}
      if(recordId&&kind!=='event')requireThat(!pending(s,recordId),'PENDING','本条办理待核，不能另次重办');
      else if(!recordId) requireThat(!s.requests.some(q=>q.status==='unknown'&&q.actorAccountId===a.accountId&&q.sourceTenantId===a.tenantId&&q.kind===kind),'PENDING','同类办理结果待核，请先核对原请求');
      const next=clone(s),result=fn(next,a),brandId=result?.brandId||payload.brandId||next.records.find(r=>r.recordId===recordId)?.brandId;
      const outcome=options.outcome||'success';
      const shouldCommit=!['fail','unknown-uncommitted','unknown-pending'].includes(outcome);
      const saved=shouldCommit?next:clone(s),status=String(outcome).startsWith('unknown')?'unknown':outcome==='fail'?'failed':'success';
      const q={requestId,kind,recordId,recordIds:Array.isArray(payload.recordIds)?clone(payload.recordIds):undefined,brandId,configuration:['saveCategory','saveTemplate','deleteTemplate'].includes(kind),sourceTenantId:a.tenantId,actorAccountId:a.accountId,signature,status,actualState:shouldCommit?'success':outcome==='unknown-pending'?'unknown':'failed',result:shouldCommit?clone(result):null,at:now(),message:status==='success'?'本次办理已一致保存':status==='failed'?'模拟办理明确失败，业务状态未改变':'办理响应待核，请核对同次请求，不要重复发起'};
      saved.requests.push(q);saved.revision=(s.revision||0)+1;
      requireThat(JSON.stringify(read())===token,'STALE','数据已由其他页面更新，请重新读取');
      if(beforeWrite)beforeWrite();
      localStorage.setItem(KEY,JSON.stringify(saved));
      window.dispatchEvent?.(new CustomEvent('business-flow:change',{detail:{kind,recordId,requestId}}));
      return {status,requestId,message:q.message,data:status==='success'?clone(result):status==='unknown'?{requestId}:null,...(status==='failed'?{error:{code:'MOCK_FAILED',message:q.message}}:{})};
    }catch(e){return error(e);}
  }
  function validateDutyPaths(template){
    const nodes=template.nodes,byId=new Map(nodes.map(n=>[n.nodeId,n])),start=byId.get(template.startNodeId);
    requireThat(start,'START_MISSING','起始节点不存在');
    const stateKey=(id,kind)=>JSON.stringify([id,kind]),states=new Map(),queue=[];
    ['HQ','STORE'].filter(kind=>dutyMatches(start,{kind})).forEach(kind=>queue.push({id:start.nodeId,kind}));
    while(queue.length){
      const state=queue.shift(),key=stateKey(state.id,state.kind);if(states.has(key))continue;
      const node=byId.get(state.id);requireThat(node&&dutyMatches(node,{kind:state.kind}),'DUTY_PATH','节点职责与流转租户不匹配');
      const nextKind=node.type==='TRANSFER'?node.targetKind:state.kind;
      const edges=(node.next||[]).filter(id=>{const next=byId.get(id);return next&&dutyMatches(next,{kind:nextKind});}).map(id=>({id,kind:nextKind}));
      states.set(key,{...state,node,edges});queue.push(...edges);
    }
    requireThat(nodes.every(n=>[...states.values()].some(state=>state.id===n.nodeId)),'DUTY_UNREACHABLE','存在按总部／门店职责无法从起点到达的节点');
    const finishes=new Set([...states].filter(([,state])=>state.node.type==='END').map(([key])=>key));
    let changed=true;while(changed){changed=false;for(const [key,state] of states){if(!finishes.has(key)&&state.edges.some(next=>finishes.has(stateKey(next.id,next.kind)))){finishes.add(key);changed=true;}}}
    requireThat(states.size>0&&[...states.keys()].every(key=>finishes.has(key)),'DUTY_NO_END','存在总部／门店职责下无法到达结束的办理路径；CURRENT 起点须分别有合法路径');
  }
  function cleanTemplate(s,input){
    const name=String(input.name||'').trim();requireThat(name,'NAME_REQUIRED','请输入模板名称');
    requireThat(Array.isArray(input.nodes)&&input.nodes.length>0,'NODES_REQUIRED','请配置模板节点');
    const nodes=input.nodes.map(n=>({nodeId:String(n.nodeId||'').trim(),name:String(n.name||'').trim(),type:n.type,duty:n.duty===undefined?'CURRENT':n.duty,methods:[...new Set(n.methods||[])],next:[...new Set(n.next||[])],...(n.targetKind?{targetKind:n.targetKind}:{})}));
    requireThat(nodes.every(n=>n.nodeId&&n.name&&['ASSIGN','PROCESS','TRANSFER','END'].includes(n.type)&&['CURRENT','HQ','STORE'].includes(n.duty)),'NODE_INVALID','节点编号／名称／类型／职责不完整');
    requireThat(new Set(nodes.map(n=>n.nodeId)).size===nodes.length,'NODE_DUPLICATE','节点编号不可重复');
    requireThat(nodes.some(n=>n.nodeId===input.startNodeId),'START_MISSING','起始节点不存在');
    nodes.forEach(n=>{requireThat(n.next.every(id=>nodes.some(x=>x.nodeId===id)),'DANGLING_NODE','节点路径存在悬空目标');requireThat(n.type==='END'?n.next.length===0:n.next.length>0,'PATH_MISSING','非结束节点必须有后续路径，结束节点不能有出口');if(n.type==='PROCESS')requireThat(n.methods.length>0&&n.methods.every(m=>['AI','PREDICTIVE','MANUAL'].includes(m)),'METHOD_INVALID','处理节点仅支持已有 AI／预外呼／人工方式');if(n.type==='TRANSFER')requireThat(['HQ','STORE'].includes(n.duty)&&n.targetKind===(n.duty==='HQ'?'STORE':'HQ'),'TRANSFER_DIRECTION','租户转交节点须为总部下发门店或门店上交总部');});
    const canEnd=id=>{const seen=new Set(),queue=[id];while(queue.length){const k=queue.shift();if(seen.has(k))continue;seen.add(k);const n=nodes.find(n=>n.nodeId===k);if(n.type==='END')return true;queue.push(...n.next);}return false;};
    const reached=new Set(),queue=[input.startNodeId];while(queue.length){const id=queue.shift();if(reached.has(id))continue;reached.add(id);queue.push(...nodes.find(n=>n.nodeId===id).next);}
    requireThat(nodes.every(n=>reached.has(n.nodeId)&&canEnd(n.nodeId)),'NO_END','所有节点须从起点可达且有可达结束路径');validateDutyPaths({nodes,startNodeId:input.startNodeId});return {name,startNodeId:input.startNodeId,nodes,edges:cleanEdges(input,nodes)};
  }
  const CALL_STATUSES=[{value:'ANSWERED',label:'已接通'},{value:'UNANSWERED',label:'未接通'}];
  const OPERATORS=['CALL_STATUS_IN','TAGS_CONTAINS_ANY','TAGS_CONTAINS_ALL'];
  function fingerprint(value){const body=JSON.stringify(value);let h=2166136261;for(let i=0;i<body.length;i++)h=Math.imul(h^body.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');}
  function templateEdges(version){return clone(version.edges||version.nodes.flatMap(n=>(n.next||[]).map(to=>({edgeId:'LEGACY:'+n.nodeId+'>'+to,fromNodeId:n.nodeId,toNodeId:to,conditions:{enabled:false,mode:'ALL',rules:[]}}))));}
  function brandConfiguration(brandId){const scope=CustomerBusiness.brandScope(brandId);requireThat(scope.ok,'CONFIG_READ_FAILED',scope.message);const cfg=CustomerBusiness.brandCatalog(scope.scope);requireThat(cfg.ok,'CONFIG_READ_FAILED',cfg.message);return cfg;}
  function conditionCatalog(brandId){return safe(()=>{configGuard(brandId);const cfg=brandConfiguration(brandId);return {callStatuses:clone(CALL_STATUSES),operators:clone(OPERATORS),modes:['ALL','ANY'],tagFields:cfg.fields.filter(f=>f.enabled!==false&&f.type==='multiselect').map(f=>({...clone(f),fieldId:f.id}))};});}
  function cleanEdges(input,nodes){
    const pairs=nodes.flatMap(n=>n.next.map(to=>({fromNodeId:n.nodeId,toNodeId:to}))),edges=input.edges===undefined?pairs.map(p=>({...p,edgeId:uid('EDGE'),conditions:{enabled:false,mode:'ALL',rules:[]}})):clone(input.edges);
    requireThat(Array.isArray(edges)&&edges.length===pairs.length,'EDGES_INVALID','后续路径须与稳定edgeId一一对应');const ids=new Set(),used=new Set();let definitions;
    for(const e of edges){const pair=e.fromNodeId+'>'+e.toNodeId;requireThat(typeof e.edgeId==='string'&&e.edgeId&&!ids.has(e.edgeId)&&!used.has(pair)&&pairs.some(p=>p.fromNodeId===e.fromNodeId&&p.toNodeId===e.toNodeId),'EDGES_INVALID','路径ID重复或不对应当前后续路径');ids.add(e.edgeId);used.add(pair);
      const c=e.conditions||{enabled:false,mode:'ALL',rules:[]};requireThat(typeof c.enabled==='boolean','CONDITION_INVALID','请选择是否开启附加条件');
      if(!c.enabled){e.conditions={enabled:false,mode:'ALL',rules:[]};continue;}
      requireThat(['ALL','ANY'].includes(c.mode)&&Array.isArray(c.rules)&&c.rules.length,'CONDITION_INVALID','开启条件须选择ALL/ANY且至少配置一条规则');
      const ruleIds=new Set();for(const r of c.rules){requireThat(typeof r.ruleId==='string'&&r.ruleId&&!ruleIds.has(r.ruleId)&&OPERATORS.includes(r.operator),'CONDITION_INVALID','条件规则ID及操作符无效');ruleIds.add(r.ruleId);
        if(r.operator==='CALL_STATUS_IN')requireThat(Array.isArray(r.values)&&r.values.length&&new Set(r.values).size===r.values.length&&r.values.every(v=>CALL_STATUSES.some(x=>x.value===v)),'CONDITION_VALUES','请选择有效且非空的通话终态集合');
        else{definitions||=brandConfiguration(input.brandId).fields;const f=definitions.find(f=>f.id===r.fieldId&&f.enabled!==false&&f.type==='multiselect');requireThat(f&&Array.isArray(r.optionIds)&&r.optionIds.length&&new Set(r.optionIds).size===r.optionIds.length&&r.optionIds.every(id=>f.options.some(o=>o.id===id)),'CONDITION_FIELD','标签条件须引用启用多选字段的稳定选项ID');}
      }e.conditions=c;
    }return edges;
  }
  function cleanRouteRaw(s,input,category,fields){
    requireThat(input.backup==null&&(input.mappings==null||Array.isArray(input.mappings)&&input.mappings.length===0),'SINGLE_TEMPLATE_ONLY','路由仅支持关联一个流转模板，不再配置备用模板或接续映射');
    requireThat(input.main,'MAIN_REQUIRED','独立路由保存必须选择有效流转模板');
    const data=cleanCategory(s,{brandId:input.brandId,categoryId:category.id,name:category.label,codeLabel:category.codeLabel,kind:category.id==='lead'?'LEAD':'GENERAL',fields:[],existingCategory:true,main:input.main,backup:input.backup||null,mappings:input.mappings||[]});
    const available=fields.filter(f=>f.enabled!==false&&f.type==='multiselect'&&category.fields.some(ref=>ref.fieldId===f.id&&ref.enabled!==false));
    for(const ref of [data.main].filter(Boolean))for(const e of templateEdges(templateVersion(s,ref)))for(const rule of e.conditions?.enabled?e.conditions.rules:[]){if(rule.operator==='CALL_STATUS_IN')continue;const field=available.find(f=>f.id===rule.fieldId);requireThat(field&&Array.isArray(rule.optionIds)&&rule.optionIds.length&&rule.optionIds.every(id=>field.options.some(o=>o.id===id&&o.enabled!==false)),'ROUTE_TAG_INCOMPATIBLE','模板条件引用的多选字段或选项未在本分类启用，请核对分类字段配置');}
    return {main:data.main,backup:data.backup,mappings:data.mappings};
  }
  function validateRouteDefinition(input,category,fields){return safe(()=>{configGuard(input.brandId);return cleanRouteRaw(read(),input,category,fields);});}
  function readinessRaw(s,brandId,category,fields){
    if(!category.flowBinding?.main)return {routeState:'UNCONFIGURED',ready:false,issues:['尚未关联有效流转模板']};
    if(CustomerBusiness.routingPending(brandId,category.id))return {routeState:'REVIEW_REQUIRED',ready:false,pending:true,issues:['本分类路由保存结果待核，请先核对同次请求']};
    try{cleanRouteRaw(s,{brandId,...singleRouteBinding(category.flowBinding)},category,fields);return {routeState:'READY',ready:category.enabled!==false,issues:category.enabled===false?['分类已停用']:[]};}catch(e){return {routeState:'REVIEW_REQUIRED',ready:false,issues:[e.message]};}
  }
  function routeContext(input){return safe(()=>{configGuard(input.brandId);const cfg=brandConfiguration(input.brandId),c=cfg.rows.find(c=>c.id===canonicalCategory(input.categoryId));requireThat(c,'CATEGORY_MISSING','业务分类不存在');const state=CustomerBusiness.routingState(c.id,cfg.scope);requireThat(state.ok,'CONFIG_READ_FAILED',state.message);const conditionFields=cfg.fields.filter(f=>f.enabled!==false&&f.type==='multiselect'&&c.fields.some(ref=>ref.fieldId===f.id&&ref.enabled!==false));return {brandId:input.brandId,categoryId:c.id,category:{...clone(c),flowBinding:singleRouteBinding(c.flowBinding)},baseVersion:state.baseVersion,fieldsVersion:state.fieldsVersion,routeVersion:state.routeVersion,conditionFields:conditionFields.map(f=>({...clone(f),fieldId:f.id})),flowBinding:singleRouteBinding(state.flowBinding),...readinessRaw(read(),input.brandId,c,cfg.fields),templates:clone(read().templates.filter(t=>t.brandId===input.brandId)),contextToken:state.context};});}
  function routeReadiness(input){const ret=routeContext(input);return ret.status==='success'?ok({routeState:ret.data.routeState,ready:ret.data.ready,issues:ret.data.issues,pending:ret.data.pending||false}):ret;}
  function validateRoute(input){return safe(()=>{configGuard(input.brandId);const cfg=brandConfiguration(input.brandId),c=cfg.rows.find(c=>c.id===canonicalCategory(input.categoryId));requireThat(c,'CATEGORY_MISSING','业务分类不存在');return {...cleanRouteRaw(read(),input,c,cfg.fields),valid:true};});}
  function saveRoute(input,opts={}){try{configGuard(input.brandId);const scope=CustomerBusiness.brandScope(input.brandId);requireThat(scope.ok,'BRAND_DENIED',scope.message);return CustomerBusiness.saveRoutePatch(input,scope.scope,opts);}catch(e){return error(e);}}
  function cleanCategory(s,input){
    const name=String(input.name||'').trim(),codeLabel=String(input.codeLabel||'').trim();requireThat(name&&codeLabel,'NAME_REQUIRED','分类名称与业务编码名称必填');
    const fields=(input.fields||[]).map(f=>({key:String(f.key||'').trim(),label:String(f.label||'').trim(),type:f.type||'text',required:!!f.required,...(f.type==='select'?{options:clone(f.options||[])}:{})}));
    requireThat(fields.every(f=>/^[A-Za-z][\w-]*$/.test(f.key)&&f.label&&['text','phone','number','date','select'].includes(f.type)&&(!['code','businessCode','recordId'].includes(f.key)))&&new Set(fields.map(f=>f.key)).size===fields.length,'FIELDS_INVALID','字段编号／名称／类型必填且唯一，不得占用记录编码');
    fields.forEach(f=>{if(f.type==='select')requireThat(f.options.length&&f.options.every(x=>String(x).trim()),'OPTIONS_REQUIRED','选择字段须配置可用选项');});
    requireThat(input.backup==null&&(input.mappings==null||Array.isArray(input.mappings)&&input.mappings.length===0),'SINGLE_TEMPLATE_ONLY','路由仅支持关联一个流转模板，不再配置备用模板或接续映射');
    const main=input.main?clone(input.main):null,kind=input.kind==='LEAD'?'LEAD':'GENERAL';
    let mv;
    if(main){const t=s.templates.find(t=>t.templateId===main.templateId);requireThat(t?.brandId===input.brandId,'BRAND_MISMATCH','流转模板须属于本品牌');mv=templateVersion(s,main);validateDutyPaths(mv);}
    if(kind==='GENERAL')requireThat(!(mv?.nodes||[]).some(n=>n.type==='TRANSFER'),'GENERAL_TRANSFER','本期非线索分类使用租户内节点，不新增跨租户行业语义');
    if(kind==='LEAD'&&!input.existingCategory){const existing=projectedCategories(s,input.brandId).find(c=>c.brandId===input.brandId&&canonicalCategory(c.categoryId)!==canonicalCategory(input.categoryId)&&c.versions.at(-1)?.kind==='LEAD');requireThat(!existing,'LEAD_CATEGORY_EXISTS','同品牌已有线索分类，请修改既有分类，保持线索编码唯一');}
    return {name,codeLabel,kind,fields,main,backup:null,mappings:[],usable:!!main};
  }
  function containsTemplateRef(value,id){
    if(!value||typeof value!=='object')return false;
    if(!Array.isArray(value)&&value.templateId===id)return true;
    return Object.values(value).some(item=>containsTemplateRef(item,id));
  }
  function pendingTemplateRequests(s,t,categories){
    return s.requests.filter(q=>{
      if(q.status!=='unknown'||q.brandId&&q.brandId!==t.brandId)return false;
      if(!q.brandId)return true;
      let signed;try{signed=JSON.parse(q.signature);requireThat(signed&&typeof signed==='object'&&signed.payload&&typeof signed.payload==='object','REQUEST_MAPPING','待核请求关联范围无法核定');}catch(_){return true;}
      if(containsTemplateRef(signed.payload,t.templateId)||containsTemplateRef(q.result,t.templateId))return true;
      const recordIds=[q.recordId,...(q.recordIds||[])].filter(Boolean);
      if(recordIds.some(id=>{const r=s.records.find(row=>row.recordId===id);return !r||containsTemplateRef(r,t.templateId);}))return true;
      const categoryId=signed.payload.categoryId;
      if(categoryId){try{return (categories||projectedCategories(s,t.brandId)).some(c=>canonicalCategory(c.categoryId)===canonicalCategory(categoryId)&&containsTemplateRef(c,t.templateId));}catch(_){return true;}}
      return false;
    });
  }
  function configurationReferences(brandId){
    const C=window.CustomerBusiness;
    requireThat(C?.brandCatalog&&C?.brandScope&&C.storageKey,'CONFIG_READ_FAILED','分类引用读取能力不可用，暂不能删除模板');
    const scope=C.brandScope(brandId);requireThat(scope?.ok,'CONFIG_READ_FAILED',scope?.message||'品牌配置范围待核，暂不能删除模板');
    const catalog=C.brandCatalog(scope.scope);requireThat(catalog?.ok&&Array.isArray(catalog.rows)&&Array.isArray(catalog.retiredTypes),'CONFIG_READ_FAILED',catalog?.message||'当前及历史分类引用无法完整读取');
    const raw=localStorage.getItem(C.storageKey),sources=[];
    if(raw!==null){
      let saved;try{saved=JSON.parse(raw);}catch(_){fail('CONFIG_READ_FAILED','原分类来源无法读取，暂不能删除模板');}
      requireThat(saved&&saved.version===C.storageVersion&&Array.isArray(saved.scopes)&&(saved.brandScopes===undefined||Array.isArray(saved.brandScopes)),'CONFIG_READ_FAILED','原分类来源结构待核，暂不能删除模板');
      for(const source of saved.scopes){
        requireThat(source&&typeof source==='object'&&typeof source.tenantId==='string'&&typeof source.enterpriseId==='string','CONFIG_READ_FAILED','原分类来源归属待核，暂不能删除模板');
        if(source.brandId?source.brandId!==brandId:brandId!=='BRAND-NISSAN')continue;
        requireThat(Array.isArray(source.types)&&Array.isArray(source.fields)&&(source.retiredTypes===undefined||Array.isArray(source.retiredTypes)),'CONFIG_READ_FAILED','原分类及历史定义无法完整读取');
        for(const row of source.types){requireThat(C.normalize(row)?.ok,'CONFIG_READ_FAILED','原分类定义待核，暂不能删除模板');sources.push({row,label:'原来源分类「'+row.label+'」'});}
        for(const item of source.retiredTypes||[]){requireThat(item?.row&&C.normalize(item.row)?.ok,'CONFIG_READ_FAILED','原历史分类定义待核，暂不能删除模板');sources.push({row:item.row,label:'原来源已归档分类「'+item.row.label+'」'});}
      }
      requireThat(saved.routingRequests===undefined||Array.isArray(saved.routingRequests),'CONFIG_READ_FAILED','路由待核引用结构无法核定');
      for(const q of saved.routingRequests||[]){if(q.status!=='unknown'||q.brandId!==brandId)continue;let payload;try{payload=JSON.parse(q.signature);}catch(_){fail('CONFIG_READ_FAILED','原路由待核请求引用无法读取');}sources.push({row:{payload,result:q.result},label:'本品牌尚待核对的路由保存请求'});}
    }
    return {token:JSON.stringify({rows:catalog.rows,retiredTypes:catalog.retiredTypes,sources}),catalog,sources};
  }
  function usageFingerprint(value){let hash=2166136261;for(const ch of JSON.stringify(value))hash=Math.imul(hash^ch.charCodeAt(0),16777619);return 'template-usage-'+(hash>>>0).toString(16).padStart(8,'0');}
  function templateUsageRaw(s,t){
    const config=configurationReferences(t.brandId),references=[],add=(kind,label,count=1)=>{if(count)references.push({kind,label,count});};
    for(const row of config.catalog.rows){if(containsTemplateRef(row.flowBinding,t.templateId))add('category','业务分类「'+row.label+'」的主／备用模板');if(containsTemplateRef(row.flowBindingHistory,t.templateId))add('category-history','业务分类「'+row.label+'」保留的历史模板关联');}
    for(const item of config.catalog.retiredTypes)if(containsTemplateRef(item,t.templateId))add('category-history','已归档分类「'+(item.row?.label||'历史分类')+'」');
    for(const source of config.sources)if(containsTemplateRef(source.row,t.templateId))add('category-source',source.label);
    for(const c of s.categories){requireThat(c&&typeof c.brandId==='string'&&Array.isArray(c.versions),'REFERENCE_UNKNOWN','历史分类归属或版本待核，暂不能删除模板');if(c.brandId===t.brandId&&containsTemplateRef(c,t.templateId))add('category-history','历史分类配置「'+(c.name||c.categoryId)+'」');}
    const countRefs=rows=>rows.filter(row=>{requireThat(row&&typeof row.brandId==='string','REFERENCE_UNKNOWN','业务引用归属待核，暂不能删除模板');return row.brandId===t.brandId&&containsTemplateRef(row,t.templateId);}).length;
    add('record','业务记录、历轮节点或原执行结果',countRefs([...s.records,...s.legacyRefs]));
    add('batch','导入批次保存的模板引用',countRefs(s.batches));
    add('pending','尚待核对的原办理请求',pendingTemplateRequests(s,t,projectedCategories(s,t.brandId)).length);
    const data={templateId:t.templateId,brandId:t.brandId,name:t.name,latestVersion:t.latestVersion,canDelete:references.length===0,references};
    data.fingerprint=usageFingerprint({configuration:config.token,...data});
    return {data,configurationToken:config.token};
  }
  function templateUsage(templateId){return safe(()=>{const s=read(),t=s.templates.find(t=>t.templateId===templateId);requireThat(t,'TEMPLATE_MISSING','模板不存在或已删除');configGuard(t.brandId);return templateUsageRaw(s,t).data;});}
  function deleteTemplate(input,opts={}){
    let configurationToken;
    return commit('deleteTemplate',null,input,opts,s=>{
      configGuard(input.brandId);const t=s.templates.find(t=>t.templateId===input.templateId);
      requireThat(t&&t.brandId===input.brandId,'TEMPLATE_MISSING','模板不存在或不在当前品牌');
      requireThat(Number(opts.expectedVersion)===t.latestVersion,'STALE_VERSION','模板原版本已变化，请重新查看后删除');
      const inspected=templateUsageRaw(s,t),usage=inspected.data;configurationToken=inspected.configurationToken;
      requireThat(usage.canDelete,'TEMPLATE_REFERENCED','该模板存在引用，暂不能删除：'+usage.references.map(r=>r.label+'（'+r.count+'）').join('；'));
      requireThat(opts.expectedUsageFingerprint===undefined||opts.expectedUsageFingerprint===usage.fingerprint,'STALE_USAGE','模板使用情况已变化，请重新查看后确认删除');
      s.templates=s.templates.filter(row=>row.templateId!==t.templateId);(s.deletedTemplateIds||=[]).push(t.templateId);
      return {templateId:t.templateId,brandId:t.brandId,name:t.name,deleted:true,latestVersion:t.latestVersion};
    },()=>requireThat(configurationReferences(input.brandId).token===configurationToken,'STALE_USAGE','分类配置已变化，请重新核对模板引用后删除'));
  }
  function saveTemplate(input,opts={}){return commit('saveTemplate',null,input,opts,(s,a)=>{configGuard(input.brandId);const data=cleanTemplate(s,input);let t=s.templates.find(t=>t.templateId===input.templateId);if(input.templateId)requireThat(t&&t.brandId===input.brandId,'TEMPLATE_MISSING','模板不存在或不在当前品牌');if(t){requireThat(!pendingTemplateRequests(s,t).length,'PENDING','该模板存在待核办理，请先核对原请求后再编辑');requireThat(Number(opts.expectedVersion)===t.latestVersion,'STALE_VERSION','模板原版本已变化，请重新编辑');}if(!t){t={templateId:uid('TPL'),brandId:input.brandId,name:data.name,latestVersion:0,versions:[]};s.templates.push(t);}const v={...data,version:t.latestVersion+1,savedAt:now(),savedBy:a.accountId};t.versions.push(v);t.latestVersion=v.version;t.name=v.name;return {...v,templateId:t.templateId,brandId:t.brandId};});}
  function saveFallbackCategory(input,opts={}){return commit('saveCategory',null,input,opts,(s,a)=>{configGuard(input.brandId);const data=cleanCategory(s,input);let c=s.categories.find(c=>c.categoryId===input.categoryId);if(input.categoryId)requireThat(c&&c.brandId===input.brandId,'CATEGORY_MISSING','分类不存在或不在当前品牌');if(c){requireThat(Number(opts.expectedVersion)===c.latestVersion,'STALE_VERSION','分类原版本已变化，请重新编辑');requireThat(c.versions.at(-1).kind===data.kind,'CATEGORY_KIND','既有分类业务类型不能改为另一业务类型');}if(!c){c={categoryId:uid('CAT'),brandId:input.brandId,name:data.name,latestVersion:0,versions:[]};s.categories.push(c);}const v={...data,version:c.latestVersion+1,savedAt:now(),savedBy:a.accountId};c.versions.push(v);c.latestVersion=v.version;c.name=v.name;return {...v,categoryId:c.categoryId,brandId:c.brandId};});}
  function validateFlowBinding(input){return safe(()=>{
    configGuard(input.brandId);const binding=input.flowBinding||{};
    const checked=cleanCategory(read(),{brandId:input.brandId,categoryId:canonicalCategory(input.categoryId),name:'关联校验',codeLabel:'业务编码',kind:input.kind||((canonicalCategory(input.categoryId)==='lead')?'LEAD':'GENERAL'),fields:[],existingCategory:true,main:binding.main||null,backup:binding.backup||null,mappings:binding.mappings||[]});
    return {main:checked.main,backup:checked.backup,mappings:checked.mappings};
  });}
  function saveCategory(input,opts={}){
    if(!window.CustomerBusiness?.brandCatalog)return saveFallbackCategory(input,opts);
    try {configGuard(input.brandId);const scope=CustomerBusiness.brandScope(input.brandId);requireThat(scope.ok,'BRAND_DENIED',scope.message);const catalog=CustomerBusiness.catalog(scope.scope);requireThat(catalog.ok,'CONFIG_READ_FAILED',catalog.message);
      const id=canonicalCategory(input.categoryId||CustomerBusiness.newId('category')),prior=catalog.rows.find(c=>c.id===id);
      if(prior&&opts.expectedVersion!==undefined)requireThat(Number(opts.expectedVersion)===Number(prior.configurationVersion||1),'STALE_VERSION','分类配置版本已变化');
      const refs=input.fieldRefs||prior?.fields||[];
      requireThat(!input.fields?.length||input.fieldRefs||prior,'FIELD_LIBRARY','自定义字段请从共享字段库选择，不创建第二份内嵌字段');
      const result=CustomerBusiness.save({...(prior||{}),id,label:input.name,codeLabel:input.codeLabel,prefix:prior?.prefix||'BIZ',enabled:true,fields:refs},scope.scope,{...opts,expectedRevision:catalog.revision});
      if(!result.ok)return {status:result.status||'failed',requestId:result.requestId,message:result.message,data:null,error:{code:'CONFIG_SAVE',message:result.message}};
      const entity=projectedCategories(read(),input.brandId).find(c=>c.categoryId===id);return {...ok({...entity.versions.at(-1),categoryId:id,brandId:input.brandId},result.message),requestId:result.requestId};
    }catch(e){return error(e);}
  }

  function resourceSafe(x){
    const d=window.CloudCallData||{},source=(d.tasks||[]).find(t=>(t.taskId||t.id)===x.resourceId)||(d.callPlans||[]).find(t=>t.callPlanId===x.resourceId)||x;
    return !source.autoStartOnAdd&&!source.autoStart&&!source.startOnAssign&&!source.running&&!['RUNNING','running','执行中','运行中','进行中'].includes(source.status);
  }
  function resourcesRaw(method){requireThat(['AI','PREDICTIVE','MANUAL'].includes(method),'METHOD_INVALID','未知处理方式');return clone(window.BrandLeadStore?.resources?.(method)||[]).filter(resourceSafe);}
  function importGuard(s,input){const a=access();requireThat(a.roleCode==='ADMIN'&&window.AppState?.canAction?.('customer.import'),'IMPORT_DENIED','当前人员没有本租户导入资格');const b=bind(a.tenantId),{category,config}=categoryVersion(s,input.categoryId,input.categoryVersion);requireThat(category.enabled!==false&&category.brandId===b.brandId,'BRAND_MISMATCH','分类不属于当前租户品牌');requireThat(!input.categoryVersion||config.version===category.latestVersion,'STALE_VERSION','分类配置已变化，请重新预览');requireThat(config.usable!==false,'ROUTE_NOT_READY','分类路由未配置或需复核，不能接收新数据');requireThat(config.main,'MAIN_REQUIRED','分类尚未关联可用流转模板，不能接收新数据');const v=templateVersion(s,config.main);validateDutyPaths(v);requireThat(dutyMatches(v.nodes.find(n=>n.nodeId===v.startNodeId),b),'START_DUTY','模板起始节点不适用于当前负责租户');requireThat(Array.isArray(input.rows)&&input.rows.length,'ROWS_REQUIRED','请输入要导入的数据');return {a,b,category,config};}
  const contactNumberValid=value=>/^(1[3-9]\d{9}|0\d{9,11})$/.test(String(value||'').replace(/[\s-]/g,''));
  function contactGuard(r){requireThat(r.categorySnapshot.fields.some(f=>f.type==='phone'&&contactNumberValid(r.fields[f.key])),'CONTACT_REQUIRED','本分类记录缺少该处理方式所需的有效联系电话（手机号或带区号固定电话）');}
  function validateFields(cfg,fields){for(const f of cfg.fields){const x=fields[f.key],empty=x===undefined||x===null||String(x).trim()==='';if(f.required&&empty)return f.label+'必填';if(empty)continue;if(f.type==='phone'&&!contactNumberValid(x))return f.label+'格式无效';if(f.type==='number'&&!Number.isFinite(Number(x)))return f.label+'须为数值';if(f.type==='date'&&!Number.isFinite(Date.parse(x)))return f.label+'须为有效日期';if(f.type==='select'&&!f.options.includes(x))return f.label+'不在可用选项中';}return '';}
  function preview(s,input){const {a,category,config}=importGuard(s,input),legacy=legacyEntries(),seen=new Set(),rows=input.rows.map((row,index)=>{const code=String(row.code??row.businessCode??'').trim(),fields=clone(row.fields||{}),bad=code?validateFields(config,fields):config.codeLabel+'必填';if(bad)return {index,code,status:'failed',message:bad};const existing=s.records.find(r=>r.brandId===category.brandId&&canonicalCategory(r.categoryId)===canonicalCategory(category.categoryId)&&r.businessCode===code);if(existing||seen.has(code))return {index,code,status:'duplicate',message:'同品牌同分类编码已存在，不覆盖原记录',...(existing&&visible(existing,a)?{recordId:existing.recordId}:{})};const old=legacy.filter(r=>r.brandId===category.brandId&&r.categoryId===canonicalCategory(category.categoryId)&&r.businessCode===code);if(old.length)return {index,code,status:'duplicate',message:'可确证存量编码已存在，保留原查询和处理',...(old.length===1&&projectLegacyEntry(s,old[0],a)?{recordId:old[0].recordId}:{})};const fallback=s.legacyRefs.find(r=>r.brandId===category.brandId&&(canonicalCategory(r.categoryId)===canonicalCategory(category.categoryId)||config.kind==='LEAD'&&r.categoryId==='LEGACY-CUSTOMER')&&r.businessCode===code);if(fallback)return {index,code,status:'duplicate',message:'可确证存量记录，保留原查询和处理',...(fallback.ownerTenantId===a.tenantId?{recordId:fallback.recordId}:{})};seen.add(code);return {index,code,fields,status:'success',message:'字段通过，可创建新记录'};});return {rows,counts:counts(rows),category:{categoryId:category.categoryId,brandId:category.brandId,...clone(config)}};}
  function counts(rows){return {success:rows.filter(r=>r.status==='success').length,duplicate:rows.filter(r=>r.status==='duplicate').length,failed:rows.filter(r=>r.status==='failed').length,unknown:rows.filter(r=>r.status==='unknown').length,total:rows.length};}
  function enter(s,r,ref,nodeId,type,at=now()){
    const previous=r.nodeRuns.find(n=>n.nodeRunId===r.nodeRunId);if(previous){previous.status='completed';previous.completedAt=at;}
    const nodeRunId=uid('NODE-RUN');r.templateRef=clone(ref);r.nodeId=nodeId;r.nodeRunId=nodeRunId;r.nodeRuns.push({nodeRunId,nodeId,templateRef:clone(ref),roundId:r.rounds.at(-1).roundId,tenantId:r.ownerTenantId,enteredAt:at,status:'current'});r.revision++;
    r.events.push({eventId:uid('EVT'),type,at,actorAccountId:access().accountId,tenantId:r.ownerTenantId,roundId:r.rounds.at(-1).roundId,nodeId,nodeRunId,templateRef:clone(ref)});
  }
  function importRecords(input,opts={}){return commit('import',null,input,opts,(s,a)=>{const p=preview(s,input),cfg=p.category,batchId=uid('BATCH');p.rows.forEach(row=>{if(row.status!=='success')return;const recordId=uid('REC'),at=now(),roundId=uid('ROUND'),v=templateVersion(s,cfg.main),nodeRunId=uid('NODE-RUN');const r={recordId,brandId:cfg.brandId,categoryId:cfg.categoryId,businessCode:row.code,fields:clone(row.fields),mechanism:'TEMPLATE',categorySnapshot:clone(cfg),main:clone(cfg.main),backup:clone(cfg.backup),mappings:clone(cfg.mappings),ownerTenantId:a.tenantId,assignedAccountId:'',assignment:null,templateRef:clone(cfg.main),nodeId:v.startNodeId,nodeRunId,revision:1,createdAt:at,batchId,scopeKnown:true,rounds:[{roundId,number:1,tenantId:a.tenantId,openedAt:at,operatorAccountIds:[],segments:[]}],nodeRuns:[{nodeRunId,nodeId:v.startNodeId,templateRef:clone(cfg.main),roundId,tenantId:a.tenantId,enteredAt:at,status:'current'}],departures:[],events:[],execution:{state:'ended',noMoreCalls:true}};s.records.push(r);row.recordId=recordId;});const batch={batchId,name:String(input.name||('导入批次 '+new Date().toLocaleString('zh-CN'))).trim(),source:String(input.source||'按分类导入').trim(),method:input.method||'',main:clone(cfg.main),backup:clone(cfg.backup),categoryName:cfg.name,brandId:cfg.brandId,categoryId:cfg.categoryId,tenantId:a.tenantId,actorAccountId:a.accountId,at:now(),rows:p.rows.map(row=>{const out={...row};delete out.fields;return out;}),counts:p.counts};s.batches.push(batch);return batch;});}
  function assignmentRaw(s,r){const a=access();requireThat(a.roleCode==='ADMIN'&&r.ownerTenantId===a.tenantId,'ASSIGN_DENIED','仅有权本租户管理员可以分配执行责任');const n=nodeGuard(s,r,['ASSIGN','PROCESS']);noRunning(r);const allowed=n.type==='PROCESS'?n.methods:['AI','PREDICTIVE','MANUAL'];return {seats:allowed.includes('MANUAL')?resourcesRaw('MANUAL').map(x=>({...x,type:'SEAT'})):[],tasks:[...(allowed.includes('AI')?resourcesRaw('AI'):[]),...(allowed.includes('PREDICTIVE')?resourcesRaw('PREDICTIVE'):[])].map(x=>({...x,type:'TASK'}))};}
  function assign(id,input,opts={}){return commit('assign',id,input,opts,(s,a)=>{const r=current(s,id,opts),available=assignmentRaw(s,r);const target=(input.type==='SEAT'?available.seats:input.type==='TASK'?available.tasks:[]).find(x=>x.resourceId===input.resourceId);requireThat(target,'RESOURCE_INVALID','分配资源不属于本租户可用坐席或任务');r.assignment={type:input.type,resourceId:target.resourceId,method:target.method,accountId:target.accountId||'',name:target.name};r.assignedAccountId=target.accountId||'';if(target.accountId)r.rounds.at(-1).operatorAccountIds=[...new Set([...r.rounds.at(-1).operatorAccountIds,target.accountId])];r.events.push({eventId:uid('EVT'),type:'ASSIGN',at:now(),actorAccountId:a.accountId,tenantId:a.tenantId,assignment:clone(r.assignment),nodeRunId:r.nodeRunId});r.revision++;return r;});}
  function start(id,input,opts={}){return commit('start',id,input,opts,(s,a)=>{const r=current(s,id,opts),n=nodeGuard(s,r,['PROCESS']);requireThat(window.AppState?.canAction?.('task.create'),'EXECUTE_DENIED','当前身份无既有任务执行资格');requireThat(n.methods.includes(input.method),'METHOD_DENIED','当前节点未允许本次方式');contactGuard(r);noRunning(r);previousSaved(r);const resource=resourcesRaw(input.method).find(x=>x.resourceId===input.resourceId);requireThat(resource,'RESOURCE_INVALID','所选方式资源当前不可用或无资格');if(r.assignment)requireThat(r.assignment.resourceId===input.resourceId,'ASSIGNMENT_CONFLICT','所选资源与本租户已分配责任不一致，请核对分配');const round=r.rounds.at(-1),segmentId=uid('SEG'),at=now(),seg={segmentId,recordId:id,tenantId:a.tenantId,roundId:round.roundId,nodeRunId:r.nodeRunId,nodeId:r.nodeId,templateRef:clone(r.templateRef),method:input.method,enterpriseId:tenant(a.tenantId)?.enterpriseId,formSchema:snapshotForSegment(s,r),resourceId:input.resourceId,assignedAccountId:resource.accountId||r.assignedAccountId||a.accountId,actorAccountId:a.accountId,accepted:true,remoteId:'MOCK-'+segmentId,ended:false,saved:false,resultState:'pending',status:'accepted',startedAt:at,events:[]};round.segments.push(seg);round.operatorAccountIds=[...new Set([...round.operatorAccountIds,a.accountId,seg.assignedAccountId].filter(Boolean))];r.execution={state:'running',noMoreCalls:false};r.revision++;return {...seg,recordId:id};});}
  function snapshotForSegment(s,r){
    const snap=r.categorySnapshot;
    if(Array.isArray(snap.followupFields))return {fields:clone(snap.followupFields),category:clone(snap.categoryDefinition||{id:canonicalCategory(r.categoryId),label:snap.name,codeLabel:snap.codeLabel,prefix:'BIZ',enabled:true,fields:snap.fieldRefs||[]}),revision:snap.version};
    if(window.CustomerBusiness){const current=projectedCategories(s,r.brandId).find(c=>c.categoryId===canonicalCategory(r.categoryId))?.versions.at(-1);if(current)return {fields:clone(current.followupFields),category:clone(current.categoryDefinition),revision:current.version};}
    return {fields:[],category:{id:canonicalCategory(r.categoryId),label:snap.name,codeLabel:snap.codeLabel,prefix:'BIZ',enabled:true,fields:[]},revision:snap.version};
  }
  function originalSegment(s,id,segmentId){const r=recordById(s,id),round=r.rounds.find(q=>q.segments.some(x=>x.segmentId===segmentId)),seg=round?.segments.find(x=>x.segmentId===segmentId);requireThat(seg&&seg.recordId===id&&seg.roundId===round.roundId&&r.nodeRuns.some(n=>n.nodeRunId===seg.nodeRunId&&n.nodeId===seg.nodeId&&refEqual(n.templateRef,seg.templateRef)),'SEGMENT_MAPPING','无法精确关联原租户／轮次／节点执行段');const a=access();requireThat(a.roleCode!=='SUPER_ADMIN'&&a.tenantId===seg.tenantId&&(a.roleCode==='ADMIN'||a.accountId===seg.assignedAccountId||a.accountId===seg.actorAccountId),'RESULT_DENIED','当前身份无权向该原执行段保存结果');return {r,round,seg,a};}
  function applyResult(seg,summary,at){requireThat(String(summary||'').trim(),'RESULT_REQUIRED','请填写本段结果');requireThat(seg.accepted&&seg.remoteId&&seg.ended,'NOT_ENDED','原执行段实际结束和唯一关联未确认');requireThat(at&&Number.isFinite(Date.parse(at)),'RESULT_TIME','结果实际发生时间无法核定');if(seg.saved)return;seg.saved=true;seg.resultState='saved';seg.occurredAt=at;seg.result={summary:String(summary).trim()};seg.fieldsSnapshot=[{label:'跟进结果',value:String(summary).trim()}];seg.savedAt=now();}
  function executionEvent(id,input,opts={}){return commit('event',id,input,opts,(s)=>{const {r,round,seg}=originalSegment(s,id,input.segmentId);requireThat(input.eventId,'EVENT_ID','模拟事件须有唯一事件编号');const previous=seg.events.find(e=>e.eventId===input.eventId);if(previous){requireThat(previous.type===input.type,'EVENT_CONFLICT','同一事件编号不能用于不同类型');return seg;}const at=input.occurredAt||now();requireThat(Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(seg.startedAt)&&Date.parse(at)<=Date.now(),'EVENT_TIME','事件发生时间须属于该原执行段且不能在未来');if(input.type==='accepted'){seg.accepted=true;seg.remoteId=seg.remoteId||'MOCK-'+seg.segmentId;}else if(input.type==='running'){requireThat(!seg.ended,'EVENT_ORDER','已结束段不能退回执行中');seg.status='running';}else if(input.type==='end'){const firstEnd=seg.ended!==true;seg.ended=true;seg.endedAt=seg.endedAt||at;seg.status='ended';if(firstEnd&&r.ownerTenantId===seg.tenantId&&r.rounds.at(-1)?.roundId===round.roundId&&r.nodeRunId===seg.nodeRunId&&r.nodeId===seg.nodeId&&refEqual(r.templateRef,seg.templateRef)&&lastSegment(r)?.segmentId===seg.segmentId)r.execution={state:'ended',noMoreCalls:true};captureCallEvidence(r,round,seg,input);}else if(input.type==='result'){requireThat(seg.method!=='MANUAL','MANUAL_RESULT','人工结果请使用原人工段结果提交');const wasSaved=seg.saved;applyResult(seg,input.summary,at);captureCallEvidence(r,round,seg,input);if(!wasSaved){const provided=providedConditionFields(r,input);updateCurrentTags(r,round,seg,input.values,input);if(provided.length)seg.result.values={businessType:canonicalCategory(r.categoryId),...Object.fromEntries(provided.map(f=>[f.id,clone(input.values?.[f.id])]))};}}else if(input.type==='call-result'){captureCallEvidence(r,round,seg,input);}else fail('EVENT_TYPE','未知执行事件');seg.events.push({eventId:input.eventId,type:input.type,occurredAt:at});r.revision++;return seg;});}
  function editableManual(s,id,segmentId,opts={}){
    const original=originalSegment(s,id,segmentId),{r,round,seg,a}=original,b=bind(a.tenantId);
    requireThat(r.scopeKnown!==false&&b.brandId===r.brandId&&round.tenantId===a.tenantId,'SCOPE_UNKNOWN','原人工段品牌／租户／轮次范围待核，不能补录');
    requireThat(tenantValid(a.tenantId),'TENANT_UNAVAILABLE','原负责租户或实例不可用');
    requireThat(!pending(s,id),'PENDING','本条同次办理结果待核，请先核对原请求');
    if(opts.expectedRevision!==undefined)requireThat(Number(opts.expectedRevision)===r.revision,'STALE','原执行段或业务记录已变化，请重新打开表单');
    requireThat(seg.method==='MANUAL'&&seg.accepted===true&&seg.remoteId&&seg.ended===true,'NOT_ENDED','原人工段尚未确认受理并实际结束');
    requireThat(!seg.saved,'RESULT_ALREADY_SAVED','该原人工段结果已保存，不能再次改写');
    requireThat(seg.endedAt&&Number.isFinite(Date.parse(seg.endedAt))&&Date.parse(seg.endedAt)>=Date.parse(seg.startedAt)&&Date.parse(seg.endedAt)<=Date.now(),'RESULT_TIME','原人工段结束时间无法可靠核定');
    requireThat(seg.formSchema&&Array.isArray(seg.formSchema.fields)&&seg.formSchema.category?.id===canonicalCategory(r.categoryId),'FORM_SCOPE','原人工段固定表单无法可靠核定，不能使用最新配置替代');
    requireThat(a.roleCode==='ADMIN'||a.accountId===seg.assignedAccountId,'RESULT_DENIED','仅原负责人工坐席或当前有权管理员可提交');
    if(r.ownerTenantId!==a.tenantId)requireThat(r.departures.some(d=>d.tenantId===a.tenantId&&d.roundNumber>=round.number&&Number.isFinite(Date.parse(d.cutoffAt))&&(a.roleCode==='ADMIN'||d.authorizedAccountIds?.includes(a.accountId))),'RESULT_DENIED','没有该原租户执行段的有权转出记录');
    requireThat(resourcesRaw('MANUAL').some(x=>x.resourceId===seg.resourceId),'RESOURCE_INVALID','原人工坐席资源当前不可用');return original;
  }
  function pendingManualResults(s,r,a){
    if(a.roleCode==='SUPER_ADMIN')return [];
    const out=[];
    for(const round of r.rounds.filter(q=>q.tenantId===a.tenantId))for(const seg of round.segments){
      if(seg.method!=='MANUAL'||seg.saved||!seg.ended||(a.roleCode!=='ADMIN'&&a.accountId!==seg.assignedAccountId))continue;
      let canSave=true,reason='';try{editableManual(s,r.recordId,seg.segmentId);}catch(e){canSave=false;reason=e.message;}
      out.push({recordId:r.recordId,segmentId:seg.segmentId,roundId:round.roundId,roundNumber:round.number,tenantId:seg.tenantId,nodeId:seg.nodeId,nodeRunId:seg.nodeRunId,templateRef:clone(seg.templateRef),method:'MANUAL',endedAt:seg.endedAt,formSource:'BUSINESS_FLOW_MOCK',expectedRevision:r.revision,canSave,reason});
    }
    return out;
  }
  function flowCall(r,seg){const phone=r.fields.phone||r.fields[r.categorySnapshot.fields.find(f=>f.type==='phone')?.key]||'';return {businessFlowRecordId:r.recordId,businessFlowSegmentId:seg.segmentId,callId:seg.segmentId,callSource:'BUSINESS_FLOW_MOCK',tenantId:seg.tenantId,enterpriseId:seg.enterpriseId||tenant(seg.tenantId)?.enterpriseId,accountId:seg.assignedAccountId,phone,callee:phone,customerPhone:phone,businessType:canonicalCategory(r.categoryId),businessTypeLabel:r.categorySnapshot.name,externalDocumentId:r.businessCode,endedAt:seg.endedAt||'',startedAt:seg.startedAt,callType:'业务处理',direction:'呼出',...Object.fromEntries((window.CustomerBusiness?.importedFields||[]).map(f=>[f.key,r.fields[f.key]||'']))};}
  function formCatalog(source){try{
    const s=read(),{r,seg}=editableManual(s,source.businessFlowRecordId,source.businessFlowSegmentId),call=flowCall(r,seg);
    requireThat(['callId','tenantId','enterpriseId','accountId','businessType'].every(k=>String(source[k]||'')===String(call[k]||'')),'FORM_SCOPE','表单来源与原租户／执行段身份不一致');
    const schema=seg.formSchema||snapshotForSegment(s,r);return {ok:true,rows:[clone(schema.category)],fields:clone(schema.fields),scope:{brandId:r.brandId,tenantId:call.tenantId,enterpriseId:call.enterpriseId},revision:'flow:'+r.recordId+':'+seg.segmentId+':'+schema.revision,context:window.CustomerBusiness?.context?.()||'',formSource:'BUSINESS_FLOW_MOCK'};
  }catch(e){return {ok:false,rows:[],fields:[],message:e.message};}}
  function followupContext(id,segmentId){return safe(()=>{
    const s=read(),{r,round,seg}=editableManual(s,id,segmentId),call=flowCall(r,seg),schema=seg.formSchema,values=clone(seg.result?.values||{businessType:canonicalCategory(r.categoryId)}),isCurrent=r.ownerTenantId===seg.tenantId&&r.rounds.at(-1).roundId===round.roundId;
    const fieldContexts=isCurrent?currentFieldValuesRaw(r):{fields:conditionDefinitions(r).map(f=>({state:'ABSENT',fieldId:f.id,optionIds:[],version:0,reason:'原段补录不展示下游当前字段值'}))};
    fieldContexts.byFieldId=Object.fromEntries(fieldContexts.fields.map(f=>[f.fieldId,clone(f)]));
    for(const field of fieldContexts.fields)if(field.state==='KNOWN')values[field.fieldId]=clone(field.optionIds);
    const tagContext=r.categorySnapshot.tagFieldId?(fieldContexts.byFieldId[r.categorySnapshot.tagFieldId]||currentTagsRaw(r,r.categorySnapshot.tagFieldId)):{state:'ABSENT',fieldId:'',optionIds:[],version:0,reason:'条件直接引用分类多选字段，无需指定唯一标签来源'};
    return {call,values,fields:clone(schema.fields),revision:r.revision,tagContext,fieldContexts};
  });}
  function saveResult(id,input,opts={}){return commit('saveResult',id,input,opts,s=>{
    const {r,round,seg}=editableManual(s,id,input.segmentId,opts);if(seg.saved)return seg;const call=flowCall(r,seg);let values,fieldSnapshot;
    const schema=seg.formSchema||snapshotForSegment(s,r);
    if(window.CustomerFollowup&&window.CustomerBusiness){const checked=CustomerFollowup.validate(input.values||{businessType:canonicalCategory(r.categoryId)},call,seg.result?.values||{});requireThat(checked.ok,'RESULT_FIELDS',checked.message||'请核对跟进字段');values=checked.values;fieldSnapshot=CustomerBusiness.callbackSnapshot(values,call);}
    else requireThat(schema.fields.length===0,'FORM_UNAVAILABLE','完整业务字段控件尚未加载，不能只保存摘要绕过');
    applyResult(seg,input.summary||'本段人工业务信息已保存',seg.endedAt);
    if(values){seg.result.values={...clone(values),businessFieldSnapshot:clone(fieldSnapshot)};seg.result.businessFieldSnapshot=clone(fieldSnapshot);seg.fieldsSnapshot=(fieldSnapshot.fields||[]).map(f=>({label:f.fieldName||f.fieldId,value:clone(f.value)}));}
    updateCurrentTags(r,round,seg,values||input.values,input);r.revision++;return seg;
  });}

  function simulateExecution(id,state,opts={}){return commit('simulate',id,{state},opts,s=>{const r=current(s,id,opts);requireThat(['running','queued','retry','unknown','ended-unconfirmed','ended'].includes(state),'STATE_INVALID','未知模拟执行状态');r.execution={state:state==='ended-unconfirmed'?'ended':state,noMoreCalls:state==='ended'};r.revision++;return {recordId:id,execution:r.execution,mock:true};});}
  // A record reads only its immutable category snapshot; opening old records never rewrites them.
  function conditionDefinitions(r){
    const snap=r.categorySnapshot||{};
    if(Array.isArray(snap.conditionFieldDefinitions))return snap.conditionFieldDefinitions.filter(f=>f?.type==='multiselect'&&f.enabled!==false);
    const fields=(snap.followupFields||[]).filter(f=>f?.type==='multiselect'&&f.enabled!==false).map(clone);
    const legacy=snap.tagFieldDefinition;
    if(legacy?.type==='multiselect'&&legacy.enabled!==false&&!fields.some(f=>f.id===legacy.id))fields.push(clone(legacy));
    return fields;
  }
  function tagDefinition(r,fieldId){return conditionDefinitions(r).find(f=>f.id===fieldId)||null;}
  function currentTagsRaw(r,requestedFieldId){
    // No implicit first-field selection: the no-argument shape only serves legacy designated snapshots.
    const fieldId=requestedFieldId===undefined?r.categorySnapshot.tagFieldId||'':requestedFieldId,def=tagDefinition(r,fieldId),stored=r.currentFieldValues;
    const v=stored&&Object.hasOwn(stored,fieldId)?stored[fieldId]:(r.currentTags?.fieldId===fieldId?r.currentTags:null);
    if(fieldId&&(!def||def.type!=='multiselect'))return {state:'PENDING',fieldId,optionIds:[],version:v?.version||0,reason:'记录固定多选字段定义无法核定'};
    if(!v)return {state:'ABSENT',fieldId,optionIds:[],version:0,reason:fieldId?'本记录该字段尚无有效已保存值':'条件直接引用分类多选字段，无需指定唯一标签来源'};
    if(v.fieldId!==fieldId||!Array.isArray(v.optionIds)||!def||v.optionIds.some(id=>!def.options.some(o=>o.id===id)))return {state:'PENDING',fieldId,optionIds:[],version:v.version||0,reason:'当前字段来源或选项与固定定义冲突'};
    return {...clone(v),state:'KNOWN',reason:v.optionIds.length?'本字段当前有效已保存值':'本字段已明确保存为空集合'};
  }
  function currentFieldValuesRaw(r){const fields=conditionDefinitions(r).map(f=>currentTagsRaw(r,f.id));return {fields,byFieldId:Object.fromEntries(fields.map(f=>[f.fieldId,clone(f)]))};}
  function fieldReadGuard(s,id){const r=recordById(s,id),a=access();requireThat(visible(r,a)&&r.ownerTenantId===a.tenantId,'RECORD_DENIED','只能读取当前负责的有权字段值');return r;}
  function currentTags(id,fieldId){return safe(()=>currentTagsRaw(fieldReadGuard(read(),id),fieldId));}
  function currentFieldValues(id){return safe(()=>currentFieldValuesRaw(fieldReadGuard(read(),id)));}
  function latestEndedCallRaw(r){
    const round=r.rounds.at(-1),items=[];
    for(const seg of round.segments){const c=seg.callEvidence;if(!c){if(seg.ended){if(!Number.isFinite(Date.parse(seg.endedAt)))return {state:'PENDING',reason:'已结束原段缺少可靠时间与通话关联',version:0};items.push({recordId:r.recordId,tenantId:seg.tenantId,roundId:round.roundId,segmentId:seg.segmentId,endedAt:seg.endedAt,known:false,status:null,simulation:true,version:0,order:round.segments.indexOf(seg),reason:'已结束执行段尚未提供准确关联的通话终态证据'});}continue;}
      if(!c.simulation||c.recordId!==r.recordId||c.tenantId!==r.ownerTenantId||c.roundId!==round.roundId||c.segmentId!==seg.segmentId||!seg.ended||!Number.isFinite(Date.parse(c.endedAt)))return {state:'PENDING',reason:'本轮已结束通话的原段或时间关联待核',version:c.version||0};
      items.push(c);
    }
    if(!items.length)return {state:'ABSENT',reason:'当前负责租户本轮尚无实际已结束通话',version:0};
    const c=items.sort((a,b)=>Date.parse(b.endedAt)-Date.parse(a.endedAt)||b.order-a.order)[0];
    if(!c.known||!CALL_STATUSES.some(x=>x.value===c.status)||c.conflict)return {...clone(c),state:'PENDING',reason:'最近已结束通话终态待核，不使用较早通话命中'};
    return {...clone(c),state:'KNOWN',reason:'当前负责租户本轮最近已结束通话（本地Mock）'};
  }
  function latestEndedCall(id){return safe(()=>{const s=read(),r=recordById(s,id),a=access();requireThat(visible(r,a)&&r.ownerTenantId===a.tenantId,'RECORD_DENIED','不能读取下游当前通话事实');return latestEndedCallRaw(r);});}
  function captureCallEvidence(r,round,seg,input){
    const value=input.callEvidence;if(value===undefined)return;
    requireThat(value&&value.simulation===true&&typeof value.callId==='string'&&value.callId&&seg.ended&&Number.isFinite(Date.parse(value.endedAt))&&Date.parse(value.endedAt)>=Date.parse(seg.startedAt)&&Date.parse(value.endedAt)<=Date.parse(seg.endedAt)&&Date.parse(value.endedAt)<=Date.now(),'CALL_EVIDENCE','请提供与本原段准确关联的已结束本地Mock通话事实');
    requireThat(value.known===false||value.known===true&&CALL_STATUSES.some(x=>x.value===value.status),'CALL_STATUS','模拟通话终态不在可核目录');
    const old=seg.callEvidence;requireThat(!old||old.callId===value.callId,'CALL_MAPPING','同一原段不能替换为另一通话');
    const conflicting=!!old&&(old.status!==value.status||old.endedAt!==value.endedAt)&&old.known===true;
    seg.callEvidence={recordId:r.recordId,tenantId:seg.tenantId,roundId:round.roundId,segmentId:seg.segmentId,callId:value.callId,endedAt:value.endedAt,status:conflicting?null:value.known?value.status:null,known:!conflicting&&value.known===true,conflict:conflicting,simulation:true,source:'LOCAL_MOCK',order:round.segments.findIndex(x=>x.segmentId===seg.segmentId),version:(old?.version||0)+1};
  }
  function tagProvided(input,fieldId){return !!fieldId&&(Array.isArray(input.providedFieldIds)?input.providedFieldIds.includes(fieldId):Object.hasOwn(input.values||{},fieldId));}
  function providedConditionFields(r,input){return conditionDefinitions(r).filter(f=>tagProvided(input,f.id));}
  function updateCurrentTags(r,round,seg,values,input){
    const provided=providedConditionFields(r,input);if(!provided.length)return;
    for(const def of provided){const ids=values?.[def.id];requireThat(Object.hasOwn(input.values||{},def.id)&&Array.isArray(input.values[def.id])&&Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>def.options.some(o=>o.id===id&&o.enabled!==false)),'TAG_VALUES','请按固定多选字段提交有效选项，明确空数组才清空');}
    if(r.ownerTenantId!==seg.tenantId||r.rounds.at(-1).roundId!==round.roundId)return;
    const order=round.segments.findIndex(x=>x.segmentId===seg.segmentId);
    for(const def of provided){const fieldId=def.id,old=currentTagsRaw(r,fieldId);if(old.sourceRoundId===round.roundId&&old.sourceOrder>order)continue;
      r.currentFieldValues={...(r.currentFieldValues||{}),[fieldId]:{fieldId,optionIds:clone(values[fieldId]),version:(old.version||0)+1,sourceRoundId:round.roundId,sourceSegmentId:seg.segmentId,sourceOrder:order,savedAt:now()}};
    }
  }
  function evaluateRule(rule,call,fieldValues,r){
    let source,actual,match;
    const field=rule.operator==='CALL_STATUS_IN'?null:tagDefinition(r,rule.fieldId);
    if(!OPERATORS.includes(rule.operator)||rule.operator==='CALL_STATUS_IN'&&(!Array.isArray(rule.values)||!rule.values.length||rule.values.some(v=>!CALL_STATUSES.some(x=>x.value===v)))||rule.operator!=='CALL_STATUS_IN'&&(!field||!Array.isArray(rule.optionIds)||!rule.optionIds.length||rule.optionIds.some(id=>!field.options?.some(o=>o.id===id))))return {ruleId:rule.ruleId,fieldId:rule.fieldId||null,status:'PENDING',reason:'固定条件的字段/操作符/选项定义无法核定',actual:null};
    if(rule.operator==='CALL_STATUS_IN'){source=call;actual=call.status;match=rule.values?.includes(actual);}
    else{source=fieldValues.byFieldId[rule.fieldId]||currentTagsRaw(r,rule.fieldId);actual=source.optionIds;match=rule.operator==='TAGS_CONTAINS_ANY'?rule.optionIds?.some(id=>actual.includes(id)):rule.operator==='TAGS_CONTAINS_ALL'?rule.optionIds?.every(id=>actual.includes(id)):false;}
    const shared={ruleId:rule.ruleId,fieldId:rule.fieldId||null,source:clone(source)};
    if(source.state==='PENDING')return {...shared,status:'PENDING',reason:source.reason,actual};
    if(source.state==='ABSENT')return {...shared,status:'UNMATCHED',reason:source.reason,actual:null};
    return {...shared,status:match?'MATCHED':'UNMATCHED',reason:match?'本条规则满足':'当前已知值不满足所选集合',actual:clone(actual)};
  }
  function evaluationsRaw(s,r,a=access()){
    const call=latestEndedCallRaw(r),fieldValues=currentFieldValuesRaw(r),tags=currentTagsRaw(r),n=nodeOf(s,r.templateRef,r.nodeId),b=n.type==='TRANSFER'?{kind:n.targetKind}:bind(r.ownerTenantId);
    const edges=templateEdges(templateVersion(s,r.templateRef)).filter(e=>e.fromNodeId===r.nodeId&&dutyMatches(nodeOf(s,r.templateRef,e.toNodeId),b));
    const edgeEvaluations=edges.map(e=>{const c=e.conditions||{enabled:false,mode:'ALL',rules:[]};let rules=[],status='MATCHED',reason='未配置附加条件，仍须满足原动作准入';
      if(c.enabled){if(!['ALL','ANY'].includes(c.mode)||!Array.isArray(c.rules)||!c.rules.length){status='PENDING';reason='固定路径条件定义待核';}else{rules=c.rules.map(rule=>evaluateRule(rule,call,fieldValues,r));const any=v=>rules.some(x=>x.status===v);status=c.mode==='ALL'?(any('UNMATCHED')?'UNMATCHED':any('PENDING')?'PENDING':'MATCHED'):(any('MATCHED')?'MATCHED':any('PENDING')?'PENDING':'UNMATCHED');reason=status==='MATCHED'?'本路径条件满足':rules.filter(x=>x.status!=='MATCHED').map(x=>x.reason).join('；');}}
      let selectable=status==='MATCHED'&&a.roleCode!=='SUPER_ADMIN'&&a.tenantId===r.ownerTenantId&&visible(r,a)&&!pending(s,r.recordId);try{noRunning(r);}catch(_){selectable=false;}
      return {...e,toName:nodeOf(s,r.templateRef,e.toNodeId).name,status,reason,rules,sources:{call:clone(call),tags:clone(tags),tagFields:clone(fieldValues.byFieldId)},selectable};});
    const evaluationToken='EVAL-'+fingerprint({recordId:r.recordId,revision:r.revision,owner:r.ownerTenantId,round:r.rounds.at(-1).roundId,nodeRunId:r.nodeRunId,templateRef:r.templateRef,edges,call,fieldValues});
    return {recordId:r.recordId,revision:r.revision,ownerTenantId:r.ownerTenantId,roundId:r.rounds.at(-1).roundId,templateRef:clone(r.templateRef),nodeId:r.nodeId,evaluationToken,edgeEvaluations};
  }
  function evaluatePaths(id){return safe(()=>{const s=read(),r=recordById(s,id),a=access();requireThat(visible(r,a)&&(a.roleCode==='SUPER_ADMIN'||r.ownerTenantId===a.tenantId),'RECORD_DENIED','历史身份不能读取下游当前条件事实');requireThat(r.scopeKnown!==false,'SCOPE_UNKNOWN','条件源范围待核');return evaluationsRaw(s,r,a);});}
  function selectPath(s,r,input,opts){
    const evaluated=evaluationsRaw(s,r),matches=evaluated.edgeEvaluations.filter(e=>input.edgeId?e.edgeId===input.edgeId:input.nextNodeId?e.toNodeId===input.nextNodeId:true);
    requireThat(matches.length===1,'EDGE_REQUIRED','请明确选择一条固定版本的合法路径，不默认首条');const edge=matches[0];
    requireThat(!input.nextNodeId||input.nextNodeId===edge.toNodeId,'EDGE_TARGET_MISMATCH','所选edgeId与目标节点不一致');
    requireThat(input.edgeId||edge.conditions.enabled!==true,'EDGE_REQUIRED','有条件路径须明确提交稳定edgeId');
    if(opts.expectedEvaluationToken!==undefined)requireThat(opts.expectedEvaluationToken===evaluated.evaluationToken,'STALE_EVALUATION','条件事实或版本已变化，请重新核对');
    if(edge.conditions.enabled)requireThat(opts.expectedEvaluationToken,'EVALUATION_REQUIRED','请先取得并提交本次条件预览版本');
    requireThat(edge.status!=='PENDING','CONDITION_PENDING',edge.reason);requireThat(edge.status==='MATCHED','CONDITION_UNMATCHED',edge.reason);
    return {edge,decision:{edgeId:edge.edgeId,templateRef:clone(r.templateRef),conditions:clone(edge.conditions),sources:clone(edge.sources),status:edge.status,evaluationToken:evaluated.evaluationToken,at:now(),actorAccountId:access().accountId}};
  }
  function nextNodes(s,r){const b=bind(r.ownerTenantId),n=nodeOf(s,r.templateRef,r.nodeId);return n.next.map(id=>nodeOf(s,r.templateRef,id)).filter(n=>dutyMatches(n,b));}
  function advance(id,input,opts={}){return commit('advance',id,input,opts,(s)=>{const r=current(s,id,opts),n=nodeOf(s,r.templateRef,r.nodeId);requireThat(n.type!=='TRANSFER'&&n.type!=='END','TRANSFER_REQUIRED','当前为转交或结束节点，不能通过同租户推进绕过转交');nodeGuard(s,r,['PROCESS','ASSIGN']);noRunning(r);const selected=selectPath(s,r,input,opts),next=nextNodes(s,r).find(n=>n.nodeId===selected.edge.toNodeId);requireThat(next,'PATH_INVALID','目标不是固定模板允许的本租户后续节点');enter(s,r,r.templateRef,next.nodeId,'ADVANCE');r.events.at(-1).pathDecision=selected.decision;return r;});}
  function destinationRaw(s,r,a=access()){
    if(r.categorySnapshot.kind!=='LEAD')return null;
    const all=bindings(),source=all.find(b=>b.tenantId===r.ownerTenantId),scope=all.filter(b=>b.brandId===r.brandId),direction=source?.kind==='STORE'?'STORE_TO_HQ':'HQ_TO_STORE';
    const base={status:'PENDING',direction,label:'门店匹配待处理',reason:'',intentionStoreCode:typeof r.fields.intentionStoreCode==='string'?r.fields.intentionStoreCode:'',intentionStoreName:typeof r.fields.intentionStoreName==='string'?r.fields.intentionStoreName:'',target:null,manualAllowed:false,candidates:[]};
    const hq=scope.filter(b=>b.kind==='HQ');
    if(!source?.known||source.brandId!==r.brandId||scope.some(b=>b.known!==true)||hq.length!==1||!tenantValid(hq[0].tenantId))base.reason='品牌关联须可核且有唯一有效总部';
    else if(direction==='STORE_TO_HQ'){base.status='MATCHED';base.label='唯一总部已定位';base.reason='门店仅上交本品牌唯一有效总部';base.target={tenantId:hq[0].tenantId,name:tenant(hq[0].tenantId)?.name,storeCode:'',mappingVersion:Number(hq[0].mappingVersion||0)};}
    else if([r.fields.intentionStoreCode,r.fields.intentionStoreName].some(v=>v!==undefined&&v!==null&&typeof v!=='string'))base.reason='客户原意向门店编码或名称的取值类型待核';
    else{
      const code=base.intentionStoreCode.trim(),name=base.intentionStoreName.trim();
      if(!code&&!name){base.status='UNASSIGNED';base.label='待指派门店';base.reason='客户未提供意向门店，仅当前总部管理员可同次选店确认';base.manualAllowed=a.roleCode==='ADMIN'&&a.tenantId===r.ownerTenantId;
        if(base.manualAllowed)base.candidates=scope.filter(b=>b.kind==='STORE'&&b.known&&tenantValid(b.tenantId)).map(b=>({tenantId:b.tenantId,name:tenant(b.tenantId)?.name||b.tenantId}));
      }else if(!code)base.reason='只有意向门店名称，不能按同名猜配，请核对原编码';
      else{const matches=scope.filter(b=>b.kind==='STORE'&&b.storeCode===code);if(matches.length!==1)base.reason=matches.length?'同品牌门店编码映射不唯一':'意向门店编码尚无本品牌租户映射';else if(!tenantValid(matches[0].tenantId))base.reason='意向门店租户或实例不可用';else{const target=matches[0];base.status='MATCHED';base.label='意向门店已定位';base.reason='按品牌+原意向门店编码唯一锚定';base.target={tenantId:target.tenantId,name:tenant(target.tenantId)?.name||target.tenantId,storeCode:target.storeCode,mappingVersion:Number(target.mappingVersion||0)};}}
    }
    base.resolutionToken='DEST-'+fingerprint({recordId:r.recordId,revision:r.revision,owner:r.ownerTenantId,round:r.rounds.at(-1).roundId,intent:[r.fields.intentionStoreCode,r.fields.intentionStoreName],actor:[a.accountId,a.tenantId,a.roleCode],mappings:scope.map(b=>({tenantId:b.tenantId,storeCode:b.storeCode||'',mappingVersion:Number(b.mappingVersion||0),kind:b.kind,known:b.known,enabled:tenantValid(b.tenantId)}))});return base;
  }
  function transferContext(id){return safe(()=>{const s=read(),r=recordById(s,id),a=access();requireThat(visible(r,a)&&(a.roleCode==='SUPER_ADMIN'||r.ownerTenantId===a.tenantId),'RECORD_DENIED','历史身份不能读取下游当前目标');const storeDestination=destinationRaw(s,r,a);requireThat(storeDestination,'TRANSFER_SCOPE','仅线索分类使用总部与门店转交');return {...evaluationsRaw(s,r,a),direction:storeDestination.direction,storeDestination,resolutionToken:storeDestination.resolutionToken};});}
  function transferTargetsRaw(s,r){nodeGuard(s,r,['TRANSFER']);const a=access(),d=destinationRaw(s,r,a);requireThat(d,'TRANSFER_SCOPE','仅线索分类可跨租户转交');requireThat(d.status!=='PENDING','DESTINATION_PENDING',d.reason);if(d.status==='UNASSIGNED')requireThat(d.manualAllowed,'MANUAL_ASSIGNMENT_DENIED',d.reason);const ids=d.status==='MATCHED'?[d.target.tenantId]:d.candidates.map(t=>t.tenantId);return bindings().filter(b=>ids.includes(b.tenantId)).map(b=>({...clone(b),name:tenant(b.tenantId)?.name||b.tenantId}));}
  function transfer(id,input,opts={}){let sourceSnapshot,resolutionToken;return commit('transfer',id,input,opts,(s,a)=>{
    const r=current(s,id,opts),n=nodeGuard(s,r,['TRANSFER']),d=destinationRaw(s,r,a);requireThat(d,'TRANSFER_SCOPE','仅线索分类可跨租户转交');requireThat(d.status!=='PENDING','DESTINATION_PENDING',d.reason);
    requireThat(input.resolutionToken&&input.resolutionToken===d.resolutionToken,'STALE_DESTINATION','门店目标或映射版本已变化，请重新打开转交预览');
    let target;if(d.status==='MATCHED'){requireThat(!input.targetTenantId||input.targetTenantId===d.target.tenantId,'TARGET_INVALID','有意向只能转交已锚定门店，不能改选其他租户');target=transferTargetsRaw(s,r).find(b=>b.tenantId===d.target.tenantId);}else{requireThat(d.manualAllowed,'MANUAL_ASSIGNMENT_DENIED','无意向仅当前总部管理员可选店并同次确认');target=transferTargetsRaw(s,r).find(b=>b.tenantId===input.targetTenantId);}
    requireThat(target,'TARGET_INVALID','请选择同品牌有效门店；不能默认首店或跨品牌');noRunning(r);const selected=selectPath(s,r,input,opts),next=nodeOf(s,r.templateRef,selected.edge.toNodeId);requireThat(n.next.includes(next.nodeId)&&dutyMatches(next,target),'PATH_INVALID','所选固定路径不适用于目标租户');sourceSnapshot=clone(r);resolutionToken=d.resolutionToken;
    const round=r.rounds.at(-1),at=now();r.departures.push({tenantId:a.tenantId,cutoffAt:at,roundNumber:round.number,authorizedAccountIds:[...new Set([...round.operatorAccountIds,r.assignedAccountId,a.accountId].filter(Boolean))]});r.ownerTenantId=target.tenantId;r.assignment=null;r.assignedAccountId='';r.rounds.push({roundId:uid('ROUND'),number:round.number+1,tenantId:target.tenantId,openedAt:at,operatorAccountIds:[],segments:[]});enter(s,r,r.templateRef,next.nodeId,'TRANSFER',at);
    Object.assign(r.events.at(-1),{sourceTenantId:a.tenantId,targetTenantId:target.tenantId,pathDecision:selected.decision,targetSource:{mode:d.status==='UNASSIGNED'?'MANUAL_ASSIGNMENT':d.direction==='STORE_TO_HQ'?'UNIQUE_HQ':'CUSTOMER_INTENT',intentionStoreCode:d.intentionStoreCode,intentionStoreName:d.intentionStoreName,targetTenantId:target.tenantId,storeCode:target.storeCode||'',mappingVersion:Number(target.mappingVersion||0),actorAccountId:a.accountId,at}});r.execution={state:'ended',noMoreCalls:true};return r;
  },()=>requireThat(destinationRaw(read(),sourceSnapshot).resolutionToken===resolutionToken,'STALE_DESTINATION','提交前映射或目标资格已变化，本次未转交'));}
  function backupOptions(){return [];}
  function switchBackup(){return safe(()=>fail('BACKUP_DISABLED','当前版本不再支持切换备用模板，请按记录固定的流转模板办理'));}
  function reasonsFor(s,r){
    const actions={assign:()=>{current(s,r.recordId);assignmentRaw(s,r);},start:()=>{current(s,r.recordId);const n=nodeGuard(s,r,['PROCESS']);requireThat(window.AppState?.canAction?.('task.create'),'EXECUTE_DENIED','当前身份无既有执行资格');contactGuard(r);noRunning(r);previousSaved(r);requireThat(n.methods.some(m=>resourcesRaw(m).length),'RESOURCE_INVALID','本节点尚无可用执行资源');},advance:()=>{current(s,r.recordId);nodeGuard(s,r,['PROCESS','ASSIGN']);noRunning(r);const paths=evaluationsRaw(s,r).edgeEvaluations;requireThat(paths.some(e=>e.status==='MATCHED'),'CONDITION_UNMATCHED',paths.map(e=>e.reason).join('；')||'没有本租户允许的后续节点');},transfer:()=>{current(s,r.recordId);noRunning(r);requireThat(transferTargetsRaw(s,r).length,'TARGET_INVALID','没有可用转交目标');requireThat(evaluationsRaw(s,r).edgeEvaluations.some(e=>e.status==='MATCHED'),'CONDITION_UNMATCHED','没有条件明确匹配的转交路径');},switchBackup:()=>{fail('BACKUP_DISABLED','当前版本不再支持切换备用模板');},saveResult:()=>{current(s,r.recordId);const seg=r.rounds.at(-1)?.segments.at(-1);requireThat(seg&&seg.method==='MANUAL'&&seg.ended&&!seg.saved,'NO_RESULT','当前轮没有待保存的已结束原人工段');const original=originalSegment(s,r.recordId,seg.segmentId);requireThat(original.a.roleCode==='ADMIN'||original.a.accountId===seg.assignedAccountId,'RESULT_DENIED','仅原负责人工坐席或当前有权管理员可提交');requireThat(resourcesRaw('MANUAL').some(x=>x.resourceId===seg.resourceId),'RESOURCE_INVALID','原人工坐席资源当前不可用');}};
    const permissions={},reasons={};Object.entries(actions).forEach(([key,fn])=>{try{fn();permissions[key]=true;reasons[key]='';}catch(e){permissions[key]=false;reasons[key]=e.message;}});return {permissions,reasons};
  }
  function project(s,r,a){
    requireThat(r.scopeKnown!==false,'SCOPE_UNKNOWN','当前记录范围待核，不能显示为空或扩大范围');
    if(r.mechanism==='LEGACY')return {...clone(r),viewIdentity:a.roleCode==='SUPER_ADMIN'?'regulator':'current',readOnly:true,scopeLabel:'存量 · 保留原查询和原处理',permissions:{assign:false,start:false,advance:false,transfer:false,switchBackup:false,saveResult:false},reasons:{},currentNode:null,allowedNext:[],backupOptions:[]};
    if(a.roleCode==='SUPER_ADMIN'){return {...clone(r),...(r.categorySnapshot.tagFieldId||Object.hasOwn(r,'currentTags')?{currentTags:currentTagsRaw(r)}:{}),viewIdentity:'regulator',readOnly:true,scopeLabel:'管理范围监管 · 只读',...evaluationsRaw(s,r,a),storeDestination:destinationRaw(s,r,a),currentNode:clone(nodeOf(s,r.templateRef,r.nodeId)),allowedNext:[],backupOptions:[],permissions:{assign:false,start:false,advance:false,transfer:false,switchBackup:false,saveResult:false},reasons:{assign:'监管身份不代处理',start:'监管身份不代处理',advance:'监管身份不代处理',transfer:'监管身份不代处理',switchBackup:'监管身份不代处理',saveResult:'监管身份不代处理'},pendingRequests:[]};}
    if(r.ownerTenantId===a.tenantId)return {...clone(r),...(r.categorySnapshot.tagFieldId||Object.hasOwn(r,'currentTags')?{currentTags:currentTagsRaw(r)}:{}),viewIdentity:'current',readOnly:false,scopeLabel:'当前负责 · 基本信息与历轮结果',currentNode:clone(nodeOf(s,r.templateRef,r.nodeId)),allowedNext:clone(nextNodes(s,r)),transferNext:nodeOf(s,r.templateRef,r.nodeId).type==='TRANSFER'?nodeOf(s,r.templateRef,r.nodeId).next.map(id=>clone(nodeOf(s,r.templateRef,id))):[],backupOptions:clone(backupOptions(s,r)),...evaluationsRaw(s,r,a),storeDestination:destinationRaw(s,r,a),pendingManualResults:pendingManualResults(s,r,a),...reasonsFor(s,r),pendingRequests:s.requests.filter(q=>(q.recordId===r.recordId||q.recordIds?.includes(r.recordId))&&q.status==='unknown'&&requestAllowed(q,a)).map(q=>({requestId:q.requestId,kind:q.kind,status:q.status,message:q.message}))};
    const candidates=r.departures.filter(d=>d.tenantId===a.tenantId&&(a.roleCode==='ADMIN'||d.authorizedAccountIds.includes(a.accountId)));requireThat(candidates.every(d=>d.cutoffAt&&Number.isFinite(Date.parse(d.cutoffAt))&&Number.isInteger(d.roundNumber)&&r.rounds.some(q=>q.number===d.roundNumber&&q.tenantId===a.tenantId)),'SCOPE_UNKNOWN','转出截止候选无法可靠核定');const d=candidates.sort((a,b)=>Date.parse(b.cutoffAt)-Date.parse(a.cutoffAt))[0];
    requireThat(d?.cutoffAt&&Number.isFinite(Date.parse(d.cutoffAt))&&Number.isInteger(d.roundNumber)&&r.rounds.some(q=>q.number===d.roundNumber&&q.tenantId===a.tenantId),'SCOPE_UNKNOWN','转出截止或原轮次范围待核');
    const rounds=r.rounds.filter(q=>q.number<=d.roundNumber).map(q=>{const segments=q.segments.filter(seg=>{if(!seg.saved)return false;requireThat(seg.occurredAt&&Number.isFinite(Date.parse(seg.occurredAt)),'SCOPE_UNKNOWN','历史结果发生时间待核');return Date.parse(seg.occurredAt)<=Date.parse(d.cutoffAt);});return {roundId:q.roundId,number:q.number,tenantId:q.tenantId,openedAt:q.openedAt,segments:clone(segments)};});
    return {recordId:r.recordId,brandId:r.brandId,categoryId:r.categoryId,businessCode:r.businessCode,categoryName:r.categorySnapshot.name,codeLabel:r.categorySnapshot.codeLabel,batchId:r.batchId,mechanism:r.mechanism,viewIdentity:'history',readOnly:true,scopeLabel:'本租户转出前已发生历史',cutoffAt:d.cutoffAt,rounds,pendingManualResults:pendingManualResults(s,r,a),events:clone(r.events.filter(e=>Date.parse(e.at)<=Date.parse(d.cutoffAt)&&e.type!=='TRANSFER')),permissions:{assign:false,start:false,advance:false,transfer:false,switchBackup:false,saveResult:false},reasons:{start:'转出历史只读',transfer:'转出历史只读'},allowedNext:[],backupOptions:[],currentNode:null,pendingRequests:s.requests.filter(q=>(q.recordId===r.recordId||q.recordIds?.includes(r.recordId))&&q.status==='unknown'&&requestAllowed(q,a)).map(q=>({requestId:q.requestId,kind:q.kind,status:q.status,message:q.message}))};
  }
  function context(){return safe(()=>{const a=access(),all=bindings(),ids=brandIds(a);return {...a,access:clone(a),binding:a.roleCode==='SUPER_ADMIN'?null:clone(bind(a.tenantId)),brandIds:ids,canConfigure:['SUPER_ADMIN','ADMIN'].includes(a.roleCode),canImport:a.roleCode==='ADMIN'&&!!AppState.canAction('customer.import'),managedTenantIds:a.roleCode==='SUPER_ADMIN'?clone(a.tenantIds||[]):[a.tenantId]};});}
  function catalogs(brandId){return safe(()=>{const s=read(),a=access(),ids=brandId?[brandId]:brandIds(a);requireThat(ids.every(id=>brandAllowed(id,a)),'BRAND_DENIED','品牌不在有权范围');const source=BrandLeadStore.fresh();return {brands:source.brands.filter(b=>ids.includes(b.brandId)),templates:clone(s.templates.filter(t=>ids.includes(t.brandId))),categories:clone(projectedCategories(s,brandId).filter(c=>ids.includes(c.brandId))),fields:window.CustomerBusiness?ids.flatMap(id=>{const scope=CustomerBusiness.brandScope(id);const c=CustomerBusiness.brandCatalog(scope.ok?scope.scope:{brandId:id,tenantId:a.tenantId,enterpriseId:a.enterpriseId});requireThat(c.ok,'CONFIG_READ_FAILED',c.message);return c.fields.map(f=>({...clone(f),brandId:id}));}):[],interfaces:window.BusinessData?BusinessData.entries().map(entry=>({...clone(entry),brandId:'BRAND-NISSAN'})):[]};});}
  function query(filters={}){return safe(()=>{const s=read(),a=access();if(filters.brandId)requireThat(brandAllowed(filters.brandId,a),'BRAND_DENIED','品牌不在当前范围');if(filters.tenantId)requireThat(a.roleCode==='SUPER_ADMIN'?(a.tenantIds||[]).includes(filters.tenantId):filters.tenantId===a.tenantId,'TENANT_DENIED','租户筛选超出权限范围');return [...s.records,...s.legacyRefs].filter(r=>{if(r.mechanism==='LEGACY'){if(a.roleCode==='SUPER_ADMIN')return brandAllowed(r.brandId,a)&&(a.tenantIds||[]).includes(r.ownerTenantId);return a.roleCode==='ADMIN'&&r.ownerTenantId===a.tenantId&&bind(a.tenantId).brandId===r.brandId;}return visible(r,a);}).map(r=>project(s,r,a)).filter(r=>(!filters.brandId||r.brandId===filters.brandId)&&(!filters.categoryId||canonicalCategory(r.categoryId)===canonicalCategory(filters.categoryId))&&(!filters.tenantId||r.ownerTenantId===filters.tenantId||r.viewIdentity==='history'&&filters.tenantId===a.tenantId)&&(!filters.batchId||r.batchId===filters.batchId)&&(!filters.code||r.businessCode.includes(filters.code))&&(!filters.destinationStatus||r.storeDestination?.direction==='HQ_TO_STORE'&&r.storeDestination.status===filters.destinationStatus)&&(!filters.mechanism||r.mechanism===filters.mechanism)&&(!filters.identity||r.viewIdentity===filters.identity));});}
  function detail(id){return safe(()=>{const s=read(),a=access(),r=[...s.records,...s.legacyRefs].find(r=>r.recordId===id);requireThat(r,'RECORD_MISSING','记录不存在');if(r.mechanism==='LEGACY')requireThat(a.roleCode==='SUPER_ADMIN'?brandAllowed(r.brandId,a)&&(a.tenantIds||[]).includes(r.ownerTenantId):a.roleCode==='ADMIN'&&r.ownerTenantId===a.tenantId&&bind(a.tenantId).brandId===r.brandId,'RECORD_DENIED','无权查看该存量记录');else requireThat(visible(r,a),'RECORD_DENIED','无权查看该业务记录');return project(s,r,a);});}
  function requestStatus(requestId){const route=CustomerBusiness.routeRequestStatus(requestId);if(route)return route;return safe(()=>{const q=read().requests.find(q=>q.requestId===requestId);requireThat(q&&requestAllowed(q),'REQUEST_DENIED','无权核对或请求不存在');return requestView(q);});}
  function reconcile(requestId){const route=CustomerBusiness.routeRequestStatus(requestId,true);if(route)return route;try{const s=read(),q=s.requests.find(q=>q.requestId===requestId);requireThat(q&&requestAllowed(q),'REQUEST_DENIED','无权核对此次请求');if(q.status==='unknown'&&q.actualState!=='unknown'){q.status=q.actualState;q.message=q.status==='success'?'同次结果已核对：此前已一致保存，未重复办理':'同次结果已核对：此前未成功，业务状态未改变';s.revision++;localStorage.setItem(KEY,JSON.stringify(s));window.dispatchEvent?.(new CustomEvent('business-flow:change'));}return {...ok(requestView(q),q.message),status:q.status,requestId};}catch(e){return error(e);}}
  function assignMany(recordIds,input,opts={}){return commit('assignMany',null,{recordIds,input},opts,(s,a)=>{
    requireThat(Array.isArray(recordIds)&&recordIds.length&&new Set(recordIds).size===recordIds.length,'SELECTION_REQUIRED','请选择不重复的当前业务记录');
    const prepared=[],rows=[];
    for(const id of recordIds){try{const r=current(s,id,{expectedRevision:opts.expectedRevisions?.[id]}),available=assignmentRaw(s,r),target=(input.type==='SEAT'?available.seats:input.type==='TASK'?available.tasks:[]).find(t=>t.resourceId===input.resourceId);requireThat(target,'RESOURCE_INVALID','该行无此共同可用资源或节点不适用');prepared.push({r,target});rows.push({recordId:id,status:'success',message:'资格及共同资源已核对'});}catch(e){rows.push({recordId:id,status:'failed',message:e.message});}}
    if(rows.some(row=>row.status==='failed')){const e=Error('部分记录不满足分配条件，本次全部未分配');e.code='BATCH_GUARD';e.data={rows:rows.map(row=>row.status==='success'?{...row,status:'failed',message:'其他行校验未通过，本次未分配'}:row),counts:{success:0,failed:rows.length,total:rows.length}};throw e;}
    for(const {r,target} of prepared){r.assignment={type:input.type,resourceId:target.resourceId,method:target.method,accountId:target.accountId||'',name:target.name};r.assignedAccountId=target.accountId||'';if(target.accountId)r.rounds.at(-1).operatorAccountIds=[...new Set([...r.rounds.at(-1).operatorAccountIds,target.accountId])];r.events.push({eventId:uid('EVT'),type:'ASSIGN',at:now(),actorAccountId:a.accountId,tenantId:a.tenantId,assignment:clone(r.assignment),nodeRunId:r.nodeRunId});r.revision++;}
    return {rows:prepared.map(({r})=>({recordId:r.recordId,status:'success',message:'执行责任已分配，等待人员启动'})),counts:{success:prepared.length,failed:0,total:prepared.length}};
  });}
  function readLegacyBatches(){const raw=localStorage.getItem('customer-task-batches-v1');if(raw===null)return [];let rows;try{rows=JSON.parse(raw);}catch(_){fail('LEGACY_READ_FAILED','存量导入批次读取失败，不能显示为空');}requireThat(Array.isArray(rows)&&rows.every(b=>b&&typeof b.id==='string'&&Array.isArray(b.rows)),'LEGACY_READ_FAILED','存量批次结构待核');return rows;}
  function actualLegacyVisible(row,where,a){if(a.roleCode==='SUPER_ADMIN')return (a.tenantIds||[]).includes(where.tenantId);return where.tenantId===a.tenantId&&(a.roleCode==='ADMIN'||row.ownerId===a.accountId||row.followupAssignment?.ownerId===a.accountId);}
  function legacySources(){
    const out=[];
    for(const b of readLegacyBatches()){
      requireThat(b.id&&typeof b.tenantId==='string'&&b.tenantId&&typeof b.enterpriseId==='string'&&b.enterpriseId&&(!b.brandId||typeof b.brandId==='string'),'LEGACY_READ_FAILED','存量批次归属待核，不能按无重复放行');
      const brandId=b.brandId||'BRAND-NISSAN';
      requireThat(b.rows.every(r=>r&&typeof r.id==='string'&&r.id&&(!r.brandId||r.brandId===brandId)&&[r.externalDocumentId,r.businessCode,r.leadCode].every(x=>x===undefined||x===null||['string','number'].includes(typeof x))),'LEGACY_READ_FAILED','存量行身份或编码待核，不能按无重复放行');
      out.push({batchKey:'legacy:'+b.id,batchId:b.id,sourceBatchId:b.id,name:b.name,source:'legacy',sourceKind:'CUSTOMER_TASK_BATCH',mechanism:'LEGACY',brandId,categoryId:canonicalCategory(b.businessType||'legacy'),categoryName:b.businessTypeLabel||window.CustomerBusiness?.typeLabel?.(b)||b.businessType||'未分类',tenantId:b.tenantId,enterpriseId:b.enterpriseId,at:b.createdAt,legacyBatch:b,rows:b.rows.map((r,index)=>({index,recordId:'legacy-row:'+b.id+':'+r.id,status:'success',message:'原名单引用',row:r}))});
    }
    const old=window.BrandLeadStore?.fresh?.();requireThat(old&&Array.isArray(old.leads),'LEGACY_READ_FAILED','原品牌线索来源未能可靠读取');
    const groups=new Map();for(const r of old.leads){requireThat(r&&typeof r.brandId==='string'&&r.brandId&&typeof r.leadCode==='string'&&r.leadCode&&typeof r.ownerTenantId==='string'&&Array.isArray(r.rounds),'LEGACY_READ_FAILED','原品牌线索身份待核，不能按无重复放行');if(!groups.has(r.brandId))groups.set(r.brandId,[]);groups.get(r.brandId).push(r);}
    for(const [brandId,leads]of groups)out.push({batchKey:'legacy-brand:'+brandId,batchId:'legacy-brand:'+brandId,sourceBatchId:'',name:'原品牌线索资料',source:'legacy',sourceKind:'BRAND_LEAD',mechanism:'LEGACY',brandId,categoryId:'lead',categoryName:'线索类',rows:leads.map((r,index)=>({index,recordId:'legacy-brand:'+r.brandId+':'+r.leadCode,status:'success',message:'原品牌线索引用',row:r}))});
    return out;
  }
  function legacyEntries(){return legacySources().flatMap(source=>source.rows.map(row=>({recordId:row.recordId,brandId:source.brandId,categoryId:canonicalCategory(row.row.businessType||source.categoryId),businessCode:String(source.sourceKind==='BRAND_LEAD'?row.row.leadCode:row.row.externalDocumentId||row.row.businessCode||row.row.leadCode||'').trim(),source,row})));}
  function projectLegacyEntry(s,entry,a){const projected=projectBatch(s,{...entry.source,rows:[entry.row]},a);return projected?.records.find(r=>r.recordId===entry.recordId)||null;}
  function batchSources(s){
    const out=s.batches.map(b=>({...clone(b),batchKey:'template:'+b.batchId,sourceBatchId:b.batchId,source:'template',sourceKind:'TEMPLATE_BATCH',mechanism:'TEMPLATE'}));
    const represented=new Set(s.batches.flatMap(b=>(b.rows||[]).map(row=>row.recordId).filter(Boolean)));
    const groups=new Map();for(const r of s.records){if(represented.has(r.recordId))continue;const key=JSON.stringify([r.brandId,canonicalCategory(r.categoryId),r.ownerTenantId,r.batchId||'unbatched']);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
    for(const [key,records]of groups){const r=records[0];out.push({batchKey:'record-reference:'+encodeURIComponent(key),batchId:r.batchId||'record-reference',sourceBatchId:r.batchId||'',name:'原有业务记录 · '+r.categorySnapshot.name,source:'template',sourceKind:'RECORD_REFERENCE',mechanism:'TEMPLATE',brandId:r.brandId,categoryId:r.categoryId,categoryName:r.categorySnapshot.name,tenantId:r.ownerTenantId,at:r.createdAt,main:r.main,backup:r.backup,rows:records.map((r,index)=>({index,recordId:r.recordId,status:'success',message:'原记录引用'}))});}
    out.push(...legacySources());
    return out;
  }
  function projectBatch(s,b,a){
    const records=[],rows=[],importOwner=b.tenantId===a.tenantId||a.roleCode==='SUPER_ADMIN'&&(a.tenantIds||[]).includes(b.tenantId);let privateRows=0;
    for(const row of b.rows||[]){
      if(b.source==='template'){
        if(!row.recordId){if(b.tenantId===a.tenantId||a.roleCode==='SUPER_ADMIN'&&(a.tenantIds||[]).includes(b.tenantId))rows.push({index:rows.length,recordId:row.recordId||undefined,status:row.status,message:row.message,code:row.code});continue;}
        const r=s.records.find(r=>r.recordId===row.recordId)||s.legacyRefs.find(r=>r.recordId===row.recordId);
        if(!r&&/^(legacy-row:|legacy-brand:)/.test(row.recordId)){
          const matches=legacyEntries().filter(entry=>entry.recordId===row.recordId);requireThat(matches.length===1,'LEGACY_REFERENCE_UNKNOWN','原存量引用无法唯一核定，请保留原批次并核对');const original=projectLegacyEntry(s,matches[0],a);
          if(original){records.push(original);rows.push({index:rows.length,recordId:original.recordId,status:row.status,message:row.message});}
          else{privateRows++;if(importOwner&&row.status==='duplicate')rows.push({index:rows.length,status:'duplicate',message:'编码已存在，原记录不在当前查看范围',code:row.code});}continue;
        }
        const allowed=r&&(r.mechanism==='LEGACY'?(a.roleCode==='SUPER_ADMIN'?brandAllowed(r.brandId,a)&&(a.tenantIds||[]).includes(r.ownerTenantId):a.roleCode==='ADMIN'&&r.ownerTenantId===a.tenantId&&bind(a.tenantId).brandId===r.brandId):visible(r,a));
        if(allowed){if(!records.some(x=>x.recordId===r.recordId))records.push(project(s,r,a));rows.push({index:rows.length,recordId:r.recordId,status:row.status,message:row.message});}else{privateRows++;if(importOwner&&row.status==='duplicate')rows.push({index:rows.length,status:'duplicate',message:'编码已存在，原记录不在当前查看范围',code:row.code});}
      }else if(b.sourceKind==='CUSTOMER_TASK_BATCH'){
        if(actualLegacyVisible(row.row,b,a)){const original=row.row;records.push({recordId:row.recordId,businessCode:original.externalDocumentId||original.businessCode||original.leadCode||'',categoryId:canonicalCategory(original.businessType||b.categoryId),categoryName:b.categoryName,brandId:b.brandId,mechanism:'LEGACY',source:'legacy',legacyRef:{batchId:b.sourceBatchId,rowId:original.id},ownerTenantId:b.tenantId,assignedAccountId:original.ownerId||'',assignment:original.ownerId||original.taskId?{resourceId:original.ownerId||original.taskId}:null,fields:{name:original.name,phone:original.phone,note:original.note},method:original.method||'',viewIdentity:a.roleCode==='SUPER_ADMIN'?'regulator':'current',permissions:{assign:false},reasons:{assign:'保留原名单分配和处理'},readOnly:true});rows.push({index:row.index,recordId:row.recordId,status:'success',message:row.message});}else privateRows++;
      }else if(b.sourceKind==='BRAND_LEAD'){
        const old=row.row;
        if(a.roleCode==='SUPER_ADMIN'){
          if(!(a.tenantIds||[]).includes(old.ownerTenantId)&&!old.rounds.some(r=>(a.tenantIds||[]).includes(r.tenantId))){privateRows++;continue;}
          records.push({recordId:row.recordId,brandId:old.brandId,businessCode:old.leadCode,categoryId:'lead',categoryName:'线索类',mechanism:'LEGACY',fields:clone(old.basic),viewIdentity:'regulator',readOnly:true,legacyRef:{brandId:old.brandId,leadCode:old.leadCode},permissions:{assign:false}});
        }else{const projected=BrandLeadStore.project(old.brandId,old.leadCode);if(!projected){privateRows++;continue;}records.push({...projected,recordId:row.recordId,businessCode:old.leadCode,categoryId:'lead',categoryName:'线索类',mechanism:'LEGACY',legacyRef:{brandId:old.brandId,leadCode:old.leadCode},permissions:{assign:false}});}
        rows.push({index:row.index,recordId:row.recordId,status:'success',message:row.message});
      }
    }
    if(!rows.length&&!records.length)return null;
    const seenRecordIds=new Set();
    for(let index=0;index<records.length;){if(seenRecordIds.has(records[index].recordId))records.splice(index,1);else{seenRecordIds.add(records[index].recordId);index++;}}
    const own=a.roleCode==='SUPER_ADMIN'||b.tenantId===a.tenantId,assigned=records.filter(r=>r.mechanism==='TEMPLATE'?!!r.assignment:!!(r.assignment||r.assignedAccountId)).length;
    const methodCounts={AI:0,PREDICTIVE:0,MANUAL:0};records.forEach(r=>{const method=r.assignment?.method||r.method||r.rounds?.flatMap(q=>q.segments||[]).at(-1)?.method;if(method)methodCounts[method]=(methodCounts[method]||0)+1;});
    return {pendingRequests:s.requests.filter(q=>q.status==='unknown'&&requestAllowed(q,a)&&records.some(r=>q.recordId===r.recordId||q.recordIds?.includes(r.recordId))).map(q=>({requestId:q.requestId,kind:q.kind,status:q.status,message:q.message})),batchKey:b.batchKey,batchId:b.batchId,sourceBatchId:b.sourceBatchId,name:own?b.name:'接续业务批次',source:b.source,sourceKind:b.sourceKind,importSource:own?(b.source==='template'?b.sourceLabel||b.importSource||'按分类导入':'原导入资料'):'',mechanism:b.mechanism,brandId:b.brandId,categoryId:canonicalCategory(b.categoryId),categoryName:b.categoryName||records[0]?.categorySnapshot?.name||records[0]?.categoryName||'',createdAt:own?b.at:undefined,at:own?b.at:undefined,main:records[0]?.main||b.main||null,backup:records[0]?.backup||b.backup||null,partialVisibility:privateRows>0||!own,records,rows,counts:counts(rows),destinationCounts:{total:records.filter(r=>r.storeDestination?.direction==='HQ_TO_STORE').length,MATCHED:records.filter(r=>r.storeDestination?.direction==='HQ_TO_STORE'&&r.storeDestination.status==='MATCHED').length,UNASSIGNED:records.filter(r=>r.storeDestination?.direction==='HQ_TO_STORE'&&r.storeDestination.status==='UNASSIGNED').length,PENDING:records.filter(r=>r.storeDestination?.direction==='HQ_TO_STORE'&&r.storeDestination.status==='PENDING').length},assignmentCounts:{pending:records.length-assigned,assigned,total:records.length},methodCounts,tenantId:own?b.tenantId:undefined};
  }
  function queryBatches(filters={}){return safe(()=>{const s=read(),a=access();if(filters.brandId)requireThat(brandAllowed(filters.brandId,a),'BRAND_DENIED','品牌超出当前范围');if(filters.tenantId)requireThat(a.roleCode==='SUPER_ADMIN'?(a.tenantIds||[]).includes(filters.tenantId):filters.tenantId===a.tenantId,'TENANT_DENIED','租户筛选超出权限范围');return batchSources(s).map(b=>projectBatch(s,b,a)).filter(Boolean).filter(b=>(!filters.brandId||b.brandId===filters.brandId)&&(!filters.categoryId||b.categoryId===canonicalCategory(filters.categoryId))&&(!filters.tenantId||b.tenantId===filters.tenantId)&&(!filters.batchId||b.batchId===filters.batchId||b.batchKey===filters.batchId)&&(!filters.keyword||[b.name,b.batchId,b.categoryName].join(' ').includes(filters.keyword))&&(!filters.destinationStatus||b.destinationCounts?.[filters.destinationStatus]>0)&&(!filters.method||b.methodCounts[filters.method]>0));});}
  function templateBatchDetail(key){return safe(()=>{const s=read(),a=access(),sources=batchSources(s),b=sources.find(b=>b.batchKey===key)||sources.find(b=>b.batchId===key);requireThat(b,'BATCH_MISSING','批次或来源引用不存在');const result=projectBatch(s,b,a);requireThat(result,'BATCH_DENIED','当前范围没有该批次可见记录');return result;});}

  function pendingConfigurationRequests(brandId){return safe(()=>{
    const a=access();
    requireThat(['SUPER_ADMIN','ADMIN'].includes(a.roleCode),'CONFIG_DENIED','当前身份没有品牌配置核对资格');
    if(brandId)requireThat(canConfigure(brandId),'BRAND_DENIED','品牌不在当前配置权限范围');
    const routeRows=[];for(const id of brandId?[brandId]:brandIds(a)){const ret=CustomerBusiness.routingRequests(id);requireThat(ret.status==='success','CONFIG_READ_FAILED',ret.message);routeRows.push(...ret.data);}return [...routeRows,...read().requests.filter(q=>q.configuration===true&&q.status==='unknown'&&(!brandId||q.brandId===brandId)&&canConfigure(q.brandId)&&requestAllowed(q,a)).map(q=>({requestId:q.requestId,kind:q.kind,brandId:q.brandId,at:q.at,message:q.message}))];
  });}
  window.BusinessFlowStore={transferContext,evaluatePaths,currentTags,currentFieldValues,latestEndedCall,conditionCatalog,templateEdges,routeContext,routeReadiness,validateRoute,validateRouteDefinition,saveRoute,saveRouting:saveRoute,key:KEY,context,canConfigure,catalogs,saveTemplate,templateUsage,deleteTemplate,saveCategory,validateFlowBinding,pendingConfigurationRequests,query,list:query,detail,
    templates(brandId){const r=catalogs(brandId);return r.status==='success'?ok(r.data.templates):r;},categories(brandId){const r=catalogs(brandId);return r.status==='success'?ok(r.data.categories):r;},
    resources(method){return safe(()=>{const a=access();requireThat(a.roleCode!=='SUPER_ADMIN','RESOURCE_DENIED','监管身份不取得租户执行资源');return resourcesRaw(method);});},
    assignmentTargets(id){return safe(()=>{const s=read();return assignmentRaw(s,current(s,id));});},
    transferTargets(id){return safe(()=>{const s=read();return transferTargetsRaw(s,current(s,id));});},
    previewImport(input){return safe(()=>preview(read(),input));},queryBatches,templateBatchDetail,batchRecords:templateBatchDetail,assignMany,assignBatch:assignMany,importRecords,assign,start,executionEvent,segmentEvent:executionEvent,followupContext,formCatalog,saveResult,saveManual:saveResult,simulateExecution,advance,transfer,switchBackup,requestStatus,reconcile,
    batches(){return safe(()=>{const a=access();return read().batches.filter(b=>a.roleCode==='SUPER_ADMIN'?brandAllowed(b.brandId,a)&&(a.tenantIds||[]).includes(b.tenantId):a.roleCode==='ADMIN'&&b.tenantId===a.tenantId);});},
    hasBusinessForTenant(tenantId){const s=read();return s.records.some(r=>r.ownerTenantId===tenantId||r.rounds.some(q=>q.tenantId===tenantId));}
  };
})();
