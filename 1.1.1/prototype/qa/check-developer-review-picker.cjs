/* Developer review: all interface choices use a provisional dialog; parameter
 * mapping uses manually named properties from every selected upstream record. */
'use strict';
const assert=require('node:assert/strict');
const {harness:pickerHarness,stores,key,tick}=require('./check-business-store-picker.cjs');
const {harness,makeField,linked}=require('./check-business-generic-dependency.cjs');
let assertions=0;
const check=(v,m)=>{assert.ok(v,m);assertions++;};
const equal=(v,e,m)=>{assert.deepEqual(JSON.parse(JSON.stringify(v)),e,m);assertions++;};
const keys=h=>h.node.rows.filter(row=>row.checkbox.checked).map(row=>row.dataset.storeRow);
const generic=(multiple=false,kind='series')=>{
  const h=pickerHarness();h.options.kind=kind;h.options.multiple=multiple;h.state.multiple=multiple;return h;
};
const mapping=(options={})=>{
  const h=harness([makeField('A',options),linked('B','A','lookupKey','unlistedCode')]);
  h.caps.A.returnFields=[];h.caps.B.queryConditions=[];
  Object.assign(h.rows.A[0],{unlistedCode:'U1',region:0,enabled:false});
  Object.assign(h.rows.A[1],{unlistedCode:'U2',region:1,enabled:true});
  return h;
};
(async()=>{
  let p=generic();check(p.picker.open(p.options),'single series opens its shared interface dialog');await tick();
  check(p.node.markup.includes('车系名称')&&p.node.markup.includes('车系编码'),'series name and code appear in search and table');
  check(p.node.markup.includes('<th>序号</th><th>车系名称</th><th>车系编码</th><th class="store-picker-select-column">勾选</th>'),'series table has the four reviewed columns in order');
  check(!p.node.markup.includes('data-store-filter="province"')&&!p.node.markup.includes('门店业务类型'),'series dialog does not expose store filters or columns');
  check(p.node.querySelector('[data-store-rows]').innerHTML.includes('type="radio"'),'single series shows a radio selector');
  p.stage(key('N01'));p.stage(key('N02'));equal(keys(p),[key('N02')],'staging a second radio replaces the provisional first choice');
  check(p.events.chosen.length===0,'radio changes do not write the followup draft');
  p.stage(key('N02'));equal(keys(p),[key('N02')],'clicking an already chosen radio preserves its selection');
  p.button('cancel').fire('click');check(!p.node&&p.events.chosen.length===0,'cancel leaves original single value untouched');

  p=generic();p.state.current=[stores[0]];p.picker.open(p.options);await tick();
  equal(keys(p),[key('N01')],'single current selection is prechecked only after a complete query');
  p.stage(key('N02'));p.confirm();equal(p.events.chosen,[[key('N02')]],'confirm commits exactly one reviewed key');
  p=generic();p.picker.open(p.options);await tick();p.confirm();equal(p.events.chosen,[[]],'single optional field can explicitly confirm a cleared choice');

  p=generic(true,'generic');p.picker.open(p.options);await tick();
  check(p.node.markup.includes('<th>名称</th><th>编码</th>')&&p.node.querySelector('[data-store-rows]').innerHTML.includes('type="checkbox"'),'generic multi interface uses the same four-column dialog with checkboxes');
  p.stage(key('N01'));p.stage(key('N02'));check(p.events.chosen.length===0&&keys(p).length===2,'generic multiple choices remain provisional together');
  p.field('name').value='二店';p.field('name').fire('input');p.search();await tick();
  equal(p.node.rows.map(row=>row.dataset.storeRow),[key('N02')],'name substring filter matches the whole current result');
  check(p.button('selection').textContent.startsWith('已选 2 项'),'search keeps provisional selections outside the visible filter');
  p.field('code').value='n02';p.field('code').fire('input');p.search();await tick();
  equal(p.node.rows.map(row=>row.dataset.storeRow),[key('N02')],'code substring matching is case insensitive');
  p.confirm();equal(p.events.chosen,[[key('N01'),key('N02')]],'filtered multi confirmation includes every intentionally checked key');

  p=generic(true);p.picker.open(p.options);await tick();p.stage(key('N01'));p.state.stamp='new-upstream';p.picker.refresh();
  check(p.button('confirm').disabled&&p.node.rows.length===0,'changing upstream invalidates staged dialog choices');
  p.confirm();check(!p.events.chosen.length,'stale dialog stamp cannot write');
  p=generic();p.state.status='complete';p.state.items=structuredClone(stores);p.setQuery(async()=>{throw Error('network');});p.picker.open(p.options);await tick();
  check(p.node.rows.length===0&&p.button('confirm').disabled,'failed fresh query cannot authorize cached series rows');
  p=generic();p.picker.open(p.options);await tick();p.state.multiple=true;p.picker.refresh();
  check(!p.node&&!p.events.chosen.length,'a selection-mode change closes the obsolete dialog without committing');

  let h=mapping();await h.pick('A','A1');
  check(h.values.A.sourceValues.unlistedCode==='U1','an adapter property survives selection even when dictionary return metadata is empty');
  equal(h.condition('B').params,{lookupKey:'U1'},'a manually entered unknown output key maps to a manually entered downstream name');
  check((await h.query('B')).ok,'manual mapping does not require declared dictionary inputs or outputs');
  check(h.F.control(h.field('A'),h.values.A,'seat-followup','AgentWorkbench.setFollowup',h.call,h.values).includes('aria-haspopup="dialog"'),'generic single field announces a dialog trigger');
  h.F.open('seat-followup','A');await tick();check(h.pickers.at(-1).multiple===false&&h.pickers.at(-1).kind==='generic','runtime passes explicit field single mode and generic kind to the shared dialog');
  h.field('B').parameterBinding.sourceValueKey='region';equal(h.condition('B').params,{lookupKey:0},'undeclared numeric zero is transmitted');
  h.field('B').parameterBinding.sourceValueKey='enabled';equal(h.condition('B').params,{lookupKey:false},'undeclared boolean false is transmitted');
  h.field('B').parameterBinding.sourceValueKey='notProvided';check(!h.condition('B').ready&&h.condition('B').missingParameters.includes('lookupKey'),'missing required manually named property blocks the request');
  h.field('B').parameterBinding.required=false;equal(h.condition('B').params,{},'missing optional manually named property omits only its parameter');

  h=mapping({selectionMode:'multiple'});await h.query('A');
  check(h.F.chooseMany('seat-followup','A',[key('A1','TEST'),key('A2','TEST')]),'field-level multiple mode can choose multiple generic source records');
  equal(h.condition('B').params,{lookupKey:['U1','U2']},'all selected upstream attributes are passed as an array without choosing a first item');
  h.F.open('seat-followup','A');await tick();check(h.pickers.at(-1).multiple===true&&h.pickers.at(-1).getState().current.length===2,'generic multiple runtime and dialog agree on storage mode');
  const saved=structuredClone(h.values.A);h.set('A',[saved[0],{...saved[1],sourceValues:{...saved[1].sourceValues,unlistedCode:''}}]);
  check(!h.condition('B').ready,'required array mapping stops when any selected record lacks the property');
  h.field('B').parameterBinding.required=false;h.render();equal(h.condition('B').params,{lookupKey:['U1']},'optional array mapping skips only the empty selected-record attribute');
  const before=h.condition('B').stamp;h.set('A',[saved[1],saved[0]]);check(h.condition('B').stamp!==before,'the complete upstream collection participates in the query stamp');
  const held=h.delay('B'),pending=h.query('B');await Promise.resolve();h.set('A',[saved[0]]);held.resolve(h.rows.B);
  check(!(await pending).ok,'a late request from an older multi-source collection is rejected');

  h=mapping();h.field('A').type='text';h.field('B').parameterBinding.sourceValueKey='value';h.render();
  check(!h.condition('B').ready,'an empty required ordinary source blocks the downstream query');
  h.set('A','华南');equal(h.condition('B').params,{lookupKey:'华南'},'an ordinary custom field is a supported upstream source through value');
  check((await h.query('B')).ok&&h.queries.at(-1).params.lookupKey==='华南','ordinary custom-field input reaches the actual adapter dispatch');
  const waiting=h.delay('B'),late=h.query('B');await Promise.resolve();h.set('A','华北');waiting.resolve(h.rows.B);check(!(await late).ok,'ordinary input change invalidates an in-flight downstream response');
  h.field('A').type='multiselect';h.field('A').options=[{id:'a',label:'甲'},{id:'b',label:'乙'}];h.render();h.set('A',['a','b']);equal(h.condition('B').params,{lookupKey:['a','b']},'ordinary multiselect values are passed as the full array');
  h.field('B').parameterBinding.sourceValueKey='arbitraryProperty';check(!h.condition('B').ready,'ordinary fields do not invent record properties beyond their configured value');
  h.field('B').parameterBinding.sourceValueKey='__proto__';check(!h.condition('B').ready&&h.condition('B').configurationError,'unsafe manual names are rejected before dispatch');
  console.log(JSON.stringify({ok:true,assertions,scope:'shared single/multiple dialog, fuzzy filters, cancel/confirm, stale/failure safeguards, manual metadata-free mappings and ordinary/multiple upstream values'}));
})().catch(error=>{console.error(error);process.exitCode=1;});
