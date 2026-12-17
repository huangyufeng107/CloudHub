/* Actual workbench AI-profile renderer + actual pure projections in a VM.
 * Fixtures stay in memory. No browser, network, native directory or user data. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(base,'js',name),'utf8');
const workbench=read('workbench.js'),exportMarker='  window.DReview21Workbench = {';
assert.equal(workbench.split(exportMarker).length,2);
const source=workbench.replace(exportMarker,'  window.__aiProfileRendererTest={dccProfile};\n'+exportMarker);
const esc=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const task=(id,patch={})=>({id:'RECORD-'+id,taskId:id,tenant:'TENANT',brandId:'BRAND',ownerId:'SELF',
  categoryId:'CATEGORY',categoryContext:'CATEGORY',sourceApplicationId:'SOURCE',originalKey:'ORIGINAL',localLeadCode:'ORIGINAL',
  phone:'13800000000',taskStatus:'已结束',skynet:{},followupHistory:[],...patch});
const call=(taskId,id,at,tags,patch={})=>({tenantId:'TENANT',brandId:'BRAND',taskId,roundId:taskId+'-ROUND-'+id,
  roundNumber:1,callId:'CALL-'+id,callMode:'AI 外呼',endedAt:at,tags,...patch});
function fixture(records,selected,calls=[],{canView=false,assignment=false}={}){
  let current={account:{id:'ACCOUNT'},scope:{kind:'tenant',id:'TENANT',tenant:{brandId:'BRAND',enterpriseId:'ENTERPRISE'}}};
  let manager=canView,assignmentPermission=assignment;let forbiddenReads=0;
  const forbidden=()=>{forbiddenReads++;throw Error('Profile renderer must not use a native directory, current schema, analysis or grade generator');};
  const box={console,Date,Math,Map,Set,structuredClone,document:{},
    DSession:{context:()=>current,allowed:id=>id==='PAGE-21008'?assignmentPermission:true},
    DReview21Operations:{canView:()=>manager},
    DSkynetIntake:{inScope:(context,record)=>record.tenant===context.scope.id&&(!record.brandId||record.brandId===context.scope.tenant.brandId)},
    DModuleHost:{currentWorkflowTasks:forbidden,readCustomerProfileAI:forbidden},
    DReview21DccFollowupFields:{taskForm:forbidden},DSkynetCallAnalysis:{list:forbidden,analyze:forbidden},
    DLeadRatingRules:{stage:forbidden,settle:forbidden}};
  box.window=box;vm.createContext(box);
  vm.runInContext(read('workbench-followup-history.js'),box,{filename:'workbench-followup-history.js'});
  vm.runInContext(read('workbench-ai-profile.js'),box,{filename:'workbench-ai-profile.js'});
  vm.runInContext(source,box,{filename:'workbench.js'});
  const state={tenant:'TENANT',seatId:'SELF',records,callRecords:calls,seats:[{id:'SELF',tenant:'TENANT',accountId:'ACCOUNT'},
    {id:'OTHER',tenant:'TENANT',accountId:'OTHER-ACCOUNT'}]};
  return {state,box,render:()=>box.__aiProfileRendererTest.dccProfile(state,selected,{esc}),get forbiddenReads(){return forbiddenReads;},
    set current(value){current=value;},set manager(value){manager=value;},set assignment(value){assignmentPermission=value;}};
}
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('actual task round time and AI tags display by newest task result and call',()=>{
    const old=task('TASK-OLD'),selected=task('TASK-CURRENT');
    const f=fixture([old,selected],selected,[call('TASK-OLD','OLD','2026-11-23 09:00',['旧任务画像']),
      call('TASK-CURRENT','EARLY','2026-11-24 09:00',['较早画像']),call('TASK-CURRENT','RECENT','2026-11-25 10:00',['最近画像'],{roundNumber:2})]);
    const before=JSON.stringify(f.state),html=f.render();
    assert(html.includes('任务 ID：TASK-CURRENT'));assert(html.includes('第 2 轮'));assert(html.includes('2026-11-25 10:00'));
    assert(html.includes('通话记录 ID：CALL-RECENT'));assert(html.includes('最近画像'));assert(html.includes('AI 外呼话单'));
    assert(html.indexOf('data-wb-profile-task="TASK-CURRENT"')<html.indexOf('data-wb-profile-task="TASK-OLD"'));
    assert(html.indexOf('最近画像')<html.indexOf('较早画像'));assert.equal(JSON.stringify(f.state),before);assert.equal(f.forbiddenReads,0);
  });
  await test('explicit saved AI followups show returned tags without reading current configuration',()=>{
    const selected=task('VISITS',{followupHistory:[{taskId:'VISITS',visitId:'VISIT-AI',roundId:'VISIT-ROUND',roundNumber:3,
      at:'2026-11-25 09:00',callMode:'AI 外呼',tags:['回访返回标签'],result:'已接通',saved:true}]});
    const f=fixture([selected],selected),html=f.render();assert(html.includes('回访返回标签'));assert(html.includes('AI 外呼回访结果'));
    assert(html.includes('第 3 轮'));assert.equal(f.forbiddenReads,0);
  });
  await test('stored AI round tags are identified as round results and duplicate lastRound is not repeated',()=>{
    const round={roundId:'ROUND-RESULT',number:4,at:'2026-11-25 09:00',callMethod:'AI 外呼',callTags:['轮次返回标签']};
    const selected=task('ROUND',{skynet:{completedRounds:[round],lastRound:{...round}}}),html=fixture([selected],selected).render();
    assert(html.includes('AI 外呼轮次结果'));assert.equal((html.match(/轮次返回标签/g)||[]).length,1);
    assert(!html.includes('AI 外呼话单'));
  });
  await test('a completed AI call with no tags remains a result with an explicit no-tags message',()=>{
    const selected=task('EMPTY-TAGS'),html=fixture([selected],selected,[call('EMPTY-TAGS','EMPTY','2026-11-25 09:00',[])]).render();
    assert(html.includes('任务 ID：EMPTY-TAGS'));assert(html.includes('本次 AI 外呼未返回画像标签。'));assert(!html.includes('<h4>暂无 AI 外呼画像标签</h4>'));
  });
  await test('no verified AI source shows empty state and excludes static manual analysis and rating data',()=>{
    const selected=task('NO-AI',{aiInsight:{summary:'静态AI洞察不可代用'},customerProfile:{basic:{tag:'静态画像不可代用'}},
      customerTraits:{basic:'旧客户特征不可代用'},ratingEvaluation:{aiValue:'评级不可代用',finalValue:'评级结果'},
      skynet:{processing:{method:'AI 外呼',targetTaskId:'PLANNED-AI'}},
      followupHistory:[{taskId:'NO-AI',roundId:'MANUAL-ROUND',at:'2026-11-25',callMode:'人工外呼',tags:['人工标签不可代用'],
        details:{tags:['人工填写不可代用']},ratingEvaluation:{aiValue:'评级不可代用'}}]});
    const f=fixture([selected],selected,[call('NO-AI','MANUAL','2026-11-25 09:00',['分析标签不可代用'],{callMode:'人工外呼'})]),html=f.render();
    assert(html.includes('暂无 AI 外呼画像标签'));for(const text of ['静态AI洞察不可代用','静态画像不可代用','旧客户特征不可代用','人工标签不可代用','人工填写不可代用','分析标签不可代用','评级不可代用'])assert(!html.includes(text));
    assert.equal(f.forbiddenReads,0);
  });
  await test('a same-round explicit non-AI conflict cannot turn a round snapshot into AI evidence',()=>{
    const selected=task('CONFLICT',{followupHistory:[{taskId:'CONFLICT',roundId:'SAME-ROUND',callMode:'人工外呼',at:'2026-11-25',tags:['人工冲突标签']}],
      skynet:{completedRounds:[{roundId:'SAME-ROUND',callMethod:'AI 外呼',at:'2026-11-25',callTags:['不可信AI轮次标签']}]}});
    const html=fixture([selected],selected).render();assert(!html.includes('人工冲突标签'));assert(!html.includes('不可信AI轮次标签'));
  });
  await test('operator cannot read matching-lineage AI results for another task owner',()=>{
    const selected=task('MINE'),other=task('OTHER',{ownerId:'OTHER'}),calls=[call('OTHER','SECRET','2026-11-25',['他人画像标签'])];
    assert(!fixture([selected,other],selected,calls).render().includes('他人画像标签'));
  });
  await test('admin cross-owner reading requires both existing visibility permissions',()=>{
    const selected=task('MINE'),other=task('OTHER',{ownerId:'OTHER'}),calls=[call('OTHER','SECRET','2026-11-25',['他人画像标签'])];
    for(const [canView,assignment,expected]of [[false,false,false],[true,false,false],[false,true,false],[true,true,true]]){
      const html=fixture([selected,other],selected,calls,{canView,assignment}).render();assert.equal(html.includes('他人画像标签'),expected);
    }
  });
  await test('foreign tenant brand wrong task and incomplete call identities cannot leak profile tags',()=>{
    const selected=task('MINE'),foreign=task('FOREIGN',{tenant:'FOREIGN-TENANT'});
    const calls=[call('MINE','TENANT','2026-11-25',['异租户标签'],{tenantId:'FOREIGN-TENANT'}),
      call('MINE','BRAND','2026-11-25',['异品牌标签'],{brandId:'FOREIGN-BRAND'}),call('UNRELATED','TASK','2026-11-25',['异任务标签']),
      call('MINE','NO-ID','2026-11-25',['缺通话标识标签'],{callId:''}),call('MINE','NO-END','',['未结束标签'])];
    const html=fixture([selected,foreign],selected,calls,{canView:true,assignment:true}).render();
    for(const tag of ['异租户标签','异品牌标签','异任务标签','缺通话标识标签','未结束标签'])assert(!html.includes(tag));
  });
  await test('explicitly foreign enterprise results remain excluded while legacy missing enterprise stays compatible',()=>{
    const selected=task('MINE'),html=fixture([selected],selected,[
      call('MINE','FOREIGN-ENTERPRISE','2026-11-25',['异企业标签'],{enterpriseId:'FOREIGN-ENTERPRISE'}),
      call('MINE','COMPATIBLE','2026-11-24',['原有可核验标签'])]).render();
    assert(!html.includes('异企业标签'));assert(html.includes('原有可核验标签'));
  });
  await test('explicit non-AI tag provenance is not relabeled as AI-call profile tags',()=>{
    for(const origin of [{tagCallMode:'人工外呼'},{tagMethod:'manual'},{tagMethod:'UNKNOWN-SOURCE'}]){
      const selected=task('TAG-SOURCE',{followupHistory:[{taskId:'TAG-SOURCE',visitId:'AI-VISIT',roundId:'AI-ROUND',
        at:'2026-11-25',callMode:'AI 外呼',...origin,tags:['非AI来源标签不可借用'],profileTags:['来源不明专用标签也不可借用'],saved:true}]});
      const html=fixture([selected],selected).render();assert(!html.includes('非AI来源标签不可借用'));
      assert(!html.includes('来源不明专用标签也不可借用'));assert(html.includes('本次 AI 外呼未返回画像标签。'));
    }
  });
  await test('a verified local call record ID is displayed as a record ID without claiming a supplier call ID',()=>{
    const selected=task('LOCAL-ID'),html=fixture([selected],selected,[call('LOCAL-ID','LOCAL','2026-11-25',['本地通话记录标签'],
      {callId:'',id:'LOCAL-CALL-ROW-ID'})]).render();
    assert(html.includes('通话记录 ID：LOCAL-CALL-ROW-ID'));assert(html.includes('本地通话记录标签'));
  });
  await test('profile identity and returned tag text are escaped and never executed',()=>{
    const id='TASK-<script>bad()</script>',selected=task(id),f=fixture([selected],selected,
      [call(id,'<img src=x onerror=bad()>','2026-11-25',['<img src=x onerror=bad()>','普通&标签'],{roundId:'ROUND-<unsafe>'})]);
    const html=f.render();assert(html.includes('TASK-&lt;script&gt;bad()&lt;/script&gt;'));assert(html.includes('&lt;img src=x onerror=bad()&gt;'));
    assert(html.includes('普通&amp;标签'));assert(!html.includes('<script>bad()'));assert(!html.includes('<img src=x'));
  });
  await test('account and tenant drift fail closed before collecting profile history',()=>{
    const selected=task('MINE'),f=fixture([selected],selected,[call('MINE','KNOWN','2026-11-25',['原账号标签'])]);
    f.current={account:{id:'OTHER-ACCOUNT'},scope:{kind:'tenant',id:'TENANT',tenant:{brandId:'BRAND'}}};
    assert(!f.render().includes('原账号标签'));
    f.current={account:{id:'ACCOUNT'},scope:{kind:'tenant',id:'OTHER-TENANT',tenant:{brandId:'BRAND'}}};
    assert(!f.render().includes('原账号标签'));
  });
  console.log('\n'+passed+' actual AI-profile renderer checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
