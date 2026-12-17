/* Real Google Chrome regression for the independent 2.2.0 platform.
 * No fake DOM, fabricated responses, or browser business database.
 * The concurrent-draft case gates one genuinely fetched transition response.
 * Fixture setup is explicit, same-origin, persisted API setup; all tested flows
 * are driven through actual rendered controls and their actual HTTP responses.
 */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const base=process.env.CLOUD_TEST_URL,output=process.env.CLOUD_TEST_OUTPUT;
const requestedCases=(process.env.CLOUD_TEST_CASES||process.env.CLOUD_TEST_ONLY||'').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean);
if(!base||!output||!process.env.CLOUD_DEMO_PASSWORD)throw new Error('Use platform_browser_runner.py with its isolated server and in-memory passphrase');
const secrets=new Set([process.env.CLOUD_DEMO_PASSWORD]);
const scrub=value=>{let text=String(value??'');for(const secret of secrets)if(secret)text=text.split(secret).join('[REDACTED]');return text;};
const clean=value=>JSON.parse(JSON.stringify(value,(_k,v)=>typeof v==='string'?scrub(v):v));
const tests=[],results=[],contexts=[],pageErrors=[],consoleErrors=[],serverErrors=[],externalRequests=[],network=[];
const pages={},boots={},data={};
let browser,currentPage,currentTest=null,closing=false;
const now=()=>new Date().toISOString();
// Attach the rejection handler immediately, then still await/rethrow at the owning step.
// A missing control must produce a captured test failure, not crash Node first.
function tracked(promise){promise.catch(()=>{});return promise;}
const waitResponse=(page,predicate,options={})=>tracked(page.waitForResponse(predicate,{timeout:20000,...options}));
function log(message,details){const entry={at:now(),message:scrub(message),...(details===undefined?{}:{details:clean(details)})};if(currentTest)currentTest.logs.push(entry);console.log(scrub(message));}
function add(id,name,fn,deps=[]){tests.push({id,name,fn,deps});}
const loc=(page,selector)=>page.locator(selector).first();
const visible=async(page,selector)=>loc(page,selector).waitFor({state:'visible',timeout:15000});
const hidden=async(page,selector)=>loc(page,selector).waitFor({state:'hidden',timeout:15000});
const click=async(page,action,attrs='',root='')=>loc(page,`${root} [data-action="${action}"]${attrs}`.trim()).click();
const formSubmit=async(page,key,root='')=>loc(page,`${root} form[data-form="${key}"] button[type="submit"],${root} button[form="${key==='p-resource-save'?'p-resource-form':key==='p-task-save'?'p-task-form':key==='p-dcc-import'?'dcc-import-form':key==='p-dcc-operation'?'dcc-operation-form':key==='p-dcc-settings'?'dcc-settings-form':'NONE'}"][type="submit"]`.trim()).click();
const use=page=>(currentPage=page,page);
async function shot(page,name){await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));if(!/-failure$|^fatal-|^interrupted$/.test(name))await page.locator('.toast').last().waitFor({state:'hidden',timeout:8000});const relative=path.join('screenshots',name+'.png');
await page.screenshot({path:path.join(output,relative),fullPage:true,animations:'disabled',mask:[page.locator('input[type="password"]')]});if(currentTest)currentTest.screenshots.push(relative);return relative;}
async function api(page,method,endpoint,body){const reply=await page.evaluate(async({method,endpoint,body})=>{const r=await fetch('/api'+endpoint,{method,headers:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:r.status,value:await r.json()};},{method,endpoint,body});assert(reply.status>=200&&reply.status<300,`${method} ${endpoint}: ${reply.status} ${reply.value?.error?.message||''}`);return reply.value;}
async function responseFor(page,suffix,method,trigger){const promise=waitResponse(page,r=>new URL(r.url()).pathname.endsWith(suffix)&&r.request().method()===method,{timeout:20000});
await trigger();const response=await promise;assert(response.status()>=200&&response.status()<300,`${method} ${suffix}: ${response.status()}`);return response.json();}
async function confirm(page){await visible(page,'[data-confirm="yes"]');
await loc(page,'[data-confirm="yes"]').click();
await hidden(page,'#confirm-root .modal-overlay');}
async function closeLayers(page){for(const[root,action]of [['#dcc-root','p-dcc-close'],['#platform-root','p-close'],['#drawer-root','drawer-close']]){if(await page.locator(root+' .drawer').isVisible()){await click(page,action,'',root);if(await page.locator('[data-confirm="yes"]').isVisible())await confirm(page);
await hidden(page,root+' .drawer');}}}
async function settled(page){await page.waitForFunction(()=>!document.querySelector('#page .page-progress,#page .loading-row'),{},{timeout:15000});}
async function navigate(page,key){use(page);const button=page.locator(`.nav [data-action="route"][data-route="${key}"]`);assert.equal(await button.count(),1,`navigation ${key} must be present exactly once`);if(!await button.isVisible()){const group=button.locator('xpath=ancestor::div[contains(@class,"nav-group")]').first();const trigger=group.locator('button.nav-group-title').first();assert.equal(await trigger.getAttribute('aria-expanded'),'false');
await trigger.click();}await button.click();
await visible(page,`#page[data-route-key="${key}"]`);
await settled(page);assert.equal(await page.locator('#page .error-banner').count(),0,`route ${key} rendered an API error`);assert(!/undefined|\[object Object\]/.test(await page.locator('#page').innerText()),`route ${key} contains an unrendered value`);}
const leaves=nodes=>nodes.flatMap(node=>node.children?.length?leaves(node.children):[node.key]);
async function createPage(name){const context=await browser.newContext({viewport:{width:1280,height:900},timezoneId:'Asia/Shanghai',acceptDownloads:true});contexts.push(context);const page=await context.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(20000);page.on('pageerror',error=>pageErrors.push({page:name,test:currentTest?.id,message:scrub(error.message)}));page.on('console',message=>{if(message.type()==='error')consoleErrors.push({page:name,test:currentTest?.id,message:scrub(message.text()),location:clean(message.location())});});page.on('request',request=>{if(!request.url().startsWith(base)&&!request.url().startsWith('data:')&&!request.url().startsWith('blob:'))externalRequests.push({page:name,url:scrub(request.url())});});page.on('response',response=>{if(response.url().startsWith(base)){const item={page:name,test:currentTest?.id,method:response.request().method(),path:new URL(response.url()).pathname,status:response.status()};network.push(item);if(response.status()>=500)serverErrors.push(item);}});pages[name]=page;return page;}
async function login(page,username,password=process.env.CLOUD_DEMO_PASSWORD,tenant='t1'){use(page);
await page.goto(base);
await visible(page,'form[data-form="login"]');
await page.locator('[name="username"]').fill(username);
await page.locator('[name="password"]').fill(password);
await page.locator('form[data-form="login"] button[type="submit"]').click();
await visible(page,'[data-action="platform"][data-platform="cloud"]');
await click(page,'platform','[data-platform="cloud"]');
await visible(page,`[data-action="tenant"][data-id="${tenant}"]`);
await click(page,'tenant',`[data-id="${tenant}"]`);
await visible(page,'.sidebar');
await settled(page);return api(page,'GET','/platform/bootstrap');}
async function pfill(page,key,value,root='#platform-root'){const control=page.locator(`${root} [data-p-field="${key}"]`);if(await control.evaluate(n=>n.tagName==='SELECT'))await control.selectOption(String(value));else if(await control.getAttribute('type')==='checkbox')await control.setChecked(!!value);else await control.fill(String(value));}
async function configSave(page){const pending=waitResponse(page,r=>/\/api\/(fields|categories)$/.test(new URL(r.url()).pathname)&&r.request().method()==='POST');
await page.locator('button[form="config-form"]').click();const response=await pending;assert(response.status()<300);const value=await response.json();
await hidden(page,'#drawer-root .drawer');return value;}
async function createTask(page,name,source='manual',minimum=1){await navigate(page,'predictive-tasks');
await click(page,'p-task-new','[data-type="predictive"]');
await visible(page,'form[data-form="p-task-save"]');assert.equal(await page.locator('#platform-root [data-p-field="min_available_agents"]').inputValue(),'10','original minimum-available default must be 10');for(const[k,v]of Object.entries({name,category_id:'cat_simple',group_id:boots.SUPER.lookups['outbound-groups'][0].id,number_pool_id:boots.SUPER.lookups['number-pools'][0].id,import_source:source,min_available_agents:minimum}))await pfill(page,k,v);const value=await responseFor(page,'/api/platform/tasks','POST',()=>page.locator('button[form="p-task-form"].primary').click());
await visible(page,'#platform-modal-title');
await visible(page,'#platform-root [data-action="p-dcc-open"]');assert.equal(value.dcc_managed,true);return value;}
async function dccOpen(page,task,tab='customers'){await closeLayers(page);
await navigate(page,'predictive-tasks');
await click(page,'p-task-detail',`[data-id="${task.id}"]`);
await visible(page,'#platform-root [data-action="p-dcc-open"]');
await click(page,'p-dcc-open',`[data-tab="${tab}"]`,'#platform-root');
await visible(page,'#dcc-root form[data-form="p-dcc-filter"]');
await hidden(page,'#dcc-root .page-progress');}
async function dccRecord(page,record){await click(page,'p-dcc-record',`[data-id="${record.id}"]`,'#dcc-root');
await visible(page,'#dcc-root [data-action="p-dcc-back"]');const actual=await api(page,'GET',`/platform/tasks/${record.task_id}/dcc-records/${encodeURIComponent(record.id)}`);const rendered=await page.locator('#dcc-root [data-operation]:not([disabled])').evaluateAll(nodes=>nodes.map(n=>n.dataset.operation));assert.deepEqual([...rendered].sort(),[...actual.allowed_actions].sort(),'operation buttons must exactly match server allowed_actions');return actual;}
async function dccAction(page,task,record,operation,values={},checks=[]){await click(page,'p-dcc-action-open',`[data-id="${record.id}"][data-operation="${operation}"]`,'#dcc-root');
await visible(page,'form[data-form="p-dcc-operation"]');for(const[key,value]of Object.entries(values)){const control=page.locator(`#dcc-root [data-dcc-action-value="${key}"]`);if(await control.evaluate(n=>n.tagName==='SELECT'))await control.selectOption(String(value));else await control.fill(String(value));}for(const key of checks)await page.locator(`#dcc-root [data-dcc-action-value="${key}"]`).check();const suffix=operation==='evaluate'?`/api/platform/tasks/${task.id}/dcc-evaluate`:`/api/platform/tasks/${task.id}/dcc-records/${encodeURIComponent(record.id)}/${operation}`;const promise=waitResponse(page,r=>new URL(r.url()).pathname===suffix&&r.request().method()==='POST');
await page.locator('button[form="dcc-operation-form"]').click();
await confirm(page);const response=await promise;assert(response.status()<300,`DCC ${operation} returned ${response.status()}`);const value=await response.json();
await hidden(page,'#dcc-root .page-progress');return value;}
async function dccFailure(page,task,record,event,reason='bad tel'){return dccAction(page,task,record,'result',{kind:'no_cdr_failure',event_id:event,customer_answered:'false',agent_answered:'false',finish_retry_flag:'1',failure_reason:reason},['evidence_trusted']);}
async function rowFill(page,index,key,value){await page.locator(`#dcc-root [data-dcc-row="${index}"][data-key="${key}"]`).fill(String(value));}
async function dccCommit(page,task,source){const promise=waitResponse(page,r=>new URL(r.url()).pathname===`/api/platform/tasks/${task.id}/import-${source}`&&r.request().method()==='POST');
await page.locator('button[form="dcc-import-form"]').click();
await confirm(page);const response=await promise;assert(response.status()<300,`DCC import ${response.status()}`);const value=await response.json();
await page.locator('#dcc-root').getByText(/已本地入库/).first().waitFor();return value;}
function test(id,name,fn,deps=[]){add(id,name,fn,deps);}

test('B01','four real account logins and role-cropped navigation',async()=>{for(const[role,username]of Object.entries({SUPER:'super',ADMIN:'admin',OPERATOR:'operator',AGENT:'agent'})){const page=await createPage(role);boots[role]=await login(page,username);const expected=leaves(boots[role].navigation);assert.deepEqual((await page.locator('.nav [data-action="route"]').evaluateAll(nodes=>nodes.map(n=>n.dataset.route))).sort(),expected.sort());if(role==='AGENT'){assert(expected.includes('seat-workbench'));assert(!expected.includes('accounts'));assert(!expected.includes('predictive-tasks'));
await shot(page,'role-agent-cropped');}if(role==='OPERATOR'){assert(expected.includes('predictive-tasks'));assert(!expected.includes('accounts'));
await shot(page,'role-operator-cropped');}if(role==='SUPER'){assert(expected.includes('application-access'));assert.equal(boots[role].navigation.length,8);while(await page.locator('.nav-group-title[aria-expanded="true"]').count())await page.locator('.nav-group-title[aria-expanded="true"]').first().click();
await shot(page,'full-eight-navigation-home');}log('Authenticated role '+role+' with '+expected.length+' authorized leaf routes');}});

test('B02','all 31 defined leaf routes open through real navigation controls',async()=>{const expected=['home','seat-workbench','customer-directory','customer-tasks','business-categories','predictive-tasks','ivr-tasks','inbound-service','cloud-call-records','cloud-overview-report','cloud-lead-report','cloud-customer-report','cloud-outbound-report','cloud-agent-report','cloud-inbound-report','cloud-skill-report','accounts','tenants','agent-maintenance','skill-mappings','outbound-group-management','queue-management','sync-records','numbers','number-pools','extensions','time-conditions','alicti-accounts','application-access','event-callbacks','audit'];const visited=[];for(const key of expected){const role=Object.keys(boots).find(role=>leaves(boots[role].navigation).includes(key));assert(role,'No authorized role for '+key);
await navigate(pages[role],key);visited.push({key,role});}assert.equal(new Set(visited.map(v=>v.key)).size,31);data.visited=visited;log('Opened all 31 union leaf routes',visited);},['B01']);

test('B03','skill create edit toggle delete persist through rendered registry form',async()=>{const page=use(pages.SUPER);
await navigate(page,'skill-mappings');
await click(page,'p-resource-new','[data-kind="skills"]');
await pfill(page,'name','Chrome回归技能');
await pfill(page,'code','CHROME_SKILL');const created=await responseFor(page,'/api/platform/resources/skills','POST',()=>page.locator('button[form="p-resource-form"]').click());
await hidden(page,'#platform-root .drawer');
await click(page,'p-resource-edit',`[data-kind="skills"][data-id="${created.id}"]`);
await pfill(page,'name','Chrome回归技能已编辑');
await responseFor(page,`/api/platform/resources/skills/${created.id}`,'PUT',()=>page.locator('button[form="p-resource-form"]').click());
await hidden(page,'#platform-root .drawer');
await responseFor(page,`/api/platform/resources/skills/${created.id}`,'PUT',async()=>{await click(page,'p-resource-toggle',`[data-id="${created.id}"]`);
await confirm(page);});assert.equal((await api(page,'GET','/platform/resources/skills/'+created.id)).enabled,false);
await responseFor(page,`/api/platform/resources/skills/${created.id}`,'DELETE',async()=>{await click(page,'p-resource-delete',`[data-id="${created.id}"]`);
await confirm(page);});
await page.locator(`[data-action="p-resource-delete"][data-id="${created.id}"]`).waitFor({state:'detached'});assert(!(await api(page,'GET','/platform/resources/skills?q=Chrome')).items.some(r=>r.id===created.id));},['B01']);

test('B04','mobile reuse requires confirmation and preserves original credentials',async()=>{const page=use(pages.SUPER),password=crypto.randomBytes(24).toString('base64url');secrets.add(password);const username='chrome_reuse_'+crypto.randomBytes(4).toString('hex');
await navigate(page,'accounts');
await click(page,'p-resource-new','[data-kind="accounts"]');for(const[k,v]of Object.entries({username,name:'Chrome原始账号',mobile:'13977770001',password}))await pfill(page,k,v);
await page.locator('[data-membership="include"][data-tenant="t2"]').check();
await page.locator('[data-membership="role"][data-tenant="t2"]').selectOption('OPERATOR');const original=await responseFor(page,'/api/platform/resources/accounts','POST',()=>page.locator('button[form="p-resource-form"]').click());
await hidden(page,'#platform-root .drawer');
await click(page,'p-resource-new','[data-kind="accounts"]');
await pfill(page,'mobile','13977770001');
await click(page,'p-account-lookup');
await visible(page,'[data-action="p-account-reuse"]');
await click(page,'p-account-reuse');
await confirm(page);assert.equal(await page.locator('[data-p-field="username"]').inputValue(),username);assert(await page.locator('[data-p-field="username"]').isDisabled());
await page.locator('[data-membership="include"][data-tenant="t1"]').check();
await page.locator('[data-membership="role"][data-tenant="t1"]').selectOption('OPERATOR');
await responseFor(page,'/api/platform/resources/accounts','POST',()=>page.locator('button[form="p-resource-form"]').click());
await hidden(page,'#platform-root .drawer');const fresh=await api(page,'GET','/platform/resources/accounts/'+original.id);assert.equal(fresh.username,username);assert.equal(fresh.name,'Chrome原始账号');assert(fresh.tenant_ids.includes('t1')&&fresh.tenant_ids.includes('t2'));const reused=await createPage('REUSED');const session=await login(reused,username,password,'t1');assert.equal(session.session.user.role,'OPERATOR');log('Original randomly supplied passphrase still authenticates the reused membership; credential omitted');},['B01']);

test('B05','date datetime ordinary multiselect fields and category saved by config UI',async()=>{const page=use(pages.ADMIN);
await navigate(page,'business-categories');
await click(page,'config-tab','[data-kind="fields"]');data.fields={};for(const[kind,label]of [['date','Chrome日期'],['datetime','Chrome日期时间'],['multiselect','Chrome普通多选']]){await click(page,'config-new');
await page.locator('[data-config="label"]').fill(label);
await page.locator('[data-config="business_key"]').fill('chrome_'+kind);
await page.locator('[data-config="field_type"]').selectOption(kind);if(kind==='multiselect')await page.locator('[data-config="options"]').fill('甲\n乙');const created=await configSave(page);assert.equal(created.kind,kind);data.fields[kind]=created.id;}await click(page,'config-tab','[data-kind="categories"]');
await click(page,'config-new');
await page.locator('[data-config="name"]').fill('Chrome混合业务');
await page.locator('[data-config="code"]').fill('CHROME_MIXED');for(const id of ['f_series','f_store',...Object.values(data.fields)]){await page.locator('#add-field').selectOption(id);
await click(page,'ref-add');}data.category=await configSave(page);assert.equal(data.category.refs.length,5);},['B01']);

test('B06','CSV invalid rows need explicit partial acknowledgement then manual assignment',async()=>{const page=use(pages.SUPER);
await page.reload();
await visible(page,'.sidebar');
await navigate(page,'customer-tasks');
await click(page,'p-import-open');
await pfill(page,'filename','Chrome错误行导入.csv');
await pfill(page,'category_id',data.category.id);
await pfill(page,'csv_text','姓名,手机号,线索编码,车系编码,车系名称,计划到店门店\nChrome人工一,13866660001,CHROME-1,0,false,原始门店\nChrome人工二,13866660002,CHROME-2,0,false,原始门店\nChrome错误行,bad,CHROME-BAD,0,false,原始门店');const preview=await responseFor(page,'/api/platform/import/preview','POST',()=>page.locator('form[data-form="p-import-preview"] button[type="submit"]').click());assert.equal(preview.valid_count,2);assert.equal(preview.error_count,1);assert(await page.locator('[data-action="p-import-commit"]').isDisabled());
await shot(page,'csv-preview-invalid-row-explicit-confirmation');
await page.locator('[data-import-partial]').check();const promise=waitResponse(page,r=>/\/import\/[^/]+\/commit$/.test(new URL(r.url()).pathname)&&r.request().method()==='POST');
await click(page,'p-import-commit');
await confirm(page);const response=await promise;assert(response.status()<300);const imported=await response.json();assert.equal(imported.imported_count,2);data.batch=await api(page,'GET','/platform/batches/'+imported.batch.id);
await visible(page,'[data-batch-all]');
await page.locator('[data-batch-all]').check();
await page.locator('[data-assign="mode"]').selectOption('manual');
await page.locator('form[data-form="p-batch-assign"] [name="agent_id"]').selectOption(boots.SUPER.lookups.agents[0].id);const assigned=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/assign')&&r.request().method()==='POST');
await page.locator('button[form="p-assign-form"][type="submit"]').click();
await confirm(page);assert.equal((await (await assigned).json()).assigned_count,2);data.manual=(await api(page,'GET','/platform/batches/'+data.batch.batch.id)).items.find(r=>r.phone==='13866660001');assert.equal(data.manual.imported.series_code,'0');assert.equal(data.manual.imported.series_name,'false');
await closeLayers(page);},['B05']);

test('B07','agent UI online manual dial query cancel/confirm and concurrent draft preservation',async()=>{const page=use(pages.AGENT);
await navigate(page,'seat-workbench');const seat=boots.AGENT.lookups.agents.find(r=>r.user_id==='agent')||boots.SUPER.lookups.agents[0];const presence=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/presence')&&r.request().method()==='POST');
await click(page,'p-presence',`[data-id="${seat.id}"][data-seat-action="online"]`);assert((await presence).status()<300);
await page.getByText('坐席状态已更新（本地模拟）',{exact:true}).waitFor();
await page.locator('form[data-form="pending"] [name="name"]').fill('Chrome人工一');const pendingList=await responseFor(page,'/api/customers','GET',()=>page.locator('form[data-form="pending"] button[type="submit"]').click());assert(pendingList.items.some(row=>row.id===data.manual.id),'rendered pending filter must return the assigned source customer');assert.equal(await page.locator('form[data-form="pending"] [name="name"]').inputValue(),'Chrome人工一');
await visible(page,`[data-action="call-start"][data-id="${data.manual.id}"]`);const started=waitResponse(page,r=>new URL(r.url()).pathname==='/api/calls'&&r.request().method()==='POST');
await click(page,'call-start',`[data-id="${data.manual.id}"]`);
await confirm(page);const call=await(await started).json();data.callId=call.id;
await visible(page,'#drawer-root [data-action="call-connect"]');let release,backendDone;const gate=new Promise(resolve=>release=resolve),backend=new Promise(resolve=>backendDone=resolve);
await page.route('**/api/calls/*/transition',async route=>{if(route.request().postDataJSON()?.action==='connect'){const response=await route.fetch();backendDone();
await gate;
await route.fulfill({response});}else await route.continue();});try{await click(page,'call-connect','','#drawer-root');
await backend;
await page.locator('[data-call-value="f_store"]').fill('Chrome新门店不被旧响应覆盖');
await page.locator('[data-call-meta="note"]').fill('Chrome并发草稿备注');
await page.locator(`[data-call-value="${data.fields.date}"]`).fill('2026-12-01');
await page.locator(`[data-call-value="${data.fields.datetime}"]`).fill('2026-12-01T10:15:16');
await page.locator(`[data-call-multi="${data.fields.multiselect}"][value="甲"]`).check();release();
await page.locator('#drawer-root .call-state').getByText('通话中',{exact:true}).waitFor();assert.equal(await page.locator('[data-call-meta="note"]').inputValue(),'Chrome并发草稿备注');}finally{release?.();
await page.unroute('**/api/calls/*/transition');}await click(page,'picker-open','[data-id="f_series"]');
await visible(page,'[data-picker-code="1001"]');
await page.locator('[data-picker-code="1001"]').check();
await click(page,'picker-close');assert(!(await page.locator('[data-interface-control="f_series"]').innerText()).includes('1001'));
await click(page,'picker-open','[data-id="f_series"]');
await visible(page,'[data-picker-code="1001"]');
await page.locator('[data-picker-code="1001"]').check();
await click(page,'picker-confirm');
await hidden(page,'#picker-root .modal');assert((await page.locator('[data-interface-control="f_series"]').innerText()).includes('1001'));const current=await api(page,'GET','/calls/'+data.callId);assert.equal(current.draft.values[data.fields.date],'2026-12-01');assert.equal(current.draft.values[data.fields.datetime],'2026-12-01T10:15:16');assert.deepEqual(current.draft.values[data.fields.multiselect],['甲']);assert.equal(current.draft.note,'Chrome并发草稿备注');
await page.reload();
await visible(page,'[data-call-meta="note"]');assert.equal(await page.locator('[data-call-meta="note"]').inputValue(),'Chrome并发草稿备注');
await shot(page,'seat-connected-real-browser-draft');},['B06']);

test('B08','hangup after-call form save persists exactly once with new field types',async()=>{const page=use(pages.AGENT);
await click(page,'call-hangup','','#drawer-root');
await visible(page,'#drawer-root [data-action="call-save"]:not([disabled])');
await page.locator('[data-call-meta="handling_result"]').selectOption('completed');
await page.locator('[data-call-meta="note"]').scrollIntoViewIfNeeded();
await shot(page,'seat-after-call-processing');const saved=await responseFor(page,`/api/calls/${data.callId}/save`,'POST',()=>click(page,'call-save','','#drawer-root'));
await hidden(page,'#drawer-root .drawer');const customer=await api(page,'GET','/customers/'+data.manual.id);assert.equal(customer.customer.followup_count,1);assert.equal(customer.customer.status,'completed');assert.equal(customer.records.length,1);const record=customer.records[0];assert.equal(record.values.f_store,'Chrome新门店不被旧响应覆盖');assert.equal(record.values[data.fields.date],'2026-12-01');assert.equal(record.values[data.fields.datetime],'2026-12-01T10:15:16');assert.deepEqual(record.values[data.fields.multiselect],['甲']);assert.equal(record.values.f_series.code,'1001');assert.equal(record.note,'Chrome并发草稿备注');data.saved=record;assert(saved.record);},['B07']);

test('B09','seven reports actual filters metric drills and real CSV download contents',async()=>{const page=use(pages.SUPER),views={overview:'cloud-overview-report',leads:'cloud-lead-report',customers:'cloud-customer-report',outbound:'cloud-outbound-report',agents:'cloud-agent-report',inbound:'cloud-inbound-report',skills:'cloud-skill-report'};
await closeLayers(page);const fixtureTask=await api(page,'POST','/platform/tasks',{type:'ivr',name:'Chrome报表真实配置任务',category_id:'cat_simple',number_pool_id:boots.SUPER.lookups['number-pools'][0].id,ivr_flow_id:boots.SUPER.lookups['ivr-flows'][0].id});assert(fixtureTask.id);
await api(page,'POST','/platform/inbound/simulate',{number_id:boots.SUPER.lookups.numbers[0].id,phone:'13866660999',name:'Chrome报表超时来电',outcome:'timeout',request_id:crypto.randomUUID()});
const clock=await page.request.get(base+'/api/platform/bootstrap');assert.equal(clock.status(),200);
const serverTime=Date.parse(clock.headers().date);assert(Number.isFinite(serverTime),'real server Date header is required');
const dateAt=offset=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(serverTime+offset*86400000));
const bounds={from:dateAt(-180),to:dateAt(180)};
log('Report fixtures persisted through formal API; bounded report range uses real server Date ±180 days',{bounds,provenance:'one IVR config and one explicit local timeout inbound fact; no fabricated response or agent call'});
for(const[view,key]of Object.entries(views)){await navigate(page,key);
await page.locator('form[data-form="p-filter"] [name="period"]').selectOption('custom');
await page.locator('form[data-form="p-filter"] [name="from"]').fill(bounds.from);
await page.locator('form[data-form="p-filter"] [name="to"]').fill(bounds.to);
const report=await responseFor(page,`/api/platform/reports/${view}`,'GET',()=>page.locator('form[data-form="p-filter"] button[type="submit"]').click());
assert(report.summary&&typeof report.summary==='object',`${view} successful response must contain summary`);
await settled(page);assert.equal(await page.locator('.stats [data-action="p-report-drill"]').count(),Object.keys(report.summary).length);const metric={overview:'calls',leads:'leads',customers:'total',outbound:'tasks',agents:'calls',inbound:'calls',skills:'calls'}[view];assert(Number(report.summary[metric]?.value)>0,`${view}.${metric} requires a nonempty persisted fixture, not a weakened empty export assertion`);
const drilled=await responseFor(page,`/api/platform/reports/${view}`,'GET',()=>click(page,'p-report-drill',`[data-key="${metric}"]`,'.stats'));
assert(drilled.items?.length>0,`${view}.${metric} must drill to real nonempty entities`);
await visible(page,'[data-action="p-report-undrill"]');const downloadPromise=tracked(page.waitForEvent('download'));
await click(page,'p-export');const download=await downloadPromise;assert.equal(await download.failure(),null);const file=path.join(output,'downloads',`report-${view}.csv`);
await download.saveAs(file);const csv=fs.readFileSync(file,'utf8');assert(csv.includes(',')&&csv.split(/\r?\n/).filter(Boolean).length>=2,`${view} CSV has no real content`);assert(!/<html|undefined|\[object Object\]/i.test(csv));if(view==='overview'&&data.saved)assert(csv.includes('13866660001'),'overview export must include actual saved manual call');
await responseFor(page,`/api/platform/reports/${view}`,'GET',()=>click(page,'p-report-undrill'));
await settled(page);if(view==='overview')await shot(page,'report-overview-filter-and-real-metrics');log('Report '+view+' downloaded '+Buffer.byteLength(csv)+' bytes from real server');}},['B01','B08']);

