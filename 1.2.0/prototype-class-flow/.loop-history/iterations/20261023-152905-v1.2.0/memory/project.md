# 项目记忆 — 当前迭代 v1.2.0业务分类与主备模板流转

## 项目定位

- 项目名称：云外呼平台
- 当前迭代：v1.2.0业务分类与主备模板流转
- 需求版本：1.2.0
- 冻结基线：`ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-b56ec011a4f0eb64` / `b56ec011a4f0eb64b40686739906813ebd21b62477a00bf80340215ce5029e2a`
- 类型：无构建步骤的静态前端演示原型
- 入口：`index.html`

## 产品目标

以品牌共用业务分类关联主备用流转模板，统一业务数据导入、分配、人工节点处理与监管；线索为首个分类，保留总部↔门店既有规则。

## 目标用户

- 平台超级管理员
- 租户管理员
- 租户运营人员
- 当前负责坐席

## 核心页面列表

- `PAGE-11201` 品牌档案：账号与租户 / 品牌档案；场景 ["SC-11201"]；时序 ["SEQ-11201"]；功能 ["FUNC-11201", "FUNC-11202"]
- `PAGE-11202` 租户管理：账号与租户 / 租户管理；场景 ["SC-11202", "SC-11215"]；时序 ["SEQ-11202", "SEQ-11215"]；功能 ["FUNC-11203", "FUNC-11208"]
- `PAGE-11203` 业务数据：业务管理 / 业务数据；场景 ["SC-11209", "SC-11210", "SC-11213", "SC-11214"]；时序 ["SEQ-11209", "SEQ-11210", "SEQ-11213", "SEQ-11214"]；功能 ["FUNC-11217", "FUNC-11207", "FUNC-11213", "FUNC-11214"]
- `PAGE-11204` 业务记录详情：独立入口；场景 ["SC-11203", "SC-11204", "SC-11205", "SC-11206", "SC-11210", "SC-11211", "SC-11212", "SC-11213", "SC-11214"]；时序 ["SEQ-11203", "SEQ-11204", "SEQ-11205", "SEQ-11206", "SEQ-11210", "SEQ-11211", "SEQ-11212", "SEQ-11213", "SEQ-11214"]；功能 ["FUNC-11205", "FUNC-11204", "FUNC-11206", "FUNC-11214", "FUNC-11215", "FUNC-11216", "FUNC-11207"]
- `PAGE-11205` 业务分类：业务配置 / 业务分类；场景 ["SC-11207"]；时序 ["SEQ-11207"]；功能 ["FUNC-11209", "FUNC-11210"]
- `PAGE-11206` 流转规则模板：业务配置 / 流转规则模板；场景 ["SC-11208"]；时序 ["SEQ-11208"]；功能 ["FUNC-11211", "FUNC-11212"]

## 核心用户路径

