# 项目记忆 — 当前迭代 v1.2.0正式冻结基线接入与收尾

## 项目定位

- 项目名称：云外呼平台
- 当前迭代：v1.2.0正式冻结基线接入与收尾
- 需求版本：1.2.0
- 冻结基线：`ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-c84782225797ba92` / `c84782225797ba928b75f4854640cde7ff34d07d33f951bb0985cafc61f2c1ac`
- 类型：无构建步骤的静态前端演示原型
- 入口：`index.html`

## 产品目标

以品牌共用业务分类关联一个流转模板固定版本并展示节点说明，统一导入、分配、人工节点处理与监管；路径条件直接引用分类已有多选字段。线索为首个分类，保留总部与门店方向、意向门店锚定及无意向总部待指派。

## 目标用户

- 平台超级管理员
- 租户管理员
- 租户运营人员
- 当前负责坐席

## 核心页面列表

- `PAGE-11201` 品牌档案：账号与租户 / 品牌档案；场景 ["SC-11201"]；时序 ["SEQ-11201"]；功能 ["FUNC-11201", "FUNC-11202"]
- `PAGE-11202` 租户管理：账号与租户 / 租户管理；场景 ["SC-11202", "SC-11215"]；时序 ["SEQ-11202", "SEQ-11215"]；功能 ["FUNC-11203", "FUNC-11208"]
- `PAGE-11203` 业务数据：独立入口；场景 ["SC-11209", "SC-11210", "SC-11213", "SC-11214"]；时序 ["SEQ-11209", "SEQ-11210", "SEQ-11213", "SEQ-11214"]；功能 ["FUNC-11217", "FUNC-11207", "FUNC-11213", "FUNC-11214"]
- `PAGE-11204` 业务记录详情：独立入口；场景 ["SC-11203", "SC-11204", "SC-11205", "SC-11206", "SC-11210", "SC-11211", "SC-11213", "SC-11214"]；时序 ["SEQ-11203", "SEQ-11204", "SEQ-11205", "SEQ-11206", "SEQ-11210", "SEQ-11211", "SEQ-11213", "SEQ-11214"]；功能 ["FUNC-11205", "FUNC-11204", "FUNC-11206", "FUNC-11214", "FUNC-11215", "FUNC-11207"]
- `PAGE-11205` 业务分类：业务管理 / 业务分类；场景 ["SC-11207", "SC-11216"]；时序 ["SEQ-11207", "SEQ-11216"]；功能 ["FUNC-11209", "FUNC-11210", "FUNC-11218"]
- `PAGE-11206` 流转规则模板：业务管理 / 流转规则模板；场景 ["SC-11208"]；时序 ["SEQ-11208"]；功能 ["FUNC-11211", "FUNC-11212", "FUNC-11219", "FUNC-11220"]

## 核心用户路径