test('B10','media is explicit synthetic sample and unconnected recordings stay honest',async()=>{const page=use(pages.SUPER);
await navigate(page,'cloud-call-records');
await page.locator('form[data-form="p-filter"] [name="recording"]').selectOption('synthetic');
await page.locator('form[data-form="p-filter"] button[type="submit"]').click();
await visible(page,'[data-action="p-call-detail"][data-id="demo_media_fact"]');
await click(page,'p-call-detail','[data-id="demo_media_fact"]');
await visible(page,'#platform-root audio');assert((await page.locator('#platform-root').innerText()).includes('不是本通真实录音'));const audio=page.locator('#platform-root audio');const media=await page.request.get(new URL(await audio.getAttribute('src'),base).href);assert.equal(media.status(),200);assert((media.headers()['x-audio-provenance']||'').includes('synthetic'));const bytes=await media.body();assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WAVE');
await audio.evaluate(node=>node.load());
await page.waitForFunction(()=>document.querySelector('#platform-root audio')?.readyState>=1);
await closeLayers(page);if(data.saved){await click(page,'p-reset');
await settled(page);
await page.locator('form[data-form="p-filter"] [name="q"]').fill('13866660001');
await page.locator('form[data-form="p-filter"] button[type="submit"]').click();
await visible(page,'[data-action="p-call-detail"]');
await click(page,'p-call-detail');
await page.locator('#platform-root').getByText('真实外部录音和AI转写未接入。',{exact:false}).waitFor();assert.equal(await page.locator('#platform-root audio').count(),0);assert((await page.locator('#platform-root').innerText()).includes('真实外部录音和AI转写未接入'));
await closeLayers(page);}},['B01','B08']);

