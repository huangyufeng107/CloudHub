'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'), env={window:{}};
vm.createContext(env);
for(const file of ['base/js/modules/cloud.bundle.js','js/customer-profile-records.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),env);
const html=env.window.DNativeModules.cloud.html;
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for(const script of scripts)new vm.Script(script);
vm.runInContext(scripts.find(s=>s.includes('root.CustomerProfile={aggregate')),env);
const {aggregate}=env.window.CustomerProfile;
const at='2026-11-27T08:00:00+08:00';
const scope={tenantId:'T1',enterpriseId:'E1'},context={...scope,valid:true,roleCode:'ADMIN'};
const call=(callId,phone,extras={})=>({...scope,callId,customerPhone:phone,callType:'人工外呼',
  dialed:true,profileResultLabel:'未接通',durationSeconds:0,endedAt:at,...extras});
const workspace=(id,phone,extras={})=>({kind:'NURTURE_TASK',recordId:id,code:'TASK-'+id,...scope,phone,
  name:'验收客户',status:'待办理',taskAt:at,sourceRef:{kind:'NURTURE_TASK',recordId:id},...extras});
const native=customers=>({status:'success',data:{customers}});
const business=records=>({status:'success',data:{records}});
const work=rows=>({status:'success',data:{rows}});
const rows=opts=>JSON.parse(JSON.stringify(aggregate({context,native:native([]),business:business([]),
  workspace:work([]),...opts}).data.customers));
const off='13900000001',live='13900000002',old='13900000003',other='13900000004';
assert.equal(rows({native:native([{id:'native-call-only',...scope,phone:off,calls:[call('native-only',off)]}]),
  ai:{status:'success',data:{rows:[{...scope,phone:off,sourceId:'old-ai-call',durationSeconds:10}]}}}).length,0);
assert.equal(rows({business:business([{recordId:'legacy',viewIdentity:'history',ownerTenantId:'T1',
  enterpriseId:'E1',currentValues:{IMPORT:{phone:old,name:'旧名单'}}}])}).length,0);
const proof=rows({native:native([{id:'preexisting',...scope,phone:live,name:'旧话单称呼',calls:[
  call('old-unbound',live),call('exact-current',live,{taskId:'TASK-w1',customerTaskItemId:'w1'})
]}]),workspace:work([workspace('w1',live),workspace('other-scope',other,{tenantId:'T2',enterpriseId:'E2'})])});
assert.deepEqual(proof.map(x=>x.name),['验收客户']);
assert.deepEqual(proof[0].calls.map(x=>[x.callId,x.durationSeconds]),[['exact-current',0]]);
assert.equal(rows({native:native([{id:'accepted',...scope,phone:live,batches:[{rowId:'accepted-1',name:'新接收客户'}]}])})[0].name,'新接收客户');
const current=rows({business:business([{recordId:'new',viewIdentity:'current',ownerTenantId:'T1',
  enterpriseId:'E1',currentValues:{IMPORT:{phone:live,name:'当前单据'}},rounds:[
    {segments:[{segmentId:'old-number',phone:old,calls:[{callId:'old-cdr',phone:old}]},
      {segmentId:'current',phone:live,calls:[{callId:'current-cdr',durationSeconds:0,dialed:true}]}]}
  ]}])});
assert.deepEqual(current.map(x=>x.phone),[live]);
assert.deepEqual(current[0].calls.map(x=>x.callId),['current-cdr']);
console.log('PASS: call-only/history excluded; accepted customers and exact current links kept; 0 seconds retained');

const bridge=fs.readFileSync(path.join(root,'base/js/components/module-host.js'),'utf8');
const from=bridge.indexOf('  function profileSavedVisitFields('), to=bridge.indexOf('  function currentCustomerProfileWork()',from);
assert.ok(from>=0&&to>from);
const model=vm.createContext({window:{DSkynetDeliveryRecords:{statusLabel:x=>x.status}},
  DReview21Workbench:{followupFields:visit=>visit.fields},profileHistoryStamp:value=>Date.parse(value)||-Infinity});
model.window.DReview21Workbench=model.DReview21Workbench;
vm.runInContext(fs.readFileSync(path.join(root,'js/dcc-followup-fields.js'),'utf8'),model);
vm.runInContext(fs.readFileSync(path.join(root,'js/customer-followup-summary.js'),'utf8'),model);
vm.runInContext(bridge.slice(from,to),model);
const sendAt='2026-11-27T11:30:00+08:00';
const task={tenant:'T1',taskId:'TASK-VALID',skynet:{roundId:'R2',delivery:{
  taskId:'TASK-VALID',roundId:'R2',status:'已下发',sentAt:sendAt,target:{id:'S1',label:'模拟一店'},
  mappedFields:{意向:0}}},followupHistory:[
  {taskId:'TASK-VALID',roundId:'R1',visitId:'V1',at,fields:[['接触状态','未接通']]},
  {taskId:'TASK-VALID',roundId:'R1',visitId:'V1',at,fields:[['接触状态','未接通']]},
  {taskId:'TASK-VALID',roundId:'R2',visitId:'V2',at:sendAt,fields:[['意向','高']],details:{intentLevel:'A',intentCar:'车系一',intentStore:'S1',extra:'不在保存字段清单',customRound:0},detailFields:[['intentLevel','本轮意向'],['customRound','分配规则自定义字段']],intentStoreIdentity:{value:'S1',store:{name:'门店一'}}},
  {taskId:'TASK-OTHER',roundId:'R2',visitId:'V3',at:sendAt,fields:[['意向','不是本任务']]}]};
const visits=model.profileTaskHistory({seats:[]},task,true);
assert.equal(visits.length,2);
assert.equal(visits[0].fields[0][0],'本轮意向');
assert.equal(visits[0].fields[0][1],'A');
assert.equal(visits[0].fields[1][1],0);
assert.equal(visits[0].fields.some(row=>row[0]==='extra'),false);
assert.equal(visits[0].summaryFields.series.value,'车系一');
assert.equal(visits[0].summaryFields.store.value,'门店一');
assert.equal(model.profileTaskHistory({seats:[]},{...task,followupHistory:[],followupResult:'旧摘要'},true).length,0);
const ledger=(tenant,round,other={})=>({senderTenantId:tenant,taskId:task.taskId,roundId:round,sentAt:sendAt,
  target:{id:'S1',label:'模拟一店'},status:'已接收',requestId:'正确请求',receiptId:'正确回执',...other});
const delivery=model.profileTaskDeliveries(task,'T1',[ledger('T2','R2',{receiptId:'其他租户'}),
  ledger('T1','R1',{receiptId:'其他轮次'}),ledger('T1','R2')],false);
assert.equal(delivery.length,1);
assert.equal(delivery[0].receiptId,'正确回执');
assert.equal(delivery[0].fields[0][1],0);
assert.equal(model.profileTaskDeliveries({...task,skynet:{...task.skynet,delivery:{...task.skynet.delivery,status:'待下发'}}},'T1',[],false).length,0);
console.log('PASS: saved visits deduplicated by task/round/visit; delivery matches task, tenant and round; pending is not sent');

const multi={...task,skynet:{...task.skynet,delivery:{...task.skynet.delivery,
  target:{id:'EXT',type:'externalSystem',label:'接收应用'},
  mappedFields:{错误使用汇总值:'不应显示'},leads:[
    {localLeadCode:'LD-1',storeId:'S1',storeName:'门店一',mappedFields:{目标意向:'A'}},
    {localLeadCode:'LD-2',storeId:'S2',storeName:'门店二',mappedFields:{目标意向:'B'}}
  ]}}};
const projected=model.profileTaskDeliveries(multi,'T1',[],false);
assert.equal(projected[0].fields.length,0);
assert.equal(projected[0].payloads.length,2);
assert.equal(projected[0].payloads[1].fields[0][1],'B');
console.log('PASS: saved configured labels and values only, and per-lead delivery payloads kept separate');

const summary=model.window.DCustomerFollowupSummary;
const record={taskId:'TASK-1',roundId:'ROUND-1',categoryId:'CAT',tenant:'T1',brandId:'B1'};
const schema={categoryId:'CAT',categoryVersion:2,fields:[
  {id:'dictionary',label:'意向等级',type:'select',foundationDictionaryCode:'INTENT_LEVEL'},
  {id:'legacy',label:'意向级别',type:'select',businessKey:'intentLevel'},
  {id:'custom-series',label:'客户选的系列',type:'select'},
  {id:'store',label:'意向门店',type:'multiselect',businessKey:'intentStore'}
],profileSummaryFields:{series:'custom-series'}};
const visit={taskId:record.taskId,roundId:record.roundId,at:sendAt,
  details:{'field:dictionary':'高意向',intentLevel:'A','field:custom-series':'车系甲',intentStore:['保存门店一','保存门店二']},
  intentLevelSnapshot:{version:1,taskId:'TASK-1',roundId:'ROUND-1',categoryId:'CAT',source:'followup-intent-level',
    status:'recorded',selections:[{fieldId:'dictionary',optionId:'HIGH',label:'高意向'}]},
  intentStoreSetState:{version:2,status:'available'},intentStoreSet:{version:2,taskId:'TASK-1',roundId:'ROUND-1',
    tenantId:'T1',brandId:'B1',categoryId:'CAT',fieldId:'store',stores:[{name:'保存门店一'},{name:'保存门店二'}]}};
visit.profileSummaryBinding=summary.capture(record,schema,visit);
assert.equal(visit.profileSummaryBinding.categoryVersion,2);
const result=summary.read(record,visit);
assert.equal(result.level.value[0],'高意向');
assert.equal(result.series.value,'车系甲');
assert.deepEqual(Array.from(result.store.value),['保存门店一','保存门店二']);
const nextSchema={...schema,fields:schema.fields.filter(field=>field.id!=='store'),profileSummaryFields:{level:'legacy'}};
assert.equal(summary.capture(record,nextSchema,visit).fields.store.status,'unconfigured');
assert.equal(summary.read(record,{...visit,profileSummaryBinding:summary.capture(record,nextSchema,visit)}).level.value,'意向级别 A');
assert.equal(summary.read(record,visit).series.value,'车系甲','a later category edit leaves the saved binding intact');
assert.equal(summary.read(record,{...visit,profileSummaryBinding:{...visit.profileSummaryBinding,categoryId:'ELSE'}}).level.status,'review');
assert.equal(summary.read(record,{...visit,profileSummaryBinding:undefined,details:{'field:intentionLevel':'低意向'}}).level.value[0],'高意向');
assert.equal(summary.read(record,{...visit,profileSummaryBinding:undefined,intentLevelSnapshot:undefined,details:{'field:intentionLevel':'低意向'}}).level.value,'低意向');
assert.equal(summary.normalizeBindings({level:'same',series:'same'}),null);
assert.equal(summary.roleBinding([...schema.fields,{id:'other-level',type:'select',foundationDictionaryCode:'INTENT_LEVEL'}],{},'level').status,'review');
assert.equal(model.profileTaskHistory({seats:[]},{...task,followupHistory:[{...visits[0],draft:true}]},true).length,0);
const stamp=at=>typeof at==='string'&&at?Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(at)?at+'T00:00:00+08:00':at):null;
const choose=(...times)=>summary.latest(times.map((at,i)=>({id:String(i),visits:[{at}]})),stamp);
assert.equal(choose('2026-11-27','2026-11-27T11:00:00+08:00').ambiguous,true);
assert.equal(choose('2026-11-27','2026-11-28T11:00:00+08:00').row.id,'1');
assert.equal(choose('2026-11-27T11:00:00+08:00','2026-11-27T11:00:00+08:00').ambiguous,true);
assert.equal(choose('',sendAt).ambiguous,true);
console.log('PASS: category-bound preview, dictionary labels, multiple stores, legacy reads, draft exclusion and timestamp precision');

const aiOptions={enterpriseId:'E1',stamp,intentLevels:[{value:'HIGH',label:'高意向',aliases:['高']}]};
const aiVisit={...visit,callMode:'AI 外呼',callId:'AI-1',note:'手工或其他回访备注不能读作 AI 小结'};
const aiCall={callId:'AI-1',taskId:record.taskId,roundId:record.roundId,tenantId:'T1',brandId:'B1',enterpriseId:'E1',
  callType:'AI外呼',aiResultFinal:true,startTime:'2026-11-27T08:00:00+08:00',aiCallStatus:'已接通',aiIntentLevel:'HIGH',
  aiSummary:'原 AI 通话小结'};
const another={...aiCall,callId:'AI-2',aiSummary:'同轮另外一次'};
const projectAI=(calls,item=aiVisit,task=record,options={})=>summary.readAI(task,item,{...aiOptions,calls,...options});
assert.equal(projectAI([aiCall],{at,details:{}}),null);
assert.equal(projectAI([aiCall],{...aiVisit,roundId:''}).time.status,'review');
assert.equal(projectAI([aiCall,another]).summary.value,'原 AI 通话小结');
assert.equal(projectAI([aiCall]).level.value,'高意向');
assert.equal(projectAI([aiCall]).status.value,'已接通');
assert.equal(projectAI([aiCall]).time.value,'2026-11-27T00:00:00.000Z');
assert.equal(projectAI([{...aiCall,startTime:'2026-11-27'}]).time.status,'review');
assert.equal(projectAI([{...aiCall,startTime:'',endedAt:sendAt}]).time.status,'empty');
assert.equal(projectAI([{...aiCall,aiSummary:undefined,aiResult:'意向下发'}]).summary.status,'empty');
assert.equal(projectAI([{...aiCall,aiIntentLevel:'A'}]).level.status,'review');
assert.equal(projectAI([aiCall,{...aiCall,aiSummary:'同一 ID 但冲突'}]).summary.status,'review');
assert.equal(projectAI([aiCall,{...aiCall,tenantId:'OTHER',aiSummary:'其他租户'}]).summary.value,'原 AI 通话小结');
assert.equal(projectAI([another]).summary.status,'review','a mismatched explicit ID cannot fall back to the nearest same-round call');
assert.equal(projectAI([aiCall,another],{...aiVisit,callId:''}).summary.status,'review');
assert.equal(projectAI([{...aiCall,roundId:'OLD'}]).level.status,'review');
assert.equal(projectAI([aiCall],aiVisit,record,{allowed:false}).summary.status,'review');
const transfer={...record,skynet:{completedRounds:[{roundId:record.roundId,callMethod:'AI 外呼',
  predictiveHandoff:{transferred:true,predictiveCallId:'P-1',aiCallId:'AI-1'}}]}};
const preVisit={...aiVisit,callMode:'预外呼',callId:'P-1'};
assert.equal(projectAI([{...aiCall,predictiveParentCallId:'P-1'}],preVisit,transfer).summary.value,'原 AI 通话小结');
assert.equal(projectAI([{...aiCall,predictiveParentCallId:'P-2'}],preVisit,transfer).summary.status,'review');
assert.equal(projectAI([aiCall],preVisit),null);
assert.equal(projectAI([aiCall],{...aiVisit,callId:'',aiCallId:'AI-2'}).summary.status,'review');
console.log('PASS: AI call-based fields, original call and scope, absent facts, conflicts, transfer and source permission');
