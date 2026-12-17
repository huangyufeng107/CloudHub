'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(base,'js/workbench.js'),'utf8');
// Reuse the established event-capable form fixture without executing its suite.
const fixtureSource=fs.readFileSync(path.join(__dirname,'qa-smart-fill-linkage.cjs'),'utf8');
const dom=vm.runInNewContext(fixtureSource.slice(fixtureSource.indexOf('const camel ='),fixtureSource.indexOf('function deferred'))+
  '\n({Element,Select,LocalEvent})');
const {Element,Select,LocalEvent}=dom;
const originalMatches=Element.prototype.matches;
Element.prototype.matches=function(selector) {
  if(selector.startsWith('.'))return (this.className || '').split(/\s+/).includes(selector.slice(1));
  return originalMatches.call(this,selector);
};
Element.prototype.prepend=function(...nodes) {
  for(const node of [...nodes].reverse()) {node.parentElement=this;node.form=this.tagName==='FORM'?this:this.form;
    node.ownerDocument=this.ownerDocument;this.children.unshift(node);}
};
Element.prototype.remove=function() {
  if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(node=>node!==this);
  this.parentElement=null;this.isConnected=false;
};
const clone=value=>JSON.parse(JSON.stringify(value));
const rule=(id,condition,target,options,action='restrict',required=true)=>({id,name:id,enabled:true,categoryId:'CAT',assignmentRuleId:'RULE-A',
  conditions:[{fieldId:condition[0],values:condition[1]}],targetFieldId:target,values:options,action,required});
const resultGrades=rule('意向等级范围',['result',['intent']],'grade',['A','B']);
const fixedLost=rule('战败固定F',['result',['lost']],'grade',['F'],'fixed');
const chain=rule('A级结果原因',['grade',['A']],'reason',['R1'],'fixed');

