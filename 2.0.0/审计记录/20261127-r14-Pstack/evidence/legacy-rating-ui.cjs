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
 const b=await chromium.launch({channel:'chrome',headless:true});
 try {
  const c=await b.newContext(),page=await c.newPage();page.setDefaultTimeout(9000);
  await c.route('**/*',r=>/^(file|blob):/.test(r.request().url())?r.continue():r.abort());
  await login(page,pathToFileURL(base+relative).href,'ACC-ADMIN-018');
  await open(page);
  const semantic=await page.evaluate(()=>{
   const ctx=DSession.context();
   const saved=DIntegrationApplications.save(ctx,{type:'leadRating',id:'qa-legacy-id-only',name:'线索智能评级 Agent',enabled:true});
   if(!saved.ok)throw Error(saved.message);
   return DIntegrationApplications.status(ctx,'leadRating').status;
  });
  await page.reload();await open(page);
  await page.locator('[data-agent-row="leadRating"]').getByRole('button',{name:'评级规则',exact:true}).click();
  const d=page.getByRole('dialog',{name:'线索智能评级 · 评级规则'});
  const text=await d.locator('[data-rating-rules-interface]').innerText();
  const assoc=await d.locator('[data-rating-rules-association]').innerText();
  assert.equal(semantic,'connected'); assert.match(text,/待补全应用配置.*已失效/);assert.match(assoc,/智能体已关联/);
  console.log('LEGACY_RATING',JSON.stringify({semantic,text,assoc}));
  assert.deepEqual(scriptErrors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
