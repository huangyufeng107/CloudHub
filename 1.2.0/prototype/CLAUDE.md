# 项目协作规则

@memory/project.md
@memory/project-startup-plan.md
@memory/business-rules.md
@memory/feature-list.md
@memory/source-materials.md
@memory/open-items.md

## 本地运行

在项目根目录执行以下命令启动本地 HTTP 服务：

```bash
python3 -m http.server 8080
```

然后在浏览器中打开 http://localhost:8080

> 注意：本项目通过 fetch 加载 `config/nav.json`，必须通过 HTTP 服务器访问。
> 直接双击 `index.html`（file:// 协议）会导致导航菜单无法加载。

## 语法校验

```bash
# 校验所有 JS 文件语法
find . -path './tools/prototype-loop-orchestrator' -prune -o -name '*.js' -print -exec node --check {} \;
```

## Loop 阶段预检

进入下一阶段前运行对应门禁：

```bash
python3 tools/loop_run.py check . --preflight-stage s4
python3 tools/loop_run.py check . --preflight-stage s6
python3 tools/loop_run.py check . --preflight-stage s7
python3 tools/loop_run.py check . --preflight-stage s8
python3 tools/loop_run.py check . --preflight-stage s9
python3 tools/loop_run.py check . --preflight-stage final
```

预检失败时必须回到提示的阶段补齐产物，不能继续实现、标注或交付。

每个阶段完成后必须通过 `python3 tools/loop_run.py complete . --stage Sx ...` 更新 `config/workflow.json` 并追加 `memory/stage-log.md`。不要手写阶段完成或手动把阶段标记为 pass。

## 开始工作前

1. 阅读 `memory/project-startup-plan.md` 了解启动时的初始规划；S2 后该文件只读，不得回改。
2. 阅读 `memory/project.md`、`memory/business-rules.md`、`memory/feature-list.md`、`memory/source-materials.md`、`memory/field-map.md` 和 `memory/open-items.md`，这些文件是 S3 后的当前项目事实。
3. 若 `config/requirement-analysis.json` 的 mode 为 `imported`，读取 `memory/requirement-analysis-baseline.json`，并把冻结基线中的业务事实视为只读。
4. 涉及历史变更时阅读 `docs/decisions.md` 和 `memory/change-log.md`。
5. 涉及页面标注时以 `.clauderules` 为唯一规则源，并优先引用 `memory/source-materials.md` 中的来源编号和 `memory/field-map.md` 中的字段编号。
6. 先理解现有代码和逻辑；非必要不得修改既有业务板块。

## 项目执行边界

- 未完成 PM 目标、范围、核心流程、数据对象和交付目标确认前，不进入实现。
- S1 未写入 `memory/project-startup-plan.md` 前，不进入 S2；S2 后不得修改该文件，只能作为溯源读取。
- S2 未写入本文件的项目级执行规则前，不进入 S3。
- S3 未初始化项目记忆、业务规则、功能清单、资料记录、字段映射和开放问题前，不进入拆分或实现。
- 实现必须以 `memory/project.md`、`memory/business-rules.md`、`memory/feature-list.md`、`memory/source-materials.md`、`memory/field-map.md` 和 `docs/decisions.md` 为准。
- 已导入需求分析基线时，不得在原型 Loop 内改写其范围、规则、功能、接口结论或图形几何；业务变化必须回到需求分析 Loop 重新冻结。
- 冻结输入不止功能清单：还包括基础确认事实、业务流程/泳道、交互时序及其 SC/SEQ 明细、接口核验和页面规划。按当前步骤从已验证入口读取，将时序与分支落实到页面状态、Mock 和验收；不能只发布图页。
- LLM Wiki 只由需求分析 Loop 消费。原型不查询知识库、不读取 query/loop-context 正文；新 Wiki 材料先回上游分析。包内原始证据仅供脚本校验完整性，来源元数据只用于追溯。
- 如果启动规划、资料和项目记忆之间冲突，先回到需求确认或记录 open item，不直接实现。

## 修改约束

- 本项目是无构建步骤的静态前端原型，入口为 `index.html`。
- 可复用 B 端公共组件放入 `js/components/`，页面逻辑放入 `js/pages/`。
- 修改业务规则后同步更新 `memory/business-rules.md`（该文件已被 CLAUDE.md 自动加载）。
- 功能范围和说明必须与 `memory/feature-list.md` 中的 `FUNC-*` 一致；原型页和操作保留上游 ID。
- 新增或使用外部资料后同步更新 `memory/source-materials.md`。
- 涉及 API 字段、参考项目字段、枚举、表格列、筛选项或详情字段时，同步更新 `memory/field-map.md`。
- 未确认的问题写入 `memory/open-items.md`（该文件已被 CLAUDE.md 自动加载）。
- JS 修改后执行语法检查；资源路径修改后进行浏览器验证。
- 进入实现、全局验证、标注和交付前必须通过对应 `tools/loop_run.py check` 阶段预检。
- 阶段完成后使用 `tools/loop_run.py complete` 更新阶段状态，不能只在对话上下文中说明。
- 验证失败和熔断计数必须写入 `memory/circuit-state.json`，不能只写在对话上下文里。

