'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const entry=process.env.DCC_ENTRY || pathToFileURL(path.join(__dirname,'../index.html')).href;
const proof=process.env.DCC_SCREENSHOTS;
if(proof)fs.mkdirSync(proof,{recursive:true});
async function capture(page,name){
  if(!proof)return;
  await page.waitForFunction(()=>document.querySelectorAll('.d-toast').length===0);
  await page.screenshot({path:path.join(proof,name+'.png')});
}
async function login(page,account){
  await page.locator('details.demo-login-shortcut > summary').click();
  await page.locator('#auth-demo-accounts').click();
  await page.locator('[data-fill-account="'+account+'"]').click();
  await page.locator('#auth-submit').click();
  const nav=page.locator('#area-nav'),scope=page.locator('[data-login-scope="TEN-NISSAN-HQ"]');
  await nav.or(scope).first().waitFor();
  if(await scope.isVisible())await scope.click();
  await nav.waitFor();
}
async function open(page,id){
  assert.equal(await page.evaluate(pageId=>DApp.openPage(pageId,{menuEntry:true}),id),true);
}
async function initCategory(page){
  await open(page,'PAGE-2006');
  await page.waitForFunction(()=>{
    try{return DModuleHost.currentCatalog().rows.some(row=>row.label==='新线索');}
    catch{return false;}
  });
}
async function templateTest(page){
  await initCategory(page); await open(page,'PAGE-21013');
  await page.locator('[data-config-type-filter]').selectOption({label:'新线索'});
  await page.locator('[data-config-new]').click();
  const popup=page.locator('.skynet-config-popup:visible');
  await popup.locator('input[name=name]').fill('评审：按本轮门店下发');
  const internal=popup.locator('[data-config-delivery-behavior="intent"]');
  await internal.locator('[name=deliveryTargetType]').selectOption('internalTenant');
  await internal.locator('[name=auditEnabled]').selectOption('disabled');
  assert.equal(await popup.locator('[name=deliveryMode]').count(),0);
  assert.match(await internal.innerText(),/下发待确认/);
  await internal.scrollIntoViewIfNeeded(); await capture(page,'template');
  await popup.locator('[data-config-save]').click(); await popup.waitFor({state:'hidden'});
  const row=page.getByRole('row').filter({hasText:'评审：按本轮门店下发'});
  const id=await row.getAttribute('data-config-row');
  assert(id);
  const snapshot=await page.evaluate(id=>DSkynetConfig.current(DSkynetConfig.read(DReview21.state()),'deliveryTemplates',id),id);
  assert.equal(snapshot.dispatchScope,'roundIntentStores');
  assert.equal(snapshot.handlingByKind.intent.auditEnabled,false);
  assert.equal(Object.hasOwn(snapshot.handlingByKind.intent,'deliveryMode'),false);
  console.log('PASS template editor saves new version with no configured quantity');
}
const samples=async page=>page.evaluate(()=>DReview21.state().records.filter(t=>t.sourceApplicationId==='WORKBENCH-DELIVERY-DEMO').map(t=>({
  taskId:t.taskId,id:t.id,delivery:t.skynet.delivery,roundId:t.roundId,status:t.taskStatus,historyCount:t.followupHistory.length
})));
async function workbenchTest(page){
  await open(page,'PAGE-2202');
  const work=page.frameLocator('iframe[data-native-module="cloud"]');
  const queue=work.locator('[data-wb-queue=pendingDelivery]');
  await queue.click();
  await work.locator('[data-wb-generate-delivery-samples]').click();
  await page.waitForFunction(()=>DReview21.state()?.records.some(t=>t.sourceApplicationId==='WORKBENCH-DELIVERY-DEMO'));
  const start=await samples(page);
  const zero=start.find(t=>t.delivery.status==='下发待确认'),review=start.find(t=>t.delivery.status==='待下发');
  assert(zero&&review); assert.equal(zero.delivery.sentAt,undefined);
  await page.reload();await open(page,'PAGE-2202');await queue.click();
  const reopened=await samples(page);
  assert.equal(reopened.length,start.length);
  assert.equal(reopened.find(t=>t.id===zero.id).delivery.enteredAt,zero.delivery.enteredAt);
  await work.locator('[data-wb-select="'+zero.id+'"]').click();
  await work.locator('[data-wb-action="open-delivery"]').click();
  const dialog=work.locator('[data-wb-round-delivery]');
  await dialog.waitFor();
  const choices=dialog.locator('[name=roundStore]');assert.equal(await choices.count(),2);
  await choices.nth(0).check();await choices.nth(1).check();
  await capture(page,'confirm-stores');
  await dialog.locator('[data-wb-confirm-delivery]').click();await dialog.waitFor({state:'hidden'});
  const sent=(await samples(page)).find(t=>t.id===zero.id);
  assert.equal(sent.delivery.status,'已下发');assert.equal(sent.delivery.trigger,'automatic');
  assert.equal(sent.roundId,zero.roundId);assert.equal(sent.historyCount,zero.historyCount);
  assert.equal(sent.delivery.stores.length,2);assert.equal(sent.delivery.targets.length,1);assert(sent.delivery.sentAt);
  const ledger=await page.evaluate(async id=>(await DSkynetDeliveryRecords.nurtureReportRows()).filter(row=>row.taskId===id),zero.taskId);
  assert.equal(ledger.length,1);assert.equal(ledger[0].selectedStores.length,2);assert.equal(ledger[0].status,'awaitingReceipt');
  await queue.click();
  await work.locator('[data-wb-select="'+review.id+'"]').click();await work.locator('[data-wb-action="open-delivery"]').click();
  await dialog.waitFor();assert.equal(await dialog.locator('[name=roundStore]').count(),0);
  assert.match(await dialog.innerText(),/模拟门店 B/);
  await dialog.locator('[data-wb-confirm-delivery]').click();await dialog.waitFor({state:'hidden'});
  const pending=(await samples(page)).find(t=>t.id===review.id);
  assert.equal(pending.delivery.status,'待下发审核');assert.equal(pending.delivery.sentAt,undefined);
  console.log('PASS empty task remains on the original round and resumes to one application with both stores; reviewed task freezes both stores');
  return review.taskId;
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const context=await browser.newContext({viewport:{width:1500,height:940}}),page=await context.newPage();
  const origin=new URL(entry).origin;
  await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    return ['blob:','data:','file:'].includes(u.protocol)||u.origin===origin?route.continue():route.abort();
  });
  const errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(11000);
  try{
    await page.goto(entry);await login(page,'ACC-ADMIN-018');await templateTest(page);
    await page.locator('#logout').click();await login(page,'ACC-OPS-108');
    const id=await workbenchTest(page);
    await page.locator('#logout').click();await login(page,'ACC-ADMIN-018');await open(page,'PAGE-21015');
    const row=page.getByRole('row').filter({hasText:id});await row.locator('[data-review-open]').click();
    const approval=page.getByRole('dialog').last();await approval.waitFor();assert.match(await approval.innerText(),/模拟门店 B/);
    await capture(page,'review');await approval.locator('[data-review-approve]').click();
    await page.waitForFunction(id=>DReview21.state().records.find(task=>task.taskId===id)?.skynet?.delivery?.status==='已下发',id);
    const sent=(await samples(page)).find(task=>task.taskId===id);
    assert.equal(sent.delivery.stores.length,2);assert.equal(sent.delivery.targets.length,1);assert.equal(sent.delivery.review.status,'approved');
    assert.deepEqual(errors,[]);
    console.log('PASS admin approved the frozen store set and registered one receiver with two store details');
  }catch(error){
    console.error('Live page:',await page.title(),await page.evaluate(()=>window.DApp?.currentPage?.()));
    console.error('Page errors:',errors, 'Main text:',(await page.locator('body').innerText()).slice(-900));
    for(const f of page.frames().filter(f=>f!==page.mainFrame()))console.error('Frame text:',(await f.locator('body').innerText().catch(()=>'' )).slice(-900));
    throw error;
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
