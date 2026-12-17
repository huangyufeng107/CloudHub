(function () {
  "use strict";
  window.DPredictiveReviewFixtures = Object.freeze({
    taskName: "高分线索预外呼",
    queueName: "总部预测外呼接听队列",
    supplierTaskId: "800001",
    fallbackTask: "普通线索预外呼",
    pool: "主号码池",
    sparePool: "备用号码池",
    phone: "138****0621",
    callId: "CALL-MOCK-0621",
    leadId: "LEAD-MOCK-0621",
    threshold: 80,
    groups: Object.freeze([
      { status: "占线 / 无人接听", max: 4, interval: "180 分钟", target: "3 天" },
      { status: "关机", max: 1, interval: "2 分钟", target: "1 天" }
    ]),
    waitCases: Object.freeze([
      ["answered", "客户接起，坐席仍振铃"],
      ["queue", "已知入队时间，暂无客户接起事件"],
      ["unknown", "直接振铃，缺客户接起时间"]
    ])
  });
})();
