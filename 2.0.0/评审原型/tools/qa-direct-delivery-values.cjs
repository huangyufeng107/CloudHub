'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name=> fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const fn = (src,name)=>{
  const i=src.indexOf('  function '+name+'(');
  assert(i>=0,name);
  return src.slice(i,src.indexOf('\n  }',i)+4);
};
const definition=[
  {id:'F-ID',businessKey:'intentLevel',label:'意向程度',type:'select'},
  {id:'F-NOTE',businessKey:'notes',label:'备注',type:'text'},
  {id:'F-IMPORT',businessKey:'sensitive',label:'仅导入',usage:'IMPORT'},
  {id:'F-OFF',businessKey:'off',label:'停用',enabled:false},
  {id:'F-A',businessKey:'ambiguous',label:'歧义 1'},{id:'F-B',businessKey:'ambiguous',label:'歧义 2'},
  {id:'F-UNSAFE',businessKey:'__proto__',label:'保留值'}
];
const config = read('skynet-config'),intake = read('skynet-intake');
const context={scope:{tenant:{organization:'总部'}}};
const get=vm.runInNewContext(
  ['requireValue','directDeliveryFieldOptions','directDeliveryValues','directDeliveryConfiguration'].map(name=>fn(config,name)).join('\n')+
  '\n'+fn(intake,'deliveryMappedFields')+'\n({directDeliveryFieldOptions,directDeliveryConfiguration,deliveryMappedFields})',
  {categoryDirectory:()=>({types:[{value:'CAT',row:{id:'CAT'}}],model:{fields:id=>id==='CAT'?definition:[]}}),
    deliveryActions:['不经培育直接下发','进入下发判断'],
    text:value=>typeof value==='string'?value.trim():'',resolveDeliveryTarget:()=>null});
const plain=value=>JSON.parse(JSON.stringify(value));
assert.deepEqual(plain(get.directDeliveryFieldOptions(context,'CAT')).map(f=>f.id),['F-ID','F-NOTE']);
assert.deepEqual(plain(get.directDeliveryFieldOptions(context,'OTHER')),[]);
const rule={event:'接入后',actions:['不经培育直接下发'],directDeliveryTargetType:'internalTenant'};
const rows=[{fieldId:'F-ID',value:'000018',key:'untrusted',label:'untrusted'},{fieldId:'F-NOTE',value:'固定备注'}];
const configured=plain(get.directDeliveryConfiguration({...rule,directDeliveryValues:rows},context,true,'CAT'));
assert.deepEqual(configured.directDeliveryValues,[
  {fieldId:'F-ID',key:'intentLevel',label:'意向程度',value:'000018'},
  {fieldId:'F-NOTE',key:'notes',label:'备注',value:'固定备注'}
]);
assert.throws(()=>get.directDeliveryConfiguration({...rule,directDeliveryValues:[rows[0],rows[0]]},context,true,'CAT'),/一次/);
assert.throws(()=>get.directDeliveryConfiguration({...rule,directDeliveryValues:[{fieldId:'F-NOTE',value:' '}]},context,true,'CAT'),/500/);
assert.throws(()=>get.directDeliveryConfiguration({...rule,directDeliveryValues:[{fieldId:'F-IMPORT',value:'x'}]},context,true,'CAT'),/当前二级分类/);
assert.throws(()=>get.directDeliveryConfiguration({...rule,directDeliveryValues:rows},context,true,'OTHER'),/当前二级分类/);
assert.deepEqual(plain(get.directDeliveryConfiguration({...rule,event:'回访完成',directDeliveryValues:rows},context,true,'CAT')),{});
assert.deepEqual(plain(get.directDeliveryConfiguration(rule,context,true,'CAT')),{directDeliveryTargetType:'internalTenant'});
const template={mapping:[{source:'originalKey',target:'线索编号'},{source:'dealer',target:'下发门店'},
  {source:'intentLevel',target:'意向字段'}]};
const values={originalKey:'SOURCE-1',dealer:'STORE',intentLevel:'原始值'};
assert.deepEqual(plain(get.deliveryMappedFields(template,values,{directDeliveryTarget:{fields:configured.directDeliveryValues}})),
  {'线索编号':'SOURCE-1','下发门店':'STORE','意向字段':'000018',notes:'固定备注'});
assert.deepEqual(plain(get.deliveryMappedFields(template,values)),{'线索编号':'SOURCE-1','下发门店':'STORE','意向字段':'原始值'});
console.log('PASS direct delivery field eligibility, manual literals, payload aliases and legacy compatibility');
const pages=read('skynet-config-pages');
const renderConditions=vm.runInNewContext(fn(pages,'ruleConditions')+'\nruleConditions;',{
  catalog:{outboundFields:{'AI 外呼':{id:'aiTaskId'}}},e:String
});
const criteria='<button>添加下发条件</button>';
for(const target of [{},{directDeliveryTargetType:'externalSystem'},{directDeliveryTargetType:'internalTenant'}]){
  const r={...target,actions:['不经培育直接下发']};
  assert.match(renderConditions({readOnly:false},r,criteria),/添加下发条件/);
}
const awaitingTarget=renderConditions({readOnly:false},{actions:['AI 外呼']},'<button>添加条件</button>');
assert.match(awaitingTarget,/添加条件/);
assert.match(awaitingTarget,/提交前请选择本租户可用的AI 外呼任务/);
console.log('PASS direct and AI conditions remain available before target selection');
