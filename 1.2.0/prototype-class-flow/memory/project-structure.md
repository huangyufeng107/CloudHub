# 项目结构摘要

## 可编辑业务文件清单
| 路径 | 类型 | 责任 | 可编辑原因 |
|---|---|---|---|
| index.html | entry | 当前原型和交付导航宿主 | 新资源摘要/正式入口 |
| config/nav.json | navigation | 统一业务管理一级菜单及有权子项 | 本轮verify-only，不增菜单 |
| js/nav.js | navigation | 有权路由及框架恢复 | 本轮verify-only |
| js/review-view-cache.js | delivery | 交付视图缓存分隔 | 新正式基线查看标识 |
| js/components/brand-lead-store.js | domain | 品牌/租户/门店唯一映射 | 已有实现核验 |
| js/components/customer-business.js | domain | 分类原字段与接口唯一源 | 已有实现核验 |
| js/components/business-flow-store.js | domain | 记录/模板/轮次/条件/人工办理 | 已有实现核验 |
| js/pages/brand-archives.js | page | 品牌档案及关联维护 | 已有实现核验 |
| js/pages/business-categories.js | page | 品牌分类和原字段/取数接口入口 | 已有实现核验 |
| js/pages/flow-configuration.js | page | 单模板路由、模板CRUD/详情、条件编辑 | 已有实现核验 |
| js/pages/customer-tasks.js | page | 导入分配与批次业务数据 | 已有实现核验 |
| js/pages/business-flow.js | page | 当前/历史记录详情及人工节点办理 | 已有实现核验 |
| assets/css/flow-configuration.css | style | 模板配置与局部滚动 | 已有实现核验 |
| js/delivery-nav.js | delivery | 四核心视图同页切换 | 保现有壳变量高度修复 |
| flowcharts/business-process.html | frozen-view | 新冻结FLOW/SC只读适配发布 | 由官方publish-diagrams更新 |
| flowcharts/sequence-interaction.html | frozen-view | 新冻结SEQ只读适配发布 | 由官方publish-diagrams更新 |
| related-systems/index.html | delivery | 系统责任/接口缺证与页面结构入口 | 同步旧备用/tag指定措辞 |
| mock/business-flow.js | mock | 品牌业务流转种子 | verify-only不清现有存储 |
| mock/data.js | mock | 既有平台Mock与继承能力 | verify-only |

## 页面与入口
- index.html；统一业务管理 → 导入与分配（customer-tasks）、业务分类（brand-business-categories）、模板（flow-templates）；品牌和租户维护继续沿账号权限。
- 6个上游PAGE为业务逻辑承载，旧平台菜单继续保留，不按模块数新增业务功能。

## 公共组件与复用边界
- 领域、分类、执行与权限沿现有Store；本轮主体为正式接入/差异核验，禁止重建第二账或把共享配置扩为共享数据。
- 105个js文件、49个assets文件、30个mock文件保持既有路径；仅源目录统计，不计tools/inputs。

## 数据与配置来源
- 新冻结c84782的project-facts/business-rules/PAGE/SC/SEQ及接口风险；数据集中mock/Store，浏览器前缀alicti-v120-class-flow保持。
- config/project.json为原项目身份，project-version.json同项目同版本；不改其他版本或真实服务。

## 可选交付与流程图位置
- annotations基础运行时保留，未请求标注不生成数据/提示。未请求功能说明文档。
- 业务图flowcharts/business-process.html与时序flowcharts/sequence-interaction.html分别作为独立发布步骤；只复用冻结HTML，不重排SVG。
- related-systems/index.html保系统边界及新页面结构图入口；四视图同宿主切换。

## 不纳入实现/交付的目录
- tools/prototype-loop-orchestrator及tools为用户另行授权的控制工具维护，不是业务实现或功能统计；不能作为S6业务文件落点。
- inputs/requirement-analysis全部只读，包括旧a81b和新c84782；.loop-history旧历史不改。
- reviews/qa/memory只作执行追溯；旧证据按精确源与语义复用，不计当前功能。
