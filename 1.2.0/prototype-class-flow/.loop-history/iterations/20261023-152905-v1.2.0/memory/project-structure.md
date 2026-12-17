# 项目结构摘要

## 可编辑业务文件清单

| 路径 | 类型 | 责任 | 可编辑原因 |
|---|---|---|---|
| index.html | entry | 应用壳、资源顺序、独立存储启动 | 实际存在，新增模块加载及本轮前缀 |
| js/nav.js | navigation | 业务导航及受控路由 | 实际存在，统一入口并保留存量内部入口 |
| js/app.js | state/permission | 已有身份、权限、管理持久化 | 实际存在，谨慎增加新业务权限，不放宽其他菜单 |
| js/components/brand-lead-store.js | domain | 原品牌档案/绑定、线索及租户P0管理 | 实际存在，优先只读复用身份及品牌；必要保护仅最小改动 |
| js/components/customer-business.js | legacy configuration | 原租户分类/字段 | 实际存在，存量原处理，不改造成自动迁移 |
| js/components/account-tenant-forms.js | legacy form | 创建租户及品牌P0表单 | 实际存在，保留既有同次保存与编号避让 |
| js/pages/brand-archives.js | page | 品牌档案 | 实际存在，复用FUNC11201/02 |
| js/pages/account-tenant.js | page | 租户管理 | 实际存在，复用FUNC11203/08 |
| js/pages/brand-leads.js | legacy page | 旧线索列表/详情 | 实际存在，保留存量原查询/处理，不承接新实例 |
| js/pages/customer-tasks.js | legacy page | 旧名单导入与分配 | 实际存在，旧入口统一定位新工作区，存量可保留原处理 |
| js/pages/business-categories.js | legacy page | 原租户分类编辑 | 实际存在，旧配置保持原范围，新品牌共用分类另设实现 |
| mock/data.js | mock | 底座租户/人员/任务样本 | 实际存在，避免破坏既有全平台数据 |
| mock/brand-leads.js | mock | 品牌与旧线索演示样本 | 实际存在，明确作为旧模型，不给这些样本自动建模板 |
| assets/css/brand-leads.css | style | 原品牌线索界面 | 实际存在，沿用原后台视觉组件 |
| config/nav.json | delivery navigation | 四核心交付视图 | 实际存在，默认无说明/标注 |
| README.md | entry document | 原型使用说明 | 实际存在，完成后更新当前入口与验证限制 |

## 页面与入口

- index.html加载mock、公共组件与各window.Pages页面。js/nav.js维护业务路由，config/nav.json维护交付视图，两者职责不同。
- 现有品牌页/租户页承接PAGE11201/02；原brand-leads只作为旧模型入口，PAGE11203/04的新业务台账及详情必须以新实例和分类为依据。
- PAGE11205/06品牌共用分类和模板为新增业务承载；原租户分类仍保留，不能按同名合并。

## 公共组件与复用边界

- js/common.js、PlatformUI、AppState.effectiveAccess、CloudCallRuntime及BrandLeadStore提供已有风格/身份/资源/品牌与P0能力。新页面必须保留底座直接访问鉴权与现有资源条件。
- 跨域运行状态应集中于新领域组件，不在页面中重复实现归属/版本/串行/切换校验。新实例不得混入旧品牌线索台账。
- 新增实现允许落在既有js/components、js/pages、mock、assets/css目录；候选文件（尚未存在）：js/components/business-flow-store.js、mock/business-flow.js、js/pages/business-flow.js、js/pages/flow-configuration.js及相应CSS，确切拆分由S6列明。

## 数据与配置来源

- mock/data.js及mock/brand-leads.js为底座样本，新增本轮业务数据集中mock/目录，不在pages硬编码原始数据表。
- config/requirement-analysis.json及memory/requirement-analysis-baseline.json定位当前只读冻结包b56ec011a4f0eb64。全部业务事实、字段、FLOW/SC/SEQ、17FUNC与19ACTION按该包消费。
- 本轮独立存储前缀alicti-v120-class-flow:，不清理旧prototype同源浏览器数据；新数据初始模板绑定与存量原处理分开。

## 可选交付与流程图位置

- 四核心交付视图为业务原型、flowcharts/business-process.html、flowcharts/sequence-interaction.html、related-systems/index.html。后两图必须发布冻结HTML，不重算几何。
- annotations/仅为基础设施，本轮不请求说明文档或标注，不创建docs/interaction.html及标注提示词。
- 底座原型的技术参考路径为../prototype，最终本轮入口为prototype-class-flow/index.html；完成后由版本入口定位，旧目录不承接本轮新批准。

## 不纳入实现/交付的目录

- tools/prototype-loop-orchestrator、tools/确定性工具不列为业务改造文件。
- inputs/requirement-analysis为只读冻结事实，包括源证据；禁止编辑，也不读取Wiki/query正文。
- reviews只保存必要批准及核验证据，不当作第二套需求。旧源prototype及其他版本不修改。
- S3物化五份事实记忆只读，原型专属决策只写docs/decisions.md或memory/open-items.md。
