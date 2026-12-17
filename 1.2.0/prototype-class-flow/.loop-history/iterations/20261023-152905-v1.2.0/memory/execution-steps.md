# 执行步骤

> D-005最新本地扩展：模板删除由用户明确新增授权，单独LOCAL追溯；模板新建与添加节点必须为空。与旧步骤中“不提供删除”或预设节点初始化冲突时，仅本地原型以step-11/12为准；冻结五份事实与原FUNC范围保持原文，不表示上游重冻。

> 本次用户补充优先：步骤01..07保留为既有实施与核验历史；其中“新旧分类分别列表/单独存量菜单”“只提供简化新导入页”“BFS独立持有分类配置”的旧工作安排由D-003与步骤08..10覆盖。现在依次执行领域整合、完整配置复用、完整导入分配恢复，不沿用旧安排削减原有能力。原82个冻结ID仍全部追溯，本次能力恢复另以LOCAL验收承接。

> S6 拆分，状态均为计划；总控完成预检后才进入S7。固定基线 b56ec011a4f0eb64；只读事实不重写、不扩功能。Step ID唯一为step-01..step-07，验收表第八列使用这些ID。

共享输入中的基线入口通过config/requirement-analysis.json的baselineRoot与memory/requirement-analysis-baseline.json的entrypoints定位。字段只引用memory/field-map.md已存在FLD；全部来源为SRC-001。相关SC/SEQ按编号读取其结构化明细，页面层级按page_index及page_structure_atlas；不读原始inputs、Wiki、query或loop-context正文。

每步实现后交独立prototype-verifier作为结论owner，Browser Evidence Tool为playwright-cli when needed。实现owner记录实际改动，验证owner记录真实证据与失败；本计划不写通过、不推进workflow/stage-log。annotations=false、interactionDoc=false，不列标注/说明文档任务。S8集成核验及功能双向复核见task-plan，不作为S7空验证步骤。

## Step 01: 建立隔离业务台账与统一动作准入

### 需求来源

对应 FUNC-11201、FUNC-11202、FUNC-11203、FUNC-11204、FUNC-11205、FUNC-11206、FUNC-11207、FUNC-11208、FUNC-11209、FUNC-11210、FUNC-11211、FUNC-11212、FUNC-11213、FUNC-11214、FUNC-11215、FUNC-11216、FUNC-11217 的共用实现基础，不重新拆分业务FUNC。PAGE-11201、PAGE-11202复用身份；PAGE-11203、PAGE-11204使用新台账；PAGE-11205、PAGE-11206使用品牌共用版本。SC-11201、SC-11202、SC-11203、SC-11204、SC-11205、SC-11206、SC-11207、SC-11208、SC-11209、SC-11210、SC-11211、SC-11212、SC-11213、SC-11214、SC-11215及同编号SEQ明细；FLOW-11201..11207；BR-11217..11233。

### Goal

同一新记录的配置/模板版本、归属、节点、执行段、结果、切换及同次结果可稳定查询，权限与状态校验集中且旧模型未被接管。

### Files

- `mock/business-flow.js`
- `js/components/business-flow-store.js`
- `js/components/brand-lead-store.js`

### Expected Change

- create：mock/business-flow.js、js/components/business-flow-store.js；旧数据模型不能表达新分类版本和模板实例，故新增领域文件。
- update：js/components/brand-lead-store.js，仅新增只读新业务锁定hook，不复制身份。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `config/requirement-analysis.json`
- `memory/project-structure.md`

### 字段落点

字段均来自SRC-001及只读field-map：FLD-011..FLD-023为台账/批次与状态；FLD-024..FLD-036为固定版本、节点、原段结果、责任与历史截止；FLD-037..FLD-052为配置版本。身份引用FLD-002、FLD-004、FLD-007..FLD-010。原型状态枚举仅表达冻结语义，不冒充正式API字段名；缺失/异常返回明确状态而非伪造成功值。

### Work

- 以冻结结构化SC/SEQ明细落实本方请求→当前上下文→提交复核→同次保存→明确结果/待核核对顺序。先约定window.BusinessFlowStore的配置、列表、详情、导入、分配、启动、结果、推进、转交、备用切换及同次结果查询接口；明确返回success/failed/unknown等原型状态与不能办理原因，方法命名可沿底座风格但语义不变。
- Mock集中品牌共用新分类、模板保存版本、主备映射、新记录及少量明确存量引用样本；线索和另一分类至少各一套字段。身份读取BrandLeadStore/AppState现有事实，记录只存稳定引用，不再维护第二份品牌/租户。
- 首条新记录可来自总部或门店；默认起始处理节点可表达当前负责租户CURRENT，合法下发节点职责为HQ、上交为STORE，再回当前负责处理节点；不把全部新记录硬锁总部。每次重入节点建新节点执行实例，只有跨租户接续才增培育轮次。
- 保存不可变分类/字段快照、主备版本、模板实例、当前节点及独立节点执行/轮次/段关联；按品牌+分类+编码唯一，跨分类同码保留；不按手机号合并，存量不初始化。配置编辑只影响后续新记录。
- 对每次动作复核当前角色、品牌/租户、归属、坐席本人范围、原节点/版本和已有执行资源。监管只有有权查询，不具有导入/分配/处理/转交/切换资格；品牌配置权不授全品牌数据权。
- 分配仅安排本租户责任，不改归属/指针且不自动起呼；启动须前段结束且结果已保存（首段无前段）。转交仅核执行结束及不再呼叫并核合法方向/节点，不额外要求结果先保存；成功同次保存归属、轮次与节点轨迹。
- 切备用只允许固定关联备用且当前主节点/负责租户匹配预配映射，无在途/排队/重呼和待核；同次保存事件与新指针，归属不变、不重放完成节点。结果保存状态单独保留；迟到/重复事件精确回原租户/轮次/段/节点版本，按发生时间裁剪历史。
- 同次请求保存实际结果，重复只读既有结果；明确失败不留半条业务结果，响应未知保留待核及核对同次实际结果能力，不用新请求盲目重办。模拟读失败与范围待核不转换为空列表。
- 所有新持久态使用alicti-v120-class-flow:，不清理其他前缀。BrandLeadStore.binding.hasLeads读取BusinessFlowStore.hasBusinessForTenant只读结论，覆盖新记录产生后的品牌/身份锁定；状态无法可靠读取时不放行，不跨两ledger双写归属。

### Acceptance

- 可核对固定快照不随新配置改写、同品牌同分类去重且跨分类同码独立、同次动作不重复执行/建轮/切换。
- 服务层直接调用亦拒绝越权、过期指针、资源不符、非法门店互转；启动与转交的保存条件分开。转出历史只含截止前发生结果，再次接收恢复当前身份范围。
- 新记录可让既有租户绑定保护锁定；旧记录无新模板实例，旧前缀数据及底座身份不被改写。

### Verification

- 对新增及修改JS执行node --check。由prototype-verifier使用临时VM/浏览器内脚本加载已声明mock及底座身份，检查配置版本、唯一性、动作准入、同次结果和原段归档，不在交付目录新增测试依赖。
- 记录新旧storage key差异；模拟读取失败/保存失败/响应未知，检查不报成功及同次重复不增数据。浏览器接入由03完成后复核。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- None。接口约定稳定后02与03可并行；01 owner负责共享Store及BrandLeadStore hook。

