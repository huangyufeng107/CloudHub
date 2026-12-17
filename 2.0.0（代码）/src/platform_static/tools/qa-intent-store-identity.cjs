'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/intent-store-identity.js'),'utf8');
const copy=value=>JSON.parse(JSON.stringify(value));let passed=0;
function harness(){
 let actor={account:{id:'OP'},scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'ENT'}}};let role='hq_ops',allowed=true,version='source-v1',sourceEnabled=true;
 const field={id:'FIELD-STORE',businessKey:'intentStore',label:'意向门店',enabled:true,type:'select',options:[
  {id:'option-1',label:'第一门店',businessKey:'0012'},{id:'option-2',label:'第二门店',businessKey:'0023'}]};
 const schema={categoryId:'CAT',fields:[field]};
 const task={id:'REC',taskId:'TASK',roundId:'ROUND',tenant:'TEN',brandId:'BRAND',categoryId:'CAT',ownerId:'SEAT',skynet:{roundId:'ROUND'},
  visitOptionValues:{intentStore:'option-1'},visitDetails:{intentStore:'第一门店'},followupHistory:[{roundId:'ROUND',options:{intentStore:'option-1'},details:{intentStore:'第一门店'}}]};
 const state={tenant:'TEN',records:[task],seats:[{id:'SEAT',tenant:'TEN',brandId:'BRAND',accountId:'OP',enabled:true,bindingState:'已关联'}]};
 const row={code:'OLD-DICTIONARY',name:'真实来源门店',status:'启用',externalStoreCode:'0012',externalSource:{dictionaryId:'stores-source',capabilityId:'store-cap',brandId:'BRAND',tenantId:'TEN',sourceVersion:'source-v1'}};
 const dict={items:{NEV_TEST_DRIVE_DEALER:[row]}};let queries=0;
 const model={entry:id=>id==='stores-source'?{id,name:'门店来源',brandId:'BRAND',enabled:sourceEnabled,capabilityId:'store-cap'}:null,
  capability:id=>id==='store-cap'?{id,kind:'store'}:null,available:()=>sourceEnabled,sourceVersion:()=>version,
  queryOptions:()=>{queries++;throw Error('must never query while resolving delivery');}};
 const native={DNativeContext:{context:copy(actor)},BusinessData:model};
 const box={console,DSession:{context:()=>actor,roleKey:()=>role,allowed:()=>allowed,isGlobalAdministrator:()=>false},
  DRolePermissions:{moduleEnabled:()=>true},DReview21:{state:()=>state},
  DReview21DccFollowupFields:{fieldKey:field=>field.businessKey,taskForm:()=>schema},DReview21FoundationDictionary:{read:()=>dict},
  document:{querySelector:()=>({contentWindow:native})}};
 box.window=box;vm.runInNewContext(source,box,{filename:'intent-store-identity.js'});const engine=box.DIntentStoreIdentity;
 return{engine,box,task,state,field,schema,row,dict,model,native,
  get context(){return actor;},get queries(){return queries;},resolve:()=>engine.resolve(actor,task),
  capture:source=>engine.capture(actor,task,copy(schema),source??{roundId:'ROUND',options:{intentStore:'option-1'},details:{intentStore:'第一门店'}}),
  set version(value){version=value;},set sourceEnabled(value){sourceEnabled=value;},set allowed(value){allowed=value;},set role(value){role=value;},
  actor(value,syncNative=true){actor=value;if(syncNative)native.DNativeContext.context=copy(value);}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('an exact configured option resolves its business code and preserves leading zeros',()=>{
 const h=harness(),result=h.resolve();assert.equal(result.status,'available',result.reason);assert.equal(result.store.code,'0012');assert.equal(result.store.value,'option-1');assert.equal(h.queries,0);
});
test('capture binds the round and task without mutating the draft, task or source fields',()=>{
 const h=harness(),before=JSON.stringify(h.task),out=h.capture();assert.equal(out.status,'available',out.reason);assert.equal(out.snapshot.taskId,'TASK');assert.equal(out.snapshot.roundId,'ROUND');
 assert.equal(out.snapshot.tenantId,'TEN');assert.equal(out.snapshot.brandId,'BRAND');assert.equal(JSON.stringify(h.task),before);
 h.task.followupHistory[0].intentStoreIdentity=copy(out.snapshot);assert.equal(h.resolve().status,'available');
});
test('display names never substitute for option codes and arbitrary option ids are not business codes',()=>{
 const h=harness();delete h.task.followupHistory[0].options;h.task.visitOptionValues={};assert.equal(h.resolve().status,'unavailable');
 assert.match(h.capture({roundId:'ROUND',details:{intentStore:'第一门店'}}).reason,/显示名称/);
 h.field.options[0].businessKey='';h.task.visitOptionValues.intentStore='option-1';assert.equal(h.resolve().status,'unavailable');
});
test('older formal visits can use their actual current-round task option id',()=>{
 const h=harness();delete h.task.followupHistory[0].options;assert.equal(h.resolve().status,'available');assert.equal(h.resolve().store.code,'0012');
});
test('explicitly cleared current input never inherits an older task store selection',()=>{
 const h=harness();assert.equal(h.capture({roundId:'ROUND',options:{intentStore:''},details:{intentStore:''}}).status,'missing');
 h.task.followupHistory[0].options.intentStore='';h.task.followupHistory[0].details.intentStore='';assert.equal(h.resolve().status,'missing');
});
test('an older-round visit cannot supply a store for a later current round',()=>{
 const h=harness();h.task.followupHistory[0].roundId='PREVIOUS';assert.equal(h.resolve().status,'missing');
});
test('saved snapshots reject a store changed or cleared after formal submission',()=>{
 for(const next of ['option-2','']){const h=harness(),out=h.capture();h.task.followupHistory[0].intentStoreIdentity=copy(out.snapshot);
  h.task.followupHistory[0].options.intentStore=next;h.task.visitOptionValues.intentStore=next;if(!next)h.task.followupHistory[0].details.intentStore='';
  assert.equal(h.resolve().status,'unavailable');}
});
test('snapshot task round brand or field identity cannot be moved to another target',()=>{
 for(const patch of [{taskId:'OTHER'},{roundId:'OLD'},{brandId:'OTHER'},{fieldId:'OTHER'}]){const h=harness();h.task.followupHistory[0].intentStoreIdentity={...copy(h.capture().snapshot),...patch};assert.equal(h.resolve().status,'unavailable');}
});
test('snapshot option business-code changes are rejected while display renames remain safe',()=>{
 const h=harness(),snapshot=copy(h.capture().snapshot);h.task.followupHistory[0].intentStoreIdentity=snapshot;h.field.options[0].label='门店已更名';assert.equal(h.resolve().status,'available');
 h.field.options[0].businessKey='0099';assert.equal(h.resolve().status,'unavailable');
});
test('a stale form cannot silently capture a changed code from a newer field definition',()=>{
 const h=harness(),old=copy(h.schema);h.field.options[0].businessKey='0099';assert.equal(h.engine.capture(h.context,h.task,old,{roundId:'ROUND',options:{intentStore:'option-1'},details:{intentStore:'第一门店'}}).status,'unavailable');
});
test('foundation dictionary local ids resolve through externalStoreCode and its actual source',()=>{
 const h=harness();h.field.foundationDictionaryCode='NEV_TEST_DRIVE_DEALER';h.task.followupHistory[0].options.intentStore=h.row.code;h.task.visitOptionValues.intentStore=h.row.code;
 const result=h.resolve();assert.equal(result.status,'available',result.reason);assert.equal(result.store.code,'0012');assert.equal(result.store.sourceId,'stores-source');assert.equal(result.store.capabilityId,'store-cap');assert.equal(result.store.value,'OLD-DICTIONARY');assert.equal(h.queries,0);
});
test('legacy dictionary rows without genuine external identity are held for reconciliation',()=>{
 const h=harness();h.field.foundationDictionaryCode='NEV_TEST_DRIVE_DEALER';h.task.followupHistory[0].options.intentStore=h.row.code;h.task.visitOptionValues.intentStore=h.row.code;delete h.row.externalStoreCode;
 assert.equal(h.resolve().status,'unavailable');assert.match(h.resolve().reason,/本地字典编码/);
});
test('disabled duplicate or cross-brand dictionary identities cannot match',()=>{
 for(const mutation of [h=>h.row.status='停用',h=>h.dict.items.NEV_TEST_DRIVE_DEALER.push(copy(h.row)),h=>h.row.externalSource.brandId='OTHER']){
  const h=harness();h.field.foundationDictionaryCode='NEV_TEST_DRIVE_DEALER';h.task.followupHistory[0].options.intentStore=h.row.code;h.task.visitOptionValues.intentStore=h.row.code;mutation(h);
  assert.notEqual(h.resolve().status,'available');}
});
test('source interface disablement and opaque revision changes invalidate saved store identity',()=>{
 for(const change of [h=>h.sourceEnabled=false,h=>h.version='source-v2']){const h=harness();h.field.foundationDictionaryCode='NEV_TEST_DRIVE_DEALER';h.task.followupHistory[0].options.intentStore=h.row.code;h.task.visitOptionValues.intentStore=h.row.code;
  h.task.followupHistory[0].intentStoreIdentity=copy(h.capture({roundId:'ROUND',options:{intentStore:h.row.code},details:{intentStore:h.row.name}}).snapshot);change(h);assert.equal(h.resolve().status,'unavailable');}
});
test('confirmed native interface selections use their returned code without a new provider query',()=>{
 const h=harness();h.field.type='interface';h.field.dictionaryId='stores-source';h.field.options=[];
 const selected={code:'0012',name:'接口门店',entryId:'stores-source',sourceVersion:'source-v1',state:'valid'};
 h.task.followupHistory[0].options.intentStore=selected;h.task.visitOptionValues.intentStore=selected;const result=h.resolve();
 assert.equal(result.status,'available',result.reason);assert.equal(result.store.code,'0012');assert.equal(result.store.sourceId,'stores-source');assert.equal(h.queries,0);
 h.task.visitOptionValues.intentStore={...selected,state:'pending'};h.task.followupHistory[0].options.intentStore=h.task.visitOptionValues.intentStore;assert.equal(h.resolve().status,'unavailable');
});
test('plain interface strings and conflicting or multiple store selections cannot be promoted to identities',()=>{
 const h=harness();h.field.type='interface';h.field.dictionaryId='stores-source';assert.equal(h.resolve().status,'unavailable');
 const multi=harness();multi.task.followupHistory[0].options.intentStore=['option-1','option-2'];assert.equal(multi.resolve().status,'ambiguous');
 const duplicate=harness();duplicate.field.options.push(copy(duplicate.field.options[0]));assert.equal(duplicate.resolve().status,'ambiguous');
});
test('numeric codes whitespace and conflicting field keys do not lose or guess identity',()=>{
 for(const value of [12,' 0012']){const h=harness();h.field.options[0].businessKey=value;assert.equal(h.resolve().status,'unavailable');}
 const h=harness();h.task.followupHistory[0].options['FIELD-STORE']='option-2';assert.equal(h.resolve().status,'ambiguous');
});
test('different native identity task brand current session or task owner cannot read a store',()=>{
 const variants=[h=>h.native.DNativeContext.context.account.id='OTHER',h=>h.task.brandId='OTHER',h=>h.task.ownerId='FOREIGN',
  h=>h.actor({...h.context,scope:{...h.context.scope,id:'OTHER'}}),h=>h.allowed=false];
 for(const mutate of variants){const h=harness();mutate(h);assert.equal(h.resolve().status,'unavailable');}
});
test('duplicated semantic store fields and disabled fields are explicit failures',()=>{
 const h=harness();h.schema.fields.push({...copy(h.field),id:'SECOND'});assert.equal(h.resolve().status,'ambiguous');
 const off=harness();off.field.enabled=false;assert.equal(off.resolve().status,'missing');
});
test('normalized semantic field keys remain resolvable without label guessing',()=>{
 const h=harness();delete h.field.businessKey;h.field.key='intentStore';h.field.label='本业务选择的承接店';assert.equal(h.resolve().status,'available');
});
test('enterprise changes and stale task snapshots reject previously opened context',()=>{
 const h=harness(),old=copy(h.context);h.actor({...h.context,scope:{...h.context.scope,tenant:{...h.context.scope.tenant,enterpriseId:'NEW'}}});
 assert.equal(h.engine.resolve(old,h.task).status,'unavailable');
 const stale=harness();stale.box.DReview21.isLatest=()=>false;assert.equal(stale.resolve().status,'unavailable');
});
test('a cloned task cannot replace authoritative ownership or round identity',()=>{
 const h=harness();h.state.records=[{...copy(h.task),ownerId:'FOREIGN'}];assert.equal(h.resolve().status,'unavailable');
 const stale=harness();stale.state.records=[{...copy(stale.task),roundId:'NEW',skynet:{roundId:'NEW'}}];assert.equal(stale.resolve().status,'unavailable');
});
test('a failed capture remains blocked instead of reinterpreting the saved option under a changed code',()=>{
 const h=harness(),old=copy(h.schema);h.field.options[0].businessKey='0099';
 const captured=h.engine.capture(h.context,h.task,old,{roundId:'ROUND',options:{intentStore:'option-1'},details:{intentStore:'第一门店'}});
 assert.equal(captured.status,'unavailable');
 h.task.followupHistory[0].intentStoreIdentityState={version:1,status:captured.status,reason:captured.reason};
 assert.equal(h.resolve().status,'unavailable');assert.match(h.resolve().reason,/补录本轮门店/);
 delete h.task.followupHistory[0].intentStoreIdentityState;
 assert.equal(h.resolve().store.code,'0099','unmarked old visits deliberately retain the existing compatibility path');
});
test('saved non-success capture states keep their exact status even after fields disappear',()=>{
 for(const status of ['missing','ambiguous','unavailable']){
  const h=harness();h.task.followupHistory[0].intentStoreIdentityState={version:1,status,reason:'保存时未确认门店'};h.schema.fields=[];
  const result=h.resolve();assert.equal(result.status,status);assert.match(result.reason,/补录本轮门店/);
 }
});
test('a successful marker requires a valid bound snapshot and malformed state markers cannot fall back',()=>{
 for(const marker of [{version:1,status:'available'},{version:2,status:'missing'},{version:1,status:'unknown'},null]){
  const h=harness();h.task.followupHistory[0].intentStoreIdentityState=marker;assert.equal(h.resolve().status,'unavailable');
 }
 const h=harness(),captured=h.capture();h.task.followupHistory[0].intentStoreIdentity=captured.snapshot;
 h.task.followupHistory[0].intentStoreIdentityState={version:1,status:'available'};assert.equal(h.resolve().status,'available');
 h.task.followupHistory[0].intentStoreIdentity.store.fieldId='FOREIGN';assert.equal(h.resolve().status,'unavailable');
});
test('explicit successful recapture can replace a failure while capture itself never clears saved state',()=>{
 const h=harness(),failure={version:1,status:'unavailable',reason:'旧来源失效'};h.task.followupHistory[0].intentStoreIdentityState=copy(failure);
 const rows=h.engine.candidates(h.context,h.task);assert.equal(rows.status,'available');
 const captured=h.capture({roundId:'ROUND',options:{intentStore:'option-2'},details:{intentStore:'第二门店'}});assert.equal(captured.status,'available');
 assert.deepEqual(h.task.followupHistory[0].intentStoreIdentityState,failure);
 Object.assign(h.task.followupHistory[0],{options:{intentStore:'option-2'},details:{intentStore:'第二门店'},intentStoreIdentity:captured.snapshot,
  intentStoreIdentityState:{version:1,status:'available'},intentStoreIdentityAudit:[{previousState:copy(failure)}]});h.task.visitOptionValues.intentStore='option-2';
 assert.equal(h.resolve().store.code,'0023');assert.deepEqual(h.task.followupHistory[0].intentStoreIdentityAudit[0].previousState,failure);
});
test('repair candidates use actual configured option ids and real codes without querying or mutating task data',()=>{
 const h=harness(),before=JSON.stringify(h.task),first=h.engine.candidates(h.context,h.task),next=h.engine.candidates(h.context,h.task);
 assert.equal(first.status,'available',first.reason);assert.equal(first.field.id,'FIELD-STORE');
 assert.deepEqual(copy(first.rows.map(row=>[row.value,row.store.code])),[['option-1','0012'],['option-2','0023']]);
 assert.equal(first.signature,next.signature);assert.equal(h.queries,0);assert.equal(JSON.stringify(h.task),before);
 h.field.options[0].label='第一门店更名';assert.equal(h.engine.candidates(h.context,h.task).signature,first.signature);
});
test('repair candidate signatures pin business-code changes, current saved choices and confirmation state',()=>{
 const h=harness(),old=h.engine.candidates(h.context,h.task).signature;h.field.options[0].businessKey='0099';
 assert.notEqual(h.engine.candidates(h.context,h.task).signature,old);
 const selected=harness(),selection=selected.engine.candidates(selected.context,selected.task).signature;
 selected.task.visitOptionValues.intentStore='option-2';selected.task.followupHistory[0].options.intentStore='option-2';assert.notEqual(selected.engine.candidates(selected.context,selected.task).signature,selection);
 const marked=harness(),marker=marked.engine.candidates(marked.context,marked.task).signature;
 marked.task.followupHistory[0].intentStoreIdentityState={version:1,status:'unavailable'};assert.notEqual(marked.engine.candidates(marked.context,marked.task).signature,marker);
});
test('foundation repair candidates retain the local selection id but use external code and live source revision',()=>{
 const h=harness();h.field.foundationDictionaryCode='NEV_TEST_DRIVE_DEALER';h.field.options=[{id:h.row.code,label:h.row.name,businessKey:h.row.code}];
 const result=h.engine.candidates(h.context,h.task);assert.equal(result.status,'available',result.reason);assert.equal(result.rows[0].value,'OLD-DICTIONARY');
 assert.equal(result.rows[0].store.code,'0012');assert.equal(result.rows[0].store.sourceVersion,'source-v1');
 h.version='source-v2';assert.equal(h.engine.candidates(h.context,h.task).status,'unavailable');
 h.row.externalSource.sourceVersion='source-v2';const updated=h.engine.candidates(h.context,h.task);assert.equal(updated.status,'available');assert.notEqual(updated.signature,result.signature);
});
test('bad enabled candidates block the list instead of silently entering valid choices',()=>{
 const h=harness();h.field.options[1].businessKey='';const result=h.engine.candidates(h.context,h.task);assert.equal(result.status,'unavailable');assert.deepEqual(copy(result.rows),[]);
 h.field.options[1].enabled=false;assert.equal(h.engine.candidates(h.context,h.task).status,'available');
 const duplicate=harness();duplicate.field.options.push(copy(duplicate.field.options[0]));assert.equal(duplicate.engine.candidates(duplicate.context,duplicate.task).status,'ambiguous');
});
test('interface field repair still requires the original flow; selectable multi fields can explicitly confirm one option',()=>{
 const h=harness();h.field.type='interface';h.field.dictionaryId='stores-source';const result=h.engine.candidates(h.context,h.task);
 assert.equal(result.status,'unavailable');assert.deepEqual(copy(result.rows),[]);assert.match(result.reason,/原填写流程/);assert.equal(h.queries,0);
 const multi=harness();
 const old=copy(multi.capture().snapshot);
 multi.field.type='multiselect';
 Object.assign(multi.task.followupHistory[0],{intentStoreIdentity:old,intentStoreIdentityState:{version:1,status:'available'}});
 assert.equal(multi.resolve().store.code,'0012','old scalar retained and resolves to the same store after the type edit');
 const rows=multi.engine.candidates(multi.context,multi.task);
 assert.equal(rows.status,'available',rows.reason);
 const picked=multi.capture({roundId:'ROUND',options:{intentStore:['option-2']},details:{intentStore:'第二门店'}});
 assert.equal(picked.status,'available',picked.reason);
 assert.equal(picked.store.code,'0023');
 assert.equal(multi.capture({roundId:'ROUND',options:{intentStore:['option-1','option-2']}}).status,'ambiguous');
 assert.equal(multi.capture({roundId:'ROUND',options:{intentStore:[]}}).status,'missing');
});
test('repair candidates keep task and actor permissions and reject stale authoritative state',()=>{
 for(const mutate of [h=>h.task.ownerId='FOREIGN',h=>h.allowed=false,h=>h.task.brandId='OTHER',h=>h.box.DReview21.isLatest=()=>false]){
  const h=harness();mutate(h);const result=h.engine.candidates(h.context,h.task);assert.equal(result.status,'unavailable');assert.deepEqual(copy(result.rows),[]);
 }
});
console.log('\n'+passed+' intent-store identity checks passed.');
