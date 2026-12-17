/* Real browser regression. Synthetic data only; never log the supplied passphrase. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.CLOUD_TEST_URL;
const output = process.env.CLOUD_TEST_OUTPUT;
const checks = [], pageErrors = [];
let browser, agentPage;
const visible = async (page, selector) => page.locator(selector).first().waitFor({state:'visible', timeout:12000});
const click = async (page, action, suffix='') => page.locator(`[data-action="${action}"]${suffix}`).first().click();
const mark = name => {checks.push({id:name,status:'passed'}); console.log('PASS ' + name);};
async function screenshot(page, name) {await page.screenshot({path:path.join(output,name+'.png'),fullPage:true,animations:'disabled'});}
async function login(page, username) {
  await page.goto(base);
  await visible(page,'form[data-form="login"]');
  await page.locator('[name="username"]').fill(username);
  await page.locator('[name="password"]').fill(process.env.CLOUD_DEMO_PASSWORD);
  await page.locator('[data-form="login"] button[type="submit"]').click();
  await visible(page,'[data-action="platform"][data-platform="cloud"]');
  await click(page,'platform','[data-platform="cloud"]');
  await visible(page,'[data-action="tenant"][data-id="t1"]');
  await click(page,'tenant','[data-id="t1"]');
  await visible(page,'.sidebar');
  await visible(page,'[data-action="call-start"]');
}
async function start(page,id) {
  await click(page,'call-start',`[data-id="${id}"]`);
  await visible(page,'[data-confirm="yes"]');
  await page.locator('[data-confirm="yes"]').click();
  await visible(page,'#drawer-root [data-action="call-connect"]');
}
async function api(page, method, endpoint, body) {
  return page.evaluate(async ({method,endpoint,body}) => {
    const response = await fetch('/api'+endpoint,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    return {status:response.status,value:await response.json()};
  },{method,endpoint,body});
}
(async()=>{
  browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  const context = await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'});
  agentPage = await context.newPage();
  agentPage.on('pageerror',e=>pageErrors.push(e.message));
  await agentPage.goto(base);
  await visible(agentPage,'form[data-form="login"]');
  await screenshot(agentPage,'01-login');
  await login(agentPage,'agent');
  assert.equal(await agentPage.locator('.nav [data-route="config"]').count(),0);
  assert.equal(await agentPage.locator('.panel tbody tr').count(),10);
  mark('B01-account-platform-explicit-tenant-and-agent-permissions');
  await screenshot(agentPage,'02-workbench');

  const before = await agentPage.locator('.panel tbody').innerText();
  await agentPage.locator('[name="min_count"]').fill('2');
  await agentPage.locator('[name="max_count"]').fill('1');
  await agentPage.locator('[data-form="pending"] button[type="submit"]').click();
  await visible(agentPage,'.error-banner');
  assert.equal(await agentPage.locator('.panel tbody').innerText(),before);
  assert.equal(await agentPage.locator('[name="min_count"]').inputValue(),'2');
  await click(agentPage,'reset-pending');
  await agentPage.locator('.error-banner').waitFor({state:'detached'});
  await click(agentPage,'pending-page','[data-page="2"]');
  await visible(agentPage,'[data-action="call-start"][data-id="c11"]');
  await click(agentPage,'reset-pending');
  await visible(agentPage,'[data-action="call-start"][data-id="c1"]');
  mark('B02-invalid-range-keeps-input-and-results-pagination-reset');

  // Deterministically exercise BUG-001: type while a successful phase response is delayed.
  let delayedConnect = false;
  await agentPage.route('**/api/calls/*/transition', async route => {
    if (!delayedConnect && route.request().postDataJSON()?.action === 'connect') {
      delayedConnect = true;
      const response = await route.fetch();
      await new Promise(resolve => setTimeout(resolve, 250));
      await route.fulfill({response});
    } else await route.continue();
  });
  await start(agentPage,'c1');
  await click(agentPage,'call-connect');
  await visible(agentPage,'#drawer-root [data-action="call-hangup"]');
  await agentPage.locator('[data-call-value="f_store"]').fill('上海合成体验中心');
  await agentPage.locator('[data-call-meta="note"]').fill('浏览器验证：客户需要下周继续联系');
  await click(agentPage,'picker-open','[data-id="f_series"]');
  await visible(agentPage,'[data-picker-code="1001"]');
  await agentPage.locator('[data-picker-code="1001"]').check();
  await click(agentPage,'picker-close');
  assert.ok(!(await agentPage.locator('[data-interface-control="f_series"]').innerText()).includes('1001'));
  await click(agentPage,'picker-open','[data-id="f_series"]');
  await visible(agentPage,'[data-picker-code="1001"]');
  await agentPage.locator('[data-picker-code="1001"]').check();
  await click(agentPage,'picker-confirm');
  await agentPage.locator('#picker-root .modal').waitFor({state:'detached'});
  assert.ok((await agentPage.locator('[data-interface-control="f_series"]').innerText()).includes('1001'));
  assert.equal(await agentPage.locator('[data-call-value="f_store"]').inputValue(),'上海合成体验中心');
  await click(agentPage,'call-tab','[data-tab="import"]');
  await visible(agentPage,'[data-action="import-series"]');
  assert.ok((await agentPage.locator('#drawer-root').innerText()).includes('导入原门店'));
  await click(agentPage,'call-tab','[data-tab="fill"]');
  assert.equal(await agentPage.locator('[data-call-value="f_store"]').inputValue(),'上海合成体验中心');
  mark('B03-single-picker-cancel-confirm-import-readonly-independent-store');

  await click(agentPage,'drawer-close');
  await click(agentPage,'switch-ai');
  await agentPage.getByText('请先结束当前通话，并保存话后处理结果。',{exact:true}).waitFor();
  await agentPage.reload();
  await visible(agentPage,'[data-call-value="f_store"]');
  assert.equal(await agentPage.locator('[data-call-value="f_store"]').inputValue(),'上海合成体验中心');
  assert.ok((await agentPage.locator('[data-interface-control="f_series"]').innerText()).includes('1001'));
  mark('B04-active-call-leave-protection-and-reload-draft-recovery');
  await screenshot(agentPage,'03-call');
  await click(agentPage,'call-hangup');
  await visible(agentPage,'#drawer-root [data-action="call-save"]:not([disabled])');
  await agentPage.locator('[data-call-meta="handling_result"]').selectOption('continue');
  await click(agentPage,'call-save');
  await agentPage.locator('#drawer-root .drawer').waitFor({state:'detached'});
  const first = (await api(agentPage,'GET','/customers/c1')).value;
  assert.equal(first.customer.followup_count,1);
  assert.equal(first.customer.status,'pending');
  await click(agentPage,'route','[data-route="records"]');
  await visible(agentPage,'[data-action="record-detail"]');
  await click(agentPage,'record-detail');
  await visible(agentPage,'#drawer-title');
  assert.ok((await agentPage.locator('#drawer-root').innerText()).includes('上海合成体验中心'));
  await screenshot(agentPage,'04-history');
  await click(agentPage,'drawer-close');
  mark('B05-continue-saves-once-and-history-snapshot-readable');

  const adminContext = await browser.newContext({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'});
  const admin = await adminContext.newPage(); admin.on('pageerror',e=>pageErrors.push(e.message));
  await login(admin,'admin');
  await click(admin,'route','[data-route="config"]');
  await visible(admin,'[data-action="config-new"]');
  await click(admin,'config-tab','[data-kind="dictionaries"]');
  assert.equal(await admin.locator('[data-action="config-edit"][data-id="dict_mapping"]').count(),0);
  assert.equal(await admin.locator('[data-action="config-edit"][data-id="dict_private_t1"]').count(),1);
  mark('B06-admin-shared-readonly-private-editable');
  await click(admin,'config-tab','[data-kind="fields"]');
  await click(admin,'config-new');
  await visible(admin,'[data-config="label"]');
  await admin.locator('[data-config="label"]').fill('浏览器多行映射');
  await admin.locator('[data-config="field_type"]').selectOption('interface-multiple');
  await admin.locator('[data-config="dictionary_id"]').selectOption('dict_generic');
  await admin.locator('[data-config="use_bindings"]').selectOption('yes');
  await admin.locator('[data-config="source_field_id"]').selectOption('f_series');
  await admin.locator('[data-binding="source_property"][data-index="0"]').fill('code');
  await admin.locator('[data-binding="target_param"][data-index="0"]').fill('series_codes');
  await click(admin,'binding-add');
  await admin.locator('[data-binding="source_property"][data-index="1"]').fill('name');
  await admin.locator('[data-binding="target_param"][data-index="1"]').fill('series_names');
  await screenshot(admin,'05-field-mapping');
  await admin.locator('[form="config-form"]').click();
  await admin.locator('#drawer-root .drawer').waitFor({state:'detached'});
  const customField = (await api(admin,'GET','/fields')).value.items.find(f=>f.label==='浏览器多行映射');
  assert.ok(customField);
  assert.equal(customField.bindings.length,2);
  assert.equal(customField.selection_mode,'multiple');
  mark('B07-field-independent-save-multiple-mode-two-handwritten-mappings');

  await click(admin,'config-new');
  await admin.locator('[data-config="label"]').fill('未提交草稿不生效');
  await click(admin,'drawer-close');
  await visible(admin,'[data-confirm="no"]');
  await admin.locator('[data-confirm="no"]').click();
  assert.equal(await admin.locator('[data-config="label"]').inputValue(),'未提交草稿不生效');
  await admin.reload();
  await visible(admin,'[data-config="label"]');
  assert.equal(await admin.locator('[data-config="label"]').inputValue(),'未提交草稿不生效');
  assert.ok(!(await api(admin,'GET','/fields')).value.items.some(f=>f.label==='未提交草稿不生效'));
  await click(admin,'drawer-close');
  await admin.locator('[data-confirm="yes"]').click();
  await admin.locator('#drawer-root .drawer').waitFor({state:'detached'});
  mark('B08-config-cancel-and-temporary-reload-draft-not-committed');

  await click(admin,'config-tab','[data-kind="fields"]');
  await click(admin,'config-edit','[data-id="f_series"]');
  await admin.locator('[data-config="field_type"]').selectOption('interface-multiple');
  await admin.locator('[form="config-form"]').click();
  await admin.locator('#drawer-root .drawer').waitFor({state:'detached'});
  await click(agentPage,'route','[data-route="workbench"]');
  await visible(agentPage,'[data-action="call-start"][data-id="c3"]');
  await start(agentPage,'c3');
  await click(agentPage,'call-connect');
  await agentPage.locator('[data-call-value="f_store"]').fill('下一通的门店文本');
  await click(agentPage,'picker-open','[data-id="f_series"]');
  await visible(agentPage,'input[type="checkbox"][data-picker-code="1001"]');
  await agentPage.locator('[data-picker-code="1001"]').check();
  await agentPage.locator('[data-picker-code="1002"]').check();
  await click(agentPage,'picker-confirm');
  await agentPage.locator('#picker-root .modal').waitFor({state:'detached'});
  assert.equal(await agentPage.locator('[data-interface-control="f_series"] .selected-value').count(),2);
  await click(agentPage,'call-hangup');
  await agentPage.locator('[data-call-meta="handling_result"]').selectOption('completed');
  await click(agentPage,'call-save');
  await agentPage.locator('#drawer-root .drawer').waitFor({state:'detached'});
  const completed = (await api(agentPage,'GET','/customers/c3')).value;
  assert.equal(completed.customer.status,'completed');
  assert.equal(completed.records[0].values.f_series.length,2);
  mark('B09-next-call-new-multiple-mode-and-completed-customer');

  await click(admin,'config-tab','[data-kind="categories"]');
  await screenshot(admin,'06-configuration');
  await agentPage.setViewportSize({width:1100,height:800});
  await click(agentPage,'route','[data-route="customers"]');
  await visible(agentPage,'[data-action="customer-detail"]');
  assert.ok(await agentPage.locator('.topbar').isVisible());
  await screenshot(agentPage,'07-compact-desktop');
  mark('B10-1100px-desktop-navigation-and-customer-archive');
  assert.deepEqual(pageErrors,[]);
  mark('B11-no-uncaught-browser-exceptions');
  const result={status:'passed',browser:await browser.version(),viewport:'1440x1000 and 1100x800',checks,pageErrors,integrations:'all simulated; no external calls',human_acceptance:'pending'};
  fs.writeFileSync(path.join(output,'result.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
})().catch(async error=>{
  if(agentPage)try{await screenshot(agentPage,'failure');}catch{}
  fs.writeFileSync(path.join(output,'result.json'),JSON.stringify({status:'failed',checks,pageErrors,error:error.message},null,2));
  console.error(error.stack); process.exitCode=1;
}).finally(async()=>{if(browser)await browser.close();});