function harness(rules=[resultGrades,fixedLost,chain],initial={},assignment={assignmentRuleId:'RULE-A',assignmentRuleVersion:'1.0'},callMode='人工外呼',extraFields=[]) {
  let context={account:{id:'OP'},scope:{id:'TEN',kind:'tenant',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'ENT'}}};
  const fields=[
    {id:'contact',businessKey:'contactStatus',label:'接触状态',type:'select',required:true,options:[
      {id:'connected',label:'已接通',businessKey:'CONTACT_CONNECTED'}, {id:'missed',label:'未接听',businessKey:'CONTACT_MISSED'}]},
    {id:'result',businessKey:'visitResult',label:'回访结果',type:'select',required:true,options:[
      {id:'intent',label:'意向线索下发',businessKey:'意向线索下发'},{id:'lost',label:'战败',businessKey:'战败'},
      {id:'other',label:'其他结果',businessKey:'其他结果'}]},
    {id:'grade',businessKey:'intentLevel',label:'意向级别',type:'select',required:false,
      options:['A','B','C','F'].map(id=>({id,label:'等级'+id,businessKey:id}))},
    {id:'reason',businessKey:'resultReason',label:'结果原因',type:'select',required:false,
      options:['R1','R2'].map(id=>({id,label:id==='R1'?'预约试驾':'其他原因',businessKey:id}))},
    {id:'multi',businessKey:'customMulti',label:'客户偏好',type:'multiselect',required:false,
      options:['M1','M2','M3'].map(id=>({id,label:id,businessKey:id}))},
    {id:'note',businessKey:'visitDesc',label:'回访描述',type:'textarea',required:true}
  ];
  fields.push(...extraFields);
  const schema={categoryId:'CAT',label:'培育线索',fields};
  const record={id:'REC',taskId:'TASK',roundId:'ROUND',categoryId:'CAT',category:'培育线索',tenant:'TEN',brandId:'BRAND',
    ownerId:'SEAT',callState:'aftercall',callMode,callContact:'已接通',followupHistory:[],skynet:{roundId:'ROUND',...assignment}};
  let uuid=0;
  const doc={defaultView:{Event:LocalEvent,crypto:{randomUUID:()=>String(++uuid)}}};
  doc.createElement=tag=>{const node=new Element(tag.toUpperCase());node.ownerDocument=doc;return node;};
  doc.defaultView.FormData=class {
    constructor(form){this.form=form;}
    get(name){const c=this.form.elements[name];return c&&!c.disabled?c.value:null;}
  };
  const root=doc.createElement('div'),form=new Element('FORM',{'data-followup-form':'','data-record':'REC','data-round':'ROUND'});
  form.ownerDocument=doc;root.append(form);
  const controls={};
  for(const field of fields) {
    const key=field.id==='multi'||extraFields.includes(field)?'field:'+field.id:field.businessKey,name=key==='visitResult'?'result':key==='visitDesc'?'note':key;
    const control=field.type==='textarea'?new Element('TEXTAREA',{name}):
      new Select(name,[['','请选择'],...field.options.map(option=>[key==='visitResult'?option.businessKey:option.id,option.label])],key);
    if(key==='visitResult'||key==='visitDesc'){delete control.attrs['data-wb-detail'];delete control.dataset.wbDetail;}
    else {control.dataset.wbFieldLabel=field.label;control.attrs['data-wb-field-label']=field.label;}
    control.required=field.required;control.multiple=field.type==='multiselect';
    const label=doc.createElement('label'),heading=doc.createElement('span');heading.textContent=field.label;
    label.append(heading,control);form.append(label);controls[field.id]=control;
    if(initial[field.id]!==undefined) {
      if(control.multiple)for(const option of control.options)option.selected=initial[field.id].includes(option.value);
      else control.value=initial[field.id];
    }
  }
  const nextAt=new Element('INPUT',{name:'nextAt'}),submit=new Element('BUTTON',{type:'submit'});
  form.append(nextAt,submit);form.elements=Object.fromEntries([...Object.values(controls),nextAt].map(control=>[control.name,control]));
  let stored={version:1,tenantId:'TEN',brandId:'BRAND',revision:1,rules:clone(rules)},broken=false;
  const box={console,Date,Math,structuredClone,Event:LocalEvent,
    localStorage:{getItem:()=>broken?'{invalid':stored.rules.length?JSON.stringify(stored):null,setItem:()=>{}},
    DReview21:{state:()=>({tenant:'TEN',records:[record]})},
    DSkynetConfig:{read:()=>({rules:[]}),version:(book,kind,id,version)=>
      ['RULE-A','RULE-B'].includes(id) && ['1.0','1.1'].includes(version) ? {id,version,categoryId:'CAT',tenantId:'TEN',brandId:'BRAND'} : null},
    DSkynetIntake:{completeRound:()=>({status:'待处理'})},
    DSession:{context:()=>context},DReview21DccFollowupFields:{fieldKey:field=>field.id==='multi'?'':field.businessKey,categoryId:label=>label==='培育线索'?'CAT':'',taskForm:()=>schema}};
  box.window=box;vm.createContext(box);
  for(const file of ['js/field-linkage-rules.js','js/field-linkage-workbench.js','js/workbench.js'])
    vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),box,{filename:file});
  vm.runInContext(source.slice(source.indexOf('  function readVisitDraft('),source.indexOf('  function draftKey(')),box);
  const helper=box.DFieldLinkageWorkbench;
  let draft;
  const api=helper.bind(form,{record,schema,context:()=>context,onChange:()=>{draft=box.readVisitDraft(form,record);}});
  async function change(key,value) {
    const control=controls[key];
    if(control.multiple)for(const option of control.options)option.selected=value.includes(option.value);
    else control.value=value;
    await control.fire('change');await Promise.resolve();
  }
  function formal() {
    const state={today:'2026-11-25',tenant:'TEN',records:[record],qualityCallAttempts:[]},saved=[];
    const ui={canSave:()=>true,toast:text=>saved.push({error:text}),save:message=>{saved.push({message,record:clone(record)});return true;}};
    Object.assign(box,{form,editingRecord:record,fieldLinkage:api,state,ui,seat:{id:'SEAT'},view:{queue:'following'},selectedTaskId:'TASK',
      owned:id=>id==='REC'?record:null,formSchema:schema,nativeWindow:doc.defaultView,
      definitions:new Map(fields.map(field=>[field.businessKey,field])),
      decideRound:()=>null,requiresNext:()=>false,leadStatus:()=>'',visitDrafts:new WeakMap(),
      focusWorkbenchTask:()=>{},nurtureHandoff:()=>false,legacyHandoffWritable:()=>false,analyzeCall:()=>{},
      DSession:box.DSession,draw:()=>{}});
    const start=source.indexOf('    form.addEventListener("submit", (event) => {');
    const end=source.indexOf('\n  }\n\n  sections.queue',start);
    assert(start>0&&end>start,'Actual formal submit handler must be located');
    vm.runInContext(source.slice(start,end),box,{filename:'actual-workbench-submit.js'});
    return {submit:()=>form.fire('submit'),saved,state};
  }
  return {box,helper,api,form,root,schema,fields,record,controls,change,formal,
    draft:()=>draft,setContext:value=>{context=value;},context:()=>context,
    setRules:value=>{stored={...stored,revision:stored.revision+1,rules:clone(value)};},breakStorage:()=>{broken=true;}};
}
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('real enum IDs, special result mapping and historical labels share one adapter',async()=>{
    const h=harness([], {contact:'connected',result:'意向线索下发',grade:'B'});
    const direct=h.helper.values(h.fields,h.form);
    assert.equal(direct.contact,'connected');assert.equal(direct.result,'intent');assert.equal(direct.grade,'B');
    const old=h.helper.values(h.fields,{result:'意向线索下发',details:{intentLevel:'等级B','field:multi':['M1','M2']}});
    assert.equal(old.grade,'B');assert.deepEqual(clone(old.multi),['M1','M2']);assert.equal(old.result,'intent');
  });
  await test('no rules and unmatched rules preserve values and basic required/disabled semantics',async()=>{
    const h=harness([], {contact:'connected',result:'其他结果',grade:'C',reason:'R2',note:'原记录'});
    assert.equal(h.controls.grade.value,'C');assert.equal(h.controls.grade.disabled,false);assert.equal(h.controls.grade.required,false);
    h.setRules([resultGrades]);h.api.sync();assert.equal(h.controls.grade.value,'C');assert.equal(h.controls.reason.value,'R2');
    assert(h.controls.grade.options.every(option=>!option.disabled));
  });
  await test('unrelated textarea and datetime keep later business-driven disabled and required changes',async()=>{
    const h=harness([],{contact:'connected',result:'其他结果',note:'原记录'});
    h.schema.fields.push({id:'next',businessKey:'nextVisitTime',label:'下次回访时间',type:'datetime',required:true});
    h.form.elements.nextAt.required=true;h.api.sync();
    for(const control of [h.controls.note,h.form.elements.nextAt]) {
      control.disabled=true;control.required=false;
    }
    h.api.sync();
    for(const control of [h.controls.note,h.form.elements.nextAt]) {
      assert.equal(control.disabled,true);assert.equal(control.required,false);
    }
    assert.equal(h.form.querySelector('[data-wb-field-linkage-hint="note"]'),null);
    assert.equal(h.form.querySelector('[data-wb-field-linkage-hint="next"]'),null);
  });
  await test('a released target stops tracking its old baseline and captures a new one only on reactivation',async()=>{
    const h=harness([resultGrades],{contact:'connected',result:'其他结果',grade:'B'});
    await h.change('result','意向线索下发');assert.equal(h.controls.grade.required,true);
    await h.change('result','其他结果');assert.equal(h.controls.grade.required,false);
    assert.equal(h.form.querySelector('[data-wb-field-linkage-hint="grade"]'),null);
    h.controls.grade.disabled=true;h.controls.grade.required=true;h.api.sync();
    assert.equal(h.controls.grade.disabled,true);assert.equal(h.controls.grade.required,true);
    await h.change('result','意向线索下发');await h.change('result','其他结果');
    assert.equal(h.controls.grade.disabled,true);assert.equal(h.controls.grade.required,true);
    h.controls.grade.disabled=false;h.controls.grade.required=false;h.api.sync();
    assert.equal(h.controls.grade.disabled,false);assert.equal(h.controls.grade.required,false);
  });
  await test('legal lower selection survives, illegal lower selection clears with a visible reason',async()=>{
    const h=harness([resultGrades],{contact:'connected',result:'其他结果',grade:'B'});
    await h.change('result','意向线索下发');assert.equal(h.controls.grade.value,'B');assert.equal(h.controls.grade.required,true);
    assert.equal(h.controls.grade.options.find(option=>option.value==='C').disabled,true);
    await h.change('result','其他结果');await h.change('grade','C');await h.change('result','意向线索下发');
    assert.equal(h.controls.grade.value,'');assert.match(h.form.querySelector('[data-wb-field-linkage-hint="grade"]').textContent,/清空.*重新选择/);
  });
  await test('multi-level fixed values lock the actual form and unlock when their condition ends',async()=>{
    const h=harness(undefined,{contact:'connected',result:'意向线索下发',grade:'A'});
    assert.equal(h.controls.reason.value,'R1');assert.equal(h.controls.reason.disabled,true);
    assert.equal(h.draft().details.resultReason,'预约试驾');assert.equal(h.draft().options.resultReason,'R1');
    await h.change('grade','B');assert.equal(h.controls.reason.disabled,false);assert.equal(h.controls.reason.value,'R1');assert.equal(h.controls.reason.required,false);
    await h.change('result','战败');assert.equal(h.controls.grade.value,'F');assert.equal(h.controls.grade.disabled,true);
    assert.equal(h.draft().details.intentLevel,'等级F');assert.equal(h.draft().options.intentLevel,'F');
    await h.change('result','其他结果');assert.equal(h.controls.grade.disabled,false);assert.equal(h.controls.grade.required,false);
    assert(h.controls.grade.options.every(option=>!option.disabled));
  });
  await test('multi-select limits keep allowed IDs and restore base options after upstream change',async()=>{
    const h=harness([rule('偏好范围',['result',['intent']],'multi',['M1','M2'])],
      {contact:'connected',result:'其他结果',multi:['M1','M3']});
    await h.change('result','意向线索下发');assert.deepEqual(clone(h.helper.values(h.fields,h.form).multi),['M1']);
    assert.equal(h.controls.multi.options.find(option=>option.value==='M3').disabled,true);
    await h.change('result','其他结果');assert.equal(h.controls.multi.options.find(option=>option.value==='M3').disabled,false);
  });
  await test('actual formal submit rejects DOM tampering and required omissions before persistence',async()=>{
    const h=harness([resultGrades],{contact:'connected',result:'意向线索下发',grade:'B',note:'原记录'}),flow=h.formal();
    h.controls.grade.options.find(option=>option.value==='C').disabled=false;h.controls.grade.value='C';
    await flow.submit();assert.equal(h.record.followupHistory.length,0);assert(flow.saved.some(item=>item.error));
    h.controls.grade.value='';await flow.submit();assert.equal(h.record.followupHistory.length,0);
  });
  await test('actual formal submit saves a fixed disabled value and freezes its exact rules snapshot',async()=>{
    const h=harness([fixedLost],{contact:'connected',result:'战败',note:'正式回访'}),flow=h.formal();
    assert.equal(h.controls.grade.disabled,true);await flow.submit();
    assert.equal(h.record.followupHistory.length,1,JSON.stringify(flow.saved));const visit=h.record.followupHistory[0];
    assert.equal(visit.details.intentLevel,'等级F');assert.equal(visit.fieldLinkageSnapshot.categoryId,'CAT');
    assert.equal(visit.fieldLinkageSnapshot.rules[0].id,'战败固定F');assert.equal(visit.taskId,'TASK');assert.equal(visit.roundId,'ROUND');
    assert.equal(visit.fieldLinkageSnapshot.assignmentRuleId,'RULE-A');assert.equal(visit.fieldLinkageSnapshot.assignmentRuleVersion,'1.0');
  });
  await test('the actual r18 submit preserves zero, one and multiple selected store identities on the formal round',async()=>{
    for(const [picked,expected] of [[[],[]],[['store-a'],['001']],[['store-a','store-b'],['001','002']]]){
      const field={id:'dealer-field',businessKey:'intentStore',label:'意向门店',type:'multiselect',required:false,
        options:[{id:'store-a',label:'甲门店',businessKey:'001'},{id:'store-b',label:'乙门店',businessKey:'002'}]};
      const h=harness([],{contact:'connected',result:'意向线索下发',note:'本轮正式提交','dealer-field':picked},
        undefined,'人工外呼',[field]);
      h.box.DSession.allowed=()=>true;h.box.DSession.roleKey=()=>'hq_ops';
      h.box.DReview21.state=()=>({tenant:'TEN',records:[h.record],seats:[{id:'SEAT',accountId:'OP',tenant:'TEN',enabled:true,bindingState:'已关联'}]});
      h.box.DSkynetIntake.usesRoundIntentStores=()=>true;
      h.box.document={querySelector:()=>({contentWindow:{DNativeContext:{context:h.context()}}})};
      vm.runInContext(fs.readFileSync(path.join(base,'js/intent-store-identity.js'),'utf8'),h.box);
      const flow=h.formal();await flow.submit();
      const saved=h.record.followupHistory[0];
      assert(saved,JSON.stringify(flow.saved));assert.equal(saved.intentStoreSetState.status,picked.length?'available':'empty');
      assert.deepEqual(clone(saved.intentStoreSet.stores.map(store=>store.code)),expected);
      assert.equal(saved.intentStoreSet.roundId,h.record.roundId);
      assert.deepEqual(clone(h.box.DIntentStoreIdentity.resolveSet(h.context(),h.record).stores.map(store=>store.code)),expected);
    }
  });
  await test('formal follow-up saves the selected foundation intent level alongside a separate letter grade',async()=>{
    const field={id:'purchase-intent',businessKey:'purchaseIntent',label:'本轮购车意向',type:'select',foundationDictionaryCode:'INTENT_LEVEL',
      options:[{id:'HIGH',label:'高',businessKey:'HIGH'},{id:'LOW',label:'低',businessKey:'LOW'}]};
    const h=harness([],{contact:'connected',result:'意向线索下发',grade:'B',note:'正式回访','purchase-intent':'LOW'},undefined,'人工外呼',[field]);
    vm.runInContext(fs.readFileSync(path.join(base,'js/dcc-followup-fields.js'),'utf8'),h.box);
    await h.formal().submit();
    const [visit]=h.record.followupHistory;
    assert.equal(visit.options.intentLevel,'B');
    assert.equal(visit.intentLevelSnapshot.taskId,h.record.taskId);
    assert.equal(visit.intentLevelSnapshot.roundId,h.record.roundId);
    assert.deepEqual(clone(visit.intentLevelSnapshot.selections),[{fieldId:'purchase-intent',optionId:'LOW',code:'LOW',label:'低'}]);
  });
  await test('new-lead native preset saves an actual intent enum through the formal submit handler',async()=>{
    const native={window:{}};
    vm.runInNewContext(fs.readFileSync(path.join(base,'base/js/modules/cloud.bundle.js'),'utf8'),native);
    const html=native.window.DNativeModules.cloud.html;
    const start=html.indexOf("  function defaults(brandId='') {"),end=html.indexOf('  const leadPresetIds',start);
    assert(start>=0 && end>start);
    const catalog=vm.runInNewContext(html.slice(start,end)+"\ndefaults('BRAND')",{
      root:{},DUnifiedCategories:{upgrade:value=>value},intentProfile:()=>({}),isMappingSeriesField:()=>false});
    const field=catalog.fields.find(f=>f.id==='intentionLevel');
    assert(catalog.types.find(t=>t.id==='lead').fields.some(ref=>ref.fieldId===field.id));
    const h=harness([],{contact:'connected',result:'意向线索下发',grade:'B',note:'正式回访',intentionLevel:'高意向'},undefined,'人工外呼',[field]);
    vm.runInContext(fs.readFileSync(path.join(base,'js/dcc-followup-fields.js'),'utf8'),h.box);
    await h.formal().submit();
    const [visit]=h.record.followupHistory;
    assert.equal(visit.options.intentLevel,'B');
    assert.equal(visit.options['field:intentionLevel'],'高意向');
    assert.equal(visit.intentLevelSnapshot.selections[0].code,'高意向');
  });
  await test('smart fill respects fixed values and limits, never changes manually selected contact',async()=>{
    const h=harness([fixedLost],{contact:'connected',result:'战败',note:'人工记录'});
    assert.equal(h.box.DReview21Workbench.smartFill.apply(h.form,h.schema,{intentLevel:'B',contactStatus:'missed',note:'AI'}),0);
    assert.equal(h.controls.grade.value,'F');assert.equal(h.controls.contact.value,'connected');assert.equal(h.controls.note.value,'人工记录');
    const ranged=harness([resultGrades],{contact:'connected',result:'意向线索下发'});
    assert.equal(ranged.box.DReview21Workbench.smartFill.apply(ranged.form,ranged.schema,{intentLevel:'C'}),0);
    assert.equal(ranged.controls.grade.value,'');
    assert.equal(ranged.box.DReview21Workbench.smartFill.apply(ranged.form,ranged.schema,{intentLevel:'B'}),1);
    assert.equal(ranged.controls.grade.value,'B');
  });
  await test('AI cannot fill an upstream value that would clear an existing human downstream choice',async()=>{
    const h=harness([resultGrades],{contact:'connected',grade:'C'});
    const count=h.box.DReview21Workbench.smartFill.apply(h.form,h.schema,{result:'意向线索下发'});
    assert.equal(count,0);assert.equal(h.controls.result.value,'');assert.equal(h.controls.grade.value,'C');
    await h.change('result','意向线索下发');assert.equal(h.controls.grade.value,'');
  });
  await test('only explicit rules may fix contact; the existing smart-fill gate recognizes its saved ID',async()=>{
    const h=harness([rule('显式固定接触',['result',['lost']],'contact',['connected'],'fixed')],{result:'战败'});
    assert.equal(h.controls.contact.disabled,true);assert.equal(h.draft().options.contactStatus,'connected');
    assert.equal(h.box.DReview21Workbench.smartFill.context(h.record,h.schema,h.form).contact,'已接通');
    await h.change('result','其他结果');assert.equal(h.controls.contact.disabled,false);
  });
  await test('same-round saved drafts retain fixed IDs across remount without changing telephone facts',async()=>{
    const h=harness([fixedLost],{contact:'connected',result:'战败',note:'同轮暂存'});
    const draft=h.draft(),before=JSON.stringify({state:h.record.callState,contact:h.record.callContact});
    assert.equal(draft.roundId,'ROUND');assert.equal(draft.options.intentLevel,'F');
    assert.equal(h.helper.values(h.fields,draft).grade,'F');assert.equal(JSON.stringify({state:h.record.callState,contact:h.record.callContact}),before);
  });
  await test('broken stored rules or a changed tenant fail closed without clearing human input',async()=>{
    const h=harness([resultGrades],{contact:'connected',result:'意向线索下发',grade:'B',note:'保留'});
    h.breakStorage();assert.equal(h.api.sync().ok,false);assert.equal(h.controls.grade.value,'B');assert.equal(h.api.validate().ok,false);
    const other=harness([],{contact:'connected',note:'保留'});other.setContext({...other.context(),scope:{...other.context().scope,id:'OTHER'}});
    assert.equal(other.api.validate().ok,false);assert.equal(other.controls.note.value,'保留');
  });
  await test('evaluate and validate use the task-bound assignment identity instead of UI or schema hints',async()=>{
    const h=harness([],{contact:'connected',grade:'B'}),seen=[];
    h.schema.assignmentRuleId='UNRELATED-UI-RULE';
    h.box.DFieldLinkageRules={evaluate:input=>{seen.push(clone(input));return {ok:true,values:input.values,constraints:{},changes:[]};},
      validate:input=>{seen.push(clone(input));return {ok:true};}};
    h.api.sync();h.api.validate();
    assert.equal(seen.length,2);for(const input of seen){assert.equal(input.assignmentRuleId,'RULE-A');assert.equal(input.assignmentRuleVersion,'1.0');assert.equal(input.categoryId,'CAT');}
  });
  await test('different assignment rules in the same classification apply only their own linkage constraints',async()=>{
    const other={...resultGrades,id:'另一分配规则',assignmentRuleId:'RULE-B',values:['C']};
    const a=harness([resultGrades,other],{contact:'connected',result:'意向线索下发',grade:'B'});
    const b=harness([resultGrades,other],{contact:'connected',result:'意向线索下发',grade:'C'},
      {assignmentRuleId:'RULE-B',assignmentRuleVersion:'1.0'});
    assert.equal(a.controls.grade.value,'B');assert.equal(a.controls.grade.options.find(option=>option.value==='C').disabled,true);
    assert.equal(b.controls.grade.value,'C');assert.equal(b.controls.grade.options.find(option=>option.value==='B').disabled,true);
  });
  await test('a changed task assignment, version, owner, task ID or field source invalidates the old form without changing values',async()=>{
    const mutations=[h=>{h.record.skynet.assignmentRuleId='RULE-B';},h=>{h.record.skynet.assignmentRuleVersion='1.1';},
      h=>{h.record.ownerId='OTHER';},h=>{h.record.taskId='OTHER';},h=>{h.schema.fields[0].options[0].id='CHANGED';}];
    for(const mutate of mutations){
      const h=harness([],{contact:'connected',grade:'B',note:'保留原填写'});mutate(h);
      assert.equal(h.api.sync().ok,false);assert.equal(h.api.validate().ok,false);
      assert.equal(h.controls.grade.value,'B');assert.equal(h.controls.note.value,'保留原填写');
    }
  });
  await test('rebinding a reused form cannot silently replace its original assignment session',async()=>{
    const h=harness([],{contact:'connected',grade:'B'}),record={...h.record,skynet:{...h.record.skynet,assignmentRuleId:'RULE-B'}};
    const rebound=h.helper.bind(h.form,{record,schema:h.schema,context:()=>h.context()});
    assert.equal(rebound,h.api);assert.equal(rebound.validate().ok,false);assert.equal(h.controls.grade.value,'B');
  });
  await test('an unchanged refreshed descriptor retains the session while later mutations of its source are detected',async()=>{
    const h=harness([],{contact:'connected',grade:'B'}),record=clone(h.record),schema=clone(h.schema);
    const rebound=h.helper.bind(h.form,{record,schema,context:()=>h.context()});assert.equal(rebound,h.api);assert(rebound.validate().ok);
    record.skynet.assignmentRuleVersion='1.1';assert.equal(rebound.validate().ok,false);assert.equal(h.controls.grade.value,'B');
  });
  await test('legacy tasks with no assignment identity do not adopt a new rule or infer the UI-selected template',async()=>{
    const h=harness([fixedLost],{contact:'connected',result:'战败',grade:'B'},{});
    assert.equal(h.controls.grade.value,'B');assert.equal(h.controls.grade.disabled,false);assert(h.api.validate().ok);
    const seen=[];h.box.DFieldLinkageRules={validate:input=>{seen.push(input);return {ok:true};}};
    h.schema.assignmentRuleId='RULE-A';h.api.validate();assert.equal(seen[0].assignmentRuleId,'');assert.equal(seen[0].assignmentRuleVersion,'');
  });
  const configFor=(values,action='restrict')=>({conditions:[{fieldId:'result',values:['intent']}],targetFieldId:'grade',values,action,required:true});
  const splitRule=(human,ai)=>({id:'按呼叫方式配置',name:'按呼叫方式配置',enabled:true,categoryId:'CAT',assignmentRuleId:'RULE-A',modeConfigs:{human,ai}});
  await test('human forms apply their rules, while AI forms register no linkage session or snapshot',async()=>{
    const split=splitRule(configFor(['A','B']),configFor(['C']));
    const human=harness([split],{contact:'connected',result:'意向线索下发',grade:'B'});
    const ai=harness([split],{contact:'connected',result:'意向线索下发',grade:'C'},undefined,'AI 外呼');
    assert.equal(human.controls.grade.value,'B');
    assert.equal(human.controls.grade.options.find(option=>option.value==='C').disabled,true);
    assert.equal(human.api.validate().snapshot.callModeGroup,'human');
    assert.equal(ai.api,null);
    assert.equal(ai.controls.grade.value,'C');
    assert(ai.controls.grade.options.every(option=>!option.disabled));
    ai.breakStorage();
    const result=ai.helper.validate(ai.record,ai.schema,ai.form,ai.context());
    assert(result.ok);assert.equal(result.snapshot,undefined);
  });
  await test('retired AI-only rules do not affect human forms',async()=>{
    const human=harness([splitRule(null,configFor(['C']))],{contact:'connected',result:'意向线索下发',grade:'B'});
    assert.equal(human.controls.grade.value,'B');assert.equal(human.api.validate().snapshot.rules.length,0);
  });
  await test('actual call provenance wins over UI hints and only manual or predictive share one form session',async()=>{
    const h=harness([],{contact:'connected',grade:'B'}),seen=[];
    h.schema.callMode='AI 外呼';h.record.requiredMode='AI 外呼';
    h.box.DFieldLinkageRules={evaluate:input=>{seen.push(clone(input));return {ok:true,values:input.values,constraints:{},changes:[]};},
      validate:input=>{seen.push(clone(input));return {ok:true};}};
    h.api.sync();assert.equal(seen[0].callMode,'人工外呼');
    h.record.callMode='预外呼';assert(h.api.validate().ok);assert.equal(seen.at(-1).callMode,'预外呼');
    h.record.callMode='AI 外呼';assert.equal(h.api.sync().ok,false);assert.equal(h.api.validate().ok,false);assert.equal(h.controls.grade.value,'B');
  });
  await test('missing or unsupported actual call modes do not fall back to a telephone UI or a conflicting human assignment hint',async()=>{
    for(const mode of ['', '企微培育', 'unknown-mode']){
      const h=harness([splitRule(configFor(['A']),configFor(['C']))],{contact:'connected',result:'意向线索下发',grade:'B'},undefined,mode);
      if(mode)h.record.requiredMode='人工外呼';
      assert.equal(h.controls.grade.value,'B');assert.equal(h.helper.callModeOf(h.record),'');assert.equal(h.api.validate().snapshot.callModeGroup,'');
    }
    const visit=harness([],{contact:'connected'},undefined,'');
    visit.record.followupHistory.push({roundId:'ROUND',callMode:'预外呼'});
    assert.equal(visit.helper.callModeOf(visit.record),'预外呼');
  });
  await test('formal human visits freeze the shared human mode and AI results bypass that snapshot',async()=>{
    const h=harness([fixedLost],{contact:'connected',result:'战败',note:'模式来源冻结'}),formal=h.formal();
    await formal.submit();const snapshot=h.record.followupHistory[0].fieldLinkageSnapshot;
    assert.equal(snapshot.callModeGroup,'human');
    h.record.callMode='预外呼';assert(h.helper.validate(h.record,h.schema,h.form,h.context(),snapshot).ok);
    h.record.callMode='AI 外呼';const ai=h.helper.validate(h.record,h.schema,h.form,h.context(),snapshot);assert(ai.ok);assert.equal(ai.snapshot,undefined);
  });
  await test('matching prefill leaves workbench textarea editable, preserves manual text and respects deliberate deletion',async()=>{
    const config={...rule('回访文案',['result',['intent']],'note',[],'prefill',false),prefillText:'客户有意向，请补充'};
    const h=harness([config],{contact:'connected',result:'其他结果',note:''});assert.equal(h.controls.note.value,'');
    await h.change('result','意向线索下发');assert.equal(h.controls.note.value,config.prefillText);
    assert.equal(h.controls.note.disabled,false);assert.equal(h.helper.isFixed(h.controls.note),false);
    h.controls.note.value='手动修改';await h.controls.note.fire('input');
    await h.change('result','其他结果');await h.change('result','意向线索下发');assert.equal(h.controls.note.value,'手动修改');
    h.controls.note.value='';await h.controls.note.fire('input');
    assert.equal(h.controls.note.value,'');assert.match(h.api.validate().errors.join(),/回访描述/);
    const initial=harness([config],{contact:'connected',result:'意向线索下发',note:'原有文本'});
    assert.equal(initial.controls.note.value,'原有文本');
  });
  console.log('Verified '+passed+' workbench field-linkage regressions.');
})().catch(error=>{console.error(error);process.exitCode=1;});
