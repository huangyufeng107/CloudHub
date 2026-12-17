# D联络云 2.0.0 评审原型项目记忆

## 当前评审原型增量（2026-11-26）

- 取消 e3sPlus 账号关联。账号管理和「我的工作信息」不再展示该字段，原型不再读取或写入该关联；租户成员的企微员工号仍可按原权限维护，坐席关联和登录不变。旧值与审计记录不迁移、不删除。下方原基线的相反口径仅作历史追溯，本次不改冻结档案。

## 项目定位

- 项目名称：D联络云 2.0.0
- 需求版本：2.0.0
- 类型：无构建步骤的静态前端演示原型
- 入口：`index.html`

## 产品目标

展示留资与培育线索接入、坐席分配、外呼回访、结果交接和结案流程。

## 目标用户

- 超级管理员
- 租户总部管理员
- 租户总部运营
- 租户门店管理员
- 租户门店运营

## 核心页面列表

- `PAGE-2003` 账号管理：系统管理 / 组织与权限；场景 ["SC-21001"]；时序 ["SEQ-21001"]；功能 ["FUNC-21001", "FUNC-21002", "FUNC-21003", "FUNC-21004", "FUNC-21005", "FUNC-21006", "FUNC-21007", "FUNC-21015"]
- `PAGE-2210` 坐席管理：呼叫中心 / 坐席资源；场景 ["SC-21002", "SC-21004", "SC-21005", "SC-21006"]；时序 ["SEQ-21002", "SEQ-21004", "SEQ-21005", "SEQ-21006"]；功能 ["FUNC-21008", "FUNC-21011", "FUNC-21014", "FUNC-21012", "FUNC-21013", "FUNC-21015"]
- `PAGE-21001` 排班管理：呼叫中心 / 坐席资源；场景 ["SC-21002", "SC-21003", "SC-21006"]；时序 ["SEQ-21002", "SEQ-21003", "SEQ-21006"]；功能 ["FUNC-21008", "FUNC-21009", "FUNC-21010", "FUNC-21015"]
- `PAGE-21002` 我的工作信息（顶栏抽屉）：独立入口；场景 ["SC-21001", "SC-21002", "SC-21003", "SC-21004", "SC-21005", "SC-21006"]；时序 ["SEQ-21001", "SEQ-21002", "SEQ-21003", "SEQ-21004", "SEQ-21005", "SEQ-21006"]；功能 ["FUNC-21001", "FUNC-21008", "FUNC-21011", "FUNC-21014", "FUNC-21015"]
- `PAGE-2226` 业务名单：业务&客户 / 客户维护；场景 ["SC-21004", "SC-21006", "SC-21007", "SC-21009", "SC-21018", "SC-21023"]；时序 ["SEQ-21004", "SEQ-21006", "SEQ-21007", "SEQ-21009", "SEQ-21018", "SEQ-21023"]；功能 ["FUNC-21016", "FUNC-21017", "FUNC-21018", "FUNC-21014", "FUNC-21015", "FUNC-21035", "FUNC-21036", "FUNC-21037", "FUNC-21041"]
- `PAGE-2227` 业务记录详情：独立入口；场景 ["SC-21006", "SC-21007", "SC-21008", "SC-21009", "SC-21013", "SC-21014", "SC-21015"]；时序 ["SEQ-21006", "SEQ-21007", "SEQ-21008", "SEQ-21009", "SEQ-21013", "SEQ-21014", "SEQ-21015"]；功能 ["FUNC-21015", "FUNC-21019", "FUNC-21016", "FUNC-21017", "FUNC-21018", "FUNC-21020", "FUNC-21021", "FUNC-21029", "FUNC-21030", "FUNC-21032", "FUNC-21033"]
- `PAGE-2202` 坐席作业：坐席工作台；场景 ["SC-21004", "SC-21006", "SC-21007", "SC-21008", "SC-21009", "SC-21011", "SC-21012", "SC-21013", "SC-21014", "SC-21015"]；时序 ["SEQ-21004", "SEQ-21006", "SEQ-21007", "SEQ-21008", "SEQ-21009", "SEQ-21011", "SEQ-21012", "SEQ-21013", "SEQ-21014", "SEQ-21015"]；功能 ["FUNC-21014", "FUNC-21019", "FUNC-21015", "FUNC-21025", "FUNC-21026", "FUNC-21027", "FUNC-21028", "FUNC-21018", "FUNC-21029", "FUNC-21030", "FUNC-21031", "FUNC-21032", "FUNC-21033"]
- `PAGE-2006` 业务分类：业务&客户 / 业务管理；场景 ["SC-21037"]；时序 ["SEQ-21037"]；功能 ["FUNC-21210", "FUNC-21211", "FUNC-21212", "FUNC-21213"]
- `PAGE-2204` 导入批次：业务&客户 / 客户维护；场景 ["SC-21038"]；时序 ["SEQ-21038"]；功能 ["FUNC-21249", "FUNC-21250"]
- `PAGE-21007` 基础数据字典：系统管理；场景 ["SC-21039"]；时序 ["SEQ-21039"]；功能 ["FUNC-21214", "FUNC-21215", "FUNC-21216", "FUNC-21217", "FUNC-21218", "FUNC-21219", "FUNC-21220", "FUNC-21221"]