## 安全规则 (Safety Rules)

- **数据与逻辑分离**：所有大型 B 端数据集和 Mock 表格必须存放在 `mock/data.js` 中。严禁在 `js/pages/` 内部硬编码原始数据表。
- **配置文件架构分离**：CLAUDE.md 严格限定于本地开发/校验命令（运行、测试、语法检查等），而 `.clauderules` 专门用于页面标注系统的安装、维护和运行时规则。


## 本项目 v1.2.0 执行约定

- 项目目录仅为本版本的独立原型副本；1.1.1源目录与其批准记录由原版本维护。当前版本标记是v1.2.0，共用同一项目台账。
- 本轮业务事实采用 config/requirement-analysis.json 指向的正式冻结包。7 FUNC、4个增量PAGE、8 ACTION、16 AC保持其上游ID和单一操作边界；底座其他既有菜单与页面作为保留项，不重新计本期功能。
- Baseline ID：`ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-564ca68ff7b5d6c7`。
- Baseline fingerprint：`564ca68ff7b5d6c7b9845d5fd5f771eb4581dc8d08c2fb681ae282fd2571133a`。
- Manifest SHA-256：`65983c3a228bc41dd47300da1a2a13b7fda7e62ef5700fb0306f0646aae6802e`。
- S1原型专属方案以 memory/project-startup-plan.md 为准，须由PM实际确认后通过approve-plan绑定本文件、启动计划及manifest；S2完成后两份启动文件只读。当前接入不代表原型实现已完成。
- S3必须用 tools/import_analysis.py materialize . 从冻结包确定性生成事实记忆；导入模式下五份派生事实记忆和冻结业务JSON只读，业务变化回需求分析Loop，不能按通用同步规则手改派生事实。
- 采用 reviews/base-copy/base-capture.json 锁定的1.1.1最终模拟快照；保留完整外壳、既有菜单、账号/平台/租户/坐席上下文、通话草稿与字段快照保护，具体承接按启动计划。源版本后续修改不自动吸收。
- reviews/base-copy/upstream-observation.json记录接入现场已有新1.1.1正式需求冻结；这是后续观察，不改写1.2.0包内ISSUE-11214历史记录，不继承旧产品或运营批准。
- 演示默认桌面1440/1920，沿用深蓝侧栏、白色表格卡片和#1677ff主按钮；原生HTML/CSS/JavaScript，Mock数据集中管理，无构建依赖。原型专属方案以PM的S2批准为准。
- S7实施时先隔离所有本版本可写持久化和模拟样本为v120，再开放演示；不使用、清空或迁移用户既有版本存储。演示重置只影响本版本Mock。
- 启动本次培育段、执行结束、归档结果独立反馈。前段结束且结果保存后才允许另次人员启动下一段；转交按冻结的单条执行已结束且确认不再呼叫及归属/岗位/品牌/方向/有效目标条件校验，不额外发明准入。
- 本次转交归属及接续轮次保存结果未知时不提示成功，先核对实际办理；同次请求不重复转交或建轮。保持转出截止历史、再次接收优先当前身份和同品牌编码唯一。
- 保留五项已接受设计风险及其研发补证责任。Mock状态明确标为模拟，不编造正式接口路径、鉴权、事件或真实不再呼叫证明。使用本地数据演示，不调用真实供方或外部业务系统。
- 既有顶部AI外链只是底座导航行为；它不是本期AI段受理、执行或保存成功的证据。线索详情内AI培育以本地Mock逐项反馈，不扩展SSO或完整AI工作区。
- 冻结HTML图集在S7通过publish-diagrams复用，不重算几何；实现与验收必须落实相关FLOW/SC/SEQ，图页可打开不能替代业务交互验收。
- 原始inputs/Wiki/query仅供脚本做完整性检查；本期只消费当前baselineRoot的冻结事实。底座附带的旧导入目录不作当前事实源。
- 本轮功能说明文档不生成；页面标注不生成。可选交付仅按后续用户明确请求和工作流入口变更。
- 只在S6计划后按单步修改并核验；原型最终验证、业务/运营批准及正式产品交接分别记录，不用上游G3或技术通过代替人的批准。
