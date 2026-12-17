(() => {
  'use strict';

  const items = Object.freeze({
    level:'意向等级',series:'意向车系',store:'意向门店'
  });
  const roles = Object.keys(items);
  const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
  const ratingCode = /^[HABCDEFLN]$/;
  const isObject = value=>value!==null && typeof value==='object' && !Array.isArray(value);
  const keyOf = field=>window.DReview21DccFollowupFields?.fieldKey(field) || 'field:'+field.id;
  const categoryOf = task=>task.categoryId || task.categoryContext ||
    window.DReview21DccFollowupFields?.categoryId(task.category) || '';

  function candidates(fields,role) {
    return (fields || []).filter(field=>field?.id && field.enabled!==false && field.usage!=='IMPORT' &&
      (role==='level' ? ['select','multiselect'].includes(field.type) :
        ['select','multiselect','interface','text'].includes(field.type)));
  }

  function roleBinding(fields,bindings,role) {
    const eligible = candidates(fields,role);
    const explicit = bindings?.[role];
    const matches = explicit ? eligible.filter(field=>field.id===explicit) :
      eligible.filter(field=>{
        if (role==='level') return field.foundationDictionaryCode==='INTENT_LEVEL' ||
          field.id==='intentionLevel' || field.businessKey==='intentionLevel';
        if (role==='store') return keyOf(field)==='intentStore' || field.businessKey==='intentStore';
        return field.intentProfileRole==='mapping-series' || ['intentCar','intentSeries'].includes(field.businessKey) ||
          keyOf(field)==='intentCar';
      });
    if (matches.length!==1) return {status:explicit || matches.length ? 'review' : 'unconfigured'};
    const field = matches[0], key = keyOf(field);
    if (eligible.filter(item=>keyOf(item)===key).length!==1) return {status:'review'};
    return {status:'bound',fieldId:field.id,key,label:field.label,legacyRating:role==='level'&&key==='intentLevel'};
  }

  function capture(task,schema,visit) {
    if (!schema?.categoryId || !Array.isArray(schema.fields) || !task.taskId || visit.roundId!==task.roundId ||
        visit.taskId && visit.taskId!==task.taskId ||
        categoryOf(task) && schema.categoryId!==categoryOf(task)) return null;
    const fields = Object.fromEntries(roles.map(role=>[role,roleBinding(schema.fields,schema.profileSummaryFields,role)]));
    for (const role of roles) {
      const id = fields[role].fieldId;
      if (id && roles.some(other=>other!==role && fields[other].fieldId===id)) {
        for (const match of roles.filter(key=>fields[key].fieldId===id)) fields[match] = {status:'review'};
      }
    }
    return {version:1,taskId:task.taskId,roundId:visit.roundId,categoryId:schema.categoryId,
      ...(schema.categoryVersion ? {categoryVersion:schema.categoryVersion} : {}),fields};
  }

  function values(raw) {
    return (Array.isArray(raw) ? raw : [raw])
      .map(value=>isObject(value) ? value.label || value.name : value)
      .filter(value=>typeof value==='string' || Number.isFinite(value))
      .map(value=>String(value).trim()).filter(Boolean);
  }

  function savedStores(task,visit,fieldId) {
    const set = visit.intentStoreSet;
    const categoryId = categoryOf(task);
    if (visit.intentStoreSetState?.status==='available' && set?.version===2 && !set.partial &&
        set.taskId===task.taskId && set.roundId===visit.roundId && set.tenantId===task.tenant && set.brandId===task.brandId &&
        (!categoryId || set.categoryId===categoryId) && (!fieldId || set.fieldId===fieldId) && Array.isArray(set.stores) &&
        set.stores.length && set.stores.every(store=>typeof store?.name==='string' && store.name.trim())) {
      const names = set.stores.map(store=>store.name.trim());
      return set.stores.map((store,index)=>names.filter(name=>name===names[index]).length>1 && store.code ?
        names[index]+'（'+store.code+'）' : names[index]);
    }
    const one = visit.intentStoreIdentity;
    if (one && (!fieldId || one.fieldId===fieldId) && (!one.taskId || one.taskId===task.taskId) &&
        (!one.roundId || one.roundId===visit.roundId) && (!one.tenantId || one.tenantId===task.tenant) &&
        (!one.brandId || one.brandId===task.brandId) && (!one.categoryId || !categoryId || one.categoryId===categoryId)) {
      const original = values(visit.details?.intentStore ?? visit.intentStore);
      if (original.length===1 && original[0]===one.value) return values(one.store?.name);
    }
    return [];
  }

  function intentOptions(task,visit,fieldId) {
    const snapshot = visit.intentLevelSnapshot;
    if (!snapshot) return null;
    if (snapshot.version!==1 || snapshot.source!=='followup-intent-level' || snapshot.taskId!==task.taskId ||
        snapshot.roundId!==visit.roundId || snapshot.categoryId!==categoryOf(task)) return {status:'review'};
    if (snapshot.status==='empty') return {status:'empty'};
    if (snapshot.status!=='recorded' || !Array.isArray(snapshot.selections) || !snapshot.selections.length) return {status:'review'};
    const selected = fieldId ? snapshot.selections.filter(option=>option?.fieldId===fieldId) : snapshot.selections;
    if (!selected.length && fieldId) return null;
    if (selected.some(option=>!option?.fieldId || !option.optionId || !values(option.label).length) ||
        new Set(selected.map(option=>option.fieldId)).size!==1) return {status:'review'};
    return {status:'recorded',value:values(selected.map(option=>option.label))};
  }

  function fieldFact(raw,legacyRating=false) {
    const saved = values(raw);
    if (!saved.length) return {status:'empty'};
    if (legacyRating && saved.every(value=>ratingCode.test(value))) return {status:'recorded',value:'意向级别 '+saved.join('、')};
    return {status:'recorded',value:saved.length===1 ? saved[0] : saved};
  }

  function read(task,visit) {
    const snapshot = visit.profileSummaryBinding;
    const details = isObject(visit.details) ? visit.details : {};
    if (snapshot===undefined) {
      const oldSeries = details.intentCar ?? details.intentSeries ?? visit.intentCar;
      const oldStore = details.intentStore ?? visit.intentStore;
      const stores = savedStores(task,visit);
      return {
        level:intentOptions(task,visit) ?? (Object.hasOwn(details,'field:intentionLevel') ?
          fieldFact(details['field:intentionLevel']) : fieldFact(details.intentLevel ?? visit.intentLevel,true)),
        series:fieldFact(oldSeries),store:fieldFact(stores.length ? stores : oldStore)
      };
    }
    if (snapshot?.version!==1 || snapshot.taskId!==task.taskId || snapshot.roundId!==visit.roundId ||
        snapshot.categoryId!==categoryOf(task) || !isObject(snapshot.fields)) {
      return Object.fromEntries(roles.map(role=>[role,{status:'review'}]));
    }
    return Object.fromEntries(roles.map(role=>{
      const binding = snapshot.fields[role];
      if (['unconfigured','review'].includes(binding?.status)) return [role,{status:binding.status}];
      if (binding?.status!=='bound' || typeof binding.fieldId!=='string' || typeof binding.key!=='string') return [role,{status:'review'}];
      const raw = details[binding.key];
      if (role==='level' && !binding.legacyRating) {
        const intent = intentOptions(task,visit,binding.fieldId);
        if (intent?.status==='recorded' || intent?.status==='review' && !values(raw).length) return [role,intent];
      }
      const stores = role==='store' ? savedStores(task,visit,binding.fieldId) : [];
      return [role,fieldFact(stores.length ? stores : raw,binding.legacyRating)];
    }));
  }

  function latest(rows,stamp) {
    const entries = rows.flatMap(row=>(row.visits || []).map(visit=>({row,visit})));
    if (entries.length<2) return entries[0] || {visit:null};
    const ranges = entries.map(entry=>{
      const {at} = entry.visit;
      const start = stamp(at);
      if (!Number.isFinite(start)) return {...entry,start:-Infinity,end:Infinity};
      return {...entry,start,end:dayPattern.test(at) ? start+86400000-1 : start};
    }).sort((a,b)=>b.start-a.start);
    const [first,...older] = ranges;
    return older.every(item=>item.end<first.start) ? first : {visit:null,ambiguous:true};
  }

  const aiItems = Object.freeze({level:'意向等级',time:'通话时间',status:'通话状态',summary:'通话小结'});
  const aiMode = value=>/^ai(?:外呼|通话|会话|_?outbound)?$/i.test(String(value ?? '').replace(/\s/g,''));
  const callId = call=>call?.callId || call?.sessionId || call?.contactId || call?.cdrId || '';
  const visitCallId = visit=>visit.callId || visit.cdrId || visit.callRecordId || '';
  const method = row=>row?.callType || row?.callMode || row?.method || row?.mode;
  const knownText = value=>typeof value==='string' && !['-','—'].includes(value.trim()) ? value.trim() : '';

  function aiStatus(row,options) {
    const explicit = row.rawStatusCode ?? row.aiCallStatus ?? row.callStatus ?? row.resultLabel;
    const raw = explicit ?? row.status;
    if (typeof raw!=='string' && !Number.isFinite(raw)) return {};
    const domain = row.statusDomain || row.rawStatusDomain || 'DCC_LOCAL_LABEL';
    const key = String(raw).trim();
    if (!key) return {};
    const normalized = options.normalizeStatus?.('DCC_LOCAL_LABEL',domain,key);
    if (normalized?.state==='KNOWN') return {value:normalized.value};
    const configured = domain==='DCC_LOCAL_LABEL' &&
      options.statuses?.find(item=>[item.value,item.label].includes(key) || item.aliases?.includes(key));
    const label = configured?.label || (domain==='DCC_LOCAL_LABEL' &&
      (['正常接通','已接通','已接听','接通','ANSWERED'].includes(key) ? '已接通' :
        ['未接听','无人接听','NO_ANSWER'].includes(key) ? '无人接听' : ''));
    return label ? {value:label} : explicit==null ? {} : {review:true};
  }

  function aiLevel(row,items) {
    const raw = row.aiIntentLevel ?? row.intentionLevel ?? row.intentLevel ?? row.intention ??
      row.aiDetails?.aiIntentLevel ?? row.aiDetails?.intentionLevel ?? row.aiDetails?.intentLevel ?? row.aiDetails?.intention;
    const key = isObject(raw) ? knownText(raw.code || raw.value || raw.label || raw.name) : knownText(raw);
    if (!key) return {};
    const exact = items?.filter(item=>item.value===key) || [];
    const matches = exact.length ? exact : items?.filter(item=>item.label===key || item.aliases?.includes(key)) || [];
    return matches.length===1 ? {value:matches[0].label} : {review:true};
  }

  function aiStart(row,stamp) {
    const raw = row.startedAt ?? row.startTime ?? row.beginTime ?? row.callAt;
    if (!raw) return {};
    const parsed = stamp?.(raw);
    return !dayPattern.test(raw) && Number.isFinite(parsed) ? {value:new Date(parsed).toISOString()} : {review:true};
  }

  function mergeFacts(facts) {
    const known = [...new Set(facts.map(fact=>fact.value).filter(Boolean))];
    if (known.length>1 || facts.some(fact=>fact.review)) return {status:'review'};
    return known.length ? {status:'recorded',value:known[0]} : {status:'empty'};
  }

  function readAI(task,visit,options={}) {
    const roundId = visit.roundId;
    const rounds = [...(task.skynet?.completedRounds || []),task.skynet?.lastRound]
      .filter(round=>roundId && round?.roundId===roundId);
    const handoffs = rounds.map(round=>round.predictiveHandoff)
      .concat(roundId && task.skynet?.predictiveHandoff?.roundId===roundId ? [task.skynet.predictiveHandoff] : [])
      .filter(Boolean);
    const moved = handoffs.filter(item=>item.transferred===true);
    const recorded = visit.callMode || visit.callType;
    const roundModes = [...new Set(rounds.map(round=>round.callMethod).filter(Boolean))];
    const direct = aiMode(recorded) || !recorded && roundModes.length===1 && aiMode(roundModes[0]);
    const predicted = /^(预外呼|预测外呼|predictive)$/i.test(String(recorded || '').trim());
    if (!direct && !(predicted && moved.length)) return null;
    const review = ()=>Object.fromEntries(Object.keys(aiItems).map(key=>[key,{status:'review'}]));
    if (!roundId || !task.taskId || options.allowed===false ||
        moved.length && handoffs.some(item=>item.transferred===false)) return review();

    const pinnedAI = [...new Set([visit.aiCallId,...moved.map(item=>item.aiCallId)].filter(Boolean).map(String))];
    const parentIds = [...new Set([visit.predictiveCallId,...moved.map(item=>item.predictiveCallId),...(predicted && moved.length ? [visitCallId(visit)] : [])]
      .filter(Boolean).map(String))];
    if (pinnedAI.length>1 || parentIds.length>1 ||
        !moved.length && pinnedAI.length && visitCallId(visit) && pinnedAI[0]!==String(visitCallId(visit))) return review();
    const pinned = pinnedAI[0] || (!moved.length && visitCallId(visit) ? String(visitCallId(visit)) : '');
    const calls = (options.calls || []).filter(row=>{
      const id = callId(row);
      const tenant = row?.tenant ?? row?.tenantId;
      return id && (!pinned || String(id)===pinned) && tenant===task.tenant &&
        (!row.tenantId || row.tenantId===task.tenant) &&
        (!row.brandId || row.brandId===task.brandId) &&
        (!row.enterpriseId || String(row.enterpriseId)===String(options.enterpriseId || task.enterpriseId || '')) &&
        (row.nurtureTaskId || row.taskId)===task.taskId && row.roundId===roundId &&
        aiMode(method(row)) && row.aiResultFinal!==false && row.saved!==false && !row.draft && !row.isDraft &&
        row.ended!==false && !['draft','草稿','requested','active','calling','通话中','呼叫中'].includes(row.status) &&
        (!parentIds.length || row.predictiveParentCallId===parentIds[0] || pinnedAI.length && !row.predictiveParentCallId);
    });
    if (!calls.length || new Set(calls.map(call=>String(callId(call)))).size!==1 ||
        new Set(calls.map(call=>call.supplierId || call.platform).filter(Boolean)).size>1) return review();

    const savedVisit = direct && (visit.callId || visit.aiCallId || visit.cdrId || visit.callRecordId) &&
      [visit.aiCallId,visitCallId(visit)].some(id=>id && String(id)===String(callId(calls[0]))) ?
      {aiIntentLevel:visit.aiIntentLevel,aiDetails:visit.aiDetails,aiSummary:visit.aiSummary} : null;
    const results = savedVisit ? [...calls,savedVisit] : calls;
    return {
      level:mergeFacts(results.map(call=>aiLevel(call,options.intentLevels))),
      time:mergeFacts(calls.map(call=>aiStart(call,options.stamp))),
      status:mergeFacts(calls.map(call=>aiStatus(call,options))),
      summary:mergeFacts(results.map(call=>({value:knownText(call.aiSummary ?? call.callSummary ?? call.summary ??
        call.aiDetails?.aiSummary ?? call.aiDetails?.callSummary ?? call.aiDetails?.summary)})))
    };
  }

  function normalizeBindings(input) {
    if (input===undefined) return {};
    if (!isObject(input) || Object.keys(input).some(role=>!roles.includes(role) ||
        typeof input[role]!=='string' || !input[role] || input[role]!==input[role].trim()) ||
        new Set(Object.values(input)).size!==Object.keys(input).length) return null;
    return {...input};
  }

  function adaptCatalog(html) {
    function replace(from,to) {
      const index = html.indexOf(from);
      if (index<0 || html.indexOf(from,index+from.length)>=0) throw Error('无法定位末次回访摘要字段配置。');
      html = html.slice(0,index)+to+html.slice(index+from.length);
    }
    replace("    const validBinding=binding=>object(binding)", `    const profileSummaryFields=root.parent.DCustomerFollowupSummary.normalizeBindings(input.profileSummaryFields);
    if(profileSummaryFields===null)return fail('摘要字段须来自当前分类，每个填写字段只能用于一个摘要项。');
    const validBinding=binding=>object(binding)`);
    replace("...(flowBinding?{flowBinding}:{}),...(flowBindingHistory?{flowBindingHistory}:{})}};",
      "...(flowBinding?{flowBinding}:{}),...(flowBindingHistory?{flowBindingHistory}:{}),...(input.profileSummaryFields!==undefined?{profileSummaryFields}:{})}};");
    replace("      if (row.fields.some(ref=>fieldUsage(target.fields.find(field=>field.id===ref.fieldId))!=='FOLLOWUP'))",
      `      if (input.profileSummaryFields===undefined && priorCategory?.profileSummaryFields) row.profileSummaryFields=clone(priorCategory.profileSummaryFields);
      if (row.profileSummaryFields) {
        const available=row.fields.filter(ref=>ref.enabled).map(ref=>target.fields.find(field=>field.id===ref.fieldId));
        for (const [role,id] of Object.entries(row.profileSummaryFields)) {
          if(priorCategory?.profileSummaryFields?.[role]!==id &&
             !root.parent.DCustomerFollowupSummary.candidates(available,role).some(field=>field.id===id))
            return fail('摘要来源字段已停用、移除或类型不适用，请在「末次回访摘要字段」重新选择。');
        }
      }
      if (row.fields.some(ref=>fieldUsage(target.fields.find(field=>field.id===ref.fieldId))!=='FOLLOWUP'))`);

    replace('  function categoryEditor(data) {', String.raw`  function summaryFieldSettings(data){
    const summary=window.parent.DCustomerFollowupSummary;
    const fields=editor.values.fields.filter(ref=>ref.enabled!==false).map(ref=>data.fields.find(field=>field.id===ref.fieldId)).filter(Boolean);
    return Object.entries(summary.items).map(([role,label])=>{
      const selected=editor.values.profileSummaryFields?.[role]||'';
      const options=summary.candidates(fields,role);
      const inferred=summary.roleBinding(fields,{},role);
      const automatic=inferred.status==='bound'?'自动识别 · '+inferred.label:
        inferred.status==='review'?'自动识别 · 请指定来源':'自动识别 · 未配置';
      const invalid=selected&&!options.some(field=>field.id===selected)?'<option selected disabled value="'+esc(selected)+'">原字段已不可用</option>':'';
      return '<label class="field"><span>'+esc(label)+'</span><select aria-label="'+esc(label)+'的摘要来源" data-profile-summary-role="'+esc(role)+'" '+
        (editor.previewOnly?'disabled ':'')+'onchange="BusinessConfiguration.setProfileSummaryField(this.dataset.profileSummaryRole,this.value)">'+
        '<option value="">'+esc(automatic)+'</option>'+invalid+options.map(field=>'<option value="'+esc(field.id)+'" '+
          (field.id===selected?'selected':'')+'>'+esc(field.label)+'</option>').join('')+'</select></label>';
    }).join('');
  }
  function setProfileSummaryField(role,fieldId){
    if(!isActive()||editor.previewOnly||editor.kind!=='category'||activeUsage()==='IMPORT'||
        !Object.hasOwn(window.parent.DCustomerFollowupSummary.items,role))return;
    const summary=editor.values.profileSummaryFields||={};
    if(fieldId)summary[role]=fieldId;
    else delete summary[role];
    clearError();
  }
  function categoryEditor(data) {`);
    replace('<div id="business-category-cards">${categoryCards(data)}</div>',
      '${!importing&&!editor.scope.legacy&&editor.scope.brandId?`<details class="business-field-card"><summary>末次回访摘要字段</summary><div id="business-profile-summary-fields" class="business-category-basics">${summaryFieldSettings(data)}</div></details>`:\'\'}<div id="business-category-cards">${categoryCards(data)}</div>');
    replace('      if(node) node.innerHTML=categoryCards(data);',
      "      if(node) node.innerHTML=categoryCards(data);\n      const summaryFields=document.getElementById('business-profile-summary-fields');\n      if(summaryFields) summaryFields.innerHTML=summaryFieldSettings(data);");
    replace("'fields','importFields','businessFamily','familyId'].filter(key=>Object.hasOwn(editor.values,key))",
      "'fields','importFields','businessFamily','familyId','profileSummaryFields'].filter(key=>Object.hasOwn(editor.values,key))");
    replace('setCategoryField,setOption,addOption,removeOption,openRoute,save,',
      'setCategoryField,setProfileSummaryField,setOption,addOption,removeOption,openRoute,save,');
    return html;
  }

  window.DCustomerFollowupSummary = Object.freeze({items,aiItems,candidates,roleBinding,capture,read,readAI,latest,normalizeBindings,adaptCatalog});
})();
