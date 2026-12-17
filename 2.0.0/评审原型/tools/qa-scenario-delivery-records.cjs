'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/skynet-delivery-records.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
const prefix='d-contact-210-skynet-delivery-result-v1:';
let passed=0;
function fixture({internal=false,legacy=false}={}) {
  const app={id:'dep-real-stable-key',key:'dep-real-stable-key',name:'真实目录接收应用',appId:'external-appid',interfaceName:'接收线索',revision:'revision-1',connectionKey:'connection-1'};
  const sender={id:'TEN-A',name:'发送总部',brandId:'BRAND'},receiver={id:'TEN-B',name:'接收门店',brandId:'BRAND'};
  const admin={account:{id:'ADMIN'},role:'hq_admin',scope:{kind:'tenant',id:sender.id,tenant:sender}};
  let current=admin,available=true,currentApp={...app},writeFails=false,writable=true,batchFails=false;
  const storage=new Map(),failedLog=[];
  const target=internal ? {type:'internalTenant',id:receiver.id,label:receiver.name} :
    {type:'externalSystem',id:legacy?'OLD-MOCK-TARGET':app.id,label:app.name,...(legacy?{}:{application:{...app}})};
  const task={id:'REC',taskId:'TASK',roundId:'ROUND',tenant:sender.id,brandId:'BRAND',ownerId:'SEAT',taskStatus:'已结束',originalKey:'LEAD-1',
    skynet:{roundId:'ROUND',intakeId:'INTAKE',delivery:{status:'已下发',simulated:true,taskId:'TASK',roundId:'ROUND',
      sentAt:'2026-11-25T04:00:00.000Z',trigger:'manual',target,templateId:'DT',templateVersion:'1.0',
      ...(internal||legacy?{}:{application:{...app},externalId:'MOCK-DELIVERY-ROUND'})}}};
  const states=new Map([[sender.id,{tenant:sender.id,records:[task],seats:[{id:'SEAT',tenant:sender.id,brandId:'BRAND',accountId:'ADMIN',enabled:true,bindingState:'已关联'}],
    skynetReceipts:[{id:'INTAKE',tenant:sender.id,brandId:'BRAND',importBatchId:'BATCH'}]}],
    [receiver.id,{tenant:receiver.id,records:[],seats:[],skynetReceipts:[]}]]);
  const box={console,Date,Math,Map,Set,JSON,
    DSkynetIntakeFixtures:{fields:[{key:'phone'}],deliveryTargets:[{type:'externalSystem',id:'UNRELATED-FIXED-MOCK',label:'不应参与过滤'}]},
    DSession:{context:()=>current,roleKey:c=>c.role,allowed:()=>true,can:()=>true,canWrite:()=>writable},
    DRolePermissions:{moduleEnabled:()=>true},DSkynetConfig:{canManage:c=>c.role==='hq_admin'},
    DOrganization:{deliveryPeers:direction=>direction==='incoming'?[sender]:[receiver]},
    DIntegrationApplications:{resolveScenarioApplication:(context,scenario,id,snapshot)=>available && id===currentApp.id &&
      snapshot.revision===currentApp.revision && snapshot.connectionKey===currentApp.connectionKey ?
        {ok:true,status:'available',application:{...currentApp}} : {ok:false,status:'unavailable',message:'原应用已失效或连接版本已变化'}},
    DBatchFailureLog:{record:(ctx,kind,row)=>{if(batchFails)return {ok:false,error:'失败日志保存失败'};failedLog.push(clone(row));return {ok:true};}},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>{if(writeFails)throw Error('storage failed');storage.set(key,String(value));},removeItem:key=>storage.delete(key)}};
  box.window=box;
  vm.runInNewContext(source,box,{filename:'skynet-delivery-records.js'});
  const service=box.createSkynetDeliveryRecords(tenantId=>states.has(tenantId)?clone(states.get(tenantId)):null,()=>({error:'not used'}));
  const row=()=>{const result=service.list('sent');assert(!result.error,result.error);assert.equal(result.rows.length,1);return result.rows[0];};
  const proof=currentRow=>({attempt:currentRow.attempt,requestId:currentRow.requestId,targetId:currentRow.target.id,
    applicationId:currentRow.application?.id,connectionKey:currentRow.application?.connectionKey});
  const key=currentRow=>prefix+encodeURIComponent(currentRow.senderTenantId)+':'+currentRow.id;
  return {service,states,task,app,sender,receiver,storage,failedLog,row,proof,key,admin,
    set current(value){current=value;},set currentApp(value){currentApp=value;},set available(value){available=value;},
    set writeFails(value){writeFails=value;},set writable(value){writable=value;},set batchFails(value){batchFails=value;}};
}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('dynamic external application sends appear without the obsolete fixed mock target directory',()=>{
  const f=fixture(),row=f.row();assert.equal(row.target.id,f.app.id);assert.equal(row.application.name,f.app.name);
  assert.equal(row.application.revision,'revision-1');assert.equal(row.target.application.connectionKey,'connection-1');
  assert.equal(row.externalId,'MOCK-DELIVERY-ROUND');assert.equal(row.status,'awaitingReceipt');assert.equal(row.batchId,'BATCH');
});
test('completed application sends remain readable after deletion or connection changes and never adopt a replacement name',()=>{
  const f=fixture(),before=clone(f.row());f.available=false;f.currentApp={...f.app,name:'另一个名称',revision:'revision-2',connectionKey:'connection-2'};
  assert.deepEqual(clone(f.row()),before);
});
test('uncommitted, foreign-scope, incomplete or mismatched target snapshots do not manufacture ledger sends',()=>{
  for(const patch of [task=>task.taskStatus='待下发',task=>task.skynet.delivery.status='待下发审核',task=>task.brandId='FOREIGN',
    task=>task.skynet.delivery.taskId='OTHER',task=>task.skynet.delivery.target.application.id='OTHER',
    task=>task.skynet.delivery.application.connectionKey='MISMATCH']) {
    const f=fixture();patch(f.task);assert.equal(f.service.list('sent').rows.length,0);
  }
});
test('external receipt requires the original attempt, request, target and bound connection identity',()=>{
  const f=fixture(),row=f.row(),before=JSON.stringify([...f.storage]);
  for(const proof of [undefined,{...f.proof(row),requestId:'OTHER'},{...f.proof(row),targetId:'OTHER'},
    {...f.proof(row),applicationId:'OTHER'},{...f.proof(row),connectionKey:'OLD'}]) {
    assert(f.service.simulateExternal(row.id,'accepted',row.attempt,proof).error);assert.equal(JSON.stringify([...f.storage]),before);
  }
  assert(f.service.simulateExternal(row.id,'accepted',row.attempt+1,f.proof(row)).error);
});
test('accepted receipts preserve application evidence, become idempotent and retain a single committed audit record',()=>{
  const f=fixture(),row=f.row();const result=f.service.simulateExternal(row.id,'accepted',1,f.proof(row));assert(!result.error);
  const accepted=f.row();assert.equal(accepted.status,'accepted');assert(accepted.receiptId.startsWith('ACK-'));
  assert.equal(accepted.scenarioCalls.length,1);assert.equal(accepted.scenarioCalls[0].applicationId,f.app.id);
  assert.equal(accepted.scenarioCalls[0].revision,'revision-1');assert.equal(accepted.scenarioCalls[0].externalId,accepted.receiptId);
  const before=JSON.stringify([...f.storage]);assert(!f.service.simulateExternal(row.id,'accepted',1,f.proof(row)).error);
  assert.equal(JSON.stringify([...f.storage]),before);assert(f.service.simulateExternal(row.id,'accepted',1,{...f.proof(row),connectionKey:'old'}).error);
});
test('receipt evidence follows the originally sent connection even after a new directory version is configured',()=>{
  const f=fixture(),row=f.row();f.currentApp={...f.app,revision:'revision-2',connectionKey:'connection-2'};f.available=false;
  assert(!f.service.simulateExternal(row.id,'accepted',1,f.proof(row)).error);assert.equal(f.row().application.connectionKey,'connection-1');
});
test('failed sends retry only the same original application and stale-attempt callbacks cannot settle the new attempt',()=>{
  const f=fixture(),first=f.row();assert(!f.service.simulateExternal(first.id,'failed',1,f.proof(first)).error);
  const failed=f.row();assert.equal(failed.status,'failed');assert.equal(failed.scenarioCalls[0].status,'failed');
  assert(!f.service.retryExternal(failed.id,f.proof(failed)).error);const retry=f.row();assert.equal(retry.attempt,2);assert.equal(retry.requestId,first.requestId);
  assert.equal(retry.target.id,first.target.id);assert.equal(retry.application.connectionKey,first.application.connectionKey);
  assert.equal(retry.scenarioCalls.length,2);assert.equal(retry.scenarioCalls[1].operation,'外部下发重试');
  assert(f.service.simulateExternal(retry.id,'accepted',1,f.proof(first)).error);assert.equal(f.row().status,'awaitingReceipt');
  assert(!f.service.simulateExternal(retry.id,'accepted',2,f.proof(retry)).error);assert.equal(f.row().scenarioCalls.length,3);
});
test('retry rejects removed or changed applications instead of silently using the current replacement connection',()=>{
  for(const reason of ['removed','changed']) {
    const f=fixture(),row=f.row();assert(!f.service.simulateExternal(row.id,'failed',1,f.proof(row)).error);const failed=f.row();
    if(reason==='removed')f.available=false;else f.currentApp={...f.app,revision:'revision-2',connectionKey:'connection-2'};
    const before=JSON.stringify([...f.storage]);assert(f.service.retryExternal(row.id,f.proof(failed)).error);
    assert.equal(JSON.stringify([...f.storage]),before);assert.equal(f.row().status,'failed');
  }
});
test('retry rejects stale UI identity and only an explicit failed receipt permits resend',()=>{
  const f=fixture(),row=f.row();assert(f.service.retryExternal(row.id,f.proof(row)).error);
  assert(!f.service.simulateExternal(row.id,'failed',1,f.proof(row)).error);const failed=f.row(),before=JSON.stringify([...f.storage]);
  for(const proof of [undefined,{...f.proof(failed),attempt:0},{...f.proof(failed),requestId:'old'},
    {...f.proof(failed),applicationId:'other'},{...f.proof(failed),connectionKey:'other'}])assert(f.service.retryExternal(row.id,proof).error);
  assert.equal(JSON.stringify([...f.storage]),before);
});
test('receipt and retry store failures cannot create successful evidence or increment committed attempt counts',()=>{
  const f=fixture(),row=f.row();f.writeFails=true;assert(f.service.simulateExternal(row.id,'accepted',1,f.proof(row)).error);
  assert.equal(f.row().status,'awaitingReceipt');assert.equal(f.row().scenarioCalls.length,0);
  f.writeFails=false;assert(!f.service.simulateExternal(row.id,'failed',1,f.proof(row)).error);
  const failed=f.row(),before=JSON.stringify([...f.storage]);f.writeFails=true;assert(f.service.retryExternal(row.id,f.proof(failed)).error);
  assert.equal(JSON.stringify([...f.storage]),before);assert.equal(f.row().attempt,1);
});
test('stored request and connection tampering fails closed without mutating the original evidence',()=>{
  for(const patch of [{requestId:'OTHER'},{connectionKey:'OTHER'},{applicationId:'OTHER'},{externalId:'OTHER'}]) {
    const f=fixture(),row=f.row();assert(!f.service.simulateExternal(row.id,'accepted',1,f.proof(row)).error);
    const value=JSON.parse(f.storage.get(f.key(row)));f.storage.set(f.key(row),JSON.stringify({...value,...patch}));
    const before=JSON.stringify([...f.storage]);const result=f.service.list('sent');assert(result.error);assert.equal(result.rows.length,0);assert.equal(JSON.stringify([...f.storage]),before);
  }
});
test('legacy accepted receipts remain readable while historical unbound sends cannot be newly dispatched or settled',()=>{
  const f=fixture({legacy:true}),row=f.row();assert(row.legacyApplication);assert.equal(row.application,undefined);
  assert(f.service.simulateExternal(row.id,'accepted',1,{}).error);
  f.storage.set(f.key(row),JSON.stringify({status:'accepted',attempt:1,receiptId:'OLD-ACK',resultAt:'2026-11-25T05:00:00Z',
    requestId:row.requestId,targetId:row.target.id,targetType:row.target.type,sentAt:row.sentAt,senderTenantId:row.senderTenantId,taskId:row.taskId,roundId:row.roundId}));
  assert.equal(f.row().status,'accepted');assert.equal(f.row().receiptId,'OLD-ACK');
});
test('internal tenant handoffs remain available and use their original receive evidence format',()=>{
  const f=fixture({internal:true});assert.equal(f.row().target.type,'internalTenant');
  f.current={account:{id:'RECEIVER'},role:'store_ops',scope:{kind:'tenant',id:f.receiver.id,tenant:f.receiver}};
  const incoming=f.service.list('incoming');assert(!incoming.error);assert.equal(incoming.rows.length,1);
  const accepted=f.service.accept(incoming.rows[0].id);assert(!accepted.error);assert.equal(accepted.row.status,'received');
  assert.equal(f.service.list('incoming').rows[0].status,'received');
});
test('responsible-seat read and management scope guards retain application provenance without allowing cross-tenant writes',()=>{
  const f=fixture();const own=f.service.forResponsibleSeat('TASK','ROUND');assert.equal(own.rows.length,1);assert.equal(own.rows[0].application.id,f.app.id);
  const row=f.row();f.writable=false;assert(f.service.simulateExternal(row.id,'accepted',1,f.proof(row)).error);
  f.current={account:{id:'FOREIGN'},role:'hq_admin',scope:{kind:'tenant',id:'TEN-FOREIGN',tenant:{id:'TEN-FOREIGN',brandId:'FOREIGN'}}};
  assert.equal(f.service.list('sent').rows.length,0);assert(f.service.retryExternal(row.id,f.proof(row)).error);
});
test('internal sends retain the actual intent-store and tenant-binding evidence in ledger projections',()=>{
  const f=fixture({internal:true});
  const match={kind:'intentStore',brandId:'BRAND',storeCode:'0012',storeName:'填写门店',tenantId:f.receiver.id,
    sourceId:'store-source',capabilityId:'stores',bindingRevision:'binding-1'};
  f.task.skynet.delivery.storeMatch=match;f.task.skynet.delivery.target.storeMatch=match;
  const row=f.row();assert.equal(row.storeCode,'0012');assert.equal(row.storeName,'填写门店');
  assert.deepEqual(clone(row.storeMatch),match);assert.equal(row.target.storeMatch.tenantId,f.receiver.id);
  row.storeMatch.storeCode='changed';assert.equal(f.task.skynet.delivery.storeMatch.storeCode,'0012');
});
test('additional internal recipients stay distinguishable from the intent-matched required recipient',()=>{
  const f=fixture({internal:true});f.task.skynet.delivery.mode='oneToMany';
  f.task.skynet.delivery.storeMatch={kind:'intentStore',brandId:'BRAND',storeCode:'0012',tenantId:'REQUIRED-STORE',bindingRevision:'binding-1'};
  f.task.skynet.delivery.target.additionalReceiver=true;
  const row=f.row();assert.equal(row.additionalReceiver,true);assert.equal(row.target.additionalReceiver,true);
  assert.equal(row.target.id,f.receiver.id);assert.equal(row.storeMatch.tenantId,'REQUIRED-STORE');
});
test('r18 counts the receiver once, retains its store subset, and emits nothing before submission',()=>{
  for(const internal of [false,true]) {
    const f=fixture({internal}), delivery=f.task.skynet.delivery;
    delivery.dispatchScope='roundIntentStores';
    delivery.stores=[{id:'001',name:'A'},{id:'002',name:'B'},{id:'003',name:'其他目标门店'}];
    delivery.target.storeCodes=['001','002','002'];
    const [row]=f.service.list('sent').rows;
    assert.equal(f.service.list('sent').rows.length,1);
    assert.deepEqual(clone(row.selectedStores),[{code:'001',name:'A'},{code:'002',name:'B'}]);
    f.task.taskStatus=delivery.status='下发待确认';
    delete delivery.sentAt;
    assert.equal(f.service.list('sent').rows.length,0);
  }
});
console.log('\n'+passed+' scenario delivery ledger checks passed.');
