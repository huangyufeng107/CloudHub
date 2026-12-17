# 项目变更记录

## 2026-10-23

- 创建项目基础框架。

## 2026-10-23 · step-01 · 业务台账与集中准入实现

- 新增 `mock/business-flow.js`：线索／活动分类、不可变模板保存版本、主备接续映射、CURRENT 起始的新记录及明确存量引用样本；身份只保存底座稳定引用。
- 新增 `js/components/business-flow-store.js`：集中配置、统一查询／详情、逐行导入和批次、责任分配、主动处理、原段事件／人工结果、节点推进、合法租户转交、预配备用切换与同次请求核对。固定分类／模板快照，独立节点执行／段／轮次，品牌＋分类＋编码去重；只有跨租户接续增加轮次。
- 所有预期业务拒绝返回结构化 failed；明确失败不留业务半状态，unknown 保留同次实际结果并阻断新办理，核对不重复执行。操作采用单次台账保存，配置／记录过期版本或指针拒绝。
- 启动要求前段实际结束且结果保存；转交要求实际结束且不再呼叫，不额外要求结果保存。资源引用 BrandLeadStore／AppState 资格，过滤加入即起呼或运行中任务；不调用真实执行系统。
- 结果事件精确关联原租户／轮次／模板节点／执行段，发生时间拒绝未来和早于启动；迟到事件归原段。新的人工结果提交仅当前负责租户本轮原人工段且具原坐席／管理员资格；已转出身份不能新提交，已提交的未知结果可核同次请求。
- 查询与详情同一投影：监管只读，当前身份按原资格办理，转出历史按实际发生时间与截止裁剪；历史不泄漏基本字段或当前指针，保留固定分类名称／编码名称及批次身份用于定位。转交详情另提供固定 `transferNext` 便于展示目标接续节点。
- `brand-lead-store.js` 仅增加只读新业务锁 hook，`binding()` 和内部 `validateBinding()` 都合并新记录／历轮发生情况；新业务状态不可可靠读取时 known=false，不放行品牌或身份变更，不跨台账双写。
- 持久态独立：底层命名空间存在时使用 `business-flow-ledger`，独立加载时使用完整 `alicti-v120-class-flow:business-flow-ledger`；不清旧存储，不接管存量模型。未写 index 接线或业务页面。
- 实施自查：三份 JS 语法检查及临时 VM 动作自查实际完成。独立 prototype-verifier／总控验证结论和证据由其记录；本条不声明阶段通过，不修改验证日志、熔断或工作流状态。

## 2026-10-23 · step-02 · 品牌共用分类与模板配置界面

- 新增 `js/pages/flow-configuration.js` 与 `assets/css/flow-configuration.css`，沿底座 PlatformUI 的页面、表格、表单和弹层风格；注册 `brand-business-categories` / `flow-templates` 两页与全局 `FlowConfiguration`，入口接线留step-03。
- 分类界面分别创建／修改保存版本，提供名称、稳定只读ID、业务编码名称、字段标识／名称／已有类型／必填／单选选项、主备用保存版本及主节点到备用节点的职责映射；无主可存未齐备配置、备用可空。新建通用分类仅使用租户内节点，既有线索分类类型保持稳定。
- 模板界面分别创建首版与修改追加版本，实际编辑节点名称、分配／处理／转交／结束类型、CURRENT／总部／门店职责、已有AI／预外呼／人工方式、转交目标、起始节点及允许后续路径；不以raw JSON作唯一编辑入口，不新增发布／停用／删除。
- 读取与提交均调用真实 BusinessFlowStore 的 envelope API及 `canConfigure`，携原版本和同次请求；失败保留填写，unknown锁定本次内容并先核对同次保存结果，取消仅在提交前结束，不绕过待核重办。
- 仅修改本步两个业务文件；没有修改index/nav/app、冻结事实或工作流状态。已执行JS语法检查；临时VM按合同形状完成两路由与编辑表单渲染自查。实际HTTP交互、1440／1920及权限／失败／待核的独立验证由prototype-verifier／总控采集并记录，本条不声明通过。

- step-02视觉修复：依据1440截图中的字段／主备／映射区块内容截断，将共用 `.fc-editor-body` 设为 `grid-auto-rows:max-content;align-content:start`，保持各section按内容高度排列并由body统一滚动；分类与模板编辑器共用此修复，未改业务逻辑。等待独立重拍确认。

## Step03 — 统一业务数据工作区与入口（2026-10-23）

- 实现owner：business_ui；本步仅记录实际构建，不替代独立prototype-verifier结论。
- 新增 `js/pages/business-flow.js`、`assets/css/business-flow.css`：同一Store台账的分类/品牌/受管租户/编码/当前与历史/批次查询，分类字段动态导入、CSV/TSV预览、逐行实际结果及批次定位，本租户合法坐席或任务分配，独立详情读取与有权历史展示。预览与实际导入成功分开；提交中锁表单，结果未知保留原请求并核对同次实际结果，读取失败不删除未知状态。
- 修改 `index.html`、`js/nav.js`、`js/app.js`：按身份资源→新Mock/Store→配置UI→工作区加载；注册business-records/business-record-detail与两个配置route，业务入口合并，显式legacy列表/批次/详情路由沿原资格。新增business.flow.view/regulate/configure专属资格，不扩大cloud.view；超管仅监管。
- `js/alicti-storage.js`仅变更隔离prefix至 `alicti-v120-class-flow:`；不读取、迁移或清理其他前缀。AppState租户业务保护只读查询新Store，有业务或无法可靠读取时阻止改账号关联。
- 本步详情提供重新鉴权的只读固定快照、历史与分配入口；完整节点办理由后续Step04接续，不提前开放。
- 构建自检：business-flow/app/nav/alicti-storage四份JS `node --check`通过；临时VM加载实际Mock/Store验证列表含两分类、详情字段及监管只读渲染，无undefined；临时证据位于 `/private/tmp/v120-class-flow-evidence/business-draft/`。浏览器与桌面证据由独立verifier接续。

