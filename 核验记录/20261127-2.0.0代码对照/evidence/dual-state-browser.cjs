'use strict';
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try {
  for(const [kind,root] of [['implementation',process.argv[2]]]){
   const c=await b.newContext();try{
    const url=root.startsWith('http:')?root:pathToFileURL(root+'/index.html').href;
    const p=await c.newPage(),events=[],failures=[];p.on('request',r=>{const url=new URL(r.url());if(url.pathname.startsWith('/api/'))events.push([r.method(),url.pathname]);});p.on('pageerror',e=>failures.push(e.message));
    await c.route('**/*',r=>(/^(file|blob):/.test(r.request().url())||url.startsWith('http:')&&r.request().url().startsWith(new URL(url).origin+'/'))?r.continue():r.abort());
    await p.goto(url);await p.locator('details.demo-login-shortcut > summary').click();await p.locator('#auth-demo-accounts').click();
    await p.locator('[data-fill-account="ACC-ADMIN-018"]').click();await p.locator('#auth-submit').click();
    const ready=p.locator('#area-nav'),pick=p.locator('[data-login-scope="TEN-NISSAN-HQ"]');
    await ready.or(pick).first().waitFor();if(await pick.isVisible())await pick.click();await ready.waitFor();
    assert(await p.evaluate(()=>DApp.openPage('PAGE-21022')));
    const rows=p.locator('[data-custom-agent-row]');
    await p.locator('[data-custom-agent-add]').waitFor();
    const exists=(await rows.allTextContents()).some(text=>text.includes('QA专用后端关联对照'));
    assert.equal(exists,false);
    console.log('ROOT_AGENT_DIRECTORY',JSON.stringify({visible:exists,eventPaths:[...new Set(events.map(x=>x.join(' ')))]}));
    continue;
    const form=p.locator('[data-agent-binding-editor]');await form.waitFor();
    const fields=await form.locator('input,select').evaluateAll(rows=>rows.map(row=>[row.tagName,row.name,row.type]));
    await p.waitForTimeout(450);
    const has=key=>fields.some(row=>row[1]===key);
    assert(has('name'));
    if(kind==='prototype')assert(has('appId')&&has('apiKey')&&has('workspaceId')&&!has('interfaceKey'));
    else assert(!has('appId')&&!has('apiKey')&&!has('workspaceId')&&has('interfaceKey'));
    assert.deepEqual(failures,[]);
    console.log(JSON.stringify({kind,fields,events:[...new Set(events.map(x=>x.join(' ')))]}));
   }finally{await c.close();}
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
