'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/racing-store-rules.js'),'utf8'),clone=value=>JSON.parse(JSON.stringify(value));
function harness() {
  const admin={account:{id:'ADMIN'},role:'hq_admin',scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND',enterpriseId:'E'}}},
    ops={...admin,account:{id:'OPS'},role:'hq_ops'},reader={...admin,account:{id:'READ'}};
  let actor=admin,failWrite=false,dictionaryReadable=true;
  const state={tenant:'TEN'},assignments=[{id:'ASSIGN',name:'分配规则A',version:'1',categoryId:'CAT',cleaning:{},status:'enabled',tenantId:'TEN',brandId:'BRAND'},
    {id:'ASSIGN-2',name:'分配规则B',version:1,categoryId:'CAT',cleaning:{},status:'enabled',tenantId:'TEN',brandId:'BRAND'}];
  const histories=[...clone(assignments),{...clone(assignments[0]),version:'0.9'}];
  const storage=new Map(),groups=[{code:'G1',name:'一组',status:'启用'},{code:'G2',name:'二组',status:'启用'},{code:'OFF',name:'停用组',status:'停用'}],
    dealers=[{code:'OLD',externalStoreCode:'001',name:'实际门店一',relatedGroup:'一组',scheduleScore:'80',status:'启用'},
      {code:'002',name:'门店二',relatedGroup:'一组',scheduleScore:'0',status:'启用'},
      {code:'003',name:'门店三',relatedGroup:'二组',scheduleScore:'95',status:'启用'}];
  let catalog={ok:true,brandId:'BRAND',scope:{tenantId:'TEN',brandId:'BRAND'},revision:1,categoryFamilies:[{id:'LEAD',label:'线索'}],
    rows:[{id:'CAT',label:'培育线索',familyId:'LEAD',enabled:true,fields:[{fieldId:'followup'}],importFields:[{fieldId:'dealer'},{fieldId:'custom'},{fieldId:'off'},{fieldId:'followup'},{fieldId:'number'}]}],
    fields:[{id:'dealer',label:'原门店编码',businessKey:'dealer',usage:'IMPORT',type:'text',enabled:true,options:[]},
      {id:'custom',label:'自定义原始门店',usage:'IMPORT',type:'multiselect',enabled:true,options:[{id:'001',label:'门店一'}]},
      {id:'off',label:'停用字段',usage:'IMPORT',type:'text',enabled:false},
      {id:'followup',label:'回访门店',usage:'FOLLOWUP',type:'select',enabled:true,options:[{id:'001'}]},
      {id:'number',label:'数值',usage:'IMPORT',type:'number',enabled:true}]};
  const box={console,Date,Math,crypto:{randomUUID:()=>String(++harness.serial)},
    localStorage:{getItem:key=>storage.get(key)??null,setItem(key,value){if(failWrite)throw Error('quota');storage.set(key,String(value));},removeItem:key=>storage.delete(key)},
    DSession:{prefix:'qa:',context:()=>actor,roleKey:c=>c.role,allowed:page=>page==='PAGE-2202'||actor.role!=='hq_ops',
      canWrite:()=>actor.role!=='hq_ops'&&actor.account.id!=='READ',isGlobalAdministrator:()=>false,platformAuthority:()=>({tenantIds:['TEN']})},
    DModuleHost:{readCatalog:async()=>clone(catalog),currentCatalog:()=>clone(catalog)},
    DReview21:{state:()=>state,isLatest:()=>true},
    DSkynetConfig:{read:()=>({rules:assignments}),list:book=>book.rules,configurationStatus:row=>row.status||'enabled',
      version:(book,_kind,id,version)=>[...book.rules,...histories].find(row=>row.id===id&&String(row.version)===String(version))},
    DReview21FoundationDictionary:{read:brand=>dictionaryReadable&&brand===actor.scope.tenant.brandId?
      {items:{NEV_HORSE_RACE_GROUP:clone(groups),NEV_TEST_DRIVE_DEALER:clone(dealers)}}:null}};
  box.window=box;vm.runInNewContext(source,box,{filename:'racing-store-rules.js'});const model=box.DRacingStoreRules;
  const load=()=>model.loadCatalog(actor);
  async function saveRule(patch={}) {const data=await load(),old=model.read(actor);return model.save(actor,{rule:{assignmentRuleId:'ASSIGN',enabled:true,...patch},expectedRevision:old.revision,catalogRevision:data.revision});}
  return {model,admin,ops,reader,storage,groups,dealers,assignments,histories,box,load,saveRule,get catalog(){return catalog;},set catalog(value){catalog=value;},
    set actor(value){actor=value;},set failWrite(value){failWrite=value;},set dictionaryReadable(value){dictionaryReadable=value;}};
}
harness.serial=0;let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
const group=(id,name=id,enabled=true)=>({id,name,enabled}),member=(code,groupId,score,enabled=true)=>({code,name:code,groupId,score,enabled});
const store=(value,patch={})=>({value,label:value,...patch});
(async()=>{
  await test('fixed imported intent-store source needs no configurable or virtual IMPORT field',async()=>{
    const h=harness(),data=await h.load();assert(data.ok);assert.equal(data.categories[0].path,'线索 / 培育线索');
    assert.deepEqual(clone(data.categories[0].fields),[]);assert.equal(h.model.SOURCE,'imported-intent-store');
    h.catalog.fields=[];h.catalog.rows[0].importFields=[];const saved=await h.saveRule();assert(saved.ok,saved.error);
    assert.equal(saved.rule.source,'imported-intent-store');assert.equal(saved.rule.fieldId,undefined);assert.equal(saved.rule.fieldBusinessKey,undefined);
  });
  await test('save ignores old selected fields and forged source markers rather than switching the fixed source',async()=>{
    const h=harness(),saved=await h.saveRule({fieldId:'custom',fieldBusinessKey:'forged',source:'manual-visit-details'});assert(saved.ok);
    assert.equal(saved.rule.source,h.model.SOURCE);assert.equal(saved.rule.fieldId,undefined);assert.equal(saved.rule.fieldBusinessKey,undefined);
  });
  await test('unrelated IMPORT field edits and global field revisions do not invalidate the scope catalog',async()=>{
    const h=harness(),data=await h.load();h.catalog.fields=[];delete h.catalog.rows[0].importFields;h.catalog.revision++;
    const saved=h.model.save(h.admin,{rule:{assignmentRuleId:'ASSIGN',enabled:true},expectedRevision:0,catalogRevision:data.revision});assert(saved.ok,saved.error);
  });
  await test('assignment catalog uses only enabled same-tenant real rules and derives category/name/version metadata',async()=>{
    const h=harness();h.assignments.push({id:'OFF',name:'已停用',version:1,categoryId:'CAT',cleaning:{},status:'disabled'},
      {id:'DRAFT',name:'草稿',version:1,categoryId:'CAT',cleaning:{},status:'draft'},
      {id:'FOREIGN',name:'异租户',version:1,categoryId:'CAT',cleaning:{},status:'enabled',tenantId:'OTHER'},
      {id:'NO-ASSIGNMENT',name:'非分配规则',version:1,categoryId:'CAT',status:'enabled'});
    const data=await h.load();assert(data.ok);assert.deepEqual(clone(data.assignmentRules.map(row=>row.id)),['ASSIGN','ASSIGN-2']);
    assert.equal(data.assignmentRules[1].version,'1');assert.deepEqual(clone(data.assignmentRules[0].fields),[]);
    const saved=await h.saveRule({assignmentRuleName:'伪造名称',assignmentRuleVersion:'999'});assert(saved.ok);
    assert.equal(saved.rule.categoryId,'CAT');assert.equal(saved.rule.assignmentRuleName,'分配规则A');assert.equal(saved.rule.assignmentRuleVersion,'1');
    assert(!(await h.saveRule({assignmentRuleId:'ASSIGN-2',categoryId:'OTHER'})).ok);
  });
  await test('two assignments in the same category configure independently without a category-wide fallback',async()=>{
    const h=harness();const first=await h.saveRule();assert(first.ok);
    const original=[store('OUT'),store('001')],input={context:h.admin,categoryId:'CAT',assignmentRuleVersion:'1',importedCodes:['001'],stores:original};
    assert.deepEqual(clone(h.model.apply({...input,assignmentRuleId:'ASSIGN-2'}).stores),original);
    const second=await h.saveRule({assignmentRuleId:'ASSIGN-2',fieldId:'custom',enabled:false});assert(second.ok);assert.equal(second.rules.length,2);
    assert.deepEqual(clone(h.model.apply({...input,assignmentRuleId:'ASSIGN'}).stores.map(row=>row.value)),['001','OUT']);
    assert.deepEqual(clone(h.model.apply({...input,assignmentRuleId:'ASSIGN-2'}).stores),original);
  });
  await test('old task history remains eligible when the latest assignment is disabled or moved and current enabled-list reads fail',async()=>{
    const h=harness();assert((await h.saveRule()).ok);h.assignments[0]={...h.assignments[0],version:'2',categoryId:'NEW-CATEGORY',status:'disabled'};
    h.box.DSkynetConfig.list=()=>{throw Error('current enabled directory unavailable');};h.actor=h.ops;
    const input={context:h.ops,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',fieldId:'dealer'};
    assert(h.model.runtimeScope(h.ops,input).ok);const original=[store('OUT'),store('001')];
    assert.deepEqual(clone(h.model.apply({...input,importedCodes:['001'],stores:original}).stores.map(row=>row.value)),['001','OUT']);
    for(const patch of [{assignmentRuleVersion:''},{assignmentRuleVersion:'missing'},{assignmentRuleId:''},{assignmentRuleVersion:'2',categoryId:'NEW-CATEGORY'}]) {
      assert.deepEqual(clone(h.model.apply({...input,...patch,importedCodes:['001'],stores:original}).stores),original);
    }
  });
  await test('legacy category rules remain readable and inactive until explicitly bound to an assignment',async()=>{
    const h=harness(),saved=await h.saveRule(),key=[...h.storage.keys()][0],stored=JSON.parse(h.storage.get(key));
    stored.rules[0].fieldId='legacy-self-selected';stored.rules[0].fieldBusinessKey='legacy-key';
    delete stored.rules[0].assignmentRuleId;delete stored.rules[0].assignmentRuleName;delete stored.rules[0].assignmentRuleVersion;
    h.storage.set(key,JSON.stringify(stored));const before=h.storage.get(key);assert(h.model.read(h.admin).ok);
    const original=[store('OUT'),store('001')],out=h.model.apply({context:h.admin,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',importedCodes:['001'],stores:original});
    assert.deepEqual(clone(out.stores),original);assert.equal(h.storage.get(key),before);
    const data=await h.load();assert(!h.model.toggle(h.admin,{id:saved.rule.id,enabled:true,expectedRevision:stored.revision,catalogRevision:data.revision}).ok);
    const repaired=await h.saveRule({...stored.rules[0],assignmentRuleId:'ASSIGN-2'});assert(repaired.ok);assert.equal(repaired.rule.assignmentRuleId,'ASSIGN-2');assert.equal(repaired.rule.fieldId,undefined);
  });
  await test('old bound records keep their bytes on read and run only the newly fixed standard source policy',async()=>{
    const h=harness();await h.saveRule();const key=[...h.storage.keys()][0],stored=JSON.parse(h.storage.get(key));
    stored.rules[0].fieldId='old-unrelated';stored.rules[0].fieldBusinessKey='old-key';delete stored.rules[0].source;h.storage.set(key,JSON.stringify(stored));
    const before=h.storage.get(key),config=h.model.read(h.admin);assert(config.ok);assert.equal(config.rules[0].source,h.model.SOURCE);assert.equal(h.storage.get(key),before);
    const input={context:h.admin,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',importedCodes:['001'],stores:[store('OUT'),store('001')]};
    assert.equal(h.model.runtimeScope(h.admin,input).source,h.model.SOURCE);assert.deepEqual(clone(h.model.apply(input).stores.map(row=>row.value)),['001','OUT']);assert.equal(h.storage.get(key),before);
  });
  await test('assignment version/status changes invalidate save CAS and disabled/draft references cannot be newly enabled',async()=>{
    const h=harness(),catalog=await h.load();h.assignments[0].version='2';
    assert(!h.model.save(h.admin,{rule:{assignmentRuleId:'ASSIGN',fieldId:'dealer',enabled:true},expectedRevision:0,catalogRevision:catalog.revision}).ok);
    const saved=await h.saveRule();assert(saved.ok);h.assignments[0].status='disabled';const fresh=await h.load();
    assert(!h.model.toggle(h.admin,{id:saved.rule.id,enabled:true,expectedRevision:saved.revision,catalogRevision:fresh.revision}).ok);
    const off=h.model.toggle(h.admin,{id:saved.rule.id,enabled:false,expectedRevision:saved.revision,catalogRevision:fresh.revision});assert(off.ok);
  });
  await test('foreign or unavailable historical assignment bindings never race',async()=>{
    const h=harness();assert((await h.saveRule()).ok);const original=[store('OUT'),store('001')];
    h.assignments[0].version='2';h.histories.find(row=>row.id==='ASSIGN'&&row.version==='1').tenantId='OTHER';
    const input={context:h.admin,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',importedCodes:['001'],stores:original};
    assert.deepEqual(clone(h.model.apply(input).stores),original);
    h.box.DReview21.state=()=>({tenant:'OTHER'});assert.deepEqual(clone(h.model.apply({...input,assignmentRuleVersion:'2'}).stores),original);
  });
  await test('multiple matching groups form one score-sorted union without group priority',()=>{
    const h=harness(),out=h.model.rank({stores:[store('OUT'),store('A'),store('B'),store('C'),store('NULL'),store('OUT2')],
      importedCodes:['seed1','seed2'],groups:[group('G1'),group('G2')],members:[member('seed1','G1',1),member('seed2','G2',1),
        member('A','G1',70),member('B','G2',99),member('C','G1',85),member('NULL','G2',null)]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['B','C','A','NULL','OUT','OUT2']);assert.deepEqual(clone(out.matchedGroupIds),['G1','G2']);
  });
  await test('zero is a valid score, null/invalid scores are last within the matched union and ties use original order',()=>{
    const h=harness(),out=h.model.rank({stores:['N','ZERO','A','B','BAD','OUT'].map(value=>store(value)),importedCodes:['trigger'],
      groups:[group('G')],members:[member('trigger','G',10),member('N','G',null),member('ZERO','G',0),member('A','G',80),member('B','G',80),member('BAD','G','')]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['A','B','ZERO','N','BAD','OUT']);assert.equal(out.stores.find(row=>row.value==='ZERO').race.score,0);assert(out.warnings.length>0);
  });
  await test('negative fractional and unsafe scores are invalid rather than reordered as numeric scores',()=>{
    const h=harness(),out=h.model.rank({stores:['NEG','DECIMAL','BIG','ZERO'].map(value=>store(value)),importedCodes:['trigger'],groups:[group('G')],
      members:[member('trigger','G',1),member('NEG','G',-1),member('DECIMAL','G','12.5'),member('BIG','G',Number.MAX_SAFE_INTEGER+1),member('ZERO','G',0)]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['ZERO','NEG','DECIMAL','BIG']);assert(out.stores.slice(1).every(row=>row.race.score===null));assert(out.warnings.length>=3);
  });
  await test('candidate de-duplication preserves first candidate flags and never adds ineligible group members',()=>{
    const h=harness(),first=store('A',{checked:true,preferred:true,required:true}),out=h.model.rank({stores:[store('OUT'),first,store('A',{checked:false})],
      importedCodes:['trigger'],groups:[group('G')],members:[member('trigger','G',100),member('A','G',80),member('NOT-ELIGIBLE','G',999)]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['A','OUT']);assert(out.stores[0].checked);assert(out.stores[0].preferred);assert(out.stores[0].required);assert(!out.stores.some(row=>row.value==='NOT-ELIGIBLE'));
  });
  await test('an original intent store participates by score and receives no special exclusion or forced default',()=>{
    const h=harness(),out=h.model.rank({stores:[store('INTENT',{preferred:true,checked:true}),store('HIGH'),store('OUT')],importedCodes:['INTENT'],
      groups:[group('G')],members:[member('INTENT','G',10),member('HIGH','G',90)]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['HIGH','INTENT','OUT']);assert.equal(out.stores[1].checked,true);assert.equal(out.stores[0].checked,undefined);
  });
  await test('same code in multiple matched groups uses highest valid score once and reports historical ambiguity',()=>{
    const h=harness(),out=h.model.rank({stores:[store('DUP'),store('OTHER')],importedCodes:['X','Y'],groups:[group('G1'),group('G2')],
      members:[member('X','G1',1),member('Y','G2',1),member('DUP','G1',20),member('DUP','G2',99),member('OTHER','G1',80)]});
    assert.equal(out.stores[0].value,'DUP');assert.equal(out.stores[0].race.score,99);assert.deepEqual(clone(out.stores[0].race.groupIds),['G1','G2']);assert(out.warnings.some(message=>message.includes('多条')));
  });
  await test('stopped groups/members do not race but preserve original candidate eligibility and order',()=>{
    const h=harness(),stores=[store('OFF'),store('KEEP')],out=h.model.rank({stores,importedCodes:['OFF','STOP'],groups:[group('G',undefined,false)],members:[member('OFF','G',999),member('STOP','G',100,false)]});
    assert.deepEqual(clone(out.stores.map(row=>row.value)),['OFF','KEEP']);assert.equal(out.matchedGroupIds.length,0);
  });
  await test('only exact codes match: leading zero is retained and comma/name values are never guessed',()=>{
    const h=harness(),base={stores:[store('001'),store('1')],groups:[group('G','一组')],members:[member('001','G',80)]};
    for(const importedCodes of [['1'],['001,1'],['一组'],['001 ']])assert.equal(h.model.rank({...base,importedCodes}).matchedGroupIds.length,0);
    assert.equal(h.model.rank({...base,importedCodes:['001']}).matchedGroupIds[0],'G');
  });
  await test('foundation projects live names/scores and external store codes without storing a second membership copy',async()=>{
    const h=harness(),before=JSON.stringify([...h.storage]),data=h.model.foundation(h.admin);assert(data.ok);assert.equal(data.members[0].code,'001');assert.equal(data.members[1].score,0);assert.equal(data.members[0].groupId,'G1');assert.equal(JSON.stringify([...h.storage]),before);
    h.dealers[0].scheduleScore='';const fresh=h.model.foundation(h.admin);assert.equal(fresh.members[0].score,null);assert.notEqual(fresh.fingerprint,data.fingerprint);
  });
  await test('one assignment id retains one configuration even when the previous rule is disabled',async()=>{
    const h=harness(),first=await h.saveRule({enabled:false});assert(first.ok);const second=await h.saveRule();assert(!second.ok);
    const edited=await h.saveRule({...first.rule,enabled:true});assert(edited.ok);assert.equal(edited.rules.length,1);
  });
  await test('stale catalog and storage revisions reject saves without modifying the old config',async()=>{
    const h=harness(),catalog=await h.load();h.catalog.rows[0].label='分类名称已变化';assert(!h.model.save(h.admin,{rule:{assignmentRuleId:'ASSIGN',enabled:true},expectedRevision:0,catalogRevision:catalog.revision}).ok);
    const saved=await h.saveRule();assert(saved.ok);const before=JSON.stringify([...h.storage]);assert(!h.model.toggle(h.admin,{id:saved.rule.id,enabled:false,expectedRevision:0,catalogRevision:(await h.load()).revision}).ok);assert.equal(JSON.stringify([...h.storage]),before);
  });
  await test('missing or deleted self-selected IMPORT fields do not block fixed-source enabling and removal',async()=>{
    const h=harness(),saved=await h.saveRule();h.catalog.fields=h.catalog.fields.filter(field=>field.id!=='dealer');const catalog=await h.load();
    const on=h.model.toggle(h.admin,{id:saved.rule.id,enabled:true,expectedRevision:saved.revision,catalogRevision:catalog.revision});assert(on.ok);
    const off=h.model.toggle(h.admin,{id:saved.rule.id,enabled:false,expectedRevision:on.revision,catalogRevision:catalog.revision});assert(off.ok);
    assert(h.model.remove(h.admin,{id:saved.rule.id,expectedRevision:off.revision}).ok);
  });
  await test('ordinary authorized operators apply ranking but cannot view management catalog or write rules',async()=>{
    const h=harness();assert((await h.saveRule()).ok);h.actor=h.ops;assert(h.model.read(h.ops).ok);assert(h.model.foundation(h.ops).ok);assert(!h.model.canRead(h.ops));assert(!h.model.canManage(h.ops));assert(!(await h.load()).ok);
    const result=h.model.apply({context:h.ops,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',importedCodes:['001'],stores:[store('OUT'),store('002'),store('001')]});assert.deepEqual(clone(result.stores.map(row=>row.value)),['001','002','OUT']);
    assert(!h.model.save(h.ops,{rule:{assignmentRuleId:'ASSIGN',fieldId:'dealer',enabled:true},expectedRevision:1}).ok);
    const live=h.model.runtimeScope(h.ops,{assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT'});assert(live.ok);assert.equal(live.source,h.model.SOURCE);
    assert(!h.model.runtimeScope(h.ops,{assignmentRuleId:'FOREIGN',assignmentRuleVersion:'1',categoryId:'CAT'}).ok);
  });
  await test('runtime scope and sorting need no live custom-field directory or manager cache',async()=>{
    const h=harness();assert((await h.saveRule()).ok);h.actor=h.ops;
    h.box.DModuleHost.currentCatalog=()=>{throw Error('field directory unavailable');};
    assert(h.model.runtimeScope(h.ops,{assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT'}).ok);
    const original=[store('OUT'),store('001')],out=h.model.apply({context:h.ops,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',fields:[],importedCodes:['001'],stores:original});assert.deepEqual(clone(out.stores.map(row=>row.value)),['001','OUT']);
  });
  await test('no config, disabled, missing fixed source codes and unavailable foundation keep original candidate order',async()=>{
    const h=harness(),stores=[store('OUT',{checked:true}),store('001')],apply=patch=>h.model.apply({context:h.admin,assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',categoryId:'CAT',importedCodes:['001'],stores,...patch});
    assert.deepEqual(clone(apply().stores),stores);const saved=await h.saveRule({enabled:false});assert.deepEqual(clone(apply().stores),stores);
    await h.saveRule({...saved.rule,enabled:true});assert.deepEqual(clone(apply({importedCodes:[]}).stores),stores);assert.deepEqual(clone(apply({fields:[]}).stores.map(row=>row.value)),['001','OUT']);
    h.dictionaryReadable=false;assert.deepEqual(clone(apply().stores),stores);
  });
  await test('save failures and cross-tenant/brand contexts preserve existing configuration',async()=>{
    const h=harness(),saved=await h.saveRule(),before=JSON.stringify([...h.storage]);h.failWrite=true;assert(!(await h.saveRule({...saved.rule,enabled:false})).ok);assert.equal(JSON.stringify([...h.storage]),before);h.failWrite=false;
    h.actor={...h.admin,scope:{...h.admin.scope,id:'OTHER',tenant:{...h.admin.scope.tenant,brandId:'OTHERBRAND'}}};assert(!h.model.read(h.admin).ok);assert.equal(h.model.read(h.box.DSession.context()).rules.length,0);
  });
  await test('out-of-order catalog requests and context switches cannot publish obsolete import fields',async()=>{
    const h=harness(),releases=[];h.box.DModuleHost.readCatalog=()=>new Promise(resolve=>releases.push(resolve));const a=h.load(),b=h.load();releases[1](clone(h.catalog));assert((await b).ok);releases[0](clone(h.catalog));assert(!(await a).ok);
    const pending=h.load();h.actor=h.ops;releases[2](clone(h.catalog));assert(!(await pending).ok);
  });
  await test('pure rank does not mutate frozen original stores/groups/members or manufacture candidate flags',()=>{
    const h=harness(),input={stores:[store('OUT',{checked:true}),store('001')],importedCodes:['001'],groups:[group('G')],members:[member('001','G',0)]},before=JSON.stringify(input);
    function freeze(value){if(value&&typeof value==='object'){Object.freeze(value);for(const child of Object.values(value))freeze(child);}}freeze(input);
    const ranked=h.model.rank(input);assert.equal(JSON.stringify(input),before);assert.equal(ranked.stores[0].value,'001');assert.equal(ranked.stores[0].checked,undefined);assert(ranked.stores[1].checked);
  });
  console.log('\n'+passed+' racing store ranking checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
