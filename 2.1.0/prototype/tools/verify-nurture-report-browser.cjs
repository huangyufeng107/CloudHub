'use strict';
// Run with Node.js 22+ and installed Chrome. The browser profile is newly created,
// and every write goes to that profile; this never connects to a running browser.
const A=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const fs=require('node:fs'),os=require('node:os'),http=require('node:http');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const chromePath=process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};

async function connect(dir,baseUrl){
  const marker=path.join(dir,'DevToolsActivePort');
  for(let i=0;i<60&&!fs.existsSync(marker);i++)await sleep(150);
  const port=fs.readFileSync(marker,'utf8').trim().split('\n')[0];
  const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  const outstanding=new Map(),errors=[];
  let next=0;
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
  ws.onmessage=({data})=>{
    const m=JSON.parse(data),pending=outstanding.get(m.id);
    if(pending){
      outstanding.delete(m.id);
      clearTimeout(pending.timeout);
      if(m.error)pending.reject(Error(JSON.stringify(m.error)));else pending.resolve(m.result);
    }else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
    else if(m.method==='Fetch.requestPaused'){
      const u=m.params.request.url;
      const allowed=u.startsWith(baseUrl)||u.startsWith('file://')||u.startsWith('blob:')||u.startsWith('data:');
      msg(allowed?'Fetch.continueRequest':'Fetch.failRequest',{requestId:m.params.requestId,
        ...(allowed?{}:{errorReason:'BlockedByClient'})}).catch(e=>errors.push(e.message));
    }
  };
  function msg(method,params={}){
    const id=++next;
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{outstanding.delete(id);reject(Error('Chrome timeout: '+method));},10000);
      outstanding.set(id,{resolve,reject,timeout});
      ws.send(JSON.stringify({id,method,params}));
    });
  }
  async function ev(expression){
    const r=await msg('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  async function wait(expression){
    for(let i=0;i<60;i++){if(await ev(expression))return;await sleep(180)}
    throw Error('Page condition timed out: '+expression);
  }
  await msg('Page.enable');await msg('Runtime.enable');await msg('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  return {msg,ev,wait,errors,close:()=>ws.close()};
}

async function verify(c,baseUrl){const {ev,wait,msg}=c;
 const capture=async name=>{
   if(!process.env.NURTURE_REPORT_SCREENSHOTS)return;
   const dir=process.env.NURTURE_REPORT_SCREENSHOTS;
   fs.mkdirSync(dir,{recursive:true});
   const shot=await msg('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(shot.data,'base64'));
 };
 await msg('Emulation.setDeviceMetricsOverride',{width:1512,height:960,deviceScaleFactor:1,mobile:false});
 const click=s=>ev('document.querySelector('+JSON.stringify(s)+').click()');
 const guideLink=async section=>{
   const anchor=await ev('(()=>{const a=document.querySelector("#nr-metric-guide");return a&&{href:a.href,target:a.target};})()');
   A(anchor,'报表页缺少指标说明入口');
   A.equal(anchor.target,'_blank');
   const href=new URL(anchor.href);
   A(href.pathname.endsWith('/docs/nurture-metric-dictionary.html'),anchor.href);
   A.equal(href.searchParams.get('page'),section);
 };
 const login=async (account,tenant)=>{
  await click('.demo-login-shortcut summary');await click('#auth-demo-accounts');await click('[data-fill-account='+account+']');await click('#auth-submit');
  await wait('!!document.querySelector("[data-login-scope='+tenant+']") || DSession.context()?.account?.id==='+JSON.stringify(account));
  if(await ev('!!document.querySelector("[data-login-scope='+tenant+']")'))await click('[data-login-scope='+tenant+']');
  await wait('DSession.context()?.scope.id==='+JSON.stringify(tenant)+' && !!document.querySelector("[data-area=报表中心]")');
  await click('[data-area="报表中心"]');
 };
 const open=async id=>{if(!await ev('!!document.querySelector("[data-page='+id+']")'))await click('[data-nav-group="报表中心|培育报表"]');await click('[data-page='+id+']');await wait('!!document.querySelector("#nr-access-scope")');};
  const dayCell=(date,key)=>ev('document.querySelector('+JSON.stringify('[data-nr-day="'+date+'"] [data-nr-metric="'+key+'"]')+')?.textContent');
  const query=async (from,to)=>{
    await ev(`document.querySelector('#nr-from').value=${JSON.stringify(from)};document.querySelector('#nr-to').value=${JSON.stringify(to)}`);
    await click('#nr-filter [type="submit"]');
    await wait('!!document.querySelector("[data-nr-day=total]")');
  };
 const querySeat=async (from,to)=>{
  await ev(`document.querySelector('#nr-from').value=${JSON.stringify(from)};document.querySelector('#nr-to').value=${JSON.stringify(to)}`);
  await click('#nr-filter [type="submit"]');await wait('!!document.querySelector("[data-nr-seat-row=total]")');
 };
 const queryBusiness=async (from,to)=>{
  await ev(`document.querySelector('#nr-from').value=${JSON.stringify(from)};document.querySelector('#nr-to').value=${JSON.stringify(to)}`);
  await click('#nr-filter [type="submit"]');await wait('!!document.querySelector("[data-nr-business-row=total]")');
 };
 const today=()=>ev("new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())");
 const drill=async (date,key)=>{
  await click('[data-nr-daily="'+date+'|'+key+'"]');
  return ev('document.querySelector("#dialog-root").textContent');
 };
 const detailRows=()=>ev('Array.from(document.querySelectorAll("#dialog-root tbody tr"),tr=>Array.from(tr.children,td=>td.textContent))');
 const setChart=key=>ev(`(()=>{const s=document.querySelector('#nr-trend-group');s.value=${JSON.stringify(key)};s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const chartDay=index=>ev(`(()=>{const s=document.querySelector('#nr-trend-date');s.value=${index};s.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('#nr-trend-readout').textContent;})()`);
 const close=()=>click('[role=dialog] .d-dialog-close');
 for(const [url,tag] of [[baseUrl+'index.html','HTTP'],[pathToFileURL(path.join(root,'index.html')).href,'file']]){
  await msg('Page.navigate',{url});await wait('location.href==='+JSON.stringify(url)+' && document.readyState==="complete" && !!window.DApp');
  await login('ACC-ADMIN-018','TEN-NISSAN-HQ');await open('PAGE-21028');
  await guideLink('task');
  A.equal(await dayCell('total','dailyTasks'),'0');
  A.equal(await ev('Boolean(document.querySelector("#nr-diagnostics"))'),false);
  const data=await ev('(async()=>{const s=await DReview21.readNurtureReportState();return s.seats.map(x=>[x.id,x.accountId,x.enabled,x.bindingState])})()');
  const me=data.find(x=>x[1]==='ACC-OPS-108'&&x[2]&&x[3]==='已关联');
  A(me,JSON.stringify(data));
  await ev(`(()=>{
    const tenant='TEN-NISSAN-HQ', brandId='BRAND-NISSAN', owned=${JSON.stringify(me[0])};
    const date=new Date().toISOString();
    const task=(taskId,ownerId,taskStatus,extra={})=>{
      const roundId=taskId+'-01';
      return {id:taskId,taskId,roundId,tenant,brandId,createdAt:date,ownerId,taskStatus,categoryId:'RETAINED',category:'旧分类',
        skynet:{roundId,roundNumber:1,intakeId:'I-'+taskId,assignmentRuleId:'RULE',assignmentRuleName:'原分配规则',...extra}};
    };
    const finish={roundId:'OWN-01',number:1,at:date,callMethod:'AI 外呼',result:'已记录结果'};
    const push={roundId:'OWN-01',visitId:'VISIT',firstPushedAt:date,completedAt:date,status:'已收到企微完成回包',handoff:{taskId:'OWN',roundId:'OWN-01',visitId:'VISIT'}};
    const own=task('OWN',owned,'待下发审核',{completedRounds:[finish,finish],lastRound:finish,delivery:{status:'待下发审核'},wecom:push});
    const history=task('MOVED','OTHER-SEAT','下次回访',{completedRounds:[
      {roundId:'MOVED-01',number:1,at:date,callMethod:'人工外呼',result:'result-secret'},
      {roundId:'MOVED-02',number:2,at:date,callMethod:'AI 外呼',result:'result-ai'},
      {roundId:'MOVED-03',number:3,at:date,callMethod:'预外呼',result:'result-note'}]});
    history.followupHistory=[
      {taskId:'MOVED',roundId:'MOVED-01',seat:owned,operatorAccountId:'ACC-OPS-108',operatorName:'王静',note:'PRIVATE-FULL-TASK'},
      {taskId:'MOVED',roundId:'MOVED-02',seat:owned,operatorAccountId:'ACC-OPS-108',operatorName:'王静'},
      {taskId:'MOVED',roundId:'MOVED-03',seat:owned,qualityCallId:'HIST-CALL'}
    ];
    const retry=task('REPLY',owned,'待企微培育',{wecom:{...push,roundId:'REPLY-01',status:'待企微完成回包',handoff:{taskId:'REPLY',roundId:'REPLY-01',visitId:'VISIT'}}});
    own.followupHistory=[{taskId:'OWN',roundId:'OWN-01',visitId:'NOT-VISIT',wecom:push}];
    const send=(id,owner,targets)=>task(id,owner,'已结束',{delivery:{taskId:id,roundId:id+'-01',status:'已下发',simulated:true,trigger:'manual',sentAt:date,targets}});
    const a={type:'externalSystem',id:'targetA',label:'目标 A'}, b={type:'externalSystem',id:'targetB',label:'目标 B'};
    const partial=send('PARTIAL',owned,[a,b]), pending=send('PENDING','OTHER-SEAT',[a]), accepted=send('ACCEPTED',owned,[a]), failed=send('FAILED',owned,[a]);
    for(const typedTask of [partial,pending,accepted,failed])
      Object.assign(typedTask.skynet.delivery,{type:'intent',typeSource:'deliveryGate',typeRuleNumber:1});
    const foreign={...task('FOREIGN',owned,'待分配'),tenant:'OTHER'};
    accepted.skynet.delivery.leads=[{localLeadCode:'LA',storeId:'targetA'},{localLeadCode:'LB',storeId:'targetA'}];
    const direct=send('DIRECT',owned,[a]);
    direct.skynet.delivery.event='接入后';direct.skynet.delivery.action='不经培育直接下发';
    const records=[own,retry,direct,history,partial,pending,accepted,failed,foreign,task('UNASSIGNED','','待分配'),task('COLD',owned,'已结束')];
    const skynetReceipts=[{id:'I-OWN',tenant,brandId,taskId:'OWN',importBatchId:'REAL-BATCH',trace:[{nodeId:'nurturePolicy',branch:'matched',action:'人工外呼',actual:{'任务状态':'待分配'}}]},{id:'COLD-INTAKE',tenant,brandId,coldTransfer:{fromTaskId:'COLD'}}];
    localStorage.setItem('d-contact-210-integrated-review-v1:'+tenant,JSON.stringify({tenant,today:date.slice(0,10),records,skynetReceipts,seats:[],qualityCallAttempts:[{sourceType:'workbench',tenantId:tenant,brandId,callId:'HIST-CALL',
      taskId:'MOVED',roundId:'MOVED-03',seatId:owned,accountId:'ACC-OPS-108',seatName:'王静'}]}));
    for(const [id,status,multi] of [['PARTIAL','accepted',true],['ACCEPTED','accepted',false],['FAILED','failed',false]]){
      const ref=[tenant,id,id+'-01'].join('/')+(multi?'/to/targetA':'');
      localStorage.setItem('d-contact-210-skynet-delivery-result-v1:'+tenant+':DL-'+ref,JSON.stringify({
        status,attempt:1,resultAt:date,receiptId:'RCPT',scenarioCalls:id==='FAILED'?[{callId:'old-failure',at:date,requestId:'REQ-'+ref,taskId:id,roundId:id+'-01',operation:'外部下发回执',status:'failed'}]:[],requestId:'REQ-'+ref,targetId:'targetA',targetType:'externalSystem',
        senderTenantId:tenant,taskId:id,roundId:id+'-01',sentAt:date
      }));
    }
  })()`);
  const todayValue=await today();
  await query(todayValue,todayValue);
  for(const [k,n] of [['dailyTasks','10'],['dailyEntered','3'],['dailyRounds','4'],['dailySubmitted','6'],['dailySuccess','2'],['dailyFailed','1']])
    A.equal(await dayCell('total',k),n,k);
  A.match(await drill('total','dailySuccess'),/PARTIAL/);
  A.equal((await detailRows()).length,2);
  await close();
  const businessBytes=()=>ev(`JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith('d-contact-210-integrated-review-v1:')||
    k.startsWith('d-contact-210-skynet-delivery-result-v1:')).sort().map(k=>[k,localStorage.getItem(k)]))`);
  const beforeDemo=await businessBytes();
  await click('#nr-demo-toggle');
  A.equal(await ev('document.querySelector("#nr-demo-note").hidden'),false);
  A.equal(await ev('document.querySelectorAll(".nr-daily tbody tr").length'),8);
  const pendingCount=kind=>ev('document.querySelector('+JSON.stringify('[data-nr-followup="'+kind+'"] strong')+')?.textContent');
  for(const kind of ['assignment','firstCall','appointment','wecom'])A.equal(await pendingCount(kind),'1',kind);
  if(tag==='HTTP')await capture('nurture-task-followup');
  await click('[data-nr-followup="appointment"]');
  A.match(await ev('document.querySelector("#dialog-root").textContent'),/DEMO-TASK-02/);
  await close();
  for(const [key,value] of [['dailyTasks','13'],['dailyEntered','12'],['dailyRounds','8'],['dailySubmitted','7'],['dailySuccess','4'],
    ['dailyFailed','1'],['dailyAI','3'],['dailyAIConnected','1'],['dailyAIRate','33.33%'],['dailyManual','5'],['dailyManualRate','60.00%'],['dailyPredictiveRate','60.00%'],['dailyWecom','3'],['dailyWecomSuccess','2']])
    A.equal(await dayCell('total',key),value,key);
  A.match(await drill('total','dailyFailed'),/模拟数据.*DEMO-TASK-01.*模拟下发目标 2/);
  await close();
  const initialDailyDates=await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)');
  await click('[data-nr-view="tracking"]');
  await wait('!!document.querySelector("[data-nr-delivery-tracking]")');
  await guideLink('tracking');
  for(const [key,n] of [['all','7'],['success','4'],['failed','1'],['pending','1'],['unknown','1']]){
    const selector='[data-nr-tracking-metric="'+key+'"] strong';
    A.equal(await ev('document.querySelector('+JSON.stringify(selector)+').textContent.trim()'),n,'提交目标 '+key);
  }
  const trackRow=id=>'[data-nr-tracking-task="'+id+'"]';
  const expanded=id=>'[data-nr-tracking-expanded="'+id+'"]';
  await click(trackRow('DEMO-TASK-01')+' [data-nr-tracking-expand]');
  A.match(await ev('document.querySelector('+JSON.stringify(trackRow('DEMO-TASK-01'))+').textContent'),/已有成功回执/);
  const trackedTarget=(task,n)=>ev('document.querySelector('+JSON.stringify(expanded(task)+' [data-nr-tracking-target="externalSystem:DEMO-TARGET-'+n+'"]')+').textContent');
  A.match(await trackedTarget('DEMO-TASK-01',1),/DEMO-REQ-1-1/);
  A.match(await trackedTarget('DEMO-TASK-01',2),/DEMO-REQ-1-2/);
  if(tag==='HTTP')await capture('nurture-delivery-tracking');
  await click(trackRow('DEMO-TASK-05')+' [data-nr-tracking-expand]');
  A.match(await trackedTarget('DEMO-TASK-05',1),/DEMO-REQ-5-1/);
  A.match(await trackedTarget('DEMO-TASK-05',2),/DEMO-REQ-5-2/);
  await click('[data-nr-tracking-metric="pending"]');
  await wait('!!document.querySelector(".nr-tracking-detail")');
  const pendingDetail=await ev('document.querySelector(".nr-tracking-detail").textContent');
  A.match(pendingDetail,/DEMO-REQ-5-1/);
  A.doesNotMatch(pendingDetail,/DEMO-REQ-5-2/);
  await close();
  const sendDay=await ev('DNurtureReportMock.sample(new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai"}).format(new Date())).delivery.find(r=>r.taskId==="DEMO-TASK-01").sentAt.slice(0,10)');
  await ev('document.querySelector("#nr-from").value=document.querySelector("#nr-to").value='+JSON.stringify(sendDay));
  await click('#nr-filter [type="submit"]');
  await wait('!!document.querySelector("[data-nr-delivery-tracking]")');
  A.equal(await ev('document.querySelector(\'[data-nr-tracking-metric="success"] strong\').textContent'),'2');
  A.equal(await ev('document.querySelector(\'[data-nr-tracking-metric="failed"] strong\').textContent'),'1');
  await click('[data-nr-view="overview"]');
  await wait('!!document.querySelector("[data-nr-day=total]")');
  await guideLink('task');
  A.deepEqual(await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)'),initialDailyDates);
  await click('[data-nr-view="tracking"]');
  await wait('!!document.querySelector("[data-nr-delivery-tracking]")');
  A.deepEqual(await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)'),[sendDay,sendDay]);
  await click('[data-nr-view="overview"]');
  await wait('!!document.querySelector("[data-nr-day=total]")');
  await setChart('rate');
  A.match(await chartDay(3),/人工外呼接通率 —.*预外呼接通率 —/);
  await ev("document.querySelector('#nr-batch').value='DEMO-BATCH-01'");
  const demoDates=await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)');
  await query(...demoDates);
  A.equal(await dayCell('total','dailyTasks'),'6');
  await click('#nr-demo-toggle');
  await wait('!!document.querySelector("[data-nr-day=total]")');
  A.equal(await dayCell('total','dailyTasks'),'10');
  A.equal(await ev('document.querySelector("#nr-from").value'),todayValue);
  A.equal(await businessBytes(),beforeDemo);
  await setChart('nurture');
  // Apply a saved retry and a correctly matched completion to the isolated fixture.
  await ev(`(()=>{
    const tenant='TEN-NISSAN-HQ', base='d-contact-210-integrated-review-v1:'+tenant;
    const state=JSON.parse(localStorage.getItem(base));
    const row=state.records.find(t=>t.taskId==='REPLY'), date=row.createdAt;
    const item={...row.skynet.wecom,completedAt:date,status:'已收到企微完成回包'};
    const visit={taskId:row.taskId,roundId:row.roundId,visitId:item.visitId,result:'有意向',callMode:'企微培育',wecom:item};
    row.skynet.wecom=item;row.followupHistory=[visit,visit];
    localStorage.setItem(base,JSON.stringify(state));
    const key='d-contact-210-skynet-delivery-result-v1:'+tenant+':DL-'+tenant+'/FAILED/FAILED-01';
    const retry=JSON.parse(localStorage.getItem(key));
    retry.status='awaitingReceipt';retry.attempt+=1;delete retry.resultAt;delete retry.receiptId;
    localStorage.setItem(key,JSON.stringify(retry));
  })()`);
  await query(todayValue,todayValue);
  A.equal(await dayCell('total','dailyFailed'),'0');
  const ledger=await ev('(async()=> (await DSkynetDeliveryRecords.nurtureReportRows()).find(r=>r.taskId==="FAILED"))()');
  A.equal(ledger.status,'awaitingReceipt');
  A.equal(ledger.failures.length,1);

  const tip=async (label,expected,id)=>{
   const selector='button[aria-label="'+label+'的统计口径"]';
   await click(selector);
   const message=await ev('document.querySelector("#nr-tooltip").textContent');
   A(message.includes(expected),label+': '+message);
   if(id){A(message.includes(id),message);A.match(message,/例[：:]\s*\S/u);}
   await ev('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
   A.equal(await ev('document.querySelector("#nr-tooltip").hidden'),true);
  };
  await tip('进入培育','接入直发','T01');
  await tip('下发成功数','外部已受理','T05');
  // Cross-day sample: China midnight, target-level receipts, multiple calls on a round,
  // an AI transfer with no customer-answer evidence, and successful WeCom push next day.
  const original=await ev(`(()=>{
    const tenant='TEN-NISSAN-HQ',brandId='BRAND-NISSAN',key='d-contact-210-integrated-review-v1:'+tenant;
    const before=localStorage.getItem(key),s=JSON.parse(before),t=s.records.find(r=>r.taskId==='OWN');
    const d1='2026-11-14T15:30:00Z',d2='2026-11-14T16:30:00Z';
    const partial=s.records.find(r=>r.taskId==='PARTIAL');
    const direct=s.records.find(r=>r.taskId==='DIRECT');
    for(const r of [t,partial,direct])r.createdAt=d1;
    partial.skynet.delivery.sentAt=d1;direct.skynet.delivery.sentAt=d1;
    t.skynet.completedRounds=[{roundId:t.roundId,number:1,at:d2,callMethod:'人工外呼'}];
    delete t.skynet.lastRound;delete t.skynet.wecom;t.followupHistory=[];
    t.skynet.wecomEntries=[{roundId:'OWN-02',at:d1},{roundId:'OWN-02',at:d2}];
    const event={taskId:t.taskId,roundId:'OWN-02',callId:'PUSH',externalId:'VISIT-02',scenario:'转企微跟进',operation:'企微移交包推送',status:'success',at:d2};
    t.skynet.scenarioCalls=[event,{...event,callId:'PUSH-RETRY'}];
    const call=(callId,callMode,callAt,connected)=>({tenantId:tenant,brandId,taskId:t.taskId,roundId:t.roundId,callId,callMode,callAt,connected});
    const m1=call('M1','人工外呼',d1,true);
    s.qualityCallAttempts=[m1,m1,call('M2','人工外呼',d1,false),call('M3','人工外呼',d2,false),
      call('P1','预外呼',d1,null),call('P2','预外呼',d2,true),call('P3','预外呼',d2,true),
      {...call('CROSS','人工外呼',d2,true),tenantId:'OTHER'},{...call('AI-LEG','AI 外呼',d2,true),predictiveParentCallId:'P2'},
      {...call('OTHER-ROUND','人工外呼',d2,true),roundId:'NOT-THIS-ROUND'}];
    const ai={tenant,brandId,taskId:t.taskId,roundId:t.roundId,callId:'AI-785',callType:'AI 外呼',startTime:d1,endedAt:d2,
      statusDomain:'HOUPU_RAW_STATUS',rawStatusCode:785};
    s.callRecords=[ai,ai,{...ai,callId:'AI-783',startTime:d2,rawStatusCode:783,connected:true},
      {...ai,callId:'AI-UNKNOWN',startTime:d2,statusDomain:'UNVERIFIED_DOMAIN',connected:true},
      {...ai,callId:'AI-NOSTART',startTime:''},{...ai,callId:'AI-OTHER-TENANT',tenant:'OTHER'}];
    localStorage.setItem(key,JSON.stringify(s));
    const results=[];
    for(const [target,status] of [['targetA','accepted'],['targetB','failed']]){
      const ref=tenant+'/PARTIAL/PARTIAL-01/to/'+target;
      const resultKey='d-contact-210-skynet-delivery-result-v1:'+tenant+':DL-'+ref;
      results.push([resultKey,localStorage.getItem(resultKey)]);
      localStorage.setItem(resultKey,JSON.stringify({status,attempt:1,resultAt:d2,receiptId:'R-'+target,
        requestId:'REQ-'+ref,targetId:target,targetType:'externalSystem',senderTenantId:tenant,taskId:'PARTIAL',roundId:'PARTIAL-01',sentAt:d1}));
    }
    return {key,before,results};
  })()`);
  await query('2026-11-14','2026-11-16');
  A.equal(await ev('document.querySelectorAll(".nr-daily thead th").length'),18);
  A.deepEqual(await ev('Array.from(document.querySelectorAll("[data-nr-day]"),r=>r.dataset.nrDay)'),['total','2026-11-14','2026-11-15','2026-11-16']);
  const keys=['dailyEntered','dailyTasks','dailyRounds','dailySubmitted','dailySuccess','dailyFailed',
    'dailyManual','dailyManualConnected','dailyManualRate','dailyPredictive','dailyPredictiveConnected','dailyPredictiveRate','dailyAI','dailyAIConnected','dailyAIRate','dailyWecom','dailyWecomSuccess'];
  const expected={
    total:['1','3','1','3','1','1','3','1','33.33%','3','2','66.67%','3','1','33.33%','1','1'],
    '2026-11-14':['1','3','0','3','0','0','2','1','50.00%','1','0','0.00%','1','1','100.00%','1','0'],
    '2026-11-15':['0','0','1','0','1','1','1','0','0.00%','2','2','100.00%','2','0','0.00%','0','1'],
    '2026-11-16':['0','0','0','0','0','0','0','0','—','0','0','—','0','0','—','0','0']
  };
  for(const [date,values] of Object.entries(expected))
    for(let i=0;i<keys.length;i++)A.equal(await dayCell(date,keys[i]),values[i],date+' '+keys[i]);
  for(const key of keys){
    const label=key.endsWith('Rate')?null:key;
    if(!label)continue;
    await drill('total',key);
    A.equal((await detailRows()).length,Number(await dayCell('total',key)),key);
    await close();
  }
  A.match(await drill('2026-11-15','dailyFailed'),/目标 B/);
  A.deepEqual((await detailRows())[0].slice(0,2),['PARTIAL','目标 B']);
  A.match((await detailRows())[0][2],/REQ.*targetB/);
  A.deepEqual((await detailRows())[0].slice(3),['2026-11-14 23:30:00','明确失败','2026-11-15 00:30:00']);
  await close();
  A.match(await drill('total','dailyPredictiveRate'),/2 通确认接通 \/ 3 通外呼/);
  A.deepEqual((await detailRows()).map(x=>[x[2],x[5]]),[['P1','未确认'],['P2','已接通'],['P3','已接通']]);
  await close();
  A.match(await drill('2026-11-15','dailyManualRate'),/0 通确认接通 \/ 1 通外呼/);
  A.equal((await detailRows()).length,1);
  await close();
  A.match(await chartDay(0),/进入培育 1.*培育任务数 3.*回访次数 0/);
  await setChart('outbound');
  A.match(await chartDay(0),/人工外呼次数 2.*人工外呼接通数 1.*预外呼次数 1.*预外呼接通数 0.*AI 外呼次数 1.*AI 外呼接通数 1/);
  await setChart('wecom');
  A.match(await chartDay(1),/转企微培育次数 0.*转交企微成功数 1/);
  await setChart('rate');
  A.match(await chartDay(0),/2026-11-14.*50\.00%.*0\.00%.*AI 外呼接通率 100\.00%/);
  A.match(await chartDay(1),/2026-11-15.*0\.00%.*100\.00%.*AI 外呼接通率 0\.00%/);
  A.match(await chartDay(2),/2026-11-16.*—.*—.*AI 外呼接通率 —/);
  A.equal(await ev('Array.from(document.querySelectorAll("#nr-plot [data-nr-dot]")).every(c=>c.style.display==="none")'),true);
  await setChart('delivery');
  A.match(await chartDay(1),/提交下发总数 0.*下发成功数 1.*下发失败数 1/);
  A.equal(await ev('document.querySelector("#nr-plot svg").getBoundingClientRect().width>0'),true);
  await tip('AI 外呼接通率','不取每日平均');
  A.match(await drill('total','dailyAIRate'),/1 通确认接通 \/ 3 通外呼/);
  A.equal((await detailRows()).length,3);
  await close();
  await tip('AI 外呼接通数','伪接通');
  await drill('total','dailyAI');
  A.deepEqual((await detailRows()).map(x=>[x[2],x[5]]),[['AI-785','已接通'],['AI-783','未接通'],['AI-UNKNOWN','未确认']]);
  await close();
  await drill('2026-11-14','dailyAIConnected');
  A.equal((await detailRows())[0][2],'AI-785');
  await close();
  await tip('预外呼接通数','不等于转人工成功');
  A.match(await ev('document.querySelector("#nr-daily .nr-scope").textContent'),/2 通话单接通结果未确认/);
  await ev("document.querySelector('#nr-batch').value='REAL-BATCH'");
  await query('2026-11-15','2026-11-15');
  A.equal(await dayCell('total','dailySuccess'),'0');
  A.equal(await dayCell('total','dailyRounds'),'1');
  A.equal(await dayCell('total','dailyWecomSuccess'),'1');
  A.match(await chartDay(0),/提交下发总数 0.*下发成功数 0.*下发失败数 0/);
  await ev(`(()=>{
    const key=${JSON.stringify(original.key)}, s=JSON.parse(localStorage.getItem(key));
    const prototype=s.qualityCallAttempts.find(x=>x.callId==='M3');
    for(let i=0;i<50;i++)s.qualityCallAttempts.push({...prototype,callId:'EXTRA-'+i});
    localStorage.setItem(key,JSON.stringify(s));
  })()`);
  await query('2026-11-15','2026-11-15');
  await drill('total','dailyManual');
  A.equal((await detailRows()).length,50);
  await click('#dialog-root [data-nr-step="1"]');
  A.equal((await detailRows()).length,1);
  A.match((await detailRows())[0][2],/^EXTRA-49$/);
  await close();
  await ev(`(()=>{const {key,before,results}=${JSON.stringify(original)};localStorage.setItem(key,before);
    for(const [k,v] of results){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}})()`);
  console.log(tag+': 17 项日报和周期合计通过；跨日回执、空日、加权接通率、企微分日和分类范围均核对。');
  await ev(`(()=>{
    const tenant='TEN-NISSAN-HQ',brandId='BRAND-NISSAN',key='d-contact-210-integrated-review-v1:'+tenant;
    const s=JSON.parse(localStorage.getItem(key)), task=s.records.find(r=>r.taskId==='MOVED'), date=task.createdAt,seat=${JSON.stringify(me[0])};
    const call=(id,mode,connected,talkSeconds,accountId='ACC-OPS-108',seatId=seat)=>({tenantId:tenant,brandId,taskId:task.taskId,
      roundId:task.roundId,callId:id,callMode:mode,callAt:date,connected,talkSeconds,accountId,seatId,
      seatName:accountId==='ACC-OPS-108'?'王静':'其他坐席'});
    const redial=call('MANUAL-connected','人工外呼',true,30);
    s.qualityCallAttempts.push(call('MANUAL-missed','人工外呼',false,90),redial,redial,
      call('PRED-connected','预外呼',true,60),call('PRED-unknown','预外呼',null),
      call('PRED-no-duration','预外呼',true),call('Other-history','人工外呼',true,120,'ACC-OTHER','OTHER-SEAT'),
      {...call('FOREIGN-DEST','人工外呼',true,999),brandId:'OTHER'});
    const partial=s.records.find(r=>r.taskId==='PARTIAL');
    partial.ownerId='OTHER-SEAT';
    const d=partial.skynet.delivery;
    d.review={taskId:partial.taskId,roundId:d.roundId,status:'approved',submittedSeatId:seat,submittedBy:'ACC-OPS-108',submittedByName:'王静',
      reviewedBy:'ACC-ADMIN-018'};
    const automated=s.records.find(r=>r.taskId==='ACCEPTED'); automated.skynet.delivery.trigger='automatic';
    localStorage.setItem(key,JSON.stringify(s));
  })()`);
  const seatValue=(actor,key)=>ev('document.querySelector('+JSON.stringify('[data-nr-seat-row="'+actor+'"] [data-nr-metric="'+key+'"]')+')?.textContent');
  const seatDrill=async (actor,key)=>{
    await click('[data-nr-seat-detail="'+actor+'|'+key+'"]');
    return ev('document.querySelector("#dialog-root").textContent');
  };
  const keysSeat=['dailyTasks','dailyRounds','dailySuccess','dailyManual','dailyManualConnected','dailyPredictive','dailyPredictiveRate','seatAverage'];
  const expectSeat=async (actor,expected)=>{
    for(let i=0;i<keysSeat.length;i++)A.equal(await seatValue(actor,keysSeat[i]),expected[i],actor+' '+keysSeat[i]);
  };
  await open('PAGE-21029');await querySeat(todayValue,todayValue);
  await guideLink('seat');
  A.equal(await ev('document.querySelectorAll(".nr-seat-report thead th").length'),10);
  await expectSeat('ACC-OPS-108',['2','2','1','2','1','3','66.67%','45.0 秒']);
  await expectSeat('ACC-OTHER',['1','0','0','1','1','0','—','120.0 秒']);
  await expectSeat('total',['2','2','1','3','2','3','66.67%','70.0 秒']);
  const beforeSeatDemo=await businessBytes();
  await click('#nr-demo-toggle');
  await expectSeat('total',['9','7','3','5','3','5','60.00%','69.8 秒']);
  if(tag==='HTTP')await capture('nurture-seat-load');
  A.equal(await seatValue('DEMO-SEAT-A','seatDue'),'1');
  A.equal(await seatValue('DEMO-SEAT-B','seatDue'),'0');
  A.match(await seatDrill('DEMO-SEAT-A','seatDue'),/DEMO-TASK-02/);
  await close();
  A.match(await seatDrill('DEMO-SEAT-B','dailyRounds'),/DEMO-TASK-02/);
  await close();
  const demoPeriod=await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)');
  await querySeat('2000-01-01','2000-01-01');
  A.equal(await seatValue('DEMO-SEAT-A','seatDue'),'1');
  A.equal(await seatValue('DEMO-SEAT-A','dailyRounds'),'0');
  A.equal(await seatValue('DEMO-SEAT-A','dailyTasks'),'0');
  await querySeat(...demoPeriod);
  A.equal(await ev('document.querySelectorAll("[data-nr-seat-row]").length'),4);
  A.match(await seatDrill('total','seatAverage'),/模拟数据.*349 秒 \/ 5 通有时长话单/);
  await close();
  await click('#nr-demo-toggle');
  await wait('!!document.querySelector("[data-nr-seat-row=total]")');
  await expectSeat('total',['2','2','1','3','2','3','66.67%','70.0 秒']);
  A.equal(await businessBytes(),beforeSeatDemo);
  await ev("document.querySelector('#nr-seat').value='ACC-OTHER'");
  await querySeat(todayValue,todayValue);
  await expectSeat('total',['1','0','0','1','1','0','—','120.0 秒']);
  await click('#logout');await login('ACC-OPS-108','TEN-NISSAN-HQ');await open('PAGE-21029');
  await querySeat(todayValue,todayValue);
  await expectSeat('total',['2','2','1','2','1','3','66.67%','45.0 秒']);
  A.equal(await seatValue('ACC-OTHER','dailyTasks'),undefined);
  await tip('本期完成回访轮次','实际办理人','S02');
  await tip('下发成功数','原手动提交坐席','S04');
  const history=await seatDrill('total','dailyRounds');
  A.match(history,/MOVED/);A.match(history,/王静/);
  A(!history.includes('AI 外呼')&&!history.includes('PRIVATE-FULL-TASK')&&!history.includes('result-secret'));
  A.equal((await detailRows()).length,2);await close();
  A.match(await seatDrill('total','dailySuccess'),/PARTIAL.*王静/);
  A.equal((await detailRows()).length,1);await close();
  A.match(await seatDrill('total','seatAverage'),/90 秒 \/ 2 通有时长话单/);
  A.deepEqual((await detailRows()).map(row=>row[2]),['MANUAL-connected','PRED-connected']);await close();
  await click('#nr-demo-toggle');
  A.deepEqual(await ev('Array.from(document.querySelectorAll("[data-nr-seat-row]"),el=>el.dataset.nrSeatRow)'),['total','ACC-OPS-108']);
  A.equal(await seatValue('ACC-OPS-108','dailyTasks'),'9');
  await click('#nr-demo-toggle');
  await wait('!!document.querySelector("[data-nr-seat-row=total]")');
  await open('PAGE-21028');await query(todayValue,todayValue);
  await drill('total','dailyTasks');
  const owned=(await detailRows()).map(row=>row[0]);
  A(owned.includes('OWN')&&!owned.includes('MOVED')&&!owned.includes('PENDING')&&!owned.includes('FOREIGN'));
  await close();
  await click('[data-nr-view="tracking"]');
  await wait('!!document.querySelector("[data-nr-delivery-tracking]")');
  const visibleRequests=()=>ev('Array.from(document.querySelectorAll("[data-nr-tracking-task]"),r=>r.dataset.nrTrackingTask)');
  const ownRequests=await visibleRequests();
  A(ownRequests.includes('ACCEPTED')&&ownRequests.includes('FAILED'));
  A(!ownRequests.some(id=>['PARTIAL','PENDING','MOVED','FOREIGN'].includes(id)));
  await click('#nr-demo-toggle');
  await wait('!!document.querySelector(\'[data-nr-tracking-task="DEMO-TASK-05"]\')');
  A((await visibleRequests()).every(id=>id.startsWith('DEMO-TASK-')));
  await click('#nr-demo-toggle');
  await wait('!!document.querySelector(\'[data-nr-tracking-task="ACCEPTED"]\')');
  A.deepEqual(await visibleRequests(),ownRequests);
  const bizValue=(actor,key)=>ev('document.querySelector('+JSON.stringify('[data-nr-business-row="'+actor+'"] [data-nr-metric="'+key+'"]')+')?.textContent');
  const bizDrill=async (actor,key)=>{
    await click('[data-nr-business="'+encodeURIComponent(actor)+'|'+key+'"]');
    return ev('document.querySelector("#dialog-root").textContent');
  };
  const dispatchRow=(group,key)=>'[data-nr-dispatch-group="'+group+'"] [data-nr-dispatch-key="'+key+'"]';
  const dispatchText=(group,key,field)=>ev('document.querySelector('+JSON.stringify(dispatchRow(group,key)+' [data-nr-dispatch-count="'+field+'"]')+').textContent.trim()');
  const checkDispatch=async (group,key,success,total)=>{
    A.equal(Number(await dispatchText(group,key,'total')),total,group+'/'+key+' denominator');
    A.equal(Number(await dispatchText(group,key,'success')),success,group+'/'+key+' numerator');
    const rate=await dispatchText(group,key,'rate');
    if(!total)A.equal(rate,'—',group+'/'+key+' empty rate');
    else A.equal(Number(rate.match(/([\d.]+)\s*%/)?.[1]),Number((success*100/total).toFixed(2)),group+'/'+key+' rate');
  };
  const dispatchDrill=async (group,key,field)=>{
    await click(dispatchRow(group,key)+' [data-nr-dispatch-detail="'+field+'"]');
    await wait('!!document.querySelector("[data-nr-dispatch-drawer]")');
    return ev('Array.from(document.querySelectorAll("[data-nr-dispatch-task]"),r=>r.dataset.nrDispatchTask).sort()');
  };
  await open('PAGE-21030');
  await guideLink('business');
  A.equal(await bizValue('total','high'),'—');
  A.equal(await bizValue('total','lost'),'—');
  await bizDrill('total','tasks');
  const bizOwned=(await detailRows()).map(row=>row[0]);
  A(bizOwned.includes('OWN')&&!bizOwned.includes('MOVED')&&!bizOwned.includes('FOREIGN')&&!bizOwned.includes('PARTIAL'));
  await close();
  A.deepEqual(await dispatchDrill('businessType','intent','total'),['ACCEPTED','FAILED']);
  await close();
  await click('[data-nr-view="comparison"]');
  await wait('!!document.querySelector("[data-nr-rule-comparison]")');
  await guideLink('comparison');
  await click('[data-nr-compare-mode="batch"]');
  await click('[data-nr-compare-category="RETAINED"][data-nr-compare-batch="REAL-BATCH"] [data-nr-compare-rule="RULE"] [data-nr-compare-detail="sample"]');
  const eligibleOwn=(await detailRows()).map(row=>row[0]);
  A.deepEqual(eligibleOwn,['OWN']);
  await close();
  await click('#logout');await login('ACC-ADMIN-018','TEN-NISSAN-HQ');await open('PAGE-21030');
  const businessOriginal=await businessBytes();
  A.equal(await bizValue('total','tasks'),'10');
  A.equal(await bizValue('total','entered'),'3');
  A.equal(await bizValue('total','unvisited'),'1');
  A.equal(await bizValue('total','pendingOutcome'),'2');
  A.equal(await bizValue('total','high'),'—');
  await ev(`(()=>{
    const key='d-contact-210-integrated-review-v1:TEN-NISSAN-HQ',s=JSON.parse(localStorage.getItem(key));
    const own=s.records.find(t=>t.taskId==='OWN'), moved=s.records.find(t=>t.taskId==='MOVED');
    own.skynet.lastRound={...own.skynet.lastRound,callMethod:'人工外呼',result:'战败',intentLevel:'H'};
    moved.skynet.completedRounds[0].result='战败';
    const last=moved.skynet.completedRounds.at(-1);
    last.result='阶段性战败';
    const visit=moved.followupHistory.find(row=>row.roundId===last.roundId);
    visit.options={'field:intentionLevel':'高意向'};
    visit.details={'field:intentionLevel':'高意向'};
    localStorage.setItem(key,JSON.stringify(s));
  })()`);
  await queryBusiness(todayValue,todayValue);
  A.equal(await bizValue('total','lost'),'2/3 · 66.67%');
  A.equal(await bizValue('total','high'),'1/3 · 33.33%');
  await bizDrill('total','lost');
  A.deepEqual((await detailRows()).map(r=>r[0]).sort(),['MOVED','OWN']);await close();
  await ev(`(()=>{for(const [k,v] of ${businessOriginal})localStorage.setItem(k,v)})()`);
  const storageBeforeBiz=await businessBytes();
  await click('#nr-demo-toggle');
  A.equal(await ev('document.querySelectorAll("[data-nr-business-row=total] [data-nr-metric]").length'),9);
  for(const [key,want] of [['tasks','13'],['entered','12'],['visited','8/12 · 66.67%'],['high','3/12 · 25.00%'],
    ['sent','3/12 · 25.00%'],['lost','2/12 · 16.67%'],['unvisited','4'],['pendingOutcome','3'],['intentCoverage','6/8 · 75.00%']])
    A.equal(await bizValue('total',key),want,key);
  if(tag==='HTTP')await capture('nurture-business-coverage');
  await bizDrill('total','pendingOutcome');
  A.deepEqual((await detailRows()).map(r=>r[0]).sort(),['DEMO-TASK-02','DEMO-TASK-06','DEMO-TASK-07']);
  if(tag==='HTTP')await capture('nurture-business-pending-detail');
  await ev(`const reason=document.querySelector('[data-biz-reason]');
    reason.value='两项均缺';reason.dispatchEvent(new Event('change',{bubbles:true}));`);
  A.deepEqual((await detailRows()).map(r=>r[0]),['DEMO-TASK-06']);
  await ev(`const mode=document.querySelector('[data-biz-mode]');
    mode.value='预外呼';mode.dispatchEvent(new Event('change',{bubbles:true}));`);
  A.equal((await detailRows()).length,0);
  await close();
  await tip('战败占比','阶段性战败','B09');
  for(const [key,success,total] of [['high',2,3],['medium',0,1],['low',1,1],['none',0,1],['unknown',0,6]])
    await checkDispatch('intentLevel',key,success,total);
  await checkDispatch('businessType','intent',2,2);
  await checkDispatch('businessType','lowQuality',1,2);
  if(tag==='HTTP'){
    await ev('document.querySelector("[data-nr-dispatch-metrics]").scrollIntoView({block:"center"})');
    await capture('nurture-business-dispatch-metrics');
  }
  A.deepEqual(await dispatchDrill('intentLevel','high','success'),['DEMO-TASK-01','DEMO-TASK-12']);await close();
  A.deepEqual(await dispatchDrill('intentLevel','low','rate'),['DEMO-TASK-10']);
  const lowExample=await ev('document.querySelector(\'[data-nr-dispatch-task="DEMO-TASK-10"]\').textContent');
  A.match(lowExample,/低意向/);A.match(lowExample,/意向下发/);await close();
  A.deepEqual(await dispatchDrill('businessType','intent','success'),['DEMO-TASK-01','DEMO-TASK-10']);await close();
  A.deepEqual(await dispatchDrill('businessType','lowQuality','total'),['DEMO-TASK-05','DEMO-TASK-12']);
  A.match(await ev('document.querySelector(\'[data-nr-dispatch-task="DEMO-TASK-12"]\').textContent'),/高意向/);
  if(tag==='HTTP')await capture('nurture-business-dispatch-denominator');
  await close();
  A.deepEqual(await dispatchDrill('businessType','lowQuality','success'),['DEMO-TASK-12']);await close();
  await click('[data-nr-dispatch-exception="direct"]');
  await wait('!!document.querySelector(\'[data-nr-dispatch-task="DEMO-TASK-04"]\')');await close();
  const originalBizDates=await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)');
  await click('[data-nr-view="comparison"]');
  await wait('!!document.querySelector("[data-nr-rule-comparison]")');
  await click('[data-nr-compare-mode="rules"]');
  const allRules='[data-nr-compare-category="DEMO-NEW"] [data-nr-compare-rule="DEMO-R-N"]';
  const comparedText=(row,key)=>ev('document.querySelector('+JSON.stringify(row+' [data-nr-compare-detail="'+key+'"]')+').textContent');
  A.equal(await comparedText(allRules,'mature'),'7');
  A.equal((await comparedText(allRules,'delivery')).split(' ')[0],'3/7');
  A.match(await ev('document.querySelector('+JSON.stringify(allRules)+').textContent'),/DEMO-BATCH-03/);
  if(tag==='HTTP')await capture('nurture-rule-across-batches');
  await click('[data-nr-compare-mode="versions"]');
  const boundVersion=v=>allRules+'[data-nr-version="'+v+'"]';
  A.equal(await comparedText(boundVersion('1.0'),'mature'),'2');
  A.equal((await comparedText(boundVersion('1.0'),'delivery')).split(' ')[0],'1/2');
  A.equal(await comparedText(boundVersion('1.1'),'mature'),'4');
  A.equal(await comparedText(boundVersion(''),'sample'),'1');
  if(tag==='HTTP')await capture('nurture-rule-versions');
  await click(boundVersion('1.0')+' [data-nr-compare-detail="rounds"]');
  await click('[data-nr-first-round="2"] [data-nr-round-detail]');
  const oldVersionDetails=await ev('document.querySelector("[data-nr-round-tasks]").textContent');
  A.match(oldVersionDetails,/DEMO-TASK-22/);A.match(oldVersionDetails,/DEMO-BATCH-03/);
  A.doesNotMatch(oldVersionDetails,/DEMO-TASK-16/);await close();
  await click(boundVersion('')+' [data-nr-compare-detail="sample"]');
  A.match(await ev('document.querySelector("#dialog-root").textContent'),/DEMO-TASK-25/);await close();
  await click('[data-nr-compare-mode="batch"]');
  const groupSelector='[data-nr-compare-category="DEMO-NEW"][data-nr-compare-batch="DEMO-BATCH-01"]';
  const ruleSelector=key=>groupSelector+' [data-nr-compare-rule="'+key+'"]';
  const rules=['DEMO-R-N','DEMO-R-N2'];
  for(const [index,expected] of [[0,4],[1,3]]){
    const btn=ruleSelector(rules[index])+' [data-nr-compare-detail="mature"]';
    A.equal(await ev('Number(document.querySelector('+JSON.stringify(btn)+').textContent.trim())'),expected);
  }
  for(const [index,visit,delivered] of [[0,'3/4','2/4'],[1,'2/3','1/3']]){
    const metric=key=>ev('document.querySelector('+JSON.stringify(ruleSelector(rules[index])+' [data-nr-compare-detail="'+key+'"]')+').textContent');
    A.equal((await metric('visit')).split(' ')[0],visit);
    A.equal((await metric('delivery')).split(' ')[0],delivered);
    A(Number(await metric('observing'))>0);
  }
  if(tag==='HTTP')await capture('nurture-rule-comparison');
  await click(ruleSelector(rules[0])+' [data-nr-compare-detail="rounds"]');
  await wait('!!document.querySelector("[data-nr-round-analysis]")');
  if(tag==='HTTP')await capture('nurture-rule-first-contact');
  const thirdRound='[data-nr-first-round="3"] [data-nr-round-detail]';
  A.equal(await ev('Number(document.querySelector('+JSON.stringify(thirdRound)+').textContent.trim())'),1);
  await click(thirdRound);
  await wait('document.querySelector("#dialog-root").textContent.includes("DEMO-TASK-17")');
  await close();
  if(await ev('!!document.querySelector("[data-nr-round-analysis]")'))await close();
  await click('[data-nr-view="overview"]');
  await wait('!!document.querySelector("[data-nr-business-row=total]")');
  await guideLink('business');
  A.deepEqual(await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)'),originalBizDates);
  await ev("document.querySelector('#nr-category').value='DEMO-NEW'");
  const d=await ev('["nr-from","nr-to"].map(id=>document.getElementById(id).value)');
  await queryBusiness(...d);
  A.equal(await bizValue('total','entered'),'5');
  await checkDispatch('intentLevel','high',1,1);
  await checkDispatch('businessType','intent',2,2);
  await checkDispatch('businessType','lowQuality',0,0);
  A.equal(await bizValue('category:DEMO-RETURN','high'),undefined);
  await ev('document.querySelector("#nr-rule").value="DEMO-R-N2";document.querySelector("#nr-batch").value="DEMO-BATCH-01"');
  await queryBusiness(...d);
  await checkDispatch('intentLevel','low',1,1);
  await checkDispatch('intentLevel','high',0,0);
  A.deepEqual(await dispatchDrill('businessType','intent','total'),['DEMO-TASK-10']);await close();
  await queryBusiness('2000-01-01','2000-01-01');
  await checkDispatch('intentLevel','high',0,0);
  await checkDispatch('businessType','intent',0,0);
  await click('#nr-demo-toggle');await wait('!!document.querySelector("[data-nr-business-row=total]")');
  A.equal(await bizValue('total','tasks'),'10');
  A.equal(await businessBytes(),storageBeforeBiz);
  await ev(`(()=>{
    const key='d-contact-210-integrated-review-v1:TEN-NISSAN-HQ';
    const state=JSON.parse(localStorage.getItem(key));
    const task=state.records.find(row=>row.taskId==='UNASSIGNED');
    task.requiredMode='人工外呼';
    task.skynet.processing={method:'人工外呼',status:'待分配'};
    localStorage.setItem(key,JSON.stringify(state));
  })()`);
  await open('PAGE-21028');
  await click('[data-nr-followup="assignment"]');
  A.match(await ev('document.querySelector("#dialog-root").textContent'),/UNASSIGNED/);
  await click('#dialog-root [data-nr-work]');
  await wait(`Array.from(document.querySelectorAll('iframe')).some(frame=>
    frame.contentDocument?.querySelector('.op-task-dialog[open]')?.textContent.includes('UNASSIGNED'))`);
  await click('#logout');
  const dictionary=new URL('docs/nurture-metric-dictionary.html?page=tracking&audience=dev#D01',url).href;
  await msg('Page.navigate',{url:dictionary});
  await wait('document.readyState==="complete"&&document.querySelector("#metric-detail")?.dataset.metricId==="D01"');
  A.equal(await ev('document.querySelector("#audience-dev").getAttribute("aria-pressed")'),'true');
  A.equal(await ev('document.querySelector("#page-filter").value'),'tracking');
  A.match(await ev('document.querySelector("#metric-detail").textContent'),/targetKey|requestId|sentAt/);
  if(tag==='HTTP')await capture('nurture-metric-dictionary-dev');
  await click('#audience-ops');
  A.equal(await ev('document.querySelector("#audience-ops").getAttribute("aria-pressed")'),'true');
  A.equal(await ev('document.querySelector("#metric-detail").dataset.metricId'),'D01');
  A.match(await ev('document.querySelector("#metric-detail").textContent'),/两家门店|原提交目标/);
  if(tag==='HTTP')await capture('nurture-metric-dictionary-ops');
  await click('#audience-dev');
  A.equal(await ev('document.querySelector("#metric-detail").dataset.metricId'),'D01');
  await ev("(()=>{const pages=document.querySelector('#page-filter');pages.value='all';pages.dispatchEvent(new Event('change',{bubbles:true}));})()");
  const lookup=keyword=>ev('(()=>{const q=document.querySelector("#lookup");q.value='+JSON.stringify(keyword)+';q.dispatchEvent(new Event("input",{bubbles:true}));})()');
  await lookup('下发成功数');
  await wait('!!document.querySelector(\'button[data-metric-id="T05"]\')&&!!document.querySelector(\'button[data-metric-id="S04"]\')');
  await click('button[data-metric-id="S04"]');
  A.equal(await ev('document.querySelector("#metric-detail").dataset.metricId'),'S04');
  await lookup('无此指标1234567890');
  await wait('!!document.querySelector("#reset")&&!document.querySelector("button[data-metric-id]")');
  await click('#reset');
  await wait('!!document.querySelector("button[data-metric-id]")');
  A.equal(await ev('document.querySelector("#lookup").value'),'');
  console.log(tag+': 下钻逐项对账、跨日失败目标、接通率分子分母、趋势切换/空档/联动、运营范围与坐席回归通过。');
 }
 A.deepEqual(c.errors,[]);
}

async function main(){
  A.equal(typeof WebSocket,'function','Requires Node.js 22 or newer');
  A(fs.existsSync(chromePath),'Chrome not found; supply CHROME_BIN');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nurture-report-qa-'));
  const server=http.createServer((req,res)=>{
    try{
      const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
      const file=path.resolve(root,'.'+name);
      if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
      res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    }catch(_){res.writeHead(404).end();}
  });
  let chrome,c;
  try{
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
    const baseUrl='http://127.0.0.1:'+server.address().port+'/';
    chrome=spawn(chromePath,['--headless','--no-first-run','--disable-gpu','--disable-background-networking',
      '--user-data-dir='+dir,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
    chrome.on('error',e=>console.error(e.message));
    c=await connect(dir,baseUrl);
    await verify(c,baseUrl);
  }finally{
    c?.close();
    if(chrome?.exitCode===null&&chrome?.pid){
      const exited=new Promise(resolve=>chrome.once('exit',resolve));
      chrome.kill();await Promise.race([exited,sleep(1500)]);
    }
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:6,retryDelay:200});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