- `FLOW-11201` 品牌资料维护与总部/门店租户接入：超管维护本平台品牌档案（SC-11201） → 新建租户时品牌和总部/门店身份同次保存（SC-11215）；已有未关联租户按SC-11202首次关联 → 允许逐步配置租户，成功关联满足单品牌及品牌内唯一总部；已有历史绑定后不变更 → 同品牌流转前校验有效唯一总部和目标租户资格；历史不初始化
- `FLOW-11202` 媒体线索经总部到门店并交回再分发（实例展开）：媒体线索由总部承接（接入协议待核） → 总部本轮选择并开展多方式培育（SC-11203） → 确认该线索不再呼叫后，总部分发同品牌门店（SC-11204） → 门店查看基本信息及历轮结果（SC-11206） → 门店本轮开展培育（SC-11203） → 需要重新分配时，先结束该条执行并交回总部（SC-11205） → 总部查看历轮结果并决定再次分发（SC-11206/SC-11204） → 接收门店沿用同条线索新增轮次继续培育（SC-11203）
- `FLOW-11203` 门店自有线索上交总部培育后再下发（实例展开）：门店持有自有线索 → 门店按本轮安排开展培育（SC-11203） → 结束该线索执行并确认不再呼叫后上交总部（SC-11205） → 总部查看线索基本信息及历轮结果（SC-11206） → 总部按需开展本轮多方式培育（SC-11203） → 结束该条执行并确认不再呼叫后再分给门店（SC-11204） → 门店查看历轮结果、沿用同条线索新增培育轮次（SC-11206/SC-11203）
- `FLOW-11204` 品牌共享分类及流转模板配置：超管或本品牌管理员创建/修改模板并保存新版本（SC-11208） → 配置节点职责、可选方式和允许的人工推进路径，校验线索合法方向 → 创建/修改本品牌业务分类，设置编码名称与字段配置（SC-11207） → 关联主模板版本及备用版本（如有），配置备用接续映射 → 保存通过校验的分类配置；后续新记录固定该版本，旧数据继续原模型
- `FLOW-11205` 新业务数据按分类进入与人工节点办理：租户有权导入人员选择品牌共用分类和数据，按分类字段校验（SC-11209） → 以品牌+分类+编码查重，新记录固定配置/主备版本及起始节点；重复不覆盖 → 同一工作区定位台账记录或导入批次并查看详情（SC-11214） → 按当前分配节点安排本租户坐席/任务，不改变归属且不自动开启呼叫（SC-11210） → 人员在可处理节点主动选择并启动方式；结果按原段归档（SC-11211/SC-11203） → 人员确认允许的后续节点；涉及转交时单独核对结束且不再呼叫 → 推进成功保存节点轨迹，转交同时保存归属及轮次；下一办理仍由人发起
- `FLOW-11206` 人员主动切换备用并从映射节点接续：当前负责租户管理员、运营或当前负责坐席查看记录及固定备用版本（SC-11214） → 根据业务需要主动发起备用切换，选择可用映射接续点并填写原因（SC-11212） → 平台复核当前主节点/归属/版本、无在途和无待核状态；无映射则拒绝 → 同次保存切换事件和备用节点，沿用记录与原历史；切换不直接转租户 → 有权人员另次启动备用节点的处理或确认后续节点（SC-11211）
- `FLOW-11207` 同一工作区的监管、业务与存量视角：登录人员进入统一业务数据工作区，按身份确定监管或租户业务权限范围（SC-11213/SC-11214） → 按有权品牌、租户、业务分类或导入批次筛选同一台账 → 平台查询有权新记录及存量入口；失败与真实空状态分别反馈 → 人员选择记录，平台重新核对详情资格，按分类及当时保存快照展示 → 当前接收方看基本信息及历轮结果，已转出方按截止裁剪（SC-11206）；存量继续原查询和原处理

## 主要数据对象

- 冻结基线未单列数据对象；按已冻结场景、字段与状态模型定位，不从功能名称反推对象。

## 交付方式

以本地静态 HTML 原型交付；业务流程图和时序交互图复用冻结基线中的自包含 HTML，并由原型交付导航统一打开。

## 上游假设与确认边界

保留上游假设的原文与状态；G3 接受风险不等于接口或业务假设已获验证。

- SRC207为本方品牌字段及逐步配置的产品方案，待G3整体评审。
- 执行侧真实关联/结束/保存/不再呼叫证明由研发联调补证；接口partial/missing保持。
- 前序v1.1.1正式批准已失效，当前模拟基底只作参考；实施前重新核对SRC208，不能把旧包当当前有效冻结。
- SRC-221已确认本轮主备基数、预配接续及节点/权限方案；SRC-222页面字段和状态待G3整体评审，不冒称用户逐字段确认。
- 本轮仅规划新分类模板事实，不修改现有原型；需重新冻结后接入原型。

## 范围

