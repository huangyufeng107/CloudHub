'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {account:{id:'ADMIN'},scope:{kind:'tenant',id:'TEN',tenant:{id:'TEN',brandId:'BRAND',enterpriseId:'ENT',enabled:true,organization:'总部'}}};
let directory = {ok:true, brandId:'BRAND',
  categoryFamilies:[{id:'LEAD',label:'线索'},{id:'ORDINARY',label:'普通业务'},
    {id:'CUSTOM',label:'本品牌自定义一级'},{id:'EMPTY',label:'未设置二级的分类'}],
  rows:[{id:'L2-A',familyId:'LEAD',label:'线索分类'},{id:'L2-B',familyId:'ORDINARY',label:'普通业务分类'},
    {id:'L2-C',familyId:'CUSTOM',label:'自定义二级'},{id:'L2-D',familyId:'CUSTOM',label:'停用二级',enabled:false}]};
const runtime = {console, Date, Math, structuredClone,
  DSession:{context:()=>context,roleKey:()=> 'hq_admin',can:()=>true,allowed:()=>true},
  DRolePermissions:{moduleEnabled:()=>true},
  document:{querySelector:()=>({contentWindow:{DNativeContext:{context},CustomerBusiness:{familyId:row=>row.familyId}}})},
  DModuleHost:{isReady:()=>true,currentCatalog:()=>directory}};
runtime.window=runtime;
const ctx=vm.createContext(runtime);
for (const file of ['mock/skynet-intake.js','js/skynet-config.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx,{filename:file});
}
const clone=x=>JSON.parse(JSON.stringify(x));
const catalog=runtime.DSkynetConfig;
let tree=clone(catalog.categoryTree(context,{includeEmpty:true}));
assert.deepEqual(tree.map(item=>item.value),['LEAD','ORDINARY','CUSTOM','EMPTY']);
assert.deepEqual(tree.find(item=>item.value==='CUSTOM').children.map(item=>item.value),['L2-C']);
assert.deepEqual(tree.find(item=>item.value==='EMPTY').children,[]);
assert(!catalog.categoryTree(context).some(item=>item.value==='EMPTY'),'规则现有只读有效二级分类树不变');
directory={...directory,brandId:'OTHER'};
assert.deepEqual(clone(catalog.categoryTree(context,{includeEmpty:true})),[],'不显示其他品牌目录');
console.log('PASS 模板读取本品牌全部一级分类，包含空分类，仅显示允许使用的本级二级分类');
