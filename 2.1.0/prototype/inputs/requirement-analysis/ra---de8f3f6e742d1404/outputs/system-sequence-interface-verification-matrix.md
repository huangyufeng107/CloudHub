# 系统时序接口核验矩阵

> 项目：云培育中心  
> 生成时间：2026-12-16T14:53:38+08:00  
> 本文档由结构化事实源自动汇编。

S4 先按业务场景核验接口；S5 再回填实际时序引用。关联时序为空不代表不需要接口。

| ID | 接口/事件 | 提供方 | 来源场景 | 关联时序 | 核验状态 | 认证 | 超时 | 幂等 | 限流 | 来源 |
|---|---|---|---|---|---|---|---|---|---|---|
| API-210101 | 预测任务重呼策略 | AliCTI | SC-210101、SC-210102 | — | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/预测式外呼/新增任务接口.md、inputs/interface-documents/tianrun-api-v1/dataType/TaskProperty.md、inputs/raw/S7-重呼方案确认.md、inputs/raw/S7-AliCTI重呼技术答复.png |
| API-210102 | 号码导入与同轮补导入 | AliCTI | SC-210102、SC-210104、SC-210106 | SEQ-210102 | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 归档容量：单批 10 万、单任务 100 万、企业 1000 万号码，调用频率另核 | inputs/interface-documents/tianrun-api-v1/预测式外呼/任务号码导入接口.md |
| API-210103 | 等待链路的客户接听、桥接和挂机事件 | AliCTI | SC-210103、SC-210110 | SEQ-210103 | partial | 需核对推送验签、租户映射与重放校验 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/预测外呼客户接听状态推送变量.md、inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/预测外呼双方接听推送变量.md、inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/挂机推送时底层变量和值.md、inputs/interface-documents/tianrun-api-v1/dataType/PredictiveCallCdr.md、inputs/raw/G2-会话确认记录.md |
| API-210104 | 班长页面告警展示（平台内部） | 培育平台 | SC-210103 | — | not_required | 复用当前租户有权主管的现有访问范围 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/raw/评估建议与待决口径.md、inputs/raw/G2-会话确认记录.md |
| API-210105 | 原轮业务结果和下发受理回执 | 培育平台／业务系统 | SC-210104 | — | partial | 生产业务结果读取授权待业务系统提供 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/dataType/PredictiveCallCdr.md |
| API-210106 | 预评分来源与规则引用 | 培育平台／预评分服务 | SC-210105、SC-210106 | — | missing | 原应用接入边界可复用，真实字段和权限待核 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/raw/评估建议与待决口径.md |
| API-210107 | 按预评分分派至预测任务或精确承接 | AliCTI | SC-210105、SC-210106 | SEQ-210106 | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/预测式外呼/新增任务接口.md、inputs/interface-documents/tianrun-api-v1/预测式外呼/任务号码导入接口.md、inputs/interface-documents/tianrun-api-v1/配置管理/外呼组管理/更新外呼组.md、inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/预测外呼双方接听推送变量.md、inputs/raw/G2-会话确认记录.md |
| API-210108 | 任务号码池优先级与企业线路权重 | AliCTI | SC-210107 | — | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/预测式外呼/新增任务接口.md、inputs/interface-documents/tianrun-api-v1/配置管理/企业管理/更新企业配置.md、inputs/interface-documents/tianrun-api-v1/dataType/enterprise_setting取值说明.md、inputs/raw/G2-会话确认记录.md |
| API-210109 | 自动线路切换与恢复控制（首期延期） | AliCTI | SC-210108 | — | not_required | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/dataType/PredictiveCallCdr.md、inputs/interface-documents/tianrun-api-v1/实时统计/号码监测实时统计接口.md、inputs/interface-documents/tianrun-api-v1/预测式外呼/新增任务接口.md、inputs/raw/G2-会话确认记录.md |
| API-210111 | 预外呼任务监控及任务座席监控 | AliCTI | SC-210110 | SEQ-210110 | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/预测式外呼/任务监控详情接口.md、inputs/interface-documents/tianrun-api-v1/预测式外呼/任务座席监控接口.md、inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/预测外呼任务状态推送变量.md、inputs/interface-documents/tianrun-api-v1/监控/队列监控接口.md、inputs/interface-documents/tianrun-api-v1/dataType/QueueParam.md、inputs/raw/G2-会话确认记录.md |
| API-210112 | 座席当前状态查询和实时推送 | AliCTI | SC-210110 | SEQ-210110 | partial | 按外部接口归档的企业／部门授权核验，未进行账号联调 | 运行时超时与补查窗口待核 | 按本方原对象和事件建立关联；未获得适用的外部幂等及对账契约 | 未取得适用频率约定 | inputs/interface-documents/tianrun-api-v1/座席数据管理/座席实时状态批量获取接口.md、inputs/interface-documents/tianrun-api-v1/字段定义/推送变量和值/座席状态推送变量.md |

