# 项目协作规则

@memory/project.md
@memory/project-startup-plan.md
@memory/business-rules.md
@memory/feature-list.md
@memory/source-materials.md
@memory/open-items.md

## 【产品经理免命令行准则】
- **零命令负担**：本项目主要由产品经理（PM）通过自然语言与 AI 助手协同驱动。严禁要求产品经理手动在终端执行任何 Python 门禁、Node 语法检查或 Shell 命令。
- **AI 自主运维职责**：
  1. **自动化阶段推进**：所有阶段状态机推进（S0-S9）、门禁预检（`tools/loop_run.py`）、语法校验全部由 AI 在后台静默执行；若校验失败由 AI 自动补齐修复，仅在出现业务规则缺失时向产品经理发起澄清。
  2. **自动化修订记录维护**：每次迭代完成页面增改或逻辑调整后，AI 必须自动在 `memory/change-log.md` 追加记录，并同步更新 `version-history.html` 所需的表格索引：包含版本号、修订人、日期、备注以及**带有快捷跳转超链接的涉及页面【页面名】**。
  3. **产品级反馈**：AI 完成任务后，直接给出结构化的产品修改清单与可交互的页面预览链接，不向 PM 倾倒底层命令日志。

## 本地预览与调试（开发/AI 执行）

在项目根目录启动本地 HTTP 服务（由 AI 或开发人员执行）：

```bash
python3 -m http.server 8080
```

然后在浏览器中打开 http://localhost:8080 即可体验。

> 注意：本项目支持离线 `file://` 直接双击打开（通过 `config/nav.js` 与 `版本清单.js`），同时也支持通过 HTTP 服务访问。
> 若为移动端（App/小程序/H5）或前后台多端混合项目，请遵循[多端原型与大型前后台项目架构规范](tools/prototype-loop-orchestrator/docs/multi-terminal-prototype.md)，使用 `Workbench` 375px 手机壳、状态切换条与右侧联动标注栏。

## UI 视觉与 SVG 图标规范（强制执行）

- **禁止原生 Emoji 图标**：左侧导航、卡片标题、按钮、状态提示均严禁使用系统原生 Emoji，保持企业级 B 端专业视觉。
- **统一 SVG 规格**：采用统一线性矢量 SVG（`viewBox="0 0 24 24"`、`16×16`、`stroke="currentColor"`、`stroke-width="1.8"`、`fill="none"`），通过 `config/nav.json` / `config/nav.js` 配置语义化图标名（如 `home`、`history`、`bolt`、`plug`、`chart`、`refund`、`list`、`users`、`settings`、`shield`、`folder`）或符合规格的内联 SVG。
- **双顶栏防遮挡与防断行**：遵循 `docs/multi-terminal-prototype.md` 第四节；Toast（`top >= 110px; z-index >= 10800`）与弹窗（`z-index >= 10600`）须避让双顶栏；标签、胶囊与表头一律 `white-space: nowrap; flex-shrink: 0;`。
- **AI 精准引用元数据**：所有通过 `Workbench` 注册的 `window.Pages[key]` 须显式声明 `pageTitle` 与 `sourceFile`。
- **交付图双视图规范**：非导入模式自建流程图/时序图/关联系统页统一采用正交无穿越 SVG + 标签白底防压线，并复用 `assets/css/delivery-diagrams.css` 提供「图形视图 / 结构化清单」一键切换。

## 语法校验（AI 在代码产出后自动执行）

```bash
find . -path './tools/prototype-loop-orchestrator' -prune -o -name '*.js' -print -exec node --check {} \;
```

## Loop 阶段预检与推进（AI 自主调度）

进入下一阶段前由 AI 自主运行对应门禁：

```bash
python3 tools/loop_run.py check . --preflight-stage s4
python3 tools/loop_run.py check . --preflight-stage s6
python3 tools/loop_run.py check . --preflight-stage s7
python3 tools/loop_run.py check . --preflight-stage s8
python3 tools/loop_run.py check . --preflight-stage s9
python3 tools/loop_run.py check . --preflight-stage final
```

每个阶段完成后由 AI 自动运行 `python3 tools/loop_run.py complete . --stage Sx ...` 更新 `config/workflow.json` 并追加 `memory/stage-log.md`。

## 开始工作前（AI 必读上下文）

1. 阅读 `memory/project-startup-plan.md` 了解初始规划；S2 后该文件只读。
2. 阅读 `memory/project.md`、`memory/business-rules.md`、`memory/feature-list.md`、`memory/source-materials.md`、`memory/field-map.md` 和 `memory/open-items.md` 掌握当前项目事实。
3. 若 `config/requirement-analysis.json` 的 mode 为 `imported`，读取 `memory/requirement-analysis-baseline.json`，并将冻结事实视为只读基线。
4. 涉及历史变更时阅读 `docs/decisions.md` 和 `memory/change-log.md`。
5. 页面修订记录严格保持 Axure 经典 5 列格式：`原型版本号`、`修订内容（涉及页面带超链接）`、`备注`、`修订人`、`日期`。

## 项目执行边界

- 未完成 PM 目标、范围、核心流程、数据对象和交付目标确认前，不进入实现。
- S1 未写入 `memory/project-startup-plan.md` 前，不进入 S2；S2 后不得修改该文件。
- S3 未初始化项目记忆、业务规则、功能清单前，不进入页面拆分或实现。
- 实现必须以 `memory/` 事实源为唯一准绳，不得凭空发明系统业务字段。
- 数据与逻辑严格分离：所有大型 Mock 表格与选项数据必须放入 `mock/data.js`，严禁在页面 JS 中硬编码大数组。

## GitLab 协同与分支开发

需要 GitLab 交付时，读取[公司 GitLab 原型交付规范](tools/prototype-loop-orchestrator/docs/gitlab-delivery.md)。项目尚未同步该文件时，从已挂载的 `prototype-loop-orchestrator` 技能读取同一规范。

- 正式团队产品原型统一在公司 GitLab 的 `product` 群组新建和维护，使用 `product/<项目英文标识>-prototype` 私有仓。明确授权可一次完成群组内建仓和首推。
- 已有项目从最新远端默认分支开需求分支，维护修订记录并完成本地校验。取得推送与开 MR 授权后，推送需求分支并创建或更新 MR。
- 日常合入走受保护主干的 MR。获得合并授权且 GitLab 检查通过后，可由具备权限的 Agent 通过 MR 合入。已配置的部署按授权和流水线结果报告。
