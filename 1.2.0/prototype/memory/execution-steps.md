# 执行步骤

本轮遵循已批准启动计划与冻结事实；每步通过实际验证后才进入下一步。无标注或功能说明文档任务。

2026-10-22 用户授权的两个 P0 评审修复追加为 step-09。原 step-01 至 step-08 保留；旧验证记录仅代表当时源快照，当前变更后的有效性由本轮真实核验决定。

## Step 01: 隔离本版存储并接入新模型样本

### Goal

隔离本版存储并接入新模型样本，形成可观察且可独立核验的结果。

### Requirement Sources

LOCAL；BR-11212；SC-11203、SC-11206；FLD-008、FLD-015、FLD-018

### Files

- `js/alicti-storage.js`
- `js/review-view-cache.js`
- `index.html`
- `mock/brand-leads.js`
- `js/components/brand-lead-store.js`

### Expected Change

- update + create

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 在最早加载的Storage包装层改用独立v120前缀，保留压缩与原子写入能力；更新本版缓存和标题。新建集中Mock样本及共享领域模块，复用现有tenantId、账号和AppState上下文，提供品牌编码身份、轮次/段、结果快照与有权投影基础。新文件用于承载既有手机号模型无法表达的品牌编码与跨租户历史，页面不硬编码数据表。

### Acceptance

- 预览前确认所有写入隔离；旧v111哨兵字节不变；本版样本仅新模型，不初始化旧历史。入口和已有导航正常、无console阻塞或资源404。

### Verification

- 读取实际Storage原始键并对旧前缀设置/复核临时测试哨兵；加载本地入口，观察本版键、账号/租户切换及集中样本，node --check修改JS。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- None

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 02: 实现品牌档案及租户品牌关联

### Goal

实现品牌档案及租户品牌关联，形成可观察且可独立核验的结果。

### Requirement Sources

FUNC-11201、FUNC-11202、FUNC-11203；PAGE-11201、PAGE-11202；ACTION-11201、ACTION-11202、ACTION-11203；SC-11201、SC-11202；SEQ-11201、SEQ-11202；FLD-001、FLD-002、FLD-003、FLD-004、FLD-005、FLD-006、FLD-007、FLD-008

### Files

- `js/pages/brand-archives.js`
- `assets/css/brand-leads.css`
- `js/pages/account-tenant.js`
- `js/components/account-tenant-forms.js`
- `js/nav.js`
- `index.html`
- `js/components/brand-lead-store.js`

### Expected Change

- create + update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 新增独立品牌档案页及聚焦样式，复用底座表格/弹层。名称trim后必填、备注可选、系统稳定ID只读；重名以ID区分。扩展原租户页展示/保存品牌和身份；超管维护、租户管理员按原资格只读。首次绑定允许历史未关联租户，绑定后锁定；同原关联重提可用，单品牌/单总部及保存前复核生效。旧账号与AliCti绑定不改。

### Acceptance

- 新建/修改分别可保存且关联引用稳定；重名不混淆；首次绑定不迁移旧史；已有线索已绑定不可换品牌/身份；冲突、取消、保存失败或未知不显示成功；旧租户维护保护可回归。

### Verification

- 实际以超管和租户管理员操作新建/编辑/首次绑定/锁定/冲突/取消，检查列表与弹层反馈、存储后刷新；核对旧租户原绑定与字段保护。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-01 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 03: 实现有权线索列表与接续详情

### Goal

实现有权线索列表与接续详情，形成可观察且可独立核验的结果。

### Requirement Sources

FUNC-11207；PAGE-11203、PAGE-11204；ACTION-11204；SC-11206；SEQ-11206；FLD-009、FLD-010、FLD-011、FLD-012、FLD-013、FLD-014、FLD-015、FLD-016、FLD-017、FLD-018、FLD-021、FLD-027

### Files

- `js/pages/brand-leads.js`
- `js/nav.js`
- `index.html`
- `assets/css/brand-leads.css`
- `js/components/brand-lead-store.js`

### Expected Change