## 待处理缺口

- **API-210101 · 预测任务重呼策略**：partial；新增任务页列出高级策略，TaskProperty 高级模式明确写仅支持自动外呼；预测任务须补证。、基础策略字段可用于梳理，但未证明跨任务日限、总限、滚动窗口或号码级统一计量。、预测高级重呼待供应商出具任务类型、号码识别权限、结果码和示例回读。、AliCTI 技术答复确认预测任务支持多组重呼，解决任务类型疑问。正式配置回读、生产风控覆盖和真实拨打待验证。首期由运营在 AliCTI 后台配置。
- **API-210102 · 号码导入与同轮补导入**：partial；文档支持批次导入并提供批、任务或导入号码排重选项。成功是名单导入。、原轮业务幂等、超时回执补查、失败明细推送与补导入后是否会重置重试计数均需核实。
- **API-210103 · 等待链路的客户接听、桥接和挂机事件**：partial；客户接听事件缺单通唯一标识与事件时刻，双方接听归档未列事件时刻。、终态话单可用于事后核对，无法单独提供等待仍在发生时的精确计时。、需取得同通三类实时事件、时间字段语义及变更顺序、延迟、补查证据。、需求方转述的供应商反馈补充座席响铃与历史队列 queueEntries 路径。直入响铃仍需真实接听时间；历史队列对预测外呼的覆盖、单通关联、轮询时效待实测。
- **API-210105 · 原轮业务结果和下发受理回执**：partial；话单能辅助核对通话过程。转化仍须按正式回访、下发或业务系统结果判定。、本地 r22 的先下发规则沿用作流程约束，外部受理粒度、原轮关联与异常回包继续按 2.0.0 r22 ISSUE-003/005 联调。
- **API-210106 · 预评分来源与规则引用**：missing；现有预评级配置与模拟回包只能用于识别复用入口。需要正式评分接口、来源、版本、时间及未知状态语义。
- **API-210107 · 按预评分分派至预测任务或精确承接**：partial；任务与外呼组可作为分组方案的分析依据；能否按逐客指定坐席、满席回退以及授权边界仍缺契约。、实际承接按单通证据核对，不能由创建任务、导入名单或选中目标推定。、首次分配缺评分按 G2 保留普通规则和一级兜底；正式评分及承接接口仍待核。
- **API-210108 · 任务号码池优先级与企业线路权重**：partial；号码池 priority 是优先级；企业线路权重属于独立企业级配置。、需核对首呼／重呼按任务应用、配置生效和回读。权重不能据此验收精确比例或实时接通率调节。、首呼与重呼共用任务配置，人工维护固定优先级。
- **API-210111 · 预外呼任务监控及任务座席监控**：partial；可见任务和坐席的快照字段；实时新鲜度、断线补查和限流未证。、队列统计字段适用性有呼入限制，不据此判定预测呼中单通等待。、普通监控沿现有刷新方式并展示数据时效和读取失败。
- **API-210112 · 座席当前状态查询和实时推送**：partial；另核推送权限、更新时间、延迟、退避和断线补查策略。最新快照不能还原未收到的状态历史。、沿本人或本租户授权读取。本期查询不开放监控处置。
