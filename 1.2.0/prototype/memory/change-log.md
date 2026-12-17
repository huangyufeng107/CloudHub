# 项目变更记录

## 2026-10-21

- 创建项目基础框架。

## 2026-10-21 · S7 step-01（待独立验证）

- 最早加载的Storage包装使用独立 `alicti-v120-brand-leads:` 前缀，覆盖本地/会话存储及Web Locks；保留原压缩、原子写入和旧数据隔离。入口版本与交付缓存revision改为v120。
- 新增 `mock/brand-leads.js` 集中本版品牌/关联/品牌编码线索样本；新增 `BrandLeadStore`，按品牌ID+线索编码读取并提供当前/转出截止资料投影基础，持久化仅用本版新台账，不迁移旧历史。
- 已完成修改JS语法检查；Storage原始键及旧前缀哨兵、实际浏览器入口与资源由prototype-verifier单独核验。

## 2026-10-21 · S7 step-02（待独立验证）

- 新增品牌档案页、超管专属入口及聚焦样式，登记/修改共用稳定系统标识，名称trim必填、备注选填；允许重名并同时展示ID。提交中、失败、待核与成功分别反馈，模拟响应控制明确标注。
- 原租户表格新增品牌关联及专用维护弹层，原enterprise管理范围和管理员只读保持。统一领域校验复核可靠原关联、已有线索锁定、首次绑定与唯一总部；同值重提可用，首次绑定不建立或迁移旧史。
- 旧租户表单显示关联，已绑定身份不可从旧入口修改；saveTenant仍再次核对，阻止伪造disabled绕过。品牌关联台账为本版身份单一持久化来源，关联成功才同步显示身份。
- 修改JS已通过node --check；交prototype-verifier做step-02实际浏览器操作。

## 2026-10-21 · S7 step-03（待独立验证）

- 新增品牌编码线索列表与非菜单详情路由，提供编码/基本资料检索、当前/历史身份筛选、进入/返回及本版详情选中上下文。相同手机号不同编码保持独立。
- 领域层按租户品牌、管理员/运营实际负责或历史参与关系核权，超管品牌维护不带来线索读取权；直接详情也重核。当前方看基本信息及历轮；历史投影仅保留截止前已发生且已保存的结果，列表同步裁剪，历史不返回基本资料、当前归属或后续执行概况。
- 历史展示保存时字段快照；再次收回先判当前身份。暂无有权线索、无符合项、无权、加载失败和范围待核分别反馈，查看场景控制明确为模拟。
- 修改JS语法检查通过，交独立浏览器核验真实租户/账号投影与桌面布局。
- step-03 独立核验后修复：当前人员范围仅核本次负责/本轮参与，旧轮授权不扩大再次接收资格；project/list每次读取最新台账，避免同源其他页面更新后继续用旧授权。转出截止或已保存历史发生时间缺失/非法时整体显示范围待核，不再静默过滤成空历史。
- step-03 补充边界修复：所有本租户转出候选先核有效实际时间与正整数轮次，再按实际时间选最新；任一候选未知不静默略过，保持范围待核。

## 2026-10-21 · S7 step-04（待独立验证）

- 线索详情新增逐次选择AI/预外呼/人工及合法资源、主动启动、受理/结束/结果保存独立状态；前段未结束或未保存、未知与资源不足阻止下一段。人工主动选择既有合法坐席后负责，不在接收时自动分配。
- 预外呼复用底座号码/队列/流程合法性；人工复用有效账号成员、坐席启用/同步/接新任务、软电话分机及授权实际号码。转交岗位不直接授执行资格。
- 明确标注模拟事件及异常控制，支持受理待核再核定、结束未知/确认、自动结果事件、重复重放、乱序缓存和原段/原轮精确归档。状态单调，重复不覆盖已存或缓存结果，保存快照不依赖实时字段名。
- 人工填写与通话结束独立核验，保存失败/待核不归档且保留本次填写；人员新提交仅限当前负责身份/本轮人工上下文；已转出历史保持只读。自动迟到事件仍精确归原段轮，不加“转交前结果已保存”限制。
- JS语法检查及独立只读代码复核已完成，交prototype-verifier浏览器实测。

- step-04 独立实测后集中修复：集中Mock增加引用本租户既有可用预外呼号码与有效技能成员的本地预测任务，经同一validatePlan(true)校验后才进入资源选择；人员人工新提交再次限定当前负责身份及本轮末段，转出后拒绝编辑历史。

## 2026-10-21 · S7 step-05（待独立验证）