## Step04 — 原段详情办理与主动模板接续（2026-10-23）

- 实现owner：business_ui；接续已独立核验的Step03，完整详情仅本步放行后启用。
- 更新 `js/pages/business-flow.js`，复用Step03局部CSS：按Store.permissions/reasons分别提供本租户分配、主动单方式启动、人工结果保存、人工同租户节点推进、合法总部↔门店转交、固定备用预配映射切换。方式和资源来自本租户既有资格；转交接续来自detail.transferNext；每次提交带原revision与唯一同次requestId，Store重新核权。
- 启动仅受理本次段；执行、实际结束与结果保存分别显示。Mock控件精确指定原轮次/原节点执行段，支持实际发生时间、自动结果事件及同事件重放；人工结果只可提交当前轮末段，保留填写内容。切换显示原新版本/节点、操作者、时间及原因，节点/租户/原段轨迹可读。
- 提交中与结果待核均锁表单，未知只核对原请求；读取核对失败保留待核入口，明确失败后另次人工确认才能使用新请求。各动作成功使列表缓存失效，返回时重新核当前/历史范围。
- 同步收紧监管存量展示：监管无原线索/批次业务按钮；点击存量引用留在新工作区只读说明，不进入旧BLS业务页面。读取范围待核与读取失败按实际错误类型分别反馈。
- 构建自检：`node --check js/pages/business-flow.js`通过；临时VM渲染自检通过。04实际跨租户、AI/人工、异步原段与备用路径及桌面证据由独立prototype-verifier接续。

## 2026-10-23 · step-05 · P0 与存量入口兼容

- 在本轮独立目录保留原租户创建的品牌／身份必填、管理资料与关联同次提交、原 token 复核、成功记录定位及刷新恢复代码；不重写 P0 保存链路。
- 品牌档案从新鲜台账读取；打开编辑／关联失败给明确反馈，关联／新业务范围待核时按只读处理，不把未知展示为未绑定并开放保存。租户管理渲染失败显示读取失败，不冒充空列表。
- 租户创建 ID 避让同时只读检查新业务台账的当前／历轮引用；读取异常拒绝继续创建，不重用孤立历史 ID。新记录对品牌／身份锁定由 step-01 的共享只读 hook 承担。
- 存量线索页面的详情、返回、查询、重置均使用 `legacy-brand-leads`／`legacy-brand-lead-detail`；旧批次的打开、分配筛选、查询、重置、返回均使用 `legacy-customer-tasks`，避免内部办理误跳新台账。旧注册别名保留供既有消费者使用。
- 存量批次列表的新增入口改为“按分类导入新数据”，导航统一 `business-records` 后打开已有分类导入弹层；既有存量批次分配和原处理保持。未扩大修改旧任务向导或新建另一套导入。
- 五份修改 JS 均执行语法检查通过；业务浏览器回归与 pass 结论交独立 prototype-verifier／总控记录。本条不声明阶段完成，不写验证日志或工作流。

## Step 06 · 冻结业务图集发布

- 使用官方publish-diagrams复用本轮冻结业务与时序HTML；保留几何、来源meta和语义属性，verify-derived通过。业务图浏览器观察包含多个可见节点及连线，1440/1920完整宽度。

## 2026-10-23 · step-07 · 冻结时序与关联系统交付

- 将 `related-systems/index.html` 由空壳填充为ready的可读本地HTML，列出既有入站业务系统、本方云外呼平台、AI执行侧及云呼叫执行侧四个唯一系统及数据／执行责任方向。
- 按冻结接口索引逐项呈现API-11201..11212：03／04／05保持partial，06／07／08／09保持missing，01／02／10／11／12保持not_required；明确全部production_verified=false，内部责任无需外部合同不代表后端生产事务已验证。
- 保留单条结束与不再呼叫、前段结束且结果保存、原段精确映射、既有回传范围、固定版本／备用接续、权限与存量边界及accepted_risk／open状态；Mock不升级真实合同或执行能力。
- 保留现有delivery-nav脚本与config/nav.json四核心交付配置，不作无必要修改；两图已由step-06官方适配器发布，未手改图页、来源或几何。本条仅记录实施，不写独立验证／阶段通过。

## 2026-10-23 · step-01 支持修复 · 配置待核请求刷新恢复

- 新增只读 `BusinessFlowStore.pendingConfigurationRequests(brandId?)`，按统一 envelope 返回当前有权配置且同次请求核对资格满足的 unknown 配置请求，只含请求编号、种类、品牌、时间和反馈。
- 每次读取复核超管／管理员角色、品牌配置范围及原请求资格；运营／坐席拒绝，越品牌过滤不返回。该接口不改变请求或业务状态、不重发保存，供配置页刷新后恢复核对入口。
- Store 语法检查通过；配置 UI 由其 owner 接入并交独立核验。

## 2026-10-23 · S8支持修复 · 未登录交付导航遮挡

- 修改 `assets/css/business-flow.css`：仅在body已有has-delivery-nav时，将直属auth-gateway顶部及最小高度扣除现有delivery-nav-height，避免未登录页面挡住四核心交付导航真实点击。保持原有弹层层级，不调整z-index或设备范围。
- 本条记录最小CSS修复；未登录四视图的实际点击回归由独立prototype-verifier／总控接续，不在本条声明核验通过。

