---
name: prototype-builder
description: 用于 S7 原型制作。按项目执行步骤逐项实现并验证，记录变更、验证和熔断证据，阶段推进由总控负责。
---

# 原型实现构建器

图集按需：读取冻结 handoff.diagram_deliverables；新包默认无图，旧包无字段时仍需两图。下文生成、发布和导航规则按各图集的选择分别执行。未请求不生成、不显示入口；页面结构和 FLOW/SC/SEQ 交互事实仍消费。补图请求回需求分析登记、核验并重新 G3，不能在此修改冻结选择。发布已请求图集使用 publish-diagrams，同时同步导航开关。

使用本技能，在 S6 拆分完成后，按 `memory/execution-steps.md` 的步骤逐项实现原型页面、样式、mock 数据和交互，并在每一步完成后调用验证能力。

本技能只对 S7 阶段内的实现闭环负责：读当前步骤、改业务原型文件、调用验证支持、记录变更和验证证据。阶段推进由总控脚本完成。

## 适用阶段

- S7 实现与单步验证循环

## 调用前置条件

- S0-S6 已按顺序完成。
- `python3 tools/loop_run.py check . --preflight-stage s7` 已通过。
- `memory/execution-steps.md`、`memory/acceptance-map.md` 和 `memory/task-plan.md` 已存在且不是占位内容。
- 项目级 `CLAUDE.md` 已写入，并引用当前项目记忆。

如果前置条件不满足，不要开始写页面代码；先把缺口反馈给总控。

## 输入

默认读取：

- `CLAUDE.md`
- `memory/project.md`
- `memory/business-rules.md`
- `memory/feature-list.md`
- `memory/requirement-analysis-baseline.json`（导入模式）
- `memory/source-materials.md`
- `memory/field-map.md`
- `memory/project-structure.md`
- `memory/task-plan.md`
- `memory/execution-steps.md`
- `memory/acceptance-map.md`
- `memory/project-startup-plan.md` 的样板页、视觉基调、验收视口与交互表现参考；S2 后的展示调整读取 `docs/decisions.md` / `memory/change-log.md`，不回改启动快照
- `assets/css/project-theme.css`（本项目视觉覆盖层；缺失时从模板补建，不覆盖业务样式）
- 当前步骤涉及的页面、脚本、样式、mock 和配置文件

按需读取：

- `memory/open-items.md`
- `docs/decisions.md`
- `memory/circuit-state.json`
- 当前步骤失败时的最近验证记录
- 当前步骤引用的冻结基础事实、SC/SEQ 结构化明细及图集对应部分、接口核验结论；从已验证 entrypoints 定位，不回查 Wiki

## 输出

必须生成或更新：

- 当前步骤涉及的业务原型文件，例如 `index.html`、`pages/**/*.html`、`assets/css/**/*.css`、`js/**/*.js`、`mock/**/*.js`、`config/nav.json`。
- `memory/change-log.md`
- 通过 `prototype-verifier` 生成或更新 `memory/verification-log.md`
- 通过 `prototype-verifier` 生成或更新 `memory/circuit-state.json`

可按需要更新：

- `memory/open-items.md`（只记录 S7 执行时发现的阻塞问题）

## 工作方式

1. 只选择当前未完成的一个执行步骤，不并行修改多个无关步骤。
2. 读取该步骤的目标、文件、输入、工作和验证方式；只有 `requestedDeliverables.annotations=true` 时才读取并执行标注影响。
3. 根据项目记忆和项目级规则修改业务原型文件，并按拆分步骤生成本地 HTML 业务流程图与时序交互图。导入模式下不生成新图：在对应步骤运行 `python3 tools/import_analysis.py publish-diagrams .` 复用冻结图集。
   业务页面的交互必须同时落实当前 SC/SEQ：按已确认消息顺序显示提交、处理中、成功/失败等状态，并模拟基线明确要求的回调、超时和补偿。发布 HTML 时序图不能代替实现这些行为；不得把未核验接口或接受风险当作已验证能力。
