'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../js/import-batches.js'),'utf8');
const fn = name => {
  const start = source.indexOf('  function '+name+'(');
  assert(start>=0,name);
  return source.slice(start,source.indexOf('\n  }',start)+4);
};
const families=[{id:'LEAD',label:'线索'},{id:'CUSTOM',label:'自定义一级'},{id:'EMPTY',label:'空分类'}];
const rows=[{id:'child-lead',familyId:'LEAD'},{id:'child-custom',familyId:'CUSTOM'},
  {id:'disabled',familyId:'CUSTOM',enabled:false},{id:'other-brand',familyId:'CUSTOM'},
  {id:'invalid-family',familyId:'MISSING'}];
const flow=[...rows.map(row=>({categoryId:row.id,brandId:row.id==='other-brand'?'OTHER':'BRAND'})),{categoryId:'historical'}];
const controls = {'customer-import-primary-type':{value:'LEAD'},'customer-import-business-type':{value:'child-custom'}};
const data = {ok:true,categoryFamilies:families,rows};
const context={batchPageScope:()=>({scope:{id:'TEN',tenant:{brandId:'BRAND',enterpriseId:'ENT'}}}),
  flowCall:(method,brand)=>{assert.equal(brand,'BRAND');return {status:'success',data:{categories:flow}};},
  CustomerBusiness:{catalog:()=>data,familyId:r=>r.familyId},
  flowLatest:row=>row,document:{getElementById:id=>controls[id]},
  templateImportMeta:{manualBatch:true},esc:String,templateTypeChanged:()=>{changed++;}};
let changed = 0;
const api = vm.runInNewContext(['manualBatchCategories','manualBatchSelected','manualBatchFamilyChanged'].map(fn).join('\n')+
  '\n({manualBatchCategories,manualBatchSelected,manualBatchFamilyChanged})',context);
const catalog=api.manualBatchCategories();
context.templateImportMeta.categories=catalog.data;
assert.deepEqual(Array.from(catalog.families,x=>x.id),['LEAD','CUSTOM']);
assert.deepEqual(Array.from(catalog.data,x=>x.categoryId),['child-lead','child-custom']);
assert.equal(api.manualBatchSelected(),undefined,'reject a category from another family');
api.manualBatchFamilyChanged();
assert.equal(controls['customer-import-business-type'].value,'');
assert.doesNotMatch(controls['customer-import-business-type'].innerHTML,/child-custom/);
controls['customer-import-primary-type'].value='CUSTOM';
api.manualBatchFamilyChanged();
assert.match(controls['customer-import-business-type'].innerHTML,/child-custom/);
assert.doesNotMatch(controls['customer-import-business-type'].innerHTML,/child-lead/);
assert.equal(changed,2);
controls['customer-import-business-type'].value='child-custom';
assert.equal(api.manualBatchSelected().manualFamilyName,'自定义一级');
data.ok=false;
assert.equal(api.manualBatchCategories().status,'failed');
console.log('PASS manual batch family choices, brand scope, incompatible/obsolete category guards');