## 2026-10-23 · step-02 回修 · 持久待核配置恢复

- 配置列表按当前有权品牌读取只读 `pendingConfigurationRequests(brandId)`，显示授权范围内持久unknown分类／模板保存请求，提供原请求ID的“核对同次保存结果”入口；刷新后不依赖原editor内存恢复。
- 列表核对前再次读取当前品牌授权待核请求；仅调用 `reconcile(requestId)`，不提交新save。明确成功／失败显示实际结论，unknown-pending仍保持待核列表；原编辑器内unknown核对按钮保留。读取失败不伪装空列表，跨品牌或失效资格不允许核对。
- 仅改Step02配置UI／CSS与本记录，Store只读方法由其owner单独实现；JS语法检查通过。实际刷新恢复与权限浏览器证据交独立verifier记录，不声明阶段通过。

## 2026-10-23 · S8支持修复 · 未登录交付框架遮挡

- 仅在 `assets/css/business-flow.css` 追加 `body.has-delivery-frame > .auth-gateway { visibility: hidden; }`：交付iframe打开时隐藏登录层，返回原型移除框架状态后恢复原登录界面；不改变登录态、不改z-index、不新增文件。
- 交付框架的实际未登录阅读／返回回归交独立prototype-verifier／总控；构建owner在本次指定修复后停止所有源码修改。

## 2026-10-23 · step-01 支持修复 · 职责路径与可选分类字段

- 模板保存增加 `(节点, 总部／门店身份)` 状态图校验：起点按其职责选择合法来源；普通边保持租户身份，转交边切换至目标身份，目标节点仍须匹配职责。每个合法可达状态均须有可达结束，声明节点均须有职责可达；CURRENT 起点分别核总部和门店，允许明确的 HQ-only 起点，不自动推进。
- 分类关联已保存主／备版本及新导入准入复核同一职责路径，防止既有不可用保存版本导致新记录进入死路；不改写已有版本或记录。
- 分类字段配置允许空数组，依据冻结 PAGE-11205 的 field_schema.required=false；已填写字段仍核编号／名称／类型及唯一性，无主模板仍可保存未齐备草稿。
- 冻结字段说明明确“方式调用时再核对所需联系字段”。处理启动与权限投影共用有效联系电话校验，复用既有号码控件语义（手机号或带区号固定电话，规范空格／连字符）；无联系字段的分类仍可保存／导入符合配置的记录，不可直接起呼。
- Store 语法检查及临时既有动作自查完成；独立验证结论仍由总控记录。本次仅最小修 Store 与变更日志，不推进阶段。

<!-- project-version-changes:start -->
## 当前项目版本变更（共用台账派生视图）

台账：/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/memory/project-versions.json

项目 alicti-c7a41f75 / 版本 v1.2.0 / 1.2.0

