'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..');
const config=fs.readFileSync(path.join(base,'js/skynet-config.js'),'utf8');
const intake=fs.readFileSync(path.join(base,'js/skynet-intake.js'),'utf8');
const from=config.indexOf('  function mappedImportField('),to=config.indexOf('  function preRatingStatus(',from);
const snapshotFrom=intake.indexOf('  function importSnapshot('),snapshotTo=intake.indexOf('  function evaluateNurtureCondition(',snapshotFrom);
assert(from>=0&&to>from&&snapshotFrom>=0&&snapshotTo>snapshotFrom);
const rawFields=[{key:'originalKey',businessKey:'originalKey',label:'原编号',type:'text'},
  {key:'dealer',businessKey:'dealer',label:'意向门店',type:'select',options:[]}];
const context={scope:{id:'TEN',tenant:{brandId:'BRAND'}}};
let schema={ok:true,scope:{tenantId:'TEN',brandId:'BRAND'},category:{id:'CAT'},fields:[
  {id:'IMPORT-STORE',key:'IMPORT-STORE',businessKey:'dealer',label:'导入门店编码',type:'select',required:true,
    options:[{id:'OPT-A',businessKey:'0001',label:'门店一',enabled:true}]},
  {id:'IMPORT-LEAD',key:'IMPORT-LEAD',businessKey:'hclueid',label:'原编号',type:'text'}]};
const box={console,structuredClone,copy:structuredClone,text:value=>typeof value==='string'?value.trim():'',
  importTypes:{text:'text',select:'select',multiselect:'multiselect'},intakeFields:rawFields,
  categoryDirectory:()=>({types:[{value:'CAT',row:{}}],model:{importSchema:()=>schema},source:{tenantId:'TEN',brandId:'BRAND'}}),
  DReview21DccFollowupFields:{leadCategories:[['CAT','培育线索','hclueid']]}};
box.window=box;vm.createContext(box);
vm.runInContext(config.slice(from,to)+intake.slice(snapshotFrom,snapshotTo)+'\nthis.profile=intakeFieldProfile;this.capture=importSnapshot;',box);
let passed=0;
function test(name,run){run();passed++;console.log('PASS '+name);}
test('actual import profile retains canonical transport key and exact registered field identity',()=>{
  const profile=box.profile(context,'CAT'),dealer=profile.fields.find(field=>field.key==='dealer');
  assert.equal(dealer.sourceFieldId,'IMPORT-STORE');assert.equal(dealer.sourceKey,'IMPORT-STORE');
  assert.equal(dealer.key,'dealer');assert.equal(dealer.options[0].value,'0001');assert(dealer.required);
});
test('field identity is not inferred from a matching display label',()=>{
  const original=schema;schema={...schema,fields:[{id:'WRONG',key:'WRONG',businessKey:'another',label:'意向门店',type:'text'}]};
  const dealer=box.profile(context,'CAT').fields.find(field=>field.key==='dealer');
  assert.equal(dealer.sourceFieldId,undefined);assert.equal(dealer.label,'意向门店');schema=original;
});
test('foreign schema scope cannot attach a field id to an existing import profile',()=>{
  const original=schema;schema={...schema,scope:{tenantId:'OTHER',brandId:'BRAND'}};
  assert(box.profile(context,'CAT').fields.every(field=>!field.sourceFieldId));schema=original;
});
test('actual stored import snapshot preserves stable provenance and leading-zero codes',()=>{
  const profile=box.profile(context,'CAT');const result=box.capture({categoryId:'CAT',inputProfile:profile,mapped:{dealer:'0001',originalKey:'L1'}});
  const field=result.fields.find(field=>field.businessKey==='dealer');
  assert.equal(field.sourceFieldId,'IMPORT-STORE');assert.equal(field.sourceKey,'IMPORT-STORE');
  assert.equal(result.values.dealer,'0001');assert.equal(field.options[0].id,'0001');assert.equal(result.values.hclueid,'L1');
});
test('multiselect snapshot follows the existing typed pipe serialization without rewriting definitions',()=>{
  const previous=schema;schema={...schema,fields:schema.fields.map(field=>field.id==='IMPORT-STORE'?{...field,type:'multiselect'}:field)};
  const before=JSON.stringify(schema),profile=box.profile(context,'CAT');
  const result=box.capture({categoryId:'CAT',inputProfile:profile,mapped:{dealer:['0001','0002'],originalKey:'L2'}});
  assert.equal(result.values.dealer,'0001|0002');assert.equal(result.fields.find(field=>field.businessKey==='dealer').type,'multiselect');
  assert.equal(JSON.stringify(schema),before);schema=previous;
});
console.log('\n'+passed+' real import-profile/snapshot provenance checks passed.');
