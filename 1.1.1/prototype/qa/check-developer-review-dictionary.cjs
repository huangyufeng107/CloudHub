/** Tenant administrators maintain exclusive entries in the actual unified dictionary. */
'use strict';
const assert=require('node:assert/strict');
const {setup}=require('./fixtures/configuration-usage.cjs');
let assertions=0;
const check=(value,message)=>{assert.ok(value,message);assertions++;};
function actor(h,role='ADMIN'){
  h.superUser(role==='SUPER_ADMIN');
  h.w.AppState.effectiveAccess=()=>({roleCode:role,valid:true});
  h.w.AppState.authorizeObject=(_,row)=>row?.tenantId===h.state.tenantId&&row?.enterpriseId===h.state.enterpriseId;
}
function sources(h){
  const own=h.source('本租户专用车系');
  const foreignScope=h.B.tenants().find(row=>row.tenantId!==h.scope.tenantId);
  const foreign=h.B.create({name:'其他租户专用接口',capabilityId:'series',tenantIds:[foreignScope.tenantId],enabled:true}).row;
  const shared=h.B.create({name:'统一共享车系',capabilityId:'series',tenantIds:[h.scope.tenantId,foreignScope.tenantId],enabled:true}).row;
  return {own,foreign,shared,foreignScope};
}
{
  const h=setup(),{own,foreign,shared,foreignScope}=sources(h),B=h.B;
  actor(h);
  check(B.canManage()&&B.canManage(h.scope),'ADMIN can maintain the dictionary in the active valid tenant');
  check(!B.canManage(foreignScope)&&!B.canGrant(),'ADMIN cannot change scope or grant other tenants');
  const ids=B.managementEntries(h.scope).map(row=>row.id);
  check(ids.includes(own.id)&&ids.includes(shared.id)&&ids.includes('d-mapping-series')&&!ids.includes(foreign.id),'management listing shows only entries authorized to the current tenant');
  check(!B.managementEntries(foreignScope).length,'foreign scope cannot project a list');
  check(B.canEdit(own.id,h.scope)&&!B.canEdit(shared.id,h.scope)&&!B.canEdit(foreign.id,h.scope),'only an exclusively current-tenant entry is editable');
  check(B.canInspect(shared.id,h.scope)&&!B.canInspect(foreign.id,h.scope),'shared use may be inspected but unauthorized foreign use may not');
  check(B.available('d-mapping-series',h.scope),'default Mapping query qualification is unaffected by management permission');
  const created=B.create({name:'管理员新增专用接口',capabilityId:'series',enabled:true},{scope:h.scope});
  check(created.ok&&created.row.tenantIds.length===1&&created.row.tenantIds[0]===h.scope.tenantId,'ADMIN creation fixes the grant to the active tenant without a grant form');
  check(B.entries().some(row=>row.id===created.row.id),'ADMIN creation uses the existing unified catalog');
  const beforeRename=B.sourceVersion(own.id,h.scope);
  check(B.rename(own.id,'管理员修改名称').ok&&B.setEnabled(own.id,false).ok,'ADMIN can rename and disable an exclusive entry');
  check(B.sourceVersion(own.id,h.scope)!==beforeRename,'authorized disable changes the live source qualification token');
  check(!B.available(own.id,h.scope)&&B.managementEntries(h.scope).some(row=>row.id===own.id),'disabled exclusive entry stays visible for maintenance');
  check(B.setEnabled(own.id,true).ok&&B.update(own.id,{capabilityId:'stores'},{scope:h.scope}).ok,'ADMIN can enable and replace the ability of an actually unused exclusive entry');
  const raw=h.storage.get(B.storageKey);
  for(const mutate of [
    ()=>B.create({name:'非法共享',capabilityId:'series',tenantIds:[h.scope.tenantId,foreignScope.tenantId]}),
    ()=>B.create({name:'非法外国租户',capabilityId:'series',tenantIds:[foreignScope.tenantId]}),
    ()=>B.create({name:'伪造上下文',capabilityId:'series'},{scope:foreignScope}),
    ()=>B.update(own.id,{tenantIds:[h.scope.tenantId,foreignScope.tenantId]}),
    ()=>B.update(own.id,{tenantIds:[]}),
    ()=>B.update(own.id,{name:'越域修改'},{scope:foreignScope}),
    ()=>B.setTenants(own.id,[h.scope.tenantId]),
    ()=>B.update(shared.id,{name:'改共享为专用',tenantIds:[h.scope.tenantId]}),
    ()=>B.rename(shared.id,'修改共享名称'),()=>B.setEnabled(shared.id,false),()=>B.remove(shared.id),
    ()=>B.rename(foreign.id,'修改其他租户'),()=>B.remove(foreign.id)
  ]){
    check(!mutate().ok,'direct model calls reject a shared, foreign, or grant-changing mutation');
    check(h.storage.get(B.storageKey)===raw,'rejected mutation preserves the complete unified catalog');
  }
  check(h.U.inspect({kind:'interface',id:foreign.id,scope:h.scope}).code==='FORBIDDEN','direct usage checks also reject unauthorized foreign entries');
  check(h.U.inspect({kind:'interface',id:own.id,scope:foreignScope}).code==='FORBIDDEN','usage scope cannot be forged');
  check(B.remove(created.row.id,{scope:h.scope}).ok&&!B.entry(created.row.id),'ADMIN can actually delete an unused exclusive entry through fresh usage/CAS checks');
  actor(h,'OPERATOR');
  check(!B.canManage()&&!B.managementEntries().length&&!B.rename(own.id,'坐席改字典').ok,'operators receive no dictionary maintenance');
  check(B.available('d-mapping-series',h.scope),'operator queries remain qualified independently of maintenance');
}
{
  const h=setup({page:true}),{own,foreign,shared,foreignScope}=sources(h),B=h.B,P=h.w.Pages['business-data-dictionary'];actor(h);
  const html=P.render({embedded:true,scope:h.scope}),host=h.render({embedded:true,scope:h.scope});
  check(html.includes('本租户专用')&&html.includes('共享条目 · 仅超级管理员可修改'),'actual list explains exclusive and shared operation boundaries');
  check(html.includes(own.name)&&html.includes(shared.name)&&!html.includes(foreign.name),'actual ADMIN list excludes foreign entries');
  check(!host.querySelectorAll('button').some(button=>button.textContent==='租户授权'),'ADMIN list has no cross-tenant authorization command');
  P.open(shared.id);check(!h.document.getElementById('business-data-editor'),'direct shared edit cannot open a mutable editor');
  P.open(foreign.id);check(!h.document.getElementById('business-data-editor'),'direct foreign edit cannot open a mutable editor');
  P.references(foreign.id);check(!h.document.getElementById('business-data-references'),'foreign usage details cannot be opened by a stale or forged command');
  P.open();
  const form=h.document.getElementById('business-data-form');
  check(!!form&&!form.querySelectorAll('input[name="businessDataTenant"]').length,'actual create form fixes current tenant without authorization checkboxes');
  h.document.getElementById('business-data-name').value='实际表单新增专用接口';
  h.document.getElementById('business-data-capability').value='series';h.document.getElementById('business-data-enabled').value='true';form.reportValidity=()=>true;
  const result=P.save();
  check(result.ok&&result.row.tenantIds.join(',')===h.scope.tenantId,'actual ADMIN create form saves to the current tenant');
  h.render({embedded:true,scope:h.scope});P.open(own.id);
  h.document.getElementById('business-data-name').value='租户编辑仍保留';h.document.getElementById('business-data-form').reportValidity=()=>true;
  actor(h,'SUPER_ADMIN');B.setTenants(own.id,[h.scope.tenantId,foreignScope.tenantId]);actor(h);
  check(P.save()===false&&h.document.getElementById('business-data-name').value==='租户编辑仍保留','editing preserves input when a super administrator makes the entry shared');
  P.close();h.render({embedded:true,scope:h.scope});
  P.toggle(own.id);check(!h.document.getElementById('business-data-state-confirm')&&B.entry(own.id).enabled,'newly shared row cannot reach a state-change confirmation');
  P.remove(own.id);check(!h.document.getElementById('business-data-delete-confirm')&&B.entry(own.id),'newly shared row cannot reach a deletion confirmation');
  const denied=P.render({embedded:true,scope:foreignScope});
  check(denied.includes('当前身份无权访问')&&!denied.includes(foreign.name),'forged embedded scope does not render another tenant');
}
{
  const h=setup({page:true}),{own}=sources(h),B=h.B,P=h.w.Pages['business-data-dictionary'];actor(h);
  h.render({embedded:true,scope:h.scope});P.remove(own.id);
  const confirm=h.document.getElementById('business-data-delete-confirm-confirm');
  check(!!confirm,'ADMIN unused source deletion uses the actual confirmation component');
  h.state.sessionId='NEW-DICTIONARY-SESSION';confirm.onclick();
  check(!!B.entry(own.id),'confirmation from an old session cannot delete after identity changes');
  h.render({embedded:true,scope:h.scope});P.remove(own.id);h.document.getElementById('business-data-delete-confirm-confirm').click();
  check(!B.entry(own.id),'fresh ADMIN confirmation commits deletion');
}
{
  const h=setup(),{own,foreignScope}=sources(h),B=h.B;
  const foreignRecord={...h.history('OTHER-TENANT-CALL','lead',h.manifest('oldSource',own.id)),...foreignScope};
  h.w.CloudCallData.calls.push(foreignRecord);actor(h);
  const checked=B.usage(own.id,h.scope),encoded=JSON.stringify(checked.refs);
  check(checked.ok&&!checked.canDelete&&checked.refs.some(ref=>ref.kind==='outside_scope'),'retained use from a previously authorized tenant still prevents physical source deletion');
  check(!encoded.includes(foreignScope.tenantId)&&!encoded.includes('OTHER-TENANT-CALL')&&!encoded.includes('oldSource'),'foreign tenant, call and field details are redacted from ADMIN usage results');
  check(!B.remove(own.id,{scope:h.scope}).ok,'redacted foreign retained use is a real deletion blocker');
  actor(h,'SUPER_ADMIN');
  check(B.usage(own.id,h.scope).refs.some(ref=>ref.callId==='OTHER-TENANT-CALL'),'super administrator retains the complete cross-tenant usage view');
}
for(const operation of ['create','rename','toggle'])for(const race of ['identity','foreign-write']){
  const h=setup(),{own}=sources(h),B=h.B;actor(h);
  const raw=h.storage.get(B.storageKey),write=h.w.localStorage.setItem;let injected=false,foreign='';
  h.w.localStorage.setItem=(key,value)=>{const result=write(key,value);if(key===B.storageKey&&!injected){injected=true;
    if(race==='identity')h.state.sessionId='SESSION-REPLACED-DURING-SAVE';
    else {const data=JSON.parse(value);data.revision++;foreign=JSON.stringify(data);h.storage.set(key,foreign);}
  }return result;};
  const result=operation==='create'?B.create({name:'保存时变更身份',capabilityId:'series'}):operation==='rename'?B.rename(own.id,'保存时改变'):B.setEnabled(own.id,false);
  check(!result.ok,'ordinary ADMIN '+operation+' detects '+race+' during write');
  check(h.storage.get(B.storageKey)===(race==='foreign-write'?foreign:raw),'rollback preserves another writer and restores only this operation after '+operation+'/'+race);
}
{
  const h=setup(),{own,foreign,shared,foreignScope}=sources(h),B=h.B;
  check(B.managementEntries(h.scope).some(row=>row.id===foreign.id),'super unified listing remains global even when factory usage checks are scoped');
  const sharedVersion=B.sourceVersion(shared.id,h.scope);
  check(B.canEdit(shared.id,h.scope)&&B.rename(shared.id,'超管修改共享').ok,'super can modify a shared entry');
  check(B.sourceVersion(shared.id,h.scope)===sharedVersion,'shared entry rename does not invalidate an active call source');
  check(B.setTenants(own.id,[h.scope.tenantId,foreignScope.tenantId]).ok,'super retains global tenant authorization');
  check(B.entry(own.id).tenantIds.length===2&&B.entry(foreign.id),'global operations preserve independent entries');
}
{
  const h=setup(),{own,shared}=sources(h),B=h.B;actor(h);
  const version=B.sourceVersion(own.id,h.scope);
  check(B.rename(own.id,'本租户仅改显示名称').ok&&B.sourceVersion(own.id,h.scope)===version,'exclusive entry rename does not invalidate an active call source');
  const sharedVersion=B.sourceVersion(shared.id,h.scope);
  check(!B.setEnabled(shared.id,false).ok&&B.available(shared.id,h.scope)&&B.sourceVersion(shared.id,h.scope)===sharedVersion,'unauthorized shared disable leaves live source qualification unchanged');
  actor(h,'SUPER_ADMIN');check(B.setEnabled(shared.id,false).ok&&!B.available(shared.id,h.scope)&&B.sourceVersion(shared.id,h.scope)!==sharedVersion,'authorized shared disable immediately revokes live source qualification');
  check(B.setEnabled(shared.id,true).ok&&B.available(shared.id,h.scope)&&B.sourceVersion(shared.id,h.scope)!==sharedVersion,'restoration remains a new source version for fresh querying and confirmation');
}
// Exercise the actual AppState permission and actual route definition, not a mocked role check.
for(const [accountId,role,expected]of[['ACC-SUPER-001','SUPER_ADMIN',true],['ACC-ADMIN-018','ADMIN',true],['ACC-OPS-CHEN','OPERATOR',false]]){
  const h=setup();
  h.session.set('unified-call-context-v3',JSON.stringify({...h.scope,accountId,profileId:'',sessionId:'REAL-DICTIONARY-ROUTE',authStage:'READY',loginPlatform:'cloud',activeDomain:'CLOUD_CONTACT_CENTER',currentPage:'home'}));
  h.load('js/app.js');
  check(h.w.AppState.effectiveAccess().roleCode===role&&h.w.AppState.canMenu('business.dictionary')===expected,'actual AppState grants the dictionary only to '+role+' as specified');
  h.w.AgentWorkbench.hasSeat=()=>false;
  h.load('js/nav.js');
  check(h.w.RouteRuntime.canRoute('business-data-dictionary')===expected,'actual internal dictionary route follows '+role+' permission');
}
console.log(JSON.stringify({passed:assertions,scope:'real unified dictionary model/UI/usage/route, tenant-exclusive edits, shared read-only, tenant grant isolation, stale confirmation and atomic write guards'}));
