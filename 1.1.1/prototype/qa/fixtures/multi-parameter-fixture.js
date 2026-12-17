/** Fictional metadata/adapter for testing the actual generic configuration components.
 * No extra parameter is asserted for a real Mapping or DCC endpoint. */
(function(root){
  'use strict';
  function install(win,options={}) {
    const base=win.BusinessData,model=win.CustomerBusiness,state=win.AppState.get(),scope={enterpriseId:state.enterpriseId,tenantId:state.tenantId},queries=[];
    const scalar=(key,valueType,valueDomain,label=key)=>({key,label,valueType,valueDomain,valueDomainLabel:valueDomain});
    const codeDomain=base.capability('series').returnFields.find(row=>row.key==='code').valueDomain;
    const declarations=[
      {...scalar('parentCode','string',codeDomain,'上游编码'),valueKey:'code'},
      {...scalar('brandCode','string','qa.brand-code','品牌编码'),valueKey:'brandCode'},
      {...scalar('regionId','number','qa.region-id','区域ID'),valueKey:'regionId'},
      {...scalar('isActive','boolean','qa.active','生效标记'),valueKey:'active'}
    ].map(row=>({...row,required:false,sourceKind:'*',sourceCardinality:'single'}));
    const upstreamItems=[{code:'UP-001',name:'模拟上游记录A',type:'TEST',brandCode:'BR-01',regionId:0,active:false},{code:'UP-002',name:'模拟上游记录B',type:'TEST',brandCode:'BR-02',regionId:42,active:true}];
    const capability=id=>{
      const original=base.capability(id);if(!original)return original;
      if(id==='series')return {...original,label:'验证源记录（纯模拟）',kind:'generic-source',returnFields:[...original.returnFields,scalar('brandCode','string','qa.brand-code','品牌编码'),scalar('regionId','number','qa.region-id','区域ID'),scalar('active','boolean','qa.active','生效标记')]};
      if(id==='stores')return {...original,label:'验证多参数查询（纯模拟）',kind:'generic-result',selectionMode:'single',queryConditions:structuredClone(declarations)};
      return original;
    };
    win.BusinessData=Object.freeze({...base,capability,queryOptions:async(id,params={},queryScope)=>{
      queries.push({id,params:structuredClone(params),scope:structuredClone(queryScope)});options.onQuery?.(queries.at(-1));
      if(!base.available(id,queryScope))return {ok:false,complete:false,items:[],message:'验证来源不可用'};
      const cap=base.entry(id)?.capabilityId;
      return {ok:true,complete:true,items:cap==='series'?structuredClone(upstreamItems):[{code:'RESULT-1',name:'模拟下游结果',type:'TEST'}],message:'纯虚构参数映射验证'};
    }});
    const entry=(name,capabilityId)=>base.entries().find(row=>row.name===name) || base.create({name,capabilityId,tenantIds:[scope.tenantId],enabled:true}).row;
    const a=entry('验证：上游记录','series'),b=entry('验证：下游查询','stores');if(!a||!b)throw Error('Fixture dictionary registration failed');
    const upstream={id:'multiParamSource',label:'验证上游记录',type:'interface',businessKey:'',enabled:true,options:[],dictionaryId:a.id,useQueryConditions:false,depends:[]};
    let result=model.saveField(upstream,scope);if(!result.ok)throw Error(result.message);
    const bindings=options.bindings || [{parameterName:'parentCode',sourceValueKey:'code',required:true}];
    const downstream={id:'multiParamTarget',label:'验证下游结果',type:'interface',businessKey:'',enabled:true,options:[],dictionaryId:b.id,useQueryConditions:true,depends:[upstream.id],parameterBindings:structuredClone(bindings)};
    result=model.saveField(downstream,scope);if(!result.ok)throw Error(result.message);
    return {scope,upstream,downstream,declarations,queries,upstreamItems,model,api:win.BusinessData,
      allBindings:()=>declarations.map(row=>({parameterName:row.key,sourceValueKey:row.valueKey,required:row.required})),
      category:(refs=[{fieldId:upstream.id,enabled:true,required:false},{fieldId:downstream.id,enabled:true,required:false}])=>model.save({id:'multiParamDemo',label:'多参数验证',codeLabel:'验证业务号',prefix:'QA',enabled:true,fields:refs},scope)};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={install};else root.MultiParameterFixture={install};
})(typeof window==='undefined'?{}:window);