4. 只有 `requestedDeliverables.annotations=true` 时，才在执行步骤指定的最小业务元素上补稳定 data-anno 锚点，并声明 page/label/kind/fieldRefs 语义合同；未请求标注时，锚点不是实现或交付条件。
5. 保留并验证四个核心交付视图：`index.html`、`flowcharts/business-process.html`、`flowcharts/sequence-interaction.html`、`related-systems/index.html`。只有 `requestedDeliverables.interactionDoc=true` 时才生成并加入 `docs/interaction.html` 视图；所有已存在视图都加载 `js/delivery-nav.js` 并在当前页面内切换。
6. 完成当前步骤后，调用 `prototype-verifier` 的 step 单步验证模式；需要浏览器或 DOM 检查时，由 `prototype-verifier` 决定是否使用工具型 `playwright-cli` 采集证据。
7. 验证通过后由 builder 追加 `memory/change-log.md`，并调用 `prototype-verifier` 追加 `memory/verification-log.md`；验证失败时由 `prototype-verifier` 更新 `memory/circuit-state.json` 并按错误类型修复或回流。
8. 所有步骤都有 pass 记录后，把“S7 产物已就绪”反馈给总控，由总控运行阶段边界脚本。

## 项目样板与页面交互

- 按 S1 记录的样板入口和目标视口核对当前项目的页面。若 S1 记录“待制作”或只有外部展示参考，先以指定的核心页建立本项目内部样板；在 `memory/change-log.md` 记下外部参考（如有）、内部样板实际入口、适用区域和宽 × 高视口，不回改已冻结的 S1 快照。已有项目的冻结启动规划若没有这些新字段，沿用其已记录的视觉方向与设备范围，从当前冻结页面中选一个核心页及具体视口，在同一变更日志记录即可，不要求重开 S1 或重新批准。已有样板不可打开时记明原因，并用当前项目可定位的替代页继续制作。
- 复用样板的导航、内容宽度、信息层级、列表／表单／弹层和反馈样式；同类控件的默认、选中、加载、空态、失败和禁用表现保持一致。页面局部确需不同表现时，记录受影响页面、具体差异和原因。不要把样板里的演示字段或操作复制为当前项目的业务功能。
- 将样板的主色、页面与卡片底色、文字层级、字号、圆角、阴影和焦点状态落实到 `assets/css/project-theme.css`；项目主题在共享 CSS 之后加载。新建桌面后台默认沿用脚手架中简约后台 v1.0 的主题值。沿用既有底座时，复用其当前主题；若缺少主题文件且本轮没有改版安排，先保留底座实际样式。需要扁平卡片时可显式写 `--shadow-card: none`，并用边框或底色保留层级。不要运行会覆盖主题文件的同步命令，也不要为迎合通用视觉提示改掉项目样板。
- 按 S1 值逐项核对主色／悬停／浅底／状态色、正文和标题字体族／字号／字重，以及按钮、输入、导航、卡片的实际计算样式。项目主题不能只改主色：阴影、渐变、选中底色和焦点环也须随主色变化；同一用途的桌面和移动控件使用同一语义令牌。页面局部例外记入变更日志并限定选择器范围。
- 当前步骤涉及的按钮必须实际检查默认、悬停、按下、键盘焦点、禁用与加载：禁用态不得响应悬停或按下动画，加载态须给出可见进度并阻止重复提交；只靠 `pointer-events` 不算禁用，需使用原生 `disabled` 或等效语义。输入的焦点、错误和禁用状态也须可辨。可读文字与底色的对比、焦点位置及键盘操作按 `docs/visual-spec.md` 的可访问性基线核对。
- 每个核心页突出该页对应的冻结 `PAGE/FUNC/ACTION` 主任务和主要操作；次要说明与工具入口不遮挡主任务。核心操作按已确认流程给出可见状态变化和结果反馈，不能仅有点击事件或控制台输出。
- 这些要求在现有 S7 步骤中实施并交给 `prototype-verifier` 单步检查；不新增阶段、批准或独立交付物。

## UI 视觉与 SVG 图标规范（强制执行）

