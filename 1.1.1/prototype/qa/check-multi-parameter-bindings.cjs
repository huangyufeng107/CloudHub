'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {harness}=require('./check-business-config-dirty-close.cjs');
const {install}=require('./fixtures/multi-parameter-fixture.js');
let assertions=0;const check=(v,m)=>{assert.ok(v,m);assertions++;},equal=(v,e,m)=>{assert.deepEqual(JSON.parse(JSON.stringify(v)),e,m);assertions++;};
function setup(){const h=harness();return {...h,...install(h.win)};}
{
 const h=setup(),M=h.M,scope=h.scope,rows=h.allBindings();rows[1].required=true;
 check(M.saveField({...h.downstream,parameterBindings:rows},scope).ok,'all four mappings save through actual model');
 let saved=M.getField(h.downstream.id,scope);equal(M.parameterBindings(saved),rows,'all properties, types and required flags persist');check(!Object.hasOwn(saved,'parameterBinding'),'plural form has no conflicting singular source of truth');
 const raw=h.storage.get(M.storageKey);check(M.catalog(scope).ok&&h.storage.get(M.storageKey)===raw,'reading never rewrites current saved data');
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/components/customer-business.js'),'utf8'),h.win);equal(h.win.CustomerBusiness.parameterBindings(h.win.CustomerBusiness.getField(h.downstream.id,scope)),rows,'reloading the actual model preserves the entire persisted array');
 check(!h.category([{fieldId:h.downstream.id,enabled:true,required:false}]).ok,'a required second mapping still requires the one common upstream in its category');
 check(h.category().ok,'visible common upstream satisfies every required row');
 check(M.parameterBinding(saved).required===false&&M.requiresUpstream(saved),'aggregate requirement is not taken from first row');
 for(const change of [
  {...h.downstream,parameterBindings:[]},
  {...h.downstream,parameterBindings:[rows[0],{...rows[1],parameterName:rows[0].parameterName}]},
  {...h.downstream,parameterBindings:[rows[0],{...rows[1],parameterName:'bad.name'}]},
  {...h.downstream,parameterBindings:[rows[0],{...rows[1],required:undefined}]},
  {...h.downstream,parameterBindings:rows,parameterBinding:rows[0]},
  {...h.downstream,useQueryConditions:false,depends:[],parameterBindings:rows},
  {...h.downstream,depends:[h.upstream.id,'anotherSource'],parameterBindings:rows}
 ]){const before=h.storage.get(M.storageKey);check(!M.saveField(change,scope).ok,'incomplete, duplicate, unsupported, mismatched or multiple-source definitions fail closed');check(h.storage.get(M.storageKey)===before,'rejected list never changes persisted configuration');}
 h.declarations[2].required=true;
 check(M.saveField({...h.downstream,parameterBindings:[rows[0]]},scope).ok,'manual list need not cover undeclared-to-operator adapter hints');
 check(M.saveField({...h.downstream,parameterBindings:rows.map(x=>({...x,required:false}))},scope).ok,'manual required flags remain operator choices');
 check(M.saveField({...h.downstream,parameterBindings:[rows[0],{...rows[1],sourceValueKey:'notDeclared',parameterName:'newParam'}]},scope).ok,'safe names not listed in metadata persist for integration');

}
{
 const h=setup(),M=h.M;check(h.category([{fieldId:h.downstream.id,enabled:true,required:false}]).ok===false,'initial required mapping requires source');
 const optional=h.allBindings();check(M.saveField({...h.downstream,parameterBindings:optional},h.scope).ok,'all-optional configuration saves');
 check(h.category([{fieldId:h.downstream.id,enabled:true,required:false}]).ok,'all-optional mappings do not force a category to include upstream');
 const sourceDelete=M.deleteField(h.upstream.id,h.scope);check(!sourceDelete.ok,'optional mapping remains a real current definition reference for deletion');
}
{
 const h=setup(),P=h.P,M=h.M;P.render('field');P.open('field',h.downstream.id);
 check(h.layer().textContent.includes('参数映射'),'configuration exposes a parameter list');
 check(P.addParameterBinding()&&P.addParameterBinding()&&P.addParameterBinding(),'three manual rows may be added without a schema limit');for(let i=1;i<4;i++){P.setParameterBinding('sourceValueKey',h.allBindings()[i].sourceValueKey,i);P.setParameterBinding('parameterName',h.allBindings()[i].parameterName,i);}
 check(h.layer().querySelectorAll('[data-parameter-index]').length===4,'the actual editor renders four rows for the same upstream');
 P.setParameterBinding('required',true,2);P.save();let field=M.getField(h.downstream.id,h.scope);check(!h.layer()&&M.parameterBindings(field).length===4,'UI saves the entire row list');check(M.parameterBindings(field)[2].required===true&&M.requiresUpstream(field),'third-row requiredness persists');
 P.open('field',h.downstream.id);P.setParameterBinding('parameterName','parentCode',1);P.save();check(!!h.layer(),'duplicate second parameter keeps the editor and input');check(h.document.activeElement===h.node('business-field-parameter-name-1'),'duplicate error locates its actual row');
 P.setParameterBinding('parameterName','brandCode',1);check(P.removeParameterBinding(3),'a row can be removed');P.save();field=M.getField(h.downstream.id,h.scope);check(M.parameterBindings(field).length===3,'removing one row leaves the remaining mappings intact');
 P.open('field',h.downstream.id);P.setUseQueryConditions(false);P.save();field=M.getField(h.downstream.id,h.scope);check(!field.useQueryConditions&&!field.depends.length&&!field.parameterBindings&&!field.parameterBinding,'independent queries remove the whole explicit mapping and dependency');
}
{
 const h=setup(),M=h.M;const rows=h.allBindings();rows[1].required=true;check(M.saveField({...h.downstream,parameterBindings:rows},h.scope).ok&&h.category().ok,'prepare complete call form');
 const call={...h.scope,accountId:h.state.accountId,callId:'MULTI-FORM-1',customerPhone:'13900004444',callSource:'NATIVE_WORKBENCH',businessType:'multiParamDemo',direction:'呼出',callType:'人工外呼',processingStatus:'待填写'};
 const captured=M.captureCallForm(call);check(captured.ok,'actual call capture accepts full mappings');call.businessFormVersion=captured.version;
 equal(M.fields('multiParamDemo',call).find(f=>f.id===h.downstream.id).parameterBindings,rows,'bound call sees every captured parameter row');
 const changed=[{parameterName:'parentCode',sourceValueKey:'code',required:false}];check(M.saveField({...h.downstream,parameterBindings:changed},h.scope).ok,'administrator updates live mapping');
 equal(M.fields('multiParamDemo',call).find(f=>f.id===h.downstream.id).parameterBindings,rows,'current call retains its full original mapping after live change');
 check(M.callForm(call).ok,'original complete form remains readable and valid');
 const fresh={...call,callId:'MULTI-FORM-3'};delete fresh.businessFormVersion;const nextForm=M.captureCallForm(fresh);check(nextForm.ok,'next call captures current configuration');equal(nextForm.version.fields.find(f=>f.id===h.downstream.id).parameterBindings,changed,'only next call uses changed mapping');
}
{
 const h=setup(),P=h.P,M=h.M;h.declarations[2].required=true;P.render('field');P.open('field');P.setBasic('label','没有字典声明限制的配置');P.setBasic('type','interface-single');P.setDictionary(h.downstream.dictionaryId);
 check(!h.node('business-field-use-query-conditions').querySelectorAll('option').find(row=>row.value==='false').disabled,'hidden required hint does not disable independent mode');
 P.setUseQueryConditions(true);check(h.node('business-field-parameter-name').value==='','new mapping names are manual rather than metadata defaults');
 const source=h.node('business-field-series-dependency').querySelectorAll('option').find(row=>row.value==='plannedStoreName');check(source&&!source.disabled,'ordinary custom fields are selectable');
 P.setDependency(h.upstream.id);P.setParameterBinding('sourceValueKey','brandCode');P.setParameterBinding('parameterName','newBrandCode');P.save();const field=M.catalog(h.scope).fields.find(row=>row.label==='没有字典声明限制的配置');check(field&&M.parameterBindings(field)[0].parameterName==='newBrandCode','both manually entered names survive source selection and save');

}
console.log(JSON.stringify({ok:true,assertions,scope:'real list persistence/metadata/required second row/deletion/UI operations and call snapshots'}));