- CHANGE-11201-brand-tenant-lead-flow [analysis / accepted]: 启动v1.1.2品牌关联租户与同品牌租户线索流转需求分析；具体业务规则待澄清；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/inputs/raw/user-request-20261021.md
- CHANGE-11202-ownership-cultivation-loops [analysis / accepted]: SRC185用户确认一品牌多租户及每租户单品牌、线索归属转交，并给出媒体总部下发与门店自有线索上交总部再下发两条多轮培育链路；各段支持AI预外呼人工，门店重新提交方向保留待澄清；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11203-direction-timing-information [analysis / accepted]: SRC187至190：用户修正为门店只能交总部、接收方看基本信息及历轮结果；确认成功即切换及当前租户组合培育、超管维护品牌归属；最后修正一个品牌仅有一个租户，其与总部门店结构的准确含义待澄清，暂不确定拓扑；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11204-single-hq-topology [analysis / accepted]: SRC191用户澄清一个品牌仅有一个总部租户，另有多个独立门店租户；取代SRC189多总部数量回答及澄清SRC190短句；品牌仍多租户且每租户单品牌，超管维护等其余已确认规则保持；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11205-s3-handover-round-visibility [analysis / accepted]: SRC193在已确认六场景范围内细化业务规则：转交前结束该线索执行并确认不再呼叫、同条线索再入新增培育轮次且保留历轮、转出方仅看转出前历史；不改变S1目标或G1场景范围，真实停止及身份接口待核；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11206-s3-code-manual-start-roles [analysis / accepted]: SRC194在六场景内确认：每次由人员选择并启动下一跟进方式；线索按线索编码而非手机号识别；租户管理员、运营人员及当前负责坐席均可转交。细化S3业务规则及权限，不改变G1范围；编码命名空间、串并行及真实执行证明继续核对；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11207-s3-serial-brand-code [analysis / accepted]: SRC195确认同线索按顺序执行，上一方式结束并保存结果后由人员启动下一方式；同品牌线索编码跨媒体门店统一唯一。六场景不变，细化S3身份与串行规则；真实状态及回传接口继续S4核验；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11208-platform-ingress-existing-callback [analysis / accepted]: SRC201用户澄清由本方提供线索传入接口供外部调用，并确认保持既有回传、不新增各轮回传改造；S4拆清本方入站设计、既有出站兼容与执行侧精确关联/结束证明，未把本次答复当作G2风险批准，六场景及S3业务规则不变；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11209-brand-archive-tenant-lock [analysis / accepted]: SRC204用户确认本平台新增品牌档案由超管登记维护、已产生线索后禁止换品牌或总部/门店身份；细化既有SC11201/02保存校验，六场景及执行侧接口边界不变，回流S3同步并按真实G2接口指纹复用SRC203既有授权，不自动新增批准；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11210-no-legacy-initialization [analysis / accepted]: SRC205明确此前未纳入六场景的历史初始化不做，历史保留原有查询；细化本期时序适用数据边界与后续页面说明，不改变已确认S3步骤、六场景或G2接口事实；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11211-first-brand-binding [analysis / accepted]: SRC206确认存量无品牌租户可首次绑定，绑定后归属身份锁定；重核SC02及下游，六场景与接口事实不变；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11212-history-display-snapshot [analysis / accepted]: SRC208及只读页面复核补足历轮按当次保存快照展示的承接说明，当前字段变更不使既有结果失读；不新增字段生命周期功能；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11213-relabel-to-120 [analysis / accepted]: 用户明确版本号改为1.2.0；只重标活动版本与路径，7功能4页及业务规则不变，G3仍未批准；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.2/需求/分析工作区/runtime/change-impact.json
- CHANGE-11209-prototype-delivery-gate [product / accepted]: S8预检发现交付视图兼容门禁：将关联系统中的冻结页面结构图从本地iframe改为本地链接，保留四核心视图；重新建立实际验证轮次，既有业务范围与需求冻结输入不变。；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype/memory/change-log.md
- CHANGE-11210-p0-tenant-create-brand [product / accepted]: 用户明确要求修复两个P0：创建租户提交后记录可见与持久化、创建业务租户同时完成品牌及总部/门店关联；仅修复创建与关联衔接，原冻结输入保留，P1及模板不纳入。；影响 S6；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype/memory/change-log.md
- CHANGE-11211-p0-orphan-tenant-id [product / accepted]: 两个P0的旧数据兼容实测发现孤立品牌关联的tenantId被新建复用，需保留旧关联并避让已引用身份，修后重新验证。；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype/memory/change-log.md
- CHANGE-11212-business-class-template-planning [analysis / accepted]: 用户确认按业务分类驱动的统一业务数据管理、主备用流转模板及角色视角方向增量规划；分类与模板超管和管理员可管理、品牌内共用，节点由人员确认推进且主动启动，备用由有权人员主动切换；保留已完成P0和旧冻结快照。；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-11213-sequence-ack-order [analysis / accepted]: S8实际阅读发现SEQ11211启动受理反馈应先于条件性异步原段结果归档呈现；不改变业务范围或G2接口事实，重跑时序及下游核验。；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-prototype-class-flow-implementation [product / accepted]: 完成冻结1.2.0分类模板原型实施及集成修复，开启最终验证轮次；保留旧验证序列与失败证据，重新运行当前实现检查；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-unified-category-import-restoration [product / accepted]: 按用户明确纠正合并业务分类并承接原有字段和取数接口，恢复导入与分配批次到详情的数据路径；修正此前入口替换导致的能力遗漏，保留原流转与租户保护；影响 S6；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-business-menu-merge [product / accepted]: 按用户明确要求将业务管理与业务配置一级菜单合并为业务管理，仅调整导航分组、父级归属与面包屑，保留全部子功能和权限；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-template-editor [product / accepted]: 用户要求修正流转模板管理：明确新增编辑删除入口，新建和添加节点为空，完善引用保护与表单体验；只追加本地变更依据，冻结输入保持只读；影响 S6；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-home-load-recovery [product / accepted]: 修复工作台页面组件未就绪误显示无权且不恢复的框架缺陷；保留真实权限拒绝及已确认业务范围；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-static-asset-version [product / accepted]: 修复业务分类脚本资源版本落后于源码造成新路由未注册；按实际文件摘要版本化静态资源并验证旧缓存混用；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-regression-logic-fixes [product / accepted]: 用户全面逻辑回归发现人工段结束未保存后合法转交产生结果补录与接续死锁；修复原段结果权限和UI，保持既定转交准入及历史截止；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-template-detail-ux [product / accepted]: 用户要求模板详情替代查看版本并统一新增编辑详情节点方式字段呈现，保留固定版本与空白节点规则；影响 S7；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/prototype-class-flow/memory/change-log.md
- CHANGE-120-INTENDED-STORE [analysis / accepted]: 用户确认总部下发按线索意向门店锚定；无意向门店留总部待指派，由总部管理员处理；匹配异常单独待核；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-INTENDED-STORE-AC-AUDIT [analysis / accepted]: 同一增量补齐已展示人工指派留痕和设计来源；撤销此前未绑定最新事实的阶段通过，重新逐阶段核验；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-INTENDED-STORE-TRACE [analysis / accepted]: 一致性核验发现三个SC详情遗漏已在索引确认的US11202引用；仅修复追溯不改规则和范围，逐阶段复验；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-TRANSITION-CONDITIONS [analysis / accepted]: 用户选择继续修改方案，并新增模板路径流转条件：多状态与标签条件，已确认ALL/ANY及当前租户本轮最近结束通话取值；门店路由增量保留；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-CONDITIONS-RESULT-BOUNDARY [analysis / accepted]: 仅明确既有结果首次补录保护与标签复用的功能说明边界，不新增操作/字段类型/标签库，按最早说明归属S7重新核验；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
- CHANGE-120-CATEGORY-ROUTING-ACTION [analysis / accepted]: 用户要求业务分类路由模板配置成为列表独立业务操作，移出新增/编辑分类，需重新划分操作边界与验收；影响 ；来源 /Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.2.0/需求/分析工作区/runtime/change-impact.json
<!-- project-version-changes:end -->

## 2026-10-23 · step-08 · 品牌单一配置源与原批次接续