- In scope：["超管维护接入品牌资料", "超管关联品牌与总部门店租户", "当前负责租户开展一轮多方式培育", "总部向同品牌门店分发线索", "门店向同品牌总部上交线索", "接收方查看线索基本信息及历轮结果", "维护品牌共用业务分类及主备用模板关联", "创建或修改品牌共用流转规则模板", "按业务分类导入并定位业务数据", "租户内分配业务记录至坐席或任务", "人员按模板节点启动处理并确认推进", "人工切换关联备用模板并接续", "超管按品牌租户分类监管业务数据", "业务人员在统一工作区查询及查看记录", "创建业务租户并同次关联品牌"]
- Out of scope：["门店直接转其他门店", "接收方额外确认接收", "本轮未包含跨租户录音共享", "上线前历史线索的补品牌、培育轮次初始化及迁移到新流转模型", "按规则自动呼叫、自动节点推进或自动故障切备用", "存量自动接管/迁移/绑定模板", "独立模板发布、停用、删除及任意模板跳转", "未经确认的非线索行业业务语义和新执行能力"]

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
| 角色与职责 | {"description": "管理品牌档案/租户归属和管理范围内品牌共用分类模板；按管理范围监管业务数据，默认不代处理。", "name": "平台超级管理员"} |
| 角色与职责 | {"description": "管理本品牌共用分类模板；在本租户数据权限内导入、分配、处理、推进、转交与主动切备用。", "name": "租户管理员"} |
| 角色与职责 | {"description": "在当前负责租户有权业务范围内主动处理、推进、转交与切备用；配置共享不扩大数据范围。", "name": "租户运营人员"} |
| 角色与职责 | {"description": "对本人当前负责记录按资格主动处理、推进、转交与切备用。", "name": "当前负责坐席"} |
| 系统与责任边界 | {"description": "本方品牌关联、归属与历轮结果可见边界", "name": "云外呼平台"} |
| 系统与责任边界 | {"description": "已有处理方式的受理、结束及结果关联；本轮接口仍partial/missing，按SRC-221交研发补证。", "name": "AI执行侧"} |
| 系统与责任边界 | {"description": "预外呼与人工既有能力参照；真实单线索终止与接续契约待核", "name": "云呼叫执行侧"} |
| 产品结构 | {"description": "账号与租户 → 品牌档案（PAGE-11201，承接）", "name": "品牌档案"} |
| 产品结构 | {"description": "账号与租户 → 租户管理（PAGE-11202，含创建同次关联品牌P0）", "name": "租户管理"} |
| 产品结构 | {"description": "业务配置 → 业务分类（PAGE-11205，品牌共用字段与主备版本关联）", "name": "业务分类"} |
| 产品结构 | {"description": "业务配置 → 流转规则模板（PAGE-11206，节点及保存版本）", "name": "流转规则模板"} |
| 产品结构 | {"description": "业务管理 → 业务数据（PAGE-11203，统一台账、导入、分配及监管/业务视角）", "name": "业务数据"} |
| 产品结构 | {"description": "从业务数据进入PAGE-11204，承载节点办理与有权原历史；非独立菜单。", "name": "业务记录详情"} |
| 状态与转换 | {"id": "STATE-11201", "name": "线索责任租户", "notes": ["转交前须结束该条执行且确认不再呼叫；失败/未知状态不得冒充成功。"], "states": ["总部负责", "门店负责"], "transitions": ["满足转交条件并总部下发成功：总部负责→门店负责", "满足转交条件并门店上交成功：门店负责→总部负责"]} |
| 状态与转换 | {"id": "STATE-11202", "name": "历轮查看范围", "states": ["当前接收身份：基本信息及历轮结果", "已转出身份：仅转出前已经发生的历史结果"], "transitions": ["转交成功：源租户进入转出历史范围，目标成为当前接收身份", "同条线索再次转入：新增培育轮次，当前方可看此前历轮"]} |
| 状态与转换 | {"id": "STATE-11203", "name": "同条线索执行段衔接", "notes": ["为产品状态表达，不冒充生产接口状态枚举；真实字段与事件顺序待核。"], "states": ["人员可发起下一段", "本段执行中", "执行结束待保存结果", "本段结果已保存", "失败或状态待核"], "transitions": ["人员选择启动：可发起→执行中", "取得明确结束结论：执行中→结束待保存", "保存成功：结束待保存→结果已保存", "上一段结束且结果保存：允许人员另次启动下一方式"]} |
| 状态与转换 | {"id": "STATE-11204", "name": "模板保存版本与实例绑定", "notes": ["实例不追随最新配置；不凭编辑保存自动运行，不新增发布生命周期。"], "states": ["编辑中未保存", "已保存可引用版本", "新记录已固定版本"], "transitions": ["创建/修改保存通过：产生可识别新版本", "新数据接收成功：固定分类配置版本、主备模板版本及起始节点"]} |
| 状态与转换 | {"id": "STATE-11205", "name": "人工节点办理", "notes": ["执行结束、结果保存、归属和节点状态分别表达。不同处理/转交准入按BR-11227，不能混为全局保存条件。"], "states": ["节点待人员办理", "本次处理已受理", "结果待保存", "可人工确认后续节点", "已推进", "办理结果待核", "流程结束"], "transitions": ["人员启动+准入通过：待办理→本次处理已受理", "实际结束及结果保存：供人员确认后续节点；不自动推进", "人员确认+节点与动作校验通过：同次保存后续节点及必要归属/轮次", "提交结果不明：办理待核，先核对同次结果"]} |
| 状态与转换 | {"id": "STATE-11206", "name": "主动切换备用", "notes": ["主→关联备用；不自动回主。原节点执行段及历史不改写，切换本身不改变归属。"], "states": ["关联主模板运行", "备用切换待确认", "关联备用模板接续", "切换结果待核"], "transitions": ["当前负责方有权人员选择：主模板运行→待确认", "映射/资格/无在途等校验通过并保存：待确认→备用接续", "提交结果不明：切换待核，不重复生成切换"]} |

## 完整冻结输入入口