- create + update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 新增聚焦线索列表/非侧栏详情模块，以品牌ID+线索编码定位。同手机号不同码保留；当前方显示基本信息及历轮，转出方只显示截止前结果，列表摘要也裁剪并隐藏后续轮次/执行/新增基本字段。再次收回优先当前身份。按当次保存快照读历史，不依赖实时字段定义。使用现有人员/租户资格，不开放总部品牌全量数据。

### Acceptance

- 当前、转出、再次接收三种投影正确，直接进入详情仍核权；空列表、无符合项、无权、加载失败/范围待核分开；列表能进入并返回详情；无跨租户录音。

### Verification

- 浏览器按账号/租户切换，查看同号异码、当前及历史样本，检查DOM中无后续结果/状态；实际打开详情与返回、空/错误场景及1440布局。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-02 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 04: 实现手动顺序培育与独立结果归档

### Goal

实现手动顺序培育与独立结果归档，形成可观察且可独立核验的结果。

### Requirement Sources

FUNC-11205、FUNC-11206；PAGE-11204；ACTION-11205、ACTION-11208；SC-11203；SEQ-11203；FLD-017、FLD-019、FLD-020、FLD-024、FLD-025

### Files

- `js/pages/brand-leads.js`
- `js/components/brand-lead-store.js`
- `js/components/demo-switch.js`
- `assets/css/brand-leads.css`
- `mock/brand-leads.js`

### Expected Change

- update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 当前负责租户有权人员每次选择并启动一个AI/预外呼/人工段；首段无前段不造前段结果，后续必须前段结束且保存后才可由人再启动。受理/执行结束/结果保存分别反馈。AI/预外呼Mock事件归档与人工提交结果均精确关联原段/轮次；重复不重复保存、乱序迟到归原轮，保存快照。Mock场景控制明确标模拟，不把填写或外链点击当结束/保存证据。

### Acceptance

- 三方式均可演示，执行资格/资源独立于转交资格；无资源、失败、未知、并行请求均不假成功；人工结束后提交与自动事件归档分别可验收；保存失败阻止下一段，不自动串联。

### Verification

- 实际启动三方式，操作模拟结束/结果事件及人工提交，观察三种结论与按钮准入；检查重复/迟到事件、无资源/失败/未知和刷新持久化。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-03 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 05: 实现总部门店转交及多轮回流

### Goal

实现总部门店转交及多轮回流，形成可观察且可独立核验的结果。

### Requirement Sources

FUNC-11204；PAGE-11204；ACTION-11206、ACTION-11207；SC-11204、SC-11205、SC-11206；SEQ-11204、SEQ-11205、SEQ-11206；FLD-022、FLD-023、FLD-026、FLD-028

### Files

- `js/pages/brand-leads.js`
- `js/components/brand-lead-store.js`
- `js/components/demo-switch.js`
- `assets/css/brand-leads.css`
- `mock/brand-leads.js`

### Expected Change

- update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 总部只选同品牌门店，门店仅核对唯一总部；管理员、运营及当前负责坐席依既有查看范围操作。核定单条执行安排结束且不再呼叫、当前归属/品牌/方向/有效目标后办理；不新增前段结果已保存准入。成功一致保存归属及接续轮次，无接收确认；往返同码保留历轮、换方式不建轮。失败不切归属，响应未知先核对本次实际办理，禁止自动重发/重复建轮。

### Acceptance

- 在呼/排队/待重呼/证明未知、无总部/跨品牌/门店互转/无权均阻止；两条旅程可跑；成功即目标负责；转出列表和详情截断，收回恢复当前身份；同次请求不重复转交。

### Verification

- 实际执行总部→门店→总部→同店及门店自有旅程，切租户核对归属与轮次；逐项操作非法方向/执行未结束/未知证明/取消/失败/响应待核及核对结果，检查原轮迟到结果。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-04 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 06: 复用发布冻结业务图集

### Goal

复用发布冻结业务图集，形成可观察且可独立核验的结果。

### Requirement Sources

LOCAL；FLOW-11201、FLOW-11202、FLOW-11203；SC-11201、SC-11202、SC-11203、SC-11204、SC-11205、SC-11206

### Files

- `flowcharts/business-process.html`
- `flowcharts/sequence-interaction.html`

### Expected Change

