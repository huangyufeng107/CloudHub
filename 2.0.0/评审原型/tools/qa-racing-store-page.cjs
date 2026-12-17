"use strict";
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/racing-store-page.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../assets/racing-store.css'),'utf8');
const clone=value=>structuredClone(value);
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
class Element {
  constructor(value=''){this.value=value;this.checked=false;this.disabled=false;this.hidden=false;this.innerHTML='';this.textContent='';this.isConnected=true;this.listeners=new Map();this.classList={add(){},toggle(){}};}
  addEventListener(type,handler){const list=this.listeners.get(type)||[];list.push(handler);this.listeners.set(type,list);}
  async fire(type){for(const handler of this.listeners.get(type)||[])await handler({target:this,preventDefault(){}});}
  setAttribute(){} focus(){} prepend(){}
}
function fixture({original,readonly=false,otherRules=[],saveError}={}) {
  let actor={account:{id:'ADMIN'},scope:{id:'TEN',kind:'tenant',tenant:{brandId:'BRAND',enterpriseId:'ENT'}}};
  const catalog={ok:true,revision:'catalog-v3',categories:[{id:'CAT',label:'培育线索',path:'线索 / 培育线索'},{id:'OTHER',label:'售后',path:'业务 / 售后'}],assignmentRules:[
    {id:'AR1',name:'分配甲',version:'1.1',categoryId:'CAT',categoryLabel:'培育线索',path:'线索 / 培育线索',status:'启用'},
    {id:'AR2',name:'分配乙',version:'1.1',categoryId:'CAT',categoryLabel:'培育线索',path:'线索 / 培育线索',status:'启用'},
    {id:'AR3',name:'售后分配',version:'1.2',categoryId:'OTHER',categoryLabel:'售后',path:'业务 / 售后',status:'启用'}]};
  const rules=[...otherRules,...(original?[original]:[])],calls={save:[],foundation:0,rank:0};
  const api={canManage:()=>!readonly,read:()=>({ok:true,revision:4,rules:clone(rules)}),loadCatalog:async()=>clone(catalog),
    foundation(){calls.foundation++;throw Error('The management page must not read foundation');},rank(){calls.rank++;throw Error('The management page must not simulate ranking');},
    save(context,input){calls.save.push(clone(input));if(saveError)return {ok:false,error:saveError};const assignment=catalog.assignmentRules.find(rule=>rule.id===input.rule.assignmentRuleId);return {ok:true,revision:5,rules:[{...clone(input.rule),categoryId:assignment?.categoryId,id:input.rule.id || 'NEW'}]};}};
  const pageNodes=new Map(),pageNode=selector=>{if(!pageNodes.has(selector))pageNodes.set(selector,new Element());return pageNodes.get(selector);};
  const body=new Element();body.querySelector=pageNode;body.querySelectorAll=()=>[];
  const root=new Element();root.querySelector=selector=>selector==='[data-race-body]'?body:pageNode(selector);
  const elements={assignmentRuleId:new Element(original?.assignmentRuleId || ''),categoryLabel:new Element(),enabled:new Element()};elements.enabled.checked=Boolean(original?.enabled);
  const modalNodes=new Map(),node=selector=>{if(!modalNodes.has(selector)){const item=new Element();if(selector==='[data-race-notice]')item.hidden=true;modalNodes.set(selector,item);}return modalNodes.get(selector);};
  const form=new Element();form.elements=elements;form.querySelector=node;form.querySelectorAll=selector=>selector.startsWith('[data-race-settings]')?Object.values(elements):[];
  const messages=[],footer=new Element(),dialog=new Element();dialog.querySelector=()=>footer;let modal;
  const box={console,Date,JSON,Set,Number,String,structuredClone,
    document:{querySelector:()=>root,createElement:()=>{const item=new Element();messages.push(item);return item;}},DSession:{context:()=>actor,allowed:()=>true},DApp:{currentPage:()=> 'PAGE-21026'},
    DRacingStoreRules:api,DNav:{pages:[]},DRolePermissions:{page:()=>true,writable:()=>true},DUI:{esc:escape,toast(){},dialog(title,html,actions){modal={title,html,element:{querySelector:selector=>selector==='.d-dialog'?dialog:form},buttons:actions.map(action=>({disabled:false,click(){if(!this.disabled)return action.run(()=>{form.isConnected=false;});}}))};return modal;}}};
  box.window=box;vm.createContext(box);vm.runInContext(source.replace(/\}\)\(\);\s*$/,'window.__raceTest={issuesFor,openEditor,draw};})();'),box);
  const view={root,scope:JSON.stringify(['ADMIN','TEN','BRAND','ENT']),catalog,rules,revision:4,filters:{assignment:'',status:'',keyword:''}};
  function open(){box.__raceTest.openEditor(view,original);return modal;}
  async function choose(assignment='AR1'){elements.assignmentRuleId.value=assignment;await elements.assignmentRuleId.fire('change');}
  return {box,api,calls,view,catalog,elements,form,node,body,messages,open,choose,get modal(){return modal;},setActor:value=>{actor=value;}};
}
let passed=0;async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('management page inherits business-field reading and writing permissions',()=>{
    const h=fixture({readonly:true}),page=h.box.DNav.pages.find(page=>page.id==='PAGE-21026');assert.equal(page.module,'public');assert.equal(page.area,'业务&客户');assert.equal(h.box.DRolePermissions.page('PAGE-21026',{}),true);assert.equal(h.box.DRolePermissions.writable('PAGE-21026',{}),false);
  });
  await test('new editor has exactly two configurable inputs and a plain fixed-source sentence',()=>{
    const h=fixture();h.open();assert.equal(h.elements.enabled.checked,false);assert.match(h.modal.html,/select name="assignmentRuleId"/);assert.match(h.modal.html,/input name="categoryLabel"[^>]+readonly/);assert.match(h.modal.html,/排序依据：线索导入时的意向门店（固定）/);assert.match(h.modal.html,/缺少该值或未命中赛马组时，沿用原门店顺序/);const names=[...h.modal.html.matchAll(/<(?:input|select|textarea)\b[^>]*\bname="([^"]+)"[^>]*>/g)].filter(match=>!match[0].includes('readonly')).map(match=>match[1]);assert.deepEqual(names,['assignmentRuleId','enabled']);assert.equal(h.calls.save.length,0);
  });
  await test('save sends only assignment and enabled state, never field or client-derived category metadata',async()=>{
    const h=fixture();h.open();await h.choose();h.elements.categoryLabel.value='伪造分类';h.modal.buttons[1].click();assert.deepEqual(h.calls.save[0],{rule:{assignmentRuleId:'AR1',enabled:false},expectedRevision:4,catalogRevision:'catalog-v3'});
  });
  await test('category derives from the assignment without any import-field prerequisite',async()=>{
    const h=fixture();for(const rule of h.catalog.assignmentRules)Object.defineProperty(rule,'fields',{get(){throw Error('The fixed-source UI must not inspect import fields');}});h.open();await h.choose('AR3');assert.equal(h.elements.categoryLabel.value,'售后');h.modal.buttons[1].click();assert.equal(h.calls.save.length,1);assert.equal(h.calls.save[0].rule.assignmentRuleId,'AR3');
  });
  await test('same-category assignment rules remain independently configurable',async()=>{
    const h=fixture({otherRules:[{id:'EXISTING',assignmentRuleId:'AR1',categoryId:'CAT',enabled:true}]});h.open();assert.match(h.modal.html,/分配甲.*已有配置，请编辑原配置/);await h.choose('AR2');h.modal.buttons[1].click();assert.equal(h.calls.save.length,1);assert.equal(h.calls.save[0].rule.assignmentRuleId,'AR2');
  });
  await test('a second configuration for the same assignment is blocked',async()=>{
    const h=fixture({otherRules:[{id:'EXISTING',assignmentRuleId:'AR1',categoryId:'CAT',enabled:false}]});h.open();await h.choose('AR1');h.modal.buttons[1].click();assert.equal(h.calls.save.length,0);assert.match(h.messages[0].textContent,/已有赛马配置/);
  });
  await test('scope switching refreshes the category and returns to inactive without asking for a field',async()=>{
    const original={id:'RULE',assignmentRuleId:'AR1',categoryId:'CAT',enabled:true},h=fixture({original});h.open();await h.choose('AR2');assert.equal(h.elements.categoryLabel.value,'培育线索');assert.equal(h.elements.enabled.checked,false);assert.equal(h.node('[data-race-notice]').hidden,false);assert.match(h.node('[data-race-notice]').textContent,/请确认启用状态/);assert(!h.node('[data-race-notice]').textContent.includes('字段'));h.modal.buttons[1].click();assert.deepEqual(h.calls.save[0].rule,{id:'RULE',assignmentRuleId:'AR2',enabled:false});assert.equal(original.assignmentRuleId,'AR1');
  });
  await test('the first scope choice is quiet and does not display a misleading reset warning',async()=>{
    const h=fixture();h.open();await h.choose();assert.equal(h.node('[data-race-notice]').hidden,true);assert.equal(h.elements.categoryLabel.value,'培育线索');
  });
  await test('legacy category-only records stay unbound until the operator explicitly picks an assignment',async()=>{
    const original={id:'OLD',categoryId:'CAT',fieldId:'old-free-field',enabled:true},h=fixture({original});h.open();assert.equal(h.elements.assignmentRuleId.value,'');assert.equal(h.elements.enabled.checked,false);assert.match(h.node('[data-race-notice]').textContent,/待绑定/);h.modal.buttons[1].click();assert.equal(h.calls.save.length,0);h.box.__raceTest.draw(h.view);assert.match(h.body.innerHTML,/待绑定分配规则/);assert.match(h.body.innerHTML,/当前不运行/);await h.choose('AR2');h.modal.buttons[1].click();assert.deepEqual(h.calls.save[0].rule,{id:'OLD',assignmentRuleId:'AR2',enabled:false});assert.equal(original.fieldId,'old-free-field');
  });
  await test('old field metadata on a bound record cannot control or block the fixed-source UI',()=>{
    const original={id:'OLD',assignmentRuleId:'AR1',categoryId:'OTHER',fieldId:'REMOVED-FIELD',fieldBusinessKey:'returnVisitStore',source:'old-free-source',enabled:true},h=fixture({original});h.open();assert.equal(h.elements.categoryLabel.value,'培育线索');assert(!h.modal.html.includes('REMOVED-FIELD'));assert(!h.modal.html.includes('returnVisitStore'));assert.equal(h.node('[data-race-notice]').hidden,true);h.modal.buttons[1].click();assert.deepEqual(h.calls.save[0].rule,{id:'OLD',assignmentRuleId:'AR1',enabled:true});assert.equal(original.fieldId,'REMOVED-FIELD');
  });
  await test('a removed assignment stays visible and cannot silently become enabled elsewhere',()=>{
    const h=fixture({original:{id:'OLD',assignmentRuleId:'REMOVED',categoryId:'CAT',enabled:true}});h.open();assert.match(h.modal.html,/原分配规则已失效/);assert.match(h.node('[data-race-notice]').textContent,/原引用保持/);h.modal.buttons[1].click();assert.equal(h.calls.save.length,0);
  });
  await test('list and filter stay assignment-scoped and contain no free-field column',()=>{
    const h=fixture({otherRules:[{id:'R1',assignmentRuleId:'AR1',categoryId:'CAT',fieldId:'old-one',enabled:true},{id:'R2',assignmentRuleId:'AR2',categoryId:'CAT',fieldId:'old-two',enabled:false}]});h.box.__raceTest.draw(h.view);assert.match(h.body.innerHTML,/data-race-filter-assignment/);assert(!h.body.innerHTML.includes('data-race-filter-category'));assert.match(h.body.innerHTML,/<th>分配规则<\/th><th>二级分类（自动带出）<\/th><th>状态/);assert(!h.body.innerHTML.includes('意向门店导入字段'));assert(!h.body.innerHTML.includes('old-one'));assert.match(h.body.innerHTML,/排序依据：线索导入时的意向门店（固定）/);h.view.filters.assignment='AR2';h.box.__raceTest.draw(h.view);assert(!h.body.innerHTML.includes('data-race-rule="R1"'));assert(h.body.innerHTML.includes('data-race-rule="R2"'));
  });
  await test('read-only viewers have no save action or editable scope and state',()=>{
    const h=fixture({readonly:true,original:{id:'R',assignmentRuleId:'AR1',categoryId:'CAT',enabled:true}});h.open();assert.equal(h.modal.buttons.length,1);assert.equal(h.elements.assignmentRuleId.disabled,true);assert.equal(h.elements.enabled.disabled,true);assert.equal(h.calls.save.length,0);
  });
  await test('cancel, actor drift and failed persistence preserve the saved configuration',async()=>{
    const original={id:'R',assignmentRuleId:'AR1',categoryId:'CAT',enabled:true},cancel=fixture({original});cancel.open();await cancel.choose('AR2');cancel.modal.buttons[0].click();assert.equal(cancel.calls.save.length,0);assert.equal(original.assignmentRuleId,'AR1');const stale=fixture({original});stale.open();stale.setActor({account:{id:'OTHER'},scope:{id:'TEN',tenant:{brandId:'BRAND',enterpriseId:'ENT'}}});stale.modal.buttons[1].click();assert.equal(stale.calls.save.length,0);const failed=fixture({original,saveError:'版本变化'});failed.open();failed.modal.buttons[1].click();assert.equal(failed.form.isConnected,true);assert.match(failed.messages[0].textContent,/版本变化/);
  });
  await test('management contains no field controls, foundation view, links, preview or background ranking calls',()=>{
    const h=fixture();h.open();h.box.__raceTest.draw(h.view);for(const text of ['name="fieldId"','name="source"','type="hidden"','data-race-preview','data-race-run-preview','data-race-foundation','textarea','target="_blank"','排序预览','补充该分类的导入字段']){assert(!h.modal.html.includes(text),text);assert(!h.body.innerHTML.includes(text),text);}assert.equal(h.calls.foundation,0);assert.equal(h.calls.rank,0);assert(!source.includes('.foundation('));assert(!source.includes('.rank('));assert(!source.includes('.fields'));assert(!source.includes('fieldId'));assert(!css.includes('race-preview'));assert(!css.includes('race-foundation'));
  });
  await test('there is no category-general fallback or second persistent member store',()=>{
    const h=fixture();h.catalog.assignmentRules=[];h.box.__raceTest.draw(h.view);assert.match(h.body.innerHTML,/当前没有可关联的分配规则/);assert(!source.includes('localStorage'));assert(!source.includes('DReview21DictionarySeed'));assert(!source.includes('categoryId:draft.categoryId'));assert(!source.includes('每个分类最多一条'));assert(source.includes('assignmentRuleId:draft.assignmentRuleId,enabled:draft.enabled'));
  });
  console.log('Verified '+passed+' fixed-source racing store page checks.');
})().catch(error=>{console.error(error);process.exitCode=1;});