- **严禁使用原生 Emoji 充当 UI 图标**：导航菜单、KPI 卡片、操作按钮、状态提示等位置禁止使用系统 Emoji（如 ⚡、🔌、📊、💰、🏠、📚、⚠️ 等），避免廉价感与跨系统渲染不一致。
- **统一采用线性矢量 SVG**：所有图标必须使用统一比例的线性矢量 SVG（`viewBox="0 0 24 24"`、简约后台业务区导航 `20×20`、行内 `16×16`、独立 `24×24`，评审壳沿用现有尺寸、`fill="none"`、`stroke="currentColor"`、`stroke-width="1.8"`、`stroke-linecap="round"`、`stroke-linejoin="round"`），通过 `currentColor` 自动跟随父级文字色与悬停/激活主色。
- **导航菜单图标配置**：在 `config/nav.json` / `config/nav.js` 中优先引用 `js/nav.js` 内置的语义化图标名（`home`、`history`、`bolt`、`plug`、`device`、`chart`、`refund`、`list`、`users`、`settings`、`shield`、`folder`、`phone`、`desktop`、`shop`、`cart`、`tag`、`doc`、`truck`、`check`、`clock`），或直接传入符合上述规范的精简 `<svg>...</svg>`。
- **多端外壳与联动标注**：
  - **C 端移动端（App / 小程序 / H5）**：调用 `Workbench.renderMobileShell()` 渲染三栏对称工作台（左：独立吸顶「场景状态列表面板」 / 中：375px 仿真手机壳 / 右：常驻规则标注栏含「仅看当前态」开关）；各 `variant` 支持配置 `color` 语义色与 `desc` 简述，`spec` 可声明 `variants: [...]` 实现当前态分色高亮、非当前态弱化与点击反切，配合 `Workbench.pin()`/`Workbench.pinInline()` 与 `Workbench.bindStage()` 实现角标同色与双向高亮联动，严禁横向拉宽画布堆叠多张页面截图。
  - **B 端 PC 后台**：调用 `Workbench.renderAdminShell()` 渲染宽屏业务工作台与右侧可折叠规则抽屉（默认收起，点击角标或顶部“展开规则栏”查看）。
  - **AI 精准引用规范（必须声明）**：每个通过 `Workbench` 渲染的业务页面对象（`window.Pages[key]`）必须声明 `pageTitle`（中文页面名）与 `sourceFile`（相对源码路径，如 `js/pages/client-presale-detail.js`），以配合工作台“划词复制 / 卡片复制 / 点选引用”功能生成精确修改锚点；当 PM 在对话中粘贴 `[原型修改引用]` 块时，直接按其中的 `源码文件 + 关联规则(specId) + 引用内容` 精准定位代码，并同步排查联动的前后台页面及修订记录。
  - **遮挡与断行检查**：遵循 `docs/multi-terminal-prototype.md` 第四节：`delivery-nav.js` 使用 `:not(.has-workbench)` 隔离工作台 `padding-top`；页面自定义 Toast 须设为 `top >= 110px; z-index >= 10800`，模态遮罩设为 `z-index >= 10600` 避让双顶栏；顶栏按钮、胶囊标签、表格表头与状态徽章一律设置 `white-space: nowrap; flex-shrink: 0;`；规则卡片采用二层头部（标题区与标签区换行分离）；切换菜单/端后 `.app-main` 自动归零回顶。

## 交付图 HTML 合同

- 若存在导入基线，已请求的图页须由 `publish-diagrams` 从冻结 HTML 复制并注入来源 meta、原型语义 data 属性和 `delivery-nav.js`；不得通过手工复制、截图或新渲染改变几何。`inputs/requirement-analysis/` 全目录只读。
- 若为非导入模式自行生成 HTML 图页：
  - 原生离线 SVG 必须采用**正交折线与无穿越通道**（禁止斜线/折线横穿决策菱形或业务节点），时序交互图须补齐**底部参与者镜像框**，且所有连线标签、消息文本及 `alt / else` 条件标签背后均加不透明白底/浅底圆角 `<rect>` 衬底，消除线条与生命线压字；
  - 必须复用 `assets/css/delivery-diagrams.css` 内置 `.diagram-toolbar` / `.diagram-view-switch` / `.flow-lanes` / `.sequence-board` / `.systems-grid`，在三类交付图页提供**「图形视图 / 结构化清单」一键切换**，并将全局唯一的 `data-flow-*` / `data-sequence-*` / `data-related-system` 语义合同完整挂载到对应节点与卡片上；
  - `related-systems/index.html` 采用 `minmax(300px, 1fr)` 宽展网格配合接口契约字段与异常兜底表。

