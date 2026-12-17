// Read-only examples for the business list. Execution targets are illustrative.
(() => {
  'use strict';

  const categories = {
    lead: '新线索',
    'review21-nurture': '培育线索',
    'review21-retention': '留资线索'
  };
  const targets = {
    seat: {resourceId:'MOCK-SEAT-01', resourceName:'模拟坐席 · 王静', assignedAccountId:'ACC-OPS-108'},
    predictive: {resourceId:'MOCK-PREDICTIVE-01', resourceName:'模拟预外呼任务 · 意向复访'},
    ai: {resourceId:'MOCK-AI-01', resourceName:'模拟 AI 外呼任务 · 新客首访'}
  };
  const manualBatch = {source:'手工导入（模拟）', sourceRef:'MOCK-BATCH-01', rule:'模拟新线索分配规则 · v1.0'};
  const laterManualBatch = {source:'手工导入（模拟）', sourceRef:'MOCK-BATCH-02', rule:'模拟新线索分配规则 · v1.1'};
  const skynetIntake = {source:'天网来件（模拟）', rule:'模拟培育线索分配规则 · v1.1'};
  const retentionIntake = {source:'本司业务系统（模拟）', rule:'模拟留资线索分配规则 · v1.2'};
  const cases = [
    {categoryId:'lead', method:'MANUAL', target:'seat', priority:4, node:'人工首访',
      code:'READY_TO_CALL', status:'待起呼', reason:'已安排坐席，等待拨打。', summary:'客户咨询试驾安排。',
      intake:manualBatch},
    {categoryId:'review21-nurture', method:'PREDICTIVE', target:'predictive', priority:3, node:'意向复访',
      code:'CALLING', status:'执行中', reason:'呼叫任务执行中，等待返回结果。',
      intake:{...skynetIntake,sourceRef:'MOCK-TW-002'},
      visitAt:'2026-12-08T10:08:00+08:00', visitResult:'有试驾意向'},
    {categoryId:'lead', method:'AI', target:'ai', priority:3, node:'AI 首访',
      code:'WAITING_RESULT', status:'待结果', reason:'等待获取外呼结果。',
      intake:manualBatch},
    {categoryId:'review21-retention', method:'MANUAL', priority:5, node:'电话核实',
      code:'WAITING_ASSIGNMENT', status:'待分配', reason:'等待分配跟进坐席。',
      intake:{...retentionIntake,sourceRef:'MOCK-SOURCE-004'}},
    {categoryId:'review21-nurture', method:'MANUAL', target:'seat', priority:3, node:'人工复访',
      code:'WAITING_CONTENT', status:'待填写', reason:'等待坐席填写本轮跟进结果。',
      intake:{...skynetIntake,sourceRef:'MOCK-TW-005'},
      visitAt:'2026-12-08T10:05:00+08:00', visitResult:'待考虑'},
    {categoryId:'lead', method:'AI', priority:2, node:'AI 首访',
      code:'WAITING_SCENE', status:'待场景', reason:'等待确定本轮 AI 外呼场景。',
      intake:laterManualBatch},
    {categoryId:'review21-nurture', method:'MANUAL', target:'seat', priority:4, node:'复访结果确认',
      code:'WAITING_ADVANCE', status:'待下发', reason:'本轮回访已保存，等待确认下发。',
      intake:{...skynetIntake,sourceRef:'MOCK-TW-007'},
      visitAt:'2026-12-08T10:22:00+08:00', visitResult:'意向线索下发', delivery:'待下发'},
    {categoryId:'review21-retention', method:'MANUAL', target:'seat', priority:2, direct:true,
      code:'DIRECT_READY_COMPLETE', status:'待完成直接跟进', reason:'等待确认本次跟进的业务结论。',
      intake:{...retentionIntake,sourceRef:'MOCK-SOURCE-008'},
      visitAt:'2026-12-08T10:24:00+08:00', visitResult:'客户资料已核实'},
    {categoryId:'lead', method:'PREDICTIVE', target:'predictive', priority:3, direct:true, outcome:'SUCCESS',
      code:'DIRECT_COMPLETED', status:'直接跟进已完成', reason:'本次跟进已完成。', summary:'客户已确认到店时间。',
      intake:laterManualBatch, visitAt:'2026-12-08T10:19:00+08:00', visitResult:'邀约到店',
      delivery:'待回执', deliveryDetail:'已发送至模拟门店'},
    {categoryId:'review21-nurture', priority:3, node:'培育结束', outcome:'SUCCESS',
      code:'CLOSED', status:'已结束', reason:'已归档本次培育结果。', summary:'客户的试驾意向已转交门店。',
      intake:{...skynetIntake,sourceRef:'MOCK-TW-010'},
      visitAt:'2026-12-08T10:17:00+08:00', visitResult:'意向线索下发',
      delivery:'已接收（模拟）', deliveryDetail:'模拟试驾门店'},
    {categoryId:'lead', priority:1, node:'流程结束', outcome:'UNSUCCESSFUL',
      code:'CLOSED', status:'已结束', reason:'已归档本次跟进结果。', summary:'客户明确表示近期无购车计划。',
      intake:laterManualBatch, visitAt:'2026-12-08T10:15:00+08:00', visitResult:'阶段性战败',
      delivery:'明确失败（模拟）', deliveryDetail:'模拟接收方拒绝低质线索'},
    {categoryId:'review21-retention', priority:3, node:'转交门店', nodeType:'TRANSFER',
      code:'WAITING_TRANSFER', status:'待转交', reason:'等待确认接收租户。',
      intake:{source:retentionIntake.source,sourceRef:'MOCK-SOURCE-012'}}
  ];

  window.DBusinessListSamples = Object.freeze(cases.map((sample, index) => {
    const number = String(index+1).padStart(3,'0');
    const updatedAt = '2026-12-08T10:' + String(50-index).padStart(2,'0') + ':00+08:00';
    const method = sample.method || '';
    const handlingMode = sample.direct ? 'DIRECT' : 'TEMPLATE';
    return {
      recordId:'MOCK-BUSINESS-'+number,
      businessCode:'MOCK-LEAD-'+number,
      ownerTenantId:'TEN-NISSAN-HQ',
      readOnly:true,
      listSample:true,
      viewIdentity:'current',
      fourNodeSchema:1,
      categoryId:sample.categoryId,
      categoryName:categories[sample.categoryId],
      fields:{name:'模拟客户 '+number.slice(-2), phone:'000-0000-'+number.padStart(4,'0')},
      handlingMode,
      entrySource:{kind:'CATEGORY', importChannel:sample.intake.source === manualBatch.source ? 'MANUAL' : 'API'},
      executionPriority:sample.priority,
      workState:{code:sample.code, reason:sample.reason, nextAction:'openRecord'},
      createdAt:'2026-12-08T09:30:00+08:00',
      updatedAt,
      listFacts:{
        ...sample.intake,
        status:sample.status,
        statusDetail:sample.reason,
        ...(sample.visitAt ? {visitAt:sample.visitAt,visitResult:sample.visitResult} : {}),
        ...(sample.delivery ? {delivery:sample.delivery,deliveryDetail:sample.deliveryDetail} : {})
      },
      ...(sample.target ? targets[sample.target] : {}),
      ...(sample.direct ? {
        directMethod:method,
        directStatus:sample.outcome ? 'COMPLETED' : 'ACTIVE'
      } : {
        currentNode:{name:sample.node, type:sample.nodeType || (sample.outcome ? 'END' : 'PROCESS'), method},
        run:{status:sample.outcome ? 'ENDED' : 'ACTIVE'}
      }),
      ...(sample.outcome ? {businessOutcome:{code:sample.outcome}} : {}),
      ...(sample.summary ? {sampleSummary:sample.summary} : {})
    };
  }));
})();