test('B11','DCC manual import missing fields mutate nothing and source history stays immutable',async()=>{const page=use(pages.SUPER);
await closeLayers(page);data.dccTask=await createTask(page,'Chrome DCC手工','manual',1);
await closeLayers(page);
await navigate(page,'customer-tasks');data.sourceBefore=await api(page,'GET','/platform/batches/'+data.batch.batch.id);
await click(page,'p-batch-detail',`[data-id="${data.batch.batch.id}"]`);
await page.locator(`[data-batch-select="${data.batch.items[1].id}"]`).check();
await page.locator('[data-assign="mode"]').selectOption('predictive');
await page.locator('form[data-form="p-batch-assign"] [name="task_id"]').selectOption(data.dccTask.id);const before=network.filter(r=>r.method==='POST'&&r.path.includes('/import-manual')).length;
await page.locator('button[form="p-assign-form"][type="submit"]').click();
await visible(page,'#dcc-root form[data-form="p-dcc-import"]');
await page.locator('[data-dcc-value="batch_name"]').fill('Chrome本次独立DCC');
await page.locator('button[form="dcc-import-form"]').click();assert(await page.locator('#dcc-root input:invalid').count()>0);assert.equal(network.filter(r=>r.method==='POST'&&r.path.includes('/import-manual')).length,before);assert.equal((await api(page,'GET',`/platform/tasks/${data.dccTask.id}/dcc-records`)).total,0);
await rowFill(page,0,'external_document_id','CHROME-DOC-1');
await rowFill(page,0,'lead_code','CHROME-DCC-LEAD');
await rowFill(page,0,'priority','0');
await page.locator('[data-dcc-r-type="0"]').selectOption('boolean');const imported=await dccCommit(page,data.dccTask,'manual');assert.equal(imported.saved_count,1);data.dcc=imported.items[0];assert.equal(data.dcc.import_state,'pending');assert.equal(data.dcc.R,false);assert.equal(data.dcc.priority_raw,'0');assert.equal(data.dcc.source_customer_id,data.batch.items[1].id);assert.deepEqual((await api(page,'GET','/platform/batches/'+data.batch.batch.id)).items,data.sourceBefore.items);
await shot(page,'dcc-independent-import-pending-not-accepted');},['B06']);

