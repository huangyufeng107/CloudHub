'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const load=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const context={scope:{kind:'tenant',id:'SITE',tenant:{brandId:'BRAND',organization:'总部'}},account:{id:'ADMIN'}};
const opt=(supplier,id,name)=>({supplierId:supplier,value:supplier+':'+id,label:supplier+' · '+name,aliases:[id,name]});
const tags=[{...opt('aa','T1','高意向'),centralTagId:'LOCAL-H'},
  {...opt('bb','T2','有购买计划'),centralTagId:'LOCAL-H'},
  {...opt('aa','T3','重复名称'),centralTagId:'LOCAL-L'},opt('aa','T4','重复名称'),opt('bb','T5','中意向')];
const centralTags=[{value:'LOCAL-H',label:'中意向',code:'H'},{value:'LOCAL-L',label:'低意向',code:'L'},
  {value:'LOCAL-N',label:'暂未映射',code:'N'}];
const intentLevels=[{value:'HIGH',label:'高意向',aliases:['高','高意向']},{value:'LOW',label:'低意向',aliases:['低','低意向']}];
const leadStatuses=[{value:'HQ_HIGH_INTENT',label:'总部_高意向',aliases:['总部_高意向']},
  {value:'HQ_LOST',label:'总部_战败',aliases:['总部_战败']}];
const box={structuredClone,DSkynetOutboundTargets:{aiDeliveryOptions:(_,cat)=>({status:'ready',
  intentLevels,leadStatuses,
  tags:cat==='lead'?tags:[],centralTags:cat==='lead'?centralTags:[],statuses:[{value:'已接通',label:'已接通'}]})}};
box.window=box;vm.createContext(box);
for(const file of ['mock/skynet-intake.js','js/skynet-config.js','js/skynet-intake.js']){
 vm.runInContext(load(file)
  .replace('  window.DSkynetConfig =','  window.deliveryCriteriaTest=deliveryCriteria;\n  window.DSkynetConfig =')
  .replace('  window.DSkynetIntake =','  window.evaluateTest=evaluateDeliveryTemplate;\n  window.evidenceTest=previousCallEvidence;\n  window.factsTest=currentRoundFacts;\n  window.DSkynetIntake ='),box);
}
const settings=box.DSkynetConfig;
const cond=(field,value,operator='equal')=>({field,operator,value});
const validate=(conditions,logic='and',cat='lead')=>settings.validateDeliveryRule({conditions,logic},'intent',0,context,cat,true);
const duration=(value,operator)=>cond('round.aiDurationSeconds',value,operator);
const tag=cond('round.aiTags','aa:T1'), status=cond('round.aiCallStatus','已接通');
assert(validate([cond('round.aiTags',['aa:T1','bb:T2'])]).error);
assert(validate([tag],'and','lxs').error);
for(const bad of ['',-1,'1.5','abc','Infinity','1e3',false,null])assert(validate([duration(bad,'atLeast')]).error);
assert(validate([duration('10','before')]).error);
assert(validate([duration('1','atLeast'),duration('20','atLeast')]).error);
assert(!validate([duration(0,'atLeast'),duration(20,'less')]).error);
const validated=validate([tag,status,duration('30','atLeast'),duration('90','less')]);
assert.equal(validated.error,undefined,validated.error);
assert.equal(validated.value.aiSupplierId,'aa');
const legacy=cond('round.intentLevel','A');
const saved={id:'D',version:'3',criteria:{intent:[{conditions:[legacy]}],lowQuality:[]},
 aiCriteria:{intent:[validated.value],lowQuality:[]}};
const ai={callMethod:'AI 外呼',aiSupplierId:'aa',aiTags:['T1'],aiCallStatus:'已接通',aiDurationSeconds:30,intentLevel:'A'};
const gate=(round,program=saved)=>box.evaluateTest(program,{round}).gate;
assert.equal(gate(ai).outcome,'matched');
assert.equal(gate({...ai,aiTags:['高意向']}).outcome,'matched');
assert.equal(gate({...ai,aiDurationSeconds:29}).outcome,'notMatched');
assert.equal(gate({...ai,aiDurationSeconds:89}).outcome,'matched');
assert.equal(gate({...ai,aiDurationSeconds:90}).outcome,'notMatched');
assert.equal(gate({...ai,aiDurationSeconds:null}).outcome,'missing');
assert.equal(gate({...ai,aiTags:[]}).outcome,'notMatched');
assert.equal(gate({...ai,aiSupplierId:'bb'}).outcome,'notConfigured');
const either=validate([tag,status],'or').value;
assert.equal(gate({...ai,aiSupplierId:''},{...saved,aiCriteria:{intent:[either],lowQuality:[]}}).outcome,'missing');
assert.equal(gate({...ai,callMethod:'人工外呼'}).outcome,'matched');
assert.equal(gate({...ai,callMethod:'预外呼',intentLevel:'C'}).outcome,'notMatched');
assert.equal(gate({...ai,callMethod:'企微培育'}).outcome,'matched');
assert.equal(gate({...ai,aiDurationSeconds:0},{...saved,aiCriteria:{intent:[validate([duration('0')]).value],lowQuality:[]}}).outcome,'matched');
const {aiCriteria,...old}=saved;
assert.equal(gate(ai,old).outcome,'matched');