## 核心用户路径

- `FLOW-21001` 沿用身份与成员外部关联维护：沿2.0验证当前账号、租户成员及对象范围。 → 按本租户/本人/明确授权范围进入所需新增能力场景。 → 维护外部身份时定位准确成员，分别修改或清空两类可选关联。 → 核对同租户各字段唯一性，明确保存结果并留痕。 → 其他租户关联和既有电话身份保持原事实；查询类需求进入相应排班或配额场景。
- `FLOW-21002` 固定班次安排与新任务资格读取：有权人员按月份和准确坐席读取班次或明确未配置。 → 历史日期仅查看，今天和未来日期可选择固定早/中/晚班或休息。 → 保存安排并核对明确结果，失败或未知不假报成功。 → 后续新任务分派按生效条件读取当日班次和时段。 → 排班不改变账号启停或电话实时状态，已有事项仍按原资格办理。
- `FLOW-21003` 配额配置、结果查询与未配置衔接：读取准确坐席的M/m、当日真实计数及配置状态。 → 新旧坐席按排班、配额分别识别明确未配置；仅该能力沿原规则，已配的另一能力仍生效。 → 管理员填写或修改合法M/m，校验正整数及m≤M。 → 明确保存成功后，后续新增承接使用新值，N/C不清零。 → 已生效配额不可清空；查询分别展示配置、当日N/C及派生量，未知数据不当作0。
- `FLOW-21004` 新增承接与既有事项继续的日计量：原业务核验准确事项、坐席、身份和资源资格。 → 先区分新请求与已有明确结果核对；对新请求按能力识别缺配，不把未知当未配。 → 新承接按已配班次和已配额度分别判断；已配额度R=0时暂停新增并显示缺口，R>0时按当前班次和作业资格核验人工指派；仅对应明确未配能力沿原规则。 → 有效承接成功计N；既有事项当日实际开始继续时计C，按同事项同席同日去重。 → 更新T/R/G/O，旧事项满额仍可继续并显示超量。 → 北京时间切日保留事项和历史，只有当天实际办理事实才进入当天继续量。
- `FLOW-21005` 合法撤回转派与同日回转的双方计量：先区分新撤回/转派请求与既有成功事实核对；新请求核当前资格，既有事实按原准确上下文归账。 → 判断目标是否已有同日有效计数：有则保留N/C；无或已退则引用新增承接资格检查。 → 原变更明确成功后，原席仅当日新增且该席未实际办理时退N/T。 → 目标承接成功后按已确定分类计入或保持；已办理转出与完成不退量。 → 失败、未知和重复事实不提前或重复调整，核对双方结果。 → 在原业务视图和配额结果中反馈变化，不新增计数调整按钮或台账页。
- `FLOW-21006` 线索导入、接入回执与培育任务生成：核可信来源、授权租户及同次来件。按留资线索及培育线索适用的自定义导入模板校验原键、字段和上游是否需要培育。 → 在同次实时请求返回接入结果。同次重送复用原接入结果。保留分类、来源及有据原留资关联。 → 首次有效的需培育来件生成一条培育任务，任务保留原分类、来源及原键。 → 有据回流按所属租户及 hclueid 核对下次回访任务。唯一命中合并可覆盖的有效非空字段。无在途新建任务 ID，多候选或未知保留待核。
- `FLOW-21007` 话后回访、原事项接续和最终结果归口：由实际拨打或接听的有权坐席保存本轮回访结果。 → 真实通话及重拨收尾且结果正式保存后，完成本轮归档。 → 保存结果为休眠未购时，任务保持下次回访并进入独立主管审核分支，沿 FLOW-21008 判断任务完成状态。 → 需继续时优先保存客户约定时间，常规由原跟进人接续。按当前任务的已完成轮次计数。 → 取得是否下发为是且明确归口后，按实际来源原键交回对应业务系统。归口不明或交接未确认时保留待核，接收系统按其规则实际下发。 → 取得是否下发为否后按当前线索结案归档。上游再次导入的培育线索按 SC-21017 回流处理，原事项的下次计划仍由原跟进人接续。
- `FLOW-21008` 休眠未购主管审核与回流在途衔接：实际办理人保存休眠未购回访，记录原结果及回访快照。任务进入待主管审核，当前任务状态为下次回访。 → 有权主管查看准确的本次待审任务和回访依据，提交本次通过或驳回。同次结果未知时按原审核上下文核对。 → 有据通过后，任务转已完成；未通过仍为下次回访，沿可核原事项计划继续。缺下次回访时间时的处理方式待核。 → 已完成线索的新回流按当前实际任务状态匹配。休眠未购待审或驳回时处于下次回访，仍可纳入本租户在途候选。已完成任务按历史追溯。 → 审核和回流相遇时，按准确同次对象和当前状态复核。回流合并按已确认的线索字段写入范围办理，审核、任务状态及历史各自有据。
- `FLOW-21010` 人工指派及待分配任务处理：需要坐席承接的新任务保留在原待分配队列，展示对应的等待或待核原因。 → 有权管理员从原任务分配入口核对同租户候选坐席的班次、作业资格、上线模式和剩余日量，条件满足后选定坐席并提交。 → 人工外呼指派成功后进入坐席本人待办并按规则记新增。预外呼仍以坐席实际接听为有效承接。 → 无人可接、额度不足或依据待核时保留原任务和入队事实。已受理、已经进入电话执行或结果未知时沿原次核对。 → 待分配任务在候选可用后仍由有权管理员手动指派，读取和刷新不产生承接或日量。
- `FLOW-21011` 当前培育任务的回访计次与下次计划：实际办理人正式保存和归档本轮回访。当前任务累计一次已完成轮次，同轮去重。 → 按已确认回访结果衔接原事项计划和主管审核。继续办理优先保留客户约定并由原跟进人接续。 → 跨日、同任务回流合并与合法原任务转派保留计数。新任务以新任务 ID 独立统计。
- `FLOW-21015` 导入接入结果与培育任务去向追溯：实际批量导入建立一个内部批次并登记来件，逐条实时来件按原编号留档。已证同次重送核原记录。 → 按适用二级分类和导入模板完成接入校验，记录当前接入结果，沿原约定返回接入回执。 → 接入结果待核取得明确依据后，在原来件更新接入结果及对应统计项。保持批次归属及来件总数。 → 有效需培育来件沿原场景新建或合并培育任务。合并到在途任务沿原跟进人。按分配结果更新原明细和去向统计，尚未分配时如实展示。 → 有权管理员按来源、二级分类和时间查批次或实时来件，分别核对接入及去向汇总，逐条追溯任务。
- `FLOW-21018` 一级分类维护与二级归属核对：按授权目录查看一级分类及所选分类下的二级业务。 → 按有权操作新增、编辑或删除一级分类。保存时检查名称，删除时核实有无二级分类。 → 重新读取一级分类及其二级归属。改名沿原标识，线索仍按实际二级分类接入。
- `FLOW-21019` 基础数据字典维护和引用保护：在授权东风日产租户进入品牌字典，选择原字典类型，查询字典项及引用。 → 按权限维护单条字典项，或在适用类型预览并确认批量导入。需要导出时沿原范围办理。 → 保存及读回按原编码定位。已有引用时提示停用或替换，停用后保留历史记录。