- CustomerBusiness 保留原 journal/scopes 来源，扩展品牌共用 brandScopes：分类和完整自定义字段由此唯一写入，旧 API 返回形状保留，新增 brands/brandScope/currentBrand/canManageBrand。明确原配置归东风日产，稳定 ID 映射，不按名称合并；不同来源同 ID 定义冲突拒绝覆盖。
- 分类保存保留 flowBinding 主备版本／接续映射与 configurationVersion；完整字段沿原八类结构、选项 ID/业务编码、接口依赖及取数校验。模板仍由独立 BFS 域维护，分类不再双写第二份 schema；CB 保存前调用纯模板关联校验。
- BFS 分类读取／导入由同一品牌 CB 快照投影，CAT-LEAD/CAT-ACTIVITY 规范到 lead/activity 查重。导入基础字段和客服跟进字段分开；新记录固定 importSchema、followupFields、fieldRefs 及主备，客服必填不提前变成导入必填。售后默认关联可用租户内模板；已有模板／记录快照不追改。
- 人工段新增 followupContext/formCatalog，严格原租户／段身份与当前资格，复用 CustomerFollowup/接口控件的完整验证与 callbackSnapshot，一次 BFS 台账保存 rich values 和 businessFieldSnapshot，不写第二份跟进 journal。缺失完整跟进定义的兼容旧样本只在新段启动时捕获独立表单，不改原 categorySnapshot。
- 恢复批次查询／详情：新批次持久保存名称、来源、分类／主备和逐行结果；旧 customer-task-batches、无批次索引的既有 BATCH-SAMPLE 记录、旧 BLS 品牌线索以稳定来源 key 只读投影，不复制记录或批次、不清理旧状态。重复导入批次按 rows.recordId 定位；接收方仅见有权子集，转出历史行不返回原始字段，跨租户批次私有元信息裁剪。
- assignMany 一次台账提交，逐行核全部资格、期望版本和共同资源；任一失败整次不落分配并返回逐行原因；unknown 请求记录 recordIds，所有后续办理和详情恢复核对均识别批量排他。没有新增批量推进／转交／备用。
- 引用检查纳入品牌当前 schema 和统一业务原段／快照，避免误删新分类引用的字段／接口；BusinessData 权限与真实取数仍沿原租户授权，未改其 journal 或提升维护权。
- 四份领域 JS 均完成语法检查；临时 VM 已实际核 CB 与 BFS 三分类同源、原状态批次引用可读取。后续独立浏览器业务验证由总控记录，本条不声明阶段通过。

## 2026-10-23 · step-09 · 完整业务分类品牌整合界面

- 原 `BusinessConfiguration` 作为唯一业务分类main，注册 `brand-business-categories`，分类／自定义字段／取数接口三个tab统一品牌selector；调用实际CustomerBusiness.brands、brandScope、canManageBrand和原完整catalog，不按代表tenant另建分类副本。
- 保留原完整categoryEditor、fieldEditor、interfaceEditor、填写预览、可复用字段、8类字段／选项业务编码／依赖与值域解释／必需来源补齐／预置Mapping保护、启停／使用位置／安全删除与草稿取消能力；仅对范围、列展示及绑定区域最小适配。
- 原分类编辑器内追加主备用保存版本与职责接续映射，所有修改进入同一个editor.values.flowBinding；唯一保存入口仍CustomerBusiness.save，一次提交fieldRefs与flowBinding，不向BFS第二次写分类。类别预览包含只读主备关联。
- FlowConfiguration移除独立简化品牌分类列表与注册，仅保留模板页面及flowBindingEditor／flowBindingSummary helper；模板版本、职责节点路径、响应／持久待核核对继续原能力。
- 超管第三tab嵌入原取数接口字典完整CRUD／引用／租户授权控件；管理员第三tab提供当前代表租户已授权接口的只读名称／能力／启停／可用状态和超管维护说明。未更改BusinessData实际授权或扩大角色权限。
- 仅更新step-09四个业务文件（两个页面JS与对应CSS）；nav/index和导入分配交step-10 owner。两JS语法检查通过，临时合同VM渲染完成；实际复杂字段／主备／字典及桌面布局由独立verifier核验，不在本记录声明通过。

## 2026-10-23 · step-08 后续定点修复 · 批次租户筛选准入

- queryBatches 对显式 tenantId 与统一业务查询执行同一授权检查：租户身份仅本租户，超管仅当前受管 tenantIds；越权返回 TENANT_DENIED，不把无权筛选伪装为空结果。
- 仅修该准入分支，其他来源／业务语义保持；Store 语法检查通过，独立复核交总控。

## Step10 — 恢复完整导入批次与分配、复用原人工跟进表单（2026-10-23）

