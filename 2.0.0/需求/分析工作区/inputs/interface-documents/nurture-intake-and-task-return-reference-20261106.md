# 培育来件、回流及结果交接的接口证据

本轮核验日期为 2026-11-06。以下材料用于核对产品行为和缺证边界。

| 材料 | 能支撑的结论 | 待核内容 |
| DCC 手工导入原型 | 文件校验后在页面中生成导入批次。 | 两类上游业务数据的实际传入字段、应用授权和接入回执。 |
| DCC 培育详情的上游同步日志 | 原型构造首次同步、重复同步和再次同步的展示数据。重复同步的样例有 `TRACE_ONLY`，另有展示新建的样例。 | 可辨识真实新来件的事件或版本、重复投递标识、来源主键及匹配状态。回流有在途时合并的业务规则来自 SRC-21027。 |
| DCC 培育结果同步快照 | 原型在展示层拼装同步 JSON、目的系统和状态。 | 派生培育来源键、接收方映射、请求字段、状态和实际交接回执。 |
| 2.0 分类及专业任务入口 | 分类入口走 `CATEGORY/TEMPLATE`，准确 AI／预外呼任务入口走 `TASK/DIRECT`。普通重复导入不自动重开。按模板再次办理须确认原运行结束或废弃完成且无未核执行。 | 2.1 两类来件的实际入口、归属及字段映射。培育回流新建任务后如何衔接模板运行或直接办理。 |

[DCC 手工导入原型](</Users/huhaowen/Documents/038-云外呼平台/DCC&AI 外呼/DCC/DccLead.assets/js/39-lead-import.js:450>) · [DCC 上游同步日志](</Users/huhaowen/Documents/038-云外呼平台/DCC&AI 外呼/DCC/DccLead.assets/js/12c-nurture-snapshot-data.js:224>) · [DCC 结果同步快照](</Users/huhaowen/Documents/038-云外呼平台/DCC&AI 外呼/DCC/DccLead.assets/js/12c-nurture-snapshot-data.js:659>) · [2.0 入口规则](</Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.0.0/README.md:12>) · [2.0 普通重复导入](</Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.0.0/prototype/docs/四节点与客户跟进闭环需求记录.md:52>) · [2.0 模板重开条件](</Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.0.0/开发交付包/当前交接包/local-logic/LOCAL-FLOW-REOPEN.md:16>)

留资和培育的外部接入、两类来源结果交接继续按缺实际协议处理。相应端点、物理字段、认证、限流、超时和失败回执待工程对接。本方可按已确认业务规则定义培育任务处理及原结果核对的逻辑边界。 [回流规则原话](../raw/user-nurture-lineage-and-task-return-20261106.json) · [统一上游边界原话](../raw/user-generic-business-data-import-20261106.json)
