'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const fn=(src,name)=>{const i=src.indexOf('  function '+name+'(');assert(i>=0,name);return src.slice(i,src.indexOf('\n  }',i)+4);};
const config=read('skynet-config'),intake=read('skynet-intake');
const declarations=config.slice(config.indexOf('  const deliveryOutputChannels'),config.indexOf('  function deliveryHandling('));
const statuses=[{id:'connected',label:'正常接通',businessKey:'CONNECTED'},
  {id:'old',label:'旧选项',businessKey:'OLD',enabled:false}];
const defs=[{id:'note',businessKey:'remark',label:'备注'},{id:'score',businessKey:'score',label:'分数',type:'number'},
  {id:'status',businessKey:'status',label:'状态',type:'select',options:statuses},
  {id:'methods',businessKey:'methods',label:'购车方式',type:'multiselect',options:[
    {id:'loan',label:'贷款/分期',businessKey:'LOAN'},{id:'cash',label:'全款',businessKey:'CASH'}]},
  {id:'route',businessKey:'intentStore',label:'意向门店'},
  {id:'alias',businessKey:'collision',label:'冲突'},{id:'raw',businessKey:'raw',label:'仅导入',usage:'IMPORT'}];
const mapping=[{source:'remark',target:'OUT_NOTE'},{source:'originalKey',target:'OUT_ID'},
  {source:'dealer',target:'collision'},{source:'score',target:'OUT_SCORE'}];
const tags=[{value:'a:T1',supplierId:'a',tagName:'高意向',label:'A · 高意向',aliases:['T1','高意向','dup']},
  {value:'a:T2',supplierId:'a',tagName:'其他',label:'A · 其他',aliases:['T2','dup']},
  {value:'b:T1',supplierId:'b',tagName:'低意向',label:'B · 低意向',aliases:['T1']}];
const context={
  window:{DReview21DccFollowupFields:{fieldKey:row=>({note:'remark',status:'contactStatus'})[row.id] || ''}},
  text:value=>typeof value==='string'?value.trim():'',structuredClone,
  deliveryTypes:[{value:'intent'},{value:'lowQuality'}],
  categoryDirectory:()=>({types:[{value:'lead',row:true}],model:{fields:()=>defs}}),
  aiDeliveryOptions:()=>({tags}),nurtureMethod:value=>value,
  settings:{durationSeconds:value=>Number.isSafeInteger(value)&&value>=0?value:null}
};
const lib=vm.runInNewContext(['requireValue','directDeliveryFieldOptions','configuredFollowupDefinitions','importOptions','choiceCondition'].map(name=>fn(config,name)).join('\n')+
  declarations+['deliveryOutput','deliveryMappedFields'].map(name=>fn(intake,name)).join('\n')+
  '\n({normalizeDeliveryOutput,deliveryOutputFieldsFor,deliveryOutput,deliveryMappedFields})',context);
const plain=val=>JSON.parse(JSON.stringify(val));
assert.deepEqual(plain(lib.deliveryOutputFieldsFor({},'lead',mapping)).map(f=>f.id),['note','score','status','methods']);
const schema={intent:{manual:[{fieldId:'note',required:true},{fieldId:'score'}],
 ai:[{fieldId:'note',sourceId:'tag:a:T1',required:true},{fieldId:'score',sourceId:'duration'},{fieldId:'status',sourceId:'status'}]},
 lowQuality:{manual:[{fieldId:'note',fixedValue:' 手工指定 ',required:true}]}};