## 主要数据对象

- 冻结基线未单列数据对象；按已冻结场景、字段与状态模型定位，不从功能名称反推对象。

## 交付方式

以本地静态 HTML 原型交付；业务流程图和时序交互图复用冻结基线中的自包含 HTML，并由原型交付导航统一打开。

## 上游假设与确认边界

保留上游假设的原文与状态；G3 接受风险不等于接口或业务假设已获验证。

- 未新增原型侧业务假设；业务事实以存档参考和现行项目需求为准。

## 范围

- In scope：["继承2.0身份、组织与现有生产角色", "坐席与准确成员关系及本人电话能力", "云呼叫维护e3sPlus与企微员工号关联", "全部云呼叫坐席的月排班能力细化", "全部云呼叫坐席的两个任务接收量配置项细化", "独立当前日量查询及已知原操作只读核对", "既有新增承接的资格评估与最终控制", "可信新增/继续/撤回/转派事实的日计量处理", "按上游业务系统导入的留资与培育数据接入，保留来源身份与有据关联", "人工和预外呼互斥作业及本人待办", "实际办理者回访提交、原事项计划及原跟进人接续", "是否下发状态与按来源交接或结案", "同手机号多条留资的防骚扰衔接", "培育线索首次生成任务，跟进完成后回流按适用在途匹配结果合并或新建", "休眠未购主管审核分支，审核结论决定任务已完成或下次回访", "当前培育任务按正式完成轮次计次", "客户明确约定优先，合法转派沿用同一任务", "需培育的首次有效来件直接生成一条培育任务。新任务保留原分类、来源及原键。", "当前培育任务按正式完成轮次计次，客户约定优先，原事项由原跟进人接续。", "2.1.0 的 AI 外呼黑名单沿用原 AI 黑名单分组、号码、批量操作及电声平台同步。天润平台配置、同步及解除待核不进入 AI 外呼黑名单。", "业务分类的一级分类栏去掉数量统计。按当前品牌目录或旧租户目录查询、创建、编辑和删除一级分类。租户管理员在有权目录查询、创建、编辑和删除。超管在授权范围内查看并编辑已有一级分类。删除前确认当前目录下无关联二级分类，停用的二级分类也计入检查。历史快照沿原记录读取。", "在「系统管理 → 基础数据字典」迁入 DCC 原有 21 类字典及字典项的查看与维护，按字典类型承载原导入导出能力。仅在东风日产品牌的授权租户开放，同品牌租户共用该字典。租户管理员按原操作维护。授权超管可查看和编辑已有字典项。", "导入批次分别读取接入结果和任务去向，同次重送沿原来件记录。", "留资线索使用 clueid，培育线索使用 hclueid。两类原键均按对应二级分类的导入字段配置解析。", "需要培育的新来件按人工外呼进入原待分配队列，有权管理员核对本租户班次、作业资格和日量之后手动指派。"]
- Out of scope：["另建账号体系或预设账号迁移", "新增第六种坐席生产角色", "额外AliCti工号映射", "自动生成班表、电话并发改造", "本轮自定义班次及班次定义维护", "上游留资归并、筛选和转培育的规则与执行", "接收业务系统的实际下发规则及下发执行；本方只定义是否下发并交接结果", "2.1.0 取消流转模板及其路由、节点推进和策略绑定入口。"]

