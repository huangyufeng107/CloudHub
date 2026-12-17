/**
 * 品牌线索流转的本地新样本，仅供演示，不初始化或迁移旧版历史线索。
 * 租户及账号标识复用 mock/data.js；EPI 的已有历史情况只用于首次绑定准入。
 */
(function () {
  'use strict';

  const sample = {
    schema: 1,
    fieldDefinitions: [{fieldId:'followup-result',label:'跟进结果'}],
    resources: [
      {resourceId:'MOCK-AI-HQ',tenantId:'TEN-NISSAN-HQ',method:'AI',name:'总部 AI 培育任务（模拟）',enabled:true},
      {resourceId:'MOCK-AI-SH',tenantId:'TEN-NISSAN-SH',method:'AI',name:'上海门店 AI 培育任务（模拟）',enabled:true}
    ],
    brands: [
      { brandId: 'BRAND-NISSAN', name: '东风日产', remark: '总部与上海门店流转演示' },
      { brandId: 'BRAND-EPI', name: '东风奕派', remark: '已有历史线索租户首次绑定演示' },
      { brandId: 'BRAND-DEMO', name: '演示品牌', remark: '尚无总部租户，可用于关联维护演示' }
    ],
    bindings: [
      { tenantId: 'TEN-NISSAN-HQ', brandId: 'BRAND-NISSAN', kind: 'HQ', hasLeads: true, known: true },
      { tenantId: 'TEN-NISSAN-SH', brandId: 'BRAND-NISSAN', kind: 'STORE', hasLeads: true, known: true },
      { tenantId: 'TEN-EPI-HQ', brandId: '', kind: 'HQ', hasLeads: true, known: true }
    ],
    leads: [
      {
        brandId: 'BRAND-NISSAN',
        leadCode: 'NISSAN-MEDIA-001',
        basic: { name: '林晓', phone: '13800001001', source: '媒体线索' },
        ownerTenantId: 'TEN-NISSAN-HQ',
        assignedAccountId: 'ACC-OPS-CHEN',
        rounds: [
          {
            roundId: 'ROUND-MEDIA-001-1', number: 1, tenantId: 'TEN-NISSAN-HQ',
            openedAt: '2026-10-20T01:00:00.000Z',
            segments: [
              {
                segmentId: 'SEG-MEDIA-001-AI', roundId: 'ROUND-MEDIA-001-1', method: 'AI',
                accepted: true, ended: true, saved: true, occurredAt: '2026-10-20T01:15:00.000Z',
                fieldsSnapshot: [{ label: '跟进结果', value: '已完成首次联系，客户同意继续沟通。' }],
                result: { summary: '已完成首次联系，客户同意继续沟通。' }
              },
              {
                segmentId: 'SEG-MEDIA-001-PREDICTIVE', roundId: 'ROUND-MEDIA-001-1', method: 'PREDICTIVE',
                accepted: true, ended: true, saved: true, occurredAt: '2026-10-20T02:00:00.000Z',
                fieldsSnapshot: [{ label: '跟进结果', value: '预外呼已结束，客户希望门店接续沟通。' }],
                result: { summary: '预外呼已结束，客户希望门店接续沟通。' }
              }
            ]
          }
        ],
        departures: [],
        execution: { state: 'ended', noMoreCalls: true },
        revision: 1
      },
      {
        brandId: 'BRAND-NISSAN',
        leadCode: 'NISSAN-STORE-002',
        basic: { name: '林晓', phone: '13800001001', source: '门店自有线索' },
        ownerTenantId: 'TEN-NISSAN-SH',
        assignedAccountId: 'ACC-OPS-066',
        rounds: [
          {
            roundId: 'ROUND-STORE-002-1', number: 1, tenantId: 'TEN-NISSAN-SH',
            openedAt: '2026-10-20T03:00:00.000Z',
            segments: [
              {
                segmentId: 'SEG-STORE-002-MANUAL', roundId: 'ROUND-STORE-002-1', method: 'MANUAL',
                accepted: true, ended: true, saved: true, occurredAt: '2026-10-20T03:30:00.000Z',
                fieldsSnapshot: [{ label: '跟进结果', value: '门店人工跟进已保存，可上交总部继续培育。' }],
                result: { summary: '门店人工跟进已保存，可上交总部继续培育。' }
              }
            ]
          }
        ],
        departures: [],
        execution: { state: 'ended', noMoreCalls: true },
        revision: 1
      },
      {
        brandId: 'BRAND-NISSAN',
        leadCode: 'NISSAN-HISTORY-003',
        basic: { name: '王睿', phone: '13900001003', source: '媒体线索' },
        ownerTenantId: 'TEN-NISSAN-SH',
        assignedAccountId: '',
        rounds: [
          {
            roundId: 'ROUND-HISTORY-003-1', number: 1, tenantId: 'TEN-NISSAN-HQ',
            openedAt: '2026-10-19T01:00:00.000Z',
            segments: [
              {
                segmentId: 'SEG-HISTORY-003-HQ', roundId: 'ROUND-HISTORY-003-1', method: 'AI',
                accepted: true, ended: true, saved: true, occurredAt: '2026-10-19T01:30:00.000Z',
                fieldsSnapshot: [{ label: '跟进结果', value: '总部已完成联系，后续由上海门店接续。' }],
                result: { summary: '总部已完成联系，后续由上海门店接续。' }
              }
            ]
          },
          {
            roundId: 'ROUND-HISTORY-003-2', number: 2, tenantId: 'TEN-NISSAN-SH',
            openedAt: '2026-10-19T02:00:00.000Z',
            segments: [
              {
                segmentId: 'SEG-HISTORY-003-SH', roundId: 'ROUND-HISTORY-003-2', method: 'MANUAL',
                accepted: true, ended: true, saved: true, occurredAt: '2026-10-20T06:00:00.000Z',
                fieldsSnapshot: [{ label: '跟进结果', value: '门店后续私有结果：客户已确认周六到店，请仅在当前接收方范围显示。' }],
                result: { summary: '门店后续私有结果：客户已确认周六到店，请仅在当前接收方范围显示。' }
              }
            ]
          }
        ],
        departures: [
          {
            tenantId: 'TEN-NISSAN-HQ', cutoffAt: '2026-10-19T02:00:00.000Z',
            basicSnapshot: { name: '王睿', phone: '13900001003', source: '媒体线索' },
            roundNumber: 1
          }
        ],
        execution: { state: 'ended', noMoreCalls: true },
        revision: 1
      }
    ]
  };

  function predictiveConfigurations(tenantId,enterpriseId) {
    const d=window.CloudCallData;
    const numbers=(d?.phoneNumbers||[]).filter(n=>n.enterpriseId===enterpriseId&&window.CloudResourceRules?.usableNumber(n,tenantId,'呼出','预外呼'));
    const group=(d?.physicalSkillGroups||[]).find(g=>g.tenantId===tenantId&&g.enterpriseId===enterpriseId&&g.status==='已启用'&&window.CloudResourceRules?.members(g).length);
    if(!numbers.length||!group)return [];
    return [{callPlanId:'MOCK-PRED-'+tenantId,name:'接续培育预外呼任务（模拟）',tenantId,enterpriseId,callType:'预外呼',status:'已发布',callerMode:'fixed',allowedCallerNumberIds:[numbers[0].numberId],targetSkillGroupId:group.skillGroupId,evidenceType:'LOCAL_MOCK'}];
  }
  window.BrandLeadMock = {predictiveConfigurations,

    create: function () {
      return JSON.parse(JSON.stringify(sample));
    }
  };
})();
