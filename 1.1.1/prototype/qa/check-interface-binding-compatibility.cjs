/** SRC184 supersedes capability-schema configuration gates with manual parameter names. */
'use strict';
const assert=require('node:assert/strict'),{harness,copy}=require('./fixtures/current-profile.cjs');
let assertions=0;const check=(v,m)=>{assert.ok(v,m);assertions++;};
function metadata(h){const real=h.win.BusinessData,overrides=new Map();h.win.BusinessData={...real,capability:id=>overrides.has(id)?copy(overrides.get(id)):real.capability(id)};return {real,set:(id,v)=>overrides.set(id,copy(v))};}
(async()=>{
{
 const h=harness({generic:true}),M=h.M,source=M.getField('genericSeries',h.scope),store=M.getField('genericStore',h.scope),mapping=M.getField('mappingIntendedSeries',h.scope),original=h.storage.get(M.storageKey);
 for(const f of [source,mapping,M.getField('plannedStoreName',h.scope)])check(M.dependencyCompatible(store,f),'any other custom field can be chosen as source');
 for(const [key,param]of [['code','seriesCode'],['relation_id','officialId'],['media_car_series_id','mediaId'],['notDeclared','newParameter']]){const result=M.queryBindingCompatibility(store,mapping,key,param);check(result.ok&&result.actual.key===key&&result.expected.key===param,'manual mapping does not depend on declared names/domains');}
 check(!M.queryBindingCompatibility(store,store,'code','x').ok,'self is rejected');check(!M.queryBindingCompatibility(store,null,'code','x').ok,'missing field is rejected');
 for(const name of ['constructor','__proto__','prototype','a.b','bad space','x'.repeat(65)]){check(!M.queryBindingCompatibility(store,source,name,'query').ok,'unsafe source key rejected');check(!M.queryBindingCompatibility(store,source,'code',name).ok,'unsafe parameter rejected');}
 check(h.storage.get(M.storageKey)===original,'compatibility reads are pure');
 const meta=metadata(h);for(const id of ['series','stores']){const cap=meta.real.capability(id);delete cap.returnFields;delete cap.queryConditions;meta.set(id,cap);}
 check(M.queryBindingCompatibility(store,source,'unlistedCode','queryKey').ok,'dictionary has no input/output declarations and mapping stays configurable');
 check(M.saveField({...store,parameterBinding:{sourceValueKey:'unlistedCode',parameterName:'queryKey',required:false}},h.scope).ok,'manual configuration saves against schema-free capabilities');
 const P=h.win.BusinessConfiguration;P.render('field');P.open('field',store.id);const sourceInput=h.document.getElementById('business-field-source-value-key'),targetInput=h.document.getElementById('business-field-parameter-name');
 check(sourceInput.tagName==='INPUT'&&targetInput.tagName==='INPUT','actual UI renders both mapping ends as text');check(sourceInput.value==='unlistedCode'&&targetInput.value==='queryKey','manual names display unchanged');
 P.setParameterBinding('sourceValueKey','newOutput');P.setParameterBinding('parameterName','newInput');P.save();const saved=M.getField(store.id,h.scope);check(M.parameterBinding(saved).sourceValueKey==='newOutput'&&M.parameterBinding(saved).parameterName==='newInput','manual names persist after actual editor save');
}
{
 const h=harness({generic:true}),M=h.M,P=h.win.BusinessConfiguration;P.render('field');P.open('field','genericStore');const choices=h.document.getElementById('business-field-series-dependency').querySelectorAll('option');
 check(!choices.some(x=>x.value==='genericStore'),'self is absent from actual dropdown');check(choices.some(x=>x.value==='plannedStoreName'&&!x.disabled),'text custom field is present');check(choices.some(x=>x.value==='mappingIntendedSeries'&&!x.disabled),'other interface fields remain selectable without domain gating');
 P.setDependency('plannedStoreName');P.setParameterBinding('sourceValueKey','value');P.setParameterBinding('parameterName','keyword');P.setParameterBinding('required',true);P.save();const field=M.getField('genericStore',h.scope);check(field.depends[0]==='plannedStoreName','ordinary source saves');
 const category=M.get('lead',h.scope);category.fields=category.fields.filter(ref=>ref.fieldId!=='plannedStoreName');const before=h.storage.get(M.storageKey);check(!M.save(category,h.scope).ok&&h.storage.get(M.storageKey)===before,'required ordinary source still must be included and visible');
 P.open('field','genericStore');P.setParameterBinding('required',false);P.save();check(M.save(category,h.scope).ok,'optional source may be absent from category');
 P.open('field','genericStore');P.setUseQueryConditions(false);P.save();const independent=M.getField('genericStore',h.scope);check(!independent.depends.length&&!independent.parameterBinding&&!independent.parameterBindings,'explicit independent mode removes mappings');
}
{
 const h=harness(),M=h.M,version=JSON.stringify(h.call.businessFormVersion),f=h.field();check(M.saveField({...M.getField(f.id,h.scope),selectionMode:'multiple'},h.scope).ok,'new field cardinality saves');check(M.selectionMode(M.fields('lead',h.call).find(x=>x.id===f.id))==='single','current call keeps its captured single mode');check(JSON.stringify(h.call.businessFormVersion)===version,'live edit does not rewrite current call version');
 check(!M.callFormRepairable(h.call,'lead')&&!M.repairedCallForm(h.call,'lead').ok,'healthy active call cannot replace original form with newer settings');
 const result=await h.win.BusinessInterfaceField.query('seat-followup',f.id);check(result.ok&&result.items.length,'captured source still queries normally');check(h.win.BusinessInterfaceField.choose('seat-followup',f.id,JSON.stringify(['',result.items[0].code])),'captured single selection succeeds');check(!Array.isArray(h.values[f.id]),'current value remains scalar');
 h.win.BusinessData.setEnabled(f.dictionaryId,false);check(!h.C.validate(h.values,h.call).ok,'source authorization and enabled status are still realtime');check(h.values[f.id].code===result.items[0].code,'source disable retains entered value');h.setAuthorized(false);check(!M.callFormRepairable(h.call,'lead'),'permission loss never permits replacing the call form');
}
console.log(JSON.stringify({ok:true,assertions,scope:'manual names without metadata; all custom sources excluding self; required/optional closure; immutable current-call mode and realtime source permissions'}));
})().catch(e=>{console.error(e);process.exitCode=1;});