### Failure Handling

- 领域边界/FLD/SC/SEQ不一致回需求分析；代码错误留在01修复并重新独立核验。其他步骤发现Store缺陷交01 owner，不在页面绕过。

## Step 02: 提供品牌共用分类与模板版本配置

### 需求来源

FUNC-11209、FUNC-11210、FUNC-11211、FUNC-11212；PAGE-11205、PAGE-11206；ACTION-11210、ACTION-11211、ACTION-11212、ACTION-11213；AC-11219..AC-11224；SC-11207、SC-11208；SEQ-11207、SEQ-11208；FLOW-11204；BR-11218..11225、BR-11228、BR-11230、BR-11232。

### Goal

超管及本品牌管理员可创建/修改分类和模板，保存可识别版本、主备关联与接续映射，原实例保持固定引用。

### Files

- `js/pages/flow-configuration.js`
- `assets/css/flow-configuration.css`

### Expected Change

- create：新增两个品牌共用配置页面模块及局部样式；旧business-categories仅承载旧租户配置，不足以表达新范围。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `memory/project-structure.md`

### 字段落点

| 字段来源 | 页面区域与展示 | 格式/枚举/空值与验证 |
| --- | --- | --- |
| SRC-001；FLD-037、FLD-039、FLD-040、FLD-043 | PAGE-11205分类身份、编码名称及字段编辑 | 稳定ID只读，名称/编码名称文本，沿已有字段类型与必填编辑；缺失按相应字段校验，切分类后核对预览 |
| SRC-001；FLD-038、FLD-041、FLD-042、FLD-044 | PAGE-11205主备版本、接续映射、齐备提示 | 本品牌兼容已保存版本；主必于接新数据前齐备、备用0或1、非同版本；无映射不造接续点，核保存后版本 |
| SRC-001；FLD-045、FLD-046、FLD-047、FLD-048、FLD-049、FLD-050、FLD-051、FLD-052 | PAGE-11206模板名称/只读ID/版本与节点编辑 | 仅分配、现有方式处理、租户转交、结束；仅AI/预外呼/人工；无可达结束/悬空/非法职责目标反馈原因，不展示保存成功 |

### Work

- 读取冻结page_index/page_structure_atlas，沿业务配置→业务分类/流转规则模板层级注册页面；由03负责index、nav与权限接线。复用现有表单/字段类型/弹层及后台风格，不加入新依赖。
- 分类创建/修改区分意图，展示稳定标识、名称、编码名称、字段与必填、保存版本、主备版本、映射及齐备状态；主缺失可保存未齐备配置但不能接新数据，备用最多一个且可不配，主备不得同版本。
- 模板创建/修改区分意图，配置分配/现有方式处理/租户转交/结束节点及职责、方式、起始/合法边和可达结束；校验悬空/不可达/职责或方向非法，非线索示例只用租户内节点。保存原模板下新版本，不自动更新分类或实例。
- 界面提交携原版本和同次意图，Store再次核权/兼容/版本；按SEQ-11207/08展示取消不提交、校验原因、保存中、成功版本、保存失败和结果待核；待核先核同次结果，不新造发布/停用/删除。

### Acceptance

- 有权超管/管理员能分别完成分类创建与修改、模板创建与追加版本；运营/坐席及跨品牌直接调用被拒。
- 无主草稿、无备用、主备同版本、非法路径与无效映射有清晰结果。配置保存不运行；旧实例/旧配置保持且原字段名称/值快照可读。

### Verification

- node --check js/pages/flow-configuration.js；由prototype-verifier在本地HTTP核对两页字段、合法/非法保存、取消、待核同次结果及权限。
- 1440/1920下核对配置区和弹层可操作、无阻塞console/404；保存后重新打开核对版本与映射。02与03合并接线前可用临时受控harness核页，不新增交付文件。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-01；与step-03可并行，只拥有本步骤两个新文件。

### Failure Handling

- 页面问题在02修复；共享Store问题交01；业务能力、字段或权限不符回上游，不靠UI放宽。

## Step 03: 统一业务台账查询导入分配与入口

### 需求来源

FUNC-11213、FUNC-11214、FUNC-11217（详情定位关联FUNC-11207）；PAGE-11203、PAGE-11204入口；ACTION-11218、ACTION-11204、ACTION-11214、ACTION-11215；AC-11225..11229、AC-11236..11240；SC-11209、SC-11210、SC-11213、SC-11214；SEQ-11209、SEQ-11210、SEQ-11213、SEQ-11214；FLOW-11205、FLOW-11207。

### Goal

统一业务数据工作区显示同一台账、批次、分类导入与本租户分配；监管与业务身份按各自资格读取，菜单和直接访问一致。

### Files

- `js/pages/business-flow.js`
- `assets/css/business-flow.css`
- `index.html`
- `js/nav.js`
- `js/app.js`
- `js/alicti-storage.js`

### Expected Change

- create：js/pages/business-flow.js、assets/css/business-flow.css；旧线索页不能承载分类快照及新模板节点。
- update：index.html、js/nav.js、js/app.js，注册新页面/资源、隔离前缀及专属权限；js/alicti-storage.js仅将本轮存储prefix改为alicti-v120-class-flow:，不清理或迁移旧key。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `memory/project-structure.md`

### 字段落点

SRC-001；FLD-011..FLD-023覆盖PAGE-11203：分类/编码名称/分类字段摘要按保存快照；FLD-014、FLD-020、FLD-023按监管或当前/历史范围；FLD-015、FLD-019分别表达执行/保存与模板节点；FLD-016、FLD-021提供分类及字段预览；FLD-017、FLD-018展示逐行实际结果与批次定位；FLD-022只读区分新机制/存量。字符串按原语义展示、状态用冻结中文语义，未知不冒充空值。验证逐分类切换、逐行结果、历史摘要裁剪和失败/真空状态。分配字段复用FLD-034。

### Work

- 03 owner统一index加载顺序：底座身份/资源→新mock/共享Store→配置UI→业务UI；添加局部CSS，保证资源存在。为新页面添加专属可见/直达/动作资格，不扩大cloud.view或底座方式资源权。现有持久模块只读写alicti-v120-class-flow:下本轮key。
- 业务管理→业务数据承载PAGE-11203；业务配置两页面接入02注册；详情为记录入口不新增菜单。原线索/导入分配入口导向统一工作区，显式存量内部路由由05接续，保留原操作资格。
- 按品牌/租户/分类/编码/当前或有权历史/批次筛选同一Store；监管不切换租户身份、不建立第二表、不提供代导入/分配/处理。列表摘要按分类保存快照和历史截止裁剪，不泄露后续节点/结果。
- 按分类展示编码名称、字段/必填与预览，确认后导入；提交复核当前配置/资格。逐行成功、重复、错误、待核可核对，支持部分成功与全部重复无新行；重复不改原归属/字段/模板/历史，跨分类同码独立、同手机号不同编码独立。批次结果定位同一新台账记录。
- 列表分配复用Store，与详情分配同一能力：只列本租户合规坐席/任务，提交复核当前节点/归属、方式和资源；运行任务加入即起呼及在途并行安排拒绝。保存后责任改变但负责租户、模板指针不变，无自动执行。
- 加载、真实空列表、无权、读取失败、范围待核及提交结果未知分别呈现；保留条件或填写供核对，同次未知先查结果。打开详情时再次鉴权，具体节点办理由04实现。

