'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const clone = value => JSON.parse(JSON.stringify(value));
const kinds = ['rules','nurtureTemplates','deliveryTemplates'];
const categoryId = 'review21-nurture';
let passed = 0;
let failed = 0;

function harness() {
  const admin = {account:{id:'ADMIN',name:'测试管理员'},scope:{kind:'tenant',id:'TEN',
    tenant:{brandId:'BRAND',enterpriseId:'ENT',organization:'总部'}}};
  let actor = admin;
  const box = {console,Date,Math,structuredClone,
    DSession:{context:()=>actor,roleKey:()=> 'tenant_admin',can:()=>true,allowed:()=>true},
    DRolePermissions:{moduleEnabled:()=>true},
    DOrganization:{deliveryPeers:()=>[{id:'STORE',name:'测试门店',organization:'门店'}]}};
  box.window = box;
  vm.createContext(box);
  for (const file of ['mock/skynet-intake.js','js/skynet-config.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),box,{filename:file});
  }
  const engine = box.DSkynetConfig;
  const state = {tenant:'TEN',seats:[],records:[],skynetConfig:{rules:[],nurtureTemplates:[],deliveryTemplates:[]}};
  return {engine,state,admin,box,set actor(value){actor=value;}};
}

function success(result) {
  assert.equal(result.error,undefined,result.error);
  assert(result.value,'expected a saved configuration');
  return result.value;
}

function saved(h,kind,draft,options) {
  return success(h.engine.save(h.state,h.admin,kind,draft,draft.version,options));
}

function incomplete(kind) {
  const base = {categoryId,name:kind+'待补全'};
  if (kind === 'rules') return {...base,inTransitFilter:false,cleaning:{logic:'and',conditions:[
    {field:'series',operator:'equal',value:'N7'}],onMatch:'sameNumber',onMismatch:'stop',
    sameNumber:{windowMinutes:'',matchAction:'firstOnly'},nurtureTemplateId:''}};
  if (kind === 'nurtureTemplates') return {...base,strategyTree:true,roundFlow:true,deliveryTemplateId:'',
    rules:[{id:'unfinished-entry',name:'保留未完成策略',event:'接入后',logic:'and',conditions:[],actions:[],children:[]}]};
  return {...base,criteria:{intent:[],lowQuality:[]},auditEnabled:'',deliveryTargetType:'externalSystem',
    deliveryTargetId:'',deliveryMode:'',mapping:[{source:'phone',target:''}]};
}

function valid(kind,{deliveryId,nurtureId}={}) {
  const base = {categoryId,name:kind+'完整配置'};
  if (kind === 'deliveryTemplates') return {...base,criteria:{intent:[],lowQuality:[]},auditEnabled:true,
    deliveryTargetType:'internalTenant',deliveryMode:'oneToOne',mapping:[{source:'phone',target:'手机号'}]};
  if (kind === 'nurtureTemplates') return {...base,strategyTree:true,roundFlow:true,deliveryTemplateId:deliveryId,
    rules:[{id:'entry-strategy',name:'人工接入策略',event:'接入后',logic:'and',conditions:[],actions:['人工外呼'],
      manualAssignment:{filterSteps:[],scores:{}},fallback:false,children:[]}]};
  return {...base,inTransitFilter:true,cleaning:{logic:'and',conditions:[],onMatch:'sameNumber',onMismatch:'stop',
    sameNumber:{windowMinutes:30,matchAction:'firstOnly'},nurtureTemplateId:nurtureId}};
}

function validBook(h) {
  const delivery = saved(h,'deliveryTemplates',valid('deliveryTemplates'),{requireDeliveryRouting:true});
  const nurture = saved(h,'nurtureTemplates',valid('nurtureTemplates',{deliveryId:delivery.id}),{requireDeliveryRouting:true});
  const rule = saved(h,'rules',valid('rules',{nurtureId:nurture.id}),{requireDeliveryRouting:true});
  return {delivery,nurture,rule};
}

function test(name,fn) {
  try { fn(); passed++; console.log('PASS '+name); }
  catch (error) { failed++; console.error('FAIL '+name+'\n'+error.stack); }
}

test('status compatibility respects explicit three states and legacy enabled booleans',()=>{
  const {engine} = harness();
  assert.equal(engine.configurationStatus({}), 'enabled');
  assert.equal(engine.configurationStatus({enabled:true}), 'enabled');
  assert.equal(engine.configurationStatus({enabled:false}), 'disabled');
  for (const status of ['enabled','disabled','draft']) {
    assert.equal(engine.configurationStatus({status}),status);
  }
  assert.equal(engine.configurationStatus({status:'draft',enabled:true}),'draft');
});

test('intake negation saves and routes with the shared three-way match result',()=>{
  const h = harness();
  const {rule} = validBook(h);
  const cleaning = {...rule.cleaning,logic:'not',conditions:[
    {field:'projectName',operator:'equal',value:'天网演示活动'},
    {field:'channel',operator:'equal',value:'TW-ONLINE'}
  ]};
  const savedRule = saved(h,'rules',{...rule,cleaning},{requireDeliveryRouting:true});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/skynet-intake.js'),'utf8'),h.box,{filename:'skynet-intake.js'});
  const reloaded = {...h.state,skynetConfig:clone(h.state.skynetConfig)};
  const reopened = h.engine.current(h.engine.read(reloaded),'rules',savedRule.id);
  assert.equal(reopened.cleaning.logic,'not');
  const before = JSON.stringify(reloaded);
  for (const [sampleId,branch,status] of [
    ['matched','unmatched','已过滤'],['unmatched','matched',null],['flowMissing','missing','待处理']
  ]) {
    const result = h.box.DSkynetIntake.preview(reloaded,h.admin,{ruleId:savedRule.id,sampleId});
    assert.equal(result.error,undefined,result.error);
    const flow = result.receipt.trace.find(step=>step.nodeId==='flow');
    assert.equal(flow.branch,branch,sampleId);
    assert.match(flow.condition,/^非（.+ 且 .+）$/);
    if (status) assert.equal(result.receipt.status,status);
    else assert.equal(flow.next,'在途任务过滤');
  }
  assert.equal(h.engine.matchRule('not',[],{}),true);
  assert.equal(JSON.stringify(reloaded),before,'trial must not modify the saved configuration or tasks');
});

for (const kind of kinds) {
  test(kind+': incomplete draft persists original fields, reopens independently and stays unavailable',()=>{
    const h = harness();
    const draft = incomplete(kind);
    const row = saved(h,kind,draft,{asDraft:true,requireDeliveryRouting:true});
    assert.equal(h.engine.configurationStatus(row),'draft');
    assert.equal(row.enabled,false);
    assert(row.id && !row.id.startsWith('draft:'));
    for (const [key,value] of Object.entries(draft)) {
      if(kind==='deliveryTemplates' && key==='deliveryMode'){
        assert.equal(Object.hasOwn(row,key),false,'r18 omits retired template quantity');
      }else assert.deepEqual(clone(row[key]),value,'preserve '+key);
    }
    const reloaded = {tenant:h.state.tenant,seats:[],records:[],skynetConfig:clone(h.state.skynetConfig)};
    const book = h.engine.read(reloaded);
    const reopened = h.engine.current(book,kind,row.id);
    assert.deepEqual(clone(reopened),clone(row));
    assert.equal(h.engine.list(book,kind).length,1);
    assert.equal(h.engine.activeList(book,kind).length,0);
    assert.equal(h.engine.rulesForCategory(book,categoryId).length,0);
    assert.equal(h.engine.ruleById(book,row.id),undefined);
    if (kind === 'rules') assert.deepEqual(clone(h.engine.ruleForFlowEditing(reopened,book).cleaning),draft.cleaning);
    if (kind === 'nurtureTemplates') assert.deepEqual(clone(h.engine.nurtureTemplateForEditing(reopened).rules),draft.rules);
    reopened.name = '只改编辑副本';
    assert.equal(h.engine.current(h.engine.read(h.state),kind,row.id).name,draft.name);
    const before = JSON.stringify(h.state);
    const enabled = h.engine.setEnabled(h.state,h.admin,kind,row.id,row.version,true);
    assert(enabled.error,'incomplete draft cannot be enabled');
    assert.equal(JSON.stringify(h.state),before,'invalid enable must not modify state/history');
  });
}

test('draft save still enforces name/category constraints and concurrent/tenant isolation',()=>{
  const h = harness();
  const row = saved(h,'rules',incomplete('rules'),{asDraft:true});
  const before = JSON.stringify(h.state);
  const attempt = (draft,version=row.version,context=h.admin,state=h.state)=>
    h.engine.save(state,context,'rules',draft,version,{asDraft:true});
  for (const draft of [{...row,name:''},{...row,name:'x'.repeat(61)},{...row,categoryId:'missing'},
    {...row,categoryId:'review21-retention'}]) {
    assert(attempt(draft).error);
    assert.equal(JSON.stringify(h.state),before);
  }
  assert(attempt({...row,name:'过期编辑'},'0.0').error);
  assert.equal(JSON.stringify(h.state),before);
  assert(attempt({...incomplete('rules'),name:row.name},undefined).error,'same category duplicate names rejected');
  assert.equal(JSON.stringify(h.state),before);
  const other = {...h.admin,scope:{...h.admin.scope,id:'OTHER'}};
  assert(attempt({...row},row.version,other).error,'stale tenant context rejected');
  const foreignState = {...clone(h.state),tenant:'OTHER'};
  assert(attempt({...row},row.version,h.admin,foreignState).error,'foreign state rejected');
  assert.equal(JSON.stringify(h.state),before);
  h.actor = {...h.admin,account:{id:'SECOND'}};
  assert(attempt({...row}).error,'different active actor rejected');
  assert.equal(JSON.stringify(h.state),before);
});

test('all three drafts promote through full save and keep historic bound versions',()=>{
  const h = harness();
  const drafts = Object.fromEntries(kinds.map(kind=>[kind,saved(h,kind,incomplete(kind),{asDraft:true})]));
  const delivery = saved(h,'deliveryTemplates',{...drafts.deliveryTemplates,...valid('deliveryTemplates')},{requireDeliveryRouting:true});
  const nurture = saved(h,'nurtureTemplates',{...drafts.nurtureTemplates,...valid('nurtureTemplates',{deliveryId:delivery.id})},{requireDeliveryRouting:true});
  const rule = saved(h,'rules',{...drafts.rules,...valid('rules',{nurtureId:nurture.id})},{requireDeliveryRouting:true});
  const book = h.engine.read(h.state);
  for (const [kind,row] of [['rules',rule],['nurtureTemplates',nurture],['deliveryTemplates',delivery]]) {
    assert.equal(h.engine.configurationStatus(row),'enabled');
    assert.equal(row.enabled,true);
    assert.notEqual(row.version,drafts[kind].version);
    assert.deepEqual(clone(h.engine.version(book,kind,row.id,drafts[kind].version)),{...clone(drafts[kind]),isCurrent:false});
  }
  assert.equal(h.engine.rulesForCategory(book,categoryId).length,1);
  assert.equal(h.engine.ruleById(book,rule.id).id,rule.id);
});

test('delivery template drafts and copies drop old required flags without rewriting existing versions',()=>{
  const h = harness();
  const kind = 'deliveryTemplates';
  const original = saved(h,kind,valid(kind),{requireDeliveryRouting:true});
  const legacy = h.state.skynetConfig[kind].find(row=>row.id===original.id);
  legacy.fieldsByChannel = {intent:{manual:[{fieldId:'note',fixedValue:'固定值',required:true}]},
    lowQuality:{ai:[{fieldId:'status',sourceId:'status',required:true}]}};
  const copy = success(h.engine.copyConfig(h.state,h.admin,kind,legacy.id,legacy.version));
  const draft = saved(h,kind,legacy,{asDraft:true});
  const optionalFields = {intent:{manual:[{fieldId:'note',fixedValue:'固定值'}]},
    lowQuality:{ai:[{fieldId:'status',sourceId:'status'}]}};
  assert.deepEqual(clone(copy.fieldsByChannel),optionalFields);
  assert.deepEqual(clone(draft.fieldsByChannel),optionalFields);
  const history = h.engine.version(h.engine.read(h.state),kind,legacy.id,legacy.version);
  assert.equal(history.fieldsByChannel.intent.manual[0].required,true);
  assert.equal(history.fieldsByChannel.lowQuality.ai[0].required,true);
});

test('complete draft can be enabled only after full validation and disabled save keeps disabled',()=>{
  const h = harness();
  const {delivery,nurture,rule} = validBook(h);
  for (const [kind,row] of [['deliveryTemplates',delivery],['nurtureTemplates',nurture],['rules',rule]]) {
    const draft = saved(h,kind,{...row,name:row.name+'草稿'},{asDraft:true});
    const promoted = success(h.engine.setEnabled(h.state,h.admin,kind,draft.id,draft.version,true));
    assert.equal(h.engine.configurationStatus(promoted),'enabled');
    const disabled = success(h.engine.setEnabled(h.state,h.admin,kind,promoted.id,promoted.version,false));
    assert.equal(h.engine.configurationStatus(disabled),'disabled');
    const kept = saved(h,kind,{...disabled,name:disabled.name+'已修改'},{requireDeliveryRouting:true});
    assert.equal(h.engine.configurationStatus(kept),'disabled');
    assert.equal(kept.enabled,false);
    assert(!h.engine.activeList(h.engine.read(h.state),kind).some(item=>item.id===kept.id));
    // Restore dependencies for the next object in the delivery -> nurture -> rule sequence.
    success(h.engine.setEnabled(h.state,h.admin,kind,kept.id,kept.version,true));
  }
});

test('configuration status overrides misleading enabled flag in all operational selectors',()=>{
  const h = harness();
  const {rule} = validBook(h);
  for (const status of ['draft','disabled']) {
    const book = h.engine.read(h.state);
    const current = h.engine.current(book,'rules',rule.id);
    current.status = status;
    current.enabled = true;
    assert.equal(h.engine.activeList(book,'rules').length,0);
    assert.equal(h.engine.rulesForCategory(book,categoryId).length,0);
    assert.equal(h.engine.ruleById(book,rule.id),undefined);
  }
});

test('draft promotion rejects disabled transitive and draft direct dependencies without changing state',()=>{
  const h = harness();
  const {delivery,nurture,rule} = validBook(h);
  const draft = saved(h,'rules',{...rule,name:'待启用的完整分配规则'},{asDraft:true});
  success(h.engine.setEnabled(h.state,h.admin,'deliveryTemplates',delivery.id,delivery.version,false));
  const before = JSON.stringify(h.state);
  const enabled = h.engine.setEnabled(h.state,h.admin,'rules',draft.id,draft.version,true);
  assert(enabled.error,'enabled nurture with disabled delivery cannot activate its parent rule');
  assert.equal(JSON.stringify(h.state),before);
  const promoted = h.engine.save(h.state,h.admin,'rules',draft,draft.version,{requireDeliveryRouting:true});
  assert(promoted.error,'ordinary save must also check transitive delivery dependency');
  assert.equal(JSON.stringify(h.state),before);
  const deliveryCurrent = h.engine.current(h.engine.read(h.state),'deliveryTemplates',delivery.id);
  success(h.engine.setEnabled(h.state,h.admin,'deliveryTemplates',delivery.id,deliveryCurrent.version,true));
  saved(h,'nurtureTemplates',{...nurture,name:'尚未启用的培育草稿'},{asDraft:true});
  const withDraftDependency = JSON.stringify(h.state);
  assert(h.engine.setEnabled(h.state,h.admin,'rules',draft.id,draft.version,true).error,
    'draft nurture is not an active direct dependency');
  assert.equal(JSON.stringify(h.state),withDraftDependency);
  assert(h.engine.save(h.state,h.admin,'rules',draft,draft.version,{requireDeliveryRouting:true}).error);
  assert.equal(JSON.stringify(h.state),withDraftDependency);
});

test('prepareFlow saves an incomplete graph atomically and remaps all temporary reference ids',()=>{
  const h = harness();
  const delivery = {...incomplete('deliveryTemplates'),id:'draft:delivery'};
  const nurture = {...incomplete('nurtureTemplates'),id:'draft:nurture',deliveryTemplateId:delivery.id};
  const rule = {...incomplete('rules'),id:'draft:rule'};
  rule.cleaning.nurtureTemplateId = nurture.id;
  const before = JSON.stringify(h.state);
  const prepared = h.engine.prepareFlow(h.state,h.admin,{
    rules:[rule],nurtureTemplates:[nurture],deliveryTemplates:[delivery]
  },{asDraft:true,requireDeliveryRouting:true});
  assert.equal(prepared.error,undefined,prepared.error);
  assert.equal(JSON.stringify(h.state),before,'prepare never commits partial changes');
  assert.equal(prepared.saved.length,3);
  const map = prepared.idMap;
  for (const id of [delivery.id,nurture.id,rule.id]) assert(map[id] && !map[id].startsWith('draft:'));
  const storedRule = h.engine.current(prepared.book,'rules',map[rule.id]);
  const storedNurture = h.engine.current(prepared.book,'nurtureTemplates',map[nurture.id]);
  assert.equal(storedRule.cleaning.nurtureTemplateId,map[nurture.id]);
  assert.equal(storedNurture.deliveryTemplateId,map[delivery.id]);
  for (const kind of kinds) assert.equal(h.engine.configurationStatus(h.engine.list(prepared.book,kind)[0]),'draft');
  h.state.skynetConfig = prepared.book;
  const promotion = h.engine.prepareFlow(h.state,h.admin,{
    deliveryTemplates:[{...h.engine.current(prepared.book,'deliveryTemplates',map[delivery.id]),...valid('deliveryTemplates')}],
    nurtureTemplates:[{...storedNurture,...valid('nurtureTemplates',{deliveryId:map[delivery.id]})}],
    rules:[{...storedRule,...valid('rules',{nurtureId:map[nurture.id]})}]
  },{requireDeliveryRouting:true});
  assert.equal(promotion.error,undefined,promotion.error);
  assert.equal(promotion.saved.length,3);
  for (const kind of kinds) {
    const row = h.engine.list(promotion.book,kind)[0];
    assert.equal(h.engine.configurationStatus(row),'enabled');
    const original = h.engine.list(prepared.book,kind)[0];
    assert.deepEqual(clone(h.engine.version(promotion.book,kind,original.id,original.version)),{...clone(original),isCurrent:false});
  }
  assert.equal(h.engine.rulesForCategory(promotion.book,categoryId).length,1);
});

test('graph failure and graph version conflict leave source data and history unchanged',()=>{
  const h = harness();
  const {delivery,nurture,rule} = validBook(h);
  const before = JSON.stringify(h.state);
  const result = h.engine.prepareFlow(h.state,h.admin,{
    deliveryTemplates:[{...delivery,name:'先成功的新版本'}],
    nurtureTemplates:[{...nurture,name:'后失败的新版本',rules:[]}],rules:[rule]
  },{requireDeliveryRouting:true});
  assert(result.error,'incomplete middle dependency fails full graph save');
  assert.equal(JSON.stringify(h.state),before);
  const stale = h.engine.prepareFlow(h.state,h.admin,{rules:[{...rule,version:'0.0'}]},{asDraft:true});
  assert(stale.error);
  assert.equal(JSON.stringify(h.state),before);
});

test('subsequent strategies offer only the selected category filling fields and persist their aliases',()=>{
  const h=harness(),{engine,admin,box}=h;
  const row={id:categoryId,label:'培育线索',enabled:true};
  const second={id:'review21-retention',label:'留资线索',enabled:true};
  const definition=(businessKey,label,options)=>({id:'qa-'+businessKey,businessKey,label,type:'select',enabled:true,options});
  const option=(id,label,businessKey,enabled=true)=>({id,label,businessKey,enabled});
  let visits=[option('opt-1','预约有效','BOOKED'),option('opt-2','未预约','NO_BOOKING'),option('opt-3','停用值','DISABLED',false)];
  const model={
    fields:id=>id===row.id?[definition('visitResult','回访结果',visits),
      definition('intentLevel','意向级别',[option('h','有意向','H')]),
      {...definition('importOnly','仅导入',[]),usage:'IMPORT'},
      {...definition('disabled','已停用',[]),enabled:false},
      {id:'qa-read-only',label:'只读取数',type:'interface'}]:
      [definition('visitResult','回访结果',[option('other','另一分类','OTHER')])],
    importSchema:(id,scope)=>({ok:true,scope,category:{id},fields:[definition('channel','留资渠道',[option('qa-ch','新渠道','QA_CHANNEL')])]})
  };
  box.document={querySelector:()=>({contentWindow:{CustomerBusiness:model,DNativeContext:{context:admin}}})};
  box.DModuleHost={isReady:()=>true,currentCatalog:()=>({ok:true,brandId:'BRAND',rows:[row,second]})};
  box.DReview21DccFollowupFields={fieldKey:field=>field.businessKey};
  const list=(id=row.id)=>engine.strategyConditionFields(engine.roundCompleteEvent,admin,id);
  const key='previous.form:qa-visitResult';
  const round=list().find(f=>f.key===key);
  assert.deepEqual(clone(round.options.map(o=>o.value)),['BOOKED','NO_BOOKING']);
  assert.deepEqual(clone(list().map(f=>f.key)),['unlimited',key,'previous.form:qa-intentLevel']);
  assert.equal(list(second.id).find(f=>f.key===key).options[0].value,'OTHER');
  assert.equal(engine.strategyConditionFields('接入后',admin,row.id).find(f=>f.key==='channel').options[0].value,'QA_CHANNEL');
  const delivery=saved(h,'deliveryTemplates',valid('deliveryTemplates'),{requireDeliveryRouting:true});
  const draft=valid('nurtureTemplates',{deliveryId:delivery.id});
  draft.rules[0].children=[{id:'child-qa',name:'按实际回访枚举判定',event:engine.roundCompleteEvent,logic:'and',
    conditions:[{field:key,operator:'equal',value:'预约有效'}],actions:['人工外呼'],manualAssignment:{filterSteps:[],scores:{}},children:[]}];
  const item=saved(h,'nurtureTemplates',draft,{requireDeliveryRouting:true}).rules[0].children[0].conditions[0];
  assert.equal(item.value,'BOOKED');
  assert.equal(item.followupKey,'visitResult');
  assert.equal(item.followupLabel,'上一轮回访结果');
  for(const result of ['BOOKED','预约有效','opt-1']) assert.equal(engine.matches(item,{[key]:result}),true);
  for(const result of ['NO_BOOKING','未预约','opt-2']) assert.equal(engine.matches(item,{[key]:result}),false);
  assert.equal(engine.matches(item,{}),null);
  const both=clone(draft); both.name='分类枚举多选';
  both.rules[0].children[0].conditions[0].value=['预约有效','opt-2'];
  const selected=saved(h,'nurtureTemplates',both).rules[0].children[0].conditions[0];
  assert.deepEqual(clone(selected.value),['BOOKED','NO_BOOKING']);
  for (const result of ['预约有效','opt-1','未预约','opt-2']) {
    assert.equal(engine.matches(selected,{[key]:result}),true);
  }
  visits=[];
  assert.equal(list().find(f=>f.key===key).options.length,0);
  assert.equal(engine.matches(item,{[key]:'预约有效'}),true,'old templates retain their original aliases');
});

test('nurture condition lists survive save and reopen, with any-match and exclude-all semantics',()=>{
  const h=harness(),{engine,state,admin,box}=h;
  const rowCategory={id:categoryId,label:'培育线索',enabled:true};
  const model={fields:()=>[{id:'qa-result',label:'回访结果',type:'text',enabled:true}]};
  box.document={querySelector:()=>({contentWindow:{CustomerBusiness:model,DNativeContext:{context:admin}}})};
  box.DModuleHost={isReady:()=>true,currentCatalog:()=>({ok:true,brandId:'BRAND',rows:[rowCategory]})};
  const delivery=saved(h,'deliveryTemplates',valid('deliveryTemplates'),{requireDeliveryRouting:true});
  const draft=valid('nurtureTemplates',{deliveryId:delivery.id});
  draft.rules[0].conditions=[
    {field:'smartCode',operator:'contains',value:['SE,1','EV','EV']},
    {field:'leadAt',operator:'before',value:['2026-11-01T09:00','2026-11-26T23:00']},
    {field:'rChannel',operator:'notEqual',value:['r1','r2']}
  ];
  draft.rules[0].children=[{id:'child-multi',name:'回访结果多值',event:engine.roundCompleteEvent,logic:'and',
    conditions:[{field:'previous.form:qa-result',operator:'equal',value:['接通','约回访']}],actions:['人工外呼'],
    manualAssignment:{filterSteps:[],scores:{}},children:[]}];
  const row=saved(h,'nurtureTemplates',draft,{requireDeliveryRouting:true});
  const reopened=engine.nurtureTemplateForEditing(engine.current(engine.read(clone(state)),'nurtureTemplates',row.id));
  const [code,date,status]=reopened.rules[0].conditions;
  assert.deepEqual(clone(code.value),['SE,1','EV']);
  assert.equal(engine.matches(code,{smartCode:'QA-SE,1-10'}),true);
  assert.equal(engine.matches(code,{smartCode:'QA-EV-10'}),true);
  assert.equal(engine.matches(code,{smartCode:'UNKNOWN'}),false);
  assert.equal(engine.matches(date,{leadAt:'2026-11-20T09:00'}),true);
  assert.equal(engine.matches(date,{leadAt:'2026-11-27T09:00'}),false);
  assert.equal(engine.matches(status,{rChannel:status.value[1]}),false);
  assert.equal(engine.matches(status,{rChannel:'r3'}),true);
  assert.equal(engine.matches(status,{rChannel:[]}),null);
  const child=reopened.rules[0].children[0].conditions[0];
  assert.deepEqual(clone(child.value),['接通','约回访']);
  assert.equal(engine.matches(child,{[child.field]:'约回访'}),true);
  assert.equal(engine.matches(child,{[child.field]:'未接'}),false);
  const rating={field:'preRating',operator:'greater',value:['60','80']};
  assert.equal(engine.matches(rating,{preRating:72}),true);
  assert.equal(engine.matches(rating,{preRating:60}),false);
  assert.equal(engine.matches(rating,{preRating:'A'}),null);
  assert.equal(engine.matches({...rating,operator:'equal',value:['A','B']},{preRating:'b'}),true);
  const broken=clone(reopened);broken.rules[0].conditions[1].value[1]='2026-02-30T12:00';
  assert.match(h.engine.save(state,h.admin,'nurtureTemplates',broken,row.version).error,/有效的留资时间/);
});

test('an existing historical child condition can survive revision but cannot be edited or added to a new child',()=>{
  const h=harness(),{delivery}=validBook(h);
  const draft=valid('nurtureTemplates',{deliveryId:delivery.id});
  draft.name='历史后续策略模板';
  draft.rules[0].children=[{id:'child-legacy',name:'历史子策略',event:h.engine.roundCompleteEvent,logic:'and',
    conditions:[],actions:['结束培育'],children:[]}];
  const original=saved(h,'nurtureTemplates',draft);
  const historical=h.state.skynetConfig.nurtureTemplates.find(row=>row.id===original.id);
  const legacy={field:'round.callStatus',operator:'equal',value:'已接通'};
  historical.rules[0].children[0].conditions=[legacy];
  const edited=clone(historical);
  edited.rules[0].children[0].name='调整策略名称';
  const newVersion=saved(h,'nurtureTemplates',edited);
  assert.deepEqual(clone(newVersion.rules[0].children[0].conditions),[legacy]);
  const modified=clone(newVersion);
  modified.rules[0].children[0].conditions[0].value='未接通';
  assert(h.engine.save(h.state,h.admin,'nurtureTemplates',modified,newVersion.version).error);
  const added=clone(newVersion);
  added.rules[0].children[0].id='new-child';
  assert(h.engine.save(h.state,h.admin,'nurtureTemplates',added,newVersion.version).error);
});

test('cold rules retain optional positive integer days through draft, activation and version history',()=>{
  const h=harness(),{engine,admin,box,state}=h;
  const rows=[{id:categoryId,label:'培育线索',enabled:true},{id:'lxs',label:'冷线索',enabled:true}];
  box.document={querySelector:()=>({contentWindow:{CustomerBusiness:{},DNativeContext:{context:admin}}})};
  box.DModuleHost={isReady:()=>true,currentCatalog:()=>({ok:true,brandId:'BRAND',rows})};
  state.skynetConfig.rules.push({id:'COLD',name:'冷线索规则',categoryId:'lxs',version:'1.0',isCurrent:true,
    enabled:true,tenantId:'TEN',brandId:'BRAND',cleaning:{onMatch:'stop',onMismatch:'stop'}});
  const delivery=saved(h,'deliveryTemplates',valid('deliveryTemplates'),{requireDeliveryRouting:true});
  const draft=valid('nurtureTemplates',{deliveryId:delivery.id});
  draft.rules=[{id:'cold-entry',name:'转冷窗口验收',event:'接入后',logic:'and',conditions:[],actions:['转冷线索'],coldRuleId:'COLD',coldWindowDays:7,children:[]}];
  const incomplete=saved(h,'nurtureTemplates',draft,{asDraft:true});
  assert.equal(incomplete.rules[0].coldWindowDays,7);
  const active=saved(h,'nurtureTemplates',incomplete);
  assert.equal(active.rules[0].coldWindowDays,7);
  assert.equal(active.rules[0].coldRuleId,'COLD');
  assert.equal(active.rules[0].coldWindowMode,undefined);
  const historic=engine.version(engine.read(state),'nurtureTemplates',active.id,active.version);
  for (const bad of [0,1.5,-1,3651,'2日',true]) {
    const next=clone(active);next.rules[0].coldWindowDays=bad;
    assert.match(engine.save(state,admin,'nurtureTemplates',next,active.version).error,/整数天数/);
  }
  const updated=clone(active);updated.rules[0].coldWindowDays=9;
  assert.equal(saved(h,'nurtureTemplates',updated).rules[0].coldWindowDays,9);
  assert.equal(historic.rules[0].coldWindowDays,7);
});

test('authorized super can manage three config catalogs and seat scores only in the selected tenant',()=>{
  const h=harness(),{engine,admin,box,state}=h;
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/skynet-seat-scores.js'),'utf8'),box);
  const scoring=box.DSkynetSeatScores;
  const active=clone(admin);
  h.actor=active;
  box.DSession.roleKey=()=> 'super';
  box.DSession.isGlobalAdministrator=()=>true;
  let tenants=['TEN'];
  box.DSession.platformAuthority=()=>({tenantIds:tenants});
  box.DReview21={allowedScope:()=>true,isLatest:()=>true};
  state.seats=[{id:'SAME',tenant:'TEN',brandId:'BRAND'},{id:'ELSE',tenant:'OTHER',brandId:'BRAND'}];
  assert.equal(engine.canManage(active),true);
  assert.equal(scoring.canManage(active),true);
  assert.equal(scoring.list(state,active).length,1);
  assert.equal(scoring.saveManual(state,active,'SAME',75).value.score,75);
  assert(scoring.saveManual(state,active,'ELSE',75).error);
  const r=engine.save(state,active,'deliveryTemplates',valid('deliveryTemplates'),undefined,{asDraft:true});
  assert.equal(r.value.tenantId,'TEN');assert.equal(r.value.brandId,'BRAND');
  const foreign=clone(active);foreign.scope.id='OTHER';
  assert.equal(engine.canManage(foreign),false);assert.equal(scoring.canManage(foreign),false);
  tenants=['OTHER'];
  assert.equal(engine.canManage(active),false);assert.equal(scoring.canManage(active),false);
  assert(scoring.saveManual(state,active,'SAME',20).error);
  assert.equal(state.skynetSeatScores.SAME.score,75);
});
console.log('\n'+passed+' passed; '+failed+' failed');
if (failed) process.exitCode = 1;