- 详情新增总部下发/门店上交弹层，提交前可取消；统一核对当前人员实际可见范围、原归属与轮次、同品牌方向、有效目标及唯一总部。单条末段必须实际结束并取得本条安排结束且不再呼叫的模拟证明，不额外要求结果已保存。
- 归属、接续轮次、转出截止、原参与关系和已有线索锁定在同一台账事务保存；接收不自动分配坐席。同码多轮往返沿原线索，历史摘要/详情同步截止，再次接收按当前资格。
- 本次请求标识幂等，成功/失败/响应未知分别反馈。未知先核对同次实际办理，支持已落地/未落地/仍待核三种模拟，无自动重发或重复建轮。
- 模拟单条在呼、排队、待重呼、证明待核及结束不再呼叫控制明确标注；实际段结束和不再呼叫证明分别核定。历史空轮改为“截止前暂无可见已保存结果”。
- 原段自动迟到事件继续归原轮；转出人员不能新提交人工结果。仅转出前已经提交且保存待核的人工请求，可由模拟迟到响应按保存的原提交内容归档，不引入历史编辑权。重复结果/结束均保持状态与快照单调。
- 既有演示工具新增只重置本版品牌线索台账的确认入口，不清理旧账号/通话或历史。代码复核已收束，修改JS语法通过，交独立浏览器核验两条完整旅程及负向准入。
- step-05 独立实测后修复：上下行办理均先对本品牌完整关联集合核定唯一有效总部；重复总部、总部关联待核、停用或无有效总部时拒绝下发及上交，不仅依靠门店目标方向筛选。
- step-05 核对完整性补强：响应未知后的成功核对同时验证原办理来源轮、紧接目标轮、原转出截止、目标轮次编号与当前归属/末轮一致；任何部分缺失或矛盾保持待核，不用“存在目标轮”单独推断成功。
- step-05 待核业务门禁补强：本条存在未核定转交时，领域层与详情按钮同步阻止新培育、人工新提交及再次转交；核对入口和原执行侧迟到事件保留。核对明确失败后恢复原方，已落地则按实际接收方当前范围继续。

## 2026-10-21 · S7 step-06（待独立验证）

- 已执行 `python3 tools/import_analysis.py publish-diagrams .`，从当前冻结包确定性发布业务流程与时序交互HTML图集，保留冻结SVG几何、来源与消息，不重画或手工复制。
- 交prototype-verifier核对来源指纹、3FLOW/6SC及业务图实际节点/泳道/连线与缩放、100%、全屏等交互。时序由同一命令一并发布，独立验收留step-07。

## 2026-10-21 · S7 step-07（待独立验证，verify-only）

- 时序交互图已由step-06同一确定性发布命令生成；本步不重新渲染、不手工修改图形或再次发布。
- 单独交prototype-verifier对照冻结6SEQ、完整消息/参与方/条件/响应虚线及来源指纹，并实际检查宽图滚动、缩放、100%、全屏及统一导航。

## 2026-10-21 · S7 step-08（待独立验证）

- 关联系统页由空壳改为可读HTML蓝图，5个唯一系统标识分别表达外部调用方、本方平台、AI执行侧、云呼叫执行侧及既有回传接收方。入站由本方提供，外部主动调用；既有回传保持原范围，不编造正式端点或供方已验证能力。
- 责任核验表明确API-11203至11209的partial/missing与研发补证边界，单条不再呼叫、映射和结果保存仅本地模拟。辅助冻结页面结构图在页内details/iframe查看，未增加第五核心导航。
- 保留统一四视图配置与宿主内切换，更新本版嵌入缓存revision；缩短顶栏为“云外呼平台 v1.2.0”，消除桌面1440标题与面包屑相撞。
- 静态核对五个系统标识唯一、本地引用均存在、四导航保留、修改JS语法通过；交独立浏览器核验1440/1920布局、四视图导航及底座旧菜单与草稿/字段快照保护。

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
<!-- project-version-changes:end -->

## 2026-10-21 · CHANGE-11209-prototype-delivery-gate / S7 重开修复

- 经总控官方重开S7，新验证epoch为 `a8b2a908c2e76ef0`。为符合关联系统本地HTML交付门禁，仅将辅助页面结构图的嵌入iframe改为指向同一冻结HTML的本地新页链接，保留details、四个核心导航与原冻结图几何。
- 此项为交付入口适配，不改变业务功能、SC/SEQ或图集来源；交prototype-verifier重新实际核验step-08及新epoch全部8步。

## 2026-10-22 · CHANGE-11210-p0-tenant-create-brand / S7 step-09（待独立验证）

- 仅实施用户授权的两个 P0。创建租户表单增加必选 `tenantBrand`，展示品牌名称及稳定 ID；总部／门店仍复用 `tenantOrg`，保存前复核品牌存在及唯一总部，创建成功后显示“租户及品牌关联已保存”。
- `AppState.persistManagementData(snapshot, options)` 保持原调用兼容，改由品牌台账单次持久写入管理快照与可选创建关联；不再将新管理资料仅存当前标签页 sessionStorage。新 `BrandLeadStore.managementSnapshot()` / `commitManagement()` 负责统一记录的读取／提交，已知陈旧管理快照拒绝覆盖；不是后端事务或全面多标签页并发机制。
- 原会话合法身份快照可一次恢复到版本持久台账；canonical 已存在时优先读取，非法原快照明确拒绝后续保存。恢复继续验证完整性、唯一 AliCti 绑定、普通账号／成员角色；内置账号及超管成员使用可信基线，不展开存储中的提权内容。存量无品牌租户保留补关联入口，新建才强制品牌。
- 写失败不发布候选内存或关联，保留表单；成功后才切账号、清筛选定位。后续通知／导航失败反馈“已保存、页面待更新”，不误报存储失败或允许重复新建。有效实例、业务数据改绑、未完成通话、账号范围、非超管保护继续复用原校验。
- `BrandLeadStore.mutate()` 每次先读最新台账；模拟重置在已有持久管理快照时保留品牌及绑定，避免重置样例使新增租户成为孤立记录。线索历史不初始化，不改既有正式 FUNC、冻结图或另外三个评审方向。
- 文件：`js/app.js`、`js/components/brand-lead-store.js`、`js/components/account-tenant-forms.js`、`js/pages/account-tenant.js`、`index.html`。4 个 JS 的 `node --check` 通过；已更新相关脚本缓存版本。真实浏览器、跨标签页、写失败／陈旧冲突及安全回归交 prototype-verifier，不在此宣称通过。

