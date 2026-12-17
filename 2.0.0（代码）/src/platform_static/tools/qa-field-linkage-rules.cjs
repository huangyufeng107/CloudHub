'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/field-linkage-rules.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
let passed=0;
function harness() {
  const admin={account:{id:'ADMIN'},role:'hq_admin',scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'ENT'}}};
  const ops={...admin,account:{id:'OPS'},role:'hq_ops'},readonly={...admin,account:{id:'READ'},role:'hq_admin'};
  let actor=admin,writes=true,writeFailure=false;
  const storage=new Map();
  const fields=[{id:'contact',businessKey:'contactStatus',label:'接触状态',type:'select',enabled:true,usage:'FOLLOWUP',options:[
    {id:'CONNECTED',label:'正常接通',businessKey:'connected'},{id:'MISSED',label:'未接听',businessKey:'missed'}]},
    {id:'result',label:'回访结果',type:'select',enabled:true,usage:'FOLLOWUP',options:['INTENT','LOST','NEXT'].map(id=>({id,label:id}))},
    {id:'grade',label:'意向等级',type:'select',enabled:true,usage:'FOLLOWUP',options:['H','A','B','C'].map(id=>({id,label:id}))},
    {id:'reason',label:'原因',type:'select',enabled:true,usage:'FOLLOWUP',options:['X','Y','Z'].map(id=>({id,label:id}))},
    {id:'interest',label:'兴趣',type:'multiselect',enabled:true,usage:'FOLLOWUP',options:['SUV','EV','SEDAN'].map(id=>({id,label:id}))}];
  let catalog={ok:true,brandId:'BRAND',scope:{tenantId:'TEN',brandId:'BRAND'},revision:1,
    categoryFamilies:[{id:'LEAD',label:'线索'}],rows:[{id:'CAT',label:'培育线索',familyId:'LEAD',enabled:true,
      fields:fields.map(field=>({fieldId:field.id,enabled:true,required:false}))}],fields:clone(fields)};
  const assignments=[{id:'AR-1',name:'主分配规则',categoryId:'CAT',version:'1.0',isCurrent:true,enabled:true,cleaning:{},tenantId:'TEN',brandId:'BRAND'},
    {id:'AR-2',name:'另一分配规则',categoryId:'CAT',version:'1.0',isCurrent:true,enabled:true,cleaning:{},tenantId:'TEN',brandId:'BRAND'}];
  const state={tenant:'TEN',records:[],skynetConfig:{rules:assignments}};
  const dictionaries={INTENT:[{code:'H',name:'高意向',status:'启用'},{code:'A',name:'A级',status:'启用'}]};
  const box={console,Date,Math,crypto:{randomUUID:()=>String(++harness.serial)},
    localStorage:{getItem:key=>storage.get(key)??null,setItem(key,value){if(writeFailure)throw Error('quota');storage.set(key,String(value));},removeItem:key=>storage.delete(key)},
    DSession:{prefix:'qa:',context:()=>actor,roleKey:c=>c.role,allowed:page=>page!=='PAGE-2223'||actor.role!=='hq_ops',
      canWrite:()=>writes && actor.account.id!=='READ',isGlobalAdministrator:c=>c.role==='super',platformAuthority:()=>({tenantIds:['TEN']})},
    DModuleHost:{readCatalog:async()=>clone(catalog),currentCatalog:()=>clone(catalog)},
    DReview21FoundationDictionary:{read:()=>({items:dictionaries})},
    DReview21:{state:()=>state},
    DSkynetConfig:{read:row=>row.skynetConfig,list:(book,kind)=>book[kind].filter(row=>row.isCurrent&&!row.deletedAt),
      version:(book,kind,id,version)=>book[kind].find(row=>row.id===id&&row.version===version),
      configurationStatus:row=>row.status || (row.enabled===false?'disabled':'enabled')}};
  box.window=box;vm.runInNewContext(source,box,{filename:'field-linkage-rules.js'});const engine=box.DFieldLinkageRules;
  const rule=(id,patch={})=>({id,name:'规则 '+(id||'new'),categoryId:'CAT',assignmentRuleId:'AR-1',enabled:true,
    conditions:[{fieldId:'contact',values:['CONNECTED']}],targetFieldId:'grade',action:'restrict',values:['H','A'],required:false,...patch});
  const load=()=>engine.loadCatalog(actor);
  function save(row,patch={}) {const config=engine.read(actor),current=engine.currentCatalog(actor);return engine.save(actor,
    {rule:row,expectedRevision:config.revision,catalogRevision:current.revision,...patch});}
  function toggle(id,enabled,patch={}){return engine.toggle(actor,{id,enabled,expectedRevision:engine.read(actor).revision,
    catalogRevision:engine.currentCatalog(actor).revision,...patch});}
  function compute(rules,values,fieldRows=fields){return engine.compute({rules,categoryId:'CAT',fields:fieldRows,values});}
  function validate(values,patch={}){return engine.validate({context:actor,categoryId:'CAT',assignmentRuleId:'AR-1',assignmentRuleVersion:'1.0',callMode:'人工外呼',fields,values,...patch});}
  return {engine,admin,ops,readonly,storage,fields,dictionaries,box,state,assignments,rule,load,save,toggle,compute,validate,
    get catalog(){return catalog;},set catalog(value){catalog=value;},set actor(value){actor=value;},
    set writes(value){writes=value;},set writeFailure(value){writeFailure=value;}};
}
harness.serial=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
(async()=>{
  await test('empty legacy rule store does not affect existing fields or assume defaults',async()=>{
    const h=harness(),before={contact:'legacy-unresolved',grade:'B',unrelated:['keep']};
    assert.deepEqual(clone(h.engine.read(h.admin).rules),[]);const result=h.compute([],before);
    assert(result.ok);assert.deepEqual(clone(result.values),before);assert.deepEqual(clone(result.changes),[]);assert.deepEqual(clone(result.constraints),{});
    assert(h.validate(before,{fields:[...h.fields,{id:'new-required',type:'select',required:true,options:[{id:'x'}]}]}).ok);
  });
  await test('catalog uses actual category references, stable option ids and unique aliases',async()=>{
    const h=harness();h.catalog.fields.push({id:'orphan',label:'未关联',type:'select',options:[{id:'NO'}]},
      {id:'import',label:'导入',type:'select',usage:'IMPORT',options:[{id:'NO'}]});h.catalog.rows[0].fields.push({fieldId:'import'});
    const result=await h.load();assert(result.ok);assert.equal(result.categories[0].path,'线索 / 培育线索');
    assert(!result.categories[0].fields.some(field=>['orphan','import'].includes(field.id)));
    const contact=result.categories[0].fields.find(field=>field.id==='contact');assert.equal(contact.options[0].value,'CONNECTED');assert(contact.options[0].aliases.includes('connected'));
  });
  await test('foundation dictionary live codes match already expanded form options and stale options are excluded',async()=>{
    const h=harness();h.catalog.fields.find(field=>field.id==='grade').foundationDictionaryCode='INTENT';
    const loaded=await h.load();assert(loaded.ok);const grade=loaded.categories[0].fields.find(field=>field.id==='grade');
    assert.deepEqual(clone(grade.options.map(option=>option.value)),['H','A']);
    const saved=h.save(h.rule(undefined,{action:'fixed',values:['H']}));assert(saved.ok,saved.error);
    const expanded=h.fields.map(field=>field.id==='grade'?{...field,options:[{id:'H',label:'高意向',businessKey:'H'},
      {id:'A',label:'A级',businessKey:'A'},{id:'B',label:'历史',enabled:false}]}:field);
    const result=h.engine.validate({context:h.admin,categoryId:'CAT',assignmentRuleId:'AR-1',assignmentRuleVersion:'1.0',callMode:'人工外呼',fields:expanded,values:{contact:'CONNECTED',grade:'H'}});assert(result.ok,result.errors?.join());
  });
  await test('readonly field readers can load catalog while operators cannot write configuration',async()=>{
    const h=harness();h.actor=h.readonly;assert.equal(h.engine.canManage(h.readonly),false);assert((await h.load()).ok);assert(h.engine.currentCatalog(h.readonly).ok);
    assert(!h.save(h.rule(undefined)).ok);h.actor=h.ops;assert.equal(h.engine.canManage(h.ops),false);assert(!(await h.load()).ok);assert(h.engine.read(h.ops).ok);
  });
  await test('conditions combine fields with AND and each selected enumeration with OR',async()=>{
    const h=harness(),rule=h.rule('R',{conditions:[{fieldId:'contact',values:['CONNECTED']},{fieldId:'result',values:['INTENT','LOST']}]});
    let out=h.compute([rule],{contact:'CONNECTED',result:'LOST',grade:'B'});assert.equal(out.values.grade,'');assert.deepEqual(clone(out.matchedRuleIds),['R']);
    out=h.compute([rule],{contact:'MISSED',result:'LOST',grade:'B'});assert.equal(out.values.grade,'B');assert.equal(out.matchedRuleIds.length,0);
  });
  await test('legal selections stay unchanged and upstream changes clear only newly forbidden values',async()=>{
    const h=harness(),rule=h.rule('R');assert.equal(h.compute([rule],{contact:'CONNECTED',grade:'A'}).values.grade,'A');
    const out=h.compute([rule],{contact:'CONNECTED',grade:'B'});assert.equal(out.values.grade,'');assert(out.changes.some(change=>change.fieldId==='grade' && change.before==='B'));
    assert.equal(h.compute([rule],{contact:'MISSED',grade:'B'}).values.grade,'B');
  });
  await test('multiselect keeps legal members and fixed values honor the target field type',async()=>{
    const h=harness(),restrict=h.rule('R',{targetFieldId:'interest',values:['SUV','EV']});
    const out=h.compute([restrict],{contact:'CONNECTED',interest:['SUV','SEDAN']});assert.deepEqual(clone(out.values.interest),['SUV']);
    const fixed=h.rule('F',{targetFieldId:'interest',action:'fixed',values:['EV']});assert.deepEqual(clone(h.compute([fixed],{contact:'CONNECTED',interest:[]}).values.interest),['EV']);
  });
  await test('topological propagation applies multilevel changes regardless of rule array order',async()=>{
    const h=harness(),first=h.rule('FIRST',{targetFieldId:'result',action:'fixed',values:['INTENT']}),
      next=h.rule('NEXT',{conditions:[{fieldId:'result',values:['INTENT']}],action:'fixed',values:['H']});
    const out=h.compute([next,first],{contact:'CONNECTED',result:'NEXT',grade:'B'});assert(out.ok);assert.equal(out.values.result,'INTENT');assert.equal(out.values.grade,'H');
    assert.deepEqual(clone(out.matchedRuleIds),['FIRST','NEXT']);
  });
  await test('overlapping restrictions intersect and required rules cannot unset existing required fields',async()=>{
    const h=harness(),a=h.rule('A',{values:['H','A','B'],required:true}),b=h.rule('B',{values:['A','B','C']});
    const out=h.compute([a,b],{contact:'CONNECTED',grade:'B'});assert(out.ok);assert.deepEqual(clone(out.constraints.grade.allowedValues),['A','B']);assert.equal(out.constraints.grade.required,true);assert.equal(out.values.grade,'B');
  });
  await test('runtime conflicting fixed values and empty intersections fail instead of selecting one rule',async()=>{
    const h=harness(),a=h.rule('A',{action:'fixed',values:['H']}),b=h.rule('B',{action:'fixed',values:['A']});
    assert(!h.compute([a,b],{contact:'CONNECTED',grade:'B'}).ok);
    assert(!h.compute([h.rule('A',{values:['H']}),h.rule('B',{values:['B']})],{contact:'CONNECTED'}).ok);
  });
  await test('activation rejects dependency cycles and preserves the previously saved rules',async()=>{
    const h=harness();await h.load();const a=h.save(h.rule(undefined,{targetFieldId:'result',action:'fixed',values:['INTENT']}));assert(a.ok);
    const before=JSON.stringify([...h.storage]);const b=h.save(h.rule(undefined,{conditions:[{fieldId:'result',values:['INTENT']}],targetFieldId:'contact',action:'fixed',values:['CONNECTED']}));
    assert(!b.ok);assert.equal(JSON.stringify([...h.storage]),before);
    assert(!h.compute([h.rule('SELF',{conditions:[{fieldId:'grade',values:['A']}]})],{grade:'A'}).ok);
  });
  await test('activation allows mutually exclusive select rules but rejects coexisting multiselect conflicts',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{action:'fixed',values:['H']})).ok);
    assert(h.save(h.rule(undefined,{conditions:[{fieldId:'contact',values:['MISSED']}],action:'fixed',values:['A']})).ok);
    const other=harness();await other.load();assert(other.save(other.rule(undefined,{conditions:[{fieldId:'interest',values:['SUV']}],action:'fixed',values:['H']})).ok);
    assert(!other.save(other.rule(undefined,{conditions:[{fieldId:'interest',values:['EV']}],action:'fixed',values:['A']})).ok);
  });
  await test('three simultaneous rules with pairwise intersections but globally empty intersection cannot enable',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{targetFieldId:'reason',values:['X','Y']})).ok);
    assert(h.save(h.rule(undefined,{targetFieldId:'reason',values:['Y','Z']})).ok);
    const third=h.save(h.rule(undefined,{targetFieldId:'reason',values:['X','Z']}));assert(!third.ok);
  });
  await test('disabled rules do not apply and failed references can be disabled or deleted after refreshing',async()=>{
    const h=harness();await h.load();const saved=h.save(h.rule(undefined));assert(saved.ok);const id=saved.rule.id;
    h.catalog.fields=h.catalog.fields.filter(field=>field.id!=='grade');h.catalog.revision++;await h.load();
    assert(!h.toggle(id,true).ok);assert(h.toggle(id,false).ok);assert(h.validate({contact:'CONNECTED',grade:'B'}).ok);
    const removed=h.engine.remove(h.admin,{id,expectedRevision:h.engine.read(h.admin).revision});assert(removed.ok);assert.equal(removed.rules.length,0);
  });
  await test('validate rejects missing linked required, fixed-value omissions and restricted tampering',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{required:true})).ok);
    assert(!h.validate({contact:'CONNECTED',grade:''}).ok);assert(!h.validate({contact:'CONNECTED',grade:'B'}).ok);assert(h.validate({contact:'CONNECTED',grade:'A'}).ok);
    const fixed=harness();await fixed.load();assert(fixed.save(fixed.rule(undefined,{action:'fixed',values:['H']})).ok);
    const out=fixed.validate({contact:'CONNECTED',grade:''});assert(!out.ok);assert.equal(out.values.grade,'H');
  });
  await test('unrelated base required fields stay with the original form validator',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);
    const fields=[...h.fields,{id:'unrelated-required',type:'select',required:true,options:[{id:'yes'}]}];
    const out=h.validate({contact:'CONNECTED',grade:'A',unrelated:'untouched'},{fields});assert(out.ok,out.errors?.join());assert.equal(out.values.unrelated,'untouched');
  });
  await test('only unique aliases map to stable ids and unknown or ambiguous labels are invalid',async()=>{
    const h=harness(),rule=h.rule('R',{action:'fixed',values:['H']});
    const out=h.compute([rule],{contact:'connected',grade:'A'});assert.equal(out.values.contact,'CONNECTED');assert.equal(out.values.grade,'H');
    const fields=clone(h.fields);fields[0].options.push({id:'OTHER',label:'正常接通',businessKey:'connected'});
    const invalid=h.compute([rule],{contact:'正常接通',grade:'B'},fields);assert.equal(invalid.values.contact,'');assert.equal(invalid.matchedRuleIds.length,0);
  });
  await test('snapshot contains every enabled category rule, including rules not originally matched',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{conditions:[{fieldId:'contact',values:['MISSED']}],action:'fixed',values:['B']})).ok);
    const original=h.validate({contact:'CONNECTED',grade:'A'});assert(original.ok);assert.equal(original.snapshot.rules.length,1);assert.equal(original.snapshot.matchedRuleIds.length,0);
    const later=h.validate({contact:'MISSED',grade:'A'},{snapshot:original.snapshot});assert(!later.ok);assert.equal(later.values.grade,'B');
  });
  await test('snapshot uses original rules after configuration changes and supports AI candidate revalidation',async()=>{
    const h=harness();await h.load();const first=h.save(h.rule(undefined,{values:['H','A']}));assert(first.ok);
    const original=h.validate({contact:'CONNECTED',grade:'A'});assert(original.ok);
    assert(h.save({...first.rule,modeConfigs:{...first.rule.modeConfigs,human:{...first.rule.modeConfigs.human,values:['B']}}}).ok);
    assert(h.validate({contact:'CONNECTED',grade:'A'},{snapshot:original.snapshot}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'A'}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'B'},{snapshot:original.snapshot}).ok);
  });
  await test('stable snapshot values survive upstream option renames without guessing old display labels',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);
    const original=h.validate({contact:'正常接通',grade:'A'});assert(original.ok);assert.equal(original.snapshot.values.contact,'CONNECTED');
    const fields=clone(h.fields);fields.find(field=>field.id==='contact').options[0].label='已接通（新名称）';
    const candidate={...original.snapshot.values,grade:'H'};
    const later=h.validate(candidate,{fields,snapshot:original.snapshot});assert(later.ok,later.errors?.join());
    assert.equal(later.snapshot.values.contact,'CONNECTED');assert(later.matchedRuleIds.length>0);
  });
  await test('snapshot preserves original related-field required flags while live validation uses current flags',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);
    const original=h.validate({contact:'CONNECTED',grade:''});assert(original.ok);
    const nowRequired=clone(h.fields);nowRequired.find(field=>field.id==='grade').required=true;
    assert(!h.validate({contact:'CONNECTED',grade:''},{fields:nowRequired}).ok);
    assert(h.validate({contact:'CONNECTED',grade:''},{fields:nowRequired,snapshot:original.snapshot}).ok);
    const requiredSnapshot=h.validate({contact:'CONNECTED',grade:'A'},{fields:nowRequired}).snapshot;
    assert(!h.validate({contact:'CONNECTED',grade:''},{fields:h.fields,snapshot:requiredSnapshot}).ok);
  });
  await test('snapshot rejects foreign scope, wrong category, missing signatures and removed option ids',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);const original=h.validate({contact:'CONNECTED',grade:'A'}).snapshot;
    for(const patch of [{tenantId:'FOREIGN'},{brandId:'FOREIGN'},{categoryId:'OTHER'},{fields:[]}])assert(!h.validate({contact:'CONNECTED',grade:'A'},{snapshot:{...original,...patch}}).ok);
    const fields=clone(h.fields);fields.find(field=>field.id==='grade').options=fields.find(field=>field.id==='grade').options.filter(option=>option.id!=='H');
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{snapshot:original,fields}).ok);
  });
  await test('dictionary edits invalidate catalog saves and no stopped legacy option is used as a fallback',async()=>{
    const h=harness();h.catalog.fields.find(field=>field.id==='grade').foundationDictionaryCode='INTENT';const old=await h.load();
    h.dictionaries.INTENT[0].status='停用';assert(!h.engine.currentCatalog(h.admin).ok);
    assert(!h.engine.save(h.admin,{rule:h.rule(undefined),expectedRevision:0,catalogRevision:old.revision}).ok);
    const fresh=await h.load();assert(fresh.ok);assert.deepEqual(clone(fresh.categories[0].fields.find(field=>field.id==='grade').options.map(option=>option.value)),['A']);
  });
  await test('tenant-brand isolation and a stale context cannot access or write another rule bucket',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);
    const other={...h.admin,scope:{...h.admin.scope,id:'OTHER',tenant:{...h.admin.scope.tenant,brandId:'OTHERBRAND'}}};h.actor=other;
    assert(!h.engine.read(h.admin).ok);assert.equal(h.engine.read(other).rules.length,0);assert(!h.engine.save(h.admin,{rule:h.rule(undefined),expectedRevision:0}).ok);
  });
  await test('out-of-order catalog responses and account switches never publish stale cache',async()=>{
    const h=harness();let releases=[];h.box.DModuleHost.readCatalog=()=>new Promise(resolve=>releases.push(resolve));
    const one=h.load(),two=h.load();releases[1](clone(h.catalog));assert((await two).ok);releases[0](clone(h.catalog));assert(!(await one).ok);assert(h.engine.currentCatalog(h.admin).ok);
    const three=h.load();h.actor=h.ops;releases[2](clone(h.catalog));assert(!(await three).ok);
  });
  await test('concurrent revisions and failed storage writes preserve saved configuration and truthful status',async()=>{
    const h=harness();await h.load();const first=h.save(h.rule(undefined));assert(first.ok);
    const before=JSON.stringify([...h.storage]);assert(!h.save(h.rule(undefined),{expectedRevision:0}).ok);assert.equal(JSON.stringify([...h.storage]),before);
    h.writeFailure=true;assert(!h.save({...first.rule,name:'更新名'}).ok);assert.equal(JSON.stringify([...h.storage]),before);
    assert(!h.engine.remove(h.admin,{id:first.rule.id,expectedRevision:first.revision}).ok);assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('successful save/toggle records actor/time and preserves original creation metadata',async()=>{
    const h=harness();await h.load();const first=h.save(h.rule(undefined));assert(first.ok);
    assert(Number.isFinite(Date.parse(first.rule.updatedAt)));assert.equal(first.rule.updatedBy,'ADMIN');const created=first.rule.createdAt;
    const changed=h.save({...first.rule,name:'改名规则',createdAt:'forged'});assert(changed.ok);assert.equal(changed.rule.createdAt,created);
    const disabled=h.toggle(first.rule.id,false);assert(disabled.ok);assert.equal(disabled.rule.createdAt,created);assert.equal(disabled.rule.updatedBy,'ADMIN');assert(Number.isFinite(Date.parse(disabled.rule.updatedAt)));
  });
  await test('raw and normalized field shapes compute the same constraints without mutating frozen inputs',async()=>{
    const h=harness(),loaded=await h.load(),rules=[h.rule('R',{action:'fixed',values:['H']})],values={contact:'CONNECTED',grade:'A',extra:['keep']};
    const before=JSON.stringify({rules,values,fields:h.fields});
    function freeze(value){if(value&&typeof value==='object'){Object.freeze(value);for(const child of Object.values(value))freeze(child);}}
    freeze(rules);freeze(values);freeze(h.fields);
    const raw=h.compute(rules,values),normalized=h.compute(rules,values,loaded.categories[0].fields);
    assert.deepEqual(clone(raw),clone(normalized));assert.equal(JSON.stringify({rules,values,fields:h.fields}),before);
    assert.deepEqual(clone(raw.values.extra),['keep']);
  });
  await test('a transient compute preview needs no persisted rule id or storage changes',async()=>{
    const h=harness(),out=h.compute([h.rule(undefined,{action:'fixed',values:['H']})],{contact:'CONNECTED',grade:'A'});assert(out.ok);assert.equal(out.values.grade,'H');assert.equal(h.storage.size,0);
  });
  await test('assignment catalog derives only real configured category fields from scoped published rules',async()=>{
    const h=harness();h.catalog.fields.push({id:'unrelated',label:'未配置字段',type:'select',options:[{id:'NO'}]},
      {id:'plain',label:'文本',type:'text',usage:'FOLLOWUP'});h.catalog.rows[0].fields.push({fieldId:'plain'});
    h.assignments.push({...h.assignments[0],id:'DISABLED',enabled:false}, {...h.assignments[0],id:'DRAFT',status:'draft'},
      {...h.assignments[0],id:'FOREIGN-TENANT',tenantId:'OTHER'}, {...h.assignments[0],id:'FOREIGN-BRAND',brandId:'OTHER'},
      {...h.assignments[0],id:'UNKNOWN-CATEGORY',categoryId:'UNKNOWN'}, {...h.assignments[0],id:'LEGACY',cleaning:undefined});
    const catalog=await h.load();assert(catalog.ok,catalog.error);assert.deepEqual(clone(catalog.assignmentRules.map(row=>row.id)),['AR-1','AR-2']);
    assert.equal(catalog.assignmentRules[0].categoryLabel,'培育线索');assert.equal(catalog.assignmentRules[0].version,'1.0');
    assert.deepEqual(clone(catalog.assignmentRules[0].fields),clone(catalog.categories[0].fields));
    assert(!catalog.assignmentRules[0].fields.some(field=>field.id==='unrelated'));
    assert(catalog.assignmentRules[0].fields.some(field=>field.id==='plain' && field.type==='text'));
  });
  await test('new linkage rules require a concrete assignment and derive category and display metadata from it',async()=>{
    const h=harness();await h.load();const before=JSON.stringify([...h.storage]);
    const missing=h.rule(undefined);delete missing.assignmentRuleId;assert(!h.save(missing).ok);
    assert(!h.save(h.rule(undefined,{assignmentRuleId:'UNKNOWN'})).ok);
    assert(!h.save(h.rule(undefined,{categoryId:'OTHER'})).ok);assert.equal(JSON.stringify([...h.storage]),before);
    const saved=h.save(h.rule(undefined,{categoryId:'',assignmentRuleName:'forged',assignmentRuleVersion:'forged'}));assert(saved.ok,saved.error);
    assert.equal(saved.rule.categoryId,'CAT');assert.equal(saved.rule.assignmentRuleName,'主分配规则');assert.equal(saved.rule.assignmentRuleVersion,'1.0');
  });
  await test('contradictory rules on different assignments may enable together and never cross-apply',async()=>{
    const h=harness();await h.load();const a=h.save(h.rule(undefined,{action:'fixed',values:['H']}));assert(a.ok);
    const b=h.save(h.rule(undefined,{assignmentRuleId:'AR-2',action:'fixed',values:['B']}));assert(b.ok,b.error);
    assert.equal(h.validate({contact:'CONNECTED',grade:'H'}).snapshot.rules.length,1);
    assert.equal(h.validate({contact:'CONNECTED',grade:'B'},{assignmentRuleId:'AR-2'}).snapshot.rules.length,1);
    assert(!h.validate({contact:'CONNECTED',grade:'B'}).ok);
    const preview=h.engine.compute({rules:[a.rule,b.rule],categoryId:'CAT',assignmentRuleId:'AR-2',fields:h.fields,values:{contact:'CONNECTED',grade:'A'}});
    assert(preview.ok);assert.equal(preview.values.grade,'B');assert.deepEqual(clone(preview.matchedRuleIds),[b.rule.id]);
  });
  await test('cycles on separate assignments are independent while an in-assignment dependency cycle cannot enable',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{targetFieldId:'result',action:'fixed',values:['INTENT']})).ok);
    const second=h.save(h.rule(undefined,{assignmentRuleId:'AR-2',conditions:[{fieldId:'result',values:['INTENT']}],targetFieldId:'contact',action:'fixed',values:['CONNECTED']}));
    assert(second.ok,second.error);
    assert(!h.save({...second.rule,assignmentRuleId:'AR-1'}).ok);
  });
  await test('formal execution without exact assignment identity leaves all scoped and old category-only rules inactive',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{action:'fixed',values:['H']})).ok);
    const legacy=h.rule('OLD-CATEGORY',{action:'fixed',values:['B']});delete legacy.assignmentRuleId;
    const key=[...h.storage.keys()][0],raw=JSON.parse(h.storage.get(key));raw.rules.push(legacy);h.storage.set(key,JSON.stringify(raw));
    const missing=h.validate({contact:'CONNECTED',grade:'C'},{assignmentRuleId:undefined,assignmentRuleVersion:undefined});
    assert(missing.ok);assert.equal(missing.values.grade,'C');assert.equal(missing.snapshot.scopeType,'unbound');assert.equal(missing.snapshot.rules.length,0);
    const exact=h.validate({contact:'CONNECTED',grade:'H'});assert(exact.ok);assert.equal(exact.snapshot.rules.length,1);
    assert.equal(exact.snapshot.rules[0].assignmentRuleId,'AR-1');
    assert(!h.validate({contact:'CONNECTED',grade:'H'},{assignmentRuleVersion:undefined}).ok);
  });
  await test('old category rules stay readable and deletable but require explicit assignment before reactivation',async()=>{
    const h=harness();await h.load();const legacy=h.rule('LEGACY');delete legacy.assignmentRuleId;
    const key='qa:field-linkage-rules-v1:BRAND:TEN';h.storage.set(key,JSON.stringify({version:1,tenantId:'TEN',brandId:'BRAND',revision:1,rules:[legacy]}));
    assert.equal(h.engine.read(h.admin).rules[0].assignmentRuleId,undefined);const before=h.storage.get(key);
    assert(!h.toggle(legacy.id,true).ok);assert.equal(h.storage.get(key),before);
    const repaired=h.save({...legacy,assignmentRuleId:'AR-2'});assert(repaired.ok,repaired.error);assert.equal(repaired.rule.assignmentRuleId,'AR-2');
    assert(h.engine.remove(h.admin,{id:legacy.id,expectedRevision:repaired.revision}).ok);
  });
  await test('new snapshots pin task assignment id and historical version and reject scope stripping downgrade',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);const original=h.validate({contact:'CONNECTED',grade:'A'}).snapshot;
    assert.equal(original.scopeType,'assignmentRule');assert.equal(original.assignmentRuleId,'AR-1');assert.equal(original.assignmentRuleVersion,'1.0');
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{assignmentRuleId:'AR-2',snapshot:original}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{assignmentRuleVersion:'2.0',snapshot:original}).ok);
    const stripped=clone(original);delete stripped.scopeType;delete stripped.assignmentRuleId;delete stripped.assignmentRuleVersion;
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{snapshot:stripped}).ok);
  });
  await test('task-bound historical assignment versions survive current upgrades and preserve their category boundary',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined)).ok);const snapshot=h.validate({contact:'CONNECTED',grade:'A'}).snapshot;
    h.assignments[0].isCurrent=false;h.assignments.push({...h.assignments[0],version:'2.0',isCurrent:true});await h.load();
    assert(h.validate({contact:'CONNECTED',grade:'A'}).ok);assert(h.validate({contact:'CONNECTED',grade:'A'},{snapshot}).ok);
    assert(h.validate({contact:'CONNECTED',grade:'A'},{assignmentRuleVersion:'2.0'}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{assignmentRuleVersion:'missing'}).ok);
    h.assignments[0].categoryId='OTHER';assert(!h.validate({contact:'CONNECTED',grade:'A'},{snapshot}).ok);
  });
  await test('true version-one category snapshots retain original historical validation without adopting current scopes',async()=>{
    const h=harness();await h.load();const legacy=h.rule('OLD');delete legacy.assignmentRuleId;
    const fields=h.fields.filter(field=>['contact','grade'].includes(field.id)).map(field=>({id:field.id,type:field.type,required:false,optionValues:field.options.map(option=>option.id)}));
    const snapshot={version:1,tenantId:'TEN',brandId:'BRAND',categoryId:'CAT',revision:1,rules:[legacy],fields,values:{contact:'CONNECTED',grade:'A'},matchedRuleIds:['OLD']};
    const exact=h.validate({contact:'CONNECTED',grade:'A'},{snapshot});assert(exact.ok,exact.errors?.join());assert.equal(exact.snapshot.scopeType,undefined);
    assert(!h.validate({contact:'CONNECTED',grade:'B'},{snapshot}).ok);
  });
  await test('assignment version changes and stale underlying state invalidate editor saves without changing linked rules',async()=>{
    const h=harness();const old=await h.load();const raw=h.rule(undefined);h.assignments[0].version='1.1';
    assert(!h.engine.currentCatalog(h.admin).ok);assert(!h.engine.save(h.admin,{rule:raw,expectedRevision:0,catalogRevision:old.revision}).ok);
    await h.load();const saved=h.save(raw);assert(saved.ok);const before=JSON.stringify([...h.storage]);
    h.box.DReview21.isLatest=()=>false;assert(!h.engine.currentCatalog(h.admin).ok);assert(!h.save({...saved.rule,name:'stale'}).ok);assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('missing or foreign assignment source data fails closed rather than fabricating a usable catalog',async()=>{
    const h=harness();h.box.DReview21.state=()=>null;assert(!(await h.load()).ok);
    h.box.DReview21.state=()=>({...h.state,tenant:'FOREIGN'});assert(!(await h.load()).ok);
    h.box.DReview21.state=()=>h.state;h.box.DSkynetConfig.version=()=>({...h.assignments[0],id:'FORGED'});
    assert(!h.validate({contact:'CONNECTED',grade:'A'}).ok);
  });

  const branch=(patch={})=>({conditions:[{fieldId:'contact',values:['CONNECTED']}],targetFieldId:'grade',action:'restrict',values:['H'],required:false,...patch});
  await test('call-mode aliases are explicit and unknown modes never silently become human',()=>{
    const h=harness();for(const mode of ['ai','AI 外呼','AI外呼'])assert.equal(h.engine.modeFor(mode),'ai');
    for(const mode of ['human','人工外呼','预外呼','人工外呼/预外呼'])assert.equal(h.engine.modeFor(mode),'human');
    for(const mode of [undefined,'','企微培育','自动外呼','manual','AI'])assert.equal(h.engine.modeFor(mode),'');
  });
  await test('AI-only and human-only saves allow an entirely empty opposite tab and store canonical configurations',async()=>{
    const h=harness();await h.load();const empty={conditions:[{fieldId:'',values:[]}],targetFieldId:'',action:'restrict',values:[],required:true};
    const ai=h.save(h.rule(undefined,{modeConfigs:{ai:branch(),human:empty}}));assert(ai.ok,ai.error);
    assert.equal(ai.rule.modeConfigs.human,null);assert.equal(ai.rule.conditions,undefined);assert.equal(ai.rule.targetFieldId,undefined);
    assert.deepEqual(clone(ai.rule.modeConfigs.ai),branch());
    assert(h.toggle(ai.rule.id,false).ok);
    const human=h.save(h.rule(undefined,{modeConfigs:{ai:null,human:branch({values:['A']})}}));assert(human.ok,human.error);
    assert.equal(human.rule.modeConfigs.ai,null);assert.equal(h.engine.read(h.admin).rules.length,2);
  });
  await test('both empty tabs or a half-filled opposite tab reject atomically even when disabled',async()=>{
    const h=harness();await h.load();const before=JSON.stringify([...h.storage]);
    for(const modeConfigs of [{ai:null,human:null},{ai:{},human:{}},{ai:branch(),human:{conditions:[{fieldId:'contact',values:[]}]}},
      {ai:{targetFieldId:'grade'},human:branch()},{ai:branch(),human:'invalid'},{ai:branch(),human:{targetFieldId:123}},{ai:branch(),human:{conditions:[{fieldId:123,values:[]}]}},
      {ai:branch(),human:{required:'invalid'}},{ai:branch(),human:{action:'unknown'}},{ai:branch(),unknown:branch()}]){
      const result=h.save(h.rule(undefined,{enabled:false,modeConfigs}));assert(!result.ok,JSON.stringify(modeConfigs));assert.equal(JSON.stringify([...h.storage]),before);
    }
    const partial=h.save(h.rule(undefined,{modeConfigs:{ai:branch(),human:{targetFieldId:'grade'}}}));assert.match(partial.error,/人工外呼/);
  });
  await test('opposite tab fixed values are independent while human and predictive calls share the human configuration',async()=>{
    const h=harness();await h.load();const saved=h.save(h.rule(undefined,{modeConfigs:{ai:branch({action:'fixed',values:['H']}),human:branch({action:'fixed',values:['C']})}}));assert(saved.ok,saved.error);
    const ai=h.validate({contact:'CONNECTED',grade:'A'},{callMode:'AI 外呼'});assert.equal(ai.values.grade,'H');assert.equal(ai.snapshot.callModeGroup,'ai');
    for(const callMode of ['人工外呼','预外呼']){
      const result=h.validate({contact:'CONNECTED',grade:'A'},{callMode});assert.equal(result.values.grade,'C');assert.equal(result.snapshot.callModeGroup,'human');
    }
    assert.equal(ai.snapshot.rules[0].modeConfigs,undefined);assert.equal(ai.snapshot.rules[0].callModeGroup,'ai');
  });
  await test('same-mode conflicts and dependency cycles block activation without false cross-mode conflicts',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{modeConfigs:{ai:branch({action:'fixed',values:['H']}),human:null}})).ok);
    const human=h.save(h.rule(undefined,{modeConfigs:{ai:null,human:branch({action:'fixed',values:['C']})}}));assert(human.ok,human.error);
    const before=JSON.stringify([...h.storage]);assert(!h.save(h.rule(undefined,{modeConfigs:{ai:branch({action:'fixed',values:['B']}),human:null}})).ok);assert.equal(JSON.stringify([...h.storage]),before);
    const second=harness();await second.load();const a=branch({targetFieldId:'result',action:'fixed',values:['INTENT']});
    const b=branch({conditions:[{fieldId:'result',values:['INTENT']}],targetFieldId:'contact',action:'fixed',values:['CONNECTED']});
    assert(second.save(second.rule(undefined,{modeConfigs:{ai:a,human:b}})).ok);
    assert(!second.save(second.rule(undefined,{modeConfigs:{ai:b,human:null}})).ok);
  });
  await test('legacy flat configuration is human-only and new saves upgrade it without mutating read storage',async()=>{
    const h=harness();await h.load();const old=h.rule('OLD-HUMAN');const key='qa:field-linkage-rules-v1:BRAND:TEN';
    h.storage.set(key,JSON.stringify({version:1,tenantId:'TEN',brandId:'BRAND',revision:1,rules:[old]}));const bytes=h.storage.get(key);
    assert(h.engine.read(h.admin).ok);assert.equal(h.storage.get(key),bytes);assert.equal(h.engine.modeConfig(old,'ai'),null);
    assert.equal(h.validate({contact:'CONNECTED',grade:'B'},{callMode:'AI 外呼'}).snapshot.rules.length,0);
    assert.equal(h.validate({contact:'CONNECTED',grade:'B'},{callMode:'人工外呼'}).snapshot.rules.length,1);
    const updated=h.save({...old,name:'升级旧规则'});assert(updated.ok,updated.error);assert(updated.rule.modeConfigs.human);assert.equal(updated.rule.modeConfigs.ai,null);
    assert.equal(updated.rule.conditions,undefined);
  });
  await test('unknown formal call modes leave both groups inactive rather than borrowing legacy rules',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{modeConfigs:{ai:branch(),human:branch({values:['B']})}})).ok);
    for(const callMode of [undefined,'','企微培育','unknown']){
      const result=h.validate({contact:'CONNECTED',grade:'C'},{callMode});assert(result.ok,result.error);assert.equal(result.values.grade,'C');
      assert.equal(result.snapshot.callModeGroup,'');assert.equal(result.snapshot.rules.length,0);assert.deepEqual(clone(result.constraints),{});
    }
  });
  await test('new snapshots reject cross-group reuse and group stripping while manual and predictive may share a frozen group',async()=>{
    const h=harness();await h.load();assert(h.save(h.rule(undefined,{modeConfigs:{ai:branch({values:['H']}),human:branch({values:['A']})}})).ok);
    const ai=h.validate({contact:'CONNECTED',grade:'H'},{callMode:'AI外呼'}).snapshot;
    assert(!h.validate({contact:'CONNECTED',grade:'H'},{callMode:'人工外呼',snapshot:ai}).ok);
    const stripped=clone(ai);delete stripped.callModeGroup;assert(!h.validate({contact:'CONNECTED',grade:'H'},{callMode:'人工外呼',snapshot:stripped}).ok);
    const human=h.validate({contact:'CONNECTED',grade:'A'},{callMode:'人工外呼'}).snapshot;
    assert(h.validate({contact:'CONNECTED',grade:'A'},{callMode:'预外呼',snapshot:human}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{callMode:'AI 外呼',snapshot:human}).ok);
  });
  await test('authentic legacy snapshots remain frozen human contracts and cannot be used by AI tasks',async()=>{
    const h=harness();await h.load();const rule=h.rule('PRE-MODE');
    const fields=h.fields.filter(field=>['contact','grade'].includes(field.id)).map(field=>({id:field.id,type:field.type,required:false,optionValues:field.options.map(option=>option.id)}));
    const snapshot={version:1,tenantId:'TEN',brandId:'BRAND',categoryId:'CAT',revision:1,scopeType:'assignmentRule',assignmentRuleId:'AR-1',assignmentRuleVersion:'1.0',
      rules:[rule],fields,values:{contact:'CONNECTED',grade:'A'},matchedRuleIds:['PRE-MODE']};
    const old=h.validate({contact:'CONNECTED',grade:'A'},{snapshot});assert(old.ok,old.errors?.join());assert.equal(old.snapshot.callModeGroup,undefined);
    assert(!h.validate({contact:'CONNECTED',grade:'A'},{callMode:'AI 外呼',snapshot}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'B'},{snapshot}).ok);
  });
  await test('a saved mode branch stays frozen when only that branch is later reconfigured',async()=>{
    const h=harness();await h.load();const saved=h.save(h.rule(undefined,{modeConfigs:{ai:branch({values:['H']}),human:branch({values:['A']})}}));assert(saved.ok);
    const before=h.validate({contact:'CONNECTED',grade:'H'},{callMode:'AI 外呼'}).snapshot;
    const changed=h.save({...saved.rule,modeConfigs:{...saved.rule.modeConfigs,ai:branch({values:['B']})}});assert(changed.ok,changed.error);
    assert(h.validate({contact:'CONNECTED',grade:'H'},{callMode:'AI 外呼',snapshot:before}).ok);
    assert(!h.validate({contact:'CONNECTED',grade:'H'},{callMode:'AI 外呼'}).ok);
    assert(h.validate({contact:'CONNECTED',grade:'A'},{callMode:'预外呼'}).ok);
  });
  await test('wrong-field references in either configured branch reject the whole save without losing the other branch',async()=>{
    const h=harness();await h.load();const first=h.save(h.rule(undefined,{modeConfigs:{ai:branch(),human:null}}));assert(first.ok);const before=JSON.stringify([...h.storage]);
    const bad=h.save({...first.rule,modeConfigs:{ai:branch(),human:branch({targetFieldId:'NOT-CONFIGURED'})}});assert(!bad.ok);assert.match(bad.error,/人工外呼/);assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('text prefill targets blank text only and snapshot freezes the exact configured copy',async()=>{
    const h=harness(),p={id:'T',label:'描述',type:'textarea',usage:'FOLLOWUP',enabled:true};
    h.fields.push(p);h.catalog.fields.push(p);h.catalog.rows[0].fields.push({fieldId:p.id});await h.load();
    const options={targetFieldId:'T',action:'prefill',values:[],prefillText:'客户已接通。\n请补充诉求。'};
    const saved=h.save(h.rule(undefined,options));assert(saved.ok,saved.error);
    for(const input of [undefined,'','   ','手工备注']) {
      const out=h.compute(saved.rules,{contact:'CONNECTED',T:input});assert(out.ok);
      assert.equal(out.values.T,input?.trim()?input:options.prefillText);assert.equal(out.constraints.T.fixedValue,undefined);
    }
    assert.equal(h.compute(saved.rules,{contact:'MISSED',T:''}).values.T,'');
    const scope={context:h.admin,categoryId:'CAT',assignmentRuleId:'AR-1',assignmentRuleVersion:'1.0',callMode:'人工外呼',fields:h.fields,values:{contact:'CONNECTED'}};
    const original=h.engine.evaluate(scope);assert(original.ok);assert.equal(original.snapshot.rules[0].prefillText,options.prefillText);
    const changed=h.save({...saved.rule,modeConfigs:{ai:null,human:{...saved.rule.modeConfigs.human,prefillText:'新版模板'}}});assert(changed.ok,changed.error);
    assert.equal(h.engine.evaluate({...scope,snapshot:original.snapshot}).values.T,options.prefillText);
    assert.equal(h.engine.evaluate(scope).values.T,'新版模板');
    assert(h.validate({contact:'CONNECTED',T:'用户改写'},{snapshot:original.snapshot}).ok);
    const cleared=h.validate({contact:'CONNECTED',T:''},{snapshot:original.snapshot});assert(cleared.ok);assert.equal(cleared.snapshot.values.T,'');
  });
  await test('invalid prefill targets, blank text, enum conditions and overlapping copy are rejected',async()=>{
    const h=harness(),p={id:'T',label:'描述',type:'text',usage:'FOLLOWUP',enabled:true};
    h.fields.push(p);h.catalog.fields.push(p);h.catalog.rows[0].fields.push({fieldId:p.id});await h.load();
    const options={targetFieldId:'T',action:'prefill',values:[],prefillText:'已接通'};
    for (const invalid of [{targetFieldId:'grade'},{prefillText:'  '},{prefillText:'多\n行'},{prefillText:'x'.repeat(201)},{conditions:[{fieldId:'T',values:['已接通']}]}]) {
      assert(!h.save(h.rule(undefined,{...options,...invalid})).ok);
    }
    const saved=h.save(h.rule(undefined,options));assert(saved.ok,saved.error);
    const overlap=h.save(h.rule(undefined,{...options,prefillText:'不同文案'}));assert(!overlap.ok);assert.match(overlap.error,/同时命中/);
    assert(h.save(h.rule(undefined,{...options,prefillText:'未接听',conditions:[{fieldId:'contact',values:['MISSED']}]})).ok);
  });
  console.log('\n'+passed+' field linkage domain checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