- `FLOW-11201` 品牌资料维护与总部/门店租户接入：超管维护本平台品牌档案（SC-11201） → 新建租户时品牌和总部/门店身份同次保存（SC-11215）；已有未关联租户按SC-11202首次关联 → 超管在原品牌—门店租户关联登记外部门店编码，品牌+编码唯一映射tenantId；不以同名匹配（SC-11202/SC-11215，SRC-224产品方案） → 允许逐步配置租户，满足单品牌及唯一总部；已有历史绑定后的品牌/身份不变，历史不初始化 → 实际总部下发复核当时有效意向及映射，唯一有效STORE才可定向；未配置/冲突/不可用时待核，不自动找其他店
- `FLOW-11202` 媒体线索经总部到门店并交回再分发（实例展开）：媒体线索由总部承接（接入协议待核），保留原意向门店编码/名称 → 总部本轮由人员选择并开展多方式培育（SC-11203） → 到总部下发节点后：有意向按品牌+门店编码唯一锚定；无意向同一总部记录待指派，HQ管理员选同品牌有效店同次确认；匹配异常待核（SC-11204） → 分别复核执行已结束且不再呼叫、目标/版本及权限，成功才切归属并新增轮次，不自动起呼；若所选edgeId配置条件，提交时必须明确MATCHED，否则留原节点并说明不匹配/待核原因，不借旧轮命中 → 门店查看基本信息及历轮结果，按需由人员主动培育（SC-11206/SC-11203） → 需要重新分配时，门店结束该条执行并交回同品牌唯一有效总部（SC-11205） → 总部沿用同条记录查看历轮，重新核当前意向/待指派/待核分支再确认下发，不默认回原门店（SC-11206/SC-11204） → 接收门店沿用同条线索新增轮次，下一处理仍由人发起
- `FLOW-11203` 门店自有线索上交总部培育后再下发（实例展开）：门店持有自有线索，保留其已有客户意向原值 → 门店按本轮安排由人员开展培育（SC-11203） → 结束该线索执行并确认不再呼叫后，上交本品牌唯一有效总部（SC-11205） → 总部查看基本信息及历轮结果，按需主动开展本轮培育（SC-11206/SC-11203） → 总部再下发时：有意向唯一锚定对应有效门店；无意向保持同条总部记录待指派，由HQ管理员选店同次确认；匹配异常待核，不任意改选（SC-11204） → 确认执行结束且不再呼叫及当次目标仍有效后，成功切归属并留意向/人工指派来源；若所选edgeId配置条件，提交时必须明确MATCHED，否则留原节点并说明不匹配/待核原因，不借旧轮命中 → 门店查看历轮结果，沿用同条线索新增轮次；人工指派不回填客户意向，不自动起呼
- `FLOW-11204` 品牌共享分类及流转模板配置：超管或本品牌ADMIN独立维护分类基础、编码与已有字段显示/必填；不指定单一标签来源，未配路由可保留分类（SC-11207） → 独立维护或复用模板保存版本：空节点逐个添加，稳定edgeId配置ALL/ANY及直接字段条件；条件编辑保留滚动及草稿（SC-11208） → 在业务分类列表独立打开路由配置，读取当前基础/字段版本及路由版本（SC-11216） → 仅选择一个模板保存版本，查看该版本的起始节点、节点职责/方式及后续路径条件说明，不把节点列表当线性流程 → 提交核品牌资格、基础/字段和路由版本；逐rule.fieldId核分类已有显示多选字段及optionId兼容，不按名称或首字段猜配 → 同次仅保存单模板路由及校验依据；保存不运行，未来新记录固定基础/逐字段定义、路由和单模板条件快照
- `FLOW-11205` 新业务数据按分类进入与人工节点办理：租户有权导入人员选择品牌共用分类和数据，按分类字段校验；线索保留已有意向门店编码及名称（SC-11209） → 以品牌+分类+编码查重，新记录固定配置/单模板版本及起始节点；重复不覆盖，旧数据保持旧模型 → 同一工作区定位台账或导入批次并查看有权详情；总部线索转交目标可为意向匹配、无意向待指派或异常待核（SC-11214） → 按当前分配节点安排本租户坐席/任务，不改变归属，不代替总部下发选店，不自动呼叫（SC-11210） → 人员在可处理节点主动选择并启动方式，结果按原段归档（SC-11211/SC-11203） → 平台先读取当前owner本轮latestEndedCall及每条rule.fieldId对应当前有效已保存值，按固定edgeId条件评估三态；多条MATCHED由人选，提交重核，不匹配/待核留节点；人员确认允许的后续节点；总部下发按意向/管理员同次指派/异常待核分支，门店上交仅唯一有效总部；分别核执行结束且不再呼叫（SC-11204/SC-11205） → 成功同次保存节点/归属/轮次与目标依据，未满足目标条件保持原记录；下一动作仍由人发起
- `FLOW-11207` 同一工作区的监管、业务与存量视角：登录人员进入统一工作区，按身份建立监管或租户业务范围（SC-11213/SC-11214） → 按有权品牌、租户、分类或导入批次查询同一台账 → 查询有权新记录和存量入口；失败、待核、待指派与真实空状态分别反馈，不复制待指派线索 → 选择记录后再次核详情权限，展示分类快照及有权意向来源/人工指派留痕；监管不代选店 → 当前接收方看基本及历轮结果，已转出方按截止裁剪，不泄露下游新目标或指派；存量仍原查询/处理（SC-11206）；有权当前详情展示各路径条件三态及依据版本，历史仍截止裁剪，不因条件配置扩大查看权（SC-11214）