const fields=lib.normalizeDeliveryOutput(schema,{},'lead',mapping);
assert.equal(Object.hasOwn(fields.intent.manual[0],'required'),false);
assert.equal(Object.hasOwn(fields.intent.ai[0],'required'),false);
assert.equal(Object.hasOwn(fields.lowQuality.manual[0],'required'),false);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{ai:[{fieldId:'note'}]}},{},'lead',mapping),/AI 结果字段/);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{manual:[{fieldId:'route'}]}},{},'lead',mapping),/不可覆盖/);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{manual:[{fieldId:'note'},{fieldId:'note'}]}},{},'lead',mapping),/不重复/);
const template={mapping,fieldsByChannel:fields},policy={template};
const legacyPolicy={template:structuredClone(template)};
legacyPolicy.template.fieldsByChannel.intent.manual[0].required=true;
legacyPolicy.template.fieldsByChannel.intent.ai[0].required=true;
const task={taskId:'T',skynet:{roundId:'r2',lastRound:{roundId:'r2',callMethod:'预外呼'}},followupHistory:[
  {taskId:'T',roundId:'r1',details:{remark:'不要用上一轮', 'field:score':99}},
  {taskId:'T',roundId:'r2',details:{remark:'本轮填写', 'field:score':0}}
]};
const mapped=(p=policy,kind)=>lib.deliveryMappedFields(p.template,{originalKey:'L',dealer:'S',remark:'原始导入',score:100},p,lib.deliveryOutput(task,p,kind).entries);
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_NOTE:'本轮填写',OUT_SCORE:0});
delete task.followupHistory[1].details['field:score'];
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_NOTE:'本轮填写'});
assert.equal(mapped(policy,'lowQuality').OUT_NOTE,'手工指定');
task.followupHistory.pop();
assert.equal(lib.deliveryOutput(task,policy).error,undefined);
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S'});
assert.match(lib.deliveryOutput(task,legacyPolicy).error,/必填下发字段：备注/);
task.skynet.lastRound={roundId:'r2',callMethod:'AI 外呼',aiSupplierId:'a',aiTags:['T1'],aiCallStatus:'已接通',aiDurationSeconds:0};
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_NOTE:'高意向',OUT_SCORE:0,status:'已接通'});
task.skynet.lastRound.aiTags=['dup'];
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_SCORE:0,status:'已接通'});
assert.match(lib.deliveryOutput(task,legacyPolicy).error,/备注/);
task.skynet.lastRound.aiTags=['T1']; task.skynet.lastRound.aiSupplierId='b';
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_SCORE:0,status:'已接通'});
assert.match(lib.deliveryOutput(task,legacyPolicy).error,/备注/);
const normalize = rows=>lib.normalizeDeliveryOutput(rows,{},'lead',mapping);
const configured = normalize({intent:{ai:[{fieldId:'status',fixedValue:'connected',sourceId:'duration'},
  {fieldId:'score',fixedValue:'0'}],manual:[{fieldId:'methods',fixedValue:['LOAN','cash','LOAN']}]},
  lowQuality:{manual:[{fieldId:'status',fixedValue:'正常接通'}]}});
assert.equal(configured.intent.ai[0].fixedValue,'正常接通');
assert.deepEqual(plain(configured.intent.ai[0].fixedOptionKeys),['CONNECTED']);
assert.equal(configured.lowQuality.manual[0].fixedValue,'正常接通');
assert.equal(configured.intent.ai[0].sourceId,undefined);
assert.equal(configured.intent.ai[1].fixedValue,0);
assert.deepEqual(plain(configured.intent.manual[0].fixedValue),['贷款/分期','全款']);
assert.deepEqual(plain(normalize(configured)),plain(configured));
for(const value of ['OLD','被停用的值',['CONNECTED','OLD']]){
  assert.throws(()=>normalize({intent:{ai:[{fieldId:'status',fixedValue:value,sourceId:'status'}]}}),/启用的字段选项/);
}
assert.throws(()=>normalize({intent:{manual:[{fieldId:'score',fixedValue:'0xff'}]}}),/有效数字/);
assert.equal(normalize({intent:{ai:[{fieldId:'score',fixedValue:'',sourceId:'duration'}]}}).intent.ai[0].sourceId,'duration');
for (const channel of ['manual','ai']) {
  assert.throws(()=>normalize({intent:{[channel]:[{fieldId:'status',valueMode:'fixed',fixedValue:'',sourceId:'status'}]}}),/设置指定下发值/);
}
const explicit = normalize({intent:{manual:[{fieldId:'note',valueMode:'round',fixedValue:'原草稿值'}],
  ai:[{fieldId:'status',valueMode:'round',fixedValue:'connected'}]},lowQuality:{ai:[{fieldId:'score',valueMode:'fixed',fixedValue:-5}]}});
assert.equal(explicit.intent.manual[0].followupKey,'remark');
assert.equal(explicit.intent.manual[0].fixedValue,undefined);
assert.equal(explicit.intent.ai[0].sourceId,'status');
assert.equal(explicit.intent.ai[0].fixedValue,undefined);
assert.equal(normalize(explicit).lowQuality.ai[0].fixedValue,-5);
assert.throws(()=>normalize({intent:{ai:[{fieldId:'status',sourceId:'duration'}]}}),/可用的 AI 结果字段/);
const historicalMismatch={template:{mapping,fieldsByChannel:{intent:{ai:[{target:'status',sourceId:'duration'}]}}}};
assert.equal(mapped(historicalMismatch).status,0,'historical bound mappings still execute as saved');
const selectedPolicy={template:{mapping,fieldsByChannel:configured}};
assert.deepEqual(plain(mapped(selectedPolicy)),{OUT_ID:'L',collision:'S',OUT_NOTE:'原始导入',OUT_SCORE:0,status:'正常接通'});
task.skynet.lastRound.callMethod='人工外呼';
assert.deepEqual(plain(mapped(selectedPolicy).methods),['贷款/分期','全款']);
task.skynet.lastRound.callMethod='AI 外呼';
const direct={template,directDeliveryTarget:{fields:[{key:'remark',value:'直发固定值'}]}};
assert.equal(mapped(direct).OUT_NOTE,'直发固定值');
assert.equal(mapped({template:{mapping}}).OUT_NOTE,'原始导入');
console.log('PASS explicit delivery value modes, legacy mappings, compatible AI sources, saved field options and routing fields');
