# 项目记忆 — 当前迭代 2.1.0 首期预外呼评审原型

## 项目定位

- 项目名称：云培育中心
- 当前迭代：2.1.0 首期预外呼评审原型
- 需求版本：2.1.0
- 冻结基线：`ra-云培育中心-de8f3f6e742d1404` / `de8f3f6e742d1404997b2c6587a43169300325e3502140bd1befab3a5e2c98a0`
- 类型：无构建步骤的静态前端演示原型
- 入口：`index.html`

## 产品目标

在现有培育与预外呼流程上补齐重呼、线索承接、等待提醒和监控的业务规则。优先复用 AliCTI 后台和自建系统已有入口。

## 目标用户

- 运营人员
- 租户管理员
- 坐席及有权主管

## 核心页面列表

- `PAGE-2205` 预外呼任务：呼叫中心 / 云呼叫；场景 ["SC-210101", "SC-210107"]；时序 ["SEQ-210101", "SEQ-210107"]；功能 ["FUNC-210001", "FUNC-210007"]
- `PAGE-21011` 分配规则：业务&客户 / 培育与下发；场景 ["SC-210105"]；时序 ["SEQ-210105"]；功能 ["FUNC-210005"]
- `PAGE-2202` 坐席作业：坐席工作台 / 培育作业；场景 ["SC-210103", "SC-210110"]；时序 ["SEQ-210103", "SEQ-210110"]；功能 ["FUNC-210003", "FUNC-210008"]

## 核心用户路径

- `FLOW-210101` 先建立重呼策略，再处理同轮技术重呼：运营在 AliCTI 后台保存多组策略；自建系统保存任务其他设置后核对多组规则仍完整。 → 失败结果关联原轮后检查重复、频控和在途占用。 → 有据且可执行时形成唯一安排，受限或未知时记录原因。
- `FLOW-210102` 等待告警和任务坐席监控：供应商上报或提供可查询的通话、任务与坐席事实。 → 平台按来源、时效和权限核对。 → 单通等待达到有效阈值后生成告警，监控按来源呈现有效或待核状态。
- `FLOW-210103` 原轮结果转入后续培育和有权承接：使用原轮回访或业务结果，按下发优先确定续培资格。 → 合格线索沿原任务进入唯一新一轮。 → 按有据评分与已确认规则选择承接目标，分别记录选择、受理和实际接听。
- `FLOW-210104` 维护任务线路与人工换池：按授权维护首呼和重呼共用的任务号码池与固定优先级。 → 管理员遇故障时通过现有任务编辑手动换池，恢复后手动切回；换线沿用同号频控和在途依据。 → 按实际回读确认生效，未知结果保留待核。线路小时配额保留分析，本期延期。

## 主要数据对象

- 冻结基线未单列数据对象；按已冻结场景、字段与状态模型定位，不从功能名称反推对象。

## 交付方式

以本地静态 HTML 原型交付；业务流程图和时序交互图复用冻结基线中的自包含 HTML，并由原型交付导航统一打开。

## 上游假设与确认边界

保留上游假设的原文与状态；G3 接受风险不等于接口或业务假设已获验证。

- S7 评审稿。实际账号权限、接口和真实拨打待开发阶段联调。
- SC-210109 保留 G1 分析及 G2 决策依据，交付场景和故事已登记为首期延期。
- 付诸生产前需验证跨业务共用日限、真实客户接听事件、评分来源及下发回执等，详见问题台账。

## 范围

- In scope：["运营在 AliCTI 后台配置多组重呼。自建任务保存其他设置时保留已有规则。1 天和 3 天是排期目标，允许已排重呼顺延。", "同号共用跨业务日限。同次失败仅形成一次原轮重呼安排。", "客户实际接起满 60 秒且仍未接上坐席时提醒本租户主管。排队情况下采用已确认的时间近似口径。", "按原轮回访结论、下发结果及资格确定后续培育。按业务配置预评级，缺分走普通策略和兜底，已选任务组忙时等待原组。", "沿任务配置共用首呼和重呼线路，由运营手动换池、切回。普通监控复用班长监控的刷新方式。"]
- Out of scope：["自建系统多组重呼编辑入口及到期强制停拨", "等待提醒外部通知和自动干预通话", "秒挂自动判定、外部未转化自动识别和逐客精确选席", "按接通率自动调线、自动切换与切回、线路小时额度准入"]

## 未确认 open items 引用

- 见 `memory/open-items.md`；上游已接受风险保持原决策，不在原型 Loop 内静默改写。

## 目录结构

- `inputs/requirement-analysis/` — 已校验、只读的需求分析冻结基线
- `memory/requirement-analysis-baseline.json` — 原型侧追溯目录
- `memory/feature-list.md` — 功能事实视图
- `flowcharts/` — 从冻结图集发布的本地 HTML 交付页
- `pages/`、`js/`、`mock/` — 原型页面、交互与模拟数据

## 工作原则

- 业务事实只从冻结基线读取；范围、功能、规则或接口结论变化时回到需求分析 Loop 生成新基线。
- 原型 Loop 只补充展示、交互、Mock 和演示编排决策，并通过上游 ID 保持追溯。
- 不消费 LLM Wiki/query 正文，不沿来源引用回查知识库；新材料与事实缺口交还需求分析 Loop。

## 基础确认事实与上游状态