### Acceptance

- 一台账展示至少线索类和另一分类、分类特有字段/编码名称与批次。导入成功行可继续分配/打开同一记录，不生成副本或自动呼叫。
- 菜单、伪造直达、跨品牌筛选、归属/节点过期提交均经过相同资格校验；监管只读。有权历史摘要按截止裁剪；不把错误当空列表。
- 旧导航可定位统一工作区且保留显式存量入口；现有底座菜单/资源资格与旧前缀内容保持。

### Verification

- 对全部本步JS执行node --check；本地HTTP检查新mock/Store/页面/CSS加载无404、console无阻塞错误。
- 由prototype-verifier执行线索/另一分类导入、部分成功/全重复/缺字段、同码跨分类、相同手机号不同编码、批次定位、坐席/任务分配与过期/无权拒绝；查询后打开详情再次鉴权。
- 1440/1920核对工作区筛选/列表/导入/分配弹层可操作；记录storage所有写入前缀并对照旧key未改。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-01；与step-02可并行。配置路由可先接注册约定，合并后复核两个入口。

### Failure Handling

- 接线/权限/前缀问题在03修复；Store缺陷交01、配置渲染交02。旧入口或P0冲突交05，不迁移旧数据解围。

## Step 04: 办理详情节点执行结果转交与备用接续

### 需求来源

FUNC-11204、FUNC-11205、FUNC-11206、FUNC-11207、FUNC-11214、FUNC-11215、FUNC-11216；PAGE-11204；ACTION-11205、ACTION-11206、ACTION-11207、ACTION-11208、ACTION-11219、ACTION-11216、ACTION-11217及列表详情入口ACTION-11204；AC-11202、11204..11213、11228..11235、11236..11240；SC-11203、SC-11204、SC-11205、SC-11206、SC-11210、SC-11211、SC-11212、SC-11213、SC-11214；SEQ同编号明细；FLOW-11202、11203、11205、11206、11207。

### Goal

当前负责方可分别主动办理合法动作，监管与历史身份只读有权资料；同记录原轮次/节点/段结果与切换事件可追溯。

### Files

- `js/pages/business-flow.js`
- `assets/css/business-flow.css`

### Expected Change