- 实现owner：business_ui；经Step08领域独立通过后落盘，未改Step09四个配置文件及领域Store。
- `customer-tasks`恢复业务管理主菜单“导入与分配”，新旧批次以Store授权投影同页呈现，保留批次名/类型/方式/分配状态查询。旧实际客户批次仍原列表、待分配/已分配/全部、全选批量、单条重分配、坐席不可选原因、IVR及任务预留/回滚事务，不向旧执行helpers混入新记录。
- 新导入保留原批次名称、CSV/粘贴/示例、1MB/2000行、表头与字段检查交互；分类字段与固定模板来自唯一CustomerBusiness投影，编码及前导零保持字符串，同手机号不同码不合并。示例每行生成独立业务编码，旧样例不改；新导入只写BusinessFlowStore原ledger。成功/重复/错误预览与提交结果分开，提交后定位同名批次详情。
- 新模板批次按recordId引用显示实际有权记录；批量分配只调用Store.assignMany一次同次事务，提交原revision集合；支持单条重分配与unknown同次核对，不新增批量流转。业务数据列表为内部批次入口，记录详情沿用既有全部办理；嵌套页面与捕获批次上下文保留筛选/页签/滚动返回。
- 人工结果宽弹层复用CustomerFollowup.form/update/validate、原导入信息和接口控件；BFS.followupContext重建原段上下文，保存values只调用BFS.saveResult。CustomerFollowup.formContext与BusinessInterfaceField.interactive仅新增唯一BusinessFlow.updateFollowup handler并逐次严格核当前原段资格，保留所有原handler；BusinessStorePicker本身无handler白名单，无需修改。历史用已保存businessFieldSnapshot渲染，不查最新schema补历史。
- 修改文件：js/pages/customer-tasks.js、js/pages/business-flow.js、js/nav.js、js/app.js、index.html、assets/css/business-flow.css、js/components/customer-followup.js、js/components/business-interface-field.js。未写第二跟进journal，未新增依赖、文档或标注。
- 构建语法检查通过；实际DOM的命名导入/逐行结果/批量分配/原批次处理/详情往返及rich接口字段由独立prototype-verifier／总控接续核验。本条不声明浏览器或阶段通过。

- Step10旧URL兼容补正：无batchKey的`#business-records`书签及旧`brand-leads`外入口返回完整`customer-tasks`批次主界面；带batchKey的内部业务数据和精确记录详情保持。BusinessFlow无批次渲染亦委托原批次界面，避免旧ambient URL继续显示简化台账。两份JS语法检查通过；此后源码停止修改，交独立DOM复核。

## 2026-10-23 · step-08 后续定点修复 · 存量重复批次定位

- 模板批次的 rows.recordId 引用兼容精确解析既有 legacyRefs，并执行与存量详情相同的品牌／租户／角色鉴权，不把无 rounds 的存量引用误交给新记录 ACL。
- 全部重复或混合导入中可确证存量行保留实际 duplicate 结果与原 legacyRef 定位；不复制原记录、不补模板，批次行仍仅返回授权摘要。
- Store 语法检查通过，独立复核交总控；未改其他来源。

- Step10独立核验支持修复：记录详情打开时声明refreshOnClose，返回父批次保留捕获的筛选/滚动并重读Store；本租户旧CUSTOMER_TASK_BATCH即使仅本人可见亦复用原detail及原owned行裁剪，且显式核batch.tenantId与当前租户一致；批次业务数据行显式传batchKey，处理器按该源重新授权读取并捕获匹配的父批次上下文，刷新后不依赖CustomerTasks内存选择。两JS语法检查通过，后续源码停止修改并交实际DOM复测。

- Step10同批次比较最小修复：有batchKey时比较selectedBatchKey，否则比较原batchId与selectedBatch，避免legacy来源key和原id表达差异将同批重分配识别为换批，保留原筛选与分配页签。customer-tasks.js语法检查通过；此后停止源码修改。

## 2026-10-23 · step-08 后续定点修复 · 批次记录集合唯一

- projectBatch 在生成统计前统一按稳定 recordId 保留首个授权记录，覆盖所有来源；导入 rows 继续逐行保留成功／重复等实际结果。
- assignmentCounts、methodCounts 与批量选择基于唯一记录集合；旧来源 recordId 包含来源／批次／行 ID，旧多人同编码或同手机号仍各自保留，不按编码／手机号合并。
- Store 语法检查通过，临时 VM 针对“2 成功＋1 重复”和旧同码不同行实际复核；独立结论交总控。

## 2026-10-23 · step-08 后续定点修复 · 批次分配统计语义

- TEMPLATE 记录仅以真实 assignment 统计已分配；assignedAccountId 的导入者可见性引用不再误算为执行安排。LEGACY 继续原 assignment／坐席含义。
- 仅修批次 assigned／pending 统计，不改导入者可见性、归属或执行，methodCounts 保持原真实安排／段取值。Store 语法检查通过。

## 2026-10-23 · 导航合并为业务管理

- 经S7门禁许可，仅修改 `js/nav.js`：将一级“业务管理”和“业务配置”合为“业务管理”，子菜单依次为导入与分配、业务分类、流转规则模板。
- 同步旧business-categories、business-fields、business-data-dictionary内部route的parent及面包屑；page keys、permission、domain及业务代码保持原值。
- `node --check js/nav.js`通过；多角色导航与面包屑实际核验交总控，不在本条声明浏览器通过。

- 同次导航选中态补正：三个旧分类/字段/接口内部alias统一高亮“业务分类”，保留原坐席技能等选中判断，不改变路由权限。nav.js语法检查通过。

## 2026-10-23 · step-11 · 模板删除及全部版本引用保护

- 在S7授权边界内仅修改`js/components/business-flow-store.js`，新增`templateUsage(templateId)`及`deleteTemplate({templateId,brandId},options)`。查询和删除均核有权超管／本品牌管理员；删除再次核原版本、最新引用及可选使用情况指纹。
- 只读检查CustomerBusiness当前／已归档分类和原来源分类、BFS历史分类配置、全部记录快照／原节点／原执行段／切换历史、导入批次及尚待核请求的模板稳定ID，不限当前版本；读取或归属待核时拒绝。原因按引用类型汇总，其他租户记录不暴露业务编码／字段。成功历史保存请求不构成永久自引用。
- 删除复用原同次commit台账及成功／失败／未知结果；`deleteTemplate`纳入配置待核供超管核对，已提交未知删除在目标消失后仍可凭原请求核对。删除前重读相关品牌分类来源，旧原记录和分类不变；墓碑仅防默认售后模板在明确删除后自动补回。
- 模板已有未知办理时，同品牌其他有权人员编辑或删除亦先核原请求。显式空职责不再默认为CURRENT，旧调用未传职责的兼容逻辑保留；空节点由原保存校验拦截。
- `node --check js/components/business-flow-store.js`通过；实际浏览器／Store交互及引用覆盖结论交独立prototype-verifier，本条不声明阶段或浏览器通过。

