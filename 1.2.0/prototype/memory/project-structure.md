# 项目结构摘要

按本项目实际文件树与入口读取；已排除 tools/prototype-loop-orchestrator、inputs、reviews 的业务编辑职责。当前为1.2.0独立底座副本，S5只建立边界，不表示业务功能已实现。

## 可编辑业务文件清单

| 路径 | 类型 | 责任 | 可编辑原因 |
|---|---|---|---|
| index.html | entry | 业务宿主、样式及脚本加载顺序 | 增加本期静态资源，更新版本文案，保留原业务与统一交付导航 |
| js/alicti-storage.js | shared storage | 所有Storage操作的最早加载前缀包装 | 当前前缀仍1.1.1；本期先改为独立v120并验证旧存储隔离 |
| js/review-view-cache.js | delivery cache | 三个嵌入交付页缓存修订 | 当前revision仍v111，更新本期图集缓存隔离 |
| js/app.js | app shell/state | AppState及账号平台租户切换、主渲染 | 仅做新页与上下文适配，不改旧权限/通话保护 |
| js/nav.js | business navigation | 实际业务菜单与路由、窗口级RouteRuntime | 新增品牌档案/线索管理及非菜单详情路由，维护权限与面包屑 |
| js/common.js | shared UI | 表格/弹层/提示等通用组件 | 按需复用，公共修改说明影响范围 |
| js/pages/account-tenant.js | existing page | 租户管理/账号管理列表及入口 | 为PAGE11202增加品牌关联显示及专用动作，旧管理能力保留 |
| js/components/account-tenant-forms.js | existing forms | 租户资料表单与保存、业务引用保护 | 只按本期锁定边界适配；品牌单独关联，不破坏AliCti单账号绑定 |
| mock/data.js | base mock | 账号/成员/租户及企业上下文 | 复用现有tenantId/enterpriseId，不按手机号替代品牌编码 |
| assets/css/global.css | base style | 按钮/表格/面板/状态等样式 | 优先复用，避免整套替换 |
| assets/css/app.css | app style | 既有后台外壳 | 保留深蓝侧栏与桌面布局，按需适配增量 |
| config/nav.json | delivery navigation | 四个交付视图路径 | 不是业务菜单；保留四个核心视图和关闭的可选项 |
| config/project.json | project metadata | 新副本projectId v1-2-0-37ad31ad | 仅项目设置，不改冻结基线或PM审批 |
| flowcharts/business-process.html | published atlas | 业务流程图发布目标 | S7使用publish-diagrams复用冻结HTML |
| flowcharts/sequence-interaction.html | published atlas | 时序图发布目标 | S7使用publish-diagrams复用冻结HTML |
| related-systems/index.html | delivery view | 关联系统蓝图壳 | 按已冻结责任边界说明本方入站、执行侧与既有回传，Mock/待核明确 |

## 页面与入口

- index.html为单一宿主；js/nav.js定义业务导航，并把page键映射到window.Pages实现。js/app.js维护AppState及主渲染。
- config/nav.json仅为“原型/业务流程/时序/关联系统”交付切换，不承载业务侧栏。
- 当前客户管理包括客户档案、导入与分配、业务分类；本期线索管理应新增，不能复用旧手机号档案作为身份。
- 账号与租户已有accounts/tenants入口；品牌档案新增，租户管理扩展；详情为线索管理内非侧栏入口。
- js/pages/customer-directory.js及js/components/lead-report.js是旧资料展示参考，原聚合模型保持，不用作本期同品牌编码归属台账。

## 公共组件与复用边界

- js/components/提供底座弹层、业务字段、租户/成员与坐席能力。AppState.effectiveAccess、CloudCallRuntime及原权限负责现有上下文；新转交资格与方式执行资格分别核定。
- js/alicti-storage.js在index.html最早加载，当前封装localStorage/sessionStorage及锁，前缀仍为alicti-v1.1.1-interface-trial:。新版本必须在任何预览前隔离；继承的各模块逻辑键可在独立前缀下复用。
- 其他旧页面、通话草稿、字段快照、平台选择和AI外链保留；不把AI外链当本期AI段启动/结束/结果成功。
- 可在js/pages/、js/components/、mock/及assets/css/内为新品牌/线索能力新增聚焦模块；S6必须说明新文件理由与精确路径，不把共享文件列成无限制编辑区。

## 数据与配置来源

- mock/data.js保留既有账号、成员、租户、企业与资源数据；新增品牌/编码/轮次/执行段/转出截止样本使用独立mock模块集中存储，页面不得硬编码业务数据表。
- config/requirement-analysis.json为本期只读基线入口；memory/requirement-analysis-baseline.json及五份派生事实记忆由适配器维护。
- memory/field-map.md已有28 FLD，S6字段任务引用这些事实；Mock技术状态不冒充正式API枚举。
- 真实接口仍partial/missing。新模型与旧历史查询数据分离，不回填旧线索、不重建旧轮次。

## 可选交付与流程图位置

- 功能说明文档与页面标注均未请求；docs/interaction.html、annotation-prompt和coverage不存在，不创建占位。annotations/保留空基础设施，不作为本轮任务/覆盖门槛。
- flowcharts/business-process.html、flowcharts/sequence-interaction.html是必需发布目标；冻结页面结构图也须保留入口和只读可查看关系。
- related-systems/index.html须显示已冻结本方/外部责任，技术缺口按模拟范围表达，不虚构接通。

## 不纳入实现/交付的目录

- tools/和tools/prototype-loop-orchestrator仅为控制运行时，不列业务实现步骤。
- inputs/requirement-analysis只读；原始Wiki/query不消费，旧底座附带导入目录不是本期事实。
- reviews/base-copy只作精确底座来源与历史批准隔离证据，不改原始快照。
- memory/project-startup-plan.md和CLAUDE.md已S2批准只读；五份派生事实、基线元数据不可手工追加业务事实。
- 源1.1.1目录、其他版本、需求冻结快照及用户既有浏览器存储保持原样，修改仅落本版本副本。
