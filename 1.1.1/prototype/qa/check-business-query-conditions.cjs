'use strict';
const {install:installGeneric}=require('./fixtures/current-generic.cjs');
/* Current-schema checks. Retired compatibility evidence: qa/retired/compatibility/check-business-query-conditions.cjs. */
/* Manual query mappings, exercised through the real local models and field editor.
 * All storage and metadata overrides below live in an isolated VM; no real interface is called.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
const copy = value => JSON.parse(JSON.stringify(value));
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let passed = 0;
const check = (value, message) => { assert.ok(value, message); passed += 1; };
const equal = (actual, expected, message) => { assert.deepEqual(copy(actual), copy(expected), message); passed += 1; };

function harness() {
  const scope = {enterpriseId:'e1', tenantId:'t1'}, storage = new Map(), notices = [], events = [];
  const nodes = new Map(), overrides = new Map();
  let layer = '';
  const w = {
    console, structuredClone, setTimeout, clearTimeout,
    CustomEvent: class { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } },
    crypto: require('node:crypto').webcrypto,
    localStorage:{getItem:key=>storage.get(key) ?? null, setItem:(key,value)=>storage.set(key,String(value))},
    AppState:{
      get:()=>({...scope,accountId:'a1',sessionId:'s1',activeDomain:'CLOUD_CONTACT_CENTER'}),
      effectiveAccess:()=>({roleCode:'SUPER_ADMIN',valid:true}),
      isReady:()=>true, isSuper:()=>true, canMenu:()=>true, authorizeObject:()=>true
    },
    CloudCallData:{instances:[{enterpriseId:scope.enterpriseId,status:'RUNNING'}],tenants:[{...scope,name:'模拟租户',status:'启用',capabilitySet:['CLOUD_CONTACT_CENTER']}],calls:[]},
    dispatchEvent:event=>events.push(event), addEventListener:()=>{},
    PlatformUI:{
      escape:esc, status:()=>'', pageHeader:()=>'', toolbar:()=>'', table:()=>'', empty:()=>'',
      closeLayer:()=>{}, openLayer:(_id,html)=>{layer=html; nodes.clear();}
    },
    RouteRuntime:{refreshCurrent:()=>{}}, showToast:message=>notices.push(message),
    document:{
      getElementById:id=>{
        if (!new RegExp('id=["\']'+id+'["\']').test(layer)) return null;
        if (!nodes.has(id)) nodes.set(id,{textContent:'',innerHTML:'',value:'',hidden:false});
        return nodes.get(id);
      },
      querySelector:()=>null
    }
  };
  w.window=w;
  vm.createContext(w);
  const load=file=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),w,{filename:file});
  load('config/customer-intent-profile.js');load('mock/mapping-series-data.js');load('js/components/mapping-series-adapter.js');load('js/components/business-data.js');
  const realData=w.BusinessData;
  // The real adapter owns every method. Tests can vary a capability's descriptive
  // declaration without adding any editable parameter or alternate data source.
  w.BusinessData={...realData, capability:id=>overrides.has(id)?copy(overrides.get(id)):realData.capability(id)};
  load('js/components/customer-business.js');installGeneric(w,{scope});
  load('js/pages/business-categories.js');
  const M=w.CustomerBusiness,P=w.BusinessConfiguration;
  P.render();
  return {
    scope,storage,w,M,P,D:realData,initialRaw:storage.get(M.storageKey),notices,events,
    layer:()=>layer,
    error:()=>nodes.get('business-config-error')?.textContent || '',
    capability:(id,value)=>overrides.set(id,copy(value)),
    raw:()=>storage.get(M.storageKey),
    open:id=>{P.open('field',id);return layer;}
  };
}

function select(html,id) {
  const match=html.match(new RegExp('<select\\b([^>]*\\bid=["\']'+id+'["\'][^>]*)>([\\s\\S]*?)</select>'));
  if (!match) return null;
  const options=Array.from(match[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g),row=>({
    value:row[1].match(/\bvalue=["']([^"']*)["']/)?.[1] ?? '',
    selected:/\bselected\b/.test(row[1]), disabled:/\bdisabled\b/.test(row[1]), text:row[2]
  }));
  return {disabled:/\bdisabled\b/.test(match[1]),options};
}
const dependencyId='business-field-series-dependency';
function newField(id,dictionaryId,depends=[]) {
  return {id,label:'测试 '+id,type:'interface',dictionaryId,depends,useQueryConditions:depends.length>0,...(depends.length?{parameterBinding:{parameterName:'seriesCode',sourceValueKey:'code',required:true}}:{}),businessKey:'',options:[],enabled:true};
}

function declarationsAndProjection() {
  const h=harness(),{D,M,scope}=h;
  check(D.available('d-fixture-series',scope)&&D.available('d-fixture-store',scope),'real adapter authorizes both seeded sources in the isolated tenant');
  equal(D.capability('series').queryConditions,[],'series lookup declares no query conditions');
  equal(D.capability('stores').queryConditions,[{key:'seriesCode',label:'车系',required:false,sourceKind:'series',sourceCardinality:'single',valueKey:'code',valueType:'string',valueDomain:'demo.catalog-series-code',valueDomainLabel:'目录车系编码',help:'可按关联字段的车系编码查询门店；不使用其他字段时，查询当前租户全部可用门店。'}],'store lookup declares one optional single-source series-code condition with an explicit type and identifier domain');
  equal(M.queryConditions(M.getField('genericSeries',scope)),[],'series field resolves conditionless selected capability');
  equal(M.queryConditions(M.getField('genericStore',scope)),D.capability('stores').queryConditions,'store field resolves its selected dictionary capability');
  equal(M.queryConditions({type:'text'}),[],'ordinary fields have no query conditions');
  equal(M.queryConditions({type:'interface',dictionaryId:'d-missing'}),[],'missing source does not invent conditions');
  const read=M.queryConditions(M.getField('genericStore',scope));read[0].label='不应写回';
  check(M.queryConditions(M.getField('genericStore',scope))[0].label==='车系','query-condition projection cannot mutate integration metadata');
  check(Object.isFrozen(D.capabilities)&&Object.isFrozen(D.capabilities[1].queryConditions[0]),'integration declarations are immutable in the actual adapter');
}

function editorUsesDeclarations() {
  const h=harness(),{M,P,scope}=h;
  let html=h.open('genericStore'),binding=select(html,dependencyId);
  check(html.includes('取数接口')&&html.includes('请选择取数接口'),'field editor uses the reviewed source label');
  check(html.includes('查询时是否需要其他字段配合'),'query dependency remains an explicit yes/no configuration');
  check(binding?.options.find(row=>row.value==='genericSeries')?.selected,'existing source remains selected');
  check(!binding.options.some(row=>row.value==='genericStore')&&binding.options.some(row=>row.value==='plannedStoreName'),'source list includes ordinary custom fields and excludes the field being edited');
  check(/<input[^>]+id="business-field-source-value-key"/.test(html)&&/<input[^>]+id="business-field-parameter-name"/.test(html),'both source attribute and target parameter are manually editable inputs');
  check(html.includes('普通字段')&&html.includes('value'),'the editor explains how ordinary fields provide their current value');
  const declared=h.D.capability('stores');declared.queryConditions=[];h.capability('stores',declared);html=h.open('genericStore');
  check(select(html,dependencyId)?.options.some(row=>row.value==='genericSeries'&&row.selected),'removing optional metadata does not erase an existing manual mapping');
  P.open('field');P.setBasic('type','interface-single');P.setDictionary('d-fixture-store');
  check(select(h.layer(),'business-field-use-query-conditions')?.options.find(row=>row.value==='false')?.selected,'an interface without metadata begins as an independent lookup');
  P.setUseQueryConditions(true);P.setDependency('plannedStoreName');
  check(select(h.layer(),dependencyId)?.options.find(row=>row.value==='plannedStoreName')?.selected,'metadata-free interface accepts an ordinary custom-field source');
  P.setParameterBinding('sourceValueKey','value');P.setParameterBinding('parameterName','customKeyword');P.setParameterBinding('required',false);
  check(!h.error(),'manual source and downstream names do not require dictionary schema declarations');
  html=h.open('genericSeries');check(!select(html,dependencyId)&&select(html,'business-field-use-query-conditions'),'a conditionless interface can still opt into generic dependency configuration');
  P.setUseQueryConditions(true);check(select(h.layer(),dependencyId)&&!select(h.layer(),dependencyId).options.some(row=>row.value==='genericSeries'),'source list excludes a conditionless field itself as well');
  check(h.raw()===h.initialRaw,'previewing or changing an unsaved mapping does not write the catalog');
}

function modelRejectsInvalidBindings() {
  const h=harness(),{M,scope}=h,original=M.catalog(scope);
  let result=M.saveField({...newField('missingBinding','d-fixture-store'),useQueryConditions:true,parameterBinding:{parameterName:'seriesCode',sourceValueKey:'code',required:true}},scope);
  check(!result.ok&&result.message.includes('关联字段'),'enabled dependencies require one source field');
  check(!M.saveField(newField('unknownBinding','d-fixture-store',['noSuchField']),scope).ok,'unknown source is rejected');
  check(!M.saveField(newField('selfBinding','d-fixture-store',['selfBinding']),scope).ok,'self dependency is rejected');
  check(!M.saveField(newField('twoBindings','d-fixture-store',['genericSeries','plannedStoreName']),scope).ok,'each mapping list uses exactly one upstream field');
  check(!M.saveField({...newField('invalidName','d-fixture-store',['genericSeries']),parameterBinding:{parameterName:'__proto__',sourceValueKey:'code',required:false}},scope).ok,'unsafe manually entered names are rejected');
  check(!M.saveField(newField('textCode','d-fixture-store',['plannedStoreName']),scope).ok,'ordinary source must explicitly use value rather than an interface property name');
  check(h.raw()===h.initialRaw,'invalid mappings do not rewrite configuration');equal(M.catalog(scope).fields,original.fields,'invalid attempts preserve every original field');
  const ordinary=newField('textBinding','d-fixture-store',['plannedStoreName']);ordinary.parameterBinding={parameterName:'keyword',sourceValueKey:'value',required:false};
  check(M.saveField(ordinary,scope).ok,'ordinary fields can provide a manually configured value parameter');
  check(M.saveField(newField('storeBinding','d-fixture-store',['genericStore']),scope).ok,'multi-select interfaces may be used as upstream sources');
  check(M.saveField({...newField('seriesWithBinding','d-fixture-series',['genericSeries']),parameterBinding:{parameterName:'parentCode',sourceValueKey:'unlistedProperty',required:false}},scope).ok,'configuration does not require the chosen interface to declare its input or output names');
  const success=M.saveField(newField('anotherStore','d-fixture-store',['genericSeries']),scope);check(success.ok,'existing series field remains an accepted source');
  const saved=M.getField('anotherStore',scope);equal(saved.depends,['genericSeries'],'source identity is stored independently from parameter mappings');
  check(!Object.hasOwn(saved,'queryConditions')&&!Object.hasOwn(saved,'sourceKind'),'adapter schema hints are not copied into field storage');
}

function editorChangesAndGuards() {
  const h=harness(),{M,P,scope}=h;
  P.open('field');P.setBasic('label','手动接口条件');P.setBasic('type','interface-single');
  check(h.layer().includes('请选择取数接口'),'new interface fields first ask for their source');
  P.setDictionary('d-fixture-store');P.setUseQueryConditions(true);P.save();
  check(h.error().length>0&&!M.catalog(scope).fields.some(row=>row.label==='手动接口条件'),'missing source cannot save a partial configuration');
  P.setDependency('plannedStoreName');P.setParameterBinding('sourceValueKey','value');P.setParameterBinding('parameterName','keyword');P.setParameterBinding('required',false);P.save();
  let saved=M.catalog(scope).fields.find(row=>row.label==='手动接口条件');check(saved?.depends[0]==='plannedStoreName'&&M.parameterBindings(saved)[0].sourceValueKey==='value','ordinary source and typed-in names save through the real editor');
  P.open('field',saved.id);P.setDictionary('d-fixture-series');
  check(select(h.layer(),dependencyId)?.options.some(row=>row.value==='plannedStoreName'&&row.selected),'switching to a source with no declared inputs retains the explicit manual condition');P.save();
  saved=M.getField(saved.id,scope);check(saved.dictionaryId==='d-fixture-series'&&saved.depends[0]==='plannedStoreName','manual condition survives the interface change');
  P.open('field',saved.id);P.setUseQueryConditions(false);check(!select(h.layer(),dependencyId),'disabling conditions hides unnecessary source configuration');P.save();
  saved=M.getField(saved.id,scope);check(saved.depends.length===0&&M.parameterBindings(saved).length===0,'explicit independent mode clears both source and mapping definitions');
  h.open('genericStore');P.setDependency('genericStore');P.save();check(M.getField('genericStore',scope).depends[0]==='genericSeries','self selection cannot replace the valid saved source');
}

function unavailableSourcesRemainEditable() {
  const h=harness(),{M,P,scope,D}=h;
  const category=M.get('lead',scope);
  category.fields.filter(row=>['genericSeries','genericStore'].includes(row.fieldId)).forEach(row=>{row.enabled=false;row.required=false;});
  check(M.save(category,scope).ok,'category can hide the pair before disabling its source field');
  check(M.saveField({...M.getField('genericSeries',scope),enabled:false},scope).ok,'unused series field may be disabled');
  let html=h.open('genericStore'), binding=select(html,dependencyId);
  check(binding?.options.find(row=>row.value==='genericSeries')?.selected,'disabled bound field stays selected for editing');
  check(binding?.options.find(row=>row.value==='genericSeries')?.disabled,'disabled field is shown as unavailable for a new selection');
  P.setBasic('label','停用来源下保留条件');P.save();
  check(M.getField('genericStore',scope).label==='停用来源下保留条件','editing an unrelated label preserves a disabled existing dependency');
  equal(M.getField('genericStore',scope).depends,['genericSeries'],'disabled field reference is retained');
  check(D.setEnabled('d-fixture-store',false).ok&&!D.available('d-fixture-store',scope),'real adapter can make the selected interface unavailable');
  html=h.open('genericStore');
  const option=select(html,'business-field-interface')?.options.find(row=>row.value==='d-fixture-store');
  check(option?.selected&&option.disabled&&option.text.includes('保留引用'),'unavailable interface remains explicitly selected as a retained reference');
  check(select(html,dependencyId)?.options.find(row=>row.value==='genericSeries')?.selected,'unavailable interface still exposes its existing query binding for repair');
  P.setBasic('label','不可用接口保留配置');P.save();
  check(M.getField('genericStore',scope).label==='不可用接口保留配置','unavailable source does not prevent unrelated edits of an existing field');
  equal(M.getField('genericStore',scope).depends,['genericSeries'],'editing an unavailable source does not erase its historical binding');
  check(!M.saveField(newField('newUnavailable','d-fixture-store',['genericSeries']),scope).ok,'unavailable interface cannot be newly referenced');
}

function scopeAndStoredValuesRemainStable() {
  const h=harness(),{M,D,scope}=h, catalog=M.catalog(scope);
  equal(D.capabilities.map(row=>row.id),['series','stores','mapping-series'],'registered current capabilities include Mapping and retained generic abilities');
  equal(D.entries().map(row=>row.id),['d-mapping-series','d-fixture-series','d-fixture-store'],'Mapping default plus two explicitly configured test sources');
  check(catalog.fields.length===15&&catalog.fields.filter(row=>row.type==='interface').length===3,'current inventory plus explicit generic fixture fields is deterministic');
  check(catalog.rows.find(row=>row.id==='lead').fields.length===8,'lead keeps six original fields and the intention pair');
  check(M.getField('plannedStoreName',scope).type==='text','original planned-arrival store remains an ordinary text field');
  check(M.saveField({...M.getField('genericStore',scope),label:'按接口条件选择门店'},scope).ok,'existing field edit can be persisted without a data migration');
  const raw=JSON.parse(h.raw()), stored=raw.scopes[0].fields.find(row=>row.id==='genericStore');
  check(raw.version===M.storageVersion&&!Object.hasOwn(raw,'seriesSelectionPolicy'),'current schema is persisted without a compatibility policy');
  equal(Object.keys(stored).sort(),['id','label','type','businessKey','options','enabled','dictionaryId','depends','useQueryConditions','parameterBinding','selectionMode'].sort(),'field storage records explicit selection mode with the existing query-mapping shape');
  const values={businessType:'lead',genericSeries:{code:'NEV-A',name:'当时车系',type:'NEV',state:'valid'},genericStore:[{code:'N01',name:'当时店一',type:'NEV',state:'valid'},{code:'N02',name:'当时店二',type:'NEV',state:'valid'}],plannedStoreName:'原文本门店'};
  const snapshot=M.callbackSnapshot(values,scope);
  check(!Array.isArray(snapshot.values.genericSeries)&&snapshot.values.genericSeries.code==='NEV-A','single series value stays a single code/name object');
  equal(snapshot.values.genericStore,[{code:'N01',name:'当时店一',type:'NEV'},{code:'N02',name:'当时店二',type:'NEV'}],'multi-store values and names stay an array of store snapshots');
  check(snapshot.values.plannedStoreName==='原文本门店','ordinary field data is not affected by condition configuration');

}

declarationsAndProjection();
editorUsesDeclarations();
modelRejectsInvalidBindings();
editorChangesAndGuards();
unavailableSourcesRemainEditable();
scopeAndStoredValuesRemainStable();
console.log(JSON.stringify({passed,scope:'manual source/target mapping, all other custom-field sources, editor transitions, retained references and storage isolation'}));
