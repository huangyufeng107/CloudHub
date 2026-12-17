'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root=process.argv[2] || path.join(__dirname,'..');
const url=/^https?:/.test(root) ? new URL(root) : pathToFileURL(path.join(root,'index.html'));
if (url.protocol!=='file:' && !['127.0.0.1','localhost'].includes(url.hostname)) throw Error('Only run demo checks locally.');


(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const ctx=await browser.newContext({viewport:{width:1460,height:950}}),page=await ctx.newPage();
    page.setDefaultTimeout(10000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await ctx.route('**/*',r=>{
      const request=r.request().url();
      return request.startsWith('blob:') || (url.protocol==='file:' ? request.startsWith('file:') : new URL(request).origin===url.origin)
        ? r.continue() : r.abort();
    });
    await page.goto(url.href);
    await page.locator('details.demo-login-shortcut > summary').click();
    await page.locator('#auth-demo-accounts').click();
    await page.locator('[data-fill-account="ACC-ADMIN-018"]').click();
    await page.locator('#auth-submit').click();
    const ready=page.locator('#area-nav'),pick=page.locator('[data-login-scope="TEN-NISSAN-HQ"]');
    await ready.or(pick).first().waitFor();
    if(await pick.isVisible()) await pick.click();
    await ready.waitFor();
    const frame=page.frameLocator('iframe[data-native-module="cloud"]');
    const open=async id=>assert(await page.evaluate(id=>DApp.openPage(id),id));
    const preTab=()=>frame.locator('.record-type-tabs').getByRole('button',{name:'预外呼',exact:true});
    const showCdr=async()=>{
      await open('PAGE-2208');
      await preTab().click();
      await frame.getByRole('columnheader',{name:/是否转 AI/}).waitFor();
    };
    const rerender=async()=>{
      await frame.locator('.record-type-tabs').getByRole('button',{name:'全部',exact:true}).click();
      await preTab().click();
    };
    const callId=key=>'QA-HANDOFF-CDR-'+key;
    const taskId=key=>'QA-HANDOFF-TASK-'+key;
    const badge=key=>frame.locator('.cloud-record-list-shell [data-predictive-ai-call-id="'+callId(key)+'"]');
    const detail=key=>frame.locator('#cloud-call-detail [data-predictive-ai-call-id="'+callId(key)+'"]');
    const value=async (loc,expected)=>{
      await loc.filter({hasText:new RegExp('^'+expected+'$')}).waitFor();
      assert.equal(await loc.innerText(),expected);
    };
    async function nativeRows(entries){
      await page.evaluate(entries=>{
        const w=document.querySelector('iframe[data-native-module="cloud"]').contentWindow;
        const tenant=DSession.context().scope.id,rows=w.CloudCallData.calls;
        const base=rows.find(x=>x.tenantId===tenant&&x.callType==='预外呼') || rows.find(x=>x.tenantId===tenant);
        if(!base) throw Error('native demo CDR fixture missing');
        for(const {id,task,opts} of entries)rows.push({...base,callId:id,callType:'预外呼',
          contactId:id+'-CONTACT',nurtureTaskId:task,roundId:task+'-01',
          ringingAt:new Date().toISOString(),predictiveCallback:undefined,alictiCdr:null,...opts});
      },entries.map(([key,opts])=>({id:callId(key),task:taskId(key),opts})));
    }
    const openDetail=async key=>{
      await frame.getByRole('button',{name:callId(key),exact:true}).click();
      await detail(key).waitFor();
    };
    const closeDetail=()=>frame.locator('#cloud-call-detail .layer-header').getByRole('button',{name:'关闭'}).click();
    async function callback(key,fields){
      return page.evaluate(async ({id,task,fields})=>{
        const s=await DReview21.ensureState(),c=DSession.context();
        const template=DSkynetConfig.list(DSkynetConfig.read(s),'nurtureTemplates')[0];
        if(!template)throw Error('demo nurture template missing');
        const round=task+'-01';
        const record={id:task,taskId:task,roundId:round,tenant:c.scope.id,brandId:c.scope.tenant.brandId,
          categoryId:template.categoryId,name:task,phone:'13800138000',taskStatus:'待预外呼',requiredMode:'预外呼',
          skynet:{roundId:round,roundNumber:1,nurtureTemplateId:template.id,nurtureTemplateVersion:template.version,
            processing:{method:'预外呼',targetTaskType:'预外呼'}}};
        s.records.push(record);
        const result=DSkynetIntake.applyPredictiveResult(s,c,record,{type:'predictive',taskId:task,roundId:round,
          callId:id,callbackId:'CB-'+id,...fields});
        return {ok:result.ok===true,stage:record.skynet.predictiveHandoff?.stage,stored:s.callRecords.some(x=>x.callId===id)};
      },{id:callId(key),task:taskId(key),fields});
    }
    await showCdr();
    await nativeRows([['LIVE']]);
    await rerender();
    await value(badge('LIVE'),'待确认');
    await openDetail('LIVE');
    await value(detail('LIVE'),'待确认');
    const filter=frame.locator('#recordKeyword');
    await filter.evaluate(el=>{el.value='未提交筛选';});
    assert.deepEqual(await callback('LIVE',{ivrId:1001,ivrName:''}),{ok:true,stage:'admin',stored:true});
    await value(badge('LIVE'),'是');
    await value(detail('LIVE'),'是');
    assert.equal(await filter.inputValue(),'未提交筛选');
    await closeDetail();

    assert.deepEqual(await callback('LATE',{ivrName:'导航进入 AI'}),{ok:true,stage:'admin',stored:true});
    assert.equal((await callback('NO',{ivrId:0,ivrName:''})).ok,true);
    await page.reload();
    await ready.waitFor();
    await showCdr();
    await nativeRows([['LIVE'],['LATE'],['NO'],['QUERY',{alictiCdr:{kind:'predictive',raw:{
      status:43,statusDesc:'双方接听',ivrId:1001,ivrName:'',bridgeTime:1758792125,endTime:1758792159}}}]]);
    await rerender();
    for(const [key,expected] of [['LIVE','是'],['LATE','是'],['NO','否'],['QUERY','待确认']]){
      await value(badge(key),expected);
      await openDetail(key); await value(detail(key),expected); await closeDetail();
    }

    await open('PAGE-21008');
    await frame.getByRole('tab',{name:/待管理员判断/}).click();
    for(const key of ['LIVE','LATE']){
      const pending=frame.locator('[data-task-id="'+taskId(key)+'"]');
      await pending.waitFor();
      assert.match(await pending.innerText(),/未配置 AI 外呼下发条件/);
    }
    assert.equal(await frame.locator('[data-task-id="'+taskId('NO')+'"]').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: same callback joins CDR list, open detail and admin routing; CDR first / callback first / reload, explicit no and query-only pending');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