test('B12','DCC unknown acceptance reconciles original request and buttons follow server',async()=>{const page=use(pages.SUPER);
await dccOpen(page,data.dccTask);data.dcc=await dccRecord(page,data.dcc);data.dcc=await dccAction(page,data.dccTask,data.dcc,'submit');assert.equal(data.dcc.import_state,'unknown');assert(!data.dcc.allowed_actions.includes('submit'));assert(data.dcc.allowed_actions.includes('reconcile'));assert.equal(await page.locator('#dcc-root [data-operation="submit"]').count(),0);data.dcc=await dccAction(page,data.dccTask,data.dcc,'reconcile',{scenario:'success'});assert.equal(data.dcc.import_state,'accepted');assert(data.dcc.current_file_id);assert(data.dcc.responses.some(entry=>entry.responses.some(response=>response.raw.data?.import_total===1&&response.raw.data?.success_total===1&&response.raw.data?.invalid_total===0)));
await shot(page,'dcc-record-acceptance-actual-server-ledger');},['B11']);

test('B13','DCC manual failure rules confirmation pending retry and shared quota exhaustion',async()=>{const page=use(pages.SUPER);data.dcc=await dccFailure(page,data.dccTask,data.dcc,'CHROME-EXPLICIT-FAIL-1');assert.equal(data.dcc.retry_plans[0].mode,'manual');assert(!data.dcc.allowed_actions.includes('retry'));
await click(page,'p-dcc-back','','#dcc-root');
await visible(page,'[data-action="p-dcc-settings-open"]');
await click(page,'p-dcc-settings-open');
await page.locator('[data-dcc-action-value="confirmed"]').check();
await page.locator('[data-dcc-action-value="native_retry_excluded"]').check();const setting=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/dcc-settings')&&r.request().method()==='POST');
await page.locator('button[form="dcc-settings-form"]').click();
await confirm(page);assert((await setting).status()<300);
await visible(page,'#dcc-root form[data-form="p-dcc-filter"]');data.dcc=await dccRecord(page,data.dcc);data.dcc=await dccAction(page,data.dccTask,data.dcc,'retry',{},['confirmed']);assert.equal(data.dcc.quota.occupied,1);assert(!data.dcc.allowed_actions.includes('retry'));data.dcc=await dccAction(page,data.dccTask,data.dcc,'reconcile',{scenario:'success'});data.dcc=await dccFailure(page,data.dccTask,data.dcc,'CHROME-EXPLICIT-FAIL-2');data.dcc=await dccAction(page,data.dccTask,data.dcc,'retry',{scenario:'error'},['confirmed']);assert.equal(data.dcc.quota.remaining,0);assert(!data.dcc.allowed_actions.includes('retry'));assert(data.dcc.reasons.retry.includes('2次'));
await page.locator('#dcc-root').getByRole('heading',{name:'服务器可用操作与阻挡原因'}).scrollIntoViewIfNeeded();
await shot(page,'dcc-failure-blocked-actions');
await page.locator('#dcc-root').getByRole('heading',{name:'失败补提交计划与共享额度'}).scrollIntoViewIfNeeded();
await shot(page,'dcc-failure-details-shared-quota');},['B12']);

