/* Real asynchronous consumer sources in VM fixtures; no browser or network. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=name=>fs.readFileSync(path.resolve(__dirname,'../js/'+name),'utf8');
const context={account:{id:'ACCOUNT'},scope:{id:'TENANT',kind:'tenant',tenant:{brandId:'BRAND'}}};
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}

function fillFixture(application={id:'APP',connectionKey:'INTERFACE-A'}){
  let access={status:'connected',application};const timers=[];
  const box={DIntegrationApplications:{status:()=>access},setTimeout:callback=>{timers.push(callback);return timers.length;}};
  box.window=box;vm.createContext(box);vm.runInContext(source('skynet-smart-fill.js'),box,{filename:'skynet-smart-fill.js'});
  const request={applicationId:'APP',connectionKey:application.connectionKey,
    call:{tenantId:'TENANT',taskId:'TASK',roundId:'ROUND',contact:'已接通'},lead:{series:'车型'}};
  return {query:input=>box.DSkynetSmartFill.query(context,input??request),request,timers,
    flush(){assert.equal(timers.length,1);timers.shift()();},set access(value){access=value;}};
}
function analysisFixture(application={id:'APP',connectionKey:'INTERFACE-A'}){
  let access={status:'connected',application};const timers=[],storage=new Map();
  const task={id:'RECORD',taskId:'TASK',tenant:'TENANT',brandId:'BRAND',ownerId:'SEAT',phone:'13800000000',followupHistory:[]};
  const call={callId:'CALL',taskId:'TASK',roundId:'ROUND',tenantId:'TENANT',brandId:'BRAND',accountId:'ACCOUNT',
    endedAt:'2026-11-25T01:00:00Z',contact:'已接通'};
  const state={tenant:'TENANT',seatId:'SEAT',records:[task],seats:[{id:'SEAT',accountId:'ACCOUNT',tenant:'TENANT',brandId:'BRAND'}],qualityCallAttempts:[call]};
  const box={console,Date,Math,DSession:{prefix:'consumer-qa:',context:()=>context,allowed:()=>true,can:()=>true},
    DIntegrationApplications:{status:()=>access},DReview21:{isLatest:()=>true},
    setTimeout:callback=>{timers.push(callback);return timers.length;},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}};
  box.window=box;vm.createContext(box);vm.runInContext(source('skynet-call-analysis.js'),box,{filename:'skynet-call-analysis.js'});
  return {run:()=>box.DSkynetCallAnalysis.analyze(state,task,call,context),storage,timers,
    entries:()=>[...storage.values()].flatMap(bytes=>JSON.parse(bytes).rows),
    flush(){assert.equal(timers.length,1);timers.shift()();},set access(value){access=value;}};
}
function qualityFixture(application={id:'APP',connectionKey:'INTERFACE-A'}){
  let access={status:'connected',application},scopeKey='QUALITY-SCOPE';
  const full=source('quality-inspection-scheduler.js'),at=full.indexOf('  function agentStillCurrent('),end=full.indexOf('  function previousResult(',at);
  assert(at>=0&&end>at,'actual quality helper must be locatable');
  const box={agentStatus:()=>access,current:()=>({key:scopeKey})};vm.createContext(box);
  vm.runInContext(full.slice(at,end)+'\nthis.accepts=agentStillCurrent;',box,{filename:'quality-inspection-scheduler.js:agentStillCurrent'});
  return {accepts:expected=>box.accepts({context,key:'QUALITY-SCOPE'},expected),set access(value){access=value;},set scopeKey(value){scopeKey=value;}};
}

(async()=>{
  await test('smart-fill service accepts the exact selected interface reference',async()=>{
    const f=fillFixture();const result=f.query();f.flush();assert.equal((await result).status,'available');
  });
  await test('smart-fill service rejects same appid from a different interface before simulation',async()=>{
    const f=fillFixture();const result=await f.query({...f.request,connectionKey:'OLD-INTERFACE'});
    assert.equal(result.status,'unavailable');assert.equal(f.timers.length,0);
  });
  await test('smart-fill service preserves legacy requests with no connection key',async()=>{
    const f=fillFixture({id:'APP'});const result=f.query();f.flush();assert.equal((await result).status,'available');
  });
  await test('smart-fill service rejects an in-flight response after same-appid interface rebinding',async()=>{
    const f=fillFixture(),result=f.query();
    f.access={status:'connected',application:{id:'APP',connectionKey:'INTERFACE-B'}};f.flush();
    assert.equal((await result).status,'unavailable');
  });
  await test('call-analysis return from an old interface does not persist against the same appid',async()=>{
    const f=analysisFixture(),run=f.run();
    f.access={status:'connected',application:{id:'APP',connectionKey:'INTERFACE-B'}};f.flush();await run;
    assert.equal(f.storage.size,0);
  });
  await test('call-analysis saves results and reference audit when the connection remains stable',async()=>{
    const f=analysisFixture(),run=f.run();f.flush();await run;
    assert.equal(f.entries().length,1);assert.equal(f.entries()[0].status,'available');
    assert.equal(f.entries()[0].applicationId,'APP');assert.equal(f.entries()[0].connectionKey,'INTERFACE-A');
  });
  await test('call-analysis preserves legacy id-only connection compatibility',async()=>{
    const f=analysisFixture({id:'APP'}),run=f.run();f.flush();await run;
    assert.equal(f.entries().length,1);assert.equal(f.entries()[0].connectionKey,'APP');
  });
  await test('call-analysis rejects a disabled connection even when both identifiers remain the same',async()=>{
    const f=analysisFixture(),run=f.run();
    f.access={status:'unconnected',application:{id:'APP',connectionKey:'INTERFACE-A'}};f.flush();await run;
    assert.equal(f.storage.size,0);
  });
  await test('quality return guard accepts an unchanged interface and rejects same-appid rebinding',async()=>{
    const f=qualityFixture();assert.equal(f.accepts({id:'APP',connectionKey:'INTERFACE-A'}),true);
    f.access={status:'connected',application:{id:'APP',connectionKey:'INTERFACE-B'}};
    assert.equal(f.accepts({id:'APP',connectionKey:'INTERFACE-A'}),false);
  });
  await test('quality return guard preserves legacy id-only compatibility',async()=>{
    const f=qualityFixture({id:'APP'});assert.equal(f.accepts({id:'APP'}),true);
    assert.equal(f.accepts({id:'APP',connectionKey:'INTERFACE-A'}),false);
  });
  await test('quality return guard rejects disabled references and changed scopes',async()=>{
    const f=qualityFixture();f.access={status:'unconnected',application:{id:'APP',connectionKey:'INTERFACE-A'}};
    assert.equal(f.accepts({id:'APP',connectionKey:'INTERFACE-A'}),false);
    f.access={status:'connected',application:{id:'APP',connectionKey:'INTERFACE-A'}};f.scopeKey='FOREIGN-SCOPE';
    assert.equal(f.accepts({id:'APP',connectionKey:'INTERFACE-A'}),false);
  });
  console.log('\n'+passed+' agent interface consumer checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