- update：接续03同一页面模块与局部样式，实现详情与各自办理弹层，不另建详情台账。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`

### 字段落点

| 来源字段 | 页面/区域 | 格式、空值与验证 |
| --- | --- | --- |
| SRC-001；FLD-024、FLD-027、FLD-030、FLD-035 | PAGE-11204基本与配置/当前节点 | 稳定记录身份及固定版本只读；字段名/值按快照；无备用明确“未配置”，存量不显示虚构实例 |
| SRC-001；FLD-025、FLD-031、FLD-033、FLD-036 | 原轮次/节点/段轨迹、执行与保存、人工结果及截止 | 执行与保存状态独立，沿现有结果字段；结果按发生时间归原段，截止不可判则范围待核，不返回越权/空成功 |
| SRC-001；FLD-026、FLD-032、FLD-034 | 后续节点、启动方式、本租户责任 | 只列固定允许边/合法方向及本租户合规资源；方式仅已有AI/预外呼/人工；不适用/在途/过期时提交复核拒绝 |
| SRC-001；FLD-028、FLD-029 | 主动备用切换确认 | 原因仅切换时必填；只列匹配当前主节点和负责租户的预配点，无备用/无映射给明确原因；核切后记录身份/归属不变 |

### Work

- 详情按稳定记录ID重新鉴权，显示固定分类字段快照、主备版本、当前节点职责/方式/允许路径、负责租户、本租户安排及原轮次/段轨迹；监管无代处理，已转出方只看截止前发生历史、后续节点/基本信息不扩权，再次接收恢复当前身份。跨租户录音不开放。
- 分配入口ACTION-11219复用03/Store能力；主动启动独立确认本次一种AI/预外呼/人工，复核节点、前段真实结束且已保存、当前资格/资源和精确段关联。启动受理先反馈，不同步等待异步结果或自动推进。Mock状态清楚标识，不调用真实执行服务。
- 分别展示已受理、执行中、结束待保存、已保存、失败/待核。人工结果提交核原段资格/真实结束，沿底座结果字段和快照；AI/预外呼Mock事件按原段归档。重复、乱序、推进/切备用后迟到仍归原轮次/原段/原节点版本，不按当前指针猜。未知/保存失败不开放下一方式。
- 人工确认推进只列固定版本合法同租户后续边与结束节点，独立提交原指针/版本；节点变化本身不建轮、不起呼。跨租户转交作为不同动作，合法转交节点仅总部→同品牌独立门店或门店→唯一总部；不能门店互转/跨品牌。
- 转交核执行结束且不再呼叫（通话/排队/重呼/证据未知拒绝），不额外加结果已保存要求；不得以勾选确认或整任务停止替代证明。成功同次保存目标归属、接续轮次、节点轨迹和转出截止；无需接收确认，下一处理仍需人发起且受原前段保存条件约束。
- 备用切换为另次主动操作，展示固定备用及匹配主节点/负责租户的预配接续点，必填业务原因；无备用/无映射/在途/待核不能切，切换本身不转租户/不重放完成节点、不自动回主。完整呈现操作者、时间、原因、原新版本/节点事件，未保存结果状态仍保留。
- 所有弹层区分提交前取消、提交中、条件拒绝、明确失败与结果待核；保留填写/当前上下文，待核先核同次实际结果，重复不再启动/推进/转交/建轮/切换。将可恢复反馈融入本步各动作，不另造重试管理功能。

### Acceptance

- 完成总部→门店→总部→再分发与门店自有→总部→门店两条路径，沿同一记录新增接续轮次；同轮换方式只新增执行段。
- 启动与推进分离，结束与保存分离；结束且不再呼叫但结果未存可合法转交，下一方式仍被保存条件阻断。
- 无权/已转出/监管不可业务办理；当前接收可看基本及历轮，原方仅见转出截止历史；无备用/无映射与非法方向、在途、未知均有原因。
- 切备用保留同一记录/归属/历史，事件完整；迟到结果落原段而非新模板，重复和待核核对不造成第二次业务结果。

### Verification

- node --check js/pages/business-flow.js；由prototype-verifier逐动作检查DOM及前后Store实际记录，执行FLOW-11202、11203、11205、11206主路径及明确异常分支。
- 重点对照SEQ-11203启动受理先返回/结果异步到原段、SEQ-11204/05单条结束且不再呼叫与原归属同次核对、SEQ-11206当前优先/历史截止、SEQ-11211启动与推进分别办理、SEQ-11212切换无在途且不改归属的顺序。
- 1440/1920核对详情/轨迹/所有确认弹层及错误反馈可读可操作，console/本地资源无阻塞问题。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-02、step-03；接续03文件，不能与03同时写同一文件。

### Failure Handling

- UI问题在04修复，原段/权限/原子性Mock/动作准入缺陷交01；冻结外部缺口仅保留风险，不虚构已接通或自动补偿。

## Step 05: 保护品牌租户P0并保留存量原处理

### 需求来源

FUNC-11201、FUNC-11202、FUNC-11203、FUNC-11208（存量接续关联FUNC-11207、FUNC-11213、FUNC-11217）；PAGE-11201、PAGE-11202及PAGE-11203/04存量入口；ACTION-11201、ACTION-11202、ACTION-11203、ACTION-11209；AC-11201、11203、11214..11218、11238..11240；SC-11201、SC-11202、SC-11215及存量SC-11209、SC-11214；SEQ-11201、SEQ-11202、SEQ-11215、SEQ-11209、SEQ-11214；FLOW-11201、FLOW-11207。

### Goal

品牌档案和租户同次关联P0在本轮独立状态中可持续使用，新业务产生后绑定锁定，旧记录仍保留原查询和原处理。

### Files

- `js/pages/brand-archives.js`
- `js/pages/account-tenant.js`
- `js/components/account-tenant-forms.js`
- `js/pages/brand-leads.js`
- `js/pages/customer-tasks.js`

### Expected Change

- update：品牌/租户页面仅做本轮状态与反馈兼容、保护既有P0；旧线索/导入入口提供统一新工作区及显式存量内部路由。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `memory/project-structure.md`

### 字段落点

SRC-001；PAGE-11201使用FLD-001名称、FLD-002稳定标识、FLD-003备注，文本/只读/选填按原定义。PAGE-11202使用FLD-004锁定原因、FLD-005创建资料、FLD-006结果定位、FLD-007当前品牌、FLD-008总部/门店、FLD-009本次品牌、FLD-010原租户身份；未知关联/历史状态明确失败或待核，不显示为未关联。验证必填、重名ID区分、唯一总部、同次保存及重新打开持久恢复。存量入口以FLD-022只读机制区分，不允许编辑接管。

### Work

- 沿用现有BrandLeadStore/AppState身份和原账号保护，不引入第二套租户ID。品牌登记/修改分别确认，名称去空格必填、备注选填、系统ID只读；允许重名但选择器/列表并列ID，改名不迁租户或重写历史。
- 创建租户必选本平台品牌及总部/门店身份，沿原字段/开通/账号资格和历史引用ID避让；同次可靠保存租户与关联，成功后列表定位、重新进入/刷新仍是同一记录；失败不留半条，结果未知先核同次，不重复创建。
- 已有历史但未关联租户允许首次品牌/身份绑定，仍核单品牌/唯一总部；绑定且有历史后禁止改品牌或身份，同原值重提合法。读取未知不当作无历史/未绑定放行。01只读hook覆盖新记录发生后的同一保护，UI只展示锁定原因，不写第二份身份或双账归属。
- 保留原brand-leads/customer-tasks的内部存量查询/处理路由；外部旧入口统一定位新工作区及相应批次。旧租户分类、旧批次/线索继续原处理，无新模板、无自动迁移/重绑/同名合并。可确证旧记录重复提交不造新实例，不能凭手机号猜存量。
- 取消不提交；加载/保存失败、结果未知和无维护资格明确反馈。普通租户管理员沿原资格只读本租户品牌资料，运营/坐席不开放维护。账号、唯一总部和历史引用保护按当前底座回归。

### Acceptance

- 品牌新增/修改独立成功；新租户品牌/身份必填、同次保存、列表持续可查询，重新打开/刷新可恢复；重复请求不新增第二租户，失败无孤立记录。
- 已有历史未绑定首次成功、绑定后改品牌/身份拒绝、同原值重提不误拒；新业务发生后也锁定。唯一总部、账号保护及历史引用ID避让保持。
- 存量可走原查询/处理，业务分类同名或手机号相同不被新模型接管；统一工作区新记录与旧样本边界明确且本轮存储独立。

### Verification

- 对本步所有修改JS执行node --check。prototype-verifier在1440/1920本地HTTP回归品牌登记/修改、创建租户同次保存、刷新恢复、取消、唯一总部/必填/ID冲突/账号保护与失败/待核核对。
- 创建租户并导入一条新业务后尝试换品牌/身份应由共享Store保护拒绝；并验证已有历史首次绑定与同原值重提。检查BrandLeadStore仅只读调用新业务hook，不双写台账。
- 从旧入口和存量内部直达检查原查询/原处理可操作；对照存量对象无模板实例、旧持久key与旧项目源码未变，console/资源无阻塞问题。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-01、step-03、step-04；BrandLeadStore共享hook归01 owner，若缺陷交其最小修复并复核。

### Failure Handling

- P0/账号/存量回归失败留在05定位，Store保护缺陷交01。禁止清理旧存储、迁移旧数据或放宽权限来获得通过。

## Step 06: 复用发布冻结业务场景图集

### 需求来源

冻结 business_scenario_atlas、7个FLOW/15个SC及其业务规则；覆盖业务上下文 FUNC-11201、FUNC-11202、FUNC-11203、FUNC-11204、FUNC-11205、FUNC-11206、FUNC-11207、FUNC-11208、FUNC-11209、FUNC-11210、FUNC-11211、FUNC-11212、FUNC-11213、FUNC-11214、FUNC-11215、FUNC-11216、FUNC-11217。本步骤不重复实现业务动作。

### Goal

交付业务流程图直接复用本轮冻结HTML，保持来源、完整语义和桌面宽图阅读能力。

### Files

- `flowcharts/business-process.html`
- `flowcharts/sequence-interaction.html`
- `config/requirement-analysis.json`

### Expected Change

- update：由官方publish-diagrams适配器同时产出两个图页和publication元数据；本步只验收业务图集，时序图集为脚本伴随输出，07独立验收。禁止手工编辑几何。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `config/requirement-analysis.json`

### Work

- 进入S7后执行python3 tools/import_analysis.py publish-diagrams .；使用config定位已验真的冻结HTML，由脚本注入来源meta与语义data属性，不重新生成/布局泳道或时序几何。
- 检查业务页包含FLOW-11201..11207与SC-11201..11215，保留判断、异常与回流；来源baseline/fingerprint为b56ec011a4f0eb64本轮，publication摘要来自同一冻结源。
- 保留上游全宽壳、折叠目录、宽图滚动、等比缩放、全屏及delivery-nav接入；不改成固定窄容器，不增加移动端任务。

### Acceptance

- 业务图集为本轮7FLOW/15SC完整冻结视图，data-flow-lane/node/edge与来源meta存在且可对应原输入。
- 1440/1920下宽图能滚动/缩放/全屏阅读，目录定位与业务导航有效，无资源/console阻塞。

### Verification

- 脚本发布后运行python3 tools/import_analysis.py verify-derived . --stage s7只读核对派生产物；不在S6实际发布。
- prototype-verifier采集business-flow图页证据，至少包含可见泳道/判断节点/连线等两类元素；比对来源meta和语义data属性，核对全宽目录与阅读控件。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- None；仅S7及以后执行发布。可与业务UI实施独立进行，07依赖本步输出。

### Failure Handling

- 完整性/派生比对失败停止图页交付，交总控检查导入与冻结源；不用手改HTML绕过，不修改已冻结包。

## Step 07: 验收冻结时序图并连接关联系统与交付导航

### 需求来源

冻结 interaction_sequence_atlas、SEQ-11201..11215、API-11201..11212及外部依赖事实；业务上下文 FUNC-11201、FUNC-11202、FUNC-11203、FUNC-11204、FUNC-11205、FUNC-11206、FUNC-11207、FUNC-11208、FUNC-11209、FUNC-11210、FUNC-11211、FUNC-11212、FUNC-11213、FUNC-11214、FUNC-11215、FUNC-11216、FUNC-11217，PAGE-11201..PAGE-11206。外部AI执行侧、云呼叫执行侧已在project事实出现，故填充关联系统。

### Goal

时序图保持冻结参与方与消息顺序，关联系统说明实际责任/接口状态，四核心交付视图可统一切换。

### Files

- `flowcharts/sequence-interaction.html`
- `related-systems/index.html`
- `config/nav.json`
- `js/delivery-nav.js`

### Expected Change

- verify-only：flowcharts/sequence-interaction.html，由06官方脚本产出；如派生内容不符仅重跑官方发布器。
- update：related-systems/index.html、config/nav.json；js/delivery-nav.js只在导航兼容确有需要时最小更新。

### Inputs

- `memory/project-startup-plan.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `docs/decisions.md`
- `config/requirement-analysis.json`

