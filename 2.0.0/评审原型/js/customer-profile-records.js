(() => {
  'use strict';
  const cloud = window.DNativeModules?.cloud;
  if (!cloud?.html) return;

  const edits = [
    [
      '.customer-profile-detail .platform-table td:nth-child(9){white-space:nowrap}',
      `.customer-profile-detail .platform-table td:nth-child(9){white-space:nowrap}
      .customer-profile-nurture-list,.customer-profile-visit-list{list-style:none;margin:0;padding:0}
      .customer-profile-nurture-list{display:grid;gap:12px}
      .customer-profile-task{min-width:0;padding:14px;border:1px solid #e4eaf1;border-radius:8px}
      .customer-profile-task-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
      .customer-profile-task-head h4{margin:0;overflow-wrap:anywhere}
      .customer-profile-task-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(128px,100%),1fr));gap:8px 12px;margin:12px 0}
      .customer-profile-task-meta dt{font-size:12px;color:#52647d}.customer-profile-task-meta dd{margin:3px 0 0;overflow-wrap:anywhere}
      .customer-profile-task h5{margin:0;font-size:13px}
      .customer-profile-visit-list .customer-profile-followup{padding:8px 0;overflow-wrap:anywhere}
      .customer-profile-visit-list .customer-profile-followup:last-child{border-bottom:0;padding-bottom:0}
      .customer-profile-visit-list .customer-profile-followup small{display:block;margin-top:3px}
      .customer-profile-page .profile-cell-detail{display:block;margin-top:4px;color:#5d6b82;font-size:12px;white-space:normal}
      .customer-profile-detail .profile-overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:0 0 12px}
      .customer-profile-detail .profile-overview > div{padding:12px 14px;border:1px solid #e4eaf1;border-radius:8px;background:#f8fafc}
      .customer-profile-detail .profile-overview dt{font-size:12px;color:#52647d}
      .customer-profile-detail .profile-overview dd{margin:4px 0 0;font-size:17px;font-weight:600}
      .customer-directory-detail [data-profile-basics]{padding:12px 14px;margin-bottom:12px;border:1px solid #e4eaf1;border-radius:8px;background:#f8fafc}
      .customer-directory-detail [data-profile-basics] h4{margin:0;font-size:14px}
      .customer-directory-detail [data-profile-basics] dl{margin-bottom:0}`
    ],
    [
      "aiFollowups:[],calls:[],imports:[],updatedAt:'',lastContactAt:'',legacyCustomerIds:[]",
      "aiFollowups:[],calls:[],imports:[],workspaceRecords:[],updatedAt:'',lastContactAt:'',legacyCustomerIds:[]"
    ],
    [
      '    // Collapse only explicitly linked native/business mirrors in the same customer.',
      `    for(const row of sourceRows(input.workspace,'培育任务记录','rows')){
      if(row?.kind!=='NURTURE_TASK'||!text(row.recordId)||
         row.tenantId!==context.tenantId||row.enterpriseId!==context.enterpriseId)continue;
      const customer=get(row.tenantId,row.enterpriseId,row.phone,row.name);
      if(!customer||customer.workspaceRecords.some(item=>item.kind===row.kind&&item.recordId===row.recordId))continue;
      customer.workspaceRecords.push(clone(row));
      source(customer,row.kind);
    }
    // Collapse only explicitly linked native/business mirrors in the same customer.`
    ],
    [
      '...customer.businesses.map(b=>b.updatedAt)]);',
      '...customer.businesses.map(b=>b.updatedAt),...customer.workspaceRecords.map(r=>r.updatedAt)]);'
    ],
    [
      'c.imports.length||c.legacyCustomerIds.length).sort',
      'c.imports.length||c.legacyCustomerIds.length||c.workspaceRecords.length).sort'
    ],
    [
      "const labels={BUSINESS:'统一业务',AI:'AI原记录',CLOUD:'云呼叫记录',DCC:'预外呼任务记录'};",
      "const labels={BUSINESS:'统一业务',AI:'AI原记录',CLOUD:'云呼叫记录',DCC:'预外呼任务记录',NURTURE_TASK:'培育任务'};"
    ],
    [
      "    const result=M.aggregate({context:context(),scopeToken:scope,native,business,ai,tenants:services.tenants()});\n    return {...result,sourcesResolved:[native,business,ai].every(source=>['success','forbidden','not-applicable'].includes(source?.status))};",
      `    const workspace=typeof bridge?.currentCustomerProfileWork==='function'
      ?read(()=>bridge.currentCustomerProfileWork(),'培育任务记录')
      :{status:'not-applicable'};
    const result=M.aggregate({context:context(),scopeToken:scope,native,business,ai,workspace,tenants:services.tenants()});
    return {...result,workKinds:workspace.data?.kinds||[],
      sourcesResolved:[native,business,ai,workspace].every(source=>['success','forbidden','not-applicable'].includes(source?.status))};`
    ],
    [
      "'CLOUD','DCC','BUSINESS'].includes(saved.sourceFilter)",
      "'CLOUD','DCC','BUSINESS','NURTURE_TASK'].includes(saved.sourceFilter)"
    ],
    [
      "...customer.businesses.map(b=>b.businessCode)].join(' ')",
      "...customer.businesses.map(b=>b.businessCode),...customer.workspaceRecords.flatMap(row=>[row.code,row.relatedCode])].join(' ')"
    ],
    [
      "ui.pageHeader('客户档案','按客户统一查看AI、预外呼、人工联系与业务跟进；各来源事实和权限分别保留。',action('刷新','reload'))",
      "ui.pageHeader('客户档案','按客户号码查看有权的联系和培育记录。',action('刷新','reload'))"
    ],
    [
      "['CLOUD','原云呼叫'],['DCC','原预外呼任务']].map(([v,l])",
      "['CLOUD','原云呼叫'],['DCC','原预外呼任务'],...result.workKinds.map(kind=>[kind,labels[kind]])].map(([v,l])"
    ],
    [
      'placeholder="称呼、完整号码或业务编码"></label><label class="field"><span>联系来源 / 方式</span><select id="customer-profile-source">',
      'placeholder="称呼、完整号码或记录编号"></label><label class="field"><span>记录来源</span><select id="customer-profile-source">'
    ],
    [
      "{key:'businessCount',label:'关联业务'}",
      "{key:'businessCount',label:'统一业务'}"
    ],
    [
      "[['关联业务',customer.businessCount],['业务跟进段'",
      "[['统一业务',customer.businessCount],['业务跟进段'"
    ],
    [
      "function sourceButtons(customerId,refs){return [...new Map(refs.filter(Boolean).map(ref=>[sourceKey(ref),ref])).values()].map(ref=>action(ref.kind==='BUSINESS_CALL'?'查看业务通话':ref.kind==='BUSINESS_FOLLOWUP'?'查看当时快照':ref.kind==='BUSINESS'?'打开业务':ref.kind==='NATIVE_CUSTOMER'?'查看原始联系资料':ref.kind==='AI_FOLLOWUP'?'原AI回访':'查看原来源','openSource',[customerId,sourceKey(ref)])).join('');}",
      `const sourceLabels={
    BUSINESS:'打开业务',BUSINESS_CALL:'查看业务通话',BUSINESS_FOLLOWUP:'查看当时快照',
    NATIVE_CUSTOMER:'查看联系资料',NATIVE_CALL:'通话详情',DCC_CALL:'通话详情',
    DCC_IMPORT:'导入详情',AI_NATIVE:'AI通话详情',AI_FOLLOWUP:'原AI回访',NURTURE_TASK:'查看任务'
  };
  function sourceButtons(customerId,refs){
    const supported=refs.filter(ref=>ref&&Object.hasOwn(sourceLabels,ref.kind));
    return [...new Map(supported.map(ref=>[sourceKey(ref),ref])).values()]
      .map(ref=>action(sourceLabels[ref.kind],'openSource',[customerId,sourceKey(ref)])).join('');
  }

  function workspaceMarkup(customer,result){
    if(!result.workKinds.includes('NURTURE_TASK'))return '';
    const tasks=customer.workspaceRecords.filter(row=>row.kind==='NURTURE_TASK');
    const groups=tasks.map(task=>{
      const fields=[['任务创建时间',time(task.taskAt)],['任务状态',task.status],['业务分类',task.category],
        ['线索编号',task.relatedCode],['跟进坐席',task.owner],['下次回访',task.nextAt?time(task.nextAt):'']];
      const history=task.history||[];
      const visits=history.map(visit=>'<li class="customer-profile-followup" data-profile-visit>'+
        '<strong>'+esc(visit.result||'回访结果未记录')+'</strong><small>'+visitMeta(visit)+'</small>'+
        (visit.note?'<p>'+esc(visit.note)+'</p>':'')+'</li>').join('');
      return '<li class="customer-profile-task" data-profile-task="'+esc(task.code)+'">'+
        '<div class="customer-profile-task-head"><h4>任务 '+esc(task.code)+'</h4>'+sourceButtons(customer.id,[task.sourceRef])+'</div>'+
        '<dl class="customer-profile-task-meta">'+fields.filter(([,value])=>value).map(([label,value])=>
          '<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+
        '<h5>回访记录（'+history.length+'）</h5>'+(visits?'<ol class="customer-profile-visit-list">'+visits+'</ol>':
          '<p class="field-hint">暂无回访记录。</p>')+'</li>';
    }).join('');
    return '<section class="customer-profile-section" data-profile-work="nurture"><h3>培育历程</h3>'+
      (groups?'<ol class="customer-profile-nurture-list">'+groups+'</ol>':'<p class="field-hint">暂无此号码的培育任务。</p>')+'</section>';
  }

  function visitMeta(visit){
    const round=visit.roundNumber>0?'第 '+visit.roundNumber+' 轮':visit.roundId?'轮次 '+visit.roundId:'';
    return esc([time(visit.at,'回访时间未记录'),round,visit.method,visit.by].filter(Boolean).join(' · '));
  }

  function taskDetailGrid(fields){
    return '<dl class="detail-grid">'+fields.map(([label,value])=>{
      const text=Array.isArray(value)?value.join('、'):value;
      return '<dt>'+esc(label)+'</dt><dd>'+esc(text==null||text===''?'—':text).replaceAll('\\n','<br>')+'</dd>';
    }).join('')+'</dl>';
  }

  function openTaskDetail(ref){
    const result=host()?.readCustomerProfileTask?.(clone(ref));
    if(!result?.ok){root.showToast?.(result?.message||'当前培育任务无法打开。','warning');return false;}
    const {fields,history,deliveries=[]}=result.data,id='customer-profile-nurture-task';
    const visits=history.length?history.map(visit=>'<article class="customer-profile-followup">'+
      '<strong>'+esc(visit.result||'回访结果未记录')+'</strong> <small>'+visitMeta(visit)+'</small>'+
      taskDetailGrid(visit.fields.filter(([,value])=>value!=null&&value!==''&&(!Array.isArray(value)||value.length)))+'</article>').join(''):
      '<p class="field-hint">暂无回访记录。</p>';
    ui.openLayer(id,'<div class="layer-header"><h2>培育任务详情</h2></div>'+
      '<div class="layer-body">'+ui.detailSection('任务信息',taskDetailGrid(fields))+
      ui.detailSection('回访记录（'+history.length+'）',visits)+ui.detailSection('下发记录（'+deliveries.length+'）',deliveries.length?'<ol class="customer-profile-visit-list">'+taskDeliveryRecords(deliveries)+'</ol>':'<p class="field-hint">暂无实际下发记录。</p>')+'</div>'+
      '<div class="layer-footer"><button type="button" class="btn" data-close-task>关闭</button></div>');
    root.document.querySelector('#'+id+' [data-close-task]').onclick=()=>ui.closeLayer(id);
    return true;
  }`
    ],
    [
      ",{key:'sourceRef',label:'操作',render:ref=>sourceButtons(customer.id,[ref])}],customer.imports",
      ",...(customer.imports.some(row=>row.sourceRef?.kind==='DCC_IMPORT')?[{key:'sourceRef',label:'操作',render:ref=>ref?.kind==='DCC_IMPORT'?sourceButtons(customer.id,[ref]):'—'}]:[])],customer.imports"
    ],
    [
      "+'</div><p class=\"field-hint\">从“原始联系资料”查看业务信息、导入详情或再次联系。</p>':'')+business+followups+aiFollowupMarkup(customer)+calls+imports",
      "+'</div>':'')+workspaceMarkup(customer,result)+business+followups+aiFollowupMarkup(customer)+calls+imports"
    ],
    [
      "...customer.imports.map(r=>r.sourceRef),...customer.legacyCustomerIds",
      "...customer.imports.map(r=>r.sourceRef),...customer.workspaceRecords.map(r=>r.sourceRef).filter(Boolean),...customer.legacyCustomerIds"
    ],
    [
      "    return services.openNative(ref);\n  }\n  async function openSource",
      "    if(ref.kind==='NURTURE_TASK')return openTaskDetail(ref);\n    return services.openNative(ref);\n  }\n  async function openSource"
    ],
    [
      "          if(ref.kind!=='NATIVE_CALL'||typeof old.directory?.openCall!=='function'||typeof old.directory?.openDetail!=='function')throw Error('原通话详情入口暂不可用。');\n          if(old.directory.openDetail(customer.id)===false)return false;return old.directory.openCall(ref.callId);",
      `          const details=root.Pages?.['cloud-call-records'],call=root.CloudCallRuntime?.call?.(ref.callId);
          if(ref.kind!=='NATIVE_CALL'||typeof details?.openCall!=='function'||!call||
             call.tenantId!==customer.tenantId||String(call.enterpriseId)!==String(customer.enterpriseId)||
             root.AppState?.authorizeObject?.('',call)!==true)throw Error('原通话详情入口暂不可用。');
          return details.openCall(ref.callId);`
    ]
  ];

  let html = cloud.html;
  for (const [before, after] of edits) {
    const index = html.indexOf(before);
    if (index < 0 || index !== html.lastIndexOf(before)) throw Error('无法唯一定位客户档案配置：'+before.slice(0, 70));
    html = html.slice(0, index) + after + html.slice(index + before.length);
  }
  function replace(before, after) {
    const index=html.indexOf(before);
    if(index<0||index!==html.lastIndexOf(before))throw Error('客户档案现况配置定位失败：'+before.slice(0,90));
    html=html.slice(0,index)+after+html.slice(index+before.length);
  }
  function cut(start, end) {
    const at=html.indexOf(start),finish=html.indexOf(end,at+start.length);
    if(at<0||finish<0)throw Error('客户档案旧段定位失败：'+start.slice(0,90));
    html=html.slice(0,at)+html.slice(finish);
  }
  // Read-only review records: never written into intake, tasks, call logs or browser storage.
  const demoTenant='TEN-NISSAN-HQ', demoSet='CUSTOMER-PROFILE-REVIEW';
  function sampleRows() {
    const current=window.DSession?.context?.();
    if(current?.scope.kind!=='tenant'||current.scope.id!==demoTenant||
       !window.DSession.allowed('PAGE-2203',current)||!window.DReview21Operations?.canView(current))return [];
    const enterpriseId=String(current.scope.tenant.enterpriseId||'');if(!enterpriseId)return [];
    const state=window.DReview21?.state(),engine=window.DSkynetIntake;
    const binding=engine?.profileSampleBinding(state,current);
    const native=document.querySelector('iframe[data-native-module="cloud"]')?.contentWindow;
    const forms=window.DReview21DccFollowupFields;
    const schema=binding&&forms?.taskForm({tenant:current.scope.id,categoryContext:binding.rule.categoryId},native,current);
    const ruleLabel=binding?[binding.rule.name||binding.rule.id,'v'+binding.rule.version].join(' '):'';
    const base={kind:'NURTURE_TASK',tenantId:current.scope.id,enterpriseId,taskAt:'2026-11-27T09:00:00+08:00',demoSet,
      assignmentRule:ruleLabel};
    function configuredVisit(result,note,at,roundNumber,preferred={}) {
      const details={},definitions=[],labels={};
      for(const field of schema?.fields||[]){
        if(!field.id||!field.label)continue;
        const key=forms.fieldKey(field)||'field:'+field.id;
        const value=(...args)=>args.find(x=>x!==undefined&&x!==null&&x!=='');
        const candidates=(Array.isArray(field.options)?field.options:Array.isArray(field.choices)?field.choices:[])
          .map(o=>typeof o==='object'&&o!==null?{value:value(o.value,o.id,o.code,o.label),label:value(o.label,o.name,o.value)}:{value:o,label:o})
          .filter(o=>o.value!==undefined);
        const requested=preferred[key];
        const option=candidates.find(o=>String(o.value)===String(requested))||candidates[0];
        if(['visitResult','visitDesc','nextVisitTime'].includes(key)){
          const v=key==='visitResult'?result:key==='visitDesc'?note:preferred.nextVisitTime;
          if(v){definitions.push([key,field.label]);details[key]=v;labels[key]=v;}
          continue;
        }
        if(!option&&requested===undefined)continue;
        const v=option?option.value:requested;
        details[key]=field.type==='multiselect'?[v]:v;
        labels[key]=option?option.label:v;
        definitions.push([key,field.label]);
      }
      return {result,note,at,roundNumber,roundId:'R'+roundNumber,callMode:'人工外呼',details,
        intent:{level:labels.intentLevel,series:labels.intentCar||labels.intentSeries,store:labels.intentStore},
        fields:definitions.map(([key,label])=>[label,details[key]])};
    }
    const first=configuredVisit('待考虑','正在比较车型。','2026-11-27T09:30:00+08:00',1,{intentLevel:'B',contactStatus:'已接通'});
    const second=configuredVisit('有意向','希望先了解车型报价，约定次日回访。','2026-11-27T10:40:00+08:00',2,
      {intentLevel:'A',contactStatus:'已接通',nextVisitTime:'2026-11-28T10:30:00+08:00'});
    const sent=configuredVisit('意向线索下发','已确认意向，送门店跟进。','2026-11-27T09:45:00+08:00',1,{intentLevel:'A',contactStatus:'已接通'});
    const delivery=binding?.delivery;
    const payload=engine?.profileSampleDelivery(delivery,sent,{originalKey:'DEMO-LEAD-03B',name:'【模拟】周女士',phone:'13900007803',
      ...sent.details},'intent');
    const sentRows=payload?[{roundId:sent.roundId,at:'2026-11-27T10:00:00+08:00',target:'模拟接收方',status:'已接收（模拟）',
      requestId:'DEMO-REQUEST-03B',receiptId:'DEMO-RECEIPT-03B',template:delivery.name,templateVersion:delivery.version,
      fields:Object.entries(payload)}]:[];
    const make=(suffix,phone,name,extra)=>{
      const id='DEMO-PROFILE-'+suffix;
      return {...base,recordId:id,code:id,relatedCode:'DEMO-LEAD-'+suffix,phone,name:'【模拟】'+name,
        category:'培育线索',status:'待办理',history:[],deliveries:[],demoContacts:[],
        sourceRef:{kind:'PROFILE_SAMPLE',recordId:id,tenantId:base.tenantId,enterpriseId},...extra};
    };
    return [
      make('01','13900007801','陈女士 · 待跟进',{owner:'演示坐席'}),
      make('02','13900007802','林先生 · 已回访',{status:'待回访',owner:'演示坐席',nextAt:'2026-11-28T10:30:00+08:00',
        history:[second,first],
        demoContacts:[{callId:'DEMO-PROFILE-CALL-02',resultLabel:'已接通',durationSeconds:42,at:'2026-11-27T10:35:00+08:00'}]}),
      make('03A','13900007803','周女士 · 两条培育任务',{status:'待下发',taskAt:'2026-11-27T10:30:00+08:00',
        history:[configuredVisit('意向线索下发','确认了意向门店。','2026-11-27T11:10:00+08:00',1,{intentLevel:'A'})]}),
      make('03B','13900007803','周女士 · 两条培育任务',{status:sentRows.length?'已结束':'待下发',
        history:[sent],deliveries:sentRows})
    ];
  }
  window.DCustomerProfileReviewSamples={
    list:sampleRows,
    read(ref){return sampleRows().find(row=>row.recordId===ref?.recordId&&row.tenantId===ref?.tenantId&&row.enterpriseId===ref?.enterpriseId)||null;}
  };
  replace("customer.workspaceRecords.push(clone(row));\n      source(customer,row.kind);",
    String.raw`customer.workspaceRecords.push(clone(row));
      source(customer,row.kind);
      if(row.demoSet==='CUSTOMER-PROFILE-REVIEW')for(const call of array(row.demoContacts)){
        addCall(customer,{sourceKind:'CLOUD',sourceId:call.callId,sourceRef:row.sourceRef,method:'MANUAL',
          callId:call.callId,taskId:row.code,taskItemId:row.recordId,dialed:true,answered:true,
          durationSeconds:call.durationSeconds,actualAt:call.at,sourceAt:call.at,resultLabel:call.resultLabel,readOnly:true});
      }`);
  // New-system customer files are based on accepted business, not discovered from CDRs.
  replace('customer.legacyCustomerIds.push(native.id||customer.id);',
    "if(native.customerMasterId||array(native.batches).some(row=>!row.archiveLedgerRecord))customer.legacyCustomerIds.push(native.id||customer.id);");
  replace('for(const item of array(native.batches))customer.imports.push',
    'for(const item of array(native.batches).filter(row=>!row.archiveLedgerRecord))customer.imports.push');
  replace("taskId:call.directoryMeta?.sourceTaskId||call.taskId||'',sceneName:call.sceneName",
    "taskId:call.directoryMeta?.sourceTaskId||call.taskId||'',taskItemId:call.directoryMeta?.sourceRecordId||call.customerTaskItemId||'',sceneName:call.sceneName");
  replace("if(!text(record.recordId))continue;\n      const history=", "if(!text(record.recordId)||record.viewIdentity==='history')continue;\n      const history=");
  replace('segmentCustomer=get(tenantId,enterpriseId,original,basis.importValues?.name||name)',
    'segmentCustomer=current&&original===currentPhone?current:null');
  replace('owner=get(tenantId,enterpriseId,actualPhone,basis.importValues?.name||name)',
    'owner=current&&actualPhone===currentPhone?current:null');
  cut("    for(const row of sourceRows(input.ai,'AI外呼','rows')){",
    "    for(const row of sourceRows(input.workspace,'培育任务记录','rows')){");
  replace('      const removed=new Set();', String.raw`      const removed=new Set();
      const currentCalls=customer.calls.filter(call=>call.sourceKind==='BUSINESS');
      customer.calls=customer.calls.filter(call=>call.sourceKind==='BUSINESS'||currentCalls.some(b=>
        call.businessRecordId&&call.businessRecordId===b.businessRecordId&&call.segmentId===b.segmentId&&call.method===b.method&&
        (call.callId&&call.callId===b.callId||call.providerCallId&&call.providerCallId===b.providerCallId))||
        !!call.taskId&&!!call.taskItemId&&(
          customer.workspaceRecords.some(row=>String(row.code)===String(call.taskId)&&String(row.recordId)===String(call.taskItemId))||
          customer.imports.some(row=>String(row.taskId)===String(call.taskId)&&String(row.rowId)===String(call.taskItemId))));
      customer.sources=customer.sources.filter(kind=>kind==='BUSINESS'||kind==='NURTURE_TASK'||kind==='CLOUD'&&customer.legacyCustomerIds.length);
      customer.calls.forEach(event=>source(customer,event.sourceKind));
      const currentNames=customer.workspaceRecords.map(row=>text(row.name)).concat(customer.businesses.map(row=>text(row.customerName))).filter(Boolean);
      customer.names=[...new Set(currentNames.concat(customer.imports.map(row=>text(row.customerName)).filter(Boolean)))];
      customer.name=customer.names[0]||customer.masterName||'未记录称呼';`);
  replace('customer.legacyCustomerIds.push(native.id||customer.id);for(const name',
    "customer.legacyCustomerIds.push(native.id||customer.id);if(native.customerMasterId)customer.masterName=text(native.name);for(const name");
  replace("rowId:item.rowId||item.recordId||'',label:item.batchName",
    "rowId:item.rowId||item.recordId||'',taskId:item.taskId||'',taskName:item.taskName||''," +
    "ownerId:item.ownerId||'',businessCode:item.externalDocumentId||item.businessCode||''," +
    "customerName:item.name||'',sourceApplication:item.importSource==='manual'?'手工导入':item.sourceApplicationName||item.apiOrigin?.sourceApplicationId||item.sourceApplicationId||(item.importSource==='api'?'外部应用':item.sourceLabel)||'',label:item.batchName");
  replace('recordId:record.recordId,businessCode:record.businessCode', "recordId:record.recordId,customerName:record.currentValues?.IMPORT?.name||record.fields?.name||record.customerName||'',nextAt:record.nextAt||record.run?.nextAt||record.currentNode?.nextAt||'',nextAction:record.workState?.nextActionLabel||record.currentNode?.name||'',businessCode:record.businessCode");
  replace('c.businesses.length||c.followups.length||c.aiFollowups.length||c.calls.length||c.imports.length||c.legacyCustomerIds.length||c.workspaceRecords.length',
    'c.businesses.length||c.legacyCustomerIds.length||c.workspaceRecords.length');
  cut("    let ai=typeof bridge?.currentCustomerProfileAI", "    const native=read(()=>services.nativeSnapshot()");
  replace('scopeToken:scope,native,business,ai,workspace','scopeToken:scope,native,business,workspace');
  replace('    const workspace=typeof bridge?.currentCustomerProfileWork', '    let workspace=typeof bridge?.currentCustomerProfileWork');
  replace('    const result=M.aggregate({context:context(),scopeToken:scope,native,business,workspace,tenants:services.tenants()});',
    String.raw`    const samples=root.parent?.DCustomerProfileReviewSamples?.list?.()||[];
    if(samples.length&&workspace.status==='success'){
      const rows=workspace.data?.rows||[],present=new Set(rows.map(row=>row.recordId));
      workspace={...workspace,data:{...workspace.data,rows:[...rows,...samples.filter(row=>!present.has(row.recordId))]}};
    }
    const result=M.aggregate({context:context(),scopeToken:scope,native,business,workspace,tenants:services.tenants()});`);
  replace("AI_NATIVE:'AI通话详情',AI_FOLLOWUP:'原AI回访',NURTURE_TASK:'查看任务'",
    "AI_NATIVE:'AI通话详情',AI_FOLLOWUP:'原AI回访',NURTURE_TASK:'查看任务',PROFILE_SAMPLE:'查看样例'");
  replace("    if(ref.kind==='NURTURE_TASK')return openTaskDetail(ref);",
    String.raw`    if(ref.kind==='PROFILE_SAMPLE'){
      const sample=root.parent?.DCustomerProfileReviewSamples?.read?.(ref);
      if(!sample)return false;
      ui.openLayer('customer-profile-sample','<div class="layer-header"><h2>模拟业务样例</h2></div>'+
        '<div class="layer-body">'+taskDetailGrid([['任务编号',sample.code],['当前状态',sample.status],['下次回访',sample.nextAt?time(sample.nextAt):'']])+
        '<p class="field-hint">仅用于查看效果，不会分配、拨号或写入真实业务。</p></div>'+
        '<div class="layer-footer"><button class="btn" type="button" data-close-profile-sample>关闭</button></div>');
      root.document.querySelector('[data-close-profile-sample]').onclick=()=>ui.closeLayer('customer-profile-sample');
      return true;
    }
    if(ref.kind==='NURTURE_TASK')return openTaskDetail(ref);`);

  replace('[native,business,ai,workspace].every','[native,business,workspace].every');
  replace("['','AI','PREDICTIVE','MANUAL','CLOUD','DCC','BUSINESS','NURTURE_TASK'].includes(saved.sourceFilter)", "['','CLOUD','BUSINESS','NURTURE_TASK'].includes(saved.sourceFilter)");
  cut('  async function loadAI(force=false){','  const api={render,snapshot');
  replace(",generation=0,aiLoading=false,aiFailure=null;", ";");
  replace("generation++;aiLoading=false;aiFailure=null;", "");
  replace("reload(){loadAI(true);return redrawVisible();}", "reload(){return redrawVisible();}");
  replace("if(!customerId)return false;loadAI(true);return redrawVisible();", "if(!customerId)return false;return redrawVisible();");
  replace("restoreDetail();loadAI();},loadAI}", "restoreDetail();}}");

  replace("let scope='',keyword='',sourceFilter='',page=1,customerId='';",
    "let scope='',keyword='',sourceFilter='',contactFilter='',page=1,customerId='';");
  replace("scope=next;keyword='';sourceFilter='';page=1;",
    "scope=next;keyword='';sourceFilter='';contactFilter='';page=1;");
  replace("return {scope,keyword,page,customerId,sourceFilter};",
    "return {scope,keyword,page,customerId,sourceFilter,contactFilter};");
  replace("saved.sourceFilter:'';page=Number.isSafeInteger(saved.page)",
    "saved.sourceFilter:'';contactFilter=['with-call','without-call'].includes(saved.contactFilter)?saved.contactFilter:'';page=Number.isSafeInteger(saved.page)");
  replace("function matches(customer){return (!keyword",
    "function matches(customer){return (!contactFilter||(contactFilter==='with-call')===(customer.callRecordCount>0))&&(!keyword");
  replace("['customer-profile-keyword','customer-profile-source'].map",
    "['customer-profile-keyword','customer-profile-source','customer-profile-contact'].map");
  replace("?.value||'');page=1;customerId='';refresh();},reset(){keyword='';sourceFilter='';page=1;",
    "?.value||'');contactFilter=root.document.getElementById('customer-profile-contact')?.value||'';page=1;customerId='';refresh();},reset(){keyword='';sourceFilter='';contactFilter='';page=1;");
  replace("+'</select></label><div class=\"filter-actions\">'+action('查询','query',[],true)",
    String.raw`+'</select></label><label class="field"><span>联系情况</span><select id="customer-profile-contact" aria-label="联系情况">'+
      [['','全部'],['with-call','有通话记录'],['without-call','无通话记录']].map(([value,label])=>
        '<option value="'+value+'"'+(contactFilter===value?' selected':'')+'>'+label+'</option>').join('')+
      '</select></label><div class="filter-actions">'+action('查询','query',[],true)`);

  const summaryCode = String.raw`  const terminalProfileState=/^(已结束|已完成|已归档|已下发|已关闭|已终止|已结案|已作废|废弃|结束|结案|END|ENDED|COMPLETED|CLOSED|CANCELLED|FINISHED)$/i;
  function nextProfileStep(row){
    if(!row)return '暂无在办业务';
    if(terminalProfileState.test(row.status))return '无需继续跟进';
    // A retained appointment date does not override a newer wait/delivery state.
    if(/下发审核/.test(row.status))return '等待下发审核';
    if(/待下发/.test(row.status))return '处理待下发';
    if(/待分配|待指派|未分配/.test(row.status))return '分配跟进人';
    if(/待处理|待核/.test(row.status))return '查看待处理原因';
    if(/话单|待结果/.test(row.status))return '等待本轮结果';
    if(row.nextAt&&M.stamp(row.nextAt)!==null)return '回访：'+time(row.nextAt);
    if(/排队|执行|呼叫中/.test(row.status))return '等待本轮外呼完成';
    if(row.nextAction)return row.nextAction;
    if(/办理|跟进|回访|培育/.test(row.status))return '继续跟进';
    return '查看当前业务';
  }
  function profileWork(customer){
    return customer.workspaceRecords.map(task=>({label:task.category||'培育任务',code:task.code,
      id:String(task.recordId),status:followupState(task.status),nextAt:task.nextAt,assignmentRule:task.assignmentRule,
      started:task.taskAt,at:task.updatedAt||task.taskAt,ref:task.sourceRef,owner:task.owner,visits:task.history||[],
      deliveryStatus:task.deliveryStatus,deliveryRecords:task.deliveries||[]})).sort((a,b)=>
        (M.stamp(b.started)??-Infinity)-(M.stamp(a.started)??-Infinity)||
        (M.stamp(b.at)??-Infinity)-(M.stamp(a.at)??-Infinity)||a.id.localeCompare(b.id));
  }
  function profileListSources(customer){
    const tasks=customer.workspaceRecords,imports=customer.imports;
    const intakes=tasks.flatMap(task=>task.profileIntakes||[]);
    const batchIds=new Set([...imports,...intakes].map(row=>row.batchId).filter(Boolean));
    return {batchCount:batchIds.size,
      external:[...imports.map(row=>row.businessCode),...intakes.map(row=>row.externalLead),...tasks.map(row=>row.relatedCode)],
      applications:[...imports.map(row=>[row.sourceApplication,row.at]),
        ...intakes.map(row=>[row.sourceApplication,row.receivedAt]),
        ...tasks.map(row=>[row.sourceApplication,row.sourceReceivedAt])]};
  }
  function profileExternalCount(values){
    return String(new Set(values.filter(value=>typeof value==='string'&&value.trim()).map(value=>value.trim())).size);
  }
  function profileRecentApplication(entries){
    const dated=entries.map(([value,at])=>[profileApplicationKind(value),M.stamp(at)])
      .filter(([kind,at])=>kind&&at!==null);
    if(!dated.length)return '—';
    const latest=dated.reduce((max,[,at])=>Math.max(max,at),-Infinity);
    const kinds=[...new Set(dated.filter(([,at])=>at===latest).map(([kind])=>kind))];
    return kinds.length===1?kinds[0]:'—';
  }
  function profileApplicationKind(value){
    const source=typeof value==='string'?value.trim():'';
    if(['manual','MANUAL-BATCH','手工导入'].includes(source))return '手工导入';
    if(!source||['客户导入','直接联系','来源未记录','未记录','—'].includes(source))return '';
    return '外部应用';
  }
  function profileBatchApplication(row){
    return row.importSource==='manual'||row.sourceLabel==='手工导入'?'手工导入':
      row.sourceApplicationName||row.apiOrigin?.sourceApplicationId||row.sourceApplicationId||
      (row.importSource==='api'?'外部应用':row.sourceLabel);
  }
  function profileListFollowup(customer){
    const {visit,ambiguous}=profileLatestVisit(profileWork(customer));
    return ambiguous?'待核对':esc(visit?.result||'—');
  }
  function profileLastDial(at,customer){
    const timestamp=M.stamp(at);
    if(timestamp===null)return esc(time(at,customer.actualDialCount?'拨打时间待核':'尚未拨打'));
    const results=new Set(customer.calls.filter(call=>call.dialed===true&&!call.linkPending&&M.stamp(call.actualAt)===timestamp)
      .map(call=>call.resultLabel||'结果待核'));
    const result=results.size===1?[...results][0]:'结果待核';
    return esc(time(at))+'<small class="profile-cell-detail" data-profile-last-dial-result>'+esc(result)+'</small>';
  }
  function profileRoundCount(visits){
    const idByNumber=new Map(),ids=new Set();
    const numberOf=visit=>Number.isSafeInteger(visit.roundNumber)&&visit.roundNumber>0?visit.roundNumber:0;
    for(const visit of visits){
      const id=String(visit.roundId||'').trim(),n=numberOf(visit);
      if(!id||!n)continue;
      const seen=idByNumber.get(n)||new Set();seen.add(id);idByNumber.set(n,seen);
    }
    let unknown=0;
    for(const visit of visits){
      const id=String(visit.roundId||'').trim(),n=numberOf(visit),seen=idByNumber.get(n);
      if(id)ids.add('id:'+id);
      else if(seen?.size===1)ids.add('id:'+Array.from(seen)[0]);
      else if(n&&!seen)ids.add('number:'+n);
      else unknown++;
    }
    return {count:ids.size,unknown};
  }
  function profileLatestVisit(rows){
    return root.parent.DCustomerFollowupSummary.latest(rows,M.stamp);
  }
  function profileValue(value){
    if(Array.isArray(value))return value.map(profileValue).filter(Boolean).join('、');
    if(value&&typeof value==='object')return profileValue(value.label??value.name??value.value??'');
    return value===null||value===undefined?'':String(value);
  }
  function filledProfileFields(fields){
    return (fields||[]).filter(([,v])=>v!=null&&v!==''&&(!Array.isArray(v)||v.length));
  }
  function taskVisitRecords(history){
    return history.map((visit,index)=>{
      const fields=filledProfileFields(visit.fields),meta=visitMeta(visit);
      return '<li class="customer-profile-followup" data-profile-task-visit><strong>第 '+esc(history.length-index)+' 次回访 · '+esc(visit.result||'结果未记录')+'</strong>'+
        (meta?'<small>'+meta+'</small>':'')+
        (visit.note?'<p>'+esc(visit.note)+'</p>':'')+
        (fields.length?taskDetailGrid(fields):'<p class="field-hint">未记录其他填写字段。</p>')+'</li>';
    }).join('');
  }
  function taskDeliveryRecords(records){
    return records.map(row=>'<li class="customer-profile-followup" data-profile-task-delivery><strong>'+esc(row.target)+' · '+esc(row.status)+'</strong><small>'+esc(time(row.at))+'</small>'+
      taskDetailGrid(filledProfileFields([['下发轮次',row.roundId],['下发方式',row.mode],['下发模板',[row.template,row.templateVersion?'v'+row.templateVersion:''].filter(Boolean).join(' ')],['门店',row.store&&row.store!==row.target?row.store:''],['请求编号',row.requestId],['回执编号',row.receiptId]]))+
      (row.fields?.length?'<h5>实际下发字段</h5>'+taskDetailGrid(filledProfileFields(row.fields)):'')+
      (row.payloads||[]).map(payload=>'<h5>'+esc([payload.leadCode,payload.store].filter(Boolean).join(' · '))+'</h5>'+
        taskDetailGrid(filledProfileFields(payload.fields))).join('')+'</li>').join('');
  }
  function taskEvidence(title,records,markup,empty,attr){
    return '<details class="customer-profile-section" '+attr+'><summary>'+esc(title)+'（'+records.length+'）</summary>'+
      (records.length?'<ol class="customer-profile-visit-list">'+markup(records)+'</ol>':'<p class="field-hint">'+esc(empty)+'</p>')+'</details>';
  }
  function renderProfileTask(customer,row,actions=sourceButtons(customer.id,[row.ref])){
    const rounds=profileRoundCount(row.visits);
    const deliveryStatus=row.deliveryStatus||(row.deliveryRecords.length?'已下发':'未记录');
    return '<li class="customer-profile-task" data-profile-work-item data-profile-task-id="'+esc(row.id)+'"><div class="customer-profile-task-head"><h4>'+esc(row.label)+' · '+esc(row.code)+'</h4>'+
      actions+'</div><dl class="customer-profile-task-meta"><div><dt>当前状态</dt><dd>'+esc(row.status)+'</dd></div><div><dt>下一步</dt><dd>'+esc(nextProfileStep(row))+'</dd></div>'+
      '<div><dt>任务创建时间</dt><dd>'+esc(time(row.started))+'</dd></div><div><dt>跟进人</dt><dd>'+esc(row.owner||'未分配')+'</dd></div>'+
      (row.assignmentRule?'<div><dt>分配规则</dt><dd>'+esc(row.assignmentRule)+'</dd></div>':'')+
      '<div><dt>已回访轮次</dt><dd data-task-round-count>'+rounds.count+' 轮'+(rounds.unknown?' · '+rounds.unknown+' 条未记录轮次':'')+'</dd></div>'+
      '<div><dt>已保存回访</dt><dd data-task-visit-count>'+row.visits.length+' 次</dd></div>'+
      '<div><dt>当前下发状态</dt><dd data-task-send-state>'+esc(deliveryStatus)+'</dd></div></dl>'+
      taskEvidence('回访填写记录',row.visits,taskVisitRecords,'此任务还没有已保存的回访。','data-profile-task-visits')+
      taskEvidence('下发记录',row.deliveryRecords,taskDeliveryRecords,'暂无实际下发记录。','data-profile-task-deliveries')+'</li>';
  }
  function profileVisitSummary(rows,partial=false){
    const {visit,ambiguous,row}=partial?{ambiguous:true}:profileLatestVisit(rows);
    const latestAt=visit?(/^\d{4}-\d{2}-\d{2}$/.test(visit.at)?visit.at:time(visit.at,'时间未记录')):
      ambiguous?'待核对':'尚未回访';
    const value=key=>{
      const fact=visit?.summaryFields?.[key];
      if(ambiguous||fact?.status==='review')return '待核对';
      if(fact?.status==='unconfigured')return '该分类未配置';
      return profileValue(fact?.value ?? visit?.intent?.[key])||'未记录';
    };
    const source=visit&&row?[row.label,row.code,
      Number.isSafeInteger(visit.roundNumber)&&visit.roundNumber>0?'第 '+visit.roundNumber+' 轮':visit.roundId||'轮次未记录']
      .filter(Boolean).join(' · '):'';
    if(visit?.aiSummary){
      const items=root.parent.DCustomerFollowupSummary.aiItems;
      return {ambiguous,source,fields:Object.entries(items).map(([key,label])=>{
        const fact=visit.aiSummary[key];
        const value=fact?.status==='review'?'待核对':
          fact?.value?(key==='time'?time(fact.value,'时间未记录'):profileValue(fact.value)):'未记录';
        return [label,value];
      })};
    }
    return {ambiguous,source,fields:[['最后一次回访时间',latestAt],['最后一次意向',value('level')],
      ['最后一次意向车系',value('series')],['最后一次意向门店',value('store')]]};
  }
  function profileDetailBody(customer,result){
    const rows=profileWork(customer),{fields,ambiguous,source}=profileVisitSummary(rows,result.status==='partial');
    const basicFields=[['客户手机号',customer.phone],['客户姓名',customer.name],...fields];
    const base='<dl class="customer-profile-task-meta">'+basicFields.map(([label,v])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
      (ambiguous?'<p class="field-hint">暂不能唯一识别最后一次回访，请按任务核对原记录。</p>':'')+
      (source?'<p class="field-hint" data-profile-summary-origin>'+esc(source)+'</p>':'');
    const batches=new Set(customer.imports.map(row=>row.batchId).filter(Boolean));
    const duration=customer.callRecordCount>customer.unknownDurationCount?seconds(customer.totalDurationSeconds):'未记录';
    const overview='<dl class="profile-overview" data-profile-overview>'+[
      ['培育任务',rows.length+' 条'],['导入批次',batches.size+' 批'],['通话记录',customer.callRecordCount+' 条'],['已记录通话时长',duration]
    ].map(([label,v])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
    return '<section class="customer-profile-section" data-profile-basics><h3>客户基础信息</h3>'+base+'</section>'+
      overview+'<section class="customer-profile-section" data-profile-tasks><h3>培育任务记录</h3>'+
      (rows.length?'<ol class="customer-profile-nurture-list">'+rows.map(row=>renderProfileTask(customer,row)).join('')+'</ol>':'<p class="field-hint">尚无培育任务。</p>')+'</section>'+
      (result.data.issues.length?'<details><summary>部分资料待核</summary>'+notice(result)+'</details>':'');
  }

  function archiveTaskRows(customer, snapshot){
    if(!currentPage()||!customer)return {status:'not-applicable',rows:[]};
    const phone=M.normalizePhone(customer.phone);
    if(!phone)return {status:'not-applicable',rows:[]};
    const result=snapshot??host()?.currentCustomerProfileWork?.();
    const rows=(result?.data?.rows||[]).filter(task=>task.kind==='NURTURE_TASK'&&task.tenantId===customer.tenantId&&
      String(task.enterpriseId)===String(customer.enterpriseId)&&M.normalizePhone(task.phone)===phone);
    return {status:result?.status||'loading',rows};
  }
  function archiveNurtureMarkup(customer){
    const {status,rows:tasks}=archiveTaskRows(customer);
    if(status==='not-applicable')return '';
    const start='<section class="customer-directory-section" data-profile-tasks>'+
      '<div class="customer-directory-section-head"><h3>培育任务记录</h3></div>';
    if(status!=='success'&&status!=='partial')return start+
      '<p class="field-hint" role="status">培育任务资料暂时无法读取，请刷新后重试。</p></section>';
    if(!tasks.length&&status==='success')return start+'<p class="field-hint">尚无可查看的培育任务。</p></section>';
    const rows=profileWork({workspaceRecords:tasks}),{fields,ambiguous,source}=profileVisitSummary(rows,status==='partial');
    const summary='<div data-profile-basics><h4>末次回访摘要</h4><dl class="customer-profile-task-meta">'+
      fields.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+
      (ambiguous?'<p class="field-hint">暂不能唯一识别最后一次回访，请按任务核对原记录。</p>':'')+
      (source?'<p class="field-hint" data-profile-summary-origin>'+esc(source)+'</p>':'')+'</div>';
    return start+summary+'<ol class="customer-profile-nurture-list">'+rows.map(row=>
      renderProfileTask(customer,row,action('查看任务','openArchiveTask',[customer.id,row.id,row.code]))).join('')+'</ol></section>';
  }
  function openArchiveTask(customerId,recordId,taskId){
    if(!currentPage())return false;
    const customer=root.CustomerDirectory?.find(customerId);
    const {status,rows}=archiveTaskRows(customer);
    const matches=rows.filter(task=>task.recordId===recordId&&task.code===taskId);
    if(!['success','partial'].includes(status)||matches.length!==1||!matches[0].sourceRef){
      root.showToast?.('当前档案或培育任务已无法核对，请刷新后重试。','warning');
      return false;
    }
    return openTaskDetail(matches[0].sourceRef);
  }
`;
  replace('  function detailMarkup(customer,result,contentOnly=false){',
    summaryCode+'  function detailMarkup(customer,result,contentOnly=false){');
  cut("    const summary='<section class=\"customer-profile-summary\">", "    const business=");
  replace('<section class="customer-profile-section"><h3>关联业务</h3>',
    '<section class="customer-profile-section" data-profile-business><h3>统一业务</h3>');
  replace("emptyText:'此客户没有可见的统一业务；原专业历史仍分别保留。'",
    "emptyText:'暂无统一业务'");
  replace('<h3>业务跟进记录</h3><p class="field-hint">只展示本联系号码对应的原跟进；进入原业务可按原权限查看完整业务历史。跟进段不等于完成或实际拨打。</p>',
    '<h3>业务跟进记录</h3>');
  replace("    const followups='<section class=\"customer-profile-section\">",
    "    const savedFollowups=customer.followups.filter(row=>row.saved||row.archived);\n    const followups='<section class=\"customer-profile-section\">");
  replace("customer.followups.length?customer.followups.map(f=>", "savedFollowups.length?savedFollowups.map(f=>");
  cut("    const calls='<section class=\"customer-profile-section\"><h3>联系与通话记录", "+ui.table([{key:'sourceKind',label:'来源'");
  replace("+ui.table([{key:'sourceKind',label:'来源'",
    "    const calls='<section class=\"customer-profile-section\" data-profile-contacts><h3>联系历史</h3>'+ui.table([{key:'sourceKind',label:'来源'");
  replace("emptyText:'尚无可见的联系通话记录；导入和受理不生成虚假通话。'",
    "emptyText:'暂无联系历史'");
  replace('<section class="customer-profile-section"><h3>原导入与分配记录</h3>',
    '<section class="customer-profile-section" data-profile-imports><h3>导入与分配记录</h3>');
  replace("{key:'label',label:'导入批次'},{key:'method',label:'方式',render:v=>esc(M.methodLabel(v))},{key:'at',label:'原导入时间',render:v=>esc(time(v))},{key:'stateLabel',label:'原跟进状态'}",
    "{key:'label',label:'导入批次'},{key:'businessCode',label:'业务编码',render:v=>esc(v||'未记录')},"+
    "{key:'at',label:'导入时间',render:v=>esc(time(v))},{key:'method',label:'外呼方式',render:v=>esc(v?M.methodLabel(v):'待分配')},"+
    "{key:'ownerId',label:'分配对象',render:(v,row)=>esc(row.taskName||row.taskId||(v?account(v):'待分配'))},{key:'stateLabel',label:'原跟进状态'}");
  cut("    const originals=customer.legacyCustomerIds.map", '    return contentOnly?body:');
  replace('    return contentOnly?body:',
    '    const body=profileDetailBody(customer,result)+calls+business+(savedFollowups.length?followups:\'\')+imports;\n    return contentOnly?body:');
  cut("    const columns=[{key:'name',label:'客户称呼',", "    return '<section class=\"platform-page customer-profile-page\">'+ui.pageHeader('客户档案','按客户号码");
  replace("    return '<section class=\"platform-page customer-profile-page\">'+ui.pageHeader('客户档案','按客户号码查看有权的联系和培育记录。'",
    String.raw`    const columns=[{key:'name',label:'客户称呼',render:(value,row)=>'<button type="button" class="table-link" onclick="CustomerProfiles.openDetail('+arg(row.id)+')"><strong>'+esc(value)+'</strong></button>'},
      {key:'phone',label:'客户号码'},
      {key:'imports',label:'导入批次',render:(_,row)=>profileListSources(row).batchCount+' 批'},
      {key:'actualDialCount',label:'通话次数'},
      {key:'lastContactAt',label:'最近联系',render:profileLastDial},
      {key:'workspaceRecords',label:'跟进结果',render:(_,row)=>profileListFollowup(row)},
      {key:'updatedAt',label:'更新时间',render:v=>esc(time(v))},
      {key:'id',label:'外部线索数',render:(_,row)=>profileExternalCount(profileListSources(row).external)},
      {key:'id',label:'最近来源应用',render:(_,row)=>profileRecentApplication(profileListSources(row).applications)},
      {key:'id',label:'操作',render:id=>action('查看档案','openDetail',[id])}];
    return '<section class="platform-page customer-profile-page">'+ui.pageHeader('客户档案','按客户号码查看业务、跟进和通话。进入档案查看当前状态与下一步。'`);
  replace("[['','全部'],['AI','AI外呼'],['PREDICTIVE','预外呼'],['MANUAL','人工外呼'],['BUSINESS','统一业务'],['CLOUD','原云呼叫'],['DCC','原预外呼任务'],...result.workKinds.map(kind=>[kind,labels[kind]])]",
    "[['','全部'],['BUSINESS','正式受理业务'],['NURTURE_TASK','培育任务'],['CLOUD','已受理客户资料']]");
  replace("+'</span></div><p class=\"field-hint\">业务跟进与通话分别统计；受理、排队和待核记录不计为实际拨打，未知时长显示为未记录。</p>'+ui.table",
    "+'</span></div>'+ui.table");
  replace("ui.table(columns,rows.slice((page-1)*10,page*10),{rowOffset:",
    "ui.table(columns,rows.slice((page-1)*10,page*10),{numbered:false,rowOffset:");
  replace("emptyText:'当前范围暂无可关联客户',emptyDetail:result.status==='partial'?'部分来源尚未可靠取得，请查看上方提示或原来源记录。':'可尝试重置筛选；尚未拨打的已导入业务也可归档查看。'",
    "emptyText:'还没有客户档案',emptyDetail:result.status==='partial'?'部分资料暂不可用，可刷新后重试。':'收到客户资料或正式受理业务后，会在这里显示。'");

  cut('  function workspaceMarkup(customer,result){','  function visitMeta(visit){');
  cut('  function aiFollowupMarkup(customer){','  const terminalProfileState=');

  // The native Cloud bundle contains the original customer-directory page and its authorized actions.
  replace('    const customers = rows(), pages = Math.max(1, Math.ceil(customers.length / pageSize));',
    '    const profileSnapshot = window.CustomerProfiles?.archiveListWork?.();\n    const customers = rows(), pages = Math.max(1, Math.ceil(customers.length / pageSize));');
  const directoryColumns = String.raw`
        { key: 'name', label: '客户称呼', render: (value, row) => '<button class="table-link" onclick="' + api + '.openDetail(' + arg(row.id) + ')"><strong>' + esc(value) + '</strong></button>' },
        { key: 'phone', label: '客户号码' },
        { key: 'batchCount', label: '导入批次', render: value => value ? value + ' 批' : '无导入批次' },
        { key: 'callCount', label: '通话次数' },
        { key: 'lastCall', label: '最近联系', render: value => value ? esc(displayedTime(directory.at(value))) + '<div class="table-sub">' + esc(directory.result(value)) + '</div>' : '尚未联系' },
        { key: 'id', label: '跟进结果', render: (_, row) => {
          const saved = window.CustomerProfiles?.archiveListFollowup?.(row,profileSnapshot);
          return esc(saved && saved !== '—' ? saved : row.batches.some(batch=>batch.followup) ? follows(row) : '—');
        } },
        { key: 'id', label: '更新时间', render: (_,row) => {
          const stamps = [row.updatedAt,...row.batches.flatMap(batch=>[batch.updatedAt,batch.createdAt]),
            ...row.calls.flatMap(call=>[call.updatedAt,call.receivedAt,directory.at(call)])]
            .map(value=>displayedTime(value,'')).filter(Boolean).sort();
          return esc(stamps.at(-1)||'—');
        } },
        { key: 'id', label: '外部线索数', render: (_,row) =>
          window.CustomerProfiles?.archiveListValues?.(row,'external',profileSnapshot) ?? '0' },
        { key: 'id', label: '最近来源应用', render: (_,row) =>
          window.CustomerProfiles?.archiveListValues?.(row,'applications',profileSnapshot) || '—' },
        { key: 'id', label: '操作', className: 'action-column', render: value => '<button class="btn-link" onclick="' + api + '.openDetail(' + arg(value) + ')">查看档案</button>' }`;
  const directoryColumnsStart = `        { key: 'name', label: '客户称呼', render: (value, row) => '<button class="table-link" onclick="' + api + '.openDetail(`;
  cut(directoryColumnsStart, "      ], customers.slice((page - 1) * pageSize, page * pageSize)");
  replace("      ], customers.slice((page - 1) * pageSize, page * pageSize), { rowOffset:",
    directoryColumns+"\n      ], customers.slice((page - 1) * pageSize, page * pageSize), { numbered: false, rowOffset:");
  replace("    return '<section class=\"customer-directory-page\">' +\n      '' +",
    "    return '<section class=\"platform-page customer-directory-page\">' +\n" +
    "      ui.pageHeader('客户档案', '按客户号码查看联系历史，保留每次导入和跟进进度。', '<button class=\"btn\" onclick=\"' + api + '.refresh()\">刷新</button>') +");
  replace("(window.FourNodeWorkspace?.customerTimeline(customer)||'') + callTable(customer)",
    "(window.CustomerProfiles?.archiveNurtureMarkup(customer)||'') + callTable(customer)");
  cut("    if(old.directory)root.Pages['customer-directory']={...old.directory,render:renderDirectory,",
    '\n  }\n  root.FourNodeWorkspace=');
  cut("  root.Pages['customer-directory']={...oldPage,render,", '\n})(window);');
  replace('  root.CustomerProfiles=api;', String.raw`  root.CustomerProfiles={...api,archiveNurtureMarkup,openArchiveTask,
    archiveListWork(){return host()?.currentCustomerProfileWork?.()||{status:'not-applicable'};},
    archiveListFollowup(customer,snapshot){
      const {rows,status}=archiveTaskRows(customer,snapshot);
      if(status==='partial'||status==='failed'||status==='loading')return '待核对';
      const {visit,ambiguous}=profileLatestVisit(profileWork({workspaceRecords:rows}));
      return ambiguous?'待核对':visit?.result||'—';
    },
    archiveListValues(customer,field,snapshot){
      const batches=customer.batches||[], calls=customer.calls||[];
      const {rows}=archiveTaskRows(customer,snapshot);
      const projected=profileListSources({workspaceRecords:rows,imports:[]});
      if(field==='external')return profileExternalCount([...batches.map(row=>row.externalDocumentId||row.leadCode),
        ...calls.map(row=>row.externalDocumentId),...projected.external]);
      const native=batches.map(row=>[profileBatchApplication(row),row.receivedAt||row.createdAt]);
      return profileRecentApplication([...native,...projected.applications]);
    }};`);

  replace(
    "    for (const batch of AppState.scoped(array(read(batchKey, [])))) {\n" +
    "      for (const row of array(batch.rows).filter(row => !operator || row.ownerId === accountId || row.repeatContact && batch.createdBy === accountId)) {",
    String.raw`    const intake = window.parent.DReview21InlineIntake;
    const reviewBatches = intake?.directoryImportBatches?.(window) || [];
    for (const batch of AppState.scoped([...array(read(batchKey, [])), ...reviewBatches])) {
      const routed = operator && batch.manualBatch === true && batch.ruleDriven === true ?
        new Set(intake?.manualBatchOwnedRowIds?.(window,batch) || []) : null;
      for (const row of array(batch.rows).filter(row => !operator || (routed ? routed.has(row.id) :
        row.ownerId === accountId || row.repeatContact && batch.createdBy === accountId))) {`);
  replace("rowId: row.id, name: row.name, note: row.note || '', enterpriseId:batch.enterpriseId, tenantId:batch.tenantId, ...CustomerBusiness.snapshot(",
    "rowId: row.id, name: row.name, note: row.note || '', sourceLabel: row.sourceLabel || batch.sourceLabel || '', sourceApplicationName:row.sourceApplicationName||batch.sourceApplicationName||'', sourceApplicationId:row.apiOrigin?.sourceApplicationId||row.sourceApplicationId||batch.sourceApplicationId||'', importSource:batch.manualBatch===true?'manual':batch.source||'', enterpriseId:batch.enterpriseId, tenantId:batch.tenantId, ...CustomerBusiness.snapshot(");
  replace("ownerId: row.ownerId || '', taskId: row.taskId || '', taskName: row.taskName || '', method: row.method || '', followup: row.followup, createdAt: batch.createdAt",
    "ownerId: routed?.has(row.id) ? accountId : row.ownerId || '', taskId: row.taskId || '', taskName: row.taskName || '', method: row.method || '', followup: row.followup, createdAt: batch.createdAt");

  cloud.html = html;
})();