路径相对于原型项目根目录。结构化事实约束实现，Markdown/HTML 用于对照确认与图集复用；本记忆摘要不替代这些入口。

| Entry | Role | Frozen Path |
| --- | --- | --- |
| business_rules | business_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/memory/business-rules.json |
| business_scenario_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/business-scenario-atlas.html |
| feature_list | product_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/memory/feature-list.json |
| feature_list_view | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/feature-list.md |
| interaction_sequence_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/interaction-sequence-atlas.html |
| interface_index | external_dependency_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/interfaces/interface-index.json |
| interface_verification_matrix | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/system-sequence-interface-verification-matrix.md |
| normalized_user_stories | business_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/memory/normalized-user-stories.json |
| open_items | risk_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/runtime/open-items.json |
| page_index | prototype_planning_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/planning/page-index.json |
| page_planning | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/menu-and-page-planning-reference.md |
| page_structure_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/page-structure-atlas.html |
| product_baseline | review_view | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/outputs/product-structure-and-business-process-baseline.md |
| project_facts | business_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/memory/project-facts.json |
| scenario_index | business_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/scenario-index.json |
| sequence_index | interaction_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/sequence-index.json |
| traceability | trace_fact | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/runtime/traceability.json |
| verification_report | verification_evidence | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/runtime/verification-report.json |

## 场景与交互时序定位

S6/S7/S8 按相关 ID 读取下列冻结明细与图集，落实消息顺序、回调和异常分支；不是只发布图页。

| ID | Name | Scenario | Frozen Detail |
| --- | --- | --- | --- |
| SC-11201 | 超管维护接入品牌资料 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11201.json |
| SC-11202 | 超管关联品牌与总部门店租户 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11202.json |
| SC-11203 | 当前负责租户开展一轮多方式培育 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11203.json |
| SC-11204 | 总部向同品牌门店分发线索 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11204.json |
| SC-11205 | 门店向同品牌总部上交线索 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11205.json |
| SC-11206 | 接收方查看线索基本信息及历轮结果 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11206.json |
| SC-11207 | 维护品牌共用业务分类及主备用模板关联 | SC-11207 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11207.json |
| SC-11208 | 创建或修改品牌共用流转规则模板 | SC-11208 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11208.json |
| SC-11209 | 按业务分类导入并定位业务数据 | SC-11209 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11209.json |
| SC-11210 | 租户内分配业务记录至坐席或任务 | SC-11210 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11210.json |
| SC-11211 | 人员按模板节点启动处理并确认推进 | SC-11211 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11211.json |
| SC-11212 | 人工切换关联备用模板并接续 | SC-11212 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11212.json |
| SC-11213 | 超管按品牌租户分类监管业务数据 | SC-11213 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11213.json |
| SC-11214 | 业务人员在统一工作区查询及查看记录 | SC-11214 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11214.json |
| SC-11215 | 创建业务租户并同次关联品牌 | SC-11215 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/scenarios/SC-11215.json |
| SEQ-11201 | 超管维护接入品牌资料时序 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11201.json |
| SEQ-11202 | 超管关联品牌与总部门店租户时序 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11202.json |
| SEQ-11203 | 当前负责租户逐次启动并完成培育执行段时序 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11203.json |
| SEQ-11204 | 总部向同品牌门店下发线索时序 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11204.json |
| SEQ-11205 | 门店向同品牌总部上交线索时序 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11205.json |
| SEQ-11206 | 按当前或已转出身份查看线索接续资料时序 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11206.json |
| SEQ-11207 | 维护品牌共用业务分类及主备用模板关联时序 | SC-11207 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11207.json |
| SEQ-11208 | 创建或修改品牌共用流转规则模板时序 | SC-11208 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11208.json |
| SEQ-11209 | 按业务分类导入并定位业务数据时序 | SC-11209 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11209.json |
| SEQ-11210 | 租户内分配业务记录至坐席或任务时序 | SC-11210 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11210.json |
| SEQ-11211 | 人员按模板节点启动处理并确认推进时序 | SC-11211 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11211.json |
| SEQ-11212 | 人工切换关联备用模板并接续时序 | SC-11212 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11212.json |
| SEQ-11213 | 超管按品牌租户分类监管业务数据时序 | SC-11213 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11213.json |
| SEQ-11214 | 业务人员在统一工作区查询及查看记录时序 | SC-11214 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11214.json |
| SEQ-11215 | 创建业务租户并同次关联品牌时序 | SC-11215 | inputs/requirement-analysis/ra---v1.2.0---b56ec011a4f0eb64/sequences/SEQ-11215.json |