## 未确认 open items 引用

- 见 `memory/open-items.md`；上游已接受风险保持原决策，不在原型 Loop 内静默改写。

## 目录结构

- `inputs/requirement-analysis/` — 保留范围内的需求分析归档参考
- `memory/feature-list.md` — 功能事实视图
- `pages/`、`js/`、`mock/` — 原型页面、交互与模拟数据

## 工作原则

- 业务背景参考归档需求资料；范围、功能、规则或接口结论变化时回到需求分析 Loop 生成新基线。
- 原型 Loop 只补充展示、交互、Mock 和演示编排决策，并通过上游 ID 保持追溯。
- 不消费 LLM Wiki/query 正文，不沿来源引用回查知识库；新材料与事实缺口交还需求分析 Loop。

## 基础确认事实与上游状态

见归档需求中的产品结构、角色和状态模型。

| 事实类别 | 记录 |
| --- | --- |
| 角色与职责 | {"basis": "inherited_v200", "description": "沿2.0有权平台范围管理；不因此代替租户坐席作业。", "name": "超级管理员", "source_refs": ["inputs/source-index.json#SRC-21006", "inputs/source-index.json#SRC-21008"]} |
| 角色与职责 | {"basis": "inherited_v200", "description": "本总部租户内按现有权限管理成员与坐席资源。", "name": "租户总部管理员", "source_refs": ["inputs/source-index.json#SRC-21006", "inputs/source-index.json#SRC-21008"]} |
| 角色与职责 | {"basis": "inherited_v200", "description": "本总部租户内按现有业务授权作业；电话能力另核本人坐席。", "name": "租户总部运营", "source_refs": ["inputs/source-index.json#SRC-21006", "inputs/source-index.json#SRC-21008"]} |
| 角色与职责 | {"basis": "inherited_v200", "description": "本门店租户内按现有权限管理成员与坐席资源。", "name": "租户门店管理员", "source_refs": ["inputs/source-index.json#SRC-21006", "inputs/source-index.json#SRC-21008"]} |
| 角色与职责 | {"basis": "inherited_v200", "description": "本门店租户内按现有业务授权作业；电话能力另核本人坐席。", "name": "租户门店运营", "source_refs": ["inputs/source-index.json#SRC-21006", "inputs/source-index.json#SRC-21008"]} |
| 系统与责任边界 | {"description": "品牌、租户、账号、成员角色、模块权和坐席关系的产品原型设计；尚未开发、无接口文档。流程中的目标行为均需开发实现。", "name": "D联络云2.0原型基础方案"} |
| 系统与责任边界 | {"description": "排班与接收量的参考来源；不是2.1独立账号源或正式接口证据。", "name": "DCC原型知识"} |
| 系统与责任边界 | {"description": "本轮只确认外部身份关联由云呼叫维护，具体接口能力未确认。", "name": "e3sPlus及企业微信"} |
| 系统与责任边界 | {"description": "统一作为对应业务数据的导入方。按实际线索来源、原键和已明确归口交接结果，由接收系统负责下发。来源映射和接口待核。", "name": "上游业务系统", "source_refs": ["inputs/source-index.json#SRC-21027", "inputs/source-index.json#SRC-21028"]} |
| 产品结构 | {"description": "租户成员的统一读取，以及e3sPlus/企微分别设置、换绑和清空。", "name": "成员外部身份"} |
| 产品结构 | {"description": "有权月查询和日期初排/改班；固定三班及休息，电话状态独立。", "name": "全体坐席排班"} |
| 产品结构 | {"description": "M/m查询、初配/修改及独立当日N/C/T/R/G/O查询。", "name": "坐席接收量"} |
| 产品结构 | {"description": "候选评估、最终控制、N/C事实处理及撤回/转派净量，原业务权限分别核验。", "name": "新增承接与日计量"} |
| 产品结构 | {"description": "只读核对已知原操作，业务结果、计量状态及当前视图分开。", "name": "共用原结果核对"} |
| 产品结构 | {"description": "一份规则的读取和保存；自动初派、等待重评估和原名单状态反馈。", "name": "租户全局分配"} |
| 产品结构 | {"description": "本任务已完成回访计次，保存客户约定和下次计划，由原跟进人接续。", "name": "培育任务跟进"} |
| 状态与转换 | {"name": "能力配置与读取状态", "states": ["加载中", "明确未配置", "已配置", "未知/待核", "明确失败", "无权", "无关联"], "transitions": ["可靠读取才确认已配或未配；未知不回退原规则。", "保存成功后按对应能力参与后续新增，不清零N/C。"]} |
| 状态与转换 | {"name": "同次操作结果", "states": ["处理中", "明确成功", "明确失败", "待核"], "transitions": ["核同次原操作不重执命令；结果展示仍核当前读取范围。", "业务成功与计量待核可以并存，原结果与当前值分开。"]} |
| 状态与转换 | {"name": "事项在坐席自然日的有效分类", "states": ["无有效量", "有效N", "有效C", "已合法退量"], "transitions": ["成功新增尚缺有效分类时记N；旧事项实际开始且无N/C才记C。", "同日回原席保留已有分类；已退量后新承接才重核再计N。", "未办理当日新增撤回/转派可退，已办理、C及完成不退。"]} |
| 状态与转换 | {"id": "STATE-21001", "name": "外呼作业方式", "states": ["人工外呼上线", "预外呼上线", "未上线"], "transitions": ["同一坐席仅能同时处于一种上线方式。", "人工分配成功出现本人待办，预外呼成功接听出现本人待办。"]} |
| 状态与转换 | {"id": "STATE-21002", "name": "线索最终处置", "states": ["未取得最终结果", "是否下发为是", "是否下发为否"], "transitions": ["是按原线索来源交接。", "否按当前线索结案归档。", "本轮回访归档及续办计划独立记录。"]} |
| 状态与转换 | {"id": "STATE-21003", "name": "培育任务处理结果", "source_refs": ["inputs/source-index.json#SRC-21027", "inputs/source-index.json#SRC-21028"], "states": ["待核身份和处理上下文", "首次已建任务", "回流已合并", "回流已新建", "明确失败", "结果待核"], "transitions": ["首次明确成功形成一条任务。", "跟进完成后回流，明确有适用在途合并，明确无适用在途新建。", "匹配或操作结果未知保持待核，按原上下文核对。"]} |
| 状态与转换 | {"id": "STATE-21004", "name": "休眠未购审核与任务状态", "source_refs": ["inputs/source-index.json#SRC-21033", "inputs/source-index.json#SRC-21036"], "states": ["待审", "审核通过", "审核未通过", "结果待核"], "transitions": ["待审及未通过时任务为下次回访。", "有据的审核通过使任务为已完成。", "结果待核沿原审核核对，原回访记录和已确认任务状态可追溯。"]} |
| 状态与转换 | {"id": "STATE-21005", "name": "任务分配处理", "source_refs": [], "states": ["待分配", "已受理安排", "已有效承接", "明确失败", "结果待核"], "transitions": ["普通来件建立待分配任务后由授权管理员指派。", "未见合格候选、已知满额或依据待核时保留原待分配任务。", "人工外呼指派成功后形成待办；预外呼实际接听后有效承接。", "提交结果未知时沿同次请求核对。"]} |

