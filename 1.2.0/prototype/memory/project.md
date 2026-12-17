# 项目记忆 — 当前迭代 v1.2.0 品牌关联与线索流转原型

## 项目定位

- 项目名称：云外呼平台
- 当前迭代：v1.2.0 品牌关联与线索流转原型
- 需求版本：1.2.0
- 冻结基线：`ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-564ca68ff7b5d6c7` / `564ca68ff7b5d6c7b9845d5fd5f771eb4581dc8d08c2fb681ae282fd2571133a`
- 类型：无构建步骤的静态前端演示原型
- 入口：`index.html`

## 产品目标

接入品牌关联租户及同品牌总部与门店之间线索归属转交、多轮培育接续

## 目标用户

- 平台超级管理员
- 总部业务人员
- 门店业务人员

## 核心页面列表

- `PAGE-11201` 品牌档案：账号与租户 / 品牌档案；场景 ["SC-11201"]；时序 ["SEQ-11201"]；功能 ["FUNC-11201", "FUNC-11202"]
- `PAGE-11202` 租户管理：账号与租户 / 租户管理；场景 ["SC-11202"]；时序 ["SEQ-11202"]；功能 ["FUNC-11203"]
- `PAGE-11203` 线索管理：客户管理 / 线索管理；场景 ["SC-11206"]；时序 ["SEQ-11206"]；功能 ["FUNC-11207"]
- `PAGE-11204` 线索详情：独立入口；场景 ["SC-11203", "SC-11204", "SC-11205", "SC-11206"]；时序 ["SEQ-11203", "SEQ-11204", "SEQ-11205", "SEQ-11206"]；功能 ["FUNC-11204", "FUNC-11205", "FUNC-11206", "FUNC-11207"]

## 核心用户路径

- `FLOW-11201` 品牌资料维护与总部/门店租户接入：超管维护接入品牌资料（SC-11201） → 超管关联该品牌的总部与独立门店租户（SC-11202） → 确认每租户单品牌、每品牌单总部及多个独立门店 → 品牌及租户范围用于后续同品牌流转
- `FLOW-11202` 媒体线索经总部到门店并交回再分发（实例展开）：媒体线索由总部承接（接入协议待核） → 总部本轮选择并开展多方式培育（SC-11203） → 确认该线索不再呼叫后，总部分发同品牌门店（SC-11204） → 门店查看基本信息及历轮结果（SC-11206） → 门店本轮开展培育（SC-11203） → 需要重新分配时，先结束该条执行并交回总部（SC-11205） → 总部查看历轮结果并决定再次分发（SC-11206/SC-11204） → 接收门店沿用同条线索新增轮次继续培育（SC-11203）
- `FLOW-11203` 门店自有线索上交总部培育后再下发（实例展开）：门店持有自有线索 → 门店按本轮安排开展培育（SC-11203） → 结束该线索执行并确认不再呼叫后上交总部（SC-11205） → 总部查看线索基本信息及历轮结果（SC-11206） → 总部按需开展本轮多方式培育（SC-11203） → 结束该条执行并确认不再呼叫后再分给门店（SC-11204） → 门店查看历轮结果、沿用同条线索新增培育轮次（SC-11206/SC-11203）

## 主要数据对象

- 冻结基线未单列数据对象；按已冻结场景、字段与状态模型定位，不从功能名称反推对象。

## 交付方式

以本地静态 HTML 原型交付；业务流程图和时序交互图复用冻结基线中的自包含 HTML，并由原型交付导航统一打开。

## 上游假设与确认边界

保留上游假设的原文与状态；G3 接受风险不等于接口或业务假设已获验证。

- SRC207为本方品牌字段及逐步配置的产品方案，待G3整体评审。
- 执行侧真实关联/结束/保存/不再呼叫证明由研发联调补证；接口partial/missing保持。
- 前序v1.1.1正式批准已失效，当前模拟基底只作参考；实施前重新核对SRC208，不能把旧包当当前有效冻结。

## 范围

