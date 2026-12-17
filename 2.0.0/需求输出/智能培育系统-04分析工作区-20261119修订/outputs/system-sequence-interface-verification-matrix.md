# 系统时序接口核验矩阵

> 项目：智能培育系统  
> 生成时间：2026-11-20T09:26:27+08:00  
> 本文档由结构化事实源自动汇编。

2026-11-20 G2 已确认。本轮时序按登记的逻辑接口和模拟结果编排，矩阵已回填时序引用。生产合同、外呼任务状态来源、联调及选店规则沿问题清单核验。

S4 先按业务场景核验接口；S5 再回填实际时序引用。关联时序为空不代表不需要接口。

| ID | 接口/事件 | 提供方 | 来源场景 | 关联时序 | 核验状态 | 认证 | 超时 | 幂等 | 限流 | 来源 |
|---|---|---|---|---|---|---|---|---|---|---|
| API-001 | 接收天网来件并返回原次状态 | 智能培育系统线索接收服务（外部天网调用） | SC-009 | SEQ-009 | missing | 本期未核 | 本期未核 | 业务按租户＋来源应用＋请求标识定位原次，重送沿原处理状态及已记录的规则。生产线协议未核。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-04、inputs/source-index.json#SRC-022、inputs/source-index.json#SRC-038、inputs/source-index.json#SRC-040、inputs/raw/天网标准版-来件与外部历史查询补充确认-20261118.txt、inputs/raw/智能培育系统-产品命名和天网场景边界-20261118.txt、memory/business-rules.json#BR-010、inputs/source-index.json#SRC-104、inputs/source-index.json#SRC-105 |
| API-002 | 取得外部历史证据 | 外部历史接口（智能培育系统调用，服务方待定） | SC-011 | SEQ-011 | missing | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-04、inputs/source-index.json#SRC-022、inputs/source-index.json#SRC-038、inputs/raw/天网标准版-来件与外部历史查询补充确认-20261118.txt、memory/business-rules.json#BR-014 |
| API-003 | 核对租户有效 AliCTI 接入 | 本方租户接入配置与 AliCTI | SC-005 | — | missing | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-03、inputs/interface-documents/AliCTI-通用鉴权.txt、inputs/source-index.json#SRC-023 |
| API-004 | 安排 AI 外呼并取得原次执行状态 | 项目所选 AI 外呼供应商待定 | SC-025 | SEQ-025 | missing | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-06、inputs/source-index.json#SRC-023、inputs/source-index.json#SRC-104、scenarios/SC-025.json |
| API-005 | 接收 AI 外呼业务结果 | 项目所选 AI 外呼供应商待定 | SC-025、SC-029、SC-068 | SEQ-025、SEQ-029 | missing | 本期未核 | 本期未核 | 业务沿原次补记或核对，供应商去重键未核。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-07、inputs/source-index.json#SRC-023 |
| API-006 | 预外呼接听及双方接听事件 | AliCTI 云呼叫 | SC-026 | SEQ-026 | partial | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-06、inputs/interface-documents/AliCTI-软电话接听.txt、inputs/interface-documents/AliCTI-推送设置.txt、inputs/interface-documents/AliCTI-预测外呼双方接听推送.txt、inputs/source-index.json#SRC-104 |
| API-007 | 人工外呼派发与调用响应 | AliCTI 云呼叫 | SC-028 | SEQ-028 | partial | 文档包含 SDK/坐席会话；本期实际会话和授权未核。 | 历史 SDK 文档有两侧振铃超时选项；不是本期业务超时承诺。 | requestUniqueId 可追溯至话单，文档不足以证明拒绝重复拨打。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-06、inputs/interface-documents/AliCTI-坐席-Web-SDK.txt |
| API-008 | 人工外呼话单查询与本轮关联 | AliCTI 云呼叫 | SC-028、SC-029、SC-068 | SEQ-028、SEQ-029 | partial | 通用签名已有供应商资料；本期租户授权未核。 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-07、inputs/interface-documents/AliCTI-人工外呼话单.txt、inputs/interface-documents/AliCTI-通用鉴权.txt |
| API-009 | 预测外呼话单查询与本轮关联 | AliCTI 云呼叫 | SC-026、SC-029、SC-068 | SEQ-029 | partial | 通用签名已有供应商资料；本期租户授权未核。 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-07、inputs/interface-documents/AliCTI-预测外呼话单.txt、inputs/interface-documents/AliCTI-通用鉴权.txt |
| API-010 | 核对选定坐席与线索的企微好友关系 | 企业微信（实际版本待核） | SC-031、SC-039 | SEQ-031、SEQ-039 | partial | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-11、inputs/source-index.json#SRC-024、https://main.qcloudimg.com/raw/document/product/pdf/1318_53205_cn.pdf#page=92 |
| API-011 | 推送企微本轮移交包及重推 | 企微接收应用或适配服务待定 | SC-032、SC-034 | SEQ-032 | missing | 本期未核 | 本期未核 | 重推沿本轮；服务端去重及成功证据未核。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-11、inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-12、inputs/source-index.json#SRC-024、https://cloud.tencent.com/document/product/1301/88712 |
| API-012 | 接收企微进展与完成的双 ID 回包 | 智能培育系统企微回包接收服务（企微回传应用或适配服务待定） | SC-033、SC-034、SC-062 | SEQ-033 | missing | 本期未核 | 本期未核 | 两个 ID 确定原轮，回包事件唯一键与重复乱序策略未核。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-11、inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-12、inputs/source-index.json#SRC-024 |
| API-013 | 智能填单的智能体调用 | 阿里百炼（主要候选） | SC-036 | SEQ-036 | partial | 候选调用使用 API Key；本期凭据归属、业务空间及授权范围未核。 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-用户补充确认-20261117.txt、inputs/raw/天网标准版-智能体补充确认-20261118.txt、inputs/raw/智能培育系统-智能体配置和通话分析确认-20261118.txt、inputs/source-index.json#SRC-027、memory/business-rules.json#BR-050、https://help.aliyun.com/zh/model-studio/obtain-the-app-id-and-workspace-id、https://help.aliyun.com/zh/model-studio/new-agent-application-api-reference、https://help.aliyun.com/zh/model-studio/synchronous-call-api-reference、https://help.aliyun.com/zh/model-studio/asynchronous-call-api-reference |
| API-014 | 自动通话分析的智能体调用 | 阿里百炼（主要候选） | SC-037 | SEQ-037 | partial | 候选调用使用 API Key；本期凭据归属、业务空间及授权范围未核。 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-用户补充确认-20261117.txt、inputs/raw/天网标准版-智能体补充确认-20261118.txt、inputs/raw/天网标准版-智能预测和通话标签边界补充确认-20261118.txt、inputs/raw/智能培育系统-智能体配置和通话分析确认-20261118.txt、inputs/source-index.json#SRC-027、memory/business-rules.json#BR-051、https://help.aliyun.com/zh/model-studio/obtain-the-app-id-and-workspace-id、https://help.aliyun.com/zh/model-studio/new-agent-application-api-reference、https://help.aliyun.com/zh/model-studio/synchronous-call-api-reference、https://help.aliyun.com/zh/model-studio/asynchronous-call-api-reference |
| API-015 | 提交外部下发并取得受理回执 | 配置选中的外部接收系统 | SC-065、SC-068 | SEQ-065 | missing | 本期未核 | 本期未核 | 原请求关联原下发记录；供应商重复处理约定未核。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-08、inputs/source-index.json#SRC-025 |
| API-016 | 核对外部下发原次结果与重试 | 配置选中的外部接收系统 | SC-065 | SEQ-065 | missing | 本期未核 | 本期未核 | 沿原次发起核对与符合条件的重试；原记录与业务键保持。 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-08、inputs/source-index.json#SRC-025 |
| API-017 | 核对门店实收事实来源 | 事实提供方待核 | SC-068 | — | missing | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-RTL/需求契约草案.json#REQ-TW-09、memory/business-rules.json#BR-089 |
| API-018 | 按能力配置独立智能体关联 | 智能培育系统 | SC-035 | — | not_required | 本租户管理员或有权管理目标租户的超管 | 不适用外部接口 | 由本方业务状态约束 | 不适用外部接口 | memory/business-rules.json#BR-049、inputs/raw/智能培育系统-智能体配置和通话分析确认-20261118.txt、https://help.aliyun.com/zh/model-studio/obtain-the-app-id-and-workspace-id |
| API-019 | 企微配置保存、承接选择与内部计时 | 智能培育系统 | SC-007、SC-030、SC-034、SC-039、SC-041 | — | not_required | 本方按角色及租户鉴权 | 不适用外部接口 | 由本方业务状态约束 | 不适用外部接口 | memory/business-rules.json、memory/business-rules.json#BR-054、inputs/raw/智能培育系统-企微接入配置确认-20261118.txt |
| API-020 | 同品牌移交、下载包与下发判定 | 智能培育系统 | SC-040、SC-061、SC-062、SC-063、SC-064、SC-066、SC-067、SC-074 | — | not_required | 本方按角色及租户鉴权 | 不适用外部接口 | 由本方业务状态约束 | 不适用外部接口 | memory/business-rules.json |
| API-021 | 普通配置、授权与内部作业 | 智能培育系统 | SC-001、SC-002、SC-003、SC-004、SC-006、SC-008、SC-010、SC-021、SC-022、SC-023、SC-024、SC-027、SC-071、SC-072、SC-073 | — | not_required | 本方按角色及租户鉴权 | 不适用外部接口 | 由本方业务状态约束 | 不适用外部接口 | memory/business-rules.json |
| API-022 | 接收外部系统推送的智能预测数据 | 智能培育系统预测数据接收服务（外部推送方待核） | SC-042 | SEQ-042 | missing | 本期未核 | 本期未核 | 本期未核 | 本期未核 | inputs/raw/天网标准版-智能预测和通话标签边界补充确认-20261118.txt、inputs/source-index.json#SRC-043、memory/business-rules.json#BR-055 |
| API-023 | 读取本租户AI 外呼任务目录与可用性 | AI 外呼任务的权威目录或项目适配服务，提供方待核 | SC-021、SC-023、SC-025 | SEQ-021、SEQ-023 | missing | 生产授权和租户归属校验待核 | 查询时限及状态有效期待核 | 查询为只读业务操作，接口行为待核 | 本期未核 | inputs/source-index.json#SRC-104、inputs/source-index.json#SRC-105、scenarios/SC-021.json、scenarios/SC-023.json、scenarios/SC-025.json |
| API-024 | 读取本租户预外呼任务目录与可用性 | 预外呼任务的权威目录或项目适配服务，提供方待核 | SC-021、SC-023、SC-026 | SEQ-021、SEQ-023 | missing | 生产授权和租户归属校验待核 | 查询时限及状态有效期待核 | 查询为只读业务操作，接口行为待核 | 本期未核 | inputs/source-index.json#SRC-104、inputs/source-index.json#SRC-105、scenarios/SC-021.json、scenarios/SC-023.json、scenarios/SC-026.json、inputs/interface-documents/AliCTI-推送设置.txt |

