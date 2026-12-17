const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'../src/platform_static');
const primary = {account:{id:'operator',name:'配置人'},scope:{kind:'tenant',id:'tenantA',tenant:{brandId:'brandA',enterpriseId:'entA'}}};
let current=primary;
let role='hq_admin';
const native={DNativeContext:{context:primary},CustomerBusiness:{importSchema(id,source){
  assert.equal(id,'review21-leads');
  return {ok:true,scope:source,category:{id},fields:[
    {id:'generated-phone',key:'generated-phone',businessKey:'phone',label:'手机号',type:'text',required:true},
    {id:'generated-note',key:'generated-note',businessKey:'',label:'活动批次',type:'text',required:false}
  ]};
}}};
const sandbox={structuredClone,DSession:{context:()=>current,allowed:()=>true,can:()=>true,roleKey:()=>role},
  DRolePermissions:{moduleEnabled:()=>true},
  DModuleHost:{isReady:()=>true,currentCatalog:()=>({ok:true,brandId:'brandA',rows:[{id:'review21-leads',label:'测试分类'}]})},
  document:{querySelector:()=>({contentWindow:native})}};
sandbox.window=sandbox;
vm.createContext(sandbox);
for(const file of ['mock/skynet-intake.js','js/skynet-config.js','js/skynet-intake.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file});
}
const {DSkynetConfig:C,DSkynetIntake:I}=sandbox;
const state={tenant:'tenantA',records:[],skynetConfig:{rules:[],nurtureTemplates:[],deliveryTemplates:[]}};
const categoryId='review21-leads';
for(const id of ['A','B'])state.skynetConfig.rules.push({id,categoryId,name:id,tenantId:'tenantA',brandId:'brandA',version:'1.0',isCurrent:true,status:'enabled',cleaning:{onMatch:'stop',onMismatch:'stop'}});
const save=(id,v,codes)=>C.saveIntakeCodes(state,primary,'rules',id,v,codes);
assert.equal(C.intakeCodeRows(primary,categoryId,null).find(x=>x.id==='generated-note').defaultCode,'generated-note');
assert.match(save('A','1.0',{'generated-note':'name'}).error,/重复/);
assert.match(save('A','1.0',{'not-in-category':'anything'}).error,/变化/);
assert.match(save('A','1.0',{'generated-phone':'__proto__'}).error,/无效/);
const a=save('A','1.0',{'generated-phone':'mobile','generated-note':'event_batch'});
const b=save('B','1.0',{'generated-phone':'customerTel','generated-note':'event_batch'});
assert(a.value&&b.value);
assert(!C.version(C.read(state),'rules','A','1.0').intakeBusinessCodes);
assert.match(save('A','1.0',{'generated-phone':'phone'}).error,/变化/);
const call=(id,requestId,extra)=>I.start(state,primary,{assignmentRuleId:id,categoryId,requestId,externalFields:{hclueid:requestId,name:'模拟客户',...extra}});
const aa=call('A','REQ-A',{mobile:'13800138001',event_batch:'0007'});
const bb=call('B','REQ-B',{customerTel:'13800138002',event_batch:'0008'});
assert.equal(aa.receipt.values.phone,'13800138001');
assert.equal(bb.receipt.values.phone,'13800138002');
assert.equal(aa.receipt.values['import:generated-note'],'0007');
assert.equal(bb.receipt.values['import:generated-note'],'0008');
assert.equal(aa.receipt.assignmentRuleVersion,a.value.version);
assert.equal(bb.receipt.assignmentRuleVersion,b.value.version);
assert.equal(call('A','REQ-WRONG',{customerTel:'13800138003',phone:'13800138004'}).receipt.values.phone,'');
assert.equal(call('A','REQ-B',{mobile:'13800138009'}).receipt.id,bb.receipt.id);
const later=save('A',a.value.version,{'generated-phone':'newMobile','generated-note':'event_batch'});
assert(later.value);
assert.equal(aa.receipt.values.phone,'13800138001');
assert.equal(aa.receipt.assignmentRuleVersion,a.value.version);
assert.equal(call('A','REQ-LATER',{newMobile:'13800138005'}).receipt.values.phone,'13800138005');
const manual=I.start(state,primary,{assignmentRuleId:'A',categoryId,requestId:'MANUAL-1',sourceApplicationId:'MANUAL-BATCH',phone:'13800138006',originalKey:'M1',name:'模拟客户','import:generated-note':'0009'});
assert.equal(manual.receipt.values.phone,'13800138006');
assert.equal(manual.receipt.values['import:generated-note'],'0009');
role='hq_ops';
assert.match(save('B',b.value.version,{'generated-phone':'not-authorized'}).error,/权限/);
role='hq_admin';
current={...primary,scope:{...primary.scope,id:'tenantB',tenant:{brandId:'brandA'}}};
assert.match(save('B',b.value.version,{'generated-phone':'not-authorized'}).error,/权限/);
assert.match(call('B','WRONG-TENANT',{customerTel:'13800138013'}).error,/权限/);
console.log('PASS: stable IDs, external mapping A/B, blank-code compatibility, duplicate rejection, version immutability, request deduplication, manual path, role / tenant scope');