- In scope：["超管维护接入品牌资料", "超管关联品牌与总部门店租户", "当前负责租户开展一轮多方式培育", "总部向同品牌门店分发线索", "门店向同品牌总部上交线索", "接收方查看线索基本信息及历轮结果"]
- Out of scope：["门店直接转其他门店", "接收方额外确认接收", "本轮未包含跨租户录音共享", "上线前历史线索的补品牌、培育轮次初始化及迁移到新流转模型"]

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
| 角色与职责 | {"description": "超管在本平台登记维护品牌档案及租户品牌关联；已有线索租户禁止变品牌及总部/门店身份", "name": "平台超级管理员"} |
| 角色与职责 | {"description": "总部租户下培育、下发；租户管理员、运营人员及当前负责坐席均可转交", "name": "总部业务人员"} |
| 角色与职责 | {"description": "门店租户下培育、上交；租户管理员、运营人员及当前负责坐席均可转交", "name": "门店业务人员"} |
| 系统与责任边界 | {"description": "本方品牌关联、归属与历轮结果可见边界", "name": "云外呼平台"} |
| 系统与责任边界 | {"description": "本期需要的线索/执行/结果接续能力待S4核验", "name": "AI执行侧"} |
| 系统与责任边界 | {"description": "预外呼与人工既有能力参照；真实单线索终止与接续契约待核", "name": "云呼叫执行侧"} |
| 产品结构 | {"description": "账号与租户 → 品牌档案", "name": "品牌档案"} |
| 产品结构 | {"description": "账号与租户 → 租户管理", "name": "租户管理"} |
| 产品结构 | {"description": "客户管理 → 线索管理", "name": "线索管理"} |
| 产品结构 | {"description": "由线索管理进入详情及业务弹层", "name": "线索详情"} |
| 状态与转换 | {"id": "STATE-11201", "name": "线索责任租户", "notes": ["转交前须结束该条执行且确认不再呼叫；失败/未知状态不得冒充成功。"], "states": ["总部负责", "门店负责"], "transitions": ["满足转交条件并总部下发成功：总部负责→门店负责", "满足转交条件并门店上交成功：门店负责→总部负责"]} |
| 状态与转换 | {"id": "STATE-11202", "name": "历轮查看范围", "states": ["当前接收身份：基本信息及历轮结果", "已转出身份：仅转出前已经发生的历史结果"], "transitions": ["转交成功：源租户进入转出历史范围，目标成为当前接收身份", "同条线索再次转入：新增培育轮次，当前方可看此前历轮"]} |
| 状态与转换 | {"id": "STATE-11203", "name": "同条线索执行段衔接", "notes": ["为产品状态表达，不冒充生产接口状态枚举；真实字段与事件顺序待核。"], "states": ["人员可发起下一段", "本段执行中", "执行结束待保存结果", "本段结果已保存", "失败或状态待核"], "transitions": ["人员选择启动：可发起→执行中", "取得明确结束结论：执行中→结束待保存", "保存成功：结束待保存→结果已保存", "上一段结束且结果保存：允许人员另次启动下一方式"]} |

## 完整冻结输入入口

路径相对于原型项目根目录。结构化事实约束实现，Markdown/HTML 用于对照确认与图集复用；本记忆摘要不替代这些入口。

| Entry | Role | Frozen Path |
| --- | --- | --- |
| business_rules | business_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/memory/business-rules.json |
| business_scenario_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/business-scenario-atlas.html |
| feature_list | product_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/memory/feature-list.json |
| feature_list_view | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/feature-list.md |
| interaction_sequence_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/interaction-sequence-atlas.html |
| interface_index | external_dependency_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/interfaces/interface-index.json |
| interface_verification_matrix | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/system-sequence-interface-verification-matrix.md |
| normalized_user_stories | business_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/memory/normalized-user-stories.json |
| open_items | risk_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/runtime/open-items.json |
| page_index | prototype_planning_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/planning/page-index.json |
| page_planning | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/menu-and-page-planning-reference.md |
| page_structure_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/page-structure-atlas.html |
| product_baseline | review_view | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/outputs/product-structure-and-business-process-baseline.md |
| project_facts | business_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/memory/project-facts.json |
| scenario_index | business_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/scenario-index.json |
| sequence_index | interaction_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/sequence-index.json |
| traceability | trace_fact | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/runtime/traceability.json |
| verification_report | verification_evidence | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/runtime/verification-report.json |

## 场景与交互时序定位

S6/S7/S8 按相关 ID 读取下列冻结明细与图集，落实消息顺序、回调和异常分支；不是只发布图页。

| ID | Name | Scenario | Frozen Detail |
| --- | --- | --- | --- |
| SC-11201 | 超管维护接入品牌资料 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11201.json |
| SC-11202 | 超管关联品牌与总部门店租户 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11202.json |
| SC-11203 | 当前负责租户开展一轮多方式培育 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11203.json |
| SC-11204 | 总部向同品牌门店分发线索 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11204.json |
| SC-11205 | 门店向同品牌总部上交线索 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11205.json |
| SC-11206 | 接收方查看线索基本信息及历轮结果 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/scenarios/SC-11206.json |
| SEQ-11201 | 超管维护接入品牌资料时序 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11201.json |
| SEQ-11202 | 超管关联品牌与总部门店租户时序 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11202.json |
| SEQ-11203 | 当前负责租户逐次启动并完成培育执行段时序 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11203.json |
| SEQ-11204 | 总部向同品牌门店下发线索时序 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11204.json |
| SEQ-11205 | 门店向同品牌总部上交线索时序 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11205.json |
| SEQ-11206 | 按当前或已转出身份查看线索接续资料时序 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---564ca68ff7b5d6c7/sequences/SEQ-11206.json |