## 主要数据对象

- 冻结基线未单列数据对象；按已冻结场景、字段与状态模型定位，不从功能名称反推对象。

## 交付方式

以本地静态 HTML 原型交付；业务流程图和时序交互图复用冻结基线中的自包含 HTML，并由原型交付导航统一打开。

## 上游假设与确认边界

保留上游假设的原文与状态；G3 接受风险不等于接口或业务假设已获验证。

- SRC207为本方品牌字段及逐步配置的产品方案，待G3整体评审。
- 执行侧真实关联/结束/保存/不再呼叫证明由研发联调补证；接口partial/missing保持。
- 前序v1.1.1正式批准已失效，当前模拟基底只作参考；实施前重新核对SRC208，不能把旧包当当前有效冻结。
- SRC233/234已明确取消备用和标签指定；版本、逐字段兼容与异常保护设计待当前整体评审，原接口补证及旧基底限制保留。
- 本轮仅规划新分类模板事实，不修改现有原型；需重新冻结后接入原型。
- SRC-223用户已确认目标规则并开始调整；SRC-224的映射维护、字段和并发方案为本方产品设计，须本轮G3整体评审，旧G3不沿用。
- SRC225/226/227已确认条件需求、组语义、取值范围及标签承载；SRC228为产品设计方案，新结果关联契约已由SRC229接受研发补证后继续设计，生产仍未验证，完整基线仍待G3。

## 范围

