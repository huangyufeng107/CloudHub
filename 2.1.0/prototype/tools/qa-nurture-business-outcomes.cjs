const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const filename = path.join(__dirname, '../js/nurture-task-report.js');
const context = {
  DUI: {esc: String}, DNav: {pages: []}, DRolePermissions: {},
  DWorkbenchFollowupHistory: {stamp: Date.parse},
  DSkynetIntake: {nurtureMethod: method => method, deliveryState: task => task.skynet.delivery || null},
  window: {Pages: {}}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/dcc-followup-fields.js'),'utf8'),context);
context.window.DWorkbenchFollowupHistory=context.DWorkbenchFollowupHistory;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/nurture-report-delivery-tracking.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/nurture-report-dispatch-metrics.js'),'utf8'),context);
const src = fs.readFileSync(filename, 'utf8').replace('  window.Pages[id]=',
  '  window.test = { project, businessData, businessCell, businessReport };\n  window.Pages[id]=');
vm.runInNewContext(src, context);
const {project, businessData, businessCell, businessReport} = context.window.test;
const date = '2026-12-01';
const completed = (taskId, number, channel, level, result = '有意向') => ({
  roundId: taskId + '-' + number, taskId, number, callMethod: channel,
  at: date + 'T10:00:00+08:00', result, intentLevel:level
});
const subjects = [
  ['noVisit', []],
  ['laterUnknown', [completed('laterUnknown', 1, '人工外呼', 'HIGH'),
    completed('laterUnknown', 2, 'AI 外呼', undefined, '战败')]],
  ['partialLoss', [completed('partialLoss', 1, '企微培育', undefined, '战败')]],
  ['partialIntent', [completed('partialIntent', 1, '预外呼', '低意向')]],
  ['high', [completed('high', 1, '人工外呼', '高')]],
  ['mismatch', [completed('mismatch', 1, '人工外呼', 'H')]],
  ['unknownMode', [completed('unknownMode', 1, undefined, undefined, '含战败字样的未知描述')]],
  ['direct', []]
];
const snapshot = {
  seats: [],
  records: subjects.map(([taskId, completedRounds]) => ({
    taskId, createdAt: date, categoryId:'CAT', category:'新线索', taskStatus:'待办理',
    skynet:{intakeId:taskId, completedRounds}
  })),
  receipts: subjects.map(([id]) => ({
    id, receivedAt:date, entryStatus:'待办理', entryRoute:id==='direct'?'不经培育直接下发':'人工外呼'
  }))
};
const model = businessData(project(snapshot, []), date, date, true, false);
const group = model.grouped.get('total');
const metric = key => businessCell(group, key, model);
assert.deepEqual(Array.from(metric('unvisited').tasks, t=>t.id), ['noVisit']);
assert.deepEqual(Array.from(metric('pendingOutcome').tasks, t=>t.id),
  ['laterUnknown','partialLoss','mismatch','unknownMode']);
assert.equal(metric('high').text, '1/7 · 14.29%');
assert.equal(metric('intentCoverage').text, '2/6 · 33.33%');
assert.equal(metric('lost').text, '2/7 · 28.57%');
const markup = businessReport(model, false);
for (const key of ['unvisited','pendingOutcome','intentCoverage'])
  assert.match(markup, new RegExp('data-nr-business="total\\|'+key+'"'));
const notVisited = businessData([group.tasks[0]], date, date, true, false);
assert.equal(businessCell(notVisited.grouped.get('total'), 'intentCoverage', notVisited).text, '—');
function verdict(result,visitResults=[],roundExtras={}) {
  const task=snapshot.records.find(t=>t.taskId==='unknownMode');
  const round={...task.skynet.completedRounds[0],result,...roundExtras};
  const followupHistory=visitResults.map(v=>({taskId:task.taskId,roundId:round.roundId,
    ...(typeof v==='string'?{result:v}:v)}));
  return project({...snapshot,records:[{...task,skynet:{...task.skynet,completedRounds:[round]},followupHistory}]},[])[0].loss;
}
assert.equal(verdict('阶段性战败'),'lost');
assert.equal(verdict('战败',[],{callMethod:'AI 外呼',businessOutcome:{loss:'notLost'}}),'lost');
assert.equal(verdict('无人接下发'),'notLost');
assert.equal(verdict('已结束'),'');
assert.equal(verdict(undefined,['战败']),'lost');
assert.equal(verdict('未识别的自由文本',['战败']),'');
assert.equal(verdict({label:'有意向'},['战败']),'');
assert.equal(verdict('战败',['下次回访']),'');
assert.equal(verdict(undefined,[{result:'阶段性战败',draft:true}]),'');
assert.equal(verdict(undefined,[{result:'战败',roundId:'other'}]),'');
assert.equal(verdict('阶段性战败',[{result:'有意向',callMode:'预外呼'}],{callMethod:'AI 外呼',predictiveHandoff:{transferred:true}}),'lost');
const helper=context.window.DReview21DccFollowupFields;
const item=snapshot.records.find(t=>t.taskId==='unknownMode'),round=item.skynet.completedRounds[0];
const savedTask={...item,roundId:round.roundId};
const levelField={id:'biz-level',businessKey:'custom-store-level',foundationDictionaryCode:'INTENT_LEVEL',type:'select',
  label:'真实购车意向',options:[{id:'opt-low',businessKey:'LOW',label:'低'},{id:'bad',businessKey:'INVALID_NUM',label:'无效号码'}]};
const saved=helper.captureIntentLevel(savedTask,{categoryId:'CAT',fields:[levelField]},
  {roundId:round.roundId,options:{'field:biz-level':'opt-low'}});
const intentFor=(roundExtra,visitExtra={})=>{
  const row={...savedTask,skynet:{...item.skynet,completedRounds:[{...round,...roundExtra}]},
    followupHistory:[{taskId:item.taskId,roundId:round.roundId,...visitExtra}]};
  return project({...snapshot,records:[row]},[])[0];
};
assert.equal(saved.selections[0].code,'LOW');
const details={'field:biz-level':'低',intentLevel:'B'}, options={'field:biz-level':'opt-low',intentLevel:'B'};
helper.clearPreviousIntentLevel({fields:[levelField]},details,options);
assert.deepEqual(details,{intentLevel:'B'});assert.deepEqual(options,{intentLevel:'B'});
assert.equal(helper.fieldKey({...levelField,label:'意向级别'}),'');
assert.equal(intentFor({intentLevel:'H'},{intentLevelSnapshot:saved}).intent,'low');
const codedField={...levelField,foundationDictionaryCode:undefined,businessKey:'intentionLevel',
  options:[{id:'custom-option-17',label:'中意向',businessKey:''}]};
const coded=helper.captureIntentLevel(savedTask,{categoryId:'CAT',fields:[codedField]},
  {roundId:round.roundId,options:{'field:biz-level':'custom-option-17'}});
assert.equal(intentFor({}, {intentLevelSnapshot:coded}).intent,'medium');
assert.equal(intentFor({intentLevel:'A'},{options:{'field:intentionLevel':'高意向'},details:{'field:intentionLevel':'高意向',intentLevel:'A'}}).intent,'high');
assert.equal(intentFor({intentLevel:'A'},{options:{'field:intentionLevel':'LOW'},details:{'field:intentionLevel':'高意向'}}).intent,'');
assert.equal(intentFor({intentLevelSnapshot:{...saved,taskId:'another'},intentLevel:'HIGH'}).intent,'');
assert.equal(intentFor({intentLevel:'中意向'}).intentLabel,'中意向');
assert.equal(intentFor({intentLevel:'NO_INTENT'}).intentLabel,'无意向');
assert.match(intentFor({intentLevel:'INVALID_NUM'}).intentLabel,/无效号码/);
assert.equal(intentFor({intentLevel:'H',businessOutcome:{intent:'high'}}).intent,'');
assert.equal(intentFor({intentLevel:'HIGH'},{details:{intentLevel:'LOW'}}).intent,'');
assert.equal(intentFor({intentLevel:'HIGH'},{details:{intentLevel:'高'}}).intent,'high');
assert.equal(intentFor({}, {details:{intentLevel:'LOW'},draft:true}).intent,'');
assert.equal(helper.captureIntentLevel(savedTask,{categoryId:'CAT',fields:[{...levelField,foundationDictionaryCode:undefined,label:'意向等级'}]},
  {roundId:round.roundId,options:{'field:biz-level':'opt-low'}}),null);
console.log('Business report verified: tasks, latest-round evidence, unknown reasons and coverage denominators.');

// Exercise the report's source projection as well as its target-level receipt check.
const baseTask=snapshot.records[0], taskId=baseTask.taskId, roundId=taskId+'-01';
const sentAt=date+'T12:00:00+08:00', resultAt=date+'T13:00:00+08:00';
const dispatch={taskId,roundId,status:'已下发',type:'intent',typeSource:'deliveryGate',sentAt,
  targets:[{type:'externalSystem',id:'X'},{type:'externalSystem',id:'Y'}]};
const batch={...snapshot,records:[{...baseTask,skynet:{...baseTask.skynet,delivery:dispatch}}]};
const success={taskId,roundId,requestId:'REQ-X',sentAt,resultAt,status:'accepted',targetKey:'externalSystem:X'};
const failed={...success,status:'failed'};
const confirmedTask=receipts=>context.window.DNurtureReportDeliveryTracking.hasConfirmedTarget(project(batch,receipts)[0]);
assert.equal(confirmedTask([success,success]),true);
assert.equal(confirmedTask([success,failed]),false);
assert.equal(confirmedTask([failed,success,success]),false);
assert.equal(confirmedTask([failed,success,{...success,targetKey:'externalSystem:Y',requestId:'REQ-Y'}]),true);

const dispatchMetrics=context.window.DNurtureReportDispatchMetrics;
const lowTask={...project(batch,[success])[0],entryDay:date,intent:'low',intentLabel:'低意向'};
const lowNotSubmitted={...lowTask,id:'NO-SEND',sentAt:'',deliveryStatus:'',receipts:[],deliveryBusinessType:'unknown'};
const directTask={...lowTask,id:'DIRECT',entryDay:'',deliveryBusinessType:'direct',receipts:[]};
const unknownType={...lowTask,id:'NO-TYPE',intent:'high',deliveryBusinessType:'unknown',receipts:[]};
const samples=[lowTask,lowTask,lowNotSubmitted,directTask,unknownType];
const split=dispatchMetrics.build(samples,true,{from:date,to:date});
const bucket=(m,group,key)=>m[group].find(row=>row.key===key);
assert.equal(bucket(split,'intentLevel','low').rows.length,2);
assert.equal(bucket(split,'intentLevel','low').rate,0.5);
assert.equal(bucket(split,'businessType','intent').rows.length,1);
assert.equal(bucket(split,'businessType','intent').rate,1);
assert.equal(bucket(split,'businessType','lowQuality').rate,null);
assert.equal(bucket(split,'exceptions','unknown').rows.length,1);
assert.equal(bucket(split,'exceptions','direct').rows.length,1);
const unreadable=dispatchMetrics.build(samples,false,{from:date,to:date});
assert.equal(bucket(unreadable,'businessType','intent').rows.length,1);
assert.equal(bucket(unreadable,'businessType','intent').rate,null);
assert.equal(bucket(unreadable,'intentLevel','low').success.length,0);
console.log('Verified customer coverage and submitted-task success denominators, duplicates, missing type, direct route and unavailable receipts.');
