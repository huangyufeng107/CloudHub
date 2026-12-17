'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const clone=x=>JSON.parse(JSON.stringify(x));
const categoryId='review21-nurture';
let passed=0;
function harness(){
 const admin={account:{id:'ADMIN'},scope:{kind:'tenant',id:'TEN',tenant:{id:'TEN',brandId:'BRAND',enabled:true,organization:'总部'}}};
 const apps=[{id:'dep-delivery',name:'已登记下发系统',interfaceName:'线索接收',appId:'EXTERNAL-APP',scenario:'下发',revision:'v1',connectionKey:'delivery:v1'},
 {id:'dep-wecom',name:'已登记企微系统',interfaceName:'企微跟进',appId:'WECOM-APP',scenario:'转企微跟进',revision:'v1',connectionKey:'wecom:v1'},
 {id:'dep-rating',name:'已登记评分系统',interfaceName:'查询评分',appId:'RATING-APP',scenario:'预评分',revision:'v1',connectionKey:'rating:v1'}];
 const box={console,Date,Math,structuredClone,DSession:{context:()=>admin,roleKey:()=> 'hq_admin',can:()=>true,allowed:()=>true},
 DRolePermissions:{moduleEnabled:()=>true},DOrganization:{deliveryPeers:()=>[{id:'STORE',name:'测试门店',organization:'门店'}]}};
 let binding;
 const schema=[{id:'intent',businessKey:'intentLevel',label:'意向级别',type:'select',
   options:[{id:'opt-a',businessKey:'A',label:'A级'},{id:'opt-e',businessKey:'E',label:'E级'}]},
   {id:'custom',businessKey:'arbitrary',label:'自定义回访',type:'text'},
   {id:'retired',businessKey:'retired',label:'停用',type:'text',enabled:false},
   {id:'import-only',businessKey:'importOnly',label:'仅导入',type:'text',usage:'IMPORT'}];
 const native={DNativeContext:{context:admin},CustomerBusiness:{fields:()=>schema}};
 box.document={querySelector:()=>({contentWindow:native})};
 box.DModuleHost={isReady:()=>true,currentCatalog:()=>({ok:true,brandId:'BRAND',rows:[{id:categoryId,label:'培育线索'}]})};
 box.DReview21DccFollowupFields={fieldKey:field=>field.businessKey==='intentLevel'?'intentLevel':''};
 box.DIntegrationApplications={
  scenarioApplications:(context,scenario)=>({ok:true,rows:apps.filter(app=>app.scenario===scenario).map(clone)}),
  resolveScenarioApplication(context,scenario,id,expected={}){
   const app=apps.find(app=>app.id===id&&app.scenario===scenario);
   return app&&(!expected.revision||expected.revision===app.revision)&&(!expected.connectionKey||expected.connectionKey===app.connectionKey)?
    {ok:true,status:'available',application:clone(app)}:{ok:false,status:'unavailable',message:'所选应用已失效'};
  },
  resolveScenarioBinding:(context,scenario,cat)=>binding&&cat===categoryId?
   box.DIntegrationApplications.resolveScenarioApplication(context,scenario,binding.id,binding):{ok:false,status:'unavailable',message:'本分类尚未关联预评分应用'}
 };
 box.window=box;vm.createContext(box);
 for(const file of ['mock/skynet-intake.js','js/skynet-config.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),box,{filename:file});
 const engine=box.DSkynetConfig,state={tenant:'TEN',seats:[],records:[],skynetConfig:{rules:[],nurtureTemplates:[],deliveryTemplates:[]}};
 const save=(kind,draft,options={requireDeliveryRouting:true})=>engine.save(state,admin,kind,draft,draft.version,options);
 const delivery=()=>({categoryId,name:'测试下发模板',criteria:{intent:[{logic:'and',conditions:[{field:'round.intentLevel',operator:'equal',value:'A'}]}],lowQuality:[]},mapping:[],
 handlingByKind:{intent:{deliveryTargetType:'externalSystem',deliveryTargetId:'dep-delivery',auditEnabled:true,deliveryMode:'oneToOne'},lowQuality:{deliveryTargetType:'internalTenant',auditEnabled:true,deliveryMode:'oneToOne'}}});
 return{engine,state,admin,apps,save,delivery,box,set binding(value){binding=value;}};
}
function success(result){assert.equal(result.error,undefined,result.error);return result.value;}
function test(name,run){run();passed++;console.log('PASS '+name);}
test('delivery choices come only from matching registered applications and keep internal tenants separate',()=>{
 const h=harness(),choices=h.engine.deliveryTargetOptions(h.admin,'externalSystem');
 assert.deepEqual(clone(choices.map(row=>row.value)),['dep-delivery']);assert(!choices.some(row=>row.value==='EXTERNAL-APP'));
 assert.equal(h.engine.resolveDeliveryTarget(h.admin,'externalSystem','DEMO-EXT-LEAD-RECEIVER'),null);
 assert.equal(h.engine.deliveryTargetOptions(h.admin,'internalTenant')[0].value,'STORE');
});
test('delivery rules use configured fill fields and match only current-round values',()=>{
 const h=harness(),profile=h.engine.deliveryRuleFieldsFor(h.admin,categoryId);
 const intent=profile.find(field=>field.key==='round.intentLevel');
 assert.deepEqual(clone(intent.options.map(option=>option.value)),['A','E']);
 assert(!profile.some(field=>field.label.includes('停用')||field.label.includes('仅导入')));
 const custom=profile.find(field=>field.label==='本轮自定义回访');
 const valid=h.engine.validateDeliveryRule({logic:'and',conditions:[
   {field:intent.key,operator:'equal',value:'E级'},
   {field:custom.key,operator:'equal',value:'已回访'}
 ]},'lowQuality',0,h.admin,categoryId);
 const saved=success(valid);
 assert.equal(saved.conditions[0].value,'E');
 assert.equal(saved.conditions[1].followupKey,'field:custom');
 assert(h.engine.validateDeliveryRule({conditions:[{field:intent.key,operator:'equal',value:'D'}]},'intent',0,h.admin,categoryId).error);
 const intake=fs.readFileSync(path.join(__dirname,'../js/skynet-intake.js'),'utf8')
   .replace('  window.DSkynetIntake =','  window.evaluateForTest=evaluateDeliveryTemplate;\n  window.DSkynetIntake =');
 vm.runInContext(intake,h.box);
 const template={id:'DT',version:'1.0',criteria:{intent:[],lowQuality:[saved]}};
 const base={round:{intentLevel:'A',result:'已跟进'},deliveryFollowup:{options:{intentLevel:'opt-e'},details:{'field:custom':'已回访'}}};
 const match=(facts,program=template)=>h.box.evaluateForTest(program,facts).gate.outcome;
 assert.equal(match(base),'matched');
 assert.equal(match({...base,deliveryFollowup:{...base.deliveryFollowup,details:{'field:custom':'未回访'}}}),'notMatched');
 assert.equal(match({...base,'field:custom':'已回访',deliveryFollowup:{options:{intentLevel:'opt-e'}}}),'missing');
 assert.equal(match({round:{intentLevel:'D'}},{...template,criteria:{intent:[],lowQuality:[{conditions:[{field:'round.intentLevel',operator:'equal',value:'D'}]}]}}),'matched');
});
test('saving external handling binds application identity and connection version',()=>{
 const h=harness(),saved=success(h.save('deliveryTemplates',h.delivery()));
 assert.equal(saved.handlingByKind.intent.application.id,'dep-delivery');assert.equal(saved.handlingByKind.intent.application.revision,'v1');
 assert.equal(h.engine.deliveryHandling(saved,'intent').application.connectionKey,'delivery:v1');
 assert.equal(saved.handlingByKind.lowQuality.application,undefined);
});
test('renames retain stable application identity while connection edits invalidate a saved template',()=>{
 const h=harness(),saved=success(h.save('deliveryTemplates',h.delivery()));h.apps[0].name='已改名下发系统';
 const renamed=success(h.save('deliveryTemplates',saved));assert.equal(renamed.handlingByKind.intent.application.name,'已改名下发系统');
 h.apps[0].revision='v2';h.apps[0].connectionKey='delivery:v2';const before=JSON.stringify(h.state);
 assert(h.save('deliveryTemplates',renamed).error);assert.equal(JSON.stringify(h.state),before);
});
test('r18 derives store scope without a quantity field and leaves the original template version intact',()=>{
 const h=harness(),kind='deliveryTemplates',draft=h.delivery();
 draft.handlingByKind.intent.auditEnabled=false;
 delete draft.handlingByKind.intent.deliveryMode;
 draft.handlingByKind.lowQuality.deliveryMode='oneToMany';
 const first=success(h.save(kind,draft));
 assert.equal(first.dispatchScope,'roundIntentStores');
 assert.equal(first.handlingByKind.intent.auditEnabled,false);
 assert(h.engine.isDeliveryTemplateConfigured(first));
 for(const part of [first,...Object.values(first.handlingByKind)])assert(!Object.hasOwn(part,'deliveryMode'));
 const prior=h.state.skynetConfig[kind].find(t=>t.id===first.id);
 delete prior.dispatchScope;
 prior.handlingByKind.intent.deliveryMode='oneToOne';
 prior.handlingByKind.lowQuality.deliveryMode='oneToMany';
 const revised=success(h.save(kind,prior));
 const previousVersion=h.engine.version(h.engine.read(h.state),kind,prior.id,prior.version);
 assert.equal(previousVersion.dispatchScope,undefined);
 assert.equal(previousVersion.handlingByKind.lowQuality.deliveryMode,'oneToMany');
 assert.equal(revised.dispatchScope,'roundIntentStores');assert.notEqual(revised.version,prior.version);
 assert.equal(revised.handlingByKind.lowQuality.deliveryMode,undefined);
});
test('deleted or wrong-scenario applications cannot publish or reactivate configurations',()=>{
 const h=harness(),saved=success(h.save('deliveryTemplates',h.delivery()));
 const disabled=success(h.engine.setEnabled(h.state,h.admin,'deliveryTemplates',saved.id,saved.version,false));
 h.apps[0].scenario='预评分';const before=JSON.stringify(h.state);
 assert(h.engine.setEnabled(h.state,h.admin,'deliveryTemplates',disabled.id,disabled.version,true).error);assert.equal(JSON.stringify(h.state),before);
});
test('wecom strategies require the chosen scenario application and persist its snapshot',()=>{
 const h=harness(),delivery=success(h.save('deliveryTemplates',h.delivery()));
 const node={id:'strategy-wecom',name:'企微跟进',event:'接入后',logic:'and',conditions:[{field:'unlimited'}],actions:['企微培育'],fallback:false,children:[]};
 const draft={categoryId,name:'企微培育模板',strategyTree:true,deliveryTemplateId:delivery.id,rules:[node]};
 assert(h.save('nurtureTemplates',draft).error);node.wecomApplicationId='dep-wecom';
 const saved=success(h.save('nurtureTemplates',draft));assert.equal(saved.rules[0].wecomApplication.id,'dep-wecom');
 node.wecomApplicationId='dep-delivery';assert(h.save('nurtureTemplates',{...draft,name:'错误场景模板'}).error);
});
test('pre-rating is resolved by the selected business category without legacy or first-application fallback',()=>{
 const h=harness();assert.equal(h.engine.preRatingStatus(h.admin,categoryId).status,'unconnected');
 h.binding=clone(h.apps[2]);assert.equal(h.engine.preRatingStatus(h.admin,categoryId).application.id,'dep-rating');
 assert.equal(h.engine.preRatingStatus(h.admin,'OTHER').status,'unconnected');
 h.apps[2].connectionKey='rating:v2';assert.equal(h.engine.preRatingStatus(h.admin,categoryId).status,'unconnected');
});
console.log('\n'+passed+' scenario configuration checks passed.');