- In scope：["超管维护接入品牌资料", "超管关联品牌与总部门店租户", "当前负责租户开展一轮多方式培育", "总部向同品牌门店分发线索", "门店向同品牌总部上交线索", "接收方查看线索基本信息及历轮结果", "维护品牌共用业务分类基础资料、字段和取数接口配置", "创建或修改品牌共用流转规则模板", "按业务分类导入并定位业务数据", "租户内分配业务记录至坐席或任务", "人员按模板节点启动处理并确认推进", "超管按品牌租户分类监管业务数据", "业务人员在统一工作区查询及查看记录", "创建业务租户并同次关联品牌", "总部下发按意向门店编码定位同品牌门店租户，无意向时由总部管理员同次选店确认转交", "品牌与门店租户关联维护门店业务编码，匹配异常待核", "在模板后续路径配置通话终态及业务分类多选标签条件，条件组支持全部/任一满足", "每条条件直接引用分类已有已显示/启用多选字段及其稳定选项，彼此独立取当前有效保存值", "人员选择满足条件的允许路径，提交复核条件取值及既有门店目标/权限/执行准入", "从业务分类列表独立关联一个模板固定版本，显示节点说明并保存兼容配置", "独立只读查看流转模板详情及辅助历史配置", "删除无当前/历史分类、实例/批次及待核引用的模板，保同次核对和引用保护", "统一业务管理菜单，保导入与分配批次详情到业务数据路径；原分类元数据归东风日产、字段和取数接口整合原入口", "模板配置普通编辑局部更新、保滚动和草稿；临时关闭再开条件不丢配置"]
- Out of scope：["门店直接转其他门店", "接收方额外确认接收", "本轮未包含跨租户录音共享", "上线前历史线索的补品牌、培育轮次初始化及迁移到新流转模型", "按规则自动呼叫、自动节点推进", "存量自动接管/迁移/绑定模板", "独立模板发布、停用及任意实例模板跳转", "未经确认的非线索行业业务语义和新执行能力", "独立保存指派门店后再另次转交的新增操作", "自动更新客户意向或将多选跟进门店、计划到店文本当唯一转交目标", "独立标签字典或标签管理模块", "独立通用规则引擎、任意公式脚本或按条件自动推进/转交/起呼", "新增编辑分类时嵌合路由模板配置或借路由保存覆盖分类基础资料", "自动清空失效路由、改绑已有实例、独立路由发布/停用/删除", "备用模板、接续映射及主动切换备用机制（SRC233已撤销，旧历史只读保留）"]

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
| 角色与职责 | {"description": "管理本品牌共用分类模板；在本租户数据权限内导入、分配、处理、推进、转交。", "name": "租户管理员"} |
| 角色与职责 | {"description": "在当前负责租户有权业务范围内主动处理、推进、转交；配置共享不扩大数据范围。", "name": "租户运营人员"} |
| 角色与职责 | {"description": "对本人当前负责记录按资格主动处理、推进、转交。", "name": "当前负责坐席"} |
| 系统与责任边界 | {"description": "本方品牌关联、归属与历轮结果可见边界", "name": "云外呼平台"} |
| 系统与责任边界 | {"description": "已有处理方式的受理、结束及结果关联；本轮接口仍partial/missing，按SRC-221交研发补证。", "name": "AI执行侧"} |
| 系统与责任边界 | {"description": "预外呼与人工既有能力参照；真实单线索终止与接续契约待核", "name": "云呼叫执行侧"} |
| 产品结构 | {"description": "账号与租户 → 品牌档案（PAGE-11201，承接）", "name": "品牌档案"} |
| 产品结构 | {"description": "账号与租户 → 租户管理（PAGE-11202，含创建同次关联品牌P0）", "name": "租户管理"} |
| 产品结构 | {"description": "业务管理 → 业务分类（PAGE11205）：基础新增/编辑及字段配置；列表独立路由配置按钮进入专用抽屉，分别保存。", "name": "业务分类"} |
| 产品结构 | {"description": "业务管理 → 流转规则模板（PAGE-11206，节点及保存版本）", "name": "流转规则模板"} |
| 产品结构 | {"description": "业务管理 → 导入与分配（PAGE-11203），保批次查询、导入、租户内分配与导入详情；从批次详情查看业务数据，监管/业务视角各按权限。", "name": "导入与分配"} |
| 产品结构 | {"description": "从导入与分配批次详情的业务数据列表进入PAGE-11204，承载当前节点办理和有权历史；不是独立菜单。", "name": "业务记录详情"} |
| 状态与转换 | {"id": "STATE-11201", "name": "线索责任租户", "notes": ["转交前须结束该条执行且确认不再呼叫；失败/未知状态不得冒充成功。"], "states": ["总部负责", "门店负责"], "transitions": ["满足转交条件并总部下发成功：总部负责→门店负责", "满足转交条件并门店上交成功：门店负责→总部负责"]} |
| 状态与转换 | {"id": "STATE-11202", "name": "历轮查看范围", "states": ["当前接收身份：基本信息及历轮结果", "已转出身份：仅转出前已经发生的历史结果"], "transitions": ["转交成功：源租户进入转出历史范围，目标成为当前接收身份", "同条线索再次转入：新增培育轮次，当前方可看此前历轮"]} |
| 状态与转换 | {"id": "STATE-11203", "name": "同条线索执行段衔接", "notes": ["为产品状态表达，不冒充生产接口状态枚举；真实字段与事件顺序待核。"], "states": ["人员可发起下一段", "本段执行中", "执行结束待保存结果", "本段结果已保存", "失败或状态待核"], "transitions": ["人员选择启动：可发起→执行中", "取得明确结束结论：执行中→结束待保存", "保存成功：结束待保存→结果已保存", "上一段结束且结果保存：允许人员另次启动下一方式"]} |
| 状态与转换 | {"id": "STATE-11204", "name": "模板保存版本与实例绑定", "notes": ["实例不追随最新配置；不凭编辑保存自动运行，不新增发布生命周期。"], "states": ["编辑中未保存", "已保存可引用版本", "新记录已固定版本"], "transitions": ["创建/修改保存通过：产生可识别新版本", "新数据接收成功：固定分类配置版本、单一关联模板版本及起始节点"]} |
| 状态与转换 | {"id": "STATE-11205", "name": "人工节点办理", "notes": ["执行结束、结果保存、归属和节点状态分别表达。不同处理/转交准入按BR-11227，不能混为全局保存条件。"], "states": ["节点待人员办理", "本次处理已受理", "结果待保存", "可人工确认后续节点", "已推进", "办理结果待核", "流程结束"], "transitions": ["人员启动+准入通过：待办理→本次处理已受理", "实际结束及结果保存：供人员确认后续节点；不自动推进", "人员确认+节点与动作校验通过：同次保存后续节点及必要归属/轮次", "提交结果不明：办理待核，先核对同次结果"]} |
| 状态与转换 | {"id": "STATE-11207", "name": "总部线索目标门店", "notes": ["与坐席分配状态、处理状态分别表达；同记录不复制，无自动转交。"], "states": ["意向门店已定位", "待指派门店", "门店匹配待处理", "已成功转交"], "transitions": ["无意向且总部负责：显示待指派门店；管理员同次选店并确认转交成功才切换归属。", "已有意向经唯一有效映射：显示只读门店目标，人员确认转交成功才切换归属。", "意向有值但映射异常：待核；核对映射有效后恢复按意向锚定。"]} |
| 状态与转换 | {"id": "STATE-11208", "name": "路径条件求值", "notes": ["无条件边无附加门槛，仍须原准入；ALL/ANY按真实布尔及未知分别表达，不自动推进。"], "states": ["满足", "不满足", "待核"], "transitions": ["预览按固定规则及当前可核来源求值并说明", "人员确认时重新求值及校验全部原准入；符合才同次保存合法路径推进", "取值变化/不满足/待核保留当前节点并重读核对"]} |
| 状态与转换 | {"id": "STATE-11209", "name": "业务分类路由配置可用性", "notes": ["基础编辑和路由配置各自保存，旧记录保持原快照，无自动执行。"], "states": ["路由未配置", "路由配置有效", "路由需复核", "本次路由保存待核"], "transitions": ["创建分类：基础保存成功，路由可未配置", "独立配置并确认有效单一模板及兼容：未配置/需复核→有效，仅影响未来新记录", "基础字段变化导致既有路由不兼容：路由保留但需复核，停止未来新接收", "取消/失败/并发冲突不改变原路由，响应未知先核同次保存结果"]} |

