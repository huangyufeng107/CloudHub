'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
const root=process.argv[2];
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try {
 const c=await b.newContext({viewport:{width:1460,height:950}}),p=await c.newPage(); p.setDefaultTimeout(10000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await c.route('**/*',r=>/^(file|blob):/.test(r.request().url())?r.continue():r.abort());
 await p.goto(pathToFileURL(root+'/index.html').href);
 await p.locator('details.demo-login-shortcut > summary').click();await p.locator('#auth-demo-accounts').click();
 await p.locator('[data-fill-account="ACC-ADMIN-018"]').click();await p.locator('#auth-submit').click();
 const ready=p.locator('#area-nav'),pick=p.locator('[data-login-scope="TEN-NISSAN-HQ"]');await ready.or(pick).first().waitFor();
 if(await pick.isVisible())await pick.click();await ready.waitFor();
 assert(await p.evaluate(()=>DApp.openPage('PAGE-2208')));
 const frame=p.frameLocator('iframe[data-native-module="cloud"]');
 await frame.locator('.call-record-page').waitFor();
 await p.evaluate(()=>{
  const w=document.querySelector('iframe[data-native-module="cloud"]').contentWindow;
  const tenant=DSession.context().scope.id;
  const rows=w.CloudCallData.calls;
  const base=rows.find(row=>row.tenantId===tenant&&row.callType==='预外呼') || rows.find(row=>row.tenantId===tenant);
  if (!base) throw Error('ground fixture');
  ['YES','NAME','NO','WAIT','QUERY'].forEach((type,i)=>{const row={...base,callId:'PREDICT-QA-'+type,callType:'预外呼',
    ringingAt:new Date(Date.now()+i*1000).toISOString(),alictiCdr:null};
    if(['YES','NAME','NO'].includes(type))row.predictiveCallback={callbackId:'CB-'+type,ivrId:type==='YES'?1001:null,ivrName:type==='NAME'?'导航 QA':''};
    if(type==='QUERY')row.alictiCdr={kind:'predictive',raw:{status:43,statusDesc:'双方接听',ivrName:'',ivrId:1001,bridgeTime:1758792125,endTime:1758792159}};
    rows.push(row);
  });
 });
 await frame.locator('.record-type-tabs').getByRole('button',{name:'预外呼',exact:true}).click();
 await frame.getByRole('columnheader',{name:/是否转 AI/}).waitFor();
 for(const [id,status] of [['YES','是'],['NAME','是'],['NO','否'],['WAIT','待确认'],['QUERY','待确认']]){
  const link=frame.getByRole('button',{name:'PREDICT-QA-'+id,exact:true});
  if (!await link.isVisible()) throw Error('fixture '+id+' not in the visible predictive list');
  const row=link.locator('xpath=ancestor::tr');
  assert((await row.getByRole('cell').allTextContents()).includes(status));
  await link.click();
  const detail=frame.locator('.layer-body.call-review-body').last();
  const shown=detail.getByText('是否转 AI',{exact:true}).locator('xpath=following-sibling::dd[1]');
  assert.equal(await shown.innerText(),status);
  await frame.locator('.layer-header').last().getByRole('button',{name:'关闭'}).click();
 }
 assert(await p.evaluate(()=>DApp.openPage('PAGE-21008')));
 await frame.getByRole('tab',{name:/待管理员判断/}).waitFor();
 await p.evaluate(async()=>{
  const s=await DReview21.ensureState(),c=DSession.context();
  const template=DSkynetConfig.list(DSkynetConfig.read(s),'nurtureTemplates')[0];if(!template)throw Error('template');
  const id='QA-PREDICT-TASK', r=id+'-01';
  const task={id,taskId:id,roundId:r,tenant:c.scope.id,brandId:c.scope.tenant.brandId,categoryId:template.categoryId,
   name:'模拟转 AI 待判断任务',phone:'13800138000',taskStatus:'待预外呼',requiredMode:'预外呼',
   skynet:{roundId:r,roundNumber:1,nurtureTemplateId:template.id,nurtureTemplateVersion:template.version,
    processing:{method:'预外呼',targetTaskType:'预外呼'}}};
  s.records.push(task);
  const result=DSkynetIntake.applyPredictiveResult(s,c,task,{type:'predictive',taskId:id,roundId:r,callId:'QA-PREDICT-CALL',callbackId:'QA-PREDICT-CB',ivrId:1001,ivrName:''});
  if(!result.ok||task.skynet.predictiveHandoff?.stage!=='admin')throw Error(JSON.stringify(result));
 });
 await p.reload();assert(await p.evaluate(()=>DApp.openPage('PAGE-21008')));
 await frame.getByRole('tab',{name:/待管理员判断/}).click();
 const pending=frame.locator('[data-task-id="QA-PREDICT-TASK"]');
 await pending.waitFor();
 assert.match(await pending.innerText(),/未配置 AI 外呼下发条件/);
 await pending.getByRole('button',{name:'详情'}).click();
 const dialog=frame.locator('.op-task-dialog[open]');
 assert.match(await dialog.innerText(),/实际呼叫渠道\s*AI 外呼/);
 const read=await p.evaluate(async()=>{
   const state=await DReview21.ensureState();
   const callback=state.callRecords.find(x=>x.callId==='QA-PREDICT-CALL');
   return {persisted:Boolean(callback?.predictiveCallback),status:DPredictiveAiHandoff.label(callback)};
 });
 assert.deepEqual(read,{persisted:true,status:'是'});
 assert(await p.evaluate(()=>DApp.openPage('PAGE-2208')));
 await frame.locator('.record-type-tabs').getByRole('button',{name:'预外呼',exact:true}).click();
 await p.evaluate(()=>{
   const w=document.querySelector('iframe[data-native-module="cloud"]').contentWindow;
   const t=DSession.context().scope.id,rows=w.CloudCallData.calls;
   const base=rows.find(x=>x.tenantId===t&&x.callType==='预外呼') || rows.find(x=>x.tenantId===t);
   if(!base)throw Error('same call CDR fixture missing');
   rows.push({...base,callId:'QA-PREDICT-CALL',callType:'预外呼',ringingAt:new Date().toISOString(),
      predictiveCallback:undefined,alictiCdr:null});
 });
 await frame.locator('.record-type-tabs').getByRole('button',{name:'全部',exact:true}).click();
 await frame.locator('.record-type-tabs').getByRole('button',{name:'预外呼',exact:true}).click();
 const linked=frame.getByRole('button',{name:'QA-PREDICT-CALL',exact:true});
 await linked.waitFor();
 const cells=await linked.locator('xpath=ancestor::tr').getByRole('cell').allTextContents();
 await linked.click();
 const detail=frame.locator('.layer-body.call-review-body').last().getByText('是否转 AI',{exact:true}).locator('xpath=following-sibling::dd[1]');
 console.log('SAME_CALL_CDR',JSON.stringify({rowPending:cells.includes('待确认'),detail:await detail.innerText(),saved:read.status}));
 assert.equal(await detail.innerText(),'待确认');assert(cells.includes('待确认'));
 assert.deepEqual(errors,[]);
  }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