test('B14','DCC deletion uses exact batch phone file and pending only reconciles',async()=>{const page=use(pages.SUPER),target={file_id:data.dcc.current_file_id,batch_id:data.dcc.batch_id,phone:data.dcc.phone};let sent;const listener=request=>{if(new URL(request.url()).pathname.endsWith('/delete')&&request.method()==='POST')sent=request.postDataJSON();};page.on('request',listener);try{data.dcc=await dccAction(page,data.dccTask,data.dcc,'delete');}finally{page.off('request',listener);}for(const[k,v]of Object.entries(target))assert.equal(sent[k],v);assert.equal(data.dcc.deletion_state,'pending_review');assert(!data.dcc.allowed_actions.includes('delete'));assert(data.dcc.allowed_actions.includes('reconcile-delete'));data.dcc=await dccAction(page,data.dccTask,data.dcc,'reconcile-delete',{scenario:'success'});assert.equal(data.dcc.supplier_deleted,true);assert.deepEqual((await api(page,'GET','/platform/batches/'+data.batch.batch.id)).items,data.sourceBefore.items);assert.equal((await api(page,'GET',`/platform/call-records?task_id=${data.dccTask.id}`)).total,0,'explicit DCC result events must not fabricate telephone facts');},['B13']);

test('B15','DCC API source forbids old batch assignment and callbacks use real ledger',async()=>{const page=use(pages.SUPER);
await closeLayers(page);data.apiTask=await createTask(page,'Chrome DCC接口最少10','api',10);
await closeLayers(page);
await navigate(page,'customer-tasks');
await click(page,'p-batch-detail',`[data-id="${data.batch.batch.id}"]`);
await page.locator(`[data-batch-select="${data.batch.items[1].id}"]`).check();
await page.locator('[data-assign="mode"]').selectOption('predictive');
await page.locator('form[data-form="p-batch-assign"] [name="task_id"]').selectOption(data.apiTask.id);const before=network.filter(r=>r.method==='POST'&&r.path.endsWith('/assign')).length;
await page.locator('button[form="p-assign-form"][type="submit"]').click();
await page.locator('#platform-error').getByText(/禁止旧批次分配/).waitFor();assert.equal(network.filter(r=>r.method==='POST'&&r.path.endsWith('/assign')).length,before);
await closeLayers(page);const apps=(await api(page,'GET','/platform/resources/applications')).items;assert(apps.length);for(const app of apps)await api(page,'PUT','/platform/resources/applications/'+app.id,{revision:app.revision,enabled:app.id===apps[0].id,...(app.id===apps[0].id?{allowed_tenant_ids:['t1'],callback_url:'https://chrome-test.invalid/callback'}:{})});log('Fixture setup: exactly one persisted authorized application with local-only callback address; no vendor request');
await dccOpen(page,data.apiTask);
await click(page,'p-dcc-import-open','','#dcc-root');
await visible(page,'form[data-form="p-dcc-import"]');
await page.locator('[data-dcc-value="batch_name"]').fill('Chrome明确API批次');for(const[k,v]of Object.entries({lead_code:'CHROME-API-LEAD',phone:'13866660003',priority:'0'}))await rowFill(page,0,k,v);
await page.locator('[data-dcc-r-type="0"]').selectOption('boolean');const imported=await dccCommit(page,data.apiTask,'api');assert.equal(imported.saved_count,1);data.apiRecord=imported.items[0];assert.equal(data.apiRecord.import_state,'pending');
await dccOpen(page,data.apiTask);data.apiRecord=await dccRecord(page,data.apiRecord);data.apiRecord=await dccAction(page,data.apiTask,data.apiRecord,'submit',{scenario:'success'});assert.equal(data.apiRecord.import_state,'accepted');data.apiRecord=await dccAction(page,data.apiTask,data.apiRecord,'callback',{scenario:'error'});assert(data.apiRecord.deliveries.some(row=>row.state==='error'));data.apiRecord=await dccAction(page,data.apiTask,data.apiRecord,'callback',{scenario:'success'});assert(data.apiRecord.deliveries.every(row=>row.state==='success'));},['B11']);

test('B16','minimum available 10 with one seat pauses explicitly without creating calls',async()=>{const page=use(pages.SUPER);
await closeLayers(page);
await navigate(page,'predictive-tasks');
await click(page,'p-task-detail',`[data-id="${data.apiTask.id}"]`);const started=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/actions')&&r.request().method()==='POST');
await click(page,'p-task-control','[data-task-action="start"]','#platform-root');
await confirm(page);assert((await started).status()<300);
await visible(page,'form[data-form="p-task-simulate"]');
await page.locator('form[data-form="p-task-simulate"] [name="outcome"]').selectOption('unanswered');const promise=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/simulate')&&r.request().method()==='POST');
await page.locator('form[data-form="p-task-simulate"] button[type="submit"]').click();
await confirm(page);const response=await promise;assert(response.status()<300);const simulated=await response.json();assert.equal(simulated.created_count??simulated.created??simulated.calls?.length,0);const current=(await api(page,'GET','/platform/tasks/'+data.apiTask.id)).task;assert.equal(current.status,'paused');assert.equal((await api(page,'GET',`/platform/call-records?task_id=${data.apiTask.id}`)).total,0);data.apiTask=current;log('Observed original minimum-available=10 block with one demo seat: paused and created=0; no telephone linkage claim');},['B15','B08']);

test('B17','DCC trusted 2-second short hangup never retries and SIP preserves outcome',async()=>{const page=use(pages.SUPER);
await dccOpen(page,data.apiTask);data.apiRecord=await dccRecord(page,data.apiRecord);data.apiRecord=await dccAction(page,data.apiTask,data.apiRecord,'result',{kind:'call',call_id:'CHROME-EXPLICIT-LOCAL-CALL',customer_answered:'true',agent_answered:'false',hangup_party:'customer',customer_bridge_duration:'2',finish_retry_flag:'1'},['evidence_trusted','duration_is_trusted']);assert.equal(data.apiRecord.short_hangup,true);assert.equal(data.apiRecord.retry_plans.length,0);assert(!data.apiRecord.allowed_actions.includes('retry'));
await click(page,'p-dcc-action-open',`[data-id="${data.apiRecord.id}"][data-operation="result"]`,'#dcc-root');
await visible(page,'form[data-form="p-dcc-operation"]');
await page.locator('[data-dcc-action-value="kind"]').selectOption('sip_update');
await page.locator('[data-dcc-sip-existing]').selectOption(data.apiRecord.results[0].identity);
await page.locator('[data-dcc-action-value="sip_code"]').fill('200');
await page.locator('[data-dcc-action-value="evidence_trusted"]').check();const response=waitResponse(page,r=>new URL(r.url()).pathname.endsWith('/result')&&r.request().method()==='POST');
await page.locator('button[form="dcc-operation-form"]').click();
await confirm(page);const updated=await(await response).json();assert.equal(updated.results.length,1);assert.equal(updated.results[0].version,2);assert.equal(updated.results[0].sip_code,'200');assert.equal(updated.results[0].customer_answered,true);assert.equal(updated.short_hangup,true);assert.equal((await api(page,'GET',`/platform/call-records?task_id=${data.apiTask.id}`)).total,0);},['B15']);