## 完整冻结输入入口

路径相对于原型项目根目录。结构化事实约束实现，Markdown/HTML 用于对照确认与图集复用；本记忆摘要不替代这些入口。

| Entry | Role | Frozen Path |
| --- | --- | --- |
| business_rules | business_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/memory/business-rules.json |
| business_scenario_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/business-scenario-atlas.html |
| feature_list | product_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/memory/feature-list.json |
| feature_list_view | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/feature-list.md |
| interaction_sequence_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/interaction-sequence-atlas.html |
| interface_index | external_dependency_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/interfaces/interface-index.json |
| interface_verification_matrix | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/system-sequence-interface-verification-matrix.md |
| normalized_user_stories | business_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/memory/normalized-user-stories.json |
| open_items | risk_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/runtime/open-items.json |
| page_index | prototype_planning_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/planning/page-index.json |
| page_planning | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/menu-and-page-planning-reference.md |
| page_structure_atlas | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/page-structure-atlas.html |
| product_baseline | review_view | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/outputs/product-structure-and-business-process-baseline.md |
| project_facts | business_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/memory/project-facts.json |
| scenario_index | business_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/scenario-index.json |
| sequence_index | interaction_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/sequence-index.json |
| traceability | trace_fact | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/runtime/traceability.json |
| verification_report | verification_evidence | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/runtime/verification-report.json |

