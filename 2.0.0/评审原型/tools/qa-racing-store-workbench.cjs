'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const intakeSource=fs.readFileSync(path.join(base,'js/skynet-intake.js'),'utf8');
const workbenchSource=fs.readFileSync(path.join(base,'js/workbench.js'),'utf8');
const coreSource=fs.readFileSync(path.join(base,'js/racing-store-rules.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storeIds=['OUT1','D2','OUT2','A','HIGH','LOW','B'];
function harness() {
  let context={account:{id:'OP'},scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND-NISSAN',enterpriseId:'ENT'}}};
  const field={id:'IMPORT-DEALER',businessKey:'dealer',type:'text',usage:'IMPORT',enabled:true,label:'导入意向门店'};
  const catalog={ok:true,brandId:'BRAND-NISSAN',scope:{brandId:'BRAND-NISSAN',tenantId:'TEN'},revision:1,
    rows:[{id:'CAT',label:'培育线索',enabled:true,importFields:[{fieldId:field.id,enabled:true}]}],fields:[field]};
  const stores=storeIds.map(value=>({value,label:'门店'+value,aliases:[value],other:'original-'+value}));
  const app={id:'APP',name:'接收应用',revision:'v1',connectionKey:'connection'};
  const template={id:'DT',name:'下发模板',version:'1',categoryId:'CAT',auditEnabled:true,deliveryTargetType:'externalSystem',
    deliveryTargetId:app.id,deliveryMode:'oneToMany',application:app};
  const task={id:'REC',taskId:'TASK',tenant:'TEN',brandId:'BRAND-NISSAN',categoryId:'CAT',ownerId:'SEAT',roundId:'ROUND',taskStatus:'待下发',
    name:'模拟客户',originalKey:'LEAD-A',sourceApplicationId:'SOURCE',visitDetails:{intentStore:'OUT2'},
    businessImportSnapshot:{schema:1,categoryId:'CAT',fields:[{key:'dealer',businessKey:'dealer',sourceFieldId:field.id,type:'text',label:'导入意向门店'}],values:{dealer:'A'}},
    skynet:{roundId:'ROUND',intakeId:'RJ1',assignmentRuleId:'ASSIGN',assignmentRuleVersion:'1',deliveryTemplateId:'DT',deliveryTemplateVersion:'1',
      delivery:{status:'待下发',targetType:'externalSystem',mode:'oneToMany',type:'intent',target:{id:'APP',type:'externalSystem',label:'接收应用'}}}};
  const receipt=(id,code)=>({id,tenant:'TEN',brandId:'BRAND-NISSAN',categoryId:'CAT',taskId:'TASK',sourceApplicationId:'SOURCE',sourceLeadCode:'LEAD-'+id,
    inputProfile:{fields:[{key:'dealer',businessKey:'dealer',sourceFieldId:field.id,sourceKey:field.id,type:'text',label:'导入意向门店'}]},
    values:{dealer:code},mapped:{dealer:code}});
  const state={tenant:'TEN',seatId:'SEAT',records:[task],seats:[{id:'SEAT',tenant:'TEN',accountId:'OP',brandId:'BRAND-NISSAN',enabled:true,bindingState:'已关联'}],
    skynetReceipts:[receipt('RJ1','A'),receipt('RJ2','B')]};
  const cfg={version:1,tenantId:'TEN',brandId:'BRAND-NISSAN',revision:1,rules:[{id:'RULE',assignmentRuleId:'ASSIGN',categoryId:'CAT',fieldId:field.id,fieldBusinessKey:'dealer',enabled:true}]};
  const assignmentRules=[{id:'ASSIGN',name:'任务原分配规则',version:'2',categoryId:'CAT',versions:[{id:'ASSIGN',version:'1',categoryId:'CAT'},{id:'ASSIGN',version:'2',categoryId:'CAT'}]},
    {id:'ASSIGN-OTHER',name:'同分类另一分配规则',version:'1',categoryId:'CAT',versions:[{id:'ASSIGN-OTHER',version:'1',categoryId:'CAT'}]}];
  for(const assignment of assignmentRules)for(const row of [assignment,...assignment.versions]) {
    row.tenantId='TEN';row.brandId='BRAND-NISSAN';
  }
  let broken=false,foundationReadable=true;
  const data={items:{NEV_HORSE_RACE_GROUP:[{code:'GA',name:'甲组',status:'启用'},{code:'GB',name:'乙组',status:'启用'}],
    NEV_TEST_DRIVE_DEALER:[['A','甲组',10],['HIGH','甲组',100],['LOW','甲组',5],['B','乙组',20],['D2','乙组',80]]
      .map(([code,relatedGroup,scheduleScore])=>({code,name:'门店'+code,relatedGroup,scheduleScore:String(scheduleScore),status:'启用'}))}};
  const counts={read:0,scope:0,foundation:0,rank:0,direct:0};
  const settings={roundCompleteEvent:'本轮培育完成',deliveryModes:[{value:'oneToOne',label:'1 发 1'},{value:'oneToMany',label:'1 发多'}],
    deliveryTypes:[{value:'intent',label:'意向下发'},{value:'lowQuality',label:'低质下发'}],legacyDeliveryModes:[],
    read:()=>({rules:assignmentRules}),version:(book,kind,id,version)=>kind==='deliveryTemplates'&&id==='DT'?template:
      kind==='rules'?book.rules.find(rule=>rule.id===id)?.versions.find(saved=>String(saved.version)===String(version)) || null:null,
    deliveryHandling:t=>t,resolveDeliveryTarget:()=>({id:app.id,label:app.name,type:'externalSystem',application:app}),
    deliveryTargetOptions:()=>[{value:'TEN-2',label:'门店租户二'},{value:'TEN-1',label:'门店租户一'}],
    intakeFieldProfile:()=>({fields:[{key:'dealer',businessKey:'dealer',options:stores}]}),defaultDeliveryMapping:()=>[],roundFields:[]};
  const box={console,Date,Math,Map,Set,structuredClone,
    localStorage:{getItem:()=>broken?'{invalid':JSON.stringify(cfg),setItem(){throw Error('Ranking may not write storage');}},
    DSession:{prefix:'qa-race:',context:()=>context,allowed:id=>id==='PAGE-2202',can:()=>true,roleKey:()=> 'hq_ops'},
    DRolePermissions:{moduleEnabled:()=>true},DModuleHost:{currentCatalog:()=>clone(catalog)},
    DReview21:{state:()=>state,isLatest:()=>true},
    DReview21FoundationDictionary:{read:()=>foundationReadable?clone(data):null},
    DSkynetIntakeFixtures:{categoryId:'CAT',sourceApplicationId:'SOURCE',source:'来源',fields:[{key:'dealer',businessKey:'dealer',options:stores}]},
    DSkynetConfig:settings};
  box.window=box;vm.createContext(box);vm.runInContext(coreSource,box,{filename:'racing-store-rules.js'});
  const core=box.DRacingStoreRules;
  box.DRacingStoreRules={...core,read(...args){counts.read++;return core.read(...args);},
    runtimeScope(...args){counts.scope++;return core.runtimeScope(...args);},
    foundation(...args){counts.foundation++;return core.foundation(...args);},rank(...args){counts.rank++;return core.rank(...args);}};
  const marker='  window.DSkynetIntake = Object.freeze({';
  const instrumented=intakeSource.replace(marker,'  window.RacingIntakeTest={deliveryStoreOptions,planDeliveryLeads,racingImportedCodes,importSnapshot};\n'+marker);
  vm.runInContext(instrumented,box,{filename:'skynet-intake.js'});
  box.deliveryState=record=>box.DSkynetIntake.deliveryState(record);
  box.deliveryModeLabel=delivery=>delivery.mode==='oneToMany'?'1 发多':'1 发 1';
  box.deliveryTargetName=target=>target?.label || '';
  box.internalMatchMarkup=()=>''; // Separate internal-tenant matching feature.
  box.openDirectDeliveryDialog=()=>{counts.direct++;};
  const start=workbenchSource.indexOf('  function racingStoreNote('),open=workbenchSource.indexOf('  function openDeliveryDialog(',start);
  const end=workbenchSource.indexOf('    const form = dialog.querySelector("form");',open);
  assert(start>0&&end>open);
  vm.runInContext(workbenchSource.slice(start,end)+'    dialog.showModal();\n  }\n window.RacingRendererTest={openDeliveryDialog};',box,
    {filename:'actual-delivery-renderer.js'});
  const target=()=>box.DSkynetIntake.deliveryTargets(state,context,task);
  const render=()=>{
    const dialog={open:false,innerHTML:'',showModal(){this.open=true;}};
    box.RacingRendererTest.openDeliveryDialog(state,task,{querySelector:()=>dialog},{esc},()=>{throw Error('Ranking may not send');});
    return dialog.innerHTML;
  };
  return {box,task,state,cfg,field,catalog,stores,data,counts,template,assignmentRules,target,render,
    setBroken:()=>{broken=true;},setFoundationUnreadable:()=>{foundationReadable=false;},
    setContext:value=>{context=value;},context:()=>context};
}
let passed=0;
function test(name,run){run();passed++;console.log('PASS '+name);}
test('all original native receipts union their matched groups and globally rank without changing eligibility',()=>{
  const h=harness(),before=JSON.stringify(h.state),original=clone(h.stores),out=h.target();
  assert.deepEqual(clone(out.stores.map(store=>store.value)),['HIGH','D2','B','A','LOW','OUT1','OUT2']);
  assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);assert.deepEqual(clone(out.race.importedCodes),['A','B']);
  assert.equal(out.stores.length,h.stores.length);assert.equal(JSON.stringify(h.state),before);assert.deepEqual(h.stores,original);
  for(const store of out.stores){assert.equal(store.label,'门店'+store.value);assert.equal(store.other,'original-'+store.value);}
  assert.equal(out.preferredStoreId,'OUT2');assert.deepEqual(clone(out.requiredStoreIds),['A','B']);assert.equal(out.nativeLeadCount,2);
});
test('ranking reads imported field facts, never the latest follow-up intentStore override or top-level dealer',()=>{
  const h=harness();h.task.visitDetails.intentStore='LOW';h.task.dealer='OUT1';
  let result=h.target();assert.deepEqual(clone(result.race.importedCodes),['A','B']);assert.equal(result.preferredStoreId,'LOW');
  h.task.visitDetails.intentStore='OUT2';result=h.target();assert.equal(result.preferredStoreId,'OUT2');
  assert.deepEqual(clone(result.stores.map(store=>store.value)),['HIGH','D2','B','A','LOW','OUT1','OUT2']);
});
test('same-category tasks never borrow another assignment rule racing configuration',()=>{
  const h=harness();h.cfg.rules[0].assignmentRuleId='ASSIGN-OTHER';
  let out=h.target();assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);assert.equal(h.counts.foundation,0);assert.equal(h.counts.scope,0);
  h.cfg.rules.push({...clone(h.cfg.rules[0]),id:'OWN-RACE',assignmentRuleId:'ASSIGN'});out=h.target();
  assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);assert.equal(out.race.assignmentRuleId,'ASSIGN');
});
test('missing task assignment identity/version and old category-only racing rows leave the original order',()=>{
  for(const property of ['assignmentRuleId','assignmentRuleVersion']) {
    const h=harness();delete h.task.skynet[property];const out=h.target();assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
    assert.match(out.race.reason,/分配规则.*绑定版本/);assert.equal(h.counts.read,0);assert.equal(h.counts.foundation,0);
  }
  const legacy=harness();delete legacy.cfg.rules[0].assignmentRuleId;const out=legacy.target();
  assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);assert.equal(legacy.counts.foundation,0);
  assert.equal(legacy.cfg.rules[0].assignmentRuleId,undefined,'Reading cannot silently bind a former category-wide rule');
});
test('a still-existing original assignment version ranks even when the latest version has advanced',()=>{
  const h=harness(),out=h.target();assert.equal(h.assignmentRules[0].version,'2');assert.equal(h.task.skynet.assignmentRuleVersion,'1');
  assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);assert.equal(out.race.assignmentRuleVersion,'1');
});
test('missing history or a category mismatch in the original bound version disables only racing',()=>{
  const missing=harness();missing.assignmentRules[0].versions=missing.assignmentRules[0].versions.filter(saved=>saved.version!=='1');
  let out=missing.target();assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);assert.equal(missing.counts.foundation,0);
  assert.equal(out.preferredStoreId,'OUT2');assert.deepEqual(clone(out.requiredStoreIds),['A','B']);
  const changed=harness();changed.assignmentRules[0].versions[0].categoryId='OTHER-CATEGORY';out=changed.target();
  assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);assert.equal(changed.counts.foundation,0);
  assert.match(out.race.reason,/原分配规则绑定版本/);
});
test('old arbitrary field settings cannot replace the fixed imported dealer source or require a live field catalog',()=>{
  const h=harness();h.cfg.rules[0].fieldId='CUSTOM';h.cfg.rules[0].fieldBusinessKey='sourceStores';
  h.catalog.fields=[{...h.field,id:'CUSTOM',businessKey:'sourceStores'}];h.catalog.rows[0].importFields=[{fieldId:'CUSTOM',enabled:true}];
  for(const receipt of h.state.skynetReceipts){receipt.inputProfile.fields.push({key:'sourceStores',businessKey:'sourceStores',sourceFieldId:'CUSTOM',type:'text'});receipt.mapped.sourceStores='B';}
  h.box.DModuleHost.currentCatalog=()=>{throw Error('The fixed source may not depend on the editable field library');};
  const out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A','B']);assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  assert.deepEqual(clone(out.stores.slice(0,2).map(store=>store.value)),['HIGH','D2']);
});
test('arrays are accumulated while ordinary comma-containing text remains one opaque imported value',()=>{
  const h=harness();h.state.skynetReceipts[0].mapped.dealer=['A','B'];h.state.skynetReceipts.splice(1);
  let out=h.target();assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  h.state.skynetReceipts[0].mapped.dealer='A,B';out=h.target();assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
  assert.deepEqual(clone(out.race.importedCodes),['A,B']);
});
test('mapped values are authoritative and empty mapped facts cannot fall back to unverified raw values',()=>{
  const h=harness();h.state.skynetReceipts.splice(1);h.state.skynetReceipts[0].values.dealer='B';h.state.skynetReceipts[0].mapped.dealer='';
  const out=h.target();assert.deepEqual(clone(out.race.importedCodes),[]);assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
});
test('standard historical dealer semantics need no configured field ID while duplicate standard fields are rejected',()=>{
  const h=harness();for(const r of h.state.skynetReceipts)delete r.inputProfile.fields[0].sourceFieldId;
  h.cfg.rules[0].fieldId='channel';h.cfg.rules[0].fieldBusinessKey='channel';
  let out=h.target();assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  h.state.skynetReceipts[0].inputProfile.fields.push({key:'other',businessKey:'dealer',type:'text'});h.state.skynetReceipts.splice(1);
  out=h.target();assert.deepEqual(clone(out.race.importedCodes),[]);
  h.state.skynetReceipts[0].inputProfile.fields.pop();h.state.skynetReceipts[0].inputProfile.fields[0].sourceFieldId='WRONG';
  out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A']);
  delete h.state.skynetReceipts[0].inputProfile.fields[0].sourceFieldId;delete h.cfg.rules[0].fieldBusinessKey;
  out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A']);
});
test('the current custom field library may remove or duplicate dealer definitions without changing original imported facts',()=>{
  const h=harness();for(const r of h.state.skynetReceipts)delete r.inputProfile.fields[0].sourceFieldId;
  h.catalog.fields.push({...h.field,id:'DUP'});h.catalog.rows[0].importFields.push({fieldId:'DUP',enabled:true});
  let out=h.target();assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  h.catalog.rows[0].importFields=[];out=h.target();assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  assert(h.counts.scope>0);
});
test('explicit original intentionStoreCode has priority and its empty mapped value never falls back to dealer',()=>{
  const h=harness();h.state.skynetReceipts.splice(1);const receipt=h.state.skynetReceipts[0];
  receipt.inputProfile.fields.push({key:'intentionStoreCode',businessKey:'intentionStoreCode',type:'text',label:'原意向门店编码'});
  receipt.mapped.dealer='B';receipt.mapped.intentionStoreCode='A';let out=h.target();
  assert.deepEqual(clone(out.race.importedCodes),['A']);assert.deepEqual(clone(out.race.matchedGroupIds),['GA']);
  receipt.mapped.intentionStoreCode='';receipt.values.intentionStoreCode='A';out=h.target();
  assert.deepEqual(clone(out.race.importedCodes),[]);assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
  delete receipt.mapped.intentionStoreCode;delete receipt.values.intentionStoreCode;out=h.target();
  assert.deepEqual(clone(out.race.importedCodes),[],'A declared explicit-code field with no value is still authoritative');
});
test('profile-less original receipts read only fixed standard keys, never dealer names, follow-up or task current values',()=>{
  const h=harness();h.state.skynetReceipts.splice(1);const receipt=h.state.skynetReceipts[0];delete receipt.inputProfile;
  receipt.mapped={intentionStoreCode:'A',dealer:'B'};let out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A']);
  receipt.mapped={intentionStoreCode:'',dealer:'B'};out=h.target();assert.deepEqual(clone(out.race.importedCodes),[]);
  receipt.mapped={};receipt.values={intentionStoreName:'A',storeName:'B',intentStore:'A'};
  h.task.visitDetails.intentStore='A';h.task.dealer='A';out=h.target();assert.deepEqual(clone(out.race.importedCodes),[]);
  assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
});
test('duplicate explicit-code profile fields cannot choose the first record or fall back to canonical dealer',()=>{
  const h=harness();h.state.skynetReceipts.splice(1);const receipt=h.state.skynetReceipts[0];
  receipt.inputProfile.fields.push({key:'firstCode',businessKey:'intentionStoreCode',type:'text'},
    {key:'secondCode',businessKey:'intentionStoreCode',type:'text'});
  receipt.mapped.firstCode='A';receipt.mapped.secondCode='B';const out=h.target();
  assert.deepEqual(clone(out.race.importedCodes),[]);assert(out.race.warnings.some(w=>w.includes('字段重复')));
});
test('only the exact task-scoped original receipts contribute, including verified same-number recorded leads',()=>{
  const h=harness();h.state.skynetReceipts[1].taskId='OTHER-TASK';
  h.state.skynetReceipts.push({...clone(h.state.skynetReceipts[0]),id:'FOREIGN',taskId:'TASK',tenant:'OTHER',mapped:{dealer:'B'}});
  let out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A']);
  const recorded={...clone(h.state.skynetReceipts[0]),id:'RECORDED',taskId:'',sourceLeadCode:'RECORDED-LEAD',taskRelation:'仅记录',
    sameNumber:{withinWindow:true,deliveryClosed:false,anchorReceiptId:'RJ1'},assignmentRuleId:'ASSIGN',mapped:{dealer:'B'}};
  h.state.skynetReceipts.push(recorded);out=h.target();assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
});
test('legitimate received facts rank regardless of an old leadKind label while delivery-result containers stay excluded',()=>{
  const h=harness();h.state.skynetReceipts[1].leadKind='derived';
  h.data.items.NEV_HORSE_RACE_GROUP.push({code:'GC',name:'输出结果组',status:'启用'});
  h.data.items.NEV_TEST_DRIVE_DEALER.push({code:'OUT1',name:'门店OUT1',relatedGroup:'输出结果组',scheduleScore:'1000',status:'启用'});
  h.task.skynet.delivery.leads=[{kind:'derived',storeId:'OUT1',values:{dealer:'OUT1'},mappedFields:{dealer:'OUT1'}}];
  const out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A','B']);assert.deepEqual(clone(out.race.matchedGroupIds),['GA','GB']);
  assert(!out.race.matchedGroupIds.includes('GC'),'Saved delivery results cannot replace original received fields');
  assert.deepEqual(clone(out.requiredStoreIds),['A','B']);
});
test('schema-1 snapshots read standard semantics with explicit typed multiselect pipe encoding and no task-current fallback',()=>{
  const h=harness();h.state.skynetReceipts=[];
  h.task.businessImportSnapshot={schema:1,categoryId:'CAT',fields:[{fieldId:h.field.id,key:'originalStores',businessKey:'dealer',label:'原始意向门店',type:'multiselect',
    options:[{id:'opt-a',label:'门店甲',businessKey:'A'},{id:'opt-b',label:'门店乙',businessKey:'B'}]}],values:{originalStores:'opt-a|opt-b'}};
  const out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A','B']);assert.equal(out.race.sources[0].taskId,'TASK');
  h.task.businessImportSnapshot={schema:1,categoryId:'CAT',values:{intentionStoreCode:'',dealer:'A',intentionStoreName:'B'}};
  h.task.dealer='A';h.task.visitDetails.intentStore='B';const empty=h.target();assert.deepEqual(clone(empty.race.importedCodes),[]);
});
test('enum stable IDs map to stored business codes but display labels never masquerade as dealer codes',()=>{
  const h=harness();h.state.skynetReceipts.splice(1);const receipt=h.state.skynetReceipts[0];
  receipt.inputProfile.fields[0]={key:'dealer',businessKey:'dealer',sourceFieldId:h.field.id,type:'select',options:[{id:'opt-a',businessKey:'A',label:'编码A门店'}]};
  receipt.mapped.dealer='opt-a';let out=h.target();assert.deepEqual(clone(out.race.importedCodes),['A']);
  receipt.inputProfile.fields[0].options=[{id:'opt-other',businessKey:'OTHER',label:'A'}];receipt.mapped.dealer='A';
  out=h.target();assert.deepEqual(clone(out.race.importedCodes),[]);assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds);
});
test('unauthorized tasks do not read racing rules, task scope or foundation groups',()=>{
  const h=harness();h.task.ownerId='OTHER';const out=h.target();assert.equal(out.stores.length,0);
  assert.deepEqual(h.counts,{read:0,scope:0,foundation:0,rank:0,direct:0});
});
test('disabled, bad, missing or unreadable racing configuration retains the original candidates and order',()=>{
  for(const mode of ['disabled','broken','missing','foundation']) {
    const h=harness();if(mode==='disabled')h.cfg.rules[0].enabled=false;if(mode==='broken')h.setBroken();
    if(mode==='missing')h.cfg.rules=[];if(mode==='foundation')h.setFoundationUnreadable();
    const out=h.target();assert.deepEqual(clone(out.stores.map(store=>store.value)),storeIds,mode);assert.equal(out.preferredStoreId,'OUT2');
    assert.deepEqual(clone(out.requiredStoreIds),['A','B']);assert(out.race.reason);
  }
});
test('manual selection validation and original/default/required identities do not change after ranking',()=>{
  const h=harness(),out=h.target();const before=JSON.stringify(h.state);
  const plan=h.box.RacingIntakeTest.planDeliveryLeads(h.state,h.context(),h.task,'oneToMany',['A','B','OUT1'],'');
  assert(!plan.error);assert.deepEqual(clone(plan.stores.map(store=>store.id)),['A','B','OUT1']);assert.equal(JSON.stringify(h.state),before);
  const fail=h.box.RacingIntakeTest.planDeliveryLeads(h.state,h.context(),h.task,'oneToMany',['HIGH','D2'],'');assert.match(fail.error,/必须包含/);
  assert.equal(out.preferredStoreId,'OUT2');
});
test('actual single/multiple store renderer shows ranking evidence without replacing checked or selected IDs',()=>{
  const h=harness();let html=h.render();assert(html.indexOf('value="HIGH"')<html.indexOf('value="OUT1"'));
  assert.match(html,/value="A" checked disabled/);assert.match(html,/value="B" checked disabled/);
  assert.match(html,/赛马优先 · 评分 100 · 小组 甲组/);assert.match(html,/命中赛马组：甲组、乙组/);assert.match(html,/导入值来源/);
  assert.match(html,/LEAD-RJ1.*导入意向门店：A/);assert.match(html,/选中后生成派生线索/);
  h.template.deliveryMode='oneToOne';h.task.skynet.delivery.mode='oneToOne';html=h.render();
  assert.match(html,/<option value="OUT2" selected>/);assert(!html.includes('<option value="HIGH" selected>'));
  assert.match(html,/<option value="HIGH">门店HIGH · 赛马优先/);
});
test('internal receiver lists and direct fixed targets do not invoke racing or reorder receivers',()=>{
  const h=harness();h.template.deliveryTargetType='internalTenant';h.task.skynet.delivery.targetType='internalTenant';
  const html=h.render();assert(html.indexOf('value="TEN-2"')<html.indexOf('value="TEN-1"'));assert(!html.includes('data-wb-racing-order'));
  assert.equal(h.counts.read,0);assert.equal(h.counts.foundation,0);
  delete h.task.skynet.delivery.targetType;h.target();assert.equal(h.counts.read,0,'An old pending snapshot must also respect its bound internal policy');
  const direct=harness();direct.task.skynet.delivery.directStore={id:'A',name:'门店A'};direct.render();
  assert.equal(direct.counts.direct,1);assert.equal(direct.counts.read,0);
});
test('new import snapshots retain explicit source identities without changing or migrating old receipts',()=>{
  const h=harness(),receipt=h.state.skynetReceipts[0],before=JSON.stringify(receipt);
  const snapshot=h.box.RacingIntakeTest.importSnapshot(receipt);
  assert.equal(snapshot.fields[0].sourceFieldId,h.field.id);assert.equal(snapshot.fields[0].sourceKey,h.field.id);assert.equal(snapshot.values.dealer,'A');
  assert.equal(JSON.stringify(receipt),before);
});
console.log('Verified '+passed+' racing-store workbench regressions.');
