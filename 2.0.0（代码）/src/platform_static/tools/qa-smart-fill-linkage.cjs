/* Actual workbench smart-fill functions against a small event-capable DOM fixture.
 * No browser, stored application data, or third-party service is used.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const camel = text => text.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase());
class LocalEvent {
  constructor(type,options={}) { this.type=type;this.bubbles=Boolean(options.bubbles);this.target=options.target || null; }
}
class Element {
  constructor(tag='DIV',attrs={}) {
    this.tagName=tag;this.attrs={...attrs};this.dataset={};this.listeners=new Map();
    this.children=[];this.parentElement=null;this.form=null;this.disabled=false;this.readOnly=false;
    this.isConnected=true;this.hidden=false;this.name=attrs.name || '';this.textContent='';this.value='';
    this.maxLength=-1;this.validity={valid:true};
    for(const [key,value] of Object.entries(attrs))if(key.startsWith('data-'))this.dataset[camel(key.slice(5))]=value;
  }
  addEventListener(type,listener) { const list=this.listeners.get(type)||[];list.push(listener);this.listeners.set(type,list); }
  hasAttribute(key) { return Object.hasOwn(this.attrs,key); }
  getAttribute(key) { return key.startsWith('data-') ? this.dataset[camel(key.slice(5))]??null : this.attrs[key]??null; }
  setAttribute(key,value) { this.attrs[key]=String(value);if(key.startsWith('data-'))this.dataset[camel(key.slice(5))]=String(value); }
  removeAttribute(key) { delete this.attrs[key];if(key.startsWith('data-'))delete this.dataset[camel(key.slice(5))]; }
  append(...nodes) { for(const node of nodes){node.parentElement=this;node.form=this.tagName==='FORM'?this:this.form;node.ownerDocument=this.ownerDocument;this.children.push(node);} }
  contains(node) { return node===this || this.children.some(child=>child.contains(node)); }
  matches(selector) {
    if(selector.includes(','))return selector.split(',').some(part=>this.matches(part.trim()));
    const tag=/^[a-zA-Z]+/.exec(selector)?.[0];if(tag&&this.tagName!==tag.toUpperCase())return false;
    const attributes=[...selector.matchAll(/\[([^\]=\s]+)(?:=["']?([^\]"']*)["']?)?\]/g)];
    if(!tag&&!attributes.length)return false;
    return attributes.every(([,name,value])=>value===undefined?this.hasAttribute(name):String(this.getAttribute(name)??'')===value);
  }
  querySelectorAll(selector) { return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  closest(selector) {
    if(selector==='form')return this.tagName==='FORM'?this:this.form;
    if(selector==='[hidden]')return this.hidden?this:this.parentElement?.closest(selector)||null;
    for(let node=this;node;node=node.parentElement)if(node.matches(selector))return node;
    return null;
  }
  dispatchEvent(event) { void this.fire(event.type,event.target||this,event.bubbles);return true; }
  async fire(type,target=this,bubbles=true) {
    const event=new LocalEvent(type,{target,bubbles});
    event.preventDefault=()=>{};event.stopPropagation=()=>{event.bubbles=false;};
    for(const listener of this.listeners.get(type)||[])await listener(event);
    if(event.bubbles&&this.parentElement)await this.parentElement.fire(type,target,true);
  }
  click() { return this.disabled?Promise.resolve():this.fire('click'); }
}
class Choice {
  constructor(owner,value,label) {this.owner=owner;this.value=value;this.label=label;this.textContent=label;this.disabled=false;this._selected=false;}
  get selected(){return this._selected;}
  set selected(value){if(value&&!this.owner.multiple)for(const option of this.owner.options)option._selected=false;this._selected=Boolean(value);}
}
class Select extends Element {
  constructor(name,entries,key=name) {
    super('SELECT',{name,'data-wb-detail':key});this.multiple=false;
    this.options=entries.map(([value,label])=>new Choice(this,value,label));this.value='';
  }
  get value(){return this.options?.find(option=>option.selected)?.value || '';}
  set value(value){if(!this.options)return;for(const option of this.options)option._selected=option.value===value;}
  get selectedOptions(){return this.options.filter(option=>option.selected);}
  get selectedIndex(){return this.options.findIndex(option=>option.selected);}
  set selectedIndex(index){this.options[index]&&(this.options[index].selected=true);}
}
function deferred() { let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve}; }
const contactChoices=[['','请选择'],['contact-connected','已接通'],['contact-missed','未接听']];
const grades=[['','请选择'],['grade-a','A'],['grade-b','B']];
function fixture({contact='',connected=true,contactField=true,callState='',callContact=''}={}) {
  let current={account:{id:'operator-a',name:'演示办理人'},scope:{id:'tenant-a',kind:'tenant',tenant:{brandId:'brand-a'}}};
  let access={status:connected?'connected':'unconnected',application:{id:'mock-fill'}};
  const contactDefinition={id:'contact-field',businessKey:'contactStatus',type:'select',options:[
    {id:'contact-connected',label:'已接通',businessKey:'CONTACT_CONNECTED'},
    {id:'contact-missed',label:'未接听',businessKey:'CONTACT_MISSED'}
  ]};
  const schema={categoryId:'category-a',fields:[...(contactField?[contactDefinition]:[]),
    {id:'grade-field',businessKey:'intentLevel',type:'select',options:[
      {id:'grade-a',label:'A',businessKey:'A'},{id:'grade-b',label:'B',businessKey:'B'}
    ]},
    {id:'result-field',businessKey:'visitResult',type:'select',options:[{id:'consider',label:'待考虑',businessKey:'待考虑'}]}
  ]};
  const doc={defaultView:{Event:LocalEvent}};
  doc.defaultView.FormData=class {
    constructor(form){this.form=form;}
    get(name){return this.form.elements[name]?.value || '';}
    has(name){const field=this.form.elements[name];return Boolean(field&&!field.disabled&&(field.type!=='checkbox'||field.checked));}
  };
  const root=new Element('DIV');root.ownerDocument=doc;
  const form=new Element('FORM',{'data-followup-form':'','data-record':'lead-a','data-round':'task-a-01'});
  form.ownerDocument=doc;root.append(form);
  const button=new Element('BUTTON',{'data-wb-smart-fill':''});
  const status=new Element('SPAN',{'data-wb-smart-fill-status':''});
  const contactControl=new Select('contactStatus',contactChoices);
  const grade=new Select('intentLevel',grades);
  const result=new Select('result',[['','请选择'],['consider','待考虑']]);delete result.dataset.wbDetail;delete result.attrs['data-wb-detail'];
  const note=new Element('TEXTAREA',{name:'note'});
  const nextAt=new Element('INPUT',{name:'nextAt'});
  form.append(button,status,...(contactField?[contactControl]:[]),grade,result,note,nextAt);
  form.elements=Object.fromEntries(form.children.filter(child=>child.name).map(child=>[child.name,child]));
  contactControl.value=contact;
  const record={id:'lead-a',taskId:'task-a',roundId:'task-a-01',tenant:'tenant-a',brandId:'brand-a',
    taskStatus:'待办理',callState,callContact,callMode:'人工外呼',series:'N7',dealer:'门店样例'};
  let ownedRecord=record;
  const requests=[];
  const box={console,structuredClone,setTimeout,clearTimeout,Date,Math,document:{},
    DSession:{context:()=>current},
    DIntegrationApplications:{status:()=>access},
    DReview21DccFollowupFields:{fieldKey:field=>field.businessKey,taskForm:()=>schema},
    DSkynetSmartFill:{query:(context,payload)=>{const next=deferred();requests.push({context,payload,...next});return next.promise;}}
  };
  box.window=box;vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../js/workbench.js'),'utf8'),box,{filename:'workbench.js'});
  const api=box.DReview21Workbench.smartFill;
  assert.ok(api?.context&&api?.bind&&api?.apply,'Expected actual exported workbench smart-fill functions');
  const ui={root,canSave:()=>true};
  const owned=id=>ownedRecord?.id===id?ownedRecord:null;
  const bind=()=>api.bind(form,record,root,ui,owned);
  const change=async value=>{contactControl.value=value;await contactControl.fire('change');};
  const complete=async(index=0,values={intentLevel:'B',result:'待考虑',note:'【模拟】建议回访记录'})=>{
    requests[index].resolve({status:'available',values});await Promise.resolve();await Promise.resolve();
  };
  return {api,record,schema,form,root,button,status,contact:contactControl,grade,result,note,requests,bind,change,complete,
    setAccess:value=>{access=value;},setSession:value=>{current=value;},session:()=>current,
    setOwned:value=>{ownedRecord=value;}};
}

let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('manual connected selection enables pre-call fill without inventing telephone events',async()=>{
    const f=fixture();f.bind();assert.equal(f.button.disabled,true);
    await f.change('contact-connected');assert.equal(f.button.disabled,false);
    const before=JSON.stringify({callState:f.record.callState,callContact:f.record.callContact,callTiming:f.record.callTiming});
    const pending=f.button.click();await Promise.resolve();
    assert.equal(f.requests.length,1);assert.equal(f.requests[0].payload.call.contact,'已接通');
    await f.complete();await pending;
    assert.equal(f.grade.value,'grade-b');assert.equal(f.result.value,'consider');
    assert.equal(JSON.stringify({callState:f.record.callState,callContact:f.record.callContact,callTiming:f.record.callTiming}),before);
  });
  await test('the visible business contact field has priority over a connected telephone fact',async()=>{
    const f=fixture({callState:'aftercall',callContact:'已接通'});f.bind();
    assert.equal(f.button.disabled,true);
    await f.change('contact-connected');assert.equal(f.button.disabled,false);
    await f.change('contact-missed');assert.equal(f.button.disabled,true);
  });
  await test('legacy forms without a business contact field retain the actual-call fallback',async()=>{
    const f=fixture({contactField:false,callState:'aftercall',callContact:'已接通'});f.bind();
    assert.equal(f.button.disabled,false);assert.equal(f.api.context(f.record,f.schema,f.form).contact,'已接通');
  });
  await test('initial rendering uses only the saved draft of the current round',async()=>{
    const f=fixture();
    f.record.followupDraft={roundId:f.record.roundId,options:{contactStatus:'contact-connected'},details:{contactStatus:'已接通'}};
    assert.ok(f.api.context(f.record,f.schema).key);
    f.record.followupDraft.roundId='older-round';assert.equal(f.api.context(f.record,f.schema).key,'');
  });
  await test('a missing task or round never enables field-based smart fill',async()=>{
    const f=fixture({contact:'contact-connected'});f.record.taskId='';assert.equal(f.api.context(f.record,f.schema,f.form).key,'');
    f.record.taskId='task-a';f.record.roundId='';assert.equal(f.api.context(f.record,f.schema,f.form).key,'');
  });
  await test('disabled or removed select choices cannot enable fill merely because their raw ID says connected',async()=>{
    const f=fixture();const definition=f.schema.fields.find(field=>field.businessKey==='contactStatus');
    definition.options[0].id='已接通';definition.options[0].enabled=false;
    f.contact.options[1].value='已接通';f.contact.value='已接通';
    let actual=f.api.context(f.record,f.schema,f.form);assert.equal(actual.key,'');assert.match(actual.message,/失效|有效|重新/);
    definition.options=definition.options.filter(option=>option.id!=='已接通');
    actual=f.api.context(f.record,f.schema,f.form);assert.equal(actual.key,'');
    const textSchema={...f.schema,fields:[{id:'contact-text',businessKey:'contactStatus',type:'text'},...f.schema.fields.filter(field=>field.businessKey!=='contactStatus')]};
    assert.ok(f.api.context(f.record,textSchema,f.form).key,'Text contact aliases remain supported.');
  });
  await test('missing smart-fill association reports configuration rather than a false call-state reason',async()=>{
    const f=fixture({contact:'contact-connected',connected:false});f.bind();
    if(!f.button.disabled)await f.button.click();
    assert.match(f.status.textContent,/未配置|未关联|未启用/);assert.doesNotMatch(f.status.textContent,/通话接通后可用/);
    assert.equal(f.requests.length,0);
  });
  await test('contact A-B-A invalidates the old response even when the final contact is connected again',async()=>{
    const f=fixture({contact:'contact-connected'});f.bind();const first=f.button.click();await Promise.resolve();
    assert.equal(f.requests.length,1);await f.change('contact-missed');assert.equal(f.button.disabled,true);
    await f.change('contact-connected');assert.equal(f.button.disabled,false);
    const second=f.button.click();await Promise.resolve();assert.equal(f.requests.length,2);
    await f.complete(0,{intentLevel:'A',note:'过期建议'});await first;assert.equal(f.grade.value,'');assert.equal(f.note.value,'');
    await f.complete(1);await second;assert.equal(f.grade.value,'grade-b');
  });
  await test('manual grade and text are protected; contact is never overwritten by a suggestion',async()=>{
    const f=fixture({contact:'contact-connected'});f.grade.value='grade-a';f.note.value='人工记录';
    f.api.apply(f.form,f.schema,{contactStatus:'未接听',intentLevel:'B',note:'自动记录'});
    assert.equal(f.grade.value,'grade-a');
    assert.equal(f.note.value,'人工记录');assert.equal(f.contact.value,'contact-connected');
  });
  await test('smart fill populates a blank existing grade field without adding rating-confirmation state',async()=>{
    const f=fixture({contact:'contact-connected'});
    assert.ok(f.api.apply(f.form,f.schema,{intentLevel:'B'})>0);
    assert.equal(f.grade.value,'grade-b');
    assert.equal(f.grade.dataset.ratingOrigin,undefined);
    assert.equal(f.grade.dataset.ratingConfirmed,undefined);assert.equal(f.grade.dataset.ratingAdopted,undefined);
  });
  await test('a new round rejects an old fill response',async()=>{
    const f=fixture({contact:'contact-connected'});f.bind();const pending=f.button.click();await Promise.resolve();
    f.record.roundId='task-a-02';await f.complete();await pending;assert.equal(f.grade.value,'');
  });
  await test('an account or tenant change rejects an old fill response',async()=>{
    const f=fixture({contact:'contact-connected'});f.bind();const pending=f.button.click();await Promise.resolve();
    f.setSession({account:{id:'operator-b'},scope:{id:'tenant-b',kind:'tenant',tenant:{brandId:'brand-b'}}});
    await f.complete();await pending;assert.equal(f.grade.value,'');
  });
  await test('switching the owned task rejects an old fill response',async()=>{
    const f=fixture({contact:'contact-connected'});f.bind();const pending=f.button.click();await Promise.resolve();
    f.setOwned({...f.record,id:'another-lead'});await f.complete();await pending;assert.equal(f.grade.value,'');
  });
  await test('changing the smart-fill association rejects an old fill response',async()=>{
    const f=fixture({contact:'contact-connected'});f.bind();const pending=f.button.click();await Promise.resolve();
    f.setAccess({status:'connected',application:{id:'different-agent'}});await f.complete();await pending;
    assert.equal(f.grade.value,'');
  });
  await test('same appid with a different interface connection key rejects the previous response',async()=>{
    const f=fixture({contact:'contact-connected'});
    f.setAccess({status:'connected',application:{id:'mock-fill',connectionKey:'bailian-interface-one'}});
    f.bind();const pending=f.button.click();await Promise.resolve();
    assert.equal(f.requests[0].payload.applicationId,'mock-fill');
    assert.equal(f.requests[0].payload.connectionKey,'bailian-interface-one');
    f.setAccess({status:'connected',application:{id:'mock-fill',connectionKey:'bailian-interface-two'}});
    await f.complete();await pending;
    assert.equal(f.grade.value,'');assert.equal(f.result.value,'');assert.equal(f.note.value,'');
    assert.match(f.status.textContent,/不可用|暂无建议/);
  });
  await test('an unchanged interface connection key still applies valid suggestions',async()=>{
    const f=fixture({contact:'contact-connected'});
    f.setAccess({status:'connected',application:{id:'mock-fill',connectionKey:'bailian-interface-one'}});
    f.bind();const pending=f.button.click();await Promise.resolve();await f.complete();await pending;
    assert.equal(f.grade.value,'grade-b');assert.equal(f.result.value,'consider');
  });
  await test('a disabled interface rejects the old response even if its identifiers remain visible',async()=>{
    const f=fixture({contact:'contact-connected'});
    const application={id:'mock-fill',connectionKey:'bailian-interface-one'};
    f.setAccess({status:'connected',application});f.bind();const pending=f.button.click();await Promise.resolve();
    f.setAccess({status:'unconnected',application});await f.complete();await pending;
    assert.equal(f.grade.value,'');assert.equal(f.note.value,'');
  });
  console.log(`Verified ${passed} smart-fill linkage regressions.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
