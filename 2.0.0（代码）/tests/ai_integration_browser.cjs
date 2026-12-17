'use strict';
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL(process.env.DEMO_AI_URL);
assert.equal(url.protocol, 'http:');
assert.equal(url.hostname, '127.0.0.1');
assert.ok(process.env.CLOUD_DEMO_PASSWORD);

(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true});
  try {
    const ctx = await browser.newContext({baseURL:url.origin});
    const attemptedExternal = [];
    await ctx.route('**/*', route => {
      const target = new URL(route.request().url());
      if (target.origin === url.origin) return route.continue();
      attemptedExternal.push(target.hostname);
      return route.abort();
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.goto(url.href);
    const click = name => page.getByRole('button', {name, exact:true}).click();
    const shows = async (text, result = false) =>
      page.locator(result ? '#result' : '#notice').filter({hasText:text}).waitFor();
    await page.locator('#password').fill(process.env.CLOUD_DEMO_PASSWORD);
    await click('登录');
    await shows('已加载模拟任务目录。');
    assert.match(await page.locator('#target option').innerText(), /AI 外呼验证任务（模拟）/);
    await click('创建模拟线索');
    await shows('当前状态：待AI外呼', true);
    await page.locator('#fixture').selectOption('unanswered');
    await click('推送本轮');
    await shows('当前状态：等待AI话单', true);
    await click('查询本轮话单');
    await shows('话单未结束');
    await shows('当前轮次：R1', true);
    await click('查询本轮话单');
    await shows('归回 R1｜未接听｜0 秒', true);
    await shows('当前轮次：R2', true);
    await page.locator('#fixture').selectOption('connected');
    await click('推送本轮');
    await click('查询本轮话单');
    await shows('话单未结束');
    await click('查询本轮话单');
    await shows('归回 R2｜已接通｜32 秒', true);
    await shows('当前状态：待下发', true);
    const readPath = '/api/platform/nurture/tasks';
    const one = await page.locator('#records').inputValue();
    const detail = await ctx.request.get(readPath + '/' + one);
    const {task: saved} = await detail.json();
    assert.equal(saved.id, one);
    assert.deepEqual(saved.calls.map(row => [row.round_id,row.duration_seconds]), [['R1',0],['R2',32]]);
    await page.reload();
    await shows('归回 R2｜已接通｜32 秒', true);
    assert.equal(await page.locator('#records').inputValue(), one);
    const two = await browser.newContext({baseURL:url.origin});
    try {
      const setup = await browser.newContext({baseURL:url.origin});
      try {
        const api = setup.request;
        const post = async (path, data) => {
          const response = await api.post(path, {data});
          assert.ok(response.ok(), path + ': ' + response.status());
        };
        await post('/api/login', {username:'super',password:process.env.CLOUD_DEMO_PASSWORD});
        await post('/api/context', {platform:'cloud',tenant_id:'t2'});
        await post('/api/platform/resources/accounts', {username:'ai-browser-t2',
          name:'二店验证管理员', role:'ADMIN', tenant_ids:['t2'],password:process.env.CLOUD_DEMO_PASSWORD});
      } finally { await setup.close(); }
      const pageTwo = await two.newPage();
      await pageTwo.goto(url.href);
      await pageTwo.locator('#username').fill('ai-browser-t2');
      await pageTwo.locator('#password').fill(process.env.CLOUD_DEMO_PASSWORD);
      await pageTwo.getByRole('button',{name:'登录',exact:true}).click();
      await pageTwo.locator('#result').filter({hasText:'本租户暂无模拟线索'}).waitFor();
      assert.equal((await two.request.get(readPath + '/' + one)).status(), 404);
      const created = await two.request.post('/api/platform/nurture/ai-integration/leads', {data:{}});
      assert.equal(created.status(),201);
      const row = await created.json();
      assert.notEqual(row.nurture_task_id, one);
      await pageTwo.getByRole('button',{name:'刷新任务',exact:true}).click();
      await pageTwo.locator('#result').filter({hasText:row.nurture_task_id}).waitFor();
      assert.equal((await ctx.request.get(readPath + '/' + row.nurture_task_id)).status(), 404);
      await click('刷新任务');
      await shows(one, true);
      assert.equal(await page.locator('#records option').count(),1);
      assert.equal(await pageTwo.locator('#records option').count(),1);
    } finally { await two.close(); }
    assert.deepEqual(errors, []);
    assert.deepEqual(attemptedExternal, []);
    console.log('PASS local Chrome catalog → dispatch → pending result → R1 zero-duration → R2 connected → pending delivery; browser reload and both-tenant reads checked');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