- update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 执行 python3 tools/import_analysis.py publish-diagrams .，按确定性适配器同时发布冻结业务和时序HTML。只注入导航、语义标记和来源指纹，不改变SVG几何；保留原生页面结构图入口。

### Acceptance

- 业务图包含3FLOW和6SC，来源meta匹配manifest，桌面全宽、折叠目录、缩放/100%/全屏可用；业务图页不是业务交互替代品。

### Verification

- 核对发布来源并实际浏览器查看业务图中的角色/节点/连线，操作目录与缩放/全屏，记录可见节点与截图。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-05 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 07: 独立核验冻结时序图发布

### Goal

独立核验冻结时序图发布，形成可观察且可独立核验的结果。

### Requirement Sources

LOCAL；SEQ-11201、SEQ-11202、SEQ-11203、SEQ-11204、SEQ-11205、SEQ-11206

### Files

- `flowcharts/sequence-interaction.html`

### Expected Change

- verify-only

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 时序已由step-06统一命令发布，本步独立检查6组时序、参与方/请求/响应/条件与来源。禁止重新渲染或再次手工编辑几何；验证宽图滚动和长标签可读。

### Acceptance

- 6SEQ全量消息存在且元数据匹配；响应虚线和关键条件可见，桌面缩放/100%/全屏、统一导航可用；无空白或远程依赖。

### Verification

- 读取冻结对照及发布指纹，实际浏览器打开时序图，观察至少2参与方、消息/箭头/条件和长图中末段，保存截图。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-06 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 08: 完善关联系统与统一交付入口

### Goal

完善关联系统与统一交付入口，形成可观察且可独立核验的结果。

### Requirement Sources

LOCAL；API-11203、API-11204、API-11205、API-11206、API-11207、API-11208、API-11209

### Files

- `related-systems/index.html`
- `config/nav.json`
- `index.html`
- `js/review-view-cache.js`

### Expected Change