## 场景与交互时序定位

S6/S7/S8 按相关 ID 读取下列冻结明细与图集，落实消息顺序、回调和异常分支；不是只发布图页。

| ID | Name | Scenario | Frozen Detail |
| --- | --- | --- | --- |
| SC-11201 | 超管维护接入品牌资料 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11201.json |
| SC-11202 | 超管关联品牌与总部门店租户 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11202.json |
| SC-11203 | 当前负责租户开展一轮多方式培育 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11203.json |
| SC-11204 | 总部向同品牌门店分发线索 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11204.json |
| SC-11205 | 门店向同品牌总部上交线索 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11205.json |
| SC-11206 | 接收方查看线索基本信息及历轮结果 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11206.json |
| SC-11207 | 维护品牌共用业务分类基础资料及字段 | SC-11207 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11207.json |
| SC-11208 | 维护品牌共用流转规则模板及查看详情和受保护删除 | SC-11208 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11208.json |
| SC-11209 | 按业务分类导入并定位业务数据 | SC-11209 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11209.json |
| SC-11210 | 租户内分配业务记录至坐席或任务 | SC-11210 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11210.json |
| SC-11211 | 人员按模板节点启动处理并确认推进 | SC-11211 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11211.json |
| SC-11213 | 超管按品牌租户分类监管业务数据 | SC-11213 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11213.json |
| SC-11214 | 业务人员在统一工作区查询及查看记录 | SC-11214 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11214.json |
| SC-11215 | 创建业务租户并同次关联品牌 | SC-11215 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11215.json |
| SC-11216 | 独立配置业务分类路由模板 | SC-11216 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/scenarios/SC-11216.json |
| SEQ-11201 | 超管维护接入品牌资料时序 | SC-11201 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11201.json |
| SEQ-11202 | 超管关联品牌与总部门店租户时序 | SC-11202 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11202.json |
| SEQ-11203 | 当前负责租户逐次启动并完成培育执行段时序 | SC-11203 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11203.json |
| SEQ-11204 | 总部向同品牌门店下发线索时序 | SC-11204 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11204.json |
| SEQ-11205 | 门店向同品牌总部上交线索时序 | SC-11205 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11205.json |
| SEQ-11206 | 按当前或已转出身份查看线索接续资料时序 | SC-11206 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11206.json |
| SEQ-11207 | 维护品牌共用业务分类基础配置时序 | SC-11207 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11207.json |
| SEQ-11208 | 维护、查看与删除品牌共用流转规则模板时序 | SC-11208 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11208.json |
| SEQ-11209 | 按业务分类导入并定位业务数据时序 | SC-11209 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11209.json |
| SEQ-11210 | 租户内分配业务记录至坐席或任务时序 | SC-11210 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11210.json |
| SEQ-11211 | 人员按模板节点启动处理并确认推进时序 | SC-11211 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11211.json |
| SEQ-11213 | 超管按品牌租户分类监管业务数据时序 | SC-11213 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11213.json |
| SEQ-11214 | 业务人员在统一工作区查询及查看记录时序 | SC-11214 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11214.json |
| SEQ-11215 | 创建业务租户并同次关联品牌时序 | SC-11215 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11215.json |
| SEQ-11216 | 独立保存业务分类路由配置时序 | SC-11216 | inputs/requirement-analysis/ra---v1.2.0---c84782225797ba92/sequences/SEQ-11216.json |
