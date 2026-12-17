const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {chromium} = require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
const {createServer} = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const base = process.argv[2];
const relative = '/index.html';
const tenant = 'TEN-NISSAN-HQ', branch = 'TEN-NISSAN-SH';
const slots = {
  scriptRecommendation:'智能话术推荐', storeRecommendation:'门店智能推荐',
  formFilling:'智能填单', callAnalysis:'通话分析', qualityInspection:'智能质检'
};
const scriptErrors = [];
const sourceKey = 'system-dependencies-v1';
async function login(page, url, account) {
  page.on('pageerror', error=>scriptErrors.push(error.message));
  await page.goto(url);
  await page.locator('details.demo-login-shortcut > summary').click();
  await page.locator('#auth-demo-accounts').click();
  await page.locator('[data-fill-account="'+account+'"]').click();
  await page.locator('#auth-submit').click();
  const ready = page.locator('#area-nav [data-area]').first();
  const pick = page.locator('[data-login-scope="'+tenant+'"]');
  await ready.or(pick).first().waitFor({state:'visible'});
  if(await pick.isVisible()) await pick.click();
  await ready.waitFor();
  assert.equal(await page.evaluate(()=>DSession.context().scope.id),tenant);
}
async function open(page) {
  await page.locator('#area-nav').getByRole('button',{name:'系统管理',exact:true}).click();
  const group=page.locator('[data-nav-group="系统管理|接入配置"]');
  if(await group.getAttribute('aria-expanded')==='false') await group.click();
  await page.locator('#main-nav [data-page="PAGE-21022"]').click();
  await page.getByRole('heading',{name:'智能体关联',exact:true}).waitFor();
}
const row=(page,slot)=>page.locator('[data-agent-row="'+slot+'"]');
const storeStatus=(page,key)=>page.evaluate(key=>DIntegrationApplications.status(DSession.context(),key),key);
async function form(page,slot) {
  await row(page,slot).getByRole('button').click();
  const dialog=page.getByRole('dialog',{name:'配置'+slots[slot]});
  await dialog.waitFor({state:'visible'});
  return dialog;
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const ctx=await browser.newContext(),page=await ctx.newPage();
    page.setDefaultTimeout(12000);
    await ctx.route('**/*',r=>/^(file|blob):/.test(r.request().url())?r.continue():r.abort());
    await login(page,pathToFileURL(base+relative).href,'ACC-ADMIN-018');
    await open(page);
    const dialog=await form(page,'scriptRecommendation');
    assert.equal(await dialog.locator('[name=apiKey]').getAttribute('type'),'password');
    assert.equal(await dialog.locator('[name=interfaceKey]').count(),0);
    const doSave = async d=>{await d.getByRole('button',{name:'保存',exact:true}).click();await d.waitFor({state:'hidden'});};
    await dialog.locator('[name=appId]').fill('DEMO-APP-TEST');
    await dialog.locator('[name=apiKey]').fill('dummy-test-key-never-real');
    await dialog.locator('[name=workspaceId]').fill('ws-test');
    await doSave(dialog);
    assert.equal((await storeStatus(page,'scriptRecommendation')).application.workspaceId,'ws-test');
    const edit=await form(page,'scriptRecommendation');
    assert.equal(await edit.locator('[name=appId]').inputValue(),'DEMO-APP-TEST');
    assert.equal(await edit.locator('[name=workspaceId]').inputValue(),'ws-test');
    assert.equal(await edit.locator('[name=apiKey]').inputValue(),'');
    await edit.locator('[name=workspaceId]').fill('');
    await doSave(edit);
    await page.locator('[data-custom-agent-add]').click();
    const c=page.getByRole('dialog',{name:'新增自定义智能体'});
    await c.locator('[name=name]').fill('合成测试智能体');
    await c.locator('[name=appId]').fill('APP-CUSTOM-TEST');
    await c.locator('[name=apiKey]').fill('dummy-test-key-never-real');
    await doSave(c);
    await page.getByRole('button',{name:'编辑合成测试智能体'}).click();
    const ce=page.getByRole('dialog',{name:'编辑自定义智能体'});
    assert.equal(await ce.locator('[name=appId]').inputValue(),'APP-CUSTOM-TEST');
    assert.equal(await ce.locator('[name=workspaceId]').inputValue(),'');
    assert.equal(await ce.locator('[name=apiKey]').inputValue(),'');
    assert.equal(await page.evaluate(()=>Object.values(localStorage).some(v=>v.includes('dummy-test-key-never-real'))),false);
    await ce.getByRole('button',{name:'取消',exact:true}).click();
    const unlink=await form(page,'scriptRecommendation');
    await unlink.getByRole('button',{name:'解除关联',exact:true}).click();
    await page.getByRole('dialog',{name:'解除智能体关联'}).getByRole('button',{name:'确认解除'}).click();
    await unlink.waitFor({state:'hidden'});
    assert.equal((await storeStatus(page,'scriptRecommendation')).status,'unconnected');
    assert.deepEqual(scriptErrors,[]);
    console.log('PASS both agent editors; form save and reopen, mask and no plaintext in browser storage');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