## 2026-10-22 · S7 step-09 独立实测通过与交还

- prototype-verifier 已对冻结业务源码完成 46 项 P0 真实浏览器检查，全部通过：创建必选品牌／唯一总部、门店和总部同次保存／定位、刷新／无 opener 新标签页／关闭 Chrome 后重开、持久写失败无半成品且保留填写、重试及重复提交、已知陈旧快照拒绝覆盖、合法旧会话迁入及 canonical 优先、提交后页面异常反馈、存量绑定／锁定、有效 AliCti 绑定、非超管与内置身份安全恢复。
- 独立证据为 `/private/tmp/v120-p0-evidence/final-p0-main-result.json`、`final-p0-reopen-result.json`、`final-p0-matrix-result.json`、`final-p0-edges-result.json`；完整绝对路径均位于同一目录。实际既有 step-01 至 step-08 回归产物位于 `/private/tmp/v120-p0-evidence/regression/`，未为适配历史脚本改变产品规则。
- 当前源码共 9 步有效 pass 记录，33 项验收已由验证 owner 更新为 Pass，S8 预检通过；127 个 JS 语法及冻结输入／派生一致性校验通过。验证结论及绑定证据以 `memory/verification-log.md` 为准，本段不代写验证日志或阶段状态。
- 本次仅完成用户授权的两个 P0。单记录持久写保证本次租户与品牌关联共同保存；局部快照比较只拒绝已知陈旧编辑，不代表后端事务或全系统多标签页并发锁。其他三项评审方向、上游接口研发风险及产品业务审批状态保持原边界。
- S7 step-09 产物与单步核验已就绪，交还总控进行 S7 阶段边界与后续全局门禁；本记录不擅自推进 S8／S9 或批准上线。

## 2026-10-22 · CHANGE-11211-p0-orphan-tenant-id / step-09 旧数据兼容修复（待复验）

- 新实测证实：旧会话租户 TEN-0004 资料不在当前租户数组中，其品牌绑定却仍持久存在；仅依当前数组长度生成 TEN-0004 会持续与原绑定冲突，刷新不能恢复创建能力。修前实际证据 `/private/tmp/v120-p0-evidence/p0-orphan-result.json`，created 为 null；已由验证 owner 记录失败并由总控重开 S7。
- 仅调整新租户标识分配：沿用既有 TEN 序号格式，排除当前租户、canonical 管理快照、持久品牌绑定以及线索归属／轮次／转出／转交历史中已引用的 tenantId，选择未占用值。原孤立绑定与历史不删除、不覆盖，不按其残余信息伪造恢复已丢失的租户资料。
- 修改 `js/components/account-tenant-forms.js` 并更新 `index.html` 对应脚本缓存版本；补充 step-09 局部兼容验证细则。未改冻结事实、业务范围、验收状态或验证日志；此前 46 项及既有 8 步通过代表修前源码，本次源码变化后的有效性须由真实复验确认。

## 2026-10-22 · CHANGE-11211-p0-orphan-tenant-id 独立复验通过

- prototype-verifier 已对旧 ID 兼容修复后的最终源码重跑全部 9 步，当前源码有效记录全部 Pass；P0 专项 49 项（18＋2＋15＋11＋3）全部通过，33 项验收、127 个 JS 语法与冻结输入／派生校验通过。S7 已由总控官方完成，S8 全局门禁由总控继续执行。
- 独立旧数据实测保留原 TEN-0004 孤立绑定，合法新建使用 TEN-0005 并成功持久保存，未覆盖旧引用、未伪造恢复已丢失的租户资料；其他创建／品牌／持久化／异常／安全保护检查一并复验通过。
- 最终源码的真实证据位于 `/private/tmp/v120-p0-evidence/round2/final-p0-main-result.json`、`final-p0-reopen-result.json`、`final-p0-matrix-result.json`、`final-p0-edges-result.json`、`final-p0-orphan-result.json`（均为该目录下文件）；正式验证结论及来源绑定仍以 `memory/verification-log.md` 为准。
- 本次仍只处理两个 P0 内的旧数据兼容，不扩展其他评审范围；本段仅追加 builder 变更交接记录，不改源码、验收表、冻结事实、验证日志或阶段状态，不代替产品业务审批及上线批准。
