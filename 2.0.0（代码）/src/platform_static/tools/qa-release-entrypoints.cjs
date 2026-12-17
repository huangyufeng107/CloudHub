/**
 * Regress version identity via full-project and unpacked demo URLs.
 * Usage: node tools/qa-release-entrypoints.cjs FULL_2_0_DIR UNPACKED_DEMO_ROOT [r11|r12]
 * Requires Playwright and Chrome. PLAYWRIGHT_MODULE can override the module path.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const [source, demo] = process.argv.slice(2,4).map(value => path.resolve(value));
const release = process.argv[4] || 'r12';
assert.match(release,/^r(?:11|12)$/);
const variants = [{root:source, standalone:false}, {root:demo, standalone:true}];
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.md':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
assert.ok(demo, 'pass both the full 2.0 directory and the unpacked demo root');
for(const v of variants) assert.ok(fs.existsSync(path.join(v.root,'index.html')), v.root);

async function startHttp() {
  const server=http.createServer(async (req,res) => {
    try {
      const parts=decodeURIComponent(new URL(req.url,'http://localhost').pathname).split('/').filter(Boolean);
      const [prefix,...rest]=parts;
      const isDemo=prefix==='portable';
      if (!isDemo && prefix!=='project') throw new Error('unexpected prefix');
      const root=isDemo?demo:source;
      const relative=rest.join('/');
      const file=path.resolve(root,relative);
      if(!file.startsWith(root+path.sep)) throw new Error('path outside selected root');
      const data=await fsp.readFile(file);
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
    } catch {res.writeHead(404).end();}
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return {server, host:'http://127.0.0.1:'+server.address().port};
}

(async()=>{
  const {server,host}=await startHttp();
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:true});
    for(const {root,standalone} of variants) for(const mode of ['file','http']) {
      const ctx=await browser.newContext();
      try {
        await ctx.route('**/*',r=>{
          const url=r.request().url();
          return url.startsWith('file:') || url.startsWith(host+'/') || url.startsWith('blob:') ? r.continue():r.abort();
        });
        const page=await ctx.newPage();
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
        const index=(mode==='file'?pathToFileURL(path.join(root,'index.html')).href:host+(standalone?'/portable/':'/project/')+'index.html');
        await page.goto(index);
        await page.getByRole('heading',{name:/2\.0\.0/}).first().waitFor();
        assert.match(await page.locator('body').innerText(),standalone ? new RegExp(release+'（G3 已确认，S9 已冻结交付）') : new RegExp(release+' · 正式冻结'));
        assert.equal(await page.getByRole('link',{name:'查看原型版本与变更',exact:true}).count(),0);
        if(standalone){
          assert.match(await page.locator('body').innerText(),new RegExp(release+' 正式需求包及测试底稿不随演示包分发'));
          assert.equal(await page.locator('a[href*="需求输出"],a[href$=".zip"]').count(),0);
          await page.getByRole('link',{name:'打开评审原型',exact:true}).click();
          await page.locator('#auth-submit').waitFor();
          await page.goto(index);
        }else{
          if(release==='r12'){
            await page.getByRole('link',{name:'查看 r12 变更、验收和需求清单',exact:true}).click();
            await page.getByRole('link',{name:'下载 r12 冻结需求包',exact:true}).waitFor();
            await page.getByRole('link',{name:'最终核验说明',exact:true}).waitFor();
            await page.goto(index);
          }
          await page.getByRole('link',{name:'查看 r11 资料',exact:true}).click();
          await page.getByRole('complementary',{name:'历史记录阅读说明'}).waitFor();
          assert.match(await page.getByRole('complementary').innerText(),/待批准.*未通过.*不代表当前结论/);
          await page.getByRole('link',{name:'冻结交付清单',exact:true}).waitFor();
          await page.getByRole('link',{name:'最终验证报告',exact:true}).waitFor();
          await page.goto(index);
        }
        const current=page.getByRole('link',{name:/查看当前原型变更对比/}).first();
        assert.match(await current.getAttribute('href'),/index\.html\?view=changes$/);
        await current.click();
        await page.getByRole('tab',{name:'变更对比',selected:true}).waitFor();
        await page.getByText('新增自定义智能体',{exact:false}).first().waitFor();
        assert.ok(await page.locator('#release-rows tr').count()>=62);
        if(standalone) await page.getByText('1.2.0 基准原型保留在完整项目，本演示包不含旧版。',{exact:true}).waitFor();
        await page.goto(index);
        await page.getByRole('link',{name:'历史阶段记录',exact:true}).click();
        await page.getByRole('heading',{name:'历史阶段记录',exact:true}).waitFor();
        await page.locator('[data-version-layout]').waitFor();
        assert.match(await page.locator('.version-notice').innerText(),new RegExp('v2[.]1[.]0 是旧内部标识.*不代表当前 2[.]0[.]0.*'+release+' 正式冻结包','s'));
        assert.match(await page.locator('[data-version-detail]').innerText(),/41 项业务变更/);
        assert.equal(await page.locator('.version-option__badge').innerText(),'归档时版本');
        assert.equal(await page.getByRole('link',{name:'打开此版本工作版',exact:true}).count(),0);
        await page.getByRole('link',{name:'返回 2.0.0 版本首页',exact:true}).click();
        assert.equal(page.url(),index);
        assert.deepEqual(errors,[]);
        console.log('PASS',standalone?'portable':'project',mode);
      } finally {await ctx.close();}
    }
  } finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
