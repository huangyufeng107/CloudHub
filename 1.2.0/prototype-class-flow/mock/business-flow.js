/** 本轮独立 Mock，品牌/租户/账号均只存底座稳定引用。 */
(function () {
  'use strict';
  const copy = value => JSON.parse(JSON.stringify(value));
  const leadNodes = [
    {nodeId:'handle',name:'当前租户培育',type:'PROCESS',duty:'CURRENT',methods:['AI','PREDICTIVE','MANUAL'],next:['down','up','close']},
    {nodeId:'down',name:'总部分发门店',type:'TRANSFER',duty:'HQ',targetKind:'STORE',methods:[],next:['handle']},
    {nodeId:'up',name:'门店上交总部',type:'TRANSFER',duty:'STORE',targetKind:'HQ',methods:[],next:['handle']},
    {nodeId:'close',name:'完成本次业务',type:'END',duty:'CURRENT',methods:[],next:[]}
  ];
  const backupNodes = [
    {nodeId:'review',name:'当前租户人工复核',type:'PROCESS',duty:'CURRENT',methods:['MANUAL','AI'],next:['down','up','close']},
    {nodeId:'down',name:'复核后下发门店',type:'TRANSFER',duty:'HQ',targetKind:'STORE',methods:[],next:['review']},
    {nodeId:'up',name:'复核后上交总部',type:'TRANSFER',duty:'STORE',targetKind:'HQ',methods:[],next:['review']},
    {nodeId:'close',name:'完成复核',type:'END',duty:'CURRENT',methods:[],next:[]}
  ];
  const generalNodes = [
    {nodeId:'assign',name:'安排活动执行责任',type:'ASSIGN',duty:'CURRENT',methods:[],next:['contact']},
    {nodeId:'contact',name:'活动联系确认',type:'PROCESS',duty:'CURRENT',methods:['AI','PREDICTIVE','MANUAL'],next:['finish']},
    {nodeId:'finish',name:'活动办理完成',type:'END',duty:'CURRENT',methods:[],next:[]}
  ];
  function template(templateId,name,nodes) {
    return {templateId,brandId:'BRAND-NISSAN',name,latestVersion:1,versions:[{version:1,name,startNodeId:nodes[0].nodeId,nodes:copy(nodes),savedAt:'2026-10-23T00:00:00.000Z',savedBy:'MOCK-SEED'}]};
  }
  const templates = [template('TPL-LEAD-MAIN','线索总部与门店人工流转',leadNodes),template('TPL-LEAD-BACKUP','线索人工复核流程',backupNodes),template('TPL-ACTIVITY','活动记录办理流程',generalNodes),template('TPL-AFTERSALES','售后记录办理流程',generalNodes.map(n=>({...n,name:n.nodeId==='contact'?'售后回访跟进':n.nodeId==='finish'?'售后办理完成':'安排售后执行责任'})))];
  const leadConfig = {version:1,name:'线索类',kind:'LEAD',codeLabel:'线索编码',fields:[{key:'name',label:'客户姓名',type:'text',required:true},{key:'phone',label:'联系电话',type:'phone',required:true},{key:'source',label:'来源',type:'text',required:false}],main:{templateId:'TPL-LEAD-MAIN',version:1},backup:null,mappings:[],savedAt:'2026-10-23T00:00:00.000Z'};
  const activityConfig = {version:1,name:'活动类',kind:'GENERAL',codeLabel:'活动记录编码',fields:[{key:'name',label:'联系人',type:'text',required:true},{key:'phone',label:'联系电话',type:'phone',required:true},{key:'eventName',label:'活动名称',type:'text',required:true},{key:'city',label:'举办城市',type:'text',required:false}],main:{templateId:'TPL-ACTIVITY',version:1},backup:null,mappings:[],savedAt:'2026-10-23T00:00:00.000Z'};
  const categories = [{categoryId:'CAT-LEAD',brandId:'BRAND-NISSAN',name:'线索类',latestVersion:1,versions:[leadConfig]},{categoryId:'CAT-ACTIVITY',brandId:'BRAND-NISSAN',name:'活动类',latestVersion:1,versions:[activityConfig]}];
  function record(id,categoryId,code,tenantId,accountId,fields) {
    const category=categories.find(c=>c.categoryId===categoryId),cfg=category.versions[0],tpl=templates.find(t=>t.templateId===cfg.main.templateId).versions[0];
    const at='2026-10-23T00:10:00.000Z',roundId=id+'-R1',nodeRunId=id+'-N1';
    return {recordId:id,brandId:category.brandId,categoryId,businessCode:code,mechanism:'TEMPLATE',categorySnapshot:copy(cfg),fields:copy(fields),main:copy(cfg.main),backup:copy(cfg.backup),mappings:copy(cfg.mappings),ownerTenantId:tenantId,assignedAccountId:accountId,assignment:null,templateRef:copy(cfg.main),nodeId:tpl.startNodeId,nodeRunId,revision:1,createdAt:at,batchId:'BATCH-SAMPLE',rounds:[{roundId,number:1,tenantId,openedAt:at,operatorAccountIds:accountId?[accountId]:[],segments:[]}],nodeRuns:[{nodeRunId,nodeId:tpl.startNodeId,templateRef:copy(cfg.main),roundId,tenantId,enteredAt:at,status:'current'}],events:[],departures:[],execution:{state:'ended',noMoreCalls:true},scopeKnown:true};
  }
  window.BusinessFlowMock={create(){return {schema:1,revision:1,templates:copy(templates),categories:copy(categories),records:[
    record('REC-MEDIA-001','CAT-LEAD','CLUE-001','TEN-NISSAN-HQ','ACC-OPS-CHEN',{name:'林晓',phone:'13800001001',source:'媒体线索'}),
    record('REC-STORE-001','CAT-LEAD','STORE-001','TEN-NISSAN-SH','ACC-OPS-066',{name:'周先生',phone:'13900001002',source:'门店自有'}),
    record('REC-ACTIVITY-001','CAT-ACTIVITY','CLUE-001','TEN-NISSAN-HQ','ACC-OPS-CHEN',{name:'林晓',phone:'13800001001',eventName:'秋季试驾活动',city:'上海'})
  ],batches:[],requests:[],legacyRefs:[{recordId:'LEGACY-MEDIA-001',brandId:'BRAND-NISSAN',categoryId:'LEGACY-CUSTOMER',businessCode:'NISSAN-MEDIA-001',mechanism:'LEGACY',ownerTenantId:'TEN-NISSAN-HQ',legacyRef:{brandId:'BRAND-NISSAN',leadCode:'NISSAN-MEDIA-001'},label:'存量线索 · 原查询与原处理',scopeKnown:true}],createdAt:'2026-10-23T00:00:00.000Z'};},defaultFields:copy(leadConfig.fields),nodeTypes:['ASSIGN','PROCESS','TRANSFER','END'],methods:['AI','PREDICTIVE','MANUAL']};
})();
