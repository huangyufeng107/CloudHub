'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
(async()=>{
 const [project,portable,site]=process.argv.slice(2);
 const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const c=await browser.newContext();await c.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());const p=await c.newPage();
 for(const [root,kind] of [[project,'工作目录'],[portable,'GitLab ZIP'],[site,'GitHub 静态目录']]){
   await p.goto(pathToFileURL(root+'/index.html').href);
   const label=await p.locator('body').innerText();
   assert.match(label,kind==='工作目录'?/r14 · 正式冻结/:/当前.*r12|r12.*G3/);
   console.log(kind,JSON.stringify(label.split('\n').map(x=>x.trim()).filter(x=>/r1[234].*冻结|r12.*正式需求包/.test(x)).slice(0,3)));
 }
 await p.goto(pathToFileURL(project+'/评审原型/version-history.html').href);
 const n=await p.locator('.version-notice').innerText();assert.match(n,/当前需求以 r12/);console.log('历史说明',n);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
