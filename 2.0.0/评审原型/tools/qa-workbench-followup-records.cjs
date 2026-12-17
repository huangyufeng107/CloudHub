/* Actual workbench followup renderer + pure history projection in a VM.
 * No browser, network, current-schema lookup, or stored application data. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const workbench=fs.readFileSync(path.join(root,'js/workbench.js'),'utf8');
const projection=fs.readFileSync(path.join(root,'js/workbench-followup-history.js'),'utf8');
const exportMarker='  window.DReview21Workbench = {';
assert.equal(workbench.split(exportMarker).length,2,'Locate one real workbench export for test-only private renderer access');
const instrumented=workbench.replace(exportMarker,'  window.__followupRendererTest={dccRecords,followupFields};\n'+exportMarker);
const esc=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const task=(id,patch={})=>({id:'RECORD-'+id,taskId:id,tenant:'TENANT',brandId:'BRAND',categoryId:'CATEGORY',
  categoryContext:'CATEGORY',sourceApplicationId:'SOURCE',originalKey:'ORIGINAL',localLeadCode:'ORIGINAL',phone:'13800000000',
  ownerId:'SELF',taskStatus:'已完成',skynet:{},followupHistory:[],...patch});
const visit=(id,at,patch={})=>({visitId:id,at,result:'结果 '+id,note:'描述 '+id,seat:'SELF',callMode:'人工外呼',
  roundId:'ROUND-'+id,roundNumber:1,details:{contactStatus:'已接通',intentLevel:'A'},detailFields:[['intentLevel','保存时意向等级']],...patch});
function fixture(records,selected,{canView=false,assignment=false}={}){
  let current={account:{id:'ACCOUNT'},scope:{kind:'tenant',id:'TENANT',tenant:{brandId:'BRAND'}}};
  let manager=canView,assignmentPermission=assignment;const analysisCalls=[];
  const box={console,Date,Math,Map,Set,structuredClone,document:{},
    DSession:{context:()=>current,allowed:id=>id==='PAGE-21008'?assignmentPermission:true},
    DReview21Operations:{canView:()=>manager},
    DSkynetIntake:{inScope:(context,record)=>record.tenant===context.scope.id&&(!record.brandId||record.brandId===context.scope.tenant.brandId)},
    DReview21DccFollowupFields:{taskForm:()=>{throw Error('Historical rendering must not load current schema');}},
    DSkynetCallAnalysis:{list:(state,record)=>{analysisCalls.push(record.id);return [];}},
    DLeadRatingWorkbench:{history:value=>value?'<p data-rating-audit>原评级审计</p>':''}};
  box.window=box;vm.createContext(box);vm.runInContext(projection,box,{filename:'workbench-followup-history.js'});
  vm.runInContext(instrumented,box,{filename:'workbench.js'});
  const state={tenant:'TENANT',seatId:'SELF',records,seats:[{id:'SELF',tenant:'TENANT',accountId:'ACCOUNT',name:'本人坐席'},
    {id:'OTHER',tenant:'TENANT',accountId:'OTHER-ACCOUNT',name:'历史办理人'}]};
  return {state,selected,analysisCalls,box,fields:box.__followupRendererTest.followupFields,
    render:()=>box.__followupRendererTest.dccRecords(state,selected,{esc}),
    set manager(value){manager=value;},set assignment(value){assignmentPermission=value;},set current(value){current=value;}};
}
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('completed tasks group by task ID and sort groups and saved visits newest-first',()=>{
    const older=task('TASK-OLD',{followupHistory:[visit('OLD-NEW','2026-11-22 12:00'),visit('OLD-OLD','2026-11-20 08:00')]}),
      newer=task('TASK-NEW',{followupHistory:[visit('NEW-OLD','2026-11-23 08:00'),visit('NEW-NEW','2026-11-25 09:00')]}),
      selected=task('TASK-SELECTED',{followupHistory:[visit('SELECTED','2026-11-24 09:00')]});
    const f=fixture([older,selected,newer],selected),before=JSON.stringify(f.state),html=f.render();
    assert(html.includes('任务 ID：TASK-NEW'));assert(html.includes('已完成任务 · 2 条回访'));
    assert(html.indexOf('data-wb-followup-task="TASK-NEW"')<html.indexOf('data-wb-followup-task="TASK-SELECTED"'));
    assert(html.indexOf('data-wb-followup-task="TASK-SELECTED"')<html.indexOf('data-wb-followup-task="TASK-OLD"'));
    assert(html.indexOf('data-wb-followup-record="NEW-NEW"')<html.indexOf('data-wb-followup-record="NEW-OLD"'));
    assert(html.indexOf('data-wb-followup-record="OLD-NEW"')<html.indexOf('data-wb-followup-record="OLD-OLD"'));
    assert.equal(JSON.stringify(f.state),before);
  });
  await test('current unfinished task is labeled separately and retains saved submitted data',()=>{
    const current=task('CURRENT',{taskStatus:'待下发',followupHistory:[visit('SAVED','2026-11-25 09:00',{note:'已提交回访仍可见'})]}),
      old=task('FINISHED',{followupHistory:[visit('OLD','2026-11-24 09:00')]}),
      ongoing=task('OTHER-ONGOING',{taskStatus:'下次回访',followupHistory:[visit('ONGOING','2026-11-26 09:00')]});
    const html=fixture([current,old,ongoing],current).render();
    assert(html.includes('任务 ID：CURRENT'));assert(html.includes('当前任务 · 1 条回访'));assert(html.includes('已提交回访仍可见'));
    assert(html.includes('任务 ID：FINISHED'));assert(!html.includes('任务 ID：OTHER-ONGOING'));
  });
  await test('operator cannot read another owner task even with matching lineage',()=>{
    const selected=task('MINE',{followupHistory:[visit('MINE','2026-11-25')]}),other=task('OTHER',{ownerId:'OTHER',followupHistory:[visit('SECRET','2026-11-24')]});
    const html=fixture([selected,other],selected).render();assert(html.includes('结果 MINE'));assert(!html.includes('SECRET'));assert(!html.includes('任务 ID：OTHER'));
  });
  await test('cross-owner history requires both manager visibility and assignment-page read permission',()=>{
    const selected=task('MINE',{followupHistory:[visit('MINE','2026-11-25')]}),other=task('OTHER',{ownerId:'OTHER',followupHistory:[visit('SECRET','2026-11-24')]});
    for(const [canView,assignment,expected]of [[false,false,false],[true,false,false],[false,true,false],[true,true,true]]){
      const html=fixture([selected,other],selected,{canView,assignment}).render();assert.equal(html.includes('结果 SECRET'),expected);
    }
  });
  await test('historical authors within the owned task remain visible after reassignment',()=>{
    const selected=task('MINE',{followupHistory:[visit('PRIOR-AUTHOR','2026-11-25',{seat:'OTHER'})]});
    const html=fixture([selected],selected).render();assert(html.includes('历史办理人'));assert(html.includes('结果 PRIOR-AUTHOR'));
  });
  await test('saved labels win and unknown stored custom keys remain visible without current schema',()=>{
    const selected=task('FIELDS',{followupHistory:[visit('FIELDS','2026-11-25',{
      details:{contactStatus:'已接通',intentLevel:'B',customRemoved:'仍需展示的旧自定义值'},
      detailFields:[['intentLevel','当时评级名称'],['contactStatus','当时联系状态']]})]});
    const html=fixture([selected],selected).render();assert(html.includes('当时评级名称'));assert(html.includes('当时联系状态'));
    assert(html.includes('customRemoved'));assert(html.includes('仍需展示的旧自定义值'));assert(!html.includes('保存时意向等级'));
  });
  await test('zero false arrays newlines and unsafe text render faithfully and escaped',()=>{
    const selected=task('VALUES',{followupHistory:[visit('VALUES','2026-11-25',{
      note:'第一行\n第二行 <script>bad()</script>',details:{zero:0,flag:false,array:[0,false,'第三项']},
      detailFields:[['zero','数值'],['flag','是否'],['array','多选']]})]});
    const html=fixture([selected],selected).render();assert(html.includes('<dt>数值</dt><dd>0</dd>'));
    assert(html.includes('<dt>是否</dt><dd>否</dd>'));assert(html.includes('0、否、第三项'));
    assert(html.includes('第一行\n第二行 &lt;script&gt;bad()&lt;/script&gt;'));assert(!html.includes('<script>bad()'));
    assert.match(workbench,/\.wb-followup-entry dd\{white-space:pre-wrap\}/);
  });
  await test('explicit other-task visits and drafts never mix into a task group',()=>{
    const selected=task('MINE',{followupHistory:[visit('VALID','2026-11-25',{taskId:'MINE'}),
      visit('WRONG-TASK','2026-11-26',{taskId:'ANOTHER'}),visit('DRAFT','2026-11-27',{draft:true})]});
    const html=fixture([selected],selected).render();assert(html.includes('结果 VALID'));assert(!html.includes('WRONG-TASK'));assert(!html.includes('DRAFT'));assert(html.includes('1 条回访'));
  });
  await test('same phone alone cannot associate a different lead and explicit foreign scopes stay hidden',()=>{
    const selected=task('MINE',{followupHistory:[visit('MINE','2026-11-25')]}),
      samePhone=task('SAME-PHONE',{originalKey:'ANOTHER-LEAD',followupHistory:[visit('PHONE-SECRET','2026-11-26')]}),
      foreignTenant=task('FOREIGN-TENANT',{tenant:'OTHER-TENANT',followupHistory:[visit('TENANT-SECRET','2026-11-26')]}),
      foreignBrand=task('FOREIGN-BRAND',{brandId:'OTHER-BRAND',followupHistory:[visit('BRAND-SECRET','2026-11-26')]});
    const html=fixture([selected,samePhone,foreignTenant,foreignBrand],selected,{canView:true,assignment:true}).render();
    for(const marker of ['PHONE-SECRET','TENANT-SECRET','BRAND-SECRET'])assert(!html.includes(marker));
  });
  await test('only selected task retains the call-analysis marker and analysis source lookup',()=>{
    const selected=task('MINE',{followupHistory:[visit('MINE','2026-11-25')]}),other=task('PAST',{followupHistory:[visit('PAST','2026-11-24')]});
    const f=fixture([selected,other],selected),html=f.render();assert.equal((html.match(/data-wb-call-analysis=/g)||[]).length,1);
    assert(html.includes('data-wb-call-analysis="RECORD-MINE"'));assert.deepEqual(f.analysisCalls,['RECORD-MINE']);
  });
  await test('legacy summary fallback preserves a previously saved next-contact time',()=>{
    const selected=task('LEGACY',{followupResult:'旧回访结果',followupNote:'旧记录描述',lastFollowupAt:'2026-11-24',nextAt:'2026-11-26T09:30',
      visitDetails:{intentLevel:'A'}});
    const html=fixture([selected],selected).render();assert(html.includes('旧回访结果'));assert(html.includes('旧记录描述'));
    assert(html.includes('2026-11-26 09:30'));
  });
  await test('a stale state from a different active tenant cannot expose non-skynet history',()=>{
    const selected=task('STALE',{skynet:undefined,followupHistory:[visit('STALE-SECRET','2026-11-25')]});
    const f=fixture([selected],selected,{canView:true,assignment:true});
    f.current={account:{id:'ACCOUNT'},scope:{kind:'tenant',id:'DIFFERENT-TENANT',tenant:{brandId:'BRAND'}}};
    const html=f.render();assert(!html.includes('STALE-SECRET'));
  });
  await test('an account switch cannot reuse the previous seat history authorization',()=>{
    const selected=task('ACCOUNT-STALE',{followupHistory:[visit('ACCOUNT-SECRET','2026-11-25')]});
    const f=fixture([selected],selected,{canView:true,assignment:true});
    f.current={account:{id:'DIFFERENT-ACCOUNT'},scope:{kind:'tenant',id:'TENANT',tenant:{brandId:'BRAND'}}};
    assert(!f.render().includes('ACCOUNT-SECRET'));
  });
  console.log('\n'+passed+' actual workbench followup-renderer checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
