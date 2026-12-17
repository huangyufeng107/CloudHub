(function () {
  'use strict';
  const frames={}, readyKinds=new Set();let inlineSlot=null;let currentKind='', pending={},seatLink=null;
  const map={};DNav.pages.forEach(p=>{if(p.module==='ai'||p.module==='cloud')map[p.id]={kind:p.module,route:p.route.split('#')[0]};});
  Object.assign(map,{'PAGE-2228':{kind:'cloud',route:'flow-templates'},'PAGE-2226':{kind:'cloud',route:'business-records'},'PAGE-2227':{kind:'cloud',route:'business-record-detail'}});
  map['PAGE-2112']={kind:'ai',route:'finance-service'};
  Object.assign(map,window.DCatalogEntries||{},window.DBusinessEntries||{});
  const waiters=[],aiWaiters=[];
  const deliveryAIKind={module:'ai',pages:['PAGE-21013','PAGE-21012','PAGE-2204']};
  const aliases={'cloud':{'accounts':'PAGE-2003','tenants':'PAGE-2004','brand-archives':'PAGE-2005','brand-leads':'PAGE-2204','business-records':'PAGE-2226','business-record-detail':'PAGE-2227','brand-business-categories':'PAGE-2006','flow-templates':'PAGE-2228','business-fields':'PAGE-2223','manual-outbound':'PAGE-2202','agent-skills':'PAGE-2211'},'ai':{'home':'PAGE-2102','scene-block':'PAGE-2007','sys-account':'PAGE-2003','sys-tenant':'PAGE-2004'}};
  function routeMap(kind){const result={...aliases[kind]};Object.keys(map).forEach(id=>{if(map[id].kind===kind)result[map[id].route]=id;});if(kind==='ai'){result['finance-export']='PAGE-2106';for(const [group,ids] of Object.entries({'nav-scene':['PAGE-2103'],'nav-report':['PAGE-2105','PAGE-2106'],'nav-result':['PAGE-2108','PAGE-2109'],'nav-system':['PAGE-2004','PAGE-2003','PAGE-2110','PAGE-2111','PAGE-2007']}))result[group]=ids.find(id=>DSession.allowed(id))||ids[0];}if(kind==='cloud')['overview','lead','customer','outbound','agent','skill'].forEach(type=>{result['cloud-'+type+'-report']='PAGE-2209';});return result;}
  function makeContext(kind,route){
    const context=DSession.context();const grant=context.scope.grant;
    const nativeSession={accountId:context.account.id,profileId:context.account.nativeProfile||('integrated-'+context.account.id),sessionId:'mock-'+context.account.id,tenantId:DSession.isPlatformContext(context)?'TENANT-SUPER-BUILTIN':context.scope.kind==='tenant'?context.scope.id:'TENANT-SUPER-BUILTIN',enterpriseId:context.scope.tenant?.enterpriseId||(grant.enterpriseIds||[])[0]||'7522240',authStage:'READY',loginPlatform:'cloud',currentPage:route};
    const synthetic=DSeed.syntheticLegacy?.accounts.find(a=>a.id===context.account.id),group=synthetic?.fixtureStorageGroup||'legacy';
    return {context,route,nativeSession,routeMap:routeMap(kind),management:window.DOrganization?.snapshot(),storagePrefix:DSession.nativeStoragePrefix(context),syntheticLegacyCatalogs:synthetic&&group==='legacy'?DSeed.syntheticLegacy.catalogs:null};
  }
  // Add the scoped adapters consumed by the host to the existing native modules.
  function nativeDocument(kind){
    let html=DNativeModules[kind].html;
    if(kind==='ai')return html.replace(
      "if(root.parent?.DApp?.currentPage?.()!==(opening?'PAGE-2109':'PAGE-2203')||!session.allowed?.('PAGE-2203')||",
      "if(!(opening?root.parent?.DApp?.currentPage?.()==='PAGE-2109'&&session.allowed?.('PAGE-2203'):root.parent?.DModuleHost?.aiHistoryPageAllowed?.())||")
      .replace('window.DAIConfigStore={saveSceneRows,',`let lastReadTagRevision=0;
  window.DAIConfigStore={readSavedTags(){
    const session=parent.DSession;
    const current=session.context();
    const unavailable=reason=>({ok:false,reason});
    if(!contextValid()||current?.scope.kind!=='tenant'||!parent.DRolePermissions.moduleEnabled('ai',current)||
        !${JSON.stringify(deliveryAIKind.pages)}.some(page=>session.allowed(page,current))){
      return unavailable('当前租户没有下发标签读取权限。');
    }
    try {
      const latest=localStorage.getItem(key);
      if(latest===null){
        if(raw!==null||lastReadTagRevision>0||!committed)return unavailable('已保存的 AI 标签配置暂时无法读取。');
        validate(committed);
        return {ok:true,tags:clone(committed.tags)};
      }
      const doc=JSON.parse(latest);
      const only=(value,keys)=>!!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(name=>keys.includes(name));
      if(!only(doc,['schema','revision','data'])||doc.schema!==1||!Number.isSafeInteger(doc.revision)||doc.revision<1||
          doc.revision<Math.max(revision,lastReadTagRevision)||(raw!==null&&doc.revision===revision&&latest!==raw)||
          !only(doc.data,['sceneRows','tags','imports','intentLevels'])||!only(doc.data.tags,names)||
          !names.every(name=>Object.hasOwn(doc.data.tags,name))||
          (doc.data.imports!=null&&!only(doc.data.imports,['assigned','history']))){
        return unavailable('已保存的 AI 标签配置版本或格式待核。');
      }
      validate(doc.data);
      lastReadTagRevision=doc.revision;
      return {ok:true,tags:clone(doc.data.tags)};
    }catch(_){return unavailable('已保存的 AI 标签配置暂时无法读取。');}
  },saveSceneRows,`);
    html=html.replace("  function listApplications() {", `  function tenantIntakeApplications(tenantId) {
    const context=window.DNativeContext?.context, current=window.parent?.DSession?.context?.();
    if (!tenantId || current?.scope?.id!==tenantId || context?.scope?.id!==tenantId ||
        current.account.id!==context.account.id || current.scope.tenant?.enabled!==true ||
        !window.parent.DReview21?.allowedScope(current)) return failure('FORBIDDEN','当前租户没有应用接入读取权限。');
    const fresh=refreshApplications();if(!fresh.ok)return fresh;
    return success(state.applications.filter(row=>row.authorizedTenantIds.includes(tenantId))
      .map(row=>({id:row.applicationId,name:row.name,canReceiveResults:Boolean(row.callbackUrl)})));
  }
  function scopedApplicationManagement(action, input) {
    const session = window.parent?.DSession, current = session?.context?.(), native = window.DNativeContext?.context;
    const denied = () => failure('FORBIDDEN','当前账号没有此应用的操作权限。');
    if (!current || current.account.id!==native?.account.id || current.scope.id!==native.scope.id ||
        !session.allowed('PAGE-2220',current)) return denied();
    const global = session.isGlobalAdministrator(current) || session.platformAuthority(current)?.role==='super' && canManageApplications();
    if (global) {
      const authorized = new Set(session.platformAuthority(current)?.tenantIds || []);
      const owned = row => row.authorizedTenantIds.length>0 && row.authorizedTenantIds.every(id=>authorized.has(id));
      if (action==='list') {
        const fresh = listApplications();
        if (!fresh.ok) return fresh;
        const visible = fresh.data.flatMap(row=>{
          if (owned(row)) return [{...row,editable:true}];
          const tenantIds = row.authorizedTenantIds.filter(id=>authorized.has(id));
          return tenantIds.length ? [{applicationId:row.applicationId,name:row.name,authorizedTenantIds:tenantIds,
            shared:true,editable:false,createdAt:row.createdAt,savedAt:row.savedAt}] : [];
        });
        return {...fresh,data:visible};
      }
      const handler = {create:createApplication,save:saveApplication,delete:deleteApplication};
      if (!Object.hasOwn(handler,action) || !session.canWrite('PAGE-2220')) return denied();
      if (input?.authorizedTenantIds!==undefined && (!Array.isArray(input.authorizedTenantIds) ||
          input.authorizedTenantIds.some(id=>!authorized.has(id)))) return denied();
      if (action!=='create') {
        const fresh = refreshApplications();
        if (!fresh.ok) return fresh;
        const row = state.applications.find(item=>item.applicationId===text(input?.applicationId));
        if (!row || !owned(row)) return denied();
      }
      return handler[action](input);
    }
    const tenantId = current.scope.id;
    if (current.scope.kind!=='tenant' || !['hq_admin','store_admin'].includes(session.roleKey(current)) ||
        !tenants().some(row=>row.tenantId===tenantId)) return denied();
    const readable = row => row.authorizedTenantIds.includes(tenantId);
    const exclusive = row => row.authorizedTenantIds.length===1 && readable(row);
    const project = row => exclusive(row) ? {...row,editable:true} :
      {applicationId:row.applicationId,name:row.name,authorizedTenantIds:[tenantId],
        shared:true,editable:false,createdAt:row.createdAt,savedAt:row.savedAt};
    if (action==='list') {
      const fresh=refreshApplications();
      return fresh.ok ? {...success(state.applications.filter(readable).map(project)),revision:state.revision} : fresh;
    }
    if (!['create','save','delete'].includes(action) || !session.canWrite('PAGE-2220') || isReadOnlyProjection()) return denied();
    if (input?.authorizedTenantIds!==undefined && (!Array.isArray(input.authorizedTenantIds) ||
        input.authorizedTenantIds.length!==1 || input.authorizedTenantIds[0]!==tenantId)) return denied();
    const fresh=applicationWriteGuard(input);
    if (!fresh.ok) return fresh;
    const row=state.applications.find(item=>item.applicationId===text(input?.applicationId));
    if (action!=='create' && (!row || !exclusive(row))) return denied();
    const next=clone(state);
    if (action==='delete') {
      next.applications=next.applications.filter(item=>item.applicationId!==row.applicationId);
      const saved=saveApplications(next,{applicationId:row.applicationId,deleted:true});
      if (saved.ok) for (const [key,identity] of issuedIdentities) {
        if (identity.sourceApplicationId===row.applicationId) issuedIdentities.delete(key);
      }
      return saved;
    }
    const checked=applicationValues({...input,authorizedTenantIds:[tenantId]},action==='save'?row:undefined);
    if (!checked.ok) return checked;
    const now=new Date().toISOString();
    if (action==='create') {
      const created={applicationId:'DEMO-DCC-APP-'+uniqueDemoId(),credentialPlaceholder:'MOCK-SECRET-'+uniqueDemoId(),
        ...checked.data,createdAt:now,savedAt:now,sourceTrace:'本地新增应用'};
      next.applications.push(created);
      return saveApplications(next,project(created));
    }
    const saved=next.applications.find(item=>item.applicationId===row.applicationId);
    Object.assign(saved,checked.data,{savedAt:now});
    return saveApplications(next,project(saved));
  }
  function listApplications() {`).replace('validCallbackUrl, listApplications, createApplication',
      'validCallbackUrl, tenantIntakeApplications, scopedApplicationManagement, listApplications, createApplication');
    const labels=[
      ["ui.pageHeader('流转规则模板',","ui.pageHeader('流转模板',"],
      [' · 流转规则模板</h2>',' · 流转模板</h2>'],
      ['暂无流转规则模板，点击“新增模板”开始。','暂无流转模板，点击“新增模板”开始。'],
      ["'新增流转规则模板'","'新增流转模板'"],
      ['<h2>删除流转规则模板</h2>','<h2>删除流转模板</h2>'],
      ['模板尚未配置节点，请先在流转规则模板中维护。','模板尚未配置节点，请先在流转模板中维护。'],
      ["label: '流转规则模板', permission: 'business.flow.configure'","label: '流转模板', permission: 'business.flow.configure'"]
    ];
    if(DSession.isGlobalAdministrator())labels.push(['创建应用，获取用于申请 token 的接入密钥。','全平台统一管理应用及授权租户，不受顶部品牌或租户切换影响。']);
    labels.forEach(([before,after])=>{html=html.split(before).join(after);});
    return html;
  }
  function create(kind,route){
    const frame=document.createElement('iframe');frame.className='d-native-frame';frame.dataset.nativeModule=kind;frame.title=kind==='ai'?'AI外呼原页面':'云呼叫原页面';
    const data=JSON.stringify(makeContext(kind,route)).replace(/</g,'\\u003c');
    const historyBridge="['pushState','replaceState'].forEach(function(name){var original=history[name].bind(history);history[name]=function(state,title,url){return original(state,title);};});";
    const boot='<script>window.DNativeContext='+data+';'+historyBridge+'<\/script>';
    frame.srcdoc=nativeDocument(kind).replace('<!--D_BOOT-->',boot);
    frame.addEventListener('error',()=>DUI.toast('专业页面加载失败，请重新进入。'));
    frame.hidden=true;document.getElementById('page-host').appendChild(frame);frames[kind]=frame;return frame;
  }
  let templateFullscreen=null;
  function setTemplateEditorFullscreen(enabled){
    if(!enabled){if(templateFullscreen){templateFullscreen.frame.classList.remove('d-template-editor-fullscreen');templateFullscreen.inert.forEach(([node,value])=>{if(node.isConnected)node.inert=value;});templateFullscreen=null;}return true;}
    const frame=frames.cloud,c=DSession.context(),native=frame?.contentWindow.DNativeContext?.context;
    if(!frame||frame.hidden||currentKind!=='cloud'||!readyKinds.has('cloud')||!DSession.allowed('PAGE-2228')||window.DApp?.currentPage?.()!=='PAGE-2228'||!frame.contentDocument?.getElementById('flow-configuration-editor')||native?.account.id!==c?.account.id||native?.scope.id!==c?.scope.id){setTemplateEditorFullscreen(false);return false;}
    if(templateFullscreen?.frame===frame)return true;
    const inert=[],seen=new Set();let child=frame;
    while(child.parentElement){const parent=child.parentElement;Array.from(parent.children).forEach(node=>{if(node!==child&&!seen.has(node)&&!['SCRIPT','STYLE','LINK'].includes(node.tagName)){seen.add(node);inert.push([node,node.inert]);node.inert=true;}});if(parent===document.body)break;child=parent;}
    templateFullscreen={frame,inert};frame.classList.add('d-template-editor-fullscreen');return true;
  }
  function hide(){
    const readonlyLayer=frames.cloud?.contentDocument?.getElementById('flow-configuration-editor');
    if(readonlyLayer?._flowEditor?.readOnly)frames.cloud.contentWindow.FlowConfiguration?.cancel?.();
    setTemplateEditorFullscreen(false);Object.values(frames).forEach(f=>{f.hidden=true;f.classList.remove('d-native-inline');f.style.top='';f.style.height='';});inlineSlot=null;currentKind='';}
  function open(id,filters,options){
    let target=map[id];if(!target||!DSession.allowed(id))return false;
    if(id==='PAGE-2204'){
      const regulation=DSession.regulation();
      if(regulation?.pages.includes(id)&&!regulation.tenantIds.includes(DSession.context().scope.tenant?.id)){
        target={kind:'cloud',route:'business-records'};
      }
    }
    if(DSession.needsTenant(id)){
      hide();const node=document.getElementById('app');node.hidden=false;node.innerHTML='<section class="platform-page"><h1>'+DUI.esc(DSession.page(id).name)+'</h1><p>当前品牌暂无可用租户，请先在租户管理中新增或关联租户。</p></section>';return true;
    }
    if(id==='PAGE-2112'&&!DSession.can('F54')){hide();const node=document.getElementById('app');node.hidden=false;node.innerHTML='<section class="platform-page"><div class="d-page-heading"><h1>AI充值管理</h1></div><div class="platform-alert warning">当前身份的AI服务明细及充值权限尚未明确配置。公共租户管理和汇总导出权限不会自动授予该权限。</div></section>';return false;}
    if(id==='PAGE-2106'&&DSession.context().scope.kind==='platform'&&DSession.context().scope.grant.role==='finance')target={kind:'ai',route:'finance-export'};
    if(target.kind==='cloud'&&!DSession.context().account.nativeProfile&&DSession.context().scope.kind!=='tenant'&&!DSeed.resourceGrants?.[DSession.context().account.id]){
      hide();const host=document.getElementById('app');host.hidden=false;host.innerHTML='<div class="d-page-empty"><h1>'+DUI.esc(DSession.page(id).name)+'</h1><p>该专业范围的页面正在接入。</p></div>';return false;
    }
    pending[target.kind]={id,route:target.route,filters,options};
    hide();currentKind=target.kind;
    const frame=frames[target.kind]||create(target.kind,target.route);frame.hidden=false;
    if(readyKinds.has(target.kind)){const ok=frame.contentWindow.DAdapter.navigate(target.route,{preserveFilters:true,...filters,...options});if(ok===false)DUI.toast('原页面的权限或状态检查未通过，请核对当前使用范围。');}
    return true;
  }
  // Read-only source-derived shape checks; CRUD permissions and business guards remain separate.
  function validateCloudReferenceValue(name,v){
    const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x), str=x=>typeof x==='string', id=x=>str(x)&&x.length>0,
      integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min, rows=x=>Array.isArray(x)&&x.every(obj), strings=x=>Array.isArray(x)&&x.every(str), ids=x=>Array.isArray(x)&&x.every(id),
      unique=x=>new Set(x).size===x.length, has=(x,k)=>Object.hasOwn(x,k), only=(x,keys)=>Object.keys(x).every(k=>keys.includes(k)),
      optional=(x,k,check)=>x[k]===undefined||check(x[k]), fields=(x,keys,check=rows)=>obj(x)&&keys.every(k=>check(x[k])),
      version=(field,n)=>obj(v)&&v[field]===n, revision=(min=0)=>integer(v.revision,min), jsonKey=(key,n)=>{try{const a=JSON.parse(key);return Array.isArray(a)&&a.length===n&&a.every(id)?a:null;}catch(_){return null;}},
      scope=x=>obj(x)&&id(x.tenantId)&&id(x.enterpriseId), task=x=>scope(x)&&id(x.taskId)&&['预外呼','IVR 外呼'].includes(x.callType),
      call=x=>scope(x)&&id(x.callId), sameTask=(a,b)=>task(a)&&task(b)&&['taskId','tenantId','enterpriseId','callType'].every(k=>a[k]===b[k]),
      optionalArrays=(x,keys)=>keys.every(k=>optional(x,k,rows)), sameScope=(a,b)=>a.tenantId===b.tenantId&&a.enterpriseId===b.enterpriseId;
    function fieldRow(f){return obj(f)&&id(f.id)&&id(f.label)&&str(f.businessKey)&&typeof f.enabled==='boolean'&&['text','textarea','number','select','multiselect','date','datetime','interface'].includes(f.type)&&rows(f.options)&&f.options.every(o=>id(o.id)&&str(o.label)&&str(o.businessKey))&&optional(f,'depends',strings);}
    function bundle(b){return scope(b)&&rows(b.fields)&&b.fields.every(fieldRow)&&unique(b.fields.map(f=>f.id))&&rows(b.types)&&unique(b.types.map(t=>t.id))&&b.types.every(t=>obj(t)&&id(t.id)&&id(t.label)&&typeof t.enabled==='boolean'&&str(t.prefix)&&rows(t.fields)&&t.fields.every(r=>id(r.fieldId)&&b.fields.some(f=>f.id===r.fieldId)&&typeof r.enabled==='boolean'&&typeof r.required==='boolean'))&&optional(b,'retiredTypes',x=>rows(x)&&x.every(a=>obj(a.row)&&rows(a.fields)));}
    function group(g){return only(g,['outboundGroupId','gno','name','comment','tenantId','enterpriseId','memberIdentityIds','revision','createTime','localUpdatedAt','mock','providerVerified','demoAgentGroup'])&&['outboundGroupId','gno','name','tenantId','enterpriseId','createTime'].every(k=>id(g[k]))&&str(g.comment)&&g.comment.length<=100&&g.name.length<=50&&ids(g.memberIdentityIds)&&unique(g.memberIdentityIds)&&integer(g.revision)&&g.mock===true&&/^(?=.*[0-9])[a-zA-Z][a-zA-Z0-9]{1,19}$/.test(g.gno.trim())&&(g.demoAgentGroup===undefined||g.demoAgentGroup===g.gno);}
    function clock(s){return str(s)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);}
    function date(s){if(!str(s)||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
    function time(r){return id(r.id)&&Number.isSafeInteger(Number(r.id))&&Number(r.id)>0&&id(r.enterpriseId)&&id(r.name)&&[1,2].includes(Number(r.type))&&[1,2].includes(Number(r.timeType))&&Number.isSafeInteger(Number(r.priority))&&Number(r.priority)>0&&clock(r.startTime)&&clock(r.endTime)&&r.startTime<=r.endTime&&ids(r.tenantIds)&&r.tenantIds.length>0&&unique(r.tenantIds)&&(Number(r.type)===1?str(r.dayOfWeek)&&/^([1-7])(?:,[1-7])*$/.test(r.dayOfWeek)&&unique(r.dayOfWeek.split(','))&&r.fromDay===''&&r.toDay==='':date(r.fromDay)&&date(r.toDay)&&r.fromDay<=r.toDay&&r.dayOfWeek==='');}
    try{
      switch(name){
        // F customer-tasks.load; nativeJournal; CustomerDirectory writer; ScenarioDemo writer/journal.
        case 'customer-task-batches-v1':return rows(v)&&v.every(b=>id(b.id)&&rows(b.rows)&&b.rows.every(r=>id(r.id)&&rows(r.calls)));
        case 'native-workbench-records-v1':return rows(v)&&v.every(call)&&unique(v.map(r=>r.callId));
        case 'customer-directory-v1':return version('version',1)&&rows(v.calls)&&v.calls.every(call)&&optional(v,'unmerged',x=>rows(x)&&x.every(call));
        case 'linked-scenario-demo-v1':return obj(v)&&typeof v.enabled==='boolean'&&rows(v.calls)&&v.calls.every(call)&&rows(v.tasks)&&v.tasks.every(task);
        case 'local-task-result-journal-v1':return version('version',1)&&rows(v.calls)&&v.calls.every(call);
        case 'customer-followup-v111-current':return version('version',1)&&rows(v.entries)&&v.entries.every(e=>str(e.key)&&jsonKey(e.key,4)&&obj(e.values));
        case 'cloud-task-created-v1':return rows(v)&&v.every(task)&&unique(v.map(r=>r.taskId));
        // Transactions: the stronger required members below come from explicit writers, not loose recovery readers.
        case 'cloud-task-creation-transaction-v1':return version('version',1)&&id(v.taskId)&&obj(v.draftBefore)&&id(v.draftBefore.draftId)&&task(v.taskAfter)&&v.taskAfter.taskId===v.taskId&&obj(v.attachment)&&typeof v.committed==='boolean';
        case 'cloud-task-repeat-transaction-v1':return version('version',1)&&id(v.taskId)&&sameTask(v.taskBefore,v.taskAfter)&&v.taskBefore.taskId===v.taskId&&obj(v.attachment)&&typeof v.committed==='boolean';
        case 'cloud-task-import-transaction-v1':return version('version',1)&&obj(v.batch)&&id(v.batch.id)&&rows(v.batch.rows)&&sameTask(v.before,v.after)&&sameScope(v.batch,v.before)&&typeof v.committed==='boolean';
        case 'brand-lead-ledger-v120':return version('schema',1)&&fields(v,['brands','bindings','leads'])&&v.brands.every(r=>id(r.brandId))&&v.bindings.every(r=>id(r.tenantId))&&v.leads.every(r=>id(r.brandId)&&id(r.leadCode))&&optional(v,'management',m=>obj(m)&&m.version===2&&fields(m,['accounts','memberships','tenants']));
        case 'business-flow-ledger:condition-first-reset-v1':return v===4;
        case 'business-flow-ledger':return version('schema',4)&&fields(v,['templates','categories','records','batches','requests','contactPolicies'])&&v.templates.every(r=>id(r.templateId)&&id(r.brandId)&&integer(r.latestVersion,1)&&rows(r.versions)&&r.versions.every(x=>integer(x.version,1)&&rows(x.nodes)))&&v.categories.every(r=>id(r.categoryId)&&id(r.brandId)&&rows(r.versions))&&v.records.every(r=>id(r.recordId)&&id(r.brandId)&&id(r.ownerTenantId)&&obj(r.categorySnapshot))&&v.batches.every(r=>id(r.batchId)&&id(r.brandId)&&id(r.tenantId)&&rows(r.rows))&&v.requests.every(r=>id(r.requestId))&&optional(v,'deletedTemplateIds',strings);
        case 'customer-business-config-v111-current':return version('version',1)&&revision()&&rows(v.scopes)&&v.scopes.every(bundle)&&optional(v,'brandScopes',x=>rows(x)&&x.every(b=>id(b.brandId)&&bundle(b)))&&optional(v,'routingRequests',x=>rows(x)&&x.every(r=>id(r.requestId)&&id(r.brandId)&&id(r.categoryId)&&['success','failed','unknown'].includes(r.status)));
        case 'business-data-dictionary-v111-current':return version('version',1)&&revision()&&rows(v.entries)&&v.entries.every(e=>/^d-[a-zA-Z0-9_-]+$/.test(e.id)&&id(e.name)&&e.name.length<=60&&id(e.capabilityId)&&typeof e.enabled==='boolean'&&strings(e.tenantIds)&&unique(e.tenantIds)&&integer(e.sourceRevision)&&obj(e.tenantRevisions)&&Object.values(e.tenantRevisions).every(x=>integer(x)))&&unique(v.entries.map(e=>e.id))&&unique(v.entries.map(e=>e.name.toLocaleLowerCase()));
        case 'dcc-runtime-v1.1.0':return version('schemaVersion','1.1.0')&&optional(v,'revision',x=>integer(x))&&rows(v.applications)&&v.applications.every(a=>id(a.applicationId)&&a.applicationId.startsWith('DEMO-DCC-APP-')&&ids(a.authorizedTenantIds)&&a.authorizedTenantIds.length>0&&(!has(a,'name')||id(a.name)&&a.name.length<=60)&&(!has(a,'credentialPlaceholder')||id(a.credentialPlaceholder)&&a.credentialPlaceholder.startsWith('MOCK-')))&&unique(v.applications.map(a=>a.applicationId));
        case 'dcc-task-ledger-v1.1.0':return version('schemaVersion','1.1.0')&&integer(v.sequence)&&obj(v.tasks)&&Object.entries(v.tasks).every(([key,e])=>obj(e)&&obj(e.task)&&e.task.taskId===key&&scope(e.task)&&id(e.task.supplierTaskId)&&fields(e,['records','localFailures','submissions'])&&optionalArrays(e,['failureEvents','failureDetails','failureGroups','deliveries','exportSnapshots','actualResults','resultReviews','queryEvidence','failureRetryPlans','failureRetryAttempts','deletionRequests'])&&optional(e,'creationImports',obj))&&optionalArrays(v,['communicationEvents','manualImportTransactions','requestReceipts']);
        case 'alicti-number-import-v1':return rows(v)&&v.every(r=>id(r.numberId)&&id(r.enterpriseId)&&obj(r.alictiNumber));
        case 'alicti-inbound-router-v1':return version('version',1)&&fields(v,['rows','pending','journal'])&&v.rows.every(r=>id(String(r.id??''))&&id(String(r.enterpriseId??''))&&[1,2].includes(Number(r.active))&&[1,2,3].includes(Number(r.routerType))&&id(String(r.routerProperty??''))&&integer(Number(r.priority),1)&&ids(r.localTenantIds||r.tenantIds))&&v.pending.every(r=>str(r.id)&&id(r.enterpriseId)&&obj(r.request))&&v.journal.every(r=>id(r.id)&&id(r.enterpriseId)&&str(r.action)&&str(r.status));
        case 'alicti-extension-directory-v2':return version('schemaVersion',2)&&revision()&&rows(v.rows)&&v.rows.every(r=>id(r.id)&&scope(r)&&str(r.exten)&&/^\d+$/.test(r.exten)&&[1,2,3].includes(r.type)&&[0,1].includes(r.active)&&!Object.keys(r).some(k=>/password/i.test(k)))&&rows(v.deleted)&&v.deleted.every(r=>id(r.enterpriseId)&&str(r.exten)&&/^\d+$/.test(r.exten))&&unique(v.rows.map(r=>JSON.stringify([r.enterpriseId,r.exten])))&&unique(v.rows.map(r=>JSON.stringify([r.enterpriseId,r.id])));
        case 'alicti-time-conditions-v1':return version('version',1)&&revision()&&rows(v.rows)&&v.rows.every(time)&&['id','name','priority'].every(k=>unique(v.rows.map(r=>JSON.stringify([r.enterpriseId,String(r[k])]))))&&optional(v,'nextId',n=>integer(n,1)&&n>Math.max(95999,...v.rows.map(r=>Number(r.id))));
        case 'account-seat-v1':return version('version',1)&&fields(v,['seats','attempts'])&&v.seats.every(r=>scope(r)&&id(r.agentRecordId)&&id(r.contactCenterIdentityId)&&id(r.cno))&&v.attempts.every(r=>scope(r)&&id(r.id)&&id(r.kind)&&str(r.accountId)&&['失败','成功','开通中'].includes(r.status)&&str(r.message)&&str(r.updatedAt)&&optional(r,'history',rows))&&optional(v,'skillAssignments',x=>rows(x)&&x.every(r=>scope(r)&&id(r.identityId)&&rows(r.relations)));
        case 'alicti-seat-phone-config-v1':return version('schemaVersion',1)&&revision(1)&&only(v,['schemaVersion','revision','extensions','updatedAtBySeat'])&&obj(v.extensions)&&Object.entries(v.extensions).every(([key,value])=>jsonKey(key,4)&&str(value)&&(value===''||/^\d+$/.test(value)))&&optional(v,'updatedAtBySeat',x=>obj(x)&&Object.entries(x).every(([key,time])=>has(v.extensions,key)&&str(time)&&Number.isFinite(Date.parse(time))));
        case 'alicti-seat-operation-profiles-v1':return version('schemaVersion',1)&&revision(1)&&only(v,['schemaVersion','revision','profiles'])&&obj(v.profiles)&&Object.entries(v.profiles).every(([key,r])=>jsonKey(key,4)&&obj(r)&&only(r,['loginStatus','pauseDescription','workingMode'])&&[1,2].includes(Number(r.loginStatus))&&optional(r,'pauseDescription',str)&&(r.workingMode==null||['0','4','5'].includes(r.workingMode)));
        case 'alicti-seat-event-log-v1':return version('version',1)&&rows(v.rows)&&v.rows.every(r=>scope(r)&&id(r.id)&&id(r.cno)&&id(r.seatIdentityId)&&['login','idle','busy','offline','signalLost','signalRestored','softphoneLost'].includes(r.type)&&id(r.source)&&Number.isFinite(r.occurredAt)&&optional(r,'updatedAt',Number.isFinite));
        case 'alicti-accounts-v3':return version('schemaVersion',3)&&revision(1)&&rows(v.accounts)&&rows(v.audits)&&v.accounts.every(a=>only(a,['configId','enterpriseId','name','brandCustomerName','credentialConfigured','callerNavigations','remark','status','version','verification','aliases','seedEnterpriseId','createdAt','updatedAt','createdBy','updatedBy'])&&id(a.configId)&&id(a.enterpriseId)&&id(a.name)&&a.name===a.name.trim()&&id(a.brandCustomerName)&&typeof a.credentialConfigured==='boolean'&&str(a.remark)&&['RUNNING','STOPPED'].includes(a.status)&&integer(a.version,1)&&a.verification==='unverified'&&ids(a.aliases)&&unique(a.aliases)&&rows(a.callerNavigations)&&a.callerNavigations.every(n=>only(n,['name','customerClidsGroup'])&&id(n.name)&&n.name===n.name.trim()&&id(n.customerClidsGroup)&&n.customerClidsGroup===n.customerClidsGroup.trim())&&unique(a.callerNavigations.map(n=>n.customerClidsGroup))&&['createdAt','updatedAt','createdBy','updatedBy'].every(k=>optional(a,k,str)))&&unique(v.accounts.map(a=>a.configId))&&unique(v.accounts.map(a=>a.enterpriseId))&&v.audits.every(a=>['auditId','source','configId','enterpriseId','previousEnterpriseId','tenantId','operator','action','object','before','after','at'].every(k=>str(a[k])))&&unique(v.audits.map(a=>a.auditId));
        case 'alicti-queue-bindings-v1':return version('schemaVersion',1)&&revision(1)&&only(v,['schemaVersion','revision','bindings','queues'])&&rows(v.bindings)&&rows(v.queues)&&v.bindings.every(b=>only(b,['enterpriseId','tenantId','physicalGroupId','qno','checkedAt','checkedFingerprint','updatedAt','updatedBy','simulation'])&&['enterpriseId','tenantId','physicalGroupId','qno'].every(k=>id(b[k]))&&['checkedAt','checkedFingerprint','updatedAt','updatedBy'].every(k=>str(b[k]))&&b.simulation===true)&&unique(v.bindings.map(b=>JSON.stringify([b.enterpriseId,b.physicalGroupId])))&&v.queues.every(q=>['enterpriseId','tenantId','qno','name','description','strategy'].every(k=>id(q[k]))&&q.simulation===true&&['ACTIVE','STOPPED'].includes(q.status)&&ids(q.cnos)&&rows(q.queueSkills)&&q.queueSkills.every(s=>integer(s.skillId,1)&&Number.isInteger(s.skillLevel)&&s.skillLevel>=1&&s.skillLevel<=10)&&unique(q.queueSkills.map(s=>s.skillId))&&optional(q,'skillMappings',x=>rows(x)&&x.every(m=>id(m.physicalGroupId)&&integer(m.skillId,1))))&&unique(v.queues.map(q=>JSON.stringify([q.enterpriseId,q.qno])));
        case 'outbound-groups-v1':return version('schemaVersion',1)&&revision()&&only(v,['schemaVersion','revision','groups'])&&rows(v.groups)&&v.groups.every(group)&&unique(v.groups.map(g=>g.outboundGroupId))&&unique(v.groups.map(g=>JSON.stringify([g.enterpriseId,g.gno])))&&unique(v.groups.map(g=>JSON.stringify([g.enterpriseId,g.tenantId,g.name])))&&unique(v.groups.flatMap(g=>g.memberIdentityIds.map(i=>JSON.stringify([g.enterpriseId,i]))));
      }
      if(name.startsWith('skill-groups-v2:')){
        const enterpriseId=name.slice('skill-groups-v2:'.length);return id(enterpriseId)&&version('version',2)&&v.enterpriseId===enterpriseId&&rows(v.templates)&&rows(v.groups)&&v.templates.length<=1000&&v.groups.length<=1000&&v.templates.every(t=>id(t.skillTemplateId)&&t.enterpriseId===enterpriseId&&id(t.name)&&id(t.code)&&str(t.description)&&str(t.status))&&v.groups.every(g=>id(g.physicalGroupId)&&id(g.skillGroupId)&&g.enterpriseId===enterpriseId&&id(g.tenantId)&&id(g.name)&&str(g.status)&&str(g.syncStatus))&&unique(v.templates.map(t=>t.skillTemplateId))&&unique(v.groups.map(g=>g.physicalGroupId));
      }
      if(name.startsWith('cloud-task-record-v1:')){
        if(!task(v))return false;const body=name.slice('cloud-task-record-v1:'.length),parts=body.split(':');return parts.length===3&&parts[0]===encodeURIComponent(v.taskId)&&/^(?:0|[1-9]\d*)$/.test(parts[1])&&Number.isSafeInteger(Number(parts[1]))&&Number(parts[1])===Number(v._localTaskRevision||0)&&id(parts[2]);
      }
      if(name.startsWith('call-data-sync-v1:')){
        if(!version('version',1)||!str(v.identity)||!obj(v.sync)||!obj(v.snapshot))return false;
        const identity=JSON.parse(v.identity),snapshotKeys=['telephony','alictiCdr','result','durationSeconds','answeredAt'];
        return Array.isArray(identity)&&identity.length===8&&identity.every(str)&&identity.slice(0,3).every(id)&&name==='call-data-sync-v1:'+encodeURIComponent(v.identity)&&snapshotKeys.every(k=>has(v.snapshot,k))&&obj(v.sync.finalSnapshot)&&snapshotKeys.every(k=>has(v.sync.finalSnapshot,k))&&['pending','synced','error'].includes(v.sync.status)&&id(v.sync.revision);
      }
      return false;
    }catch(_){return false;}
  }
  const compactCloudRepositories=new Set(['customer-task-batches-v1','local-task-result-journal-v1','customer-directory-v1',
    'customer-followup-v111-current','native-workbench-records-v1','native-workbench-session-v1']);
  function unpackCloudStorage(raw,repository){
    const legacy='\u001ealicti-json-dict-v1:',prefix='\u001ealicti-json-dict-v2:';
    const isLegacy=raw.startsWith(legacy);
    if(!isLegacy&&!raw.startsWith(prefix))return raw;
    if(!compactCloudRepositories.has(repository))throw Error('Unknown compact owner');
    const split=raw.indexOf('\n',prefix.length);
    const tuple=isLegacy ? JSON.parse(raw.slice(legacy.length)) : [JSON.parse(raw.slice(prefix.length,split)),raw.slice(split+1)];
    if(!Array.isArray(tuple)||tuple.length!==2||!Array.isArray(tuple[0])||typeof tuple[1]!=='string')throw Error('Invalid compact envelope');
    const [dictionary,encoded]=tuple;
    if(!dictionary.every(token=>typeof token==='string'&&/^"(?:[^"\\]|\\.)*"$/.test(token)&&typeof JSON.parse(token)==='string'))throw Error('Invalid compact dictionary');
    return encoded.replace(/\u0001([0-9a-z]+);/g,(_,value)=>{
      const index=parseInt(value,36);
      if(!Number.isSafeInteger(index)||index>=dictionary.length)throw Error('Invalid compact reference');
      return dictionary[index];
    });
  }
  const referenceCache=new Map();
  function referenceStatus(type,id,includeCloud=true){
    const unknown=message=>({state:'unknown',message}),referenced=message=>({state:'referenced',message});
    const accountFields=new Set(['accountId','operatorId','operatorAccountId','actorId','actorAccountId','assignedAccountId','ownerId','createdBy','updatedBy','createdByAccountId','updatedByAccountId']);
    const tenantFields=new Set(['tenantId','ownerTenantId','sourceTenantId','targetTenantId']);
    const fields=type==='account'?accountFields:tenantFields;
    function contains(value){if(!value||typeof value!=='object')return false;for(const [key,v] of Object.entries(value)){if(fields.has(key)&&v===id)return true;if(Array.isArray(v)){if((type==='account'&&['accountIds','authorizedAccountIds','memberAccountIds'].includes(key)||type==='tenant'&&['tenantIds','authorizedTenantIds'].includes(key))&&v.includes(id)||v.some(contains))return true;}else if(v&&typeof v==='object'&&contains(v))return true;}return false;}
    function parse(key,raw,repository){
      const cached=referenceCache.get(key);if(cached?.raw===raw)return cached.value;
      const value=JSON.parse(unpackCloudStorage(raw,repository));referenceCache.set(key,{raw,value});if(referenceCache.size>64)referenceCache.delete(referenceCache.keys().next().value);return value;
    }
    try{
      const prefix=DSession.prefix,object=DOrganization.snapshot().accounts.find(a=>a.id===id),relatedTenants=type==='tenant'?[id]:(object?.memberships||[]).map(m=>m.tenantId);let uncertain=null;
      // Original CustomerDemo stores a literal readiness marker, not business JSON.
      // Recognize only its known key/namespace and exact value; its business journal is still checked.
      const cloudNamespaces=[...new Set(['cloud:',...(DSeed.syntheticLegacy?.accounts||[]).map(a=>'cloud:synthetic-'+(a.fixtureStorageGroup||'legacy')+':')])].sort((a,b)=>b.length-a.length);
      const readinessKeys=new Set(cloudNamespaces.map(namespace=>namespace+'customer-closed-loop-demo-v1'));
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);if(!key?.startsWith(prefix))continue;const name=key.slice(prefix.length);
        const raw=localStorage.getItem(key);if(raw===null)continue;
        if(readinessKeys.has(name)){if(raw!=='ready')uncertain=unknown('本地演示准备状态无法核实，暂不允许删除');continue;}
        const namespace=cloudNamespaces.find(n=>name.startsWith(n)),repository=namespace?name.slice(namespace.length):'';
        let value;try{value=parse(key,raw,repository);}catch(_){uncertain=unknown('业务引用资料无法完整读取，暂不允许删除');continue;}
        const object=value&&typeof value==='object'&&!Array.isArray(value);
        if(name==='organization'){if(!object||value.version!==1||!Number.isSafeInteger(value.revision)||value.revision<0||!['brands','tenants','accounts','audit','operations'].every(k=>Array.isArray(value[k])))uncertain=unknown('组织资料结构无法核实，暂不允许删除');continue;}
        if(name==='positions'){if(!object||value.version!==1||!value.accounts||typeof value.accounts!=='object'||Array.isArray(value.accounts))uncertain=unknown('导航位置资料结构无法核实，暂不允许删除');continue;}
        // Source-owned fictional display/migration markers; business journals remain independent.
        if(namespace&&['alicti-showcase-clock-v1','demo-small-sample-migration-v1','demo-enterprise-scope-schema-v2'].includes(repository)){
          const keys=object?Object.keys(value):[];
          const valid=repository==='demo-enterprise-scope-schema-v2'?raw==='2':repository==='demo-small-sample-migration-v1'?object&&value.version===2&&keys.length===1:object&&keys.length===2&&keys.includes('day')&&keys.includes('anchor')&&typeof value.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.day)&&Number.isFinite(Date.parse(value.day+'T00:00:00Z'))&&new Date(value.day+'T00:00:00Z').toISOString().slice(0,10)===value.day&&Number.isFinite(value.anchor);
          if(!valid)uncertain=unknown('本地演示元数据结构无法核实，暂不允许删除');continue;
        }
        if(name.startsWith('cloud:')){
          if(!namespace||!validateCloudReferenceValue(repository,value)){uncertain=unknown('云呼叫仓库或数据结构尚未核实，暂不允许删除');continue;}
          if(includeCloud&&(raw.includes(id)||contains(value)))return referenced('已有云呼叫业务引用');continue;
        }
        if(name==='contact-policy'){
          if(value?.version!==1||!Array.isArray(value.publicRecords)||!Array.isArray(value.audit)||!value.specialScopes){uncertain=unknown('联系限制引用资料待核，暂不允许删除');continue;}
          if(contains(value))return referenced('已有黑名单业务引用');
          if(type==='tenant'&&Object.hasOwn(value.specialScopes,'tenant:'+id))return referenced('已有本租户黑名单资料');
          continue;
        }
        if(name==='ai-category-associations'){
          if(value?.version!==1||!Array.isArray(value.rows)){uncertain=unknown('AI场景关联引用待核，暂不允许删除');continue;}
          if(contains(value))return referenced('已有AI场景分类关联引用');continue;
        }
        if(name.startsWith('ai-config:')){
          if(value?.schema!==1||!value.data||!Array.isArray(value.data.sceneRows)){uncertain=unknown('AI业务资料引用待核，暂不允许删除');continue;}
          const scopeTenant=name.startsWith('ai-config:tenant:')?name.slice('ai-config:tenant:'.length):'';
          if(type==='tenant'&&scopeTenant===id)return referenced('已有本租户AI业务配置或导入资料');
          if(contains(value))return referenced('已有AI业务引用');
          if(type==='account'&&relatedTenants.includes(scopeTenant))uncertain=unknown('相关AI资料未提供完整账号归属，暂不能证明无业务引用');
          continue;
        }
        if(name==='ai-service-ledger'){if(value?.version!==1||!Number.isSafeInteger(value.revision)||!value.tenants||typeof value.tenants!=='object'||Array.isArray(value.tenants)||!Object.entries(value.tenants).every(([tid,r])=>r&&r.tenantId===tid&&r.aiTenantId===DSeed.aiTenantIds[tid]&&String(r.profile?.id)===r.aiTenantId&&['rechargeRecords','adjustmentRecords','operationResults'].every(k=>Array.isArray(r[k])&&r[k].every(x=>x&&String(x.tenantId)===r.aiTenantId)))){uncertain=unknown('服务账务引用待核，暂不允许删除');continue;}if(contains(value))return referenced('已有AI服务账务引用');continue;}
        // Unknown business stores cannot be silently treated as an empty reference set.
        uncertain=unknown('存在尚未纳入核对的业务资料，暂不能证明无业务引用');
      }
      return uncertain||false;
    }catch(_){return unknown('业务引用读取失败，暂不允许删除');}
  }
  function integration(kind,id){
    const c=DSession.context(),w=frames.cloud?.contentWindow;
    if(!c||!w||!readyKinds.has('cloud')||w.DNativeContext.context.account.id!==c.account.id||w.DNativeContext.context.scope.id!==c.scope.id)return {known:false};
    try{
      if(['supplier','suppliers'].includes(kind)&&!DOrganization.canBindResource()&&!DOrganization.visibleTenantIds().some(t=>DOrganization.permission('module.open',t)))return {known:false};
      if(['binding','history'].includes(kind)&&!DOrganization.visibleTenantIds().includes(id))return {known:false};
      if(kind==='bindings'&&!DOrganization.brands().some(b=>b.id===id))return {known:false};
      w.DNativeContext.management=DOrganization.snapshot();w.applyDOrganizationIdentity();
      if(kind==='supplier'||kind==='suppliers'){
        if(w.AliCtiAccounts.restore()!==true)return {known:false};
        const rows=w.AliCtiAccounts.list().map(r=>({enterpriseId:r.enterpriseId,name:r.name,status:r.status,tenantIds:r.tenantIds||[],version:r.version}));
        return {known:true,value:kind==='supplier'?rows.find(r=>r.enterpriseId===id)||null:rows};
      }
      if(kind==='binding'||kind==='bindings'){const rows=w.BrandLeadStore.fresh().bindings;return {known:true,value:kind==='binding'?rows.find(r=>r.tenantId===id)||null:rows.filter(r=>r.brandId===id)};}
      if(kind==='history'){const t=w.CloudCallData.tenants.find(t=>t.tenantId===id);if(!t)return {known:false};const native=w.AppState.tenantHasBusinessData(t),other=referenceStatus('tenant',id,false);return native||other?.state==='referenced'?{known:true,value:true}:other?{known:false}:{known:true,value:false};}
    }catch(_){}return {known:false};
  }
  async function prepareIntegration(){
    const c=DSession.context(),identity=c?.account.id+'|'+c?.scope.id;
    if(!frames.cloud)create('cloud','');
    if(!readyKinds.has('cloud'))await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('资源资料读取尚未完成，请稍后重试。')),8000);waiters.push(()=>{clearTimeout(timer);resolve();});});
    const now=DSession.context();if(identity!==now?.account.id+'|'+now?.scope.id)throw Error('使用范围已变化，请重新打开资料。');
    return integration('suppliers');
  }
  function currentIntakeApplications(tenantId) {
    const c=DSession.context(), w=frames.cloud?.contentWindow;
    if(c?.scope.kind!=='tenant'||c.scope.id!==tenantId||w?.DNativeContext?.context?.account.id!==c.account.id||
       !window.DReview21?.allowedScope(c)) return [];
    const result=w.DccRuntime?.tenantIntakeApplications?.(tenantId);
    return result?.ok===true && Array.isArray(result.data) ? importClone(result.data) : [];
  }
  async function manageExternalApplications(action,input) {
    const context=DSession.context();
    const denied=()=>({ok:false,reason:'当前账号没有应用接入权限。'});
    if(!context||!DSession.allowed('PAGE-2220',context))return denied();
    try {
      await prepareIntegration();
      const current=DSession.context();
      if(context.account.id!==current?.account.id||context.scope.id!==current.scope.id||
         !DSession.allowed('PAGE-2220',current))return denied();
      const result=frames.cloud?.contentWindow?.DccRuntime?.scopedApplicationManagement?.(action,input);
      return result ? importClone(result) : {ok:false,reason:'外部接入配置暂时无法读取。'};
    } catch(error) {
      return {ok:false,reason:error.message||'外部接入配置暂时无法读取。'};
    }
  }
  // Read only the original account/seat association in its authorized resource scope.
  async function readAccountSeatSummaries(tenantId,accountIds){
    const unavailable=message=>({known:false,message});
    const before=DSession.context(),identity=before?.account.id+'|'+before?.scope.id;
    const authorized=()=>DSession.allowed('PAGE-2003')&&DOrganization.visibleTenantIds().includes(tenantId);
    if(!before||!authorized()||!Array.isArray(accountIds)||accountIds.some(id=>typeof id!=='string'))return unavailable('没有该租户的账号查看权限。');
    const ids=[...new Set(accountIds)],members=new Set(DOrganization.members(tenantId).map(row=>row.account.id));
    if(ids.some(id=>!members.has(id)))return unavailable('账号与所选租户的成员关系已变化，请重新读取。');
    const target=DOrganization.snapshot().tenants.find(t=>t.id===tenantId);
    if(!target?.enterpriseId||!target.modules.cloud)return unavailable('云呼叫资源未就绪，坐席关联待核。');
    try{
      await prepareIntegration();
      const now=DSession.context(),latest=DOrganization.snapshot().tenants.find(t=>t.id===tenantId),currentMembers=new Set(DOrganization.members(tenantId).map(row=>row.account.id));
      if(identity!==now?.account.id+'|'+now?.scope.id||!authorized()||!latest||latest.enterpriseId!==target.enterpriseId||latest.modules.cloud!==true||ids.some(id=>!currentMembers.has(id)))return unavailable('使用范围或资源关联已变化，请重新读取坐席关联。');
      const w=frames.cloud?.contentWindow;
      if(!w?.AccountSeat||!w.AppState.canMenu('accounts')||!w.AppState.authorizeObject('',{tenantId,enterpriseId:target.enterpriseId}))return unavailable('请切换到该租户核对坐席关联。');
      const snapshot=w.AccountSeat.restore();if(snapshot?.version!==1||!Array.isArray(snapshot.attempts))return unavailable('原坐席操作记录暂时无法核对。');
      const rows=ids.map(accountId=>{
        const matches=w.CloudCallData.agents.filter(a=>a.accountId===accountId&&a.tenantId===tenantId&&a.enterpriseId===target.enterpriseId&&a.lifecycleStatus!=='已删除');
        if(matches.length>1)return {accountId,tenantId,enterpriseId:target.enterpriseId,opened:null,seatName:'待核',state:'关联不唯一，请核对'};
        const agent=w.AccountSeat.forAccount(accountId,tenantId,target.enterpriseId),reason=!agent?w.AccountSeat.scopeError(tenantId,target.enterpriseId,accountId):'';
        const attempt=snapshot.attempts.filter(row=>row.accountId===accountId&&row.tenantId===tenantId&&row.enterpriseId===target.enterpriseId).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))[0];
        const pending=attempt&&['失败','开通中'].includes(attempt.status),uncertain=!!reason||matches.length>0||pending;
        return {accountId,tenantId,enterpriseId:target.enterpriseId,opened:agent?true:uncertain?null:false,seatName:agent?.userName||'',state:agent?.lifecycleStatus||reason||(pending?(attempt.status==='失败'?'开通/关联失败':'待重新核对'):'未关联')};
      });
      return {known:true,rows};
    }catch(_){return unavailable('坐席关联暂时无法可靠读取，请保留原资料后重试。');}
  }
  async function readCloudTenantSummary(){
    const unavailable=message=>({known:false,message}),before=DSession.context(),identity=before?.account.id+'|'+before?.scope.id;
    const target=before?.scope.tenant;
    if(!before||!DSession.isGlobalAdministrator()||!DSession.allowed('PAGE-2004'))return unavailable('当前无原云服务接入摘要查看权限。');
    if(!target?.enterpriseId)return unavailable('请选择业务租户后查看当前云服务接入情况。');
    try{
      await prepareIntegration();const now=DSession.context();
      if(identity!==now?.account.id+'|'+now?.scope.id||!DSession.isGlobalAdministrator()||!DSession.allowed('PAGE-2004')||now.scope.tenant?.enterpriseId!==target.enterpriseId)return unavailable('使用范围已变化，请重新读取接入情况。');
      const w=frames.cloud?.contentWindow,access=w?.AppState?.effectiveAccess?.();
      if(!access?.valid||access.roleCode!=='SUPER_ADMIN'||!w.AppState.canMenu('home')||w.AppState.get().enterpriseId!==target.enterpriseId||!Array.isArray(w.CloudCallData?.tenants))return unavailable('原云服务接入情况暂时无法核对。');
      const rows=w.CloudCallData.tenants.filter(t=>t.enterpriseId===target.enterpriseId&&!t.builtIn&&(t.capabilitySet||[]).includes('CLOUD_CONTACT_CENTER'));
      const instance=(w.CloudCallData.instances||[]).find(i=>i.enterpriseId===target.enterpriseId);
      return {known:true,enterpriseId:target.enterpriseId,enterpriseName:instance?.name||target.enterpriseId,total:rows.length,enabled:rows.filter(t=>t.status==='启用').length,disabled:rows.filter(t=>t.status==='停用').length,headquarters:rows.filter(t=>t.organizationScope==='HEADQUARTERS').length,stores:rows.filter(t=>t.organizationScope==='STORE').length};
    }catch(_){return unavailable('云服务接入情况暂时无法可靠读取，请稍后重试。');}
  }
  function canService(tenantId){return DSession.can('F54')&&DSession.serviceTenantIds('service.view').includes(tenantId)&&DSession.allowed('PAGE-2112');}
  function contactExecutionScope(tenantId){
    const c=DSession.context();
    if(!c||c.scope.kind!=='tenant'||c.scope.id!==tenantId||DSession.roleKey(c)==='super')throw Error('只能核对当前实际业务租户的联系范围');
    return c;
  }
  async function prepareContactCoordination(tenantId){
    const authorized=()=>{
      const c=contactExecutionScope(tenantId);
      if(c.account.enabled===false||!c.scope.tenant?.enabled||!['hq_admin','hq_ops','store_admin','store_ops'].includes(DSession.roleKey(c))||!['ai','cloud'].some(kind=>c.scope.tenant.modules?.[kind]===true&&c.scope.grant?.modules?.includes(kind)))throw Error('当前租户联系核对资格已变化');
      return c;
    };
    const before=authorized(),identity=before.account.id+'|'+before.scope.id;
    // A hidden shared read model carries contact facts. Creating it grants no
    // Cloud page, seat, resource or mutation permission and does not navigate.
    const created=!frames.cloud,frame=frames.cloud||create('cloud','');
    try{
      if(!readyKinds.has('cloud'))await new Promise((resolve,reject)=>{
        const done=()=>{clearTimeout(timer);resolve();},timer=setTimeout(()=>{const i=waiters.indexOf(done);if(i>=0)waiters.splice(i,1);reject(Error('共享联系检查尚未就绪，请重试'));},8000);waiters.push(done);
      });
      const current=authorized(),w=frame.contentWindow;
      if(frames.cloud!==frame||identity!==current.account.id+'|'+current.scope.id||w?.DNativeContext?.context?.account.id!==current.account.id||w?.DNativeContext?.context?.scope.id!==tenantId)throw Error('联系核对期间账号或租户已变化，请重新导入');
      if(typeof w.BusinessFlowStore?.contactPolicyRead!=='function'||typeof w.BusinessFlowStore?.contactPolicyStatus!=='function')throw Error('共享联系检查模型尚未就绪，请重试');
      return true;
    }catch(error){
      if(created&&frames.cloud===frame&&!readyKinds.has('cloud')&&frame.hidden&&currentKind!=='cloud'&&!seatLink){frame.remove();delete frames.cloud;}
      throw error;
    }
  }
  function readContactExecutionFacts(tenantId,rawPhone){
    const c=contactExecutionScope(tenantId),phone=String(rawPhone||'').replace(/[\s-]/g,''),facts=[],active=[],seen=new Set(),seenActive=new Set();
    if(!/^(1[3-9]\d{9}|0\d{9,11})$/.test(phone))return {known:false,facts,active,message:'联系号码尚未准确核定'};
    const parse=v=>{const n=window.DListOrder?.parse(v);return typeof n==='number'&&Number.isFinite(n)?n:null;},exact=w=>w?.DNativeContext?.context?.account.id===c.account.id&&w?.DNativeContext?.context?.scope.id===tenantId;
    const number=row=>String(row?.customerPhone||row?.rawPhone||row?.originalPhone||row?.phone||(row?.direction==='呼入'?row?.caller:row?.callee)||'').replace(/[\s-]/g,'');
    const addActive=(id)=>{if(!seenActive.has(id)){seenActive.add(id);active.push({id,tenantId,phone});}};
    function addCall(row,source){
      if(!row||number(row)!==phone||row.direction==='呼入'||row.callType==='呼入'||row.businessFlowRecordId||row.fourNodeRecordId)return;
      const id=row.callId||row.sessionId||row.contactId;if(!id)return;
      const providerId=String(row.providerId||row.supplierId||(source==='AI'?row.platform:'ALI_CTI')||'UNSPECIFIED'),executionScope=String(row.providerAccountId||row.aiAccountId||row.enterpriseId||c.scope.tenant.enterpriseId||tenantId),idType=row.callId?'CALL':row.sessionId?'SESSION':'CONTACT',canonicalId=JSON.stringify([tenantId,source,providerId,executionScope,idType,String(id)]);
      const begun=parse(row.dialedAt||row.ringingAt||row.startedAt||row.startTime),ended=parse(row.endedAt||row.endTime),uncertain=['待确认','提交中','已受理','排队中','结果未知'].includes(row.result||row.status);
      if(ended===null&&(begun!==null||row.queued===true||row.running===true))addActive(source+':'+id);
      if(begun!==null&&(row.actualDialed===true||row.dialed===true||!uncertain)&&!seen.has(canonicalId)){seen.add(canonicalId);facts.push({id:canonicalId,canonicalId,callId:String(id),providerCallId:String(id),providerId,executionScope,tenantId,phone,dialed:true,dialedAt:new Date(begun).toISOString(),source});}
    }
    const cloud=frames.cloud?.contentWindow;
    if(!readyKinds.has('cloud')||!exact(cloud))return {known:false,facts,active,message:'当前租户专业联系目录尚未就绪或范围已变化'};
    if(readyKinds.has('cloud')&&exact(cloud)){
      if(!Array.isArray(cloud.CloudCallData?.calls))return {known:false,facts,active,message:'专业通话目录暂无法完整读取'};
      for(const row of cloud.CloudCallData.calls)if(row.tenantId===tenantId)addCall(row,'CLOUD');
      const workbench=cloud.AgentWorkbench?.current?.();if(workbench?.busy&&workbench.tenant?.tenantId===tenantId&&workbench.call?.direction!=='呼入'&&number(workbench.call)===phone)addActive('WORKBENCH:'+(workbench.call.callId||c.account.id));
      for(const task of cloud.CloudCallData.tasks||[])if(task.tenantId===tenantId&&['执行中','运行中','进行中','running','RUNNING'].includes(task.status)){
        const rows=cloud.CustomerTasks?.taskExecutionCustomers?.(task);
        if(Array.isArray(rows))for(const row of rows)if(number(row)===phone&&!['已完成','已删除','已移除'].includes(row.followup||row.status)&&row.deleted!==true)addActive('CLOUD-TASK:'+task.taskId+':'+(row.id||phone));
      }
    }
    const ai=frames.ai?.contentWindow;
    if(readyKinds.has('ai')&&!exact(ai))return {known:false,facts,active,message:'AI联系目录的账号或租户范围已变化'};
    if(readyKinds.has('ai')&&exact(ai)){
      // Only exact scope identities and complete numbers participate; masked labels are never guessed.
      for(const row of ai.MockCallRecordRows||[])if((row.integrationTenantId||row.tenantId)===tenantId)addCall(row,'AI');
      for(const task of ai.MockSceneList||[])if(task.integrationTenantId===tenantId&&['running','queued','retry','unknown'].includes(task.status))for(const row of ai.MockAssignedData?.[task.id]||[])if(number(row)===phone&&row.deleted!==true&&!['completed','removed','已完成','已移除'].includes(row.state||row.status))addActive('AI-TASK:'+task.id+':'+(row.assignmentId||phone));
    }
    return {known:true,facts,active};
  }
  function readContactCoordination(tenantId,phone){
    try{const c=contactExecutionScope(tenantId),w=frames.cloud?.contentWindow;if(!readyKinds.has('cloud')||w?.DNativeContext?.context?.account.id!==c.account.id||w?.DNativeContext?.context?.scope.id!==tenantId)return {allowed:false,state:'coordination-pending',message:'联系协调目录尚未就绪，请稍后重试'};
      const result=w.BusinessFlowStore?.contactPolicyRead?.(tenantId,phone);if(result?.status!=='success')return {allowed:false,state:'coordination-pending',message:result?.message||'联系协调暂无法核定'};
      const data=result.data;return {allowed:data.allowed===true,occupied:data.occupied===true,state:data.code||'coordination-ready',message:data.message,...(data.nextAvailableAt?{nextAvailableAt:data.nextAvailableAt}:{})};
    }catch(error){return {allowed:false,state:'coordination-pending',message:error.message};}
  }
  function contactCoordinationActive(tenantId){
    try{const c=contactExecutionScope(tenantId),w=frames.cloud?.contentWindow;if(!readyKinds.has('cloud')||w?.DNativeContext?.context?.account.id!==c.account.id||w?.DNativeContext?.context?.scope.id!==tenantId)return {known:false,active:false};const r=w.BusinessFlowStore?.contactPolicyStatus?.(tenantId);if(r?.status!=='success')return {known:false,active:false};if(r.data.constraintsActive===true)return {known:true,active:true};
      const numbers=new Set(),add=row=>{const p=String(row?.customerPhone||row?.rawPhone||row?.originalPhone||row?.phone||(row?.direction==='呼入'?row?.caller:row?.callee)||'').replace(/[\s-]/g,'');if(/^(1[3-9]\d{9}|0\d{9,11})$/.test(p))numbers.add(p);};
      for(const row of w.CloudCallData?.calls||[])if(row.tenantId===tenantId)add(row);const bench=w.AgentWorkbench?.current?.();if(bench?.busy)add(bench.call);
      for(const task of w.CloudCallData?.tasks||[])if(task.tenantId===tenantId&&['执行中','运行中','进行中','running','RUNNING'].includes(task.status))for(const row of w.CustomerTasks?.taskExecutionCustomers?.(task)||[])add(row);
      const ai=frames.ai?.contentWindow;if(readyKinds.has('ai')&&(ai?.DNativeContext?.context?.account.id!==c.account.id||ai?.DNativeContext?.context?.scope.id!==tenantId))return {known:false,active:false};if(readyKinds.has('ai'))for(const task of ai.MockSceneList||[])if(task.integrationTenantId===tenantId&&['running','queued','retry','unknown'].includes(task.status))for(const row of ai.MockAssignedData?.[task.id]||[])add(row);
      for(const p of numbers){const facts=readContactExecutionFacts(tenantId,p);if(facts.known!==true)return {known:false,active:false};if(facts.active.length)return {known:true,active:true};}return {known:true,active:false};
    }catch(_){return {known:false,active:false};}
  }
  // Business arrangement reads a minimal scene projection, independently of tag-maintenance rights.
  function workflowSceneContext(){
    const c=DSession.context();
    const businessEntry=DSession.allowed('PAGE-2204')&&DSession.canWrite('PAGE-2204'),taskEntry=!businessEntry&&typeof DApp!=='undefined'&&DApp.currentPage()==='PAGE-2103'&&DSession.allowed('PAGE-2103')&&DSession.canWrite('PAGE-2103');
    if(!c||c.scope.kind!=='tenant'||DSession.roleKey(c)==='super'||!c.scope.tenant?.enabled||!businessEntry&&!taskEntry||!c.scope.tenant.modules?.ai||!c.scope.grant?.modules?.includes('ai'))throw Error('当前租户或成员没有AI呼叫使用权限');
    return c;
  }
  function currentWorkflowScenes(options={}){
    const c=workflowSceneContext(),w=frames.ai?.contentWindow,identity=c.account.id+'|'+c.scope.id;
    if(!readyKinds.has('ai')||identity!==w?.DNativeContext?.context?.account.id+'|'+w?.DNativeContext?.context?.scope.id)throw Error('当前租户AI场景尚未就绪');
    const review=w.DAIConfigStore?.reviewCurrent();if(!review?.ok)throw Error(review?.reason||'AI场景配置待核');
    const data=w.DAIConfigStore.snapshot(),rawLinks=localStorage.getItem(DCatalog.key),links=rawLinks===null?{version:1,rows:[]}:JSON.parse(rawLinks);
    if(links.version!==1||!Array.isArray(links.rows))throw Error('AI场景分类关联待核');
    const definitions=DUnifiedCategories.definitions,relations=(DSeed.aiSceneRelations||[]).filter(r=>r.tenantId===c.scope.id),out=[],tagData=data.tags||{};
    // Workflow use reads only the current scene's minimal tag facts. It does not
    // grant the caller tag-maintenance rights or expose other tenant contexts.
    const tagContext=(categoryId,supplierId,tenantType,tagSceneId)=>{
      if(!Number.isSafeInteger(review.revision)||review.revision<0||!(tagData.MockTagSuppliers||[]).some(item=>item.id===supplierId&&item.status==='enabled'))return null;
      const key=supplierId+'_'+tenantType+'_'+tagSceneId,local=tagData.MockLocalTagSets?.[tenantType+'_'+tagSceneId],pool=tagData.MockSupplierTagPool?.[supplierId],config=tagData.MockTagConfigs?.[key],mapping=tagData.MockSupplierLocalTagMappings?.[key];
      if(!Array.isArray(local)||!Array.isArray(pool)||!Array.isArray(config?.enabledTagIds)||!mapping||typeof mapping!=='object'||Array.isArray(mapping))return null;
      const tags=local.map(item=>({id:item.id,label:item.name,supplierTagIds:config.enabledTagIds.filter(id=>pool.some(entry=>entry.id===id)&&mapping[id]===item.id)})).filter(item=>item.supplierTagIds.length);
      return tags.length?{categoryId,brandId:c.scope.tenant.brandId,tenantId:c.scope.id,supplierId,tenantType,tagSceneId,revision:review.revision,tags}:null;
    };
    for(const row of data.sceneRows||[]){
      if(row.enabled===false||['disabled','stopped','停用','已停用'].includes(row.status))continue;
      const relation=relations.find(r=>String(r.sceneId)===String(row.id)&&r.executionSceneId===row.sceneId&&r.platform===row.platform&&(!r.professionalTaskId||r.professionalTaskId===String(row.taskId??row.task_id??'')));
      // New configurations carry stable category and tenant IDs. Legacy labels alone are insufficient.
      const own=Array.isArray(row.tenantIds)?row.tenantIds.includes(c.scope.id):
        row.tenantId===c.scope.id||row.integrationTenantId===c.scope.id||!!relation;
      const associated=links.rows.filter(r=>r.tenantId===c.scope.id&&String(r.sceneId)===String(row.id)&&(r.categoryScope||'brand')==='brand'&&r.brandId===c.scope.tenant.brandId);
      if(associated.length>1)throw Error('AI场景存在多个分类关联，请先核对');
      const categoryId=associated[0]?.categoryId||row.unifiedCategoryId||(relation?.categoryId&&definitions.some(d=>d.id===relation.categoryId)?relation.categoryId:relation&&definitions.find(d=>d.tagId===relation.tagSceneId)?.id);
      if(!categoryId||!own||!row.sceneId)continue;
      const supplierId=relation?.supplierId||row.supplierId||'',tagSceneId=relation?.tagSceneId||row.tagSceneId||'',tenantType=relation?.tenantType||row.tenantType||'',context=tagContext(categoryId,supplierId,tenantType,tagSceneId),aiContexts=context?[context]:[];
      const executionConfigurationFingerprint=JSON.stringify({row,categoryId,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,supplierId,tagSceneId,tenantType,association:associated[0]||null});
      const dataImportSource=window.DAISceneImportSource?.mode(row)||'UNKNOWN';
      out.push({dataImportSource,importType:row.importType,sourceConfigurationState:!Object.hasOwn(row,'dataImportSource')&&(row.importType===undefined||row.importType===null||row.importType==='')?'ABSENT':'CONFIGURED',professionalTaskId:String(row.taskId??row.task_id??''),id:String(row.id),sceneId:String(row.id),executionSceneId:row.sceneId,name:row.name,categoryId,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,platform:row.platform,supplierId,tagSceneId,tenantType,enabled:true,updatedAt:row.updatedAt||row.updateTime||'',aiContexts,executionConfigurationFingerprint,configurationFingerprint:JSON.stringify({executionConfigurationFingerprint,aiContexts})});
    }
    return {tenantId:c.scope.id,brandId:c.scope.tenant.brandId,identity,scenes:options.dataImportSource?out.filter(row=>row.dataImportSource===options.dataImportSource):out};
  }
  async function readWorkflowScenes(options={}){
    const c=workflowSceneContext(),identity=c.account.id+'|'+c.scope.id;
    if(!frames.ai)create('ai','');
    if(!readyKinds.has('ai'))await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('AI场景尚未就绪，请重试')),8000);aiWaiters.push(()=>{clearTimeout(timer);resolve();});});
    if(identity!==DSession.context()?.account.id+'|'+DSession.context()?.scope.id)throw Error('操作范围已变化，请重新读取场景');
    return currentWorkflowScenes(options);
  }
  function readAISceneAssociations(requested){
    const current=DSession.context(),territory=current?.scope?.tenant;
    if(current?.scope?.kind!=='tenant'||current.account.id!==requested?.account?.id||current.scope.id!==requested?.scope?.id||
        territory?.enabled!==true||territory.modules?.ai!==true||!territory.brandId||!DSession.allowed('PAGE-2103',current))return [];
    const {tenants}=DOrganization.snapshot(),targets=tenants.filter(tenant=>tenant.brandId===territory.brandId&&
      tenant.enabled===true&&tenant.modules?.ai===true), rows=[];
    const knownPlatforms=new Set(['一知科技','中科金智能','大众通信','电声','冰兰']);
    const text=value=>typeof value==='string'?value.trim():'';
    const encode=value=>encodeURIComponent(String(value));
    for(const owner of targets){
      let stored;
      try {stored=JSON.parse(localStorage.getItem(DSession.prefix+'ai-config:tenant:'+owner.id)||'null');}
      catch (_) {continue;}
      const scenes=stored?.data?.sceneRows;
      if(stored?.schema!==1||!Number.isSafeInteger(stored.revision)||stored.revision<1||!Array.isArray(scenes))continue;
      for(const row of scenes){
        const sceneId=row?.id,providerId=text(row?.sceneId);
        if(!row||row.integrationTenantId!==owner.id||row.brandId&&row.brandId!==territory.brandId||
            !Array.isArray(row.tenantIds)||!row.tenantIds.includes(territory.id)||
            row.enabled===false||row.deleted===true||['disabled','stopped','停用','已停用'].includes(row.status)||
            !knownPlatforms.has(row.platform)||!Number.isSafeInteger(sceneId)||sceneId<1||!providerId||
            !text(row.name)||!text(row.unifiedCategoryId))continue;
        const id=['AI-SCENE-LINK',owner.id,sceneId,row.platform,providerId].map(encode).join(':');
        rows.push({id,name:row.name,platform:row.platform,taskId:providerId,sceneId:String(sceneId),workflowSceneId:String(sceneId),
          integrationTenantId:territory.id,brandId:territory.brandId,unifiedCategoryId:row.unifiedCategoryId,
          source:DAISceneImportSource.label(row),updatedAt:text(row.updatedAt||row.updateTime),
          autoStart:!!(row.autoStartOnAdd||row.autoStart?.enabled||row.autoStart===true||row.startOnAssign||row.running||
            ['running','进行中'].includes(row.status)),
          _sceneAssociationOnly:true,_sceneOwnerTenantId:owner.id});
      }
    }
    return rows;
  }
  // Provider imports below use native tasks only. The strategy list can also
  // reference a committed local scene association without opening provider operations.
  function currentNativeAITasks(w){return typeof w?.DAITaskDirectory?.rows==='function'?w.DAITaskDirectory.rows():w?.MockSceneList;}
  function workflowTaskScenes(scenes,row,platform) {
    const candidates=scenes.filter(scene=>scene.platform===platform);
    const explicitScene=row.workflowSceneId??row.aiSceneId??row.sceneId;
    if(explicitScene!=null&&String(explicitScene)!=='') {
      return {candidates,explicitScene,linked:candidates.filter(scene=>
        scene.sceneId===String(explicitScene)||scene.executionSceneId===String(explicitScene))};
    }
    const remoteIds=[row.task_id,row.taskId,row.uuid,row.taskUuid,row.taskCode]
      .filter(value=>value!=null&&String(value)!=='').map(String);
    return {candidates,explicitScene,linked:candidates.filter(scene=>
      remoteIds.includes(String(scene.executionSceneId))||scene.professionalTaskId&&remoteIds.includes(String(scene.professionalTaskId)))};
  }
  function currentWorkflowTasks(options={}){
    if(options.readOnly===true){
      const c=DSession.context(),w=frames.ai?.contentWindow,taskId=String(options.taskId||''),identity=c?.account.id+'|'+c?.scope.id;
      if(!c||c.scope.kind!=='tenant'||c.account.enabled===false||!c.scope.tenant?.enabled||!c.scope.tenant.modules?.ai||!c.scope.grant.modules?.includes('ai')||!DSession.allowed('PAGE-2103')||!taskId||!readyKinds.has('ai')||w?.DNativeContext?.context?.account.id!==c.account.id||w?.DNativeContext?.context?.scope.id!==c.scope.id)throw Error('当前租户AI任务读取范围已变化。');
      const rows=currentNativeAITasks(w);if(!Array.isArray(rows))throw Error('当前AI任务目录尚未就绪。');
      const matches=rows.filter(row=>String(row.id)===taskId&&row.integrationTenantId===c.scope.id&&row.deleted!==true&&!row._sceneAssociationOnly);
      if(matches.length!==1)throw Error('当前有权AI任务不存在或身份不唯一。');
      const row=matches[0],target={resourceId:taskId,taskId,kind:'TASK',method:'AI',name:row.name||row.taskName||taskId,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,remoteTaskId:String(row.task_id||row.taskId||row.uuid||row.taskUuid||row.taskCode||''),nativeExplicitSceneId:String(row.workflowSceneId??row.aiSceneId??row.sceneId??''),platform:row.platform||'',status:row.status,taskStatusCode:w.Pages?.['scene-list']?.integrationTaskStatus?.(row)?.code??null,dataImportSource:window.DAISceneImportSource?.mode({importType:row.source})||'UNKNOWN',importType:row.source,enabled:row.enabled!==false,readOnly:true};
      return {identity,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,tasks:[target]};
    }
    const c=workflowSceneContext(),directory=currentWorkflowScenes(),w=frames.ai?.contentWindow,forImport=options.forImport===true;
    const scenes=directory.scenes,raw=currentNativeAITasks(w);
    if(!Array.isArray(raw))throw Error('当前租户AI任务目录尚未就绪');
    const tasks=[],seen=new Set();
    for(const row of raw){
      if(!row||row._sceneAssociationOnly||row.integrationTenantId!==c.scope.id||!forImport&&(row.deleted===true||row.enabled===false))continue;
      const taskId=String(row.id??''),platform=String(row.platform||'');
      if(!taskId||!platform||seen.has(taskId))throw Error('AI任务身份重复或缺少平台，请先核对任务目录');
      seen.add(taskId);
      // The existing task page owns the supplier status mappings, including
      // unknown raw statuses. A legacy display label cannot override them.
      const status=w.Pages?.['scene-list']?.integrationTaskStatus?.(row);
      if(!forImport){if(!status||!Number.isSafeInteger(status.code))continue;if(![1,3,6].includes(status.code))continue;if(row.autoStartOnAdd||row.autoStart||row.startOnAssign||row.running)continue;}
      const {candidates,explicitScene,linked}=workflowTaskScenes(scenes,row,platform);
      if(forImport){
        const source=window.DAISceneImportSource?.mode({importType:row.source})||'UNKNOWN';
        let reason='';
        if(row.deleted===true||row.enabled===false)reason='当前AI任务已删除或停用，不能接收新名单';
        else if(!status||!Number.isSafeInteger(status.code))reason='当前AI任务状态待核，请先在任务详情核对后导入';
        else if([4,5,12].includes(status.code))reason='当前AI任务已终止、完成或归档，不能接收新名单';
        else if(!['MANUAL','AUTO'].includes(source))reason='当前AI任务的手工或接口导入方式待核，请先核对任务配置';
        else if(row.autoStartOnAdd||row.autoStart||row.startOnAssign)reason='当前任务新增名单会自动启动，需先核对导入与执行配置';
        else if(explicitScene!=null&&String(explicitScene)!==''&&linked.length!==1||linked.length>1)reason='当前AI任务关联场景缺失或不唯一，请先核对准确任务关联';
        const linkedScene=linked.length===1?linked[0]:null,categoryId=row.unifiedCategoryId||row.categoryId||linkedScene?.categoryId||'';
        const basis={taskId,remoteTaskId:String(row.task_id||row.taskId||row.uuid||row.taskUuid||row.taskCode||''),platform,status:row.status,taskStatusCode:status?.code??null,taskStatus:row.taskStatus??null,remoteStatus:row.remoteStatus??null,statusType:row.statusType??null,dataImportSource:source,importType:row.source,sceneId:linkedScene?.sceneId||'',categoryId,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,revision:row.revision??row._revision??null,updatedAt:row.updatedAt||row.updateTime||'',autoStart:!!(row.autoStartOnAdd||row.autoStart||row.startOnAssign),importEligibility:{known:true,allowed:!reason,reason}};
        tasks.push({...basis,resourceId:taskId,kind:'TASK',method:'AI',name:row.name||row.taskName||taskId,enabled:row.enabled!==false&&row.deleted!==true,configurationFingerprint:JSON.stringify(basis)});continue;
      }
      if(explicitScene!=null&&String(explicitScene)!==''&&linked.length!==1)continue;
      if(linked.length>1)throw Error('AI任务对应多个场景，请先核对任务关联');
      const linkedScene=linked[0],categoryId=row.unifiedCategoryId||row.categoryId||linkedScene?.categoryId||'';
      if(!candidates.some(scene=>(!categoryId||scene.categoryId===categoryId)&&(!linkedScene||scene.sceneId===linkedScene.sceneId)))continue;
      const basis={taskId,dataImportSource:window.DAISceneImportSource?.mode({importType:row.source})||'UNKNOWN',importType:row.source,remoteTaskId:String(row.task_id||row.taskId||row.uuid||row.taskUuid||row.taskCode||''),platform,status:row.status,taskStatusCode:status.code,taskStatus:row.taskStatus??null,remoteStatus:row.remoteStatus??null,statusType:row.statusType??null,sceneId:linkedScene?.sceneId||'',categoryId,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,revision:row.revision??row._revision??null,updatedAt:row.updatedAt||row.updateTime||'',autoStart:!!(row.autoStartOnAdd||row.autoStart||row.startOnAssign)};
      tasks.push({...basis,resourceId:taskId,kind:'TASK',method:'AI',name:row.name||row.taskName||taskId,enabled:true,configurationFingerprint:JSON.stringify(basis)});
    }
    return {identity:directory.identity,tenantId:c.scope.id,brandId:c.scope.tenant.brandId,tasks};
  }
  async function readWorkflowTasks(){await readWorkflowScenes();return currentWorkflowTasks();}

  // Nurture strategies select an existing task. This projection never starts calls or imports customers.
  const outboundTaskKinds=new Map([
    ['AI 外呼',{module:'ai',pages:['PAGE-2103']}],
    ['预外呼',{module:'cloud',pages:['PAGE-2205','PAGE-2225']}]
  ]);
  const outboundLoads=new Map();
  const outboundAIStates=new Set([1,3,6]);
  const outboundPredictiveStates=new Set(['待分配客户','待启动','已暂停']);
  function outboundScopeKey(context){
    if(context?.scope?.kind!=='tenant'||context.account?.enabled===false||context.scope.tenant?.enabled!==true||
        !context.account?.id||!context.scope.id||!context.scope.tenant.brandId||!context.scope.tenant.enterpriseId)return '';
    return JSON.stringify([context.account.id,context.scope.id,context.scope.tenant.brandId,String(context.scope.tenant.enterpriseId)]);
  }
  function outboundModuleContext(context,kind){
    const current=DSession.context(),key=outboundScopeKey(current);
    if(!kind||!key||key!==outboundScopeKey(context)||!DSession.roleKey(current)||
        !current.scope.tenant.modules?.[kind.module]||!current.scope.grant.modules?.includes(kind.module)||
        !kind.pages.some(id=>DSession.allowed(id,current)))return null;
    return {current,key};
  }
  function outboundTaskContext(context,kind){
    const scope=outboundModuleContext(context,kind);
    return scope&&!DSession.isPlatformContext(scope.current)?scope:null;
  }
  function deliveryTagContext(context){
    const scope=outboundModuleContext(context,deliveryAIKind);
    if(!scope||!DSession.isPlatformContext(scope.current))return scope;
    // Platform administrators configure delivery within an explicitly selected, authorized tenant.
    const current=scope.current;
    return DSession.isGlobalAdministrator(current)&&DSession.platformAuthority(current)?.tenantIds?.includes(current.scope.id)?scope:null;
  }
  function outboundTaskRow(row,id,current){
    return {id,name:String(row.name||row.taskName||id),tenantId:current.scope.id,brandId:current.scope.tenant.brandId};
  }
  function outboundAIRows(w,current){
    const rows=currentNativeAITasks(w),statusOf=w.Pages?.['scene-list']?.integrationTaskStatus;
    if(!Array.isArray(rows)||typeof statusOf!=='function')throw Error('当前租户 AI 外呼任务目录待核对。');
    const owned=rows.filter(row=>row?.integrationTenantId===current.scope.id&&(!row.brandId||row.brandId===current.scope.tenant.brandId));
    const identities=new Set();
    let scenes=[];
    try { scenes=currentWorkflowScenes().scenes; } catch(_) { /* Task remains usable without inferred supplier scope. */ }
    return owned.flatMap(row=>{
      const id=String(row.id??'').trim();
      if(!id||identities.has(id))throw Error('当前租户 AI 外呼任务标识待核对。');
      identities.add(id);
      if(row.enabled===false||row.deleted===true||row.displayOnly||row.autoStartOnAdd||row.autoStart||row.startOnAssign||
          !row._sceneAssociationOnly&&!outboundAIStates.has(statusOf(row)?.code))return [];
      const {linked}=workflowTaskScenes(scenes,row,String(row.platform||''));
      const supplierId=row.supplierId || (linked.length===1 ? linked[0].supplierId : '');
      return [{...outboundTaskRow(row,id,current),...(supplierId?{supplierId}:{}),...(row._sceneAssociationOnly?
        {sceneAssociation:true,providerReference:row.taskId,platform:row.platform}:{})}];
    });
  }
  function outboundPredictiveRows(w,current){
    const {tasks,predictiveTasks,callPlans}=w.CloudCallData||{},runtime=w.AppState;
    if(!Array.isArray(tasks)||!Array.isArray(predictiveTasks)||!Array.isArray(callPlans)||typeof runtime?.authorizeObject!=='function'){
      throw Error('当前租户预外呼任务目录待核对。');
    }
    const rows=new Map(),scoped=row=>row?.tenantId===current.scope.id&&String(row.enterpriseId)===String(current.scope.tenant.enterpriseId);
    for(const row of [...tasks,...predictiveTasks]){
      if(!scoped(row)||row.callType!=='预外呼'||runtime.authorizeObject('',row)!==true||
          [row.brandId,row.unifiedCategoryBrandId].some(brand=>brand&&brand!==current.scope.tenant.brandId))continue;
      const id=String(row.taskId??'').trim();
      if(!id)throw Error('当前租户预外呼任务标识待核对。');
      const plan=row.executionConfig||row.planSnapshot||callPlans.find(item=>scoped(item)&&item.callPlanId===(row.planId||row.callPlanId));
      const available=outboundPredictiveStates.has(row.status)&&row.deleted!==true&&row.enabled!==false&&!row.isWizardDraft&&
        !row.displayOnly&&!row.autoStartOnAdd&&!row.autoStart&&!row.startOnAssign&&!row.alictiTaskControlPending&&
        !row.alictiTaskUpdatePending&&!row.pendingRequestId&&Number(row.providerStatusCode)!==3&&
        !!plan&&!w.CloudResourceRules?.validatePlan?.(plan,true)&&w.DccRuntime?.guardTaskUpdate?.(row)?.ok!==false;
      const projected=outboundTaskRow(row,id,current),signature=JSON.stringify([projected,!!available,row.status]);
      const prior=rows.get(id);
      if(prior&&prior.signature!==signature)throw Error('当前租户预外呼任务标识或状态不一致，请重新读取。');
      rows.set(id,{projected,available,signature});
    }
    return [...rows.values()].filter(row=>row.available).map(row=>row.projected);
  }
  function listOutboundTasks(context,action){
    const kind=outboundTaskKinds.get(action),scope=outboundTaskContext(context,kind);
    const unavailable=reason=>({status:'unavailable',tasks:[],reason});
    if(!scope)return unavailable('当前账号没有该租户的外呼任务读取权限。');
    const w=frames[kind.module]?.contentWindow;
    if(!readyKinds.has(kind.module)){
      if(outboundLoads.has(scope.key+'|'+kind.module))return {status:'loading',tasks:[],reason:'正在读取当前租户外呼任务。'};
      return unavailable('当前租户外呼任务目录尚未就绪，请稍后重试。');
    }
    if(outboundScopeKey(w?.DNativeContext?.context)!==scope.key)return unavailable('外呼任务目录的租户范围已变化。');
    try{
      const tasks=kind.module==='ai'?outboundAIRows(w,scope.current):outboundPredictiveRows(w,scope.current);
      return {status:'ready',tasks};
    }catch(error){return unavailable(error.message||'外呼任务目录暂无法读取。');}
  }
  function uniqueConditionOptions(entries) {
    const options=new Map();
    for(const entry of entries) {
      const label=typeof entry.label==='string'?entry.label.trim():'';
      if(!label) continue;
      const old=options.get(label);
      const aliases=[...new Set([...(old?.aliases||[]),...(entry.aliases||[])]
        .filter(value=>typeof value==='string'&&value&&value!==label))];
      options.set(label,{value:label,label,...(aliases.length?{aliases}:{})});
    }
    return [...options.values()];
  }
  function outboundConditionProfile(context,action,id) {
    const kind=outboundTaskKinds.get(action),scope=outboundTaskContext(context,kind);
    const unavailable=reason=>({status:'unavailable',reason});
    if(!scope)return unavailable('当前账号没有该租户的外呼任务配置读取权限。');
    const taskId=String(id??'').trim(),w=frames[kind.module]?.contentWindow;
    if(!taskId)return unavailable('请先绑定条件来源的外呼任务。');
    if(!readyKinds.has(kind.module)||outboundScopeKey(w?.DNativeContext?.context)!==scope.key) {
      return unavailable('当前租户外呼任务配置尚未就绪。');
    }
    const current=scope.current,tenant=current.scope.tenant;
    const ai=kind.module==='ai';
    const taskRows=ai?currentNativeAITasks(w):
      [...(w.CloudCallData?.tasks||[]),...(w.CloudCallData?.predictiveTasks||[])];
    if(!Array.isArray(taskRows))return unavailable('外呼任务配置暂无法读取。');
    const scoped=taskRows.filter(row=>row &&
      (ai?String(row.id)===taskId&&row.integrationTenantId===current.scope.id:
        String(row.taskId)===taskId&&row.tenantId===current.scope.id&&row.callType==='预外呼'&&
        String(row.enterpriseId)===String(tenant.enterpriseId)&&w.AppState?.authorizeObject?.('',row)===true) &&
      [row.brandId,row.unifiedCategoryBrandId].every(brand=>!brand||brand===tenant.brandId)&&row.deleted!==true);
    if(!scoped.length||ai&&scoped.length!==1)return unavailable('当前租户未找到唯一可读取的外呼任务。');
    const categoryIds=[...new Set(scoped.map(row=>row.unifiedCategoryId||row.categoryId||
      row.executionConfig?.unifiedCategoryId||row.planSnapshot?.unifiedCategoryId).filter(Boolean))];
    const taskName=outboundTaskRow(scoped[0],taskId,current).name;
    const projection={taskName,fields:{}},fields=projection.fields;
    let categoryId=categoryIds.length===1?categoryIds[0]:'';
    if(ai && (!scoped[0]._sceneAssociationOnly || scoped[0]._sceneOwnerTenantId===current.scope.id)) {
      try {
        const {scenes}=currentWorkflowScenes();
        const {linked}=workflowTaskScenes(scenes,scoped[0],String(scoped[0].platform||''));
        if(linked.length===1) {
          const scene=linked[0];
          categoryId ||= scene.categoryId;
          if(categoryId===scene.categoryId) {
            const tags=uniqueConditionOptions((scene.aiContexts||[]).flatMap(item=>item.tags.map(tag=>({
              label:tag.label,aliases:[tag.id,...tag.supplierTagIds]
            }))));
            if(tags.length)fields['previous.tags']=tags;
            if(scene.supplierId) projection.supplierId=scene.supplierId;
          }
        }
      }catch(_) { /* A partial directory must not invent a task-to-scene or tag mapping. */ }
    }
    const cloud=frames.cloud?.contentWindow;
    if(readyKinds.has('cloud')&&outboundScopeKey(cloud?.DNativeContext?.context)===scope.key) {
      const domain=cloud.DFlowStatusDomains?.find(item=>item.id===(ai?'DCC_LOCAL_LABEL':'TIANRUN_PREDICTIVE_SIP_CAUSE'));
      const statuses=uniqueConditionOptions((domain?.statuses||[]).map(item=>({
        label:item.label,aliases:item.label==='无人接听'?[item.value,'未接听']:[item.value]
      })));
      if(statuses.length)fields['round.callStatus']=statuses;
      if(categoryId) {
        const form=window.DReview21DccFollowupFields;
        try {
          const configured=form?.taskForm({tenant:current.scope.id,categoryId,categoryContext:categoryId},cloud,current);
          const use=new Map([['visitResult','round.result'],['intentLevel','round.intentLevel']]);
          for(const field of configured?.fields||[]) {
            const target=use.get(form.fieldKey(field));
            if(!target||field.enabled===false||field.usage==='IMPORT')continue;
            const values=uniqueConditionOptions((field.options||[]).filter(option=>option.enabled!==false).map(option=>({
              label:option.label,aliases:[option.businessKey,option.id]
            })));
            if(values.length)fields[target]=values;
          }
        }catch(_) { /* No scoped category option catalog is available for the selected task. */ }
      }
    }
    const complete=['round.callStatus','round.result','round.intentLevel','previous.tags'].every(key=>fields[key]?.length);
    return complete?{status:'ready',...projection}:{status:'partial',...projection,
      reason:'该外呼任务的部分条件配置暂不可读取。'};
  }
  function warmOutboundModule(scope,module){
    if(!scope||readyKinds.has(module))return Promise.resolve();
    const key=scope.key+'|'+module;
    if(outboundLoads.has(key))return outboundLoads.get(key);
    const waiting=new Promise(resolve=>{
      if(!frames[module])create(module,'');
      const frame=frames[module],bucket=module==='ai'?aiWaiters:waiters;
      const finish=()=>{clearTimeout(timer);resolve();};
      const timer=setTimeout(()=>{const index=bucket.indexOf(finish);if(index>=0)bucket.splice(index,1);resolve();},8000);
      if(readyKinds.has(module)&&frames[module]===frame)finish();
      else bucket.push(finish);
    }).finally(()=>{if(outboundLoads.get(key)===waiting)outboundLoads.delete(key);});
    outboundLoads.set(key,waiting);
    return waiting;
  }
  function warmOutboundTasks(context,kind){
    return warmOutboundModule(outboundTaskContext(context,kind),kind.module);
  }
  function aiResultDictionary(items,key){
    const intentNames={HIGH:'高意向',MID:'中意向',LOW:'低意向'};
    return (items?.[key] || []).filter(row=>row.status==='启用' && row.code && row.name).sort((a,b)=>a.order-b.order).map(row=>{
      const longName=key==='INTENT_LEVEL' ? intentNames[row.code] : '';
      const label=longName && row.name+'意向'===longName ? longName : row.name;
      return {value:row.code,label,aliases:[...new Set([row.name,label])]};
    });
  }
  function aiDeliveryOptions(context,categoryId) {
    const scope=deliveryTagContext(context);
    const w=frames.ai?.contentWindow, cloud=frames.cloud?.contentWindow;
    if(!scope)return {status:'unavailable',tags:[],centralTags:[],statuses:[],reason:'当前租户没有下发标签读取权限。'};
    const statusDomain=outboundScopeKey(cloud?.DNativeContext?.context)===scope.key &&
      cloud.DFlowStatusDomains?.find(item=>item.id==='DCC_LOCAL_LABEL');
    const statuses=uniqueConditionOptions((statusDomain?.statuses||[]).map(item=>({
      label:item.label,aliases:item.label==='无人接听'?[item.value,'未接听']:[item.value]
    })));
    const empty={tags:[],centralTags:[],statuses,intentLevels:[],leadStatuses:[]};
    if(!categoryId)return {...empty,status:'empty',reason:'请选择下发模板的二级分类。'};
    if(!readyKinds.has('cloud')){
      const loading=outboundLoads.has(scope.key+'|ai-delivery')||outboundLoads.has(scope.key+'|ai')||
        outboundLoads.has(scope.key+'|cloud')||!frames.ai||!frames.cloud;
      return {...empty,status:loading?'loading':'unavailable',reason:loading?'正在读取当前租户的中台标签。':'中台标签或业务分类暂时无法读取。'};
    }
    if(outboundScopeKey(cloud?.DNativeContext?.context)!==scope.key){
      return {...empty,status:'unavailable',reason:'账号或租户范围已变化，请重新打开配置。'};
    }
    const catalog=cloud.DAdapter?.readCatalog?.();
    if(!catalog?.ok||catalog.brandId!==scope.current.scope.tenant.brandId||!Array.isArray(catalog.rows)){
      return {...empty,status:'unavailable',reason:catalog?.message||'当前品牌的业务分类暂时无法读取。'};
    }
    const category=catalog.rows.filter(row=>DUnifiedCategories.canonical(row.id)===DUnifiedCategories.canonical(categoryId));
    if(category.length!==1||category[0].enabled===false){
      return {...empty,status:'empty',reason:'当前二级分类已停用、失效或无法唯一匹配，请核对模板分类。'};
    }
    const dictionary=window.DReview21FoundationDictionary?.read(scope.current.scope.tenant.brandId);
    empty.intentLevels=aiResultDictionary(dictionary?.items,'INTENT_LEVEL');
    empty.leadStatuses=aiResultDictionary(dictionary?.items,'INITIAL_LEAD_STATUS');
    if(!readyKinds.has('ai')||outboundScopeKey(w?.DNativeContext?.context)!==scope.key){
      return {...empty,status:'loading',reason:'中台标签尚未就绪。'};
    }
    const current=w.DAIConfigStore?.readSavedTags?.();
    if(!current?.ok)return {...empty,status:'unavailable',reason:current?.reason||'AI 标签配置暂时无法读取。'};
    const data=current.tags;
    const organization=scope.current.scope.tenant.organization;
    const tenantType=organization==='门店'?'store':organization==='总部'?'headquarters':'';
    if(!tenantType)return {...empty,status:'unavailable',reason:'当前租户类型暂时无法核对。'};
    const sceneId=DUnifiedCategories.tagId(category[0].id);
    const localTags=data.MockLocalTagSets?.[tenantType+'_'+sceneId];
    const centralTags=(Array.isArray(localTags)?localTags:[])
      .filter(tag=>tag?.id&&tag.name&&tag.status!=='disabled')
      .sort((a,b)=>Number(a.sort||0)-Number(b.sort||0))
      .map(tag=>({value:tag.id,label:tag.name,...(tag.localCode?{code:tag.localCode}:{})}));
    const centralTagIds=new Set(centralTags.map(tag=>tag.value));
    const tags=(data.MockTagSuppliers||[]).filter(supplier=>supplier.status==='enabled').flatMap(supplier=>{
      const key=supplier.id+'_'+tenantType+'_'+sceneId;
      const chosen=data.MockTagConfigs?.[key]?.enabledTagIds;
      const pool=data.MockSupplierTagPool?.[supplier.id];
      const mappings=data.MockSupplierLocalTagMappings?.[key]||{};
      if(!Array.isArray(chosen)||!Array.isArray(pool))return [];
      return pool.filter(tag=>chosen.includes(tag.id)&&tag.status!=='disabled'&&tag.name).map(tag=>{
        const centralTagId=Object.hasOwn(mappings,tag.id)?mappings[tag.id]:'';
        return {
          value:supplier.id+':'+tag.id,label:supplier.name+' · '+tag.name,
          supplierId:supplier.id,tagName:tag.name,tagId:tag.id,
          aliases:[tag.id,tag.platformTagId,tag.name].filter(value=>value!==null&&value!==undefined&&String(value)).map(String),
          ...(centralTagIds.has(centralTagId)?{centralTagId}:{})
        };
      });
    });
    return {...empty,status:centralTags.length?'ready':'empty',tags,centralTags,tenantType,sceneId,
      ...(centralTags.length?{}:{reason:'当前租户类型「'+organization+'」的「'+category[0].label+'」暂无中台标签，请在「AI 标签配置」核对。'})};
  }
  function readAiDeliveryOptions(context,categoryId){
    try{return aiDeliveryOptions(context,categoryId);}
    catch(_){return {status:'unavailable',tags:[],centralTags:[],statuses:[],reason:'当前租户的中台标签暂时无法读取。'};}
  }
  window.DSkynetOutboundTargets=Object.freeze({
    aiDeliveryOptions:readAiDeliveryOptions,
    async loadAiDeliveryOptions(context=DSession.context(),categoryId){
      const scope=deliveryTagContext(context);
      if(scope){
        const key=scope.key+'|ai-delivery';
        if(!outboundLoads.has(key)){
          const waiting=Promise.allSettled([warmOutboundModule(scope,deliveryAIKind.module),prepareIntegration()])
            .finally(()=>{if(outboundLoads.get(key)===waiting)outboundLoads.delete(key);});
          outboundLoads.set(key,waiting);
        }
        await outboundLoads.get(key);
      }
      return readAiDeliveryOptions(context,categoryId);
    },
    async load(context=DSession.context()){
      await Promise.allSettled([...outboundTaskKinds.values()].map(kind=>warmOutboundTasks(context,kind)));
      return Object.fromEntries([...outboundTaskKinds.keys()].map(action=>[action,listOutboundTasks(context,action)]));
    },
    list:listOutboundTasks,
    conditionProfile(context,action,id){
      try{return outboundConditionProfile(context,action,id);}
      catch(_){return {status:'unavailable',reason:'外呼任务条件配置暂无法读取。'};}
    },
    resolve(context,action,id){
      const listed=listOutboundTasks(context,action);
      if(listed.status!=='ready')return {status:'unavailable',reason:listed.reason};
      const task=listed.tasks.find(row=>row.id===String(id??'').trim());
      return task?{status:'available',task}:{status:'missing',reason:'所选外呼任务在当前租户未找到或已不可用。'};
    }
  });
  // Task imports share the existing business ledger; these bridges never append a supplier list.
  const importClone=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
  function taskBusinessAccess(spec={},write=true){
    DOrganization.load();const c=DSession.context(),page=DApp.currentPage(),kind=spec.method==='AI'?'ai':spec.method==='PREDICTIVE'?'cloud':'';
    const pages=kind==='ai'?['PAGE-2103']:['PAGE-2205','PAGE-2225'];
    if(!kind||!c||c.scope.kind!=='tenant'||c.account.enabled===false||!c.scope.tenant?.enabled||!pages.includes(page)||!DSession.allowed(page)||write&&!DSession.canWrite(page)||!c.scope.tenant.modules?.[kind]||!c.scope.grant.modules?.includes(kind)||write&&DSession.roleKey(c)==='super')throw Error('当前任务入口、模块或导入权限已变化，请重新打开。');
    return {context:c,identity:c.account.id+'|'+c.scope.id,page,kind};
  }
  async function readTaskImportDirectory(spec={}){
    try{
      const before=taskBusinessAccess(spec,true);await prepareIntegration();if(spec.method==='AI')await readWorkflowScenes();
      const now=taskBusinessAccess(spec,true),w=frames.cloud?.contentWindow;
      if(before.identity!==now.identity||before.page!==now.page||now.context.scope.grant.role!=='admin'||!DSession.can('F24')||w?.DNativeContext?.context?.account.id!==now.context.account.id||w?.DNativeContext?.context?.scope.id!==now.context.scope.id)throw Error('任务目录读取期间范围或导入权限已变化。');
      let tasks=[];
      if(spec.method==='AI')tasks=currentWorkflowTasks({forImport:true}).tasks.map(row=>({method:'AI',taskId:row.taskId,name:row.name,importChannel:row.dataImportSource==='MANUAL'?'MANUAL':row.dataImportSource==='AUTO'?'API':'UNKNOWN',configurationReady:!!row.sceneId&&!!row.categoryId,disabledReason:row.importEligibility?.allowed===true?'':row.importEligibility?.reason||'任务导入资格待核'}));
      else{
        const rows=(w.CloudCallData?.tasks||[]).concat(w.CloudCallData?.predictiveTasks||[]),seen=new Map();
        for(const row of rows){if(row?.callType!=='预外呼'||row.isWizardDraft||row.status==='已删除'||row.tenantId!==now.context.scope.id||String(row.enterpriseId)!==String(now.context.scope.tenant.enterpriseId)||w.AppState?.authorizeObject?.('',row)!==true)continue;
          const id=String(row.taskId||'');if(!id)throw Error('预外呼任务身份待核。');
          const item={method:'PREDICTIVE',taskId:id,name:row.name||id,importChannel:row.dccImportSource==='api'?'API':'MANUAL',configurationReady:typeof(row.unifiedCategoryId??row.categoryId)==='string'&&!!String(row.unifiedCategoryId??row.categoryId).trim(),disabledReason:w.CloudTaskWorkspace?.customerImportReason?.(row)||''};
          const prior=seen.get(id);if(prior&&JSON.stringify(prior)!==JSON.stringify(item))throw Error('预外呼任务身份不唯一，请先核对。');seen.set(id,item);
        }tasks=[...seen.values()];
      }
      tasks.sort((a,b)=>Number(!!a.disabledReason)-Number(!!b.disabledReason)||Number(b.configurationReady)-Number(a.configurationReady));
      return {status:'success',data:{tasks,tenantId:now.context.scope.id,identity:now.identity}};
    }catch(error){return {status:'failed',message:error.message||'任务目录暂不可读取，请重试。'};}
  }
  async function openTaskImportConfiguration(spec={}){
    try{
      const before=taskBusinessAccess(spec,true);if(spec.method!=='AI')throw Error('请从当前预外呼任务的编辑配置维护分类。');
      if(!DSession.allowed('PAGE-2110')||!DSession.canWrite('PAGE-2110'))throw Error('当前没有任务关联配置权限，请联系有权管理员。');
      await readWorkflowScenes();const now=taskBusinessAccess(spec,true);if(before.identity!==now.identity||before.page!==now.page)throw Error('维护范围已变化，请重新打开。');
      const task=currentWorkflowTasks({forImport:true}).tasks.find(row=>String(row.taskId)===String(spec.taskId));if(!task)throw Error('当前任务身份已变化，请重新读取。');
      return DApp.openPage('PAGE-2110',{nativeOptions:{taskId:String(spec.taskId),sceneId:task.sceneId||''}})!==false;
    }catch(error){DUI.toast(error.message||'请在AI业务场景中维护当前任务的准确关联。','warning');return false;}
  }
  async function taskBusinessCall(name,spec,extra,write=true){
    try{
      const before=taskBusinessAccess(spec,write),input=importClone(spec);
      await prepareIntegration();
      const w=frames.cloud?.contentWindow;
      if(input.method==='AI'&&write)await readWorkflowScenes(); // Task import prepares its own scoped directory, independently of startable resources.
      const now=taskBusinessAccess(input,write);
      if(before.identity!==now.identity||before.page!==now.page||w?.DNativeContext?.context?.account.id!==now.context.account.id||w?.DNativeContext?.context?.scope.id!==now.context.scope.id)throw Error('读取期间账号、租户或任务入口已变化，本次未提交。');
      if(typeof w.BusinessFlowStore?.[name]!=='function')throw Error('统一业务导入暂未就绪，请重新打开。');
      const result=input.method==='AI'&&w.DTaskBusinessAccess?w.DTaskBusinessAccess.invoke(name,input,importClone(extra),write):w.BusinessFlowStore[name](input,importClone(extra));
      if(name==='taskImportContext'&&result?.status!=='success'){
        let target;
        if(input.method==='AI')target=currentWorkflowTasks({readOnly:true,taskId:String(input.taskId)}).tasks[0];
        else target=(w.CloudCallData?.tasks||[]).concat(w.CloudCallData?.predictiveTasks||[]).find(row=>String(row.taskId)===String(input.taskId)&&row.tenantId===now.context.scope.id&&String(row.enterpriseId)===String(now.context.scope.tenant.enterpriseId)&&w.AppState?.authorizeObject?.('',row)===true);
        if(target)return importClone({...result,data:{taskName:target.name||target.taskName||String(input.taskId),taskId:String(input.taskId),method:input.method}});
      }
      return importClone(result);
    }catch(error){return {status:'failed',message:error.message||'统一业务导入暂时无法核对。'};}
  }
  async function reconcileTaskImport(requestId,spec){
    try{
      const before=taskBusinessAccess(spec,true);await prepareIntegration();const now=taskBusinessAccess(spec,true);
      if(before.identity!==now.identity||before.page!==now.page)throw Error('核对期间范围已变化，请回原入口核对。');
      const w=frames.cloud.contentWindow,input={...importClone(spec),requestId};
      return importClone(input.method==='AI'&&w.DTaskBusinessAccess?w.DTaskBusinessAccess.invoke('reconcileTaskImport',input,undefined,true):w.BusinessFlowStore.reconcileTaskImport(requestId,importClone(spec)));
    }catch(error){return {status:'failed',message:error.message};}
  }
  async function readSceneImportFields(categoryId){
    try{
      const before=DSession.context(),identity=before?.account.id+'|'+before?.scope.id;
      if(before?.scope.kind!=='tenant'||DApp.currentPage()!=='PAGE-2110'||!DSession.allowed('PAGE-2110'))throw Error('当前没有本租户AI场景配置读取权限。');
      await prepareIntegration();const c=DSession.context(),w=frames.cloud?.contentWindow;
      if(identity!==c?.account.id+'|'+c?.scope.id||DApp.currentPage()!=='PAGE-2110'||!DSession.allowed('PAGE-2110')||w?.DNativeContext?.context?.account.id!==c.account.id||w?.DNativeContext?.context?.scope.id!==c.scope.id)throw Error('使用范围已变化，请重新读取分类字段。');
      return currentSceneImportFields(categoryId);
    }catch(error){return {ok:false,message:error.message};}
  }
  function currentSceneImportFields(categoryId){
    try{
      const c=DSession.context(),w=frames.cloud?.contentWindow;
      if(c?.scope.kind!=='tenant'||DApp.currentPage()!=='PAGE-2110'||!DSession.allowed('PAGE-2110')||!readyKinds.has('cloud')||w?.DNativeContext?.context?.account.id!==c.account.id||w?.DNativeContext?.context?.scope.id!==c.scope.id)throw Error('当前分类字段读取范围已变化。');
      const result=w.DAdapter.readSceneImportContext(categoryId);if(result.status!=='success')throw Error(result.message||'分类字段无法读取。');
      const data=result.data;return {ok:true,categoryId:data.categoryId,fields:[{key:'code',id:'code',label:data.codeLabel||'业务编码',type:'text',required:true},...importClone(data.importSchema||data.fields||[])],version:data.version};
    }catch(error){return {ok:false,message:error.message};}
  }
  function reviewAIImportParameters(spec,fields,values,customValues){
    try{
      const c=workflowSceneContext(),w=frames.ai?.contentWindow,scenes=currentWorkflowScenes().scenes;
      const scene=scenes.find(row=>row.sceneId===String(spec.aiSceneId||''));
      if(!scene||scene.categoryId!==spec.categoryId||scene.tenantId!==c.scope.id)throw Error('AI参数映射与当前场景或分类不一致。');
      const proof=w.DAIConfigStore.reviewCurrent();if(!proof.ok)throw Error(proof.reason||'AI场景配置待核。');
      const rows=w.DAIConfigStore.snapshot().sceneRows.filter(row=>String(row.id)===scene.sceneId);
      if(rows.length!==1||!w.DAIImportFieldMapping)throw Error('场景参数定义无法唯一核对。');
      let source=window.DAISceneImportSource?.mode(rows[0])||'UNKNOWN',sourceResolution=null;
      const absent=!Object.hasOwn(rows[0],'dataImportSource')&&(rows[0].importType===undefined||rows[0].importType===null||rows[0].importType==='');
      if(source==='UNKNOWN'&&absent&&spec.handlingMode!=='TEMPLATE'&&spec.taskId){
        const tasks=currentWorkflowTasks({forImport:true}).tasks,task=tasks.find(item=>String(item.taskId)===String(spec.taskId));
        const sameRemote=task?.remoteTaskId&&[scene.professionalTaskId,scene.executionSceneId].filter(Boolean).includes(String(task.remoteTaskId));
        if(task?.importEligibility?.allowed===true&&task.sceneId===scene.sceneId&&sameRemote&&['MANUAL','AUTO'].includes(task.dataImportSource)){source=task.dataImportSource;sourceResolution={authority:'TASK_SOURCE',taskId:task.taskId,sceneId:scene.sceneId,remoteTaskId:task.remoteTaskId,configurationFingerprint:task.configurationFingerprint};}
      }
      if(!['MANUAL','AUTO'].includes(spec.dataImportSource)||source!==spec.dataImportSource||!sourceResolution&&scene.dataImportSource!==source)throw Error('AI场景传入方式已变化或待修正，请重新选择。');
      if(spec.importChannel&&spec.handlingMode!=='TEMPLATE'&&source!==(spec.importChannel==='MANUAL'?'MANUAL':spec.importChannel==='API'?'AUTO':'UNKNOWN'))throw Error('任务导入入口与场景的手工或接口配置不匹配。');
      const result=w.DAIImportFieldMapping.review({scene:rows[0],categoryId:spec.categoryId,fields:importClone(fields),values:importClone(values),customValues:importClone(customValues)});
      return importClone({...result,...(result.ok?{fingerprint:JSON.stringify([scene.executionConfigurationFingerprint,result.fingerprint,...(sourceResolution?[sourceResolution]:[])]),...(sourceResolution?{sourceResolution}:{})}:{})});
    }catch(error){return {ok:false,message:error.message};}
  }
  function aiHistoryPageAllowed(){
    const id=DApp.currentPage();
    return id==='PAGE-2203'&&DSession.allowed(id);
  }
  function customerProfileAccess(){
    const c=DSession.context();
    if(c?.scope.kind!=='tenant'||!c.scope.tenant?.enabled||!aiHistoryPageAllowed())throw Error('当前AI记录的查看范围已变化，请重新进入。');
    const aiModule=c.scope.tenant.modules?.ai===true&&c.scope.grant.modules?.includes('ai')===true;
    const callsAllowed=aiModule&&DSession.allowed('PAGE-2108'),followupsAllowed=aiModule&&DSession.allowed('PAGE-2109');
    const identity=JSON.stringify([c.account.id,c.scope.id,c.scope.tenant.enterpriseId,c.scope.tenant.brandId||'',c.scope.grant,callsAllowed,followupsAllowed]);
    return {context:c,identity,aiAllowed:callsAllowed||followupsAllowed,callsAllowed,followupsAllowed};
  }
  function currentCustomerProfileAI(){
    try{
      const before=customerProfileAccess();
      if(!before.aiAllowed)return {status:'success',data:{authorized:false,rows:[],issues:[]},scopeToken:before.identity};
      const w=frames.ai?.contentWindow,o=w?.DNativeContext?.context;
      if(!w||!readyKinds.has('ai'))return {status:'unknown',message:'AI记录正在读取。',scopeToken:before.identity};
      if(o?.account.id!==before.context.account.id||o?.scope.kind!=='tenant'||o?.scope.id!==before.context.scope.id||String(o.scope.tenant?.enterpriseId||'')!==String(before.context.scope.tenant.enterpriseId||'')||String(o.scope.tenant?.brandId||'')!==String(before.context.scope.tenant.brandId||'')||JSON.stringify(o.scope.grant)!==JSON.stringify(before.context.scope.grant))throw Error('AI记录的当前租户绑定已变化，请刷新后重试。');
      if(typeof w.DCustomerProfileAI?.read!=='function')throw Error('AI客户记录读取模块尚未就绪，请刷新原型。');
      const result=w.DCustomerProfileAI.read(),after=customerProfileAccess();
      if(before.identity!==after.identity||!after.aiAllowed)throw Error('读取期间客户档案权限或范围已变化。');
      if(result?.status==='failed'&&result.code==='PROFILE_AI_FORBIDDEN')return {status:'success',data:{authorized:false,rows:[],issues:[]},scopeToken:before.identity};
      if(result?.status!=='success')return importClone({...result,scopeToken:before.identity});
      if(!Array.isArray(result.data?.rows))throw Error('AI客户来源没有返回可靠记录结构。');
      if(result.data.rows.some(row=>!['AI_NATIVE','AI_FOLLOWUP'].includes(row?.sourceRef?.kind)||row.tenantId!==after.context.scope.id||String(row.enterpriseId)!==String(after.context.scope.tenant.enterpriseId)||row.sourceRef.tenantId!==after.context.scope.id||String(row.sourceRef.enterpriseId)!==String(after.context.scope.tenant.enterpriseId)))throw Error('AI来源身份或客户范围无法核定，请重新读取。');
      const permitted=kind=>kind==='AI_NATIVE'?after.callsAllowed:kind==='AI_FOLLOWUP'?after.followupsAllowed:false;
      const rows=result.data.authorized===false?[]:result.data.rows.filter(row=>permitted(row?.sourceRef?.kind));
      const issues=(Array.isArray(result.data.issues)?result.data.issues:[]).filter(issue=>!issue?.sourceRef||permitted(issue.sourceRef.kind));
      return importClone({...result,scopeToken:before.identity,data:{...result.data,authorized:result.data.authorized!==false,rows,issues}});
    }catch(error){return {status:'failed',code:'CONTEXT_CHANGED',message:error.message||'AI记录暂时无法读取。'};}
  }
  async function readCustomerProfileAI(){
    try{
      const before=customerProfileAccess();if(!before.aiAllowed)return {status:'success',data:{authorized:false,rows:[],issues:[]},scopeToken:before.identity};
      if(!frames.ai)create('ai','');
      if(!readyKinds.has('ai'))await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('AI历史记录读取超时，请重试。')),8000);aiWaiters.push(()=>{clearTimeout(timer);resolve();});});
      const after=customerProfileAccess();if(before.identity!==after.identity||!after.aiAllowed)throw Error('读取期间客户档案权限或范围已变化。');
      return currentCustomerProfileAI();
    }catch(error){return {status:'failed',code:'CONTEXT_CHANGED',message:error.message||'AI记录暂时无法读取。'};}
  }
  async function openCustomerProfileAI(reference){
    try{
      const before=customerProfileAccess();if(!before.aiAllowed)throw Error('当前没有该AI通话记录的读取权限。');
      const loaded=await readCustomerProfileAI();if(loaded.status!=='success'||loaded.data?.authorized!==true)throw Error(loaded.message||'AI原始记录尚无法核对。');
      const after=customerProfileAccess();if(before.identity!==after.identity||!after.aiAllowed)throw Error('打开期间使用范围已变化。');
      const referenceKey=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
      if(loaded.data.rows.filter(row=>referenceKey(row.sourceRef)===referenceKey(reference)).length!==1)throw Error('原AI来源已变化、不可见或无法唯一核定，请刷新档案。');
      const w=frames.ai?.contentWindow;if(typeof w?.DCustomerProfileAI?.resolve!=='function')throw Error('AI原记录定位模块尚未就绪。');
      const resolved=w.DCustomerProfileAI.resolve(importClone(reference)),native=resolved?.nativeReference||resolved?.data?.nativeReference;
      if(resolved?.status!=='success'||!native)throw Error(resolved?.message||'当前来源记录无法唯一定位。');
      const expectedPage=reference?.kind==='AI_FOLLOWUP'?'PAGE-2109':reference?.kind==='AI_NATIVE'?'PAGE-2108':'';
      if(!expectedPage||(native.pageId||expectedPage)!==expectedPage||!DSession.allowed(expectedPage))throw Error('原AI记录来源或读取权限已变化。');
      if(before.identity!==customerProfileAccess().identity)throw Error('原通话读取权限已变化。');
      if(expectedPage==='PAGE-2109')return DApp.openPage('PAGE-2109',{nativeOptions:{sourceCustomerProfileRef:importClone(reference)}})!==false;
      const id=native.id||native.sessionId,platform=native.platform;if(typeof id!=='string'||!id||typeof platform!=='string'||!platform)throw Error('原通话准确身份尚未核定。');
      if(id!==reference.sessionId||platform!==reference.platform)throw Error('原通话定位与客户档案来源不一致，请重新读取。');
      return DApp.openPage('PAGE-2108',{nativeOptions:{sourceCallRef:{id,platform}}})!==false;
    }catch(error){DUI.toast(error.message||'当前AI原始记录不可读取。','warning');return false;}
  }
  function profileHistoryStamp(value){
    return frames.cloud?.contentWindow?.CustomerProfile?.stamp?.(value) ?? -Infinity;
  }
  function profileSavedVisitFields(visit){
    const details=visit.details&&typeof visit.details==='object'&&!Array.isArray(visit.details)?visit.details:{};
    const snapshot=Array.isArray(visit.detailFields)?visit.detailFields.filter(field=>
      Array.isArray(field)&&typeof field[0]==='string'&&field[0]&&typeof field[1]==='string'&&field[1]):[];
    const core={contactStatus:visit.contact,visitResult:visit.result,visitDesc:visit.note,nextVisitTime:visit.nextAt};
    const labels={contactStatus:'接触状态',visitResult:'回访结果',visitDesc:'回访描述',nextVisitTime:'下次回访时间',
      intentLevel:'意向级别',intentCar:'意向车系',intentStore:'意向门店'};
    const definitions=snapshot.length?snapshot:Object.keys(details).map(key=>[key,labels[key]||key]);
    const seen=new Set();
    return [...definitions,...Object.keys(core).map(key=>[key,labels[key]])].flatMap(([key,label])=>{
      if(seen.has(key))return [];
      seen.add(key);
      const value=Object.hasOwn(details,key)?details[key]:core[key];
      return value==null||value===''||Array.isArray(value)&&!value.length?[]:[[label,value]];
    });
  }
  function profileTaskHistory(state,record,includeFields=false,enterpriseId=record.enterpriseId,aiOptions={}){
    const saved=Array.isArray(record.followupHistory)?record.followupHistory:[];
    const seen=new Set();
    const visits=saved.slice().reverse().filter(visit=>{
      if(!visit||typeof visit!=='object'||visit.draft||visit.isDraft||visit.saved===false||['draft','草稿'].includes(visit.status)||
         (visit.taskId&&String(visit.taskId)!==String(record.taskId))||
         (visit.tenant&&visit.tenant!==record.tenant)||(visit.brandId&&visit.brandId!==record.brandId)||
         (visit.enterpriseId&&enterpriseId&&String(visit.enterpriseId)!==String(enterpriseId)))return false;
      const id=visit.visitId||visit.id;
      if(!id)return true;
      const key=JSON.stringify([visit.roundId||'',String(id)]);
      if(seen.has(key))return false;
      seen.add(key);return true;
    });
    return visits.map(visit=>({
      result:visit.result||'',note:visit.note||'',at:[visit.at,visit.date].find(value=>profileHistoryStamp(value)!==-Infinity)??'',
      by:visit.operatorName||state.seats.find(seat=>seat.tenant===record.tenant&&seat.id===visit.seat)?.name||'',
      roundId:visit.roundId||'',roundNumber:visit.roundNumber,method:visit.callMode||visit.callType||'',
      ...(includeFields?{summaryFields:window.DCustomerFollowupSummary.read(record,visit),
        aiSummary:window.DCustomerFollowupSummary.readAI(record,visit,aiOptions),fields:profileSavedVisitFields(visit)}:{})
    })).sort((a,b)=>profileHistoryStamp(b.at)-profileHistoryStamp(a.at));
  }
  function profileLinkedReceipts(record,receipts){
    return receipts.filter(receipt=>receipt?.tenant===record.tenant&&receipt.brandId===record.brandId&&
      receipt.taskId===record.taskId&&String(receipt.recordId)===String(record.id||record.taskId));
  }
  function profileDispatchTargets(delivery,ledgerRows){
    const saved=Array.isArray(delivery.targets)&&delivery.targets.length?delivery.targets:
      delivery.target?[delivery.target]:[];
    const key=target=>target?.id?JSON.stringify([target.type||'',target.id]):'';
    if(!saved.length)return ledgerRows.length?ledgerRows:[{}];
    return saved.map(target=>{
      const targetKey=key(target);
      const matches=targetKey?ledgerRows.filter(row=>key(row.target)===targetKey):[];
      return matches.length===1?{...matches[0],target:{...target,...matches[0].target}}:{target};
    });
  }
  function profileDispatchRecords(record,delivery,tenantId,ledger,ownTask,receipts,uniqueSendTime){
    const service=window.DSkynetDeliveryRecords;
    const exact=ledger.filter(row=>row.senderTenantId===tenantId&&row.taskId===record.taskId&&
      row.roundId===delivery.roundId&&row.sentAt===delivery.sentAt);
    const own=ownTask&&!exact.length&&delivery.roundId===record.skynet?.roundId&&
      delivery.sentAt===record.skynet?.delivery?.sentAt?
      service?.forResponsibleSeat?.(record.taskId,delivery.roundId)?.rows||[]:[];
    const targets=profileDispatchTargets(delivery,exact.length?exact:own);
    const onlyTarget=targets.length===1;
    const fields=values=>values&&typeof values==='object'&&!Array.isArray(values)?Object.entries(values):[];
    const savedLeads=Array.isArray(delivery.leads)?delivery.leads:[];
    return targets.map(row=>{
      const match=row.target?.storeMatch;
      const selectedStores=row.selectedStores || (row.target && service?.targetStoreDetails?.(delivery,row.target));
      const describeStores=list=>list.map(s=>s.name && s.name!==s.code?s.name+'（'+s.code+'）':s.code).join('、');
      const store=selectedStores ? describeStores(selectedStores) : row.storeName||match?.storeName||delivery.directStore?.name||(!onlyTarget?'':delivery.storeMatch?.storeName||'');
      const name=row.target?.label||row.target?.name||(onlyTarget?delivery.targetLabel:'')||store||row.target?.id||'目标未记录';
      const status=row.status&&row.target&&service?.statusLabel?service.statusLabel(row):'已下发 · 回执待核';
      const storeCode=row.storeCode||match?.storeCode;
      const storesForLead=lead=>(selectedStores || []).filter(s=>(lead.storeCodes || [lead.storeId]).includes(s.code));
      const payloads=savedLeads.filter(lead=>selectedStores ? storesForLead(lead).length :
        row.target?.type==='externalSystem'&&onlyTarget||storeCode&&lead.storeId===storeCode||row.target?.id&&lead.storeId===row.target.id)
        .map(lead=>({leadCode:lead.localLeadCode||lead.sourceLeadCode||'',store:selectedStores?describeStores(storesForLead(lead)):lead.storeName||lead.storeId||'',
          fields:fields(lead.mappedFields)}));
      if(!savedLeads.length&&row.target?.type==='internalTenant') {
        const seen=new Set();
        for(const receipt of receipts) {
          const sent=receipt.leadDelivery;
          const mapped=fields(sent?.mappedFields);
          if(sent?.status!=='已下发'||sent.sentAt!==delivery.sentAt||!Array.isArray(sent.receiverTenantIds)||
             !sent.receiverTenantIds.includes(row.target.id)||!mapped.length)continue;
          const plan=receipt.deliveryPlan;
          const sameSend=plan?.status==='已下发'&&plan.sentAt===sent.sentAt;
          if((sent.taskId&&sent.taskId!==delivery.taskId)||(sent.roundId&&sent.roundId!==delivery.roundId)||
             (sameSend&&(plan.taskId!==delivery.taskId||plan.roundId!==delivery.roundId))||
             (!sent.roundId&&!sameSend&&!uniqueSendTime))continue;
          const lead={leadCode:receipt.localLeadCode||receipt.sourceLeadCode||receipt.originalKey||'',
            store:sent.storeName||store,fields:mapped};
          const key=JSON.stringify([receipt.sourceApplicationId,lead]);
          if(seen.has(key))continue;
          seen.add(key);payloads.push(lead);
        }
      }
      return {roundId:delivery.roundId,at:delivery.sentAt,target:name,store,
        mode:row.modeLabel||delivery.modeLabel||'',template:row.templateName||delivery.templateName||'',
        templateVersion:row.templateVersion||delivery.templateVersion||'',
        status,requestId:row.requestId||'',receiptId:row.receiptId||'',payloads,
        fields:savedLeads.length||payloads.length||!onlyTarget?[]:fields(delivery.mappedFields)};
    });
  }
  function profileTaskDeliveries(record,tenantId,ledger,ownTask,receipts=[]){
    const sends=new Map();
    const current=record.skynet?.delivery;
    const candidates=receipts.map(receipt=>receipt.deliveryPlan);
    if(current?.roundId===record.skynet?.roundId)candidates.push(current);
    for(const delivery of candidates) {
      if(delivery?.status!=='已下发'||!delivery.roundId||delivery.taskId!==record.taskId||
         profileHistoryStamp(delivery.sentAt)===-Infinity)continue;
      sends.set(JSON.stringify([delivery.roundId,delivery.sentAt]),delivery);
    }
    const counts=new Map();
    for(const {sentAt} of sends.values())counts.set(sentAt,(counts.get(sentAt)||0)+1);
    return [...sends.values()].sort((a,b)=>profileHistoryStamp(b.sentAt)-profileHistoryStamp(a.sentAt))
      .flatMap(delivery=>profileDispatchRecords(record,delivery,tenantId,ledger,ownTask,receipts,counts.get(delivery.sentAt)===1));
  }
  function currentCustomerProfileWork(){
    try{
      const access=customerProfileAccess(),c=access.context;
      const tenantId=c.scope.id,enterpriseId=String(c.scope.tenant.enterpriseId||''),brandId=c.scope.tenant.brandId;
      const review=window.DReview21,operations=window.DReview21Operations;
      const own=review?.canUseWorkbench(c)&&DSession.allowed('PAGE-2202',c);
      const admin=operations?.canView(c);
      const assignments=admin&&DSession.allowed('PAGE-21008',c);
      const kinds=own||assignments?['NURTURE_TASK']:[];
      if(!kinds.length)return {status:'not-applicable',data:{rows:[],kinds}};
      const state=review?.state({reload:true});
      if(!enterpriseId||!brandId||state?.tenant!==tenantId||!Array.isArray(state.records)||!review.isLatest(state))
        return {status:'loading',data:{rows:[],kinds}};

      const native=frames.cloud?.contentWindow;
      const currentScope=outboundScopeKey(c);
      const sameNative=Boolean(currentScope&&outboundScopeKey(native?.DNativeContext?.context)===currentScope);
      const nativeCalls=sameNative&&access.callsAllowed ?
        (native.CloudCallData?.calls || []).filter(row=>native.AppState?.authorizeObject?.('',row)===true) : [];
      const statusDomain=sameNative&&native.DFlowStatusDomains?.find(item=>item.id==='DCC_LOCAL_LABEL');
      const dictionary=access.callsAllowed&&window.DReview21FoundationDictionary?.read(brandId);
      const aiOptions={allowed:access.callsAllowed,enterpriseId,stamp:profileHistoryStamp,
        calls:access.callsAllowed?[...(state.callRecords || []),...(state.qualityCallAttempts || []),...nativeCalls]:[],
        intentLevels:aiResultDictionary(dictionary?.items,'INTENT_LEVEL'),
        statuses:statusDomain?.statuses || [],
        normalizeStatus:sameNative?native.DFlowNormalizeStatus:undefined};
      const rows=[];
      const ledger=assignments&&window.DSkynetDeliveryRecords?.canView('sent')?
        window.DSkynetDeliveryRecords.list('sent').rows||[]:[];
      const scopedSeats=(state.seats||[]).filter(seat=>seat.tenant===tenantId&&(!seat.brandId||seat.brandId===brandId));
      const boundSeats=own?scopedSeats.filter(seat=>seat.id===state.seatId&&seat.accountId===c.account.id&&
        seat.enabled===true&&seat.bindingState==='已关联'):[];
      const seatName=id=>scopedSeats.find(seat=>seat.id===id)?.name||'';
      const records=state.records.filter(record=>record?.tenant===tenantId&&record.taskId&&
        (!record.enterpriseId||String(record.enterpriseId)===enterpriseId)&&
        (record.skynet?record.brandId===brandId:!record.brandId||record.brandId===brandId));
      const taskCounts=new Map();
      for(const record of records)taskCounts.set(record.taskId,(taskCounts.get(record.taskId)||0)+1);
      for(const record of records) {
        if(!record.phone||taskCounts.get(record.taskId)!==1)continue;
        const ownTask=boundSeats.length===1&&record.ownerId===boundSeats[0].id;
        if(!ownTask&&!assignments)continue;
        const history=profileTaskHistory(state,record,true,enterpriseId,aiOptions);
        const taskAt=[record.createdAt,record.skynet?.internalHandoff?.taskCreatedAt,record.receivedAt]
          .find(value=>profileHistoryStamp(value)!==-Infinity)??'';
        const kind='NURTURE_TASK',recordId=String(record.id||record.taskId),taskId=String(record.taskId);
        const receipts=profileLinkedReceipts(record,state.skynetReceipts||[]);
        const deliveries=profileTaskDeliveries(record,tenantId,ledger,ownTask,receipts);
        const delivery=record.skynet?.delivery;
        const pendingStates=['待下发','待下发审核','下发待确认','下发待核对'];
        const pending=delivery?.taskId===record.taskId&&delivery.roundId===record.skynet?.roundId&&pendingStates.includes(delivery.status)?
          delivery.status:pendingStates.includes(record.taskStatus)?record.taskStatus:'';
        const version=record.skynet?.assignmentRuleVersion;
        rows.push({
          kind,recordId,code:taskId,
          relatedCode:record.originalKey||'',tenantId,enterpriseId,phone:record.phone,name:record.name||'',
          profileIntakes:receipts.map(row=>({batchId:row.importBatchId||'',externalLead:row.originalKey||'',receivedAt:row.receivedAt||'',
            sourceApplication:row.sourceApplicationId==='MANUAL-BATCH'?'手工导入':row.source||row.sourceApplicationId||''})),
          sourceApplication:record.sourceApplicationId==='MANUAL-BATCH'?'手工导入':record.source||record.sourceApplicationId||'',
          sourceReceivedAt:record.receivedAt||'',
          category:record.category||'',owner:seatName(record.ownerId),
          status:record.taskStatus||'',
          taskAt,history,deliveries,deliveryStatus:pending||(deliveries.length?'已下发':'未记录'),
          assignmentRule:[record.skynet?.assignmentRuleName||record.skynet?.assignmentRuleId,
            version?'v'+String(version).replace(/^v/i,''):''].filter(Boolean).join(' '),
          nextAt:record.nextAt||'',updatedAt:record.updatedAt||history[0]?.at||taskAt||record.assignedOn||'',
          sourceRef:{kind,recordId,taskId,tenantId,enterpriseId}
        });
      }
      if(customerProfileAccess().identity!==access.identity)throw Error('读取期间客户档案范围已变化。');
      rows.sort((a,b)=>profileHistoryStamp(b.taskAt)-profileHistoryStamp(a.taskAt));
      return importClone({status:'success',data:{rows,kinds}});
    }catch(error){return {status:'failed',message:error.message||'培育任务暂时无法读取。'};}
  }
  function readCustomerProfileTask(reference){
    try{
      const {context:c}=customerProfileAccess();
      const tenantId=c.scope.id,enterpriseId=String(c.scope.tenant.enterpriseId||'');
      if(reference?.kind!=='NURTURE_TASK'||reference.tenantId!==tenantId||reference.enterpriseId!==enterpriseId)
        throw Error('当前培育任务来源已变化，请刷新档案。');
      const current=currentCustomerProfileWork();
      const matches=current.data?.rows.filter(row=>row.kind==='NURTURE_TASK'&&row.recordId===reference.recordId&&row.code===reference.taskId);
      if(!['success','partial'].includes(current.status)||matches?.length!==1)
        throw Error('当前培育任务已不在有权范围，请刷新档案。');

      const state=DReview21.state();
      if(state?.tenant!==tenantId||!DReview21.isLatest(state))throw Error('培育任务资料已更新，请刷新页面后重试。');
      const records=state.records.filter(row=>row.tenant===tenantId&&String(row.id||row.taskId)===reference.recordId&&String(row.taskId)===reference.taskId);
      if(records.length!==1)throw Error('当前培育任务无法唯一定位，请刷新档案。');
      const [record]=records;
      const {history,deliveries}=matches[0];
      const fields=DReview21Operations.taskDetailFields(state,record,record.ownerId);
      fields.push(['外呼方式',record.requiredMode],['下次回访',record.nextAt?.replace('T',' ')||'未安排'],
        ['下发进展',matches[0].deliveryStatus]);
      return importClone({ok:true,data:{fields,history,deliveries}});
    }catch(error){return {ok:false,message:error.message||'当前培育任务无法打开。'};}
  }
  function customerProfileFilters(adapter,frame){
    const filters=adapter.getFilters();if(DApp.currentPage()!=='PAGE-2203')return filters;
    const state=frame.contentWindow.Pages?.['customer-directory']?.captureNavigationState?.()?.customerProfileState;
    if(state&&typeof state==='object')filters.customerProfileState=Object.fromEntries(['scope','keyword','page','customerId','sourceFilter'].filter(key=>['string','number'].includes(typeof state[key])).map(key=>[key,state[key]]));
    return filters;
  }
  async function prepareSeatCapabilities(){const c=DSession.context();if(!c||!c.scope.tenant?.modules.cloud||!c.scope.grant.modules?.includes('cloud')||!DSession.roleKey(c))return false;await prepareIntegration();return DSession.boundSeat();}
  DSession.setSeatResolver(c=>{const w=frames.cloud?.contentWindow,o=w?.DNativeContext?.context;if(!readyKinds.has('cloud')||!o||o.account.id!==c.account.id||o.scope.id!==c.scope.id)return false;return w.DProductionAccess?.boundSeat()===true;});
  if(window.DOrganization){DOrganization.setReferenceResolver(referenceStatus);DOrganization.setIntegrationResolver(integration);}
  DSession.setPageAvailability((id)=>{const target=map[id],frame=target&&frames[target.kind];if(id==='PAGE-2220'&&window.Pages?.[id])return true;if(target?.kind==='cloud'&&!['PAGE-2006','PAGE-2223','PAGE-2228'].includes(id)&&frame&&readyKinds.has('cloud'))return frame.contentWindow.RouteRuntime?.canRoute(target.route)!==false;return true;});
  window.DModuleHost={setTemplateEditorFullscreen,isReady:kind=>readyKinds.has(kind),isActive:kind=>currentKind===kind||kind==='cloud'&&!!seatLink,isSeatLinkActive:()=>!!seatLink,supports:id=>!!map[id],open,hide,ready(kind,source){if(!frames[kind]||source&&frames[kind].contentWindow!==source)return false;readyKinds.add(kind);if(kind==='ai')aiWaiters.splice(0).forEach(resolve=>resolve());if(kind==='cloud')waiters.splice(0).forEach(resolve=>resolve());if(kind==='cloud'&&seatLink){frames.cloud.contentWindow.DAdapter.openSeatLink(seatLink.accountId,seatLink.tenantId);return;}const item=pending[kind];if(item&&frames[kind])frames[kind].contentWindow.DAdapter.navigate(item.route,{preserveFilters:true,...item.filters,...item.options});DApp.recheckNavigation();},
    openInline(kind,route,slot,options={}){if(kind!=='ai'||route!=='scene-block'||!DContactPolicy.canSpecial(DContactPolicy.specialScope()))return false;hide();inlineSlot=slot;currentKind=kind;pending[kind]={id:'PAGE-2007',route,options};const frame=frames[kind]||create(kind,route);frame.classList.add('d-native-inline');const host=document.getElementById('page-host');host.scrollTop=0;const top=slot.getBoundingClientRect().top-host.getBoundingClientRect().top;frame.style.top=top+'px';frame.style.height='calc(100% - '+(top+16)+'px)';frame.hidden=false;if(readyKinds.has(kind))frame.contentWindow.DAdapter.navigate(route,options);return true;},
    prepareIntegration,currentIntakeApplications,manageExternalApplications,prepareContactCoordination,prepareSeatCapabilities,aiHistoryPageAllowed,readCustomerProfileAI,currentCustomerProfileAI,openCustomerProfileAI,currentCustomerProfileWork,readCustomerProfileTask,readAccountSeatSummaries,readCloudTenantSummary,readWorkflowScenes,currentWorkflowScenes,readAISceneAssociations,readWorkflowTasks,currentWorkflowTasks,readSceneImportFields,currentSceneImportFields,reviewAIImportParameters,unpackCloudStorage,
    taskImportContext:spec=>taskBusinessCall('taskImportContext',spec),previewTaskImport:input=>taskBusinessCall('previewTaskImport',input),importTaskRecords:(input,options)=>taskBusinessCall('importTaskRecords',input,options),taskImportRecords:spec=>taskBusinessCall('taskImportRecords',spec,undefined,false),taskRosterRecords:spec=>taskBusinessCall('taskRosterRecords',spec,undefined,false),readTaskImportDirectory,openTaskImportConfiguration,reconcileTaskImport,
    readContactExecutionFacts,readContactCoordination,contactCoordinationActive,canService,openService(tenantId){if(!canService(tenantId))return DUI.toast('没有此租户的AI服务管理权限。');return DApp.openPage('PAGE-2112',{nativeOptions:{serviceTenantId:tenantId}});},
    currentCatalog(options){if(!readyKinds.has('cloud'))throw Error('分类目录未就绪');return frames.cloud.contentWindow.DAdapter.readCatalog(options);},
    currentAIConfiguration(){if(!readyKinds.has('ai'))throw Error('AI配置未就绪');return frames.ai.contentWindow.DUnifiedAI.configuration();},
    async readAIConfiguration(){const c=DSession.context(),identity=c?.account.id+'|'+c?.scope.id;if(!DSession.allowed('PAGE-2111'))throw Error('没有AI标签配置权限');if(!frames.ai)create('ai','');if(!readyKinds.has('ai'))await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('AI标签配置尚未就绪')),8000);aiWaiters.push(()=>{clearTimeout(timer);resolve();});});if(identity!==DSession.context()?.account.id+'|'+DSession.context()?.scope.id)throw Error('范围已变化');return frames.ai.contentWindow.DUnifiedAI.configuration();},
    async readCatalog(options){await prepareIntegration();return frames.cloud.contentWindow.DAdapter.readCatalog(options);},
    openSeatLink(accountId,tenantId){const c=DSession.context(),target=DOrganization.snapshot().accounts.find(a=>a.id===accountId)?.memberships.find(m=>m.tenantId===tenantId);if(!target||!['admin','operator','seat'].includes(target.role)){DUI.toast('请先为成员设置管理员或运营角色，再关联坐席。');return false;}if(!DOrganization.permission('seat.link',tenantId)||c.scope.kind!=='tenant'||c.scope.id!==tenantId){DUI.toast('请在有权业务租户中维护坐席关联。');return false;}seatLink={accountId,tenantId};const frame=frames.cloud||create('cloud','agent-maintenance');frame.classList.add('d-seat-link');frame.hidden=false;if(readyKinds.has('cloud'))frame.contentWindow.DAdapter.openSeatLink(accountId,tenantId);return true;},
    finishRevokedCall(){const frame=frames.cloud;if(!frame||!readyKinds.has('cloud'))return false;const ok=frame.contentWindow.DAdapter.restrictToCurrentCall?.();if(ok){hide();currentKind='cloud';frame.hidden=false;document.getElementById('app').hidden=true;}return !!ok;},
    closeSeatLink(){const frame=frames.cloud;if(frame){frame.classList.remove('d-seat-link');frame.hidden=currentKind!=='cloud';}seatLink=null;DApp.recheckNavigation();},
    beforeLeave(next,proceed){if(seatLink){DUI.toast('请先完成或关闭坐席关联窗口。');return;}const frame=frames[currentKind];if(!frame||!readyKinds.has(currentKind)){proceed();return;}
      const taskImportGuard=frame.contentWindow.DTaskBusinessImport?.guard?.();
      if(taskImportGuard?.isDirty()){DApp.setDraftGuard(taskImportGuard);proceed();return;}
      const adapter=frame.contentWindow.DAdapter;
      adapter.beforeLeave(next,()=>{try{DApp.saveFilters(customerProfileFilters(adapter,frame));proceed();}catch(error){DUI.toast(error.message);}});
    },dispose(){setTemplateEditorFullscreen(false);Object.values(frames).forEach(frame=>frame.remove());Object.keys(frames).forEach(k=>delete frames[k]);readyKinds.clear();outboundLoads.clear();currentKind='';pending={};seatLink=null;inlineSlot=null;}
  };
})();