- 已请求业务流程图时生成 `flowcharts/business-process.html`。根节点保持 `data-delivery-diagram="business-process"`，完成后把 `data-diagram-state` 改为 `ready`；至少使用一个唯一 `data-flow-lane`、两个唯一 `data-flow-node` 和一个唯一 `data-flow-edge` 表达角色泳道、业务节点和流转关系。
- 已请求时序交互图时生成 `flowcharts/sequence-interaction.html`。根节点保持 `data-delivery-diagram="sequence-interaction"`，完成后把 `data-diagram-state` 改为 `ready`；至少使用两个唯一 `data-sequence-participant` 和一个唯一 `data-sequence-message` 表达参与者和按时间顺序发生的交互。
- `related-systems/index.html` 页面壳必选、内容可选。没有关联系统时保持 `data-related-systems-state="empty"` 和 `data-related-systems-empty`；存在关联系统时改为 `ready`，每个系统使用全局唯一 `data-related-system`。
- 实际交付的图集和关联系统页须直接包含可阅读的 HTML 内容，不使用 ProcessOn 链接、远程 iframe、图片截图或外部流程图作为正文。
- 图内容必须来自本轮项目记忆和执行步骤，不读取底座旧图作为事实来源；图节点文案应说明真实业务动作、条件或交互，不使用“步骤一/系统处理”等无语义占位文字。

## 支持技能

- `prototype-verifier`：S7 单步验证协调器。
- `playwright-cli`：浏览器证据采集工具，由 `prototype-verifier` 按需调用。
- `superpowers-pm-prototype/skills/systematic-debugging`：验证失败且原因不清时定位问题。
- `superpowers-pm-prototype/skills/verification-before-completion`：需要完成前复核时使用。

## 回流规则

- 如果步骤本身颗粒度过粗、文件落点不清、验收不可验证，回到 S6 修订拆分。
- 如果冻结事实存在但记忆摘要遗漏，回到 S3 重新物化；如果基线本身缺少字段、时序或业务结论，回到需求分析 Loop，不在原型补写事实。
- 如果页面锚点缺失或锚点与业务区域不匹配，留在 S7 补源码锚点并重新验证。
- 如果同一检查点连续失败达到熔断阈值，记录现场并暂停自动重试，等待 PM 或总控决策。

## 禁止事项

- 不修改 `memory/project-startup-plan.md`。
- 不修改 `config/workflow.json`、`memory/stage-log.md` 或 `memory/final-snapshot.json`。
- 不直接写 `memory/verification-log.md` 或 `memory/circuit-state.json`；这两个文件由 `prototype-verifier` 写入。
- 不调用阶段推进命令。
- 不生成或回写 `annotations/annotations.js`。
- 不读取旧项目或底座的历史标注作为实现依据。
- 不把 `tools/prototype-loop-orchestrator/` 作为业务实现文件修改。
- 不修改 `inputs/requirement-analysis/`、`memory/requirement-analysis-baseline.json` 或冻结功能事实；业务差异回流需求分析 Loop。
- 不在单步验证失败时继续做后续步骤。

## 专门 Agent 边界

本技能在 prototype loop 中承担 S7 原型实现构建专门 Agent。

### 本 Agent 负责

- 按执行步骤实现当前业务原型页面、样式、mock、配置和交互。
- 生成本轮业务流程图、时序交互图，并在存在外部系统事实时生成关联系统展示。
- 在本轮明确请求标注时，为指定业务区域补稳定源码锚点。
- 调用验证支持；builder 记录单步变更，`prototype-verifier` 记录单步验证和熔断状态。

### 本 Agent 不负责

- 不制定项目目标、范围或启动规划。
- 不初始化项目记忆或资料来源。
- 不拆分实现步骤。
- 不执行 S8 全局验证 owner 职责。
- 不生成标注提示词，不写标注数据。
- 不推进阶段，不写 `config/workflow.json` 或 `memory/stage-log.md`。

### Token 加载策略

- 默认只读取当前步骤块、步骤引用的项目记忆和涉及文件。
- 大型参考资料只通过 `memory/source-materials.md` 和 `memory/field-map.md` 消费；缺口明确时再请求总控回到对应阶段补齐。
- 不默认扫描全项目历史、不读取旧标注、不读取 loop 工具包源码。