- step-11独立核验定点修复：原分类改绑会丢失旧主备引用。经总控授权，在`customer-business.js`的原子save中加入可选`flowBindingHistory`，仅实际绑定变化时按权威previous分类追加原配置版本及旧绑定；界面提交的历史一律不采纳，重存同绑定不追加，后续编辑或分类归档保留权威历史。normalize／现有validator／brandCatalog随原分类同存同读，未另建台账；BFS的全部版本引用检查据此阻止改绑后误删，并区分当前和历史关联原因。两份JS语法检查通过，修复结论交独立复核。

## 2026-10-23 · DOMAIN-01 · 原人工段结果补录

- 独立领域回归发现：已结束未保存的人工段允许转交后，接收方受顺序保护无法启动，原租户又被当前归属检查挡住，形成死锁。经总控S7授权按D-008修复`business-flow-store.js`，转交仍只要求执行结束且不再呼叫。
- 沿用`followupContext`／`formCatalog`／`saveResult`精确原段合同，允许有效原租户管理员或原负责人工坐席补齐尚未保存的原MANUAL段；核同品牌、原租户／轮次／节点／模板关联、受理及结束时间、原固定formSchema、资源资格和有权转出记录。接收方、监管或其他人员不能代填；已保存段拒绝新请求改写，同次重试仍返回原办理结果。
- 补录仍沿原commit核pending／expectedRevision，只写原段与记录revision，不改变当前归属／节点／轮次；`followupContext`附原记录revision供表单提交。当前或转出历史投影新增最小`pendingManualResults`原段描述符及可办原因，不含当前接收方或转出后字段／节点资料。历史已保存结果继续依真实发生时间与转出截止过滤。
- `node --check js/components/business-flow-store.js`通过；原段补录、权限与当前流程解锁由总控独立核验，未在本条声明浏览器或阶段通过。

## 2026-10-23 · DOMAIN-02 · 真实存量来源参与重复导入核验

- 经DOMAIN-01独立通过后由总控授权继续修改同一Store。将原`batchSources`中的旧CustomerTasks批次／行和BrandLeadStore线索抽为共享只读来源；新导入以同品牌、canonical分类、业务编码同时核新记录、真实存量和静态旧ref，不按手机号合并，不复制旧实体、不初始化其模板。
- 重复行沿既有`legacy-row:批次:行`或`legacy-brand:品牌:编码`稳定来源引用，由原模型授权投影；真实来源与静态同实体ref不重复计数，不把旧名单中同编码但不同rowId合并。其他租户无权原记录只返回本次duplicate摘要，不带其recordId或字段；全重复批次仍保留行级实际计数可查询。
- 原无品牌旧批次沿D-003归东风日产，明确品牌保留；源读取、行身份或引用映射待核时拒绝按无重复放行。原归属／字段／旧批次字节不因查重改变。
- Store语法检查通过；隔离浏览器自查7项通过（真实旧线索跨租户与本源定位、静态重叠、旧批次混合／跨分类／同码不同行、原数据不变、坏源无半条）。证据位于临时目录`/private/tmp/v120-domain-audit-20261023/fixes-02-03-results.json`，独立结论交总控，不写入阶段结论。

## 2026-10-23 · DOMAIN-03 · 原段迟到结束事件不覆盖新安排

- 原段end事件只在首次未结束→结束且当前ownerTenant、轮次、nodeRun、nodeId、模板保存版本及最后执行段全部与原段精确匹配时，更新全局`r.execution`。迟到／重复end仍记原段事件，不清除其他租户或同租户后来新设的排队安排。
- Store语法检查通过；隔离浏览器自查3项通过（同租户同节点重复end不清queue、跨租户迟到end不清queue且不能推进、精确当前段首次end仍正确结束）。后续独立核验交总控，本条不声明阶段通过。

## Step12 — 模板明确操作与逐个空节点配置（2026-10-23）

- 实现owner：business_ui；step11独立核验通过并放行后，仅修改flow-configuration.js及其CSS，统一分类flowBinding helper合同保持。
- 模板列表明确“新增模板 / 编辑 / 查看版本 / 删除”，去除按节点数组顺序画成单一路径的箭头；主要引导改为按业务逐个配置节点。新增/编辑保留原ACTION-11212/11213，删除独立data-local-action，依据D-005 LOCAL授权，不伪归旧FUNC。
- 新建name/startNodeId/nodes均为空；添加节点仅生成只读稳定ID，name/type/duty/targetKind为空、methods/next为空，不自动选择起始或连线。纵向节点卡支持展开/收起，新卡展开并聚焦名称；名称即时刷新起点/后续候选，不重绘输入。节点ID在本次编辑及既有版本中不复用，编辑原节点ID保持。
- 后续节点改普通复选框；类型切换清不适用方式/目标/路径。前端明确校验名称、类型、职责、处理方式、转交方向、起始/可达结束/悬空路径并定位节点字段，后端仍再次复核。删除节点仅改当前草稿、清其路径引用；原起点删除后保持未选。
- 编辑仍保存新版本，查看历史版本只读，无保存/添加/删除节点入口。模板删除独立flow-template-delete状态：先读templateUsage显示引用与原因，无引用才确认，提交expectedVersion/expectedUsageFingerprint/requestId。失败不假成功，unknown锁定原请求核对；页面pendingConfigurationRequests包括deleteTemplate，读取核对失败保留待核。
- 构建自检：node --check通过；临时VM加载实际Store/CustomerBusiness检查列表操作、空模板、空节点、ID不复用、被引用删除原因通过。证据位于/private/tmp/v120-class-flow-evidence/step12-draft/render-selfcheck.cjs；独立真实UI/1440与1920截图由prototype-verifier／总控接续，本条不声明浏览器或阶段通过。