test('B18','responsive home and report at 1280 760 and 390 have no document overflow',async()=>{const page=use(pages.SUPER);
await closeLayers(page);for(const viewport of [{width:1280,height:900},{width:760,height:900},{width:390,height:844}]){await page.setViewportSize(viewport);for(const route of ['home','cloud-overview-report']){await navigate(page,route);const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,main:document.querySelector('.main')?.getBoundingClientRect().toJSON()}));
await shot(page,`responsive-${route}-${viewport.width}`);log('Responsive layout '+route+' '+viewport.width,metrics);assert(metrics.document<=metrics.viewport+1,`${route} at ${viewport.width}px overflows document: ${metrics.document}px`);assert(metrics.body<=metrics.viewport+1,`${route} body at ${viewport.width}px overflows: ${metrics.body}px`);}}await page.setViewportSize({width:1280,height:900});},['B01']);

test('B20','unsubmitted pending filter survives the final rendered seat refresh',async()=>{
  // This race needs only a genuine AGENT session, not the manual-call fixture chain.
  if(!pages.AGENT){const page=await createPage('AGENT');boots.AGENT=await login(page,'agent');}
  const page=use(pages.AGENT);
await closeLayers(page);
await navigate(page,'seat-workbench');
  const seat=boots.AGENT.lookups.agents.find(row=>row.user_id==='agent');assert(seat,'AGENT must have an authorized seat');
  const online=await responseFor(page,`/api/platform/seats/${seat.id}/presence`,'POST',()=>click(page,'p-presence',`[data-id="${seat.id}"][data-seat-action="online"]`));
  assert.equal(online.status,'ready');
await page.getByText('坐席状态已更新（本地模拟）',{exact:true}).waitFor();
  await page.locator('.toast').last().waitFor({state:'hidden',timeout:8000});
  let afterWrite=false,release,backendDone,backendFailed;
  const gate=new Promise(resolve=>release=resolve);
  const backendReady=tracked(new Promise((resolve,reject)=>{backendDone=resolve;backendFailed=reject;}));
  const isSeats=request=>new URL(request.url()).pathname==='/api/platform/seats'&&request.method()==='GET';
  const isPresence=response=>new URL(response.url()).pathname===`/api/platform/seats/${seat.id}/presence`&&response.request().method()==='POST';
  const markWrite=response=>{if(isPresence(response))afterWrite=true;};
  const customerRequests=network.filter(row=>row.page==='AGENT'&&row.path==='/api/customers').length;
  page.on('response',markWrite);
  await page.route('**/api/platform/seats',async route=>{
    if(!afterWrite)return route.continue();
    try{
      // Fetch from the real isolated HTTP server first. Release the exact response,
      // without a replacement body, only after real controls have received input.
      const response=await route.fetch({timeout:15000});
      assert.equal(response.status(),200,'the gated seats GET must really succeed');
      const body=await response.body();backendDone({status:response.status(),sha256:crypto.createHash('sha256').update(body).digest('hex')});
      await gate;
await route.fulfill({response});
    }catch(error){backendFailed(error);
await route.abort().catch(()=>{});}
  });
  try{
    const written=waitResponse(page,isPresence);
    const refreshed=waitResponse(page,response=>afterWrite&&isSeats(response.request()));
    await click(page,'p-presence',`[data-id="${seat.id}"][data-seat-action="busy"]`);
    const write=await written;assert.equal(write.status(),200,'busy must be persisted by real POST');
    assert.equal(write.request().postDataJSON().action,'busy');
    const held=await backendReady;
    const draft={name:'Chrome刷新期间的未提交筛选',from:'2026-11-01T09:30',to:'2026-11-30T18:00',min_count:'1',max_count:'9'};
    const original=await page.locator('form[data-form="pending"]').elementHandle();
    for(const[key,value]of Object.entries(draft))await page.locator(`form[data-form="pending"] [name="${key}"]`).fill(value);
    await shot(page,'pending-filter-during-real-response-delay');
    release();const response=await refreshed;
    assert.equal(response.status(),held.status);
    assert.equal(crypto.createHash('sha256').update(await response.body()).digest('hex'),held.sha256,'browser must receive the unmodified real backend body');
    const value=await response.json(),rows=Array.isArray(value)?value:value.items||[];
    const persisted=rows.find(row=>(row.agent_id||row.id)===seat.id);assert(persisted,'refreshed seat must still be authorized');
    assert.equal(persisted.status||persisted.presence,'busy','real GET must confirm the persisted busy state');
    await page.getByText('坐席状态已更新（本地模拟）',{exact:true}).waitFor();
    assert.equal(await original.evaluate(node=>node.isConnected),false,'the final GET must actually replace the pending form');
    for(const[key,expected]of Object.entries(draft))assert.equal(await page.locator(`form[data-form="pending"] [name="${key}"]`).inputValue(),expected,`unsubmitted ${key} must not be erased by the seat GET render`);
    assert.equal(network.filter(row=>row.page==='AGENT'&&row.path==='/api/customers').length,customerRequests,'typing draft filters must not silently submit a customer query');
    assert.deepEqual(pageErrors,[]);assert.deepEqual(consoleErrors,[]);assert.deepEqual(serverErrors,[]);assert.deepEqual(externalRequests,[]);
    log('Real busy POST and gated seats GET preserved all five unsubmitted controls after actual form replacement',{seat_id:seat.id,post_status:write.status(),get_status:response.status(),response_sha256:held.sha256,fields:Object.keys(draft),pending_query_submitted:false});
    await shot(page,'pending-filter-real-refresh-preservation');
  }finally{release?.();page.off('response',markWrite);
await page.unroute('**/api/platform/seats');}
});

async function reportAction(page,view,trigger){
  const report=await responseFor(page,`/api/platform/reports/${view}`,'GET',trigger);
  await settled(page);assert.equal(await page.locator('#page .error-banner').count(),0);
  assert(report.summary&&typeof report.summary==='object');return report;
}
async function reportDownload(page,name,expectedCount,expectedFilters={}){
  const pending=waitResponse(page,r=>new URL(r.url()).pathname==='/api/platform/export'&&r.request().method()==='POST');
  const downloading=tracked(page.waitForEvent('download'));
  await click(page,'p-export');const response=await pending;assert.equal(response.status(),200);
  const body=response.request().postDataJSON();for(const[key,value]of Object.entries(expectedFilters))assert.equal(body.filters[key],value,`export must preserve ${key}`);
  const exported=await response.json();assert.equal(exported.count,expectedCount);
  const download=await downloading;assert.equal(await download.failure(),null);
  const file=path.join(output,'downloads',name+'.csv');await download.saveAs(file);
  const csv=fs.readFileSync(file,'utf8');assert.equal(csv.replace(/^\uFEFF+/,''),exported.csv_text.replace(/^\uFEFF+/,''));
  assert.equal(csv.replace(/^\uFEFF+/,'').trimEnd().split(/\r?\n/).length,expectedCount+1,'download row count must match the exact server scope');
  return csv;
}