## 待处理缺口

- **API-001 · 接收天网来件并返回原次状态**：missing；调用方向及字段配置责任已确认。真实端点、鉴权、双方协商后的字段清单及回执待核。相同线索原键的新请求仍进入业务清洗。、原型参数 assignmentRuleId 表示来件明确指定的分配规则。新请求记录所用规则版本。外部实际字段键、可用版本策略及回执合同沿 ISSUE-002 核对。、已受理请求按租户、来源应用、请求标识复用原结果。合法的同源新请求仍执行本地同源在途检查，沿用原任务绑定。原型的天网和合作方 A 为示例来源。
- **API-002 · 取得外部历史证据**：missing；本系统按节点配置主动查询。未接入由智能培育系统判断并直接走配置分支；已调用时区分查到、查无和查询失败。实际服务、端点、鉴权、查询键、响应字段、时限及错误映射待核。、保留历史节点需要查询且来源已接入时，由智能培育系统主动查询。原型可从本次映射结果取来源线索编号或手机号。缺少所选值时保留失败原因，来源未接入时走本地分支。生产查询键、四类结果映射、鉴权和时限继续待核。
- **API-003 · 核对租户有效 AliCTI 接入**：missing；通用签名文档不能证明如何认定本期租户接入有效。需明确由本方配置验证还是外部核验，并补实际授权证据。
- **API-004 · 安排 AI 外呼并取得原次执行状态**：missing；供应商及版本未确定。要核对可用端点、批次／执行标识、状态和重复派发处理。、选定目标和核对可用性见 API-023。原型登记待 AI 外呼及已选目标。正式向目标任务提交、受理和实际执行的标识与状态映射仍待核。
- **API-005 · 接收 AI 外呼业务结果**：missing；需真实回包、重送／乱序、字段和话单归属证据。批次统计消费已有事实。
- **API-006 · 预外呼接听及双方接听事件**：partial；文档有软电话接听和事件类型 17。项目需核对实际订阅、接听事实的判定方式、推送标识与任务轮次映射。事件样例缺席或迟到不能直接判定结果。、历史事件类型 17 表示预测外呼双方接听。推送字段名可按设置调整，正式订阅、有效接听及原轮次映射用实际样例确认。任务目录、可用状态及正式派发待 API-024 和 ISSUE-003 核验。
- **API-007 · 人工外呼派发与调用响应**：partial；SDK 的响应不替代真实拨打证据。当前 SDK 版本、授权方式、原轮次及接收结果的映射待核。、历史 SDK 回调 code=0 表示调用返回成功。实际拨打仍按同次事件或话单确认。
- **API-008 · 人工外呼话单查询与本轮关联**：partial；历史文档的人工话单可筛选调用与话单标识。当前地区、租户权限、分页、最终话单到达与轮次映射待核。
- **API-009 · 预测外呼话单查询与本轮关联**：partial；历史文档有双方接通与坐席未接等状态。需核实际事件 uniqueId 与话单标识、坐席和任务轮次的归属，确认人工、预外呼和 AI 统计不会混计。、话单的 status=42 在历史文档表示坐席未接。任务状态推送的事件类型 42 属另一个字段口径，实际状态与映射待核。
- **API-010 · 核对选定坐席与线索的企微好友关系**：partial；官方汽车行业版候选能力按 ExternalUserId 查询联系人及跟进成员。本期实际应用类型、授权、坐席和线索身份映射、明确非好友的依据仍待核。、官方汽车行业版资料中，外部联系人详情使用 ExternalUserId 并可返回跟进成员，列表可为空或需要翻页。本项目从手机号定位外部联系人的映射、应用授权和明确非好友的判定凭证待核。
- **API-011 · 推送企微本轮移交包及重推**：missing；通用企微消息能力仅供参考，仍缺真实业务包、接收方权限、可区分的成功凭据和原轮重推合同。、腾讯云微搭页面仅提供通用企业微信开放服务参考，项目移交包的接收、重复推送、成功证据及双 ID 回包按实际接收应用核验。
- **API-012 · 接收企微进展与完成的双 ID 回包**：missing；缺回包协议、鉴权、有效完成标识和重送、迟到、乱序样例。提醒或下发判定消费此前已确认的事实。
- **API-013 · 智能填单的智能体调用**：partial；阿里云公开文档只作候选参考。实际应用类型、地域、业务空间、同步或异步方式、入参字段、输出字段和错误样例待核。未配置时走本方缺省分支，超时或结果不可用时人工可继续办理。、此次复核的新版智能体、Responses 同步及异步公开参考均注明适用华北 2（北京）。项目应用类型、地域及实际采用的调用方式随已选应用核验。
- **API-014 · 自动通话分析的智能体调用**：partial；阿里云公开文档只作候选参考。实际应用、授权范围、调用方式、业务字段和结果样例待核。未配置、超时或不可用时由智能培育系统展示缺省值；标签生成及与小结的处理由外部负责。、此次复核的新版智能体、Responses 同步及异步公开参考均注明适用华北 2（北京）。项目应用类型、地域及实际采用的调用方式随已选应用核验。
- **API-015 · 提交外部下发并取得受理回执**：missing；缺实际目标、端点、鉴权、字段和受理状态/回调证据。外部受理不代表门店实收。、本行对应 SC-065 的外部传输合同边界。SC-040 内部直发登记待下发，SC-074 内部单选确认，两项归 API-020。
- **API-016 · 核对外部下发原次结果与重试**：missing；是否有原次查询端点、如何补收回执、重试上限及状态码均待核。未知时不新开下发。、供应商原请求待核、明确失败和原次重试沿外部传输记录。
- **API-017 · 核对门店实收事实来源**：missing；来源、授权、时点和采集方式待核。最终可能消费内部事实。未确认需单独外部 API。、门店实收以独立实收凭证计数。模拟已下发、外部接口受理和门店实际接收分别记录。
- **API-022 · 接收外部系统推送的智能预测数据**：missing；外部负责预测处理，智能培育系统仅接收。实际推送方、接收端点、标识和数据字段、鉴权、回执、限流、超时及重送处理待核。
- **API-023 · 读取本租户AI 外呼任务目录与可用性**：missing；原型在配置界面读取当前租户的本地任务目录，并在保存时核对租户、品牌及动作类型。正式目录的权威来源、权限、状态含义、刷新及失败结果待核。、原型在执行目录暂不可读时可用同租户同品牌已绑定的目标快照登记模拟待外呼。已知目标不可用时保留原轮待处理。正式流程在状态待核时保留原轮。
- **API-024 · 读取本租户预外呼任务目录与可用性**：missing；原型在配置界面读取当前租户的本地任务目录，并在保存时核对租户、品牌及动作类型。正式目录的权威来源、权限、状态含义、刷新及失败结果待核。、原型在执行目录暂不可读时可用同租户同品牌已绑定的目标快照登记模拟待外呼。已知目标不可用时保留原轮待处理。正式流程在状态待核时保留原轮。、AliCTI 历史推送设置列出预测外呼任务状态事件类型 42。该候选事件的载荷、授权与可用状态映射待核，正式派发方式和回执需联调样例。