### Work

- 以06产出的冻结时序图为唯一交付页，核对SEQ-11201..11215的参与方/消息语义data与本轮来源meta；保留同步请求、即时受理反馈、异步结果、条件/互斥分支及待核顺序，不手改图形几何。
- 按project事实与接口索引填充related-systems/index.html：本方平台、AI执行侧、云呼叫执行侧的职责/数据去向与Mock限制，API-11203/04/05保持partial、API-11206/07/08/09保持missing，本方内部API-11201/02/10/11/12的not_required不当作生产已实现。
- config/nav.json保留业务原型、业务流程图、时序交互图、关联系统四核心交付项；delivery-nav只作统一切换。不得加入本轮未请求的说明文档/标注入口，也不将页面结构图额外计为交付功能。
- 图集按上游桌面全宽阅读壳验收，检查折叠目录、滚动、等比缩放、全屏与返回原型；业务页面仅维持既定1440/1920，不增加移动端图集适配。

### Acceptance

- 15SEQ完整呈现冻结参与方及消息，不把受理等同完成或异步事件改成同步等待；来源/语义与派生核对一致。
- 关联系统内容与冻结接口风险一致，不宣称真实服务接通；四核心视图相互可达，无说明文档/标注入口。
- 1440/1920桌面图集可阅读且原型返回有效，console/资源无阻塞。

### Verification

- 运行python3 tools/import_analysis.py verify-derived . --stage s7核对时序派生；prototype-verifier记录sequence-flow证据，至少包含参与方和消息箭头两类可见元素。
- 浏览器依次切换四核心交付项，检查相对资源、导航状态、图集控件及关联系统API状态；使用DOM核baseline/fingerprint、data-sequence-participant/message。
- Browser Evidence Tool: `playwright-cli when needed`，由prototype-verifier采集DOM/交互/console/资源/桌面截图证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；验证失败时使用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-06；不与06同时写图页。03入口资源完成后核对返回业务原型。

### Failure Handling

- 派生/来源问题交总控与06重跑官方适配器；导航/关联系统内容问题在07修复。任何接口事实变化回上游，不更改合同状态以通过。

## Step 08: 整合品牌单一分类事实与既有字段接口能力

### 需求来源

FUNC-11209、FUNC-11210、FUNC-11213、FUNC-11214、FUNC-11217；PAGE-11203、PAGE-11205；AC-11219、AC-11220、AC-11221、AC-11225、AC-11226、AC-11227、AC-11228、AC-11229、AC-11238、AC-11240；SC-11207、SC-11209、SC-11210、SC-11214及同编号SEQ；LOCAL用户能力恢复。LOCAL来源为用户本次明确纠正：“存量业务分类和业务分类合一菜单；原有数据归属东风日产；自定义字段和取数接口整合到新业务分类；恢复完整导入与分配，再从导入详情看业务数据”。具体实现优先级见D-003，不再重复确认。

### Goal

CustomerBusiness成为品牌分类、可复用字段库及flowBinding的单一配置事实源，BFS投影同一catalog和固定版本，原有数据明确属于东风日产且完整配置能力可复用。

### Files

- `js/components/customer-business.js`
- `js/components/business-flow-store.js`
- `js/components/business-configuration-usage.js`
- `mock/business-flow.js`

### Expected Change

- update：在原有完整组件与既有台账上整合品牌范围、配置引用和入口，不另建简化分类副本；各精确文件按本步骤责任修改。

### Inputs

- `docs/decisions.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/execution-steps.md`
- `memory/acceptance-map.md`

### 字段落点

SRC-001的FLD-011..FLD-023、FLD-037..FLD-044继续定位分类/批次/编码/字段/主备；LOCAL恢复原CustomerBusiness字段级schema与BusinessData字典字段，不手改物化field-map。字段/选项业务编码保持字符串；接口选择保留{code,name,entryId,sourceVersion,state,verifiedScope,sourceValues}或门店多选数组；空值/失效授权/源变化按原完整组件规则反馈。

### Work

- 复用CustomerBusiness完整schema/校验，将编辑范围从原tenant scope提升到授权brand scope；品牌身份只读BrandLeadStore。旧数据/旧分类/字段/取数条目按用户明确指令标记BRAND-NISSAN，保存稳定legacy来源映射，不按名称或手机号猜测合并，不给历史记录补模板实例。
- 统一分类保存原子包含fieldRefs及flowBinding（主备保存版本与mappings）；CustomerBusiness持有分类配置/字段库/可识别配置版本，BFS.catalogs/categories/saveCategory从该事实源投影或受控委托，不再保留可独立编辑的第二份categories。BFS现有记录categorySnapshot及历史原版本保持。
- 完整保留字段稳定id/label/businessKey、8种旧类型及现有phone兼容、option id/label/businessKey、enabled；分类refs独立配置顺序/enabled/required。保留interface的dictionaryId/useQueryConditions/depends/parameterBinding、来源cardinality/returnFields类型与值域、必需依赖和循环校验、预置Mapping车系保护。
- BusinessData既有组件继续持有取数能力/名称/启停/租户授权/sourceRevision/tenantRevisions，本步不改其源码或复制entry；旧来源Nissan metadata在统一投影附加。品牌配置共享不自动扩大tenantIds，原series/stores/mapping-series及DCC/Mapping状态保留。
- BusinessConfigurationUsage扩展统一品牌配置、BFS记录/批次/已保存快照及在编辑表单引用，保留查看使用位置、阻止有引用删除/改能力、确认时fresh token与版本复核、失败不破坏原资料。已有接口取数运行时继续使用原typed值与授权/来源版本，不降级成字符串。
- 先与09/10 owner锁定品牌selector scope、完整catalog、fieldRefs+flowBinding保存、版本/待核请求、批次记录映射合同；沿既有隔离前缀，不动旧项目和冻结事实文件。