## 需求资料入口

路径相对于原型项目根目录。结构化事实约束实现，Markdown/HTML 用于对照确认与图集复用；本记忆摘要不替代这些入口。

| Entry | Role | Frozen Path |
| --- | --- | --- |
| business_rules | business_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/memory/business-rules.json |
| feature_list | product_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/memory/feature-list.json |
| feature_list_view | review_view | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/outputs/feature-list.md |
| interface_index | external_dependency_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/interfaces/interface-index.json |
| interface_verification_matrix | review_view | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/outputs/system-sequence-interface-verification-matrix.md |
| normalized_user_stories | business_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/memory/normalized-user-stories.json |
| open_items | risk_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/runtime/open-items.json |
| page_index | prototype_planning_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/planning/page-index.json |
| page_planning | review_view | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/outputs/menu-and-page-planning-reference.md |
| page_structure_atlas | review_view | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/outputs/page-structure-atlas.html |
| product_baseline | review_view | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/outputs/product-structure-and-business-process-baseline.md |
| project_facts | business_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/memory/project-facts.json |
| scenario_index | business_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/scenario-index.json |
| sequence_index | interaction_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/sequence-index.json |
| traceability | trace_fact | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/runtime/traceability.json |
| verification_report | verification_evidence ||

## 场景与交互时序定位