以下内容由冻结 project_facts 原样物化；字段中的假设、缺口或风险状态不因导入而升级。

| 事实类别 | 冻结记录 |
| --- | --- |
| 角色与职责 | {"description": "在 AliCTI 后台配置预测外呼的多组重呼规则", "name": "运营人员"} |
| 角色与职责 | {"description": "在现有入口配置预评级承接和任务号码池", "name": "租户管理员"} |
| 角色与职责 | {"description": "按角色权限确认后续跟进并查看班长监控", "name": "坐席及有权主管"} |
| 系统与责任边界 | {"description": "负责任务协同、线索分配、继续培育和班长监控", "name": "云培育中心"} |
| 系统与责任边界 | {"description": "提供预测外呼任务、多组原生重呼、拨号前风控及通话事实", "name": "AliCTI"} |
| 产品结构 | {"description": "任务配置、同轮重呼、号码池与人工换池", "name": "预外呼任务"} |
| 产品结构 | {"description": "业务预评级、兜底和进入下一轮的规则", "name": "业务分类与分配规则"} |
| 产品结构 | {"description": "客户等待提醒、任务和坐席状态", "name": "班长监控"} |
| 状态与转换 | 冻结基线未单列；不自行补写 |

## 完整冻结输入入口

路径相对于原型项目根目录。结构化事实约束实现，Markdown/HTML 用于对照确认与图集复用；本记忆摘要不替代这些入口。

| Entry | Role | Frozen Path |
| --- | --- | --- |
| business_rules | business_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/memory/business-rules.json |
| feature_list | product_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/memory/feature-list.json |
| feature_list_view | review_view | inputs/requirement-analysis/ra---de8f3f6e742d1404/outputs/feature-list.md |
| interface_index | external_dependency_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/interfaces/interface-index.json |
| interface_verification_matrix | review_view | inputs/requirement-analysis/ra---de8f3f6e742d1404/outputs/system-sequence-interface-verification-matrix.md |
| normalized_user_stories | business_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/memory/normalized-user-stories.json |
| open_items | risk_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/runtime/open-items.json |
| page_index | prototype_planning_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/planning/page-index.json |
| page_planning | review_view | inputs/requirement-analysis/ra---de8f3f6e742d1404/outputs/menu-and-page-planning-reference.md |
| page_structure_atlas | review_view | inputs/requirement-analysis/ra---de8f3f6e742d1404/outputs/page-structure-atlas.html |
| product_baseline | review_view | inputs/requirement-analysis/ra---de8f3f6e742d1404/outputs/product-structure-and-business-process-baseline.md |
| project_facts | business_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/memory/project-facts.json |
| scenario_index | business_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/scenario-index.json |
| sequence_index | interaction_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/sequence-index.json |
| traceability | trace_fact | inputs/requirement-analysis/ra---de8f3f6e742d1404/runtime/traceability.json |
| verification_report | verification_evidence | inputs/requirement-analysis/ra---de8f3f6e742d1404/runtime/verification-report.json |

## 场景与交互时序定位

S6/S7/S8 按相关 ID 读取下列冻结明细与图集，落实消息顺序、回调和异常分支；不是只发布图页。

| ID | Name | Scenario | Frozen Detail |
| --- | --- | --- | --- |
| SC-210101 | 保存按结果分组的重呼配置 | SC-210101 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210101.json |
| SC-210102 | 当前轮次失败后执行重呼或补导入 | SC-210102 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210102.json |
| SC-210103 | 客户等待超过阈值后产生告警 | SC-210103 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210103.json |
| SC-210104 | 按原轮业务结果接续培育 | SC-210104 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210104.json |
| SC-210105 | 配置评分条件与承接路径 | SC-210105 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210105.json |
| SC-210106 | 按评分选择本次预测承接目标 | SC-210106 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210106.json |
| SC-210107 | 保存首呼及重呼线路策略 | SC-210107 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210107.json |
| SC-210108 | 按已确认规则执行线路切换或降级 | SC-210108 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210108.json |
| SC-210110 | 查看本租户预测任务与坐席状态 | SC-210110 | inputs/requirement-analysis/ra---de8f3f6e742d1404/scenarios/SC-210110.json |
| SEQ-210101 | 保存按结果分组的重呼配置时序 | SC-210101 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210101.json |
| SEQ-210102 | 当前轮次失败后执行重呼或补导入时序 | SC-210102 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210102.json |
| SEQ-210103 | 客户等待超过阈值后产生告警时序 | SC-210103 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210103.json |
| SEQ-210104 | 按原轮业务结果接续培育时序 | SC-210104 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210104.json |
| SEQ-210105 | 配置评分条件与承接路径时序 | SC-210105 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210105.json |
| SEQ-210106 | 按评分选择本次预测承接目标时序 | SC-210106 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210106.json |
| SEQ-210107 | 保存首呼及重呼线路策略时序 | SC-210107 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210107.json |
| SEQ-210108 | 按已确认规则执行线路切换或降级时序 | SC-210108 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210108.json |
| SEQ-210109 | 在线路小时配额内准入呼叫时序 | SC-210109 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210109.json |
| SEQ-210110 | 查看本租户预测任务与坐席状态时序 | SC-210110 | inputs/requirement-analysis/ra---de8f3f6e742d1404/sequences/SEQ-210110.json |