- update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`

### Work

- 关联系统蓝图以可读HTML展示本方开放入站、品牌/归属/轮次责任、AI/云呼叫执行侧和既有回传关系，标清Mock及待研发补证，不造正式端点。统一原型/业务图/时序图/关联系统四视图在宿主内切换；提供冻结页面结构图可查看入口，不另建重复目录或可选文档。

### Acceptance

- 四视图均可进入且宿主不跳外站，hash/选中态正确、嵌入页不重复导航；关联系统具有唯一标识及真实责任说明。旧菜单可进入，原有平台/租户/坐席与草稿/字段快照保护回归；1440/1920可读。

### Verification

- 实际切换四个交付视图，检查URL/hash/iframe与蓝图内容；检查console/本地资源，1440和1920截图，并核验旧菜单及保护路径。
- Browser Evidence Tool: `playwright-cli when needed`；本地URL为 http://127.0.0.1:65230/，临时证据在/private/tmp/v120-evidence。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-07 通过

### Failure Handling

- 本步骤失败时停在当前步骤修复并重新验证；范围/冻结事实冲突交总控回需求分析，计划落点错误回S6；不在失败后执行下一步。

## Step 09: 同次创建并关联品牌，可靠定位和持久保留租户

### Goal

平台超管创建业务租户时选择既有品牌和总部／门店身份，同次明确保存租户及关联；成功后看到记录，刷新、独立新标签页及关闭重开仍可查询。失败保留填写内容且不产生孤立租户或孤立绑定。

### Requirement Sources

LOCAL；CHANGE-11210-p0-tenant-create-brand；用户“修复两个 p0 问题”；FUNC-11203、AC-11201、AC-11203、AC-11215、AC-11216、PAGE-11202、ACTION-11203；SC-11202、SEQ-11202；FLD-004、FLD-005、FLD-006、FLD-007、FLD-008。引用现有正式 ID 表示复用其关联能力，不将此次创建入口修订伪装为新 G3 批准或新增正式 FUNC。

### Files

- `js/app.js`
- `js/components/brand-lead-store.js`
- `js/components/account-tenant-forms.js`
- `js/pages/account-tenant.js`
- `index.html`

### Expected Change

- update

### Inputs

- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `docs/decisions.md`
- `memory/open-items.md`
- `/private/tmp/v120-p0-evidence/reproduce-result.json`

### Work

- 复用创建租户弹层，新增必选本平台品牌单选，名称与稳定品牌 ID 同时展示；类型继续使用既有总部／门店输入并标明必填。无品牌明确提示先登记，保存时再次检查品牌存在及唯一总部，不将未知关系当未关联。
- 将管理身份快照和品牌关联纳入同一版本持久台账的单次本地写入；经现有恢复安全校验后加载，canonical 持久记录优先于旧会话快照。已有会话记录只兼容本版本合法数据，不能恢复普通账号为 super 或覆盖内置对象。
- 提交前完整检查账号范围与超管权限、有效 AliCti 实例、一个账号一个业务租户（包括停用）、已有业务数据改绑保护、品牌关联及类型；候选状态完整构造后一次提交，失败不发布内存半成品，重复提交和陈旧标签页不重复或覆盖创建。
- 成功后沿用工作范围切换保护，切到新租户所属账号并清理列表筛选、定位记录；页面更新失败与保存失败分别反馈。持久数据在刷新、独立新标签页及重开浏览器页后恢复，已有会话与品牌演示重置不能丢弃新建租户的身份及关联。
- 兼容旧会话租户资料已丢失、但持久品牌绑定或线索历史仍引用其 tenantId 的情况：分配新标识时同时避让当前租户、canonical 管理快照、持久绑定及线索历史的全部租户引用；保留原孤立记录，不覆盖绑定、不伪造恢复已丢失的租户资料。
- 保留存量首次绑定入口、历史不初始化、已绑定有线索锁定、同原关系重提、内置超管及成员保护；不实现另外三项评审意见。

### Acceptance

- R-030：合法创建后列表立即可见且定位正确；同页刷新、无 opener 的独立新标签页和关闭重开仍可查询同 tenantId 与品牌／类型；账号范围正确，无重复记录。
- R-031：新租户没有品牌不能提交；同名品牌按稳定 ID 区分；总部冲突、品牌被移除或原关联未知都无法成功；合法总部及门店分别可以同次保存。
- R-032：强制持久写失败时租户与品牌绑定都不生成，表单内容保留且不宣成功；恢复后一次重试仅生成一条；保存后的通知／导航失败不误报未保存；重复点击与陈旧标签页保存不覆盖新记录。
- R-033：存量首次绑定、已有线索绑定锁定、原关联重提、AliCti 唯一绑定／有效实例／既有数据保护、非超管及内置身份保护回归；线索归属、轮次与旧历史数据不因创建改变。

### Verification

- 对实际 HTTP 原型执行真实浏览器表单创建、定位、刷新、新 context/tab、关闭重开和持久 Storage 检查；测试有效及冲突品牌、总部／门店、禁用／被占用实例、跨账号与通话未完成保护。
- 在独立浏览器测试上下文注入本地存储写入异常和陈旧快照，检查同次提交前后原始数据，失败保留表单；测试普通账号／super 字段伪造及内置账号安全恢复。仅使用本地 Mock，不接触真实数据。
- 复验旧孤立 TEN-0004 绑定及仅在线索 owner／round／departure／transferRequests 中出现的租户标识：合法创建使用未占用标识，刷新后记录和新关联稳定；原孤立绑定／历史逐字保留，不生成虚假的旧租户资料。修前证据 `/private/tmp/v120-p0-evidence/p0-orphan-result.json`。
- 对所改 JS 执行 `node --check`；1440／1920 表单与列表可读，0 阻塞 console／pageerror／本地资源 404。两份冻结图集不改写。
- Browser Evidence Tool: `playwright-cli when needed`；本地入口 `http://127.0.0.1:65230/1.2.0/prototype/`；临时证据 `/private/tmp/v120-p0-evidence`。

### Verification Skill

- `prototype-verifier`

### Dependencies

- step-01 至 step-08 已有实现；本次 S6 修订及 S7 预检通过。

### Failure Handling

- 失败先记录真实验证与熔断状态，留在 step-09 修复并复验；若实现所需超出两个 P0 的授权范围，反馈总控，不改冻结输入、不自批新需求或产品门禁。