const fields=settings.aiDeliveryRuleFieldsFor(context,'lead');
assert.deepEqual(Array.from(fields,field=>field.label),['回访结果（通话状态）','意向等级','呼叫时长（秒）','中台标签']);
const centerField=fields.find(field=>field.key==='round.aiCentralTags');
assert.deepEqual(Array.from(centerField.options,item=>item.value),['LOCAL-H','LOCAL-L','LOCAL-N']);
const central=cond(centerField.key,['LOCAL-H','LOCAL-N']);
assert(validate([central],'and','lxs').error);
assert(validate([cond(centerField.key,'aa:T1')]).error);
const centralRule=validate([central]).value;
assert.equal(centralRule.aiSupplierId,undefined,'central rules can match across suppliers');
const aliases=centralRule.conditions[0].centralTagAliases;
assert(aliases.some(row=>row.supplierId==='bb'&&row.alias==='T2'&&row.value==='LOCAL-H'));
assert(aliases.some(row=>row.supplierId==='bb'&&row.alias==='T5'&&row.value===null));
assert(!aliases.some(row=>row.supplierId==='aa'&&row.alias==='重复名称'));
const centralGate=(supplierId,rawTags,rule=centralRule)=>gate({...ai,aiSupplierId:supplierId,aiTags:rawTags},
  {...saved,aiCriteria:{intent:[],lowQuality:[rule]}});
const positive=centralGate('aa',['T1']);
assert.equal(positive.outcome,'matched');
assert.equal(positive.ruleEvaluations[0].conditions[0].actual,'中意向');
assert.equal(centralGate('bb',['有购买计划']).outcome,'matched');
assert.equal(centralGate('aa',['T3']).outcome,'notMatched');
assert.equal(centralGate('bb',['中意向']).outcome,'notMatched','same label alone cannot produce a central match');
assert.equal(centralGate('aa',[]).outcome,'notMatched');
assert.equal(centralGate('aa',undefined).outcome,'missing');
assert.equal(centralGate('', ['T1']).outcome,'missing');
assert.equal(centralGate('aa',['重复名称'],{...centralRule,logic:'not'}).outcome,'missing');
const intent=cond('round.aiIntentLevel','HIGH'),lead=cond('round.aiLeadStatus','HQ_HIGH_INTENT');
assert(validate([lead]).error);
assert(settings.aiDeliveryRuleFieldsFor(context,'lead',{includeLegacyLeadStatus:true}).some(field=>field.key===lead.field));
const preserved=box.deliveryCriteriaTest({intent:[{conditions:[lead]}],lowQuality:[]},context,'lead',true).intent[0];
assert.equal(preserved.conditions[0].field,lead.field);
const configured=validate([status,intent,duration(30,'atLeast')]).value;
assert(configured);
assert(validate([legacy]).error);
assert(validate([cond(intent.field,'H')]).error);
const task={taskId:'T',roundId:'R',requiredMode:'AI 外呼',skynet:{},leadStatus:'HQ_HIGH_INTENT'};
const cdr={taskId:'T',roundId:'R',tenant:'SITE',brandId:'BRAND',callId:'C',callType:'AI 外呼',
  callStatus:'已接通',durationSeconds:30,aiDetails:{intentionLevel:{code:'高'},leadStatus:'总部_高意向'}};
const human={intentLevel:'HIGH',leadStatus:'HQ_HIGH_INTENT'};
function check(calls,visit,rule=configured,program='intent'){
  const current={...task,followupHistory:visit?[visit]:[]};
  const evidence=box.evidenceTest({callRecords:calls},context,current,{rules:[]});
  const facts=box.factsTest(current,human,{result:'有意向',details:human,...evidence});
  return box.evaluateTest({...saved,aiCriteria:{intent:[],lowQuality:[],[program]:[rule]}},facts).gate;
}
for(const kind of ['intent','lowQuality']){
  const hit=check([cdr],null,configured,kind);
  assert.equal(hit.type,kind);
  assert.equal(hit.outcome,'matched');
  assert.equal(hit.ruleEvaluations[0].conditions[1].actual,'高意向');
  assert.equal(hit.ruleEvaluations[0].conditions[1].source,'本轮 AI 返回值');
}
assert.equal(check([{...cdr,durationSeconds:29}]).outcome,'notMatched');
assert.equal(check([{...cdr,intentLevel:'LOW'}]).outcome,'notMatched');
assert.equal(check([{...cdr,aiDetails:{intentLevel:'HIGH'}}]).outcome,'matched');
assert.equal(check([cdr],null,preserved).outcome,'matched');
assert.equal(check([{...cdr,aiDetails:{intentLevel:'HIGH'}}],null,preserved).outcome,'missing');
const negative={...validate([intent]).value,logic:'not'};
assert.equal(check([{...cdr,aiDetails:{intentLevel:'H'}}],null,negative).outcome,'missing');
assert.equal(check([{...cdr,aiDetails:{intentLevel:'LOW'}}],null,negative).outcome,'matched');
const visit={taskId:'T',roundId:'R',callMode:'AI 外呼',details:human,result:'有意向',aiCallStatus:'已接通',durationSeconds:30};
assert.equal(check([],visit).outcome,'missing');
const aiVisit={...visit,aiDetails:cdr.aiDetails};
assert.equal(check([],aiVisit).outcome,'matched');
for(const patch of [{taskId:'OTHER'},{roundId:'OLD'},{callId:'unlinked'},{aiResultFinal:false}]){
  assert.equal(check([],{...aiVisit,...patch}).outcome,'missing');
}
for(const bad of [{roundId:'OLD'},{tenant:'OTHER'},{taskId:'OTHER'},{aiResultFinal:false}]){
  assert.equal(check([{...cdr,...bad}]).outcome,'missing');
}
assert.equal(check([cdr,{...cdr,callId:'other'}],aiVisit).outcome,'missing');
console.log('PASS AI delivery fields, inclusive duration, both dispatch types, enum aliases, missing results, current-round isolation and legacy tag rules.');