test('B21','business report typed filters exact row calls zero drills distributions and CSV scope',async()=>{
  const fixture=JSON.parse(process.env.CLOUD_REPORT_FIXTURE||'null');assert(fixture,'runner must explicitly seed the isolated frozen report fixture');
  log('Report fixture provenance',fixture);
  const page=use(pages.SUPER);await closeLayers(page);
  for(const[view,route]of [['leads','cloud-lead-report'],['customers','cloud-customer-report']]){
    await navigate(page,route);
    const reset=await reportAction(page,view,()=>click(page,'p-reset'));
    assert.equal(reset.filters.period,'7d');assert(reset.filters.from&&reset.filters.to);
    for(const key of ['period','from','to'])assert.equal(await page.locator(`form[data-form="p-filter"] [name="${key}"]`).inputValue(),reset.filters[key]);
    assert.equal(reset.extra_filters.length,11);assert(reset.definition.includes('冻结'));
    for(const def of reset.extra_filters){const control=page.locator(`form[data-form="p-filter"] [name="${def.key}"]`);assert.equal(await control.count(),1);assert.equal(await control.evaluate(n=>n.tagName),def.type==='select'?'SELECT':'INPUT');if(def.type==='date')assert.equal(await control.getAttribute('type'),'date');}
    const form=page.locator('form[data-form="p-filter"]');
    await form.locator('[name="from"]').fill(fixture.plan_day);assert.equal(await form.locator('[name="period"]').inputValue(),'custom');
    await form.locator('[name="to"]').fill(fixture.plan_day);
    await form.locator('[name="period"]').selectOption('all');
    assert.equal(await form.locator('[name="from"]').inputValue(),'');assert.equal(await form.locator('[name="to"]').inputValue(),'');
    const filters={period:'all',q:'Chrome报表夹具',batch_id:fixture.batch_id,agent_id:'agent_t1',skill_id:'skill_t1',type:'predictive',brand_code:fixture.brand_code,source:'import',category_id:fixture.category_id,status:'pending'};
    for(const[key,value]of Object.entries(filters)){const control=form.locator(`[name="${key}"]`);if(await control.evaluate(n=>n.tagName==='SELECT'))await control.selectOption(value);else await control.fill(value);}
    const applied=await reportAction(page,view,()=>form.locator('button[type="submit"]').click());assert.equal(applied.total,3);assert.equal(applied.filters.from||'','');assert.equal(applied.filters.to||'','');
    assert.equal(await page.locator('.stats [data-action="p-report-drill"]').count(),Object.keys(applied.summary).length);
    assert((await page.locator('#page').innerText()).includes('实际统计周期：全期'));
    const requests=network.length;await form.locator('[name="planned_store"]').fill('未提交Chrome草稿');assert.equal(network.length,requests,'draft text alone must not issue HTTP');
    await navigate(page,'home');await navigate(page,route);assert.equal(await form.locator('[name="planned_store"]').inputValue(),'未提交Chrome草稿','ordinary unsubmitted draft must survive a real report refresh');
    await form.locator('[name="planned_store"]').fill('');
    await form.locator('[name="intention_level"]').selectOption('0');await form.locator('[name="visit_intention"]').selectOption('false');
    const typed=await reportAction(page,view,()=>form.locator('button[type="submit"]').click());assert.equal(typed.total,1);assert.equal(typed.items[0].phone,fixture.sources.typed.phone);assert.equal(typed.items[0].intention_level,0);assert.equal(typed.items[0].visit_intention,false);
    await form.locator('[name="intention_level"]').selectOption('高意向');await form.locator('[name="visit_intention"]').selectOption('有意向');await form.locator('[name="planned_store"]').fill('000Chrome');
    for(const key of ['planned_visit_from','planned_visit_to'])await form.locator(`[name="${key}"]`).fill(fixture.plan_day);
    const scoped={...filters,intention_level:'高意向',visit_intention:'有意向',planned_store:'000Chrome',planned_visit_from:fixture.plan_day,planned_visit_to:fixture.plan_day};
    const high=await reportAction(page,view,()=>form.locator('button[type="submit"]').click());assert.equal(high.total,1);assert.equal(high.items[0].phone,fixture.sources.high.phone);assert.equal(high.summary.test_drive_intended.value,0);
    const zero=await reportAction(page,view,()=>click(page,'p-report-drill','[data-key="test_drive_intended"]','.stats'));assert.equal(zero.total,0);assert.deepEqual(zero.items,[]);assert(zero.columns.length>0);
    await reportAction(page,view,()=>click(page,'p-report-undrill'));
    const row=high.items[0],link=page.locator(`[data-action="p-report-business-row"][data-id="${row.report_row_id}"]`);assert.equal(await link.count(),1);
    const calls=await reportAction(page,view,()=>link.click());
    for(const[key,value]of Object.entries(scoped))assert.equal(calls.filters[key],value,`row drill must preserve ${key}`);
    assert.equal(calls.filters.report_row_id,row.report_row_id);assert.equal(calls.filters.drill,'calls');assert.deepEqual(calls.items.map(r=>r.call_id).sort(),[...fixture.call_ids.high].sort());
    const callCSV=await reportDownload(page,`business-${view}-row-calls`,2,{...scoped,report_row_id:row.report_row_id,drill:'calls'});
    for(const id of fixture.call_ids.high)assert(callCSV.includes(id));for(const id of [...fixture.call_ids.low,...fixture.call_ids.typed])assert(!callCSV.includes(id));
    const summary=await reportAction(page,view,()=>click(page,'p-report-undrill'));assert(!summary.filters.report_row_id&&!summary.filters.drill);
    const bucket=summary.distributions.intention_level.find(b=>b.value==='高意向');assert.equal(bucket.count,1);
    const button=page.locator(`[data-action="p-report-drill"][data-key="${bucket.drill}"]`);const details=button.locator('xpath=ancestor::details');await details.locator('summary').click();
    const distributed=await reportAction(page,view,()=>button.click());assert.equal(distributed.total,bucket.count);assert.deepEqual(distributed.items.map(r=>r.report_row_id),[row.report_row_id]);
    const csv=await reportDownload(page,`business-${view}-distribution`,bucket.count,{...scoped,drill:bucket.drill});assert(csv.includes(fixture.sources.high.phone));assert(!csv.includes(fixture.sources.low.phone));
    await shot(page,`business-${view}-exact-distribution-scope`);
    log('Business report typed filters, zero metric, exact row calls and distribution/download scopes verified',{view,source_rows:3,row_call_ids:fixture.call_ids.high,distribution_count:bucket.count});
  }
},['B01']);

test('B22','task draft publish copy dangerous cancel confirmation and non-dialing evaluation',async()=>{
  const page=use(pages.SUPER);await closeLayers(page);await navigate(page,'predictive-tasks');await click(page,'p-task-new','[data-type="predictive"]');
  for(const[key,value]of Object.entries({name:'Chrome明确保存草稿',category_id:'cat_simple',group_id:boots.SUPER.lookups['outbound-groups'][0].id,number_pool_id:boots.SUPER.lookups['number-pools'][0].id}))await pfill(page,key,value);
  const draft=await responseFor(page,'/api/platform/tasks','POST',()=>page.locator('button[data-save-draft="true"]').click());assert.equal(draft.status,'draft');
  await visible(page,'#platform-root [data-action="p-task-edit"]');assert(await page.locator('[data-task-action="start"]').isDisabled());await shot(page,'task-explicit-draft-disabled-start');
  await click(page,'p-task-edit',`[data-id="${draft.id}"]`);await visible(page,'form[data-form="p-task-save"]');
  const published=await responseFor(page,`/api/platform/tasks/${draft.id}`,'PUT',()=>page.locator('button[form="p-task-form"].primary').click());assert.equal(published.status,'ready');
  await visible(page,'#platform-root [data-action="p-task-edit"]');assert(await page.locator('[data-task-action="start"]').isEnabled());
  const copied=await responseFor(page,`/api/platform/tasks/${draft.id}/actions`,'POST',async()=>{await click(page,'p-task-control','[data-task-action="copy"]');await confirm(page);});assert.equal(copied.status,'draft');assert.notEqual(copied.id,draft.id);
  await visible(page,`#platform-root [data-action="p-task-edit"][data-id="${copied.id}"]`);assert(await page.locator('[data-task-action="start"]').isDisabled());
  const details=await api(page,'GET',`/platform/tasks/${copied.id}`);assert.deepEqual(details.customers,[]);assert.deepEqual(details.calls,[]);assert.equal((await api(page,'GET',`/platform/tasks/${copied.id}/dcc-records`)).total,0);
  await closeLayers(page);await navigate(page,'ivr-tasks');await click(page,'p-task-new','[data-type="ivr"]');
  for(const[key,value]of Object.entries({name:'Chrome危险去重明确确认',category_id:'cat_simple',number_pool_id:boots.SUPER.lookups['number-pools'][0].id,ivr_flow_id:boots.SUPER.lookups['ivr-flows'][0].id,duplicate_policy:'task'}))await pfill(page,key,value);
  const writes=network.filter(r=>r.method==='POST'&&r.path==='/api/platform/tasks').length;
  await page.locator('button[form="p-task-form"].primary').click();await visible(page,'[data-confirm="yes"]');assert((await page.locator('#confirm-root').innerText()).includes('跳过未执行的重复行'));await shot(page,'task-dangerous-setting-before-confirmation');
  await page.locator('[data-confirm="no"]').click();await hidden(page,'#confirm-root .modal-overlay');assert.equal(network.filter(r=>r.method==='POST'&&r.path==='/api/platform/tasks').length,writes);assert.equal(await page.locator('[data-p-field="duplicate_policy"]').inputValue(),'task');
  const pending=waitResponse(page,r=>new URL(r.url()).pathname==='/api/platform/tasks'&&r.request().method()==='POST');
  await page.locator('button[form="p-task-form"].primary').click();await confirm(page);const response=await pending;assert.equal(response.status(),200);const body=response.request().postDataJSON();assert.equal(body.confirm_cleanup,true);assert.equal(body.save_as_draft,false);
  const task=await response.json();assert.equal(task.duplicate_policy,'task');assert.equal(task.execution_cleanup_confirmation.duplicate_policy,'task');
  await visible(page,`#platform-root [data-action="p-task-evaluate"][data-id="${task.id}"]`);const before=await api(page,'GET',`/platform/call-records?task_id=${task.id}`);assert.equal(before.total,0);
  const evaluated=await responseFor(page,`/api/platform/tasks/${task.id}/evaluate-schedule`,'POST',async()=>{await click(page,'p-task-evaluate',`[data-id="${task.id}"]`);await confirm(page);});assert(evaluated.server_now);assert.equal(evaluated.external_sent,false);assert.equal((await api(page,'GET',`/platform/call-records?task_id=${task.id}`)).total,0);
  await visible(page,`#platform-root [data-action="p-task-evaluate"][data-id="${task.id}"]`);for(const label of ['有效名单','本轮执行已结束','跳过重复','已解除关联'])assert((await page.locator('#platform-root').innerText()).includes(label));await shot(page,'task-evaluation-no-dial-summary');
},['B01']);