S6/S7/S8 按相关 ID 读取下列冻结明细与图集，落实消息顺序、回调和异常分支；不是只发布图页。

| ID | Name | Scenario | Frozen Detail |
| --- | --- | --- | --- |
| SC-21001 | 维护本租户成员的外部身份关联 | SC-21001 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21001.json |
| SC-21002 | 查看本人或有权坐席的月排班 | SC-21002 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21002.json |
| SC-21003 | 安排或调整坐席日期班次 | SC-21003 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21003.json |
| SC-21004 | 查看配额配置及当日任务量状态 | SC-21004 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21004.json |
| SC-21005 | 设置或调整坐席两项接收量 | SC-21005 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21005.json |
| SC-21006 | 现有坐席未配置时继续原有办理 | SC-21006 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21006.json |
| SC-21007 | 向坐席新增承接一项业务办理事项 | SC-21007 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21007.json |
| SC-21008 | 坐席继续办理既有事项及跨日续办 | SC-21008 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21008.json |
| SC-21009 | 撤回、转派及同日回转事项后的计量调整 | SC-21009 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21009.json |
| SC-21010 | 接收上游业务系统导入的留资与培育线索 | SC-21010 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21010.json |
| SC-21011 | 从本人待办发起人工外呼 | SC-21011 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21011.json |
| SC-21012 | 成功接听预外呼并承接事项 | SC-21012 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21012.json |
| SC-21013 | 提交并归档本轮回访结果 | SC-21013 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21013.json |
| SC-21014 | 按原事项计划由原跟进人接续 | SC-21014 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21014.json |
| SC-21015 | 按是否下发状态交回来源或结案 | SC-21015 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21015.json |
| SC-21016 | 控制同手机号多条留资的触达 | SC-21016 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21016.json |
| SC-21017 | 生成培育任务并衔接完成后回流 | SC-21017 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21017.json |
| SC-21018 | 主管审核休眠未购回访结果 | SC-21018 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21018.json |
| SC-21023 | 待分配任务的人工选择与资格核对 | SC-21023 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21023.json |
| SC-21037 | 管理业务一级分类 | SC-21037 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21037.json |
| SC-21038 | 核对导入批次及来件处理去向 | SC-21038 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21038.json |
| SC-21039 | 查看和维护基础数据字典 | SC-21039 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/scenarios/SC-21039.json |
| SEQ-21001 | 成员外部身份独立维护及原请求核对 | SC-21001 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21001.json |
| SEQ-21002 | 有权坐席月排班读取及缺配状态展示 | SC-21002 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21002.json |
| SEQ-21003 | 坐席日期班次保存与跨日原结果核对 | SC-21003 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21003.json |
| SEQ-21004 | 查看配额配置及当日任务量状态交互时序 | SC-21004 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21004.json |
| SEQ-21005 | 设置或调整坐席两项接收量交互时序 | SC-21005 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21005.json |
| SEQ-21006 | 现有坐席未配置时继续原有办理交互时序 | SC-21006 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21006.json |
| SEQ-21007 | 向坐席新增承接一项业务办理事项—交互时序 | SC-21007 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21007.json |
| SEQ-21008 | 坐席继续办理既有事项及跨日续办—交互时序 | SC-21008 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21008.json |
| SEQ-21009 | 撤回、转派及同日回转事项后的计量调整—交互时序 | SC-21009 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21009.json |
| SEQ-21010 | 接收上游业务系统导入的留资与培育线索时序 | SC-21010 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21010.json |
| SEQ-21011 | 全局分配进入本人待办并发起人工外呼时序 | SC-21011 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21011.json |
| SEQ-21012 | 预外呼候选安排、真实接听与本人待办时序 | SC-21012 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21012.json |
| SEQ-21013 | 提交并归档本轮回访结果—交互时序 | SC-21013 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21013.json |
| SEQ-21014 | 按原事项计划接续 | SC-21014 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21014.json |
| SEQ-21015 | 按是否下发状态交回来源或结案时序 | SC-21015 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21015.json |
| SEQ-21016 | 控制同手机号多条留资的触达时序 | SC-21016 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21016.json |
| SEQ-21017 | 有效来件生成任务与完成后回流 | SC-21017 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21017.json |
| SEQ-21018 | 主管审核休眠未购回访结果时序 | SC-21018 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21018.json |
| SEQ-21023 | 无可用坐席或满额任务等待与恢复分配时序 | SC-21023 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21023.json |
| SEQ-21037 | 一级业务分类查询和增删改 | SC-21037 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21037.json |
| SEQ-21038 | 导入批次分别核对接入结果和任务去向 | SC-21038 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21038.json |
| SEQ-21039 | 东风日产基础数据字典查询和维护 | SC-21039 | inputs/requirement-analysis/ra-d--2.0.0-025023bf208e5ddc/sequences/SEQ-21039.json |
