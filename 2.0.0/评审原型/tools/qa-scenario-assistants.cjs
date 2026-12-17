'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const source = name => fs.readFileSync(path.join(root,'js',name),'utf8');
const clone = value => JSON.parse(JSON.stringify(value));
let passed = 0;
async function test(name,run) { await run();passed++;console.log('PASS '+name); }
function harness() {
  const account = {account:{id:'ACCOUNT'},scope:{kind:'tenant',id:'TENANT',tenant:{enabled:true,brandId:'BRAND'}}};
  let actor = account, page = 'PAGE-2202', allowed = true, writes = true;
  const record = {id:'RECORD',taskId:'TASK',roundId:'ROUND',categoryId:'CAT',tenant:'TENANT',brandId:'BRAND',ownerId:'SEAT',
    name:'工作台模拟线索 01',sourceApplicationId:'WORKBENCH-DEMO',originalKey:'TW-PRERATING-A',series:'车型 A'};
  const state = {tenant:'TENANT',seatId:'SEAT',seats:[{id:'SEAT',accountId:'ACCOUNT',tenant:'TENANT',enabled:true,bindingState:'已关联'}],records:[record]};
  const binding = (id,name) => ({ok:true,status:'available',application:{id,key:id,name,appId:'APP-'+id,
    interfaceName:name+'接口',revision:'REV-'+id,connectionKey:'CONNECTION-'+id}});
  const bindings = {'预评分':binding('PRE','预评分来源'),'优秀话术':binding('SCRIPT','话术来源')};
  const calls = [],timers = [];
  const box = {console,Date,Map,Promise,Set,Math,
    setTimeout:callback=>{timers.push(callback);return timers.length;},
    DSession:{context:()=>actor,allowed:()=>allowed,can:()=>allowed},DApp:{currentPage:()=>page},
    DReview21:{state:()=>state},DIntegrationApplications:{
      resolveScenarioBinding(context,scenario,categoryId) {
        if (actor.account.id!==context?.account?.id || actor.scope.id!==context?.scope?.id || categoryId!=='CAT') return {ok:false,message:'无有效应用关联。'};
        return clone(bindings[scenario]);
      },
      recordScenarioCall(context,value) { if (!writes || actor.account.id!==context.account.id) return {ok:false};calls.push(clone(value));return {ok:true}; }
    }};
  box.window = box;vm.createContext(box);
  vm.runInContext(source('skynet-pre-rating.js'),box,{filename:'skynet-pre-rating.js'});
  vm.runInContext(source('skynet-excellent-scripts.js'),box,{filename:'skynet-excellent-scripts.js'});
  const request = () => ({recordId:'RECORD',taskId:'TASK',roundId:'ROUND'});
  const syncRequest = () => ({...request(),categoryId:'CAT',leadId:'TW-PRERATING-A',applicationId:bindings['预评分'].application.id,
    revision:bindings['预评分'].application.revision,connectionKey:bindings['预评分'].application.connectionKey});
  const flush = () => {const pending=timers.splice(0);assert(pending.length);pending.forEach(callback=>callback());};
  return {account,record,state,bindings,calls,timers,request,syncRequest,flush,
    pre:box.DSkynetPreRating,scripts:box.DSkynetExcellentScripts,box,
    set actor(value){actor=value;},set page(value){page=value;},set allowed(value){allowed=value;},set writes(value){writes=value;}};
}