### Acceptance

- 同品牌不同租户读同一分类及字段定义，BFS与CustomerBusiness的稳定ID/版本/字段/主备一致，不存在两处可分叉编辑。
- 旧分类、字段、接口及已有批次在东风日产上下文可定位；切其他品牌不泄漏。保存新配置不会重写旧快照、迁移存量或丢选项/接口依赖。
- 旧完整校验与引用保护可调用；越权、原版本过期、未知结果、存储失败不伪成功，原请求仍可核同次。

### Verification

- 对本步骤修改JS执行node --check；独立verifier按合同核品牌catalog一致、字段类型/option业务编码保真、接口依赖/值域/循环、主备职责路径及fieldRefs+flowBinding同次保存。
- 核旧来源BRAND-NISSAN映射、非Nissan隔离、字段/接口引用删除保护、已存快照及存量无模板；UI接入后复核同品牌两个租户看到同配置但执行与接口资源资格不扩张。

- Browser Evidence Tool: `playwright-cli when needed`，由独立prototype-verifier采集字段、交互、console、资源与1440/1920证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；失败定位用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-01..step-07为既有实现参考；本轮先独立完成并验证step-08，再放行09/10实施。

### Failure Handling

- 失败留在当前步骤修复并重新独立核验；跨模块缺陷交对应owner。不清存储、不削减旧能力、不通过扩大权限或复制第二套分类事实解围。用户补充已经明确，其实现纠错不再作为需确认问题。

## Step 09: 复用完整分类编辑器与品牌三页签

### 需求来源

FUNC-11209、FUNC-11210（模板页保留FUNC-11211、FUNC-11212）；PAGE-11205、PAGE-11206；ACTION-11210、ACTION-11211、ACTION-11212、ACTION-11213；AC-11219..AC-11224；SC-11207、SC-11208及SEQ-11207、SEQ-11208；LOCAL用户能力恢复。LOCAL来源为用户本次明确纠正：“存量业务分类和业务分类合一菜单；原有数据归属东风日产；自定义字段和取数接口整合到新业务分类；恢复完整导入与分配，再从导入详情看业务数据”。具体实现优先级见D-003，不再重复确认。

### Goal

唯一业务分类菜单呈现品牌selector及业务分类/自定义字段/取数接口三页签，原完整编辑与预览保留，分类编辑器内直接维护主备及映射；模板页继续独立保存版本。

### Files

- `js/pages/business-categories.js`
- `js/pages/flow-configuration.js`
- `assets/css/business-categories.css`
- `assets/css/flow-configuration.css`

### Expected Change

- update：在原有完整组件与既有台账上整合品牌范围、配置引用和入口，不另建简化分类副本；各精确文件按本步骤责任修改。

### Inputs

- `docs/decisions.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/execution-steps.md`
- `memory/acceptance-map.md`

### 字段落点

SRC-001：FLD-037..FLD-044在原完整分类editor中呈现，FLD-045..FLD-052用于保留模板页。LOCAL继承旧field id/label/type/businessKey/options{ id,label,businessKey }及interface依赖字段，分类ref显示与必填独立；来源/值域不兼容时明确原因，旧已存字段/名称/值快照不随实时定义改写。

### Work

- BusinessConfiguration作为统一业务分类main，使用08品牌scope/canonical catalog，旧“存量业务分类”与brand-simple分类列表不再并列；三个页签读同一品牌上下文。原tenant selector改成brand selector，不将同品牌拆回多个tenant分类副本。
- 完整保留原categoryEditor/fieldEditor/interfaceEditor/preview及字段新增后加入分类、共享字段选择、顺序/显示/必填、字段/选项业务编码、预置统计字段保护、必需依赖补齐、查询兼容解释、取消草稿/错误定位/启停/使用情况与安全删除原能力。
- 在原categoryEditor中追加主模板版本、可选备用及职责接续映射，读取08 flowBinding合同；唯一保存按钮一次提交fieldRefs+flowBinding，不分别向CustomerBusiness和BFS双写，不覆盖原版本快照。
- FlowConfiguration只保留流转模板页面及可复用flowBindingEditor helper，不再注册单独的简化品牌分类列表/字段编辑器。保留模板图职责/路径校验、版本、失败/未知核对与持久pending发现。
- 取数接口页签嵌入原business-data-dictionary页面，保留超管系统字典维护资格；本品牌管理员管理分类/字段但只选择其租户有权且启用的接口，不因此获得全局能力维护/授权资格。样式只处理整合后的布局、drawer可滚动及错误反馈，避免内容截断。

### Acceptance

- 一个业务分类入口即可完整编辑旧8类型/现有phone字段、选项业务编码、接口依赖及主备映射；原完整预览/引用保护/启停/安全删除可用。
- 同品牌管理人员配置互见，其他品牌隔离；超管与管理员权限、接口租户授权及直接访问复核一致。
- 分类完整保存产生同一版本，刷新可恢复，失败保留全部草稿；持久unknown能核原请求而不重发。1440/1920下原复杂字段editor及主备/映射内容可滚动看到。

### Verification

- 修改JS执行node --check；独立verifier操作三个页签与分类→新建字段→加入→调序→显示/必填→主备关联→完整预览→一次保存。
- 覆盖8种旧字段+phone兼容、单/多选业务编码、独立/必需/可选接口依赖及错误、Mapping固定车系、取消/失败/unknown刷新恢复、引用保护及两个桌面宽度。

- Browser Evidence Tool: `playwright-cli when needed`，由独立prototype-verifier采集字段、交互、console、资源与1440/1920证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；失败定位用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-08独立验证通过后落盘；可与step-10按各自文件并行，09不写导航/导入文件。

### Failure Handling

- 失败留在当前步骤修复并重新独立核验；跨模块缺陷交对应owner。不清存储、不削减旧能力、不通过扩大权限或复制第二套分类事实解围。用户补充已经明确，其实现纠错不再作为需确认问题。

## Step 10: 恢复完整导入分配与批次内业务数据导航

### 需求来源

FUNC-11213、FUNC-11214、FUNC-11217、FUNC-11207；PAGE-11203、PAGE-11204；ACTION-11214、ACTION-11215、ACTION-11218、ACTION-11204、ACTION-11219；AC-11225..AC-11229、AC-11236..AC-11240；SC-11209、SC-11210、SC-11213、SC-11214及同编号SEQ；LOCAL用户入口与原能力恢复。LOCAL来源为用户本次明确纠正：“存量业务分类和业务分类合一菜单；原有数据归属东风日产；自定义字段和取数接口整合到新业务分类；恢复完整导入与分配，再从导入详情看业务数据”。具体实现优先级见D-003，不再重复确认。

### Goal

恢复完整导入与分配入口，以批次列表→导入详情→本批业务数据→记录详情为实际路径；新旧数据在一致品牌/分类上下文内定位并保留完整既有分配及处理能力。