test('B23','category metadata readonly code disable blocks new imports and preserves saved history',async()=>{
  const page=use(pages.ADMIN);await closeLayers(page);await navigate(page,'business-categories');await click(page,'config-tab','[data-kind="categories"]');
  const before=await api(page,'GET','/customers/'+data.manual.id),snapshot=before.records[0].snapshot;
  await click(page,'config-edit',`[data-kind="categories"][data-id="${data.category.id}"]`);await visible(page,'[data-config="code"]');
  assert(await page.locator('[data-config="code"]').evaluate(node=>node.readOnly));assert.equal(await page.locator('[data-config="code"]').inputValue(),'CHROME_MIXED');
  await page.locator('[data-config="code_label"]').fill('Chrome正式线索编码');await page.locator('[data-config="prefix"]').fill('CHR');await page.locator('[data-config="enabled"]').selectOption('true');
  const updated=await responseFor(page,`/api/categories/${data.category.id}`,'PUT',()=>page.locator('button[form="config-form"]').click());assert.equal(updated.code_label,'Chrome正式线索编码');assert.equal(updated.prefix,'CHR');assert.equal(updated.enabled,true);await hidden(page,'#drawer-root .drawer');
  const disabled=await responseFor(page,`/api/categories/${data.category.id}`,'PUT',async()=>{await click(page,'config-toggle',`[data-kind="categories"][data-id="${data.category.id}"]`);await confirm(page);});assert.equal(disabled.enabled,false);
  await page.locator(`[data-action="config-toggle"][data-id="${data.category.id}"]`).filter({hasText:/^启用$/}).waitFor();await shot(page,'category-metadata-disabled-preserves-history');
  await navigate(page,'customer-tasks');await click(page,'p-import-open');assert.equal(await page.locator(`[data-p-field="category_id"] option[value="${data.category.id}"]`).count(),0,'disabled category must not be offered for new imports');await closeLayers(page);
  const rejected=await page.request.post(base+'/api/platform/import/preview',{data:{category_id:data.category.id,filename:'disabled.csv',csv_text:'姓名,手机号,线索编码\nChrome停用分类,13866660899,DISABLED-CAT'}});assert([400,409,422].includes(rejected.status()));log('Formal API rejects new import to disabled category',{status:rejected.status(),error:await rejected.json()});
  const after=await api(page,'GET','/customers/'+data.manual.id);assert.deepEqual(after.records[0].snapshot,snapshot);assert.equal(after.records[0].values.f_store,'Chrome新门店不被旧响应覆盖');
  const superPage=use(pages.SUPER);await closeLayers(superPage);await navigate(superPage,'cloud-call-records');await superPage.locator('form[data-form="p-filter"] [name="q"]').fill(data.manual.phone);await responseFor(superPage,'/api/platform/call-records','GET',()=>superPage.locator('form[data-form="p-filter"] button[type="submit"]').click());await click(superPage,'p-call-detail',`[data-id="${data.callId}"]`);await visible(superPage,'#platform-root .drawer');assert((await superPage.locator('#platform-root').innerText()).includes('Chrome新门店不被旧响应覆盖'));await shot(superPage,'category-disabled-original-call-snapshot-visible');
},['B05','B08']);

test('B19','no uncaught page errors console errors HTTP500 or external production requests',async()=>{assert.deepEqual(pageErrors,[]);assert.deepEqual(consoleErrors,[]);assert.deepEqual(serverErrors,[]);assert.deepEqual(externalRequests,[]);assert.equal(data.visited?.length,31);log('All monitored contexts clean: '+network.length+' same-origin responses, zero external production requests');},['B02']);

function writeResult(extra={}){const selected=results.filter(r=>!['not_run'].includes(r.status));const failed=selected.some(r=>r.status!=='passed');const value={status:failed?'failed':results.length<tests.length?'running':'passed',started_at:startedAt,finished_at:now(),browser:browserVersion,real_browser:true,dom_string_mock:false,focused:requestedCases.length>0,requested_cases:requestedCases,executed_cases:results.filter(row=>row.status!=='not_run').map(row=>row.id),coverage_complete:requestedCases.length===0&&results.length===tests.length&&results.every(r=>r.status==='passed'),viewports:['1280x900','760x900','390x844'],tests:results,route_visits:data.visited||[],pageErrors,consoleErrors,serverErrors,externalRequests,network_responses:network.length,human_acceptance:'pending',actual_DCC_telephone_hook_acceptance:'not claimed; manual telephone and explicit DCC ledger tested separately',integrations:'all local simulations; no external vendor, callback, real recording or AI requests',...extra};fs.writeFileSync(path.join(output,'result.json'),JSON.stringify(clean(value),null,2));fs.writeFileSync(path.join(output,'network.json'),JSON.stringify(clean(network),null,2));return value;}
let startedAt=now(),browserVersion='not started';
async function shutdown(signal){if(closing)return;closing=true;try{if(currentPage&&!currentPage.isClosed())await shot(currentPage,'interrupted');}catch{}if(currentTest&&!results.includes(currentTest)){currentTest.status='failed';currentTest.error='Interrupted: '+signal;results.push(currentTest);}writeResult({status:'failed',error:'Interrupted: '+signal});try{await browser?.close();}finally{process.exitCode=1;}}
process.once('SIGTERM',()=>{shutdown('SIGTERM').finally(()=>process.exit(1));});
process.once('SIGINT',()=>{shutdown('SIGINT').finally(()=>process.exit(1));});
process.once('unhandledRejection',error=>{console.error(scrub(error?.stack||error));shutdown('unhandledRejection: '+scrub(error?.message||error)).finally(()=>process.exit(1));});
process.once('uncaughtException',error=>{console.error(scrub(error.stack));shutdown('uncaughtException: '+scrub(error.message)).finally(()=>process.exit(1));});
(async()=>{fs.mkdirSync(path.join(output,'screenshots'),{recursive:true});fs.mkdirSync(path.join(output,'downloads'),{recursive:true});browser=await chromium.launch({headless:process.env.CLOUD_TEST_HEADED!=='1',executablePath:process.env.CHROMIUM_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});browserVersion=await browser.version();log('Started real Google Chrome '+browserVersion);const only=new Set(requestedCases);for(const id of only)assert(tests.some(t=>t.id===id),'Unknown test '+id);const select=id=>{if(only.has(id)){const test=tests.find(t=>t.id===id);for(const dep of test.deps){only.add(dep);select(dep);}}};for(const id of [...only])select(id);
for(const entry of tests){if(only.size&&!only.has(entry.id)){results.push({id:entry.id,name:entry.name,status:'not_run',reason:'Focused development selection',logs:[],screenshots:[]});continue;}currentTest={id:entry.id,name:entry.name,status:'running',started_at:now(),logs:[],screenshots:[]};const blocked=entry.deps.filter(id=>results.find(r=>r.id===id)?.status!=='passed');if(blocked.length){currentTest.status='blocked';currentTest.error='Required test failed/not run: '+blocked.join(', ');log('BLOCKED '+entry.id+' '+currentTest.error);results.push(currentTest);writeResult();continue;}try{log('START '+entry.id+' '+entry.name);
await entry.fn();currentTest.status='passed';log('PASS '+entry.id);if(currentPage&&!currentPage.isClosed())await shot(currentPage,entry.id+'-passed');}catch(error){currentTest.status='failed';currentTest.error=scrub(error.message);currentTest.stack=scrub(error.stack);log('FAIL '+entry.id+': '+error.message);if(currentPage&&!currentPage.isClosed()){try{currentTest.visible_errors=scrub(await currentPage.locator('.error-banner,.inline-error,.toast').allTextContents().then(rows=>rows.filter(Boolean).join('\n')));
await shot(currentPage,entry.id+'-failure');}catch(screenshotError){currentTest.screenshot_error=scrub(screenshotError.message);}}}finally{currentTest.finished_at=now();results.push(currentTest);writeResult();}}
const result=writeResult();console.log(JSON.stringify(clean({status:result.status,real_browser:true,tests:results.map(({id,status,error})=>({id,status,...(error?{error}:{})})),output,human_acceptance:'pending'})));if(result.status!=='passed')process.exitCode=1;
})().catch(async error=>{console.error(scrub(error.stack));if(currentPage)try{await shot(currentPage,'fatal-failure');}catch{}writeResult({status:'failed',error:scrub(error.message),stack:scrub(error.stack)});process.exitCode=1;}).finally(async()=>{closing=true;for(const context of contexts)try{await context.close();}catch{}if(browser)await browser.close();});