(async()=>{
  await test('both assistant nodes require an explicit category application binding',async()=>{
    const h=harness();h.bindings['预评分']={ok:false,message:'预评分未关联'};h.bindings['优秀话术']={ok:false,message:'话术未关联'};
    assert.equal((await h.pre.readWorkbench(h.account,h.request())).status,'unconfigured');
    assert.equal((await h.scripts.readWorkbench(h.account,h.request())).status,'unconfigured');
    assert.equal(h.calls.length,0);assert.equal(h.timers.length,0);
  });
  await test('pre-score query binds the configured stable application and keeps a source audit',async()=>{
    const h=harness(),pending=h.pre.readWorkbench(h.account,h.request());h.flush();const result=await pending;
    assert.equal(result.status,'available');assert.equal(result.score,45);assert.equal(result.applicationId,'PRE');
    assert.equal(result.applicationName,'预评分来源');assert.equal(result.connectionKey,'CONNECTION-PRE');assert(result.queriedAt);
    assert.equal(h.calls.length,1);assert.equal(h.calls[0].scenario,'预评分');assert.equal(h.calls[0].taskId,'TASK');assert.equal(h.calls[0].status,'available');
  });
  await test('synchronous nurture query rejects wrong category or changed application snapshot',()=>{
    const h=harness();for(const patch of [{categoryId:'OTHER'},{applicationId:'OTHER'},{connectionKey:'OLD'},{revision:'OLD'}]){
      assert.equal(h.pre.query(h.account,{...h.syncRequest(),...patch}).status,'unavailable');
    }
    assert.equal(h.calls.length,0);assert.equal(h.pre.query(h.account,h.syncRequest()).value,'A');assert.equal(h.calls.length,1);
  });
  await test('missing and timeout pre-score outcomes remain distinct and audited',()=>{
    const h=harness();assert.equal(h.pre.query(h.account,{...h.syncRequest(),leadId:'UNKNOWN'}).status,'missing');
    assert.equal(h.pre.query(h.account,{...h.syncRequest(),leadId:'TW-PRERATING-TIMEOUT'}).status,'timeout');
    assert.deepEqual(h.calls.map(row=>row.status),['missing','timeout']);
  });
  await test('application rebinding or interface revision changes discard in-flight results',async()=>{
    for(const key of ['id','connectionKey','revision']) {
      const h=harness(),pending=h.pre.readWorkbench(h.account,h.request());h.bindings['预评分'].application[key]='CHANGED';h.flush();
      assert.equal((await pending).status,'unavailable');assert.equal(h.calls.length,0);
    }
  });
  await test('display-only application rename keeps the bound connection valid',async()=>{
    const h=harness(),pending=h.pre.readWorkbench(h.account,h.request());h.bindings['预评分'].application.name='新名称';h.flush();
    const result=await pending;assert.equal(result.status,'available');assert.equal(result.applicationName,'新名称');
  });
  await test('task round classification owner and session changes reject stale responses',async()=>{
    for(const change of [h=>h.record.roundId='OTHER',h=>h.record.taskId='OTHER',h=>h.record.categoryId='OTHER',
      h=>h.record.ownerId='OTHER',h=>h.actor={...h.account,account:{id:'OTHER'}},h=>h.actor={...h.account,scope:{...h.account.scope,id:'OTHER'}},
      h=>h.actor={...h.account,scope:{...h.account.scope,tenant:{...h.account.scope.tenant,brandId:'OTHER'}}},h=>h.page='OTHER',h=>h.allowed=false]){
      const h=harness(),pending=h.pre.readWorkbench(h.account,h.request());change(h);h.flush();assert.equal((await pending).status,'unavailable');assert.equal(h.calls.length,0);
    }
  });
  await test('audit write failure prevents successful assistant output',async()=>{
    for(const node of ['pre','scripts']) {
      const h=harness(),pending=h[node].readWorkbench(h.account,h.request());h.writes=false;h.flush();const result=await pending;
      assert.equal(result.status,'unavailable');assert.match(result.message,/调用记录未保存/);assert.equal(h.calls.length,0);
    }
    const h=harness();h.writes=false;assert.equal(h.pre.query(h.account,h.syncRequest()).status,'unavailable');
  });
  await test('excellent scripts consume only the bound source and leave task history unchanged',async()=>{
    const h=harness(),before=JSON.stringify(h.state),pending=h.scripts.readWorkbench(h.account,h.request());h.flush();const result=await pending;
    assert.equal(result.status,'available');assert.equal(result.applicationId,'SCRIPT');assert.equal(result.items.length,3);
    assert(result.items[0].content.includes('车型 A'));assert.equal(result.simulated,true);assert.equal(h.calls[0].scenario,'优秀话术');
    assert.equal(JSON.stringify(h.state),before);
  });
  await test('excellent-script rebinding category/session changes and timeout cannot return success',async()=>{
    for(const change of [h=>h.bindings['优秀话术'].application.connectionKey='OTHER',h=>h.record.categoryId='OTHER',
      h=>h.record.roundId='OTHER',h=>h.actor={...h.account,account:{id:'OTHER'}}]){
      const h=harness(),pending=h.scripts.readWorkbench(h.account,h.request());change(h);h.flush();assert.equal((await pending).status,'unavailable');assert.equal(h.calls.length,0);
    }
    const h=harness();h.bindings['优秀话术'].application.appId='DEMO-EXCELLENT-SCRIPTS-TIMEOUT';const pending=h.scripts.readWorkbench(h.account,h.request());h.flush();
    assert.equal((await pending).status,'timeout');assert.equal(h.calls[0].status,'timeout');
  });
  await test('assistant markup escapes provider content and displays the selected application source',()=>{
    const full=source('workbench.js'),a=full.indexOf('  function workbenchScriptsMarkup('),b=full.indexOf('  function dccAssistantBody(',a);
    assert(a>=0&&b>a);const box={displayTime:value=>value};vm.createContext(box);vm.runInContext(full.slice(a,b)+'\nthis.render=workbenchScriptsMarkup;',box);
    const ui={esc:value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))};
    const html=box.render({status:'available',applicationName:'<来源>',queriedAt:'TIME',items:[{title:'<标题>',content:'<script>坏内容</script>'}]},ui);
    assert(!html.includes('<script>'));assert(html.includes('&lt;来源&gt;'));assert(html.includes('TIME'));assert(html.includes('本地模拟查询'));
  });
  console.log('\n'+passed+' scenario assistant checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