### Files

- `js/pages/customer-tasks.js`
- `js/pages/business-flow.js`
- `js/components/customer-followup.js`
- `js/components/business-interface-field.js`
- `js/components/business-store-picker.js`
- `js/nav.js`
- `js/app.js`
- `assets/css/business-flow.css`
- `index.html`

### Expected Change

- update：恢复customer-tasks/business-flow的完整批次入口与数据路径，nav/app/index及CSS按实际接线最小更新；customer-followup、business-interface-field、business-store-picker仅对原完整表单复用适配所需部分update，其余保留原能力。

### Inputs

- `docs/decisions.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/execution-steps.md`
- `memory/acceptance-map.md`

### 字段落点

SRC-001：FLD-011..FLD-023、FLD-024..FLD-036继续用于分类/编码/批次/详情/责任/原历史。LOCAL恢复原CustomerTasks的批次name/createdAt/createdBy、rows id/name/phone/note/externalDocumentId/businessType/importedFields、ownerId/taskId/method/history/calls映射；导入实际结果按成功/重复/失败/待核实报，源字段保留字符串/快照，历史数据不伪造模板。

### Work

- 复用原CustomerFollowup完整表单、BusinessInterfaceField与BusinessStorePicker，按08 followupContext/formCatalog/saveResult.rich values合同接到原节点执行段；跟进字段required用于人工结果保存，与基础导入schema分开。仅为接线适配修改三个组件，不重写8类字段或放宽原interactive/来源/租户授权保护。
- 导航移除重复“存量业务分类”，统一业务分类的旧直接路由到09页签；恢复【导入与分配】主要入口，原始customer-tasks不再被强制跳转到简化业务记录列表。business-records与详情作为批次内真实业务数据入口，监管按原管理范围保留查看能力。
- 复用CustomerTasks原批次名称/类型/时间/进度、查询重置、批次详情待分配/已分配/全部、全选/已选计数、单条/批量分配、坐席不可选原因和重分配条件、任务关联/缺失恢复/原历史等完整能力；不以一张逐行小表替代。
- 恢复原导入完整流程：批次名、分类选择、CSV读取/粘贴、样例、表头/可选来源字段说明、预览/错误行/部分成功、确认后进入同批详情。新机制仍按品牌+分类+编码识别业务记录，不退回以手机号合并新业务；原存量旧去重/处理语义继续保留。
- 导入详情呈现本批业务数据与既有分配状态，记录入口指向稳定recordId/legacyRef；批次名/tenant/分类版本与recordIds映射交08合同消费，详情/分配不复制第二份记录或通过UI双账写入。旧东风日产批次可从同一入口继续原处理，不自动建模板。
- 完整保留原人工、预外呼、IVR分配入口/既有任务能力及资格保护；新模板记录的方式/节点/资源仍按08合同与既有能力映射核验，不把旧IVR入口静默删除，也不新增供方能力。分配仅安排责任，不自动呼叫；原DCC受管任务锁、任务状态/在途/账号/坐席/本人/历史权限继续适用。
- index仅做所需资源顺序/注册接线，app/nav只做上述入口和专属资格兼容，不扩大cloud.view/全局接口授权；保留独立前缀及四核心交付导航。

### Acceptance

- 用户可从【导入与分配】完成原完整导入，再进同批详情分配/查看业务数据/打开同一记录；已分配/待分配/全部、选择/批量/原因提示等完整原能力可操作。
- 旧数据、分类、批次在东风日产品牌上下文可查且继续原处理，其他品牌不会混入；新导入分类字段/版本与08单一catalog一致，重复不覆盖原归属/历史。
- 新记录职责、前段/结果/归属/转交/备用规则及监管只读不变；分配/入任务不自动启动，资源和DCC受管锁不被绕过，直接路由与菜单一致鉴权。

### Verification

- 修改JS执行node --check；独立verifier从真实导航跑“批次导入→校验→部分成功→导入详情→待/已分配→人工/预外呼/IVR既有分配路径→本批业务数据→记录详情”。
- 回归旧样本东风日产归属、既有任务/坐席原因/缺失恢复/DCC锁、跨品牌直达拒绝、当前/截止历史、同批记录稳定映射、重复/过期/unknown、1440/1920及console/资源/四交付。

- Browser Evidence Tool: `playwright-cli when needed`，由独立prototype-verifier采集字段、交互、console、资源与1440/1920证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；失败定位用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-08独立验证通过后实施；与step-09文件互不重叠，可按总控放行并行。集成核验要求08/09/10全部完成。

### Failure Handling

- 失败留在当前步骤修复并重新独立核验；跨模块缺陷交对应owner。不清存储、不削减旧能力、不通过扩大权限或复制第二套分类事实解围。用户补充已经明确，其实现纠错不再作为需确认问题。


## Step 11: 删除未引用模板并保护全部引用

### 需求来源

LOCAL：用户本次明确反馈模板页新增、编辑、删除不可用或不明确，并要求可操作的删除；D-005记录本地原型授权。承载页面为PAGE-11206。模板删除是本次LOCAL新增扩展，不属于原FUNC-11211/11212；冻结BR-11224及原排除项原文保留，本地执行冲突以用户指令及D-005为准，不伪称上游已重冻。

### Goal

有配置资格的超管或本品牌租户管理员可删除无任何引用的本品牌模板；任何分类、历史配置、记录或待核引用均可靠阻止删除并给出原因。

### Files

- `js/components/business-flow-store.js`
- `js/components/customer-business.js`

### Expected Change

- update：BusinessFlowStore增加模板删除与只读删除资格/引用原因核对；CustomerBusiness仅提供必要的完整分类/历史绑定引用读取或保留支持，不改变其品牌单一配置源职责，不改字段schema或已有记录。

### Inputs

- `docs/decisions.md` 的D-005
- `memory/field-map.md`
- `memory/requirement-analysis-baseline.json`
- `memory/execution-steps.md` 的step-08/09
- `js/components/customer-business.js` 的品牌分类、flowBinding、历史/归档配置
- `js/components/business-flow-store.js` 的模板版本、records与requests

### 字段落点

SRC-001的FLD-046（保存版本）、FLD-049（模板名称）、FLD-050（稳定标识）及FLD-038/042（分类主备引用）用于稳定定位和引用解释；删除资格、引用原因、确认与结果属于D-005的LOCAL交互，不手改只读field-map或补造上游FUNC/字段ID。

### Work

- 使用现有配置身份和品牌范围核对每次查询与删除：仅有权超管或本品牌管理员，跨品牌、运营、坐席以及资格失效请求拒绝。读取资格不能自动赋予删除权。
- 以稳定templateId检查全部保存版本的引用，不仅检查当前版本：CustomerBusiness当前分类、历史配置/归档flowBinding及原来源配置的main/backup/mappings；BFS既有记录categorySnapshot、固定主备/templateRef、原节点执行/段/切换历史，以及所有尚待核请求的原/新模板引用。不得因改名、分类删除/改绑或指针切换漏掉历史引用。
- 默认仅在完整读取后证明无任何分类（包括历史配置）、记录或待核引用时允许删除；引用中返回可读原因与有权范围内定位信息。引用读取失败/范围待核时禁止删除，不当作无引用。不得为删除清除引用、改绑分类或迁移记录。
- 删除提交时重新核对权限、目标存在、原版本及引用最新状态；检查与保存须在受控提交中完成，防止打开确认后新增引用仍被删除。取消不变更；保存失败不消失，响应未知先核同次结果而不重复提交，刷新后仍可定位需要核对的原请求。
- 删除只移除被允许的模板及其未引用保存版本，不改原记录/分类快照，不改变保留模板版本的不可变性；重复请求核同次实际结果，不新增发布、停用、批量删除或自动清理能力。

