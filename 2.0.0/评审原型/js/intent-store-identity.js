/* Resolve only a saved, explicitly selected store identity. No provider query or
 * display-name fallback is performed while preparing an internal delivery. */
(() => {
  'use strict';
  const dealerDictionary='NEV_TEST_DRIVE_DEALER';
  const object=value=>Boolean(value&&typeof value==='object'&&!Array.isArray(value));
  const text=value=>typeof value==='string'?value.trim():'';
  const code=value=>typeof value==='string'&&value===value.trim()&&value.length>0&&value.length<=200&&!/[\u0000-\u001f\u007f]/.test(value);
  const own=(value,key)=>Boolean(value&&Object.hasOwn(value,key));
  const copy=value=>JSON.parse(JSON.stringify(value));
  const failed=(status,reason)=>({status,reason});
  function stop(status,reason){const error=Error(reason);error.status=status;throw error;}
  const roundOf=task=>text(task?.roundId||task?.skynet?.roundId);
  function scopeFor(context,task){
    const current=window.DSession?.context?.();
    if(!current||current.account?.id!==context?.account?.id||current.scope?.id!==context?.scope?.id||
        current.scope?.tenant?.brandId!==context?.scope?.tenant?.brandId||current.scope.kind!=='tenant'||
        String(current.scope?.tenant?.enterpriseId||'')!==String(context?.scope?.tenant?.enterpriseId||'')||
        current.scope.tenant?.enabled!==true||!text(current.scope.tenant.brandId)||!task||
        task.tenant!==current.scope.id||task.brandId&&task.brandId!==current.scope.tenant.brandId||
        !text(task.taskId)||!roundOf(task)||task.roundId&&task.skynet?.roundId&&task.roundId!==task.skynet.roundId) {
      stop('unavailable','当前任务、轮次、租户或品牌无法核对。');
    }
    if(window.DRolePermissions?.moduleEnabled&&window.DRolePermissions.moduleEnabled('cloud',current)!==true)stop('unavailable','当前租户未开通此业务范围。');
    const session=window.DSession,allowed=id=>session.allowed?.(id,current)===true;
    const role=session.roleKey?.(current)||'';
    const manager=(/_admin$/.test(role)||session.isGlobalAdministrator?.(current)===true)&&
      (allowed('PAGE-2226')||allowed('PAGE-21008'));
    const state=window.DReview21?.state?.();
    if(!state)stop('unavailable','当前任务资料尚未就绪，请重新打开后核对意向门店。');
    if(state&&window.DReview21?.isLatest&&window.DReview21.isLatest(state)!==true)stop('unavailable','任务资料已更新，请重新打开后核对意向门店。');
    const ownSeats=(state?.seats||[]).filter(seat=>seat.accountId===current.account.id&&seat.tenant===current.scope.id&&
      (!seat.brandId||seat.brandId===current.scope.tenant.brandId)&&seat.enabled===true&&seat.bindingState==='已关联');
    if(!manager&&!(allowed('PAGE-2202')&&ownSeats.some(seat=>seat.id===task.ownerId)))stop('unavailable','当前账号无权核对此任务的意向门店。');
    if(state){
      const matches=Array.isArray(state.records)?state.records.filter(row=>row.id===task.id&&row.taskId===task.taskId&&row.tenant===task.tenant):[];
      const saved=matches[0];
      if(state.tenant!==current.scope.id||matches.length!==1||saved.brandId&&saved.brandId!==current.scope.tenant.brandId||
          saved.ownerId!==task.ownerId||roundOf(saved)!==roundOf(task)||
          (saved.categoryContext||saved.categoryId||saved.skynet?.categoryId)!==(task.categoryContext||task.categoryId||task.skynet?.categoryId)) {
        stop('unavailable','当前任务记录、负责坐席或轮次已变化，请重新打开。');
      }
    }
    return {current,tenantId:current.scope.id,brandId:current.scope.tenant.brandId,taskId:task.taskId,roundId:roundOf(task),
      enterpriseId:String(current.scope.tenant.enterpriseId||'')};
  }
  function native(scope){
    const root=window.document?.querySelector?.('iframe[data-native-module="cloud"]')?.contentWindow;
    const current=root?.DNativeContext?.context;
    if(!root||current?.account?.id!==scope.current.account.id||current?.scope?.id!==scope.tenantId||
        current.scope.tenant?.brandId!==scope.brandId||String(current.scope.tenant?.enterpriseId||'')!==scope.enterpriseId)stop('unavailable','门店字段目录的身份或品牌已变化。');
    return root;
  }
  function liveSchema(scope,task){
    const root=native(scope),schema=window.DReview21DccFollowupFields?.taskForm?.(task,root,scope.current);
    const categoryId=task.categoryContext||task.categoryId||task.skynet?.categoryId;
    if(!schema||!Array.isArray(schema.fields)||!text(schema.categoryId)||categoryId&&schema.categoryId!==categoryId) {
      stop('unavailable','当前任务的意向门店填写字段无法核对。');
    }
    return {root,schema};
  }
  function intentField(schema){
    const fields=schema.fields.filter(field=>field&&field.enabled!==false&&
      (window.DReview21DccFollowupFields?.fieldKey?.(field)==='intentStore'||field.businessKey==='intentStore'||field.key==='intentStore'));
    if(!fields.length)stop('missing','当前分配规则关联的填写配置没有有效意向门店字段。');
    if(fields.length!==1)stop('ambiguous','当前填写配置存在多个意向门店字段，请先明确字段关联。');
    return fields[0];
  }
  function keysFor(field){return [...new Set(['intentStore',field.id,'field:'+field.id,text(field.businessKey),text(field.key)].filter(Boolean))];}
  function presentValue(container,field){
    const entries=keysFor(field).filter(key=>own(container,key)).map(key=>container[key]);
    if(!entries.length)return {present:false};
    const tokens=entries.map(token);
    if(new Set(tokens).size!==1)stop('ambiguous','同一意向门店字段保存了不同的选择编码，请核对本轮填写。');
    return {present:true,value:entries[0],token:tokens[0]};
  }
  function token(value){
    if(value==null||value==='')return '';
    if(Array.isArray(value)){
      const entries=value.filter(item=>item!=null&&item!=='');
      if(entries.length>1)stop('ambiguous','本次选择了多个意向门店，不能自动认定唯一接收租户。');
      return entries.length?token(entries[0]):'';
    }
    if(object(value)){
      if(!code(value.code))stop('unavailable','接口门店选择缺少有效的真实编码。');
      return value.code;
    }
    if(!code(value))stop('unavailable','意向门店选择编码格式无效，不能按名称或数值猜测。');
    return value;
  }
  function one(value){return Array.isArray(value)?value.filter(item=>item!=null&&item!=='')[0]:value;}
  function sourceInfo(scope,root,source){
    if(!object(source)||!text(source.dictionaryId)||source.brandId&&source.brandId!==scope.brandId) {
      stop('unavailable','意向门店来源与当前品牌不一致或缺少准确来源标识。');
    }
    const model=root.BusinessData,entry=model?.entry?.(source.dictionaryId),capability=model?.capability?.(entry?.capabilityId);
    const use={tenantId:scope.tenantId,enterpriseId:scope.enterpriseId,brandId:scope.brandId};
    if(!entry||entry.enabled!==true||entry.brandId!==scope.brandId||capability?.kind!=='store'||
        model.available?.(entry.id,use)!==true||source.capabilityId&&source.capabilityId!==entry.capabilityId) {
      stop('unavailable','意向门店的取数接口已停用、跨品牌或不再是可用门店来源。');
    }
    const version=model.sourceVersion?.(entry.id,use);
    if(!text(version)||!text(source.sourceVersion)||version!==source.sourceVersion)stop('unavailable','意向门店来源版本已变化，请重新确认本轮门店。');
    return {sourceId:entry.id,capabilityId:entry.capabilityId,sourceVersion:version};
  }
  function resolveField(scope,root,field,selection){
    const value=token(selection),raw=one(selection);
    if(!value)stop('missing','本轮尚未填写可核对的意向门店。');
    const common={brandId:scope.brandId,fieldId:field.id,value};
    if(field.foundationDictionaryCode){
      if(field.foundationDictionaryCode!==dealerDictionary)stop('unavailable','意向门店字段引用的不是门店基础字典。');
      const data=window.DReview21FoundationDictionary?.read?.(scope.brandId);
      const rows=data?.items?.[dealerDictionary];if(!Array.isArray(rows))stop('unavailable','当前品牌的门店基础字典暂不可读取。');
      const matches=rows.filter(row=>row?.code===value);
      if(matches.length>1)stop('ambiguous','同一门店字典选项存在多条定义，请先核对。');
      const row=matches[0];if(!row||row.status!=='启用')stop('unavailable','已填写的意向门店字典项已移除或停用。');
      if(!code(row.externalStoreCode)||!object(row.externalSource))stop('unavailable','该历史门店只有本地字典编码，尚未关联真实外部门店编码。');
      const source=sourceInfo(scope,root,row.externalSource);
      return {...common,...source,code:row.externalStoreCode,name:text(row.externalStoreSnapshot?.name)||text(row.name)};
    }
    if(field.type==='interface'){
      if(!object(raw)||raw.state!=='valid'||raw.entryId!==field.dictionaryId||!text(raw.name)) {
        stop('unavailable','意向门店接口选择尚未有效确认，请重新选择，不能仅用显示名称或普通选项ID下发。');
      }
      const source=sourceInfo(scope,root,{dictionaryId:raw.entryId,sourceVersion:raw.sourceVersion,brandId:scope.brandId});
      return {...common,...source,code:value,name:text(raw.name)};
    }
    if(!['select','multiselect'].includes(field.type))stop('unavailable','意向门店没有保存带业务编码的选项，不能按手填名称匹配租户。');
    const matches=(field.options||[]).filter(option=>option&&option.enabled!==false&&(option.id===value||option.value===value));
    if(matches.length>1)stop('ambiguous','已填写的意向门店选项标识重复，请先核对字段配置。');
    const option=matches[0];if(!option)stop('unavailable','已填写的意向门店选项已失效，请重新确认。');
    const candidates=[option.code,option.businessKey].filter(item=>item!=null&&item!=='');
    if(!candidates.length||candidates.some(item=>!code(item)))stop('unavailable','意向门店选项尚未配置真实门店业务编码。');
    if(new Set(candidates).size!==1)stop('ambiguous','意向门店选项的业务编码定义不一致，请先核对。');
    const source=option.externalSource?sourceInfo(scope,root,option.externalSource):{};
    return {...common,...source,code:candidates[0],name:text(option.label)||text(option.name)};
  }
  function selectionFrom(source,field){
    const selected=presentValue(source?.options,field),details=presentValue(source?.details,field);
    if(selected.present){
      if(selected.token&&details.present&&!details.token)stop('unavailable','本轮意向门店的填写值与保存的选项编码不一致。');
      return selected;
    }
    if(details.present&&object(one(details.value))&&field.type==='interface')return details;
    if(details.present&&details.token)stop('unavailable','本轮意向门店只保存了显示名称，没有可核对的选项编码。');
    return {present:details.present,value:'',token:''};
  }
  function capture(context,task,schema,source){
    try {
      const scope=scopeFor(context,task),live=liveSchema(scope,task),field=intentField(live.schema);
      const frozen=schema&&Array.isArray(schema.fields)?intentField(schema):field;
      if(['id','type','foundationDictionaryCode','dictionaryId'].some(key=>(frozen[key]||'')!==(field[key]||''))||
          schema?.categoryId&&schema.categoryId!==live.schema.categoryId)stop('unavailable','本轮意向门店填写字段已变化，请重新打开表单。');
      if(source?.roundId&&source.roundId!==scope.roundId)stop('unavailable','本轮意向门店与当前任务轮次不一致。');
      const selected=selectionFrom(source,field),store=resolveField(scope,live.root,field,selected.value);
      const original=resolveField(scope,live.root,frozen,selected.value);
      if(['code','sourceId','capabilityId','sourceVersion'].some(key=>(original[key]||'')!==(store[key]||'')))stop('unavailable','本轮门店选项的业务编码或来源已变化，请重新打开表单。');
      return {status:'available',store,snapshot:{version:1,taskId:scope.taskId,roundId:scope.roundId,tenantId:scope.tenantId,
        brandId:scope.brandId,categoryId:live.schema.categoryId,fieldId:field.id,value:store.value,store:copy(store)}};
    }catch(error){return failed(error.status||'unavailable',error.message||'本轮意向门店无法核对。');}
  }
  function checkSavedState(visit,scope){
    if(!own(visit,'intentStoreIdentityState'))return;
    const saved=visit.intentStoreIdentityState;
    if(!object(saved)||saved.version!==1||!['available','missing','ambiguous','unavailable'].includes(saved.status)) {
      stop('unavailable','本轮意向门店确认状态无法核对，请补录本轮门店后再下发。');
    }
    if(saved.status!=='available')stop(saved.status,(text(saved.reason)||'本轮意向门店来源尚未确认。')+' 请补录本轮门店并重新确认接收租户。');
    const snapshot=visit.intentStoreIdentity;
    if(!object(snapshot)||snapshot.version!==1||snapshot.taskId!==scope.taskId||snapshot.roundId!==scope.roundId||
        snapshot.tenantId!==scope.tenantId||snapshot.brandId!==scope.brandId||!text(snapshot.categoryId)||!text(snapshot.fieldId)||
        !code(snapshot.value)||!object(snapshot.store)||!code(snapshot.store.code)||snapshot.store.brandId!==scope.brandId||
        snapshot.store.fieldId!==snapshot.fieldId||snapshot.store.value!==snapshot.value) {
      stop('unavailable','本轮门店确认缺少有效来源快照，请补录本轮门店后再下发。');
    }
  }
  function currentVisit(task,scope){return [...(task.followupHistory||[])].reverse().find(item=>item?.roundId===scope.roundId);}
  function selectionSignature(container,field){
    const safe=value=>{
      if(value==null||typeof value==='boolean'||typeof value==='number')return value;
      if(typeof value==='string')return value.slice(0,500);
      if(Array.isArray(value))return value.slice(0,50).map(safe);
      if(object(value))return Object.fromEntries(['code','entryId','sourceVersion','state'].filter(key=>own(value,key))
        .map(key=>[key,typeof value[key]==='string'?value[key].slice(0,500):typeof value[key]]));
      return typeof value;
    };
    return keysFor(field).filter(key=>own(container,key)).map(key=>[key,safe(container[key])]);
  }
  function candidates(context,task){
    try {
      const scope=scopeFor(context,task),live=liveSchema(scope,task),field=intentField(live.schema);
      const info={id:field.id,label:field.label||'意向门店',type:field.type};
      if(!['select','multiselect'].includes(field.type))return {status:'unavailable',field:info,rows:[],signature:'',
        reason:field.type==='interface'?'当前门店是接口选择字段，请回到原填写流程重新查询并确认唯一门店。':
          '当前门店字段没有可选门店枚举，请回到原填写流程确认唯一门店。'};
      const rows=[],seen=new Set();
      for(const option of field.options||[]){
        if(option?.enabled===false)continue;
        const value=option?.id||option?.value;
        if(!code(value))stop('unavailable','意向门店候选缺少有效选项标识，请先维护填写配置。');
        if(seen.has(value))stop('ambiguous','意向门店候选选项标识重复，请先维护填写配置。');
        seen.add(value);
        const store=resolveField(scope,live.root,field,value);
        rows.push({value,label:text(option.label)||store.name,store});
      }
      if(!rows.length)return {status:'missing',field:info,rows:[],signature:'',reason:'当前意向门店字段没有可精确确认的已启用候选。'};
      const visit=currentVisit(task,scope),snapshot=visit?.intentStoreIdentity;
      const signature=JSON.stringify({version:1,accountId:scope.current.account.id,tenantId:scope.tenantId,brandId:scope.brandId,
        taskId:scope.taskId,roundId:scope.roundId,ownerId:task.ownerId,categoryId:live.schema.categoryId,
        field:{id:field.id,type:field.type,dictionaryId:field.dictionaryId||'',foundationDictionaryCode:field.foundationDictionaryCode||''},
        candidates:rows.map(row=>[row.value,row.store.code,row.store.brandId,row.store.sourceId||'',row.store.capabilityId||'',row.store.sourceVersion||''])
          .sort((a,b)=>a[0].localeCompare(b[0])),
        current:{visitId:visit?.visitId||'',options:selectionSignature(visit?.options,field),taskOptions:selectionSignature(task.visitOptionValues,field),
          marker:visit?.intentStoreIdentityState?[visit.intentStoreIdentityState.version,visit.intentStoreIdentityState.status]:null,
          saved:snapshot?[snapshot.version,snapshot.fieldId,snapshot.value,snapshot.store?.code,snapshot.store?.sourceId||'',snapshot.store?.sourceVersion||'']:null}});
      return {status:'available',field:info,rows,signature};
    }catch(error){return {...failed(error.status||'unavailable',error.message||'意向门店候选暂不可读取。'),rows:[],signature:''};}
  }
  function resolve(context,task){
    try {
      const scope=scopeFor(context,task),visit=currentVisit(task,scope);
      if(!visit)stop('missing','当前轮次尚无可核对的正式回访意向门店，请先保存本轮填写。');
      checkSavedState(visit,scope);
      const live=liveSchema(scope,task),field=intentField(live.schema);
      const record=presentValue(task.visitOptionValues,field),ownOption=presentValue(visit.options,field);
      const saved=selectionFrom(!ownOption.present&&record.present?{...visit,options:task.visitOptionValues}:visit,field);
      if(saved.present&&saved.token&&record.present&&saved.token!==record.token)stop('unavailable','本轮回访与当前任务保存的意向门店编码不一致。');
      // Older visits did not save options; their current-round task option IDs
      // remain usable. An explicitly cleared visit must never inherit old data.
      const selected=saved.present?saved:record;
      const snapshot=visit.intentStoreIdentity;
      if(snapshot){
        if(!object(snapshot)||snapshot.version!==1||snapshot.taskId!==scope.taskId||snapshot.roundId!==scope.roundId||
            snapshot.tenantId!==scope.tenantId||snapshot.brandId!==scope.brandId||snapshot.categoryId!==live.schema.categoryId||
            snapshot.fieldId!==field.id||!object(snapshot.store)||snapshot.store.brandId!==scope.brandId||
            snapshot.value!==selected.token||snapshot.store.value!==selected.token)stop('unavailable','本轮意向门店已改变，原门店来源快照不能用于新的下发。');
      }
      const store=resolveField(scope,live.root,field,selected.value);
      if(snapshot&&['code','sourceId','capabilityId','sourceVersion','fieldId','value'].some(key=>(snapshot.store[key]||'')!==(store[key]||''))) {
        stop('unavailable','本轮意向门店编码或来源版本已变化，请重新核对后再下发。');
      }
      return {status:'available',store};
    }catch(error){return failed(error.status||'unavailable',error.message||'本轮意向门店无法核对。');}
  }
  // Round-scoped selection is separate from the historical single-receiver contract.
  const storeField = field => field && field.usage!=='IMPORT' &&
    (window.DReview21DccFollowupFields?.fieldKey?.(field)==='intentStore' ||
      field.businessKey==='intentStore' || field.key==='intentStore');
  function formSchema(schema) {
    if (!Array.isArray(schema?.fields)) return schema;
    return {...schema,fields:schema.fields.map(field=>storeField(field)
      ? {...field,required:false,allowEmptyRoundStore:true} : field)};
  }
  function clearPreviousStores(schema,details,options) {
    const keys=new Set(['intentStore']);
    for (const field of schema?.fields || []) if (storeField(field)) for (const key of keysFor(field)) keys.add(key);
    for (const key of keys) {
      if (details) delete details[key];
      if (options) delete options[key];
    }
  }
  function setField(schema) {
    const fields=schema.fields.filter(field=>field.enabled!==false && storeField(field));
    if (fields.length>1) stop('ambiguous','本轮有多个已启用的意向门店字段，须核对来源。');
    return fields[0] || null;
  }
  function selections(value) {
    if (value==null || value==='') return [];
    const values=Array.isArray(value)?value:[value];
    if (values.some(item=>Array.isArray(item) || item==null || item===''))
      stop('unavailable','门店集合含有空项或无效的选择格式。');
    return values.map(item=>{
      if (!object(item)) {
        if (!code(item)) stop('unavailable','本轮门店缺少可核对的文本选项编码。');
        return item;
      }
      if (!code(item.code)) stop('unavailable','本轮接口门店缺少有效的真实编码。');
      return {code:item.code,entryId:item.entryId,sourceVersion:item.sourceVersion,state:item.state,name:item.name};
    });
  }
  const selectionKey = item => typeof item==='string'?JSON.stringify([item]):
    JSON.stringify([item.code,item.entryId,item.sourceVersion,item.state]);
  function selectedSet(container,field) {
    const keys=field ? keysFor(field) : ['intentStore'];
    const found=keys.filter(key=>own(container,key)).map(key=>selections(container[key]));
    const signature=list=>JSON.stringify([...new Set(list.map(selectionKey))].sort());
    if (found.some(list=>signature(list)!==signature(found[0])))
      stop('ambiguous','同一意向门店字段保留了不一致的选择，请核对本轮填写。');
    return found.length ? found[0] : null;
  }
  function readSelections(visit,field) {
    const picked=selectedSet(visit.options,field);
    const keys=field?keysFor(field):['intentStore'];
    const details=keys.filter(key=>own(visit.details,key)).map(key=>visit.details[key]);
    const filled=v=>v!=null && v!=='' && (!Array.isArray(v)||v.length>0);
    if (picked?.length) {
      if (details.some(v=>!filled(v))) stop('unavailable','本轮门店的填写值与已保存选择不一致。');
      return picked;
    }
    if (details.some(filled)) {
      if (!picked && field?.type==='interface') return selectedSet(visit.details,field) || [];
      stop('unavailable','本轮门店只有显示值，缺少可核对的选项编码。');
    }
    return [];
  }
  function storeIdentity(store) {
    return JSON.stringify([store.brandId,store.sourceId||'',store.capabilityId||'',store.code]);
  }
  function sourceStamp(store) {
    return JSON.stringify([storeIdentity(store),store.sourceVersion||'',store.fieldId,store.value]);
  }
  const failedSet = error => ({status:error.status||'unavailable',reason:error.message||'本轮意向门店无法核对。',stores:[]});
  function matchesVisit(scope,source) {
    return source && source.roundId===scope.roundId && (!source.taskId || source.taskId===scope.taskId) &&
      !source.draft && !source.isDraft && source.saved!==false && !['draft','草稿'].includes(source.status);
  }
  function setProjection(scope,root,categoryId,field,original,raw) {
    const options=[...new Map(raw.map(item=>[selectionKey(item),item])).values()];
    if (options.length && !field) stop('unavailable','本轮填写的意向门店字段已失效。');
    const stores=new Map(), proof=[],sourcesByCode=new Map();
    for (const selected of options) {
      if (field.foundationDictionaryCode && [field,original].some(def=>
        (def.options||[]).filter(o=>o.enabled!==false && (o.id===selected || o.value===selected)).length!==1))
        stop('unavailable','本轮门店字典选项已不在可选范围内。');
      const store=resolveField(scope,root,field,selected);
      const frozen=original===field?store:resolveField(scope,root,original,selected);
      if (sourceStamp(store)!==sourceStamp(frozen)) stop('unavailable','门店 '+store.code+' 的原选项、业务编码或来源已变化。');
      const identity=storeIdentity(store);
      if (sourcesByCode.has(store.code) && sourcesByCode.get(store.code)!==identity)
        stop('ambiguous','门店编码 '+store.code+' 对应多个不同来源，请先核对。');
      sourcesByCode.set(store.code,identity);
      if (!stores.has(identity)) stores.set(identity,store);
      proof.push({selected,identity:sourceStamp(store)});
    }
    if (stores.size>1 && field.type!=='multiselect' && !(field.type==='interface' && field.selectionMode==='multiple'))
      stop('unavailable','该意向门店字段为单选，保存的多个门店需重新核对。');
    const result=[...stores.values()];
    const status=result.length?'available':'empty';
    return {status,stores:result,snapshot:{version:2,taskId:scope.taskId,roundId:scope.roundId,
      tenantId:scope.tenantId,brandId:scope.brandId,categoryId,fieldId:field?.id||'',fieldType:field?.type||'',
      dictionaryId:field?.dictionaryId||'',foundationDictionaryCode:field?.foundationDictionaryCode||'',
      selections:proof,stores:copy(result)}};
  }
  function captureSet(context,task,schema,visit) {
    try {
      const scope=scopeFor(context,task);
      if (!matchesVisit(scope,visit)) stop('unavailable','填写记录与当前任务或轮次不一致。');
      const live=liveSchema(scope,task),field=setField(live.schema),original=schema?setField(schema):field;
      if (schema && (schema.categoryId!==live.schema.categoryId ||
          ['id','type','foundationDictionaryCode','dictionaryId'].some(key=>(original?.[key]||'')!==(field?.[key]||''))))
        stop('unavailable','本轮意向门店填写字段已变化，请重新核对。');
      const picked=readSelections(visit,field);
      try {
        return setProjection(scope,live.root,live.schema.categoryId,field,original,picked);
      } catch(error) {
        // Preserve the original choice IDs and every verifiable identity. This
        // evidence permits an explicit correction, never a partial submission.
        const result=failedSet(error);
        if (!field || !['select','multiselect'].includes(field.type) || picked.some(id=>!code(id))) return result;
        const ids=[...new Set(picked)];
        if (!ids.length || field.type==='select' && ids.length!==1) return result;
        const proof=setProjection(scope,live.root,live.schema.categoryId,field,original,[]).snapshot;
        for (const id of ids) {
          try {
            const single=setProjection(scope,live.root,live.schema.categoryId,field,original,[id]);
            proof.selections.push(...single.snapshot.selections);
            proof.stores.push(...single.stores);
          } catch (choiceError) {
            proof.selections.push({selected:id,identity:null,reason:choiceError.message});
          }
        }
        if (!proof.selections.some(ref=>ref.identity===null)) return result; // A collective ambiguity cannot be corrected item by item.
        proof.partial=true;
        return {...result,snapshot:proof};
      }
    } catch(error) { return failedSet(error); }
  }
  function validateSet(context,task,snapshot) {
    try {
      const scope=scopeFor(context,task);
      const category=task.categoryContext||task.categoryId||task.skynet?.categoryId;
      if (!object(snapshot)||snapshot.version!==2||snapshot.tenantId!==scope.tenantId||snapshot.brandId!==scope.brandId||
          snapshot.taskId!==scope.taskId||snapshot.roundId!==scope.roundId||snapshot.categoryId!==category||
          !Array.isArray(snapshot.stores)||!Array.isArray(snapshot.selections)||snapshot.partial)
        stop('unavailable','保存的门店集合与任务、分类或轮次不符。');
      // A confirmed empty round remains empty even if a manager subsequently changes its catalog.
      if (!snapshot.selections.length && !snapshot.stores.length) return {status:'empty',stores:[],snapshot:copy(snapshot)};
      const live=liveSchema(scope,task),field=setField(live.schema);
      if (!field || field.id!==snapshot.fieldId || field.type!==snapshot.fieldType ||
          (field.dictionaryId||'')!==snapshot.dictionaryId || (field.foundationDictionaryCode||'')!==snapshot.foundationDictionaryCode)
        stop('unavailable','原意向门店字段或来源已变化，须重新核对。');
      const raw=snapshot.selections.map(ref=>ref.selected);
      const current=setProjection(scope,live.root,live.schema.categoryId,field,field,raw);
      if (JSON.stringify(current.snapshot.selections.map(r=>r.identity))!==JSON.stringify(snapshot.selections.map(r=>r.identity)) ||
          JSON.stringify(current.stores.map(sourceStamp))!==JSON.stringify(snapshot.stores.map(sourceStamp)))
        stop('unavailable','本轮门店身份或来源版本与保存时不一致。');
      return current;
    } catch(error) {return failedSet(error);}
  }
  function resolveSet(context,task,source) {
    try {
      const scope=scopeFor(context,task);
      const visits=source?[source]:(task.followupHistory||[]).filter(v=>matchesVisit(scope,v));
      if (visits.length>1) stop('ambiguous','同一轮存在多份正式回访，请核对原门店集合。');
      if (!visits.length) stop('unavailable','未找到该任务本轮正式完成的回访。');
      const visit=visits[0];
      if (!matchesVisit(scope,visit)) stop('unavailable','回访不属于当前任务本轮。');
      if (own(visit,'intentStoreSetState') || own(visit,'intentStoreSet')) {
        const marker=visit.intentStoreSetState;
        if (!marker || marker.version!==2 || !['available','empty'].includes(marker.status))
          stop(marker?.status==='ambiguous'?'ambiguous':'unavailable',marker?.reason||'本轮保存的门店来源尚待核对。');
        const result=validateSet(context,task,visit.intentStoreSet);
        if (!['available','empty'].includes(result.status)) return result;
        if (result.status!==marker.status) stop('unavailable','本轮门店确认状态与原集合不一致。');
        const field={id:visit.intentStoreSet.fieldId,businessKey:'intentStore',type:visit.intentStoreSet.fieldType};
        const hasRaw=keysFor(field).some(k=>own(visit.options,k)||own(visit.details,k));
        if (hasRaw) {
          const actual=readSelections(visit,field);
          const signature=list=>JSON.stringify([...new Set(list.map(selectionKey))].sort());
          if (signature(actual)!==signature(visit.intentStoreSet.selections.map(ref=>ref.selected)))
            stop('unavailable','原回访门店与所存选项已不同，请重新核对本轮。');
        }
        return result;
      }
      const schema=task.followupSchema?.roundId===scope.roundId?task.followupSchema:null;
      if (own(visit,'intentStoreIdentityState') || own(visit,'intentStoreIdentity')) {
        const marker=visit.intentStoreIdentityState;
        if(marker?.status==='missing' && !visit.intentStoreIdentity) {
          const fresh=captureSet(context,task,schema,visit);
          return fresh.status==='empty'?fresh:failedSet(Error('旧记录的空门店状态与所存选择不一致。'));
        }
        checkSavedState(visit,scope);
        const proof=visit.intentStoreIdentity;
        if (!proof || proof.version!==1||proof.tenantId!==scope.tenantId||proof.brandId!==scope.brandId||
            proof.taskId!==scope.taskId||proof.roundId!==scope.roundId||!object(proof.store))
          stop('unavailable','旧回访的门店身份无法核对。');
        const fieldInfo={id:proof.fieldId,businessKey:'intentStore'};
        let frozenVisit=visit;
        if (!keysFor(fieldInfo).some(key=>own(visit.options,key))) {
          const definition=(schema||liveSchema(scope,task).schema).fields.find(field=>field.id===proof.fieldId);
          const choice=definition?.type==='interface' ? {code:proof.store.code,name:proof.store.name,state:'valid',
            entryId:proof.store.sourceId,sourceVersion:proof.store.sourceVersion} : proof.value;
          frozenVisit={...visit,options:{...visit.options,intentStore:choice}};
        }
        const current=captureSet(context,task,schema,frozenVisit);
        if (current.status!=='available'||current.stores.length!==1||current.snapshot.categoryId!==proof.categoryId||
            current.snapshot.fieldId!==proof.fieldId || current.stores[0].value!==proof.value ||
            sourceStamp(current.stores[0])!==sourceStamp(proof.store)) stop('unavailable','旧回访门店与原确认凭据不符。');
        return current;
      }
      return captureSet(context,task,schema,visit);
    } catch(error) {return failedSet(error);}
  }
  function candidatesSet(context,task) {
    try {
      const scope=scopeFor(context,task),live=liveSchema(scope,task),field=setField(live.schema);
      if(!field || !['select','multiselect'].includes(field.type)) stop('unavailable',
        field?'该字段需通过其原门店来源完成核对。':'当前分类没有已启用的意向门店候选，请核对字段配置。');
      const rows=[],issues=[],values=new Set();
      for (const option of field.options||[]) {
        if(option?.enabled===false)continue;
        const value=option?.id||option?.value;
        if (!code(value)||values.has(value)) stop('ambiguous','当前门店候选标识无效或重复。');
        values.add(value);
        try {
          const store=resolveField(scope,live.root,field,value);
          rows.push({value,label:text(option.label)||store.name||store.code,store});
        }catch(error){issues.push({value,reason:error.message});}
      }
      if (!rows.length) stop('unavailable',issues[0]?.reason||'当前分类没有可确认的有效门店。');
      const formal=(task.followupHistory||[]).filter(visit=>matchesVisit(scope,visit));
      if (formal.length>1) stop('ambiguous','同一轮存在多份正式回访，须先核对。');
      const visit=formal[0],pending=task.skynet?.delivery;
      const signature=JSON.stringify([scope.current.account.id,scope.tenantId,scope.brandId,scope.taskId,scope.roundId,task.ownerId,
        live.schema.categoryId,field.id,field.type,rows.map(row=>sourceStamp(row.store)).sort(),
        selectionSignature(visit?.options,field),visit?.intentStoreSetState,visit?.intentStoreSet,
        pending?.enteredAt,pending?.status,pending?.confirmedStoreSet,pending?.confirmation?.at,pending?.corrections?.length]);
      return {status:'available',field:{id:field.id,label:field.label||'意向门店',type:field.type},rows,issues,signature};
    }catch(error){return {...failedSet(error),rows:[],signature:''};}
  }
  function inspectSetIssues(context,task,snapshot) {
    const blocked=reason=>({correctable:false,validStores:[],problemValues:[],reason});
    try {
      const scope=scopeFor(context,task);
      const visits=(task.followupHistory||[]).filter(visit=>matchesVisit(scope,visit));
      if (!snapshot && visits.length!==1) return blocked('无法唯一定位本轮保存的门店选择。');
      const original=snapshot || visits[0].intentStoreSet;
      const live=liveSchema(scope,task),field=setField(live.schema);
      if (!original || original.version!==2 || !field || !['select','multiselect'].includes(field.type) ||
          original.taskId!==scope.taskId || original.roundId!==scope.roundId || original.brandId!==scope.brandId ||
          original.tenantId!==scope.tenantId || original.categoryId!==live.schema.categoryId ||
          original.fieldId!==field.id || original.fieldType!==field.type || (field.dictionaryId||'')!==original.dictionaryId ||
          (field.foundationDictionaryCode||'')!==original.foundationDictionaryCode ||
          !Array.isArray(original.selections) || !original.selections.length || !Array.isArray(original.stores)) {
        return blocked('无法核对原门店字段、集合或来源，须先恢复原配置。');
      }
      const refs=original.selections;
      if(refs.some(ref=>!code(ref?.selected) || !(typeof ref.identity==='string' || original.partial && ref.identity===null)) ||
          refs.length!==new Set(refs.map(ref=>ref.selected)).size || field.type==='select' && refs.length>1) {
        return blocked('保存的原选择数量或标识有歧义。');
      }
      if (!snapshot) {
        const picked=selectedSet(visits[0].options,field);
        if (picked!==null && JSON.stringify([...new Set(picked)].sort())!==JSON.stringify(refs.map(ref=>ref.selected).sort()))
          return blocked('原回访已经更改，须重新核对原选择集合。');
      }
      const valid=new Map(),problemValues=[],reasons=[],namespaces=new Map();
      for (const ref of refs) {
        if (ref.identity===null) {
          problemValues.push(ref.selected);reasons.push(ref.reason||'原门店来源待核');continue;
        }
        try {
          const current=setProjection(scope,live.root,live.schema.categoryId,field,field,[ref.selected]).stores[0];
          if (sourceStamp(current)!==ref.identity) stop('unavailable','原选项 '+ref.selected+' 的编码或来源已变化。');
          const identity=storeIdentity(current);
          if (namespaces.has(current.code)&&namespaces.get(current.code)!==identity)
            return blocked('相同门店编码具有相互冲突的来源。');
          namespaces.set(current.code,identity);
          if (!valid.has(identity)) valid.set(identity,current);
        } catch(error) {
          problemValues.push(ref.selected);reasons.push(error.message);
        }
      }
      if (!problemValues.length) return blocked('没有可独立定位的问题门店。');
      return {correctable:true,validStores:[...valid.values()],problemValues,reason:[...new Set(reasons)].join('；')};
    } catch(error) {return blocked(error.message || '门店来源不可核对。');}
  }
  window.DIntentStoreIdentity=Object.freeze({resolve,capture,candidates,formSchema,clearPreviousStores,
    captureSet,resolveSet,validateSet,candidatesSet,inspectSetIssues});
})();
