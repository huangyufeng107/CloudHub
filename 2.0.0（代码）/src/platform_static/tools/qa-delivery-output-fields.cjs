'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const fn=(src,name)=>{const i=src.indexOf('  function '+name+'(');assert(i>=0,name);return src.slice(i,src.indexOf('\n  }',i)+4);};
const config=read('skynet-config'),intake=read('skynet-intake');
const declarations=config.slice(config.indexOf('  const deliveryOutputChannels'),config.indexOf('  function deliveryHandling('));
const defs=[{id:'note',businessKey:'remark',label:'备注'},{id:'score',businessKey:'score',label:'分数'},
  {id:'status',businessKey:'status',label:'状态'},{id:'route',businessKey:'intentStore',label:'意向门店'},
  {id:'alias',businessKey:'collision',label:'冲突'},{id:'raw',businessKey:'raw',label:'仅导入',usage:'IMPORT'}];
const mapping=[{source:'remark',target:'OUT_NOTE'},{source:'originalKey',target:'OUT_ID'},
  {source:'dealer',target:'collision'},{source:'score',target:'OUT_SCORE'}];
const tags=[{value:'a:T1',supplierId:'a',tagName:'高意向',label:'A · 高意向',aliases:['T1','高意向','dup']},
  {value:'a:T2',supplierId:'a',tagName:'其他',label:'A · 其他',aliases:['T2','dup']},
  {value:'b:T1',supplierId:'b',tagName:'低意向',label:'B · 低意向',aliases:['T1']}];
const context={
  window:{DReview21DccFollowupFields:{fieldKey:row=>row.id==='note'?'remark':''}},
  text:value=>typeof value==='string'?value.trim():'',structuredClone,
  deliveryTypes:[{value:'intent'},{value:'lowQuality'}],
  categoryDirectory:()=>({types:[{value:'lead',row:true}],model:{fields:()=>defs}}),
  aiDeliveryOptions:()=>({tags}),nurtureMethod:value=>value,
  settings:{durationSeconds:value=>Number.isSafeInteger(value)&&value>=0?value:null}
};
const lib=vm.runInNewContext(['requireValue','directDeliveryFieldOptions'].map(name=>fn(config,name)).join('\n')+
  declarations+['deliveryOutput','deliveryMappedFields'].map(name=>fn(intake,name)).join('\n')+
  '\n({normalizeDeliveryOutput,deliveryOutputFieldsFor,deliveryOutput,deliveryMappedFields})',context);
const plain=val=>JSON.parse(JSON.stringify(val));
assert.deepEqual(plain(lib.deliveryOutputFieldsFor({},'lead',mapping)).map(f=>f.id),['note','score','status']);
const schema={intent:{manual:[{fieldId:'note',required:true},{fieldId:'score'}],
 ai:[{fieldId:'note',sourceId:'tag:a:T1',required:true},{fieldId:'score',sourceId:'duration'},{fieldId:'status',sourceId:'status'}]},
 lowQuality:{manual:[{fieldId:'note',fixedValue:' 手工指定 ',required:true}]}};
const fields=lib.normalizeDeliveryOutput(schema,{},'lead',mapping);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{ai:[{fieldId:'note'}]}},{},'lead',mapping),/指定下发值/);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{manual:[{fieldId:'route'}]}},{},'lead',mapping),/不可覆盖/);
assert.throws(()=>lib.normalizeDeliveryOutput({intent:{manual:[{fieldId:'note'},{fieldId:'note'}]}},{},'lead',mapping),/不重复/);
const template={mapping,fieldsByChannel:fields},policy={template};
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
assert.match(lib.deliveryOutput(task,policy).error,/必填下发字段：备注/);
task.skynet.lastRound={roundId:'r2',callMethod:'AI 外呼',aiSupplierId:'a',aiTags:['T1'],aiCallStatus:'已接通',aiDurationSeconds:0};
assert.deepEqual(plain(mapped()),{OUT_ID:'L',collision:'S',OUT_NOTE:'高意向',OUT_SCORE:0,status:'已接通'});
task.skynet.lastRound.aiTags=['dup'];
assert.match(lib.deliveryOutput(task,policy).error,/备注/);
task.skynet.lastRound.aiTags=['T1']; task.skynet.lastRound.aiSupplierId='b';
assert.match(lib.deliveryOutput(task,policy).error,/备注/);
const direct={template,directDeliveryTarget:{fields:[{key:'remark',value:'直发固定值'}]}};
assert.equal(mapped(direct).OUT_NOTE,'直发固定值');
assert.equal(mapped({template:{mapping}}).OUT_NOTE,'原始导入');
console.log('PASS delivery output validation and aliases, current-round values only, required and optional blanks, fixed precedence, AI supplier isolation, zero, direct/legacy unchanged');