- Step12删除失败保护补正：明确失败或核对为未成功后，如引用状态重读失败立即清空usage并禁用确认，不沿用旧canDelete；版本变化保留原expectedVersion，提示关闭重开并重新核对。JS语法检查通过。

## 2026-10-23 · 工作台页面组件延迟注册的有限恢复

- 仅修改js/nav.js及index.html导航cache版本。真实浏览器已复现：页面控制器缺失时显示权限拒绝，稍后恢复注册后页面不会自动恢复；初始为何缺失未取得网络/缓存证据，不把猜测写成根因。
- 缺页面render的分支改为独立加载状态，每100ms检查，最多20次（约2秒）；组件在期限内注册则按原路由重新鉴权后恢复。到期明确显示“页面加载失败”和同路由“重试”，不冒充权限拒绝、不无界轮询。真实无权限的deny分支保持。
- 每次加载绑定当前账号/租户/实例/业务域上下文、权限快照、内容宿主与最新请求token；新导航、返回、二级导航或身份/权限变化会取消旧计时器。读取加载期间刷新不覆盖等待状态，不动态拉取脚本、不清存储、不扩大访问权。
- 保留路由与管理工作台选中/面包屑，node --check通过。延迟注册、永不注册、导航/身份取消及真实拒绝的专项浏览器结论交总控记录。

## 2026-10-23 · D007支持修复 · 入口资源版本按实际内容同步

- 新增 `scripts/sync_asset_versions.py`，仅处理index.html内script[src]/link[href]指向的项目内本地JS/CSS；v使用文件实际SHA-256前12位，保留其他查询参数及fragment，排除远程/data等scheme与解析后位于项目根外的引用（包括../../memory及根外符号链接）。缺失本地JS/CSS明确失败，全部检查通过后才原子写入口；--check仅检查不写，重复运行幂等。
- 本次index.html更新175/175本地资源URL；分类脚本现为js/pages/business-categories.js?v=990ccf109067，首页脚本现为js/pages/home.js?v=77e2f34c4395。根外版本清单URL保持原值；业务JS/CSS内容、冻结图几何、旧目录和用户浏览器草稿均未改动。
- 维护规则放于脚本docstring：每次JS/CSS修改后运行同步，再执行--check作为验证/交付前检查。CLAUDE.md为S2批准只读源，保持原字节及SHA-256 94a6810ab5b4a90fb957548973ceb36f94cd0602d59ae05d22b434b53c152e49。
- 实际运行同步、--check及第二次同步均通过；第二次0变更。该修复为后续加载提供内容版本URL，不把用户当前旧响应/首页异常原因未经证实地写成已确认缓存命中；独立真实缓存与分类入口恢复证据交总控采集。

- D007确定性门禁兼容：helper仅对loop-owned `js/delivery-nav.js`强制保留原始完整地址，入口恢复单个原src；原因是既有loop_preflight要求该src字面一致，不接受query。其他174个本地JS/CSS继续实际内容hash，业务JS/Loop工具未改、无重复或占位script；docstring与D007记录此唯一例外。

## 2026-10-23 · DOMAIN01 原段补录页面接线

- 由根接管UI，仅改business-flow.js：当前/历史详情按Store的pendingManualResults精确能力投影显示原人工结果入口，监管不显示；历史通用办理权限保持只读。
- 按指定segmentId重新取得原followupContext，使用其当前revision提交，复用原CustomerFollowup与字段/接口快照；已保存、无权或状态不可办时不打开表单。
- 新按钮明确仅补齐原租户已结束人工段，不改当前归属/节点；当前运行中人工段保留原禁用反馈。JS语法检查通过，独立UI核验待执行。

- 原段补录UI终核文案：历史轮次中未保存段按截止规则暂不列为历史结果时，空态改为“本轮截止前暂无已保存的有权结果”，避免误称没有启动过执行段；当前轮次空态保持。

## 2026-10-23 · D011 · 模板详情与节点字段语义统一

- 经S7门禁放行，仅修改`js/pages/flow-configuration.js`及其CSS。列表主操作调整为“查看详情 / 编辑 / 删除”，去除独立版本数量及重复版本主列，当前Vn在名称旁作次级标识；`viewVersions`保留为内部兼容alias，不改Store、权限、已有模板引用或保存新版本协议。
- 详情默认展示最新配置且全部业务字段只读，标题为“模板详情”；单版本不显示版本选择器，多版本的“历史配置”默认收起。切换历史配置时显示当前历史Vn及“返回最新配置”，不提供保存或节点增删。详情去除编辑必填星号、输入占位、起点选择及本次保存提示。
- 新增、编辑和详情统一展示“允许处理方式”：空类型为未选且禁用的AI／预外呼／人工，提示选择现有方式处理后配置；仅PROCESS启用且保留至少一种的原校验，其他类型显示不适用说明。新模板0节点、每次新增节点仅系统ID有值及原只读保护保持。
- `node --check js/pages/flow-configuration.js`通过；本次未运行浏览器，真实UI、历史只读及1440／1920视觉核验交总控／独立verifier。
