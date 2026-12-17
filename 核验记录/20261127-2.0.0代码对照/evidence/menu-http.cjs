'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
const [root]=process.argv.slice(2);
const url=root.startsWith('http:')?root:pathToFileURL(root+'/index.html').href;
const run=async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try {
  for(const account of ['ACC-SUPER-001','ACC-ADMIN-018','ACC-OPS-CHEN','ACC-OPS-108']){
   const c=await b.newContext({viewport:{width:1440,height:940}});
   try {
    await c.route('**/*',r=>(/^(file|blob):/.test(r.request().url())||url.startsWith('http:')&&r.request().url().startsWith(new URL(url).origin+'/'))?r.continue():r.abort());
    const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push({message:e.message,page:p.url().split('#').at(-1)}));
    await p.goto(url);await p.locator('details.demo-login-shortcut > summary').click();await p.locator('#auth-demo-accounts').click();
    await p.locator('[data-fill-account="'+account+'"]').click();await p.locator('#auth-submit').click();
    const ready=p.locator('#area-nav');const candidates=p.locator('[data-login-scope]').filter({visible:true});const nissan=candidates.filter({hasText:'东风日产总部'});const picker=nissan.or(candidates.first()).first();
    await ready.or(picker).first().waitFor();if(await picker.isVisible())await picker.click();await ready.waitFor();
    const facts=await p.evaluate(()=>({scope:DSession.context().scope.id,role:DSession.roleKey(DSession.context()), pages:DNav.pages.filter(x=>x.menu&&DSession.allowed(x.id)).map(x=>[x.id,x.name])}));
    const problems=[];const successes=[];
    for(const [id,label] of facts.pages){
     try {
      const accepted=await p.evaluate(id=>DApp.openPage(id,{initial:true}),id);
      assert(accepted);
      await p.waitForFunction(id=>location.hash==='#'+id,id,{timeout:4000});
      await p.waitForTimeout(90);
      const info=await p.evaluate(()=>{
       const app=document.querySelector('#app');const shown=[...document.querySelectorAll('iframe[data-native-module]')].find(x=>!x.hidden&&x.getClientRects().length);
       if(!app.hidden&&app.innerText.trim())return {type:'local',text:app.innerText.slice(0,230),empty:app.innerText.includes('此页面正在接入原有界面。')};
       if(shown?.contentDocument?.body)return {type:'native',text:shown.contentDocument.body.innerText.slice(0,230)};
       return {type:'missing',text:''};
      });
      if(info.type==='missing'||!info.text.trim()){
       await p.waitForFunction(()=>[...document.querySelectorAll('iframe[data-native-module]')].some(x=>!x.hidden&&x.getClientRects().length&&x.contentDocument?.body?.innerText),null,{timeout:6000});
      }
      if(info.type==='local'&&!info.text.trim()){
       await p.waitForFunction(()=>{const app=document.querySelector('#app');return app.hidden||app.innerText.trim()},null,{timeout:3500});
      }
      if(info.empty)problems.push({id,label,...info});else successes.push(id);
     }catch(e){problems.push({id,label,error:e.message.split('\n')[0]});}
    }
    console.log('CENSUS',JSON.stringify({account,scope:facts.scope,role:facts.role,attempted:facts.pages.length,successes,problems,errors}));
   }catch(e){console.log('CENSUS_ERROR',JSON.stringify({account,error:e.message.split('\n')[0]}));}
   finally{await c.close();}
  }
 }finally{await b.close();}
};run().catch(e=>{console.error(e);process.exitCode=1;});