### Acceptance

- 同品牌有权人员可明确删除无引用模板并在刷新后确认列表不再出现；无权/跨品牌/过期请求不能删除。
- 任一当前或历史分类、记录/原节点/原段、待核请求引用均阻止删除并解释原因；引用读取失败和确认后新引用同样不放行。
- 取消、明确失败、结果未知及重复核对均不造成误删或修改现有实例/历史；本地扩展不改变原FUNC计数。

### Verification

- 对实际修改JS执行node --check；由独立prototype-verifier建立无引用模板，核删除资格→确认→删除→刷新持久结果与跨品牌/运营拒绝。
- 逐组注入或配置当前分类、已改绑/历史分类、记录固定版本、原节点/段、待核请求引用以及引用读取失败；核原因与无副作用。确认打开后再增加引用，提交必须被拒。检查未知同次结果/重复请求/取消与原数据保持。
- Browser Evidence Tool: `playwright-cli when needed`；由独立verifier采集列表、原因及确认/结果DOM证据。
- Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`；失败定位用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-08/09/10的统一配置与记录引用为当前底座；先完成并独立核验step-11，step-12再接删除UI。源业务文件仅按本步骤精确边界修改。

### Failure Handling

- 删除引用覆盖或原子提交失败留在step-11修复；不能降级引用保护或清理数据绕过。正式基线尚未重冻仅作D-005来源边界记录，不阻断已授权本地实现，不再向用户重复确认。


## Step 12: 明晰模板操作并从空节点逐个配置

### 需求来源

LOCAL：用户明确模板新增、编辑、删除不可用/不明确，新建不得带预设节点，点击添加节点必须为空，由超管/租户管理员逐个配置。既有创建/编辑仍对应FUNC-11211、FUNC-11212、PAGE-11206、ACTION-11212、ACTION-11213、SC-11208、SEQ-11208、AC-11222/11223/11224；删除仅依据D-005的LOCAL新增授权，不将删除算入这些FUNC。

### Goal

模板列表清楚提供新增、编辑、删除；新建无预设节点，人员逐个添加空节点并明确配置类型、职责、方式和路径；编辑追加版本，引用保护与删除结果在界面可理解。

### Files

- `js/pages/flow-configuration.js`
- `assets/css/flow-configuration.css`

### Expected Change

- update：仅模板列表、模板编辑器及其样式；保留统一业务分类的flowBinding helper，不再新增另一个分类列表，不改导航/批次入口。

### Inputs

- `docs/decisions.md` 的D-005
- `memory/field-map.md`
- `memory/execution-steps.md` 的step-11
- `js/pages/flow-configuration.js` 的现有模板页和绑定helper
- `js/components/business-flow-store.js` 的保存版本与删除/引用保护合同

### 字段落点

SRC-001：FLD-049模板名称、FLD-050系统只读ID、FLD-046版本、FLD-052节点配置、FLD-051职责/租户范围、FLD-048处理方式、FLD-047起始/后续路径、FLD-045保存前校验。新建和添加节点的空值/选择提示遵循本次LOCAL用户要求，删除状态/原因不新编FUNC或FLD。

### Work

- 以现有后台样式呈现明确的模板名称、品牌、系统ID、保存版本及独立新增/编辑/删除入口。用户能看清当前操作及结果；引用模板的删除入口展示不能删除的原因，不用无反馈按钮或静默失效掩盖受限状态。
- 新建模板初始name为空、startNodeId为空、nodes为空，展示“尚未添加节点”和明显“添加节点”。不得预填分配→处理→结束、默认人工方式或自动连线；已有模板编辑加载原版本内容，保存仍追加新版本。
- 每次添加节点仅生成内部稳定只读nodeId，其名称、类型、职责、方式、目标和后续路径均未选择：name/type/duty为空，methods/next为空，targetKind为空。使用“请选择”或清楚空态；人员逐个配置，不默认PROCESS/CURRENT/MANUAL，不自动选择起始节点或连下一节点。
- 根据所选节点类型清楚展示相应字段及合法选择：分配、现有方式处理、租户转交、结束；职责CURRENT/HQ/STORE，已有AI/预外呼/人工方式，转交目标与职责方向相容，结束无出口。起始节点、可达结束/职责路径及主备兼容继续调用原保存校验，不新增自动调度或外部执行能力。
- 空模板、空节点/缺必填、无合法路径等给字段/节点可定位原因并保留草稿；新增/编辑明确保存成功与新版本，取消不保存，失败/待核先核同次结果，既有模板/绑定helper及记录快照不改。
- 删除接step-11合同：先显示资格/引用原因，无引用时明确确认对象和影响；确认再由Store复核。取消不删除，失败/未知不宣称消失，仍待核时保留核同次结果入口；不得在UI直接删数组或自动解除引用。

### Acceptance

- 超管与本品牌管理员能明确发起新增、编辑或删除；引用/无权受限状态有理由，删除仅LOCAL授权，编辑新增版本且原版本/实例保持。
- 新建可观察为0节点/空起始；每次添加节点呈空名称/类型/职责/方式/目标/后续，内部ID只读，均由人逐项配置后才保存。
- 完成合法配置可保存并重新打开；无节点、未选类型/职责/方式、不可达结束等错误可定位，取消/失败/待核不丢填写，1440/1920下表单及操作可读可滚动。

### Verification

- node --check js/pages/flow-configuration.js；独立prototype-verifier从真实模板列表逐项点击新增/编辑/删除，观察对话框、可见字段、版本与实际Store结果，检查按钮/直接调用均按当前权限。
- 新建断言nodes=0且无预选起始；连续添加两个节点分别断言所有业务字段空值且无预选方式/路径，再逐项配置有效起始和结束保存。编辑后核旧版本及已绑定记录不变。
- 浏览器覆盖引用原因、无引用确认/取消/成功、保存/删除失败与unknown核对、缺字段/非法路径错误定位；1440/1920截图检查操作清晰、内容完整、console/资源无阻塞。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `superpowers-pm-prototype/skills/verification-before-completion`，失败用 `superpowers-pm-prototype/skills/systematic-debugging`。

### Verification Skill

- prototype-verifier

### Dependencies

- step-11独立验证通过后接删除；已有step-09模板页及统一flowBinding helper为底座。12不与11同时写共享Store文件。

### Failure Handling

- UI可用性/空值/交互问题留在step-12修复，删除资格/引用错误交step-11 owner。不得通过添加预设节点、跳过校验或扩大权限修复；不修改冻结事实、工作流或验证状态。
