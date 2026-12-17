# 任务计划

> S6 拆分产物，2026-10-23。仅以 b56ec011a4f0eb64 冻结事实及当前项目文件为依据；本文件不表示实现、验证通过或阶段推进。

## 项目目标

在当前独立静态项目中落实品牌共用分类与不可变模板版本、统一业务台账及人员节点办理。保留 17 FUNC、6 PAGE、40 AC、15 SC、15 SEQ、7 FLOW 与 19 ACTION 的稳定身份和原边界；线索只是分类之一。原型通过本地 HTTP 和 Mock 演示，不调用生产外呼或真实外部服务。

## 阶段计划

| Step ID | 可观察交付 | 页面/范围 | 精确实现主落点 | 依赖 |
| --- | --- | --- | --- | --- |
| step-01 | 隔离新台账、固定版本与动作准入可被统一调用 | 六页共用领域基础 | mock/business-flow.js；js/components/business-flow-store.js；js/components/brand-lead-store.js | None |
| step-02 | 有权配置人员创建/修改品牌共用分类及模板保存版本 | PAGE-11205、PAGE-11206 | js/pages/flow-configuration.js；assets/css/flow-configuration.css | step-01 |
| step-03 | 同一工作区查询、分类导入与本租户分配，入口及直接访问一致 | PAGE-11203 | js/pages/business-flow.js；assets/css/business-flow.css；index.html；js/nav.js；js/app.js；js/alicti-storage.js（仅prefix） | step-01 |
| step-04 | 详情展示固定配置、原段结果、人工推进、合法转交与主动备用接续 | PAGE-11204 | js/pages/business-flow.js；assets/css/business-flow.css | step-02、step-03 |
| step-05 | 品牌/租户P0、新记录锁定与存量原处理兼容 | PAGE-11201、PAGE-11202、存量入口 | js/pages/brand-archives.js；js/pages/account-tenant.js；js/components/account-tenant-forms.js；js/pages/brand-leads.js；js/pages/customer-tasks.js | step-01、step-03、step-04 |
| step-06 | 只读复用冻结业务场景图集 | 7 FLOW、15 SC | flowcharts/business-process.html；flowcharts/sequence-interaction.html；config/requirement-analysis.json（由发布脚本写入） | None；只在S7及以后执行 |
| step-07 | 只读验收冻结时序图集并呈现关联系统与四核心交付导航 | 15 SEQ、关联系统 | flowcharts/sequence-interaction.html；related-systems/index.html；config/nav.json；js/delivery-nav.js | step-06 |

每步细节、文件变更类型、字段与验证见 execution-steps.md；业务逐条映射见 acceptance-map.md。02 与 03 在 01 的接口约定形成后可并行，分别只写配置UI与工作区UI。04 接续03相同文件，不与03并写。Store改动由01 owner持有；05发现新业务锁定缺陷时交回01 owner最小修复，不在UI复制准入。

## 当前优先级

1. 先建立新旧记录边界、稳定身份、版本快照、权限及同次办理的结果核对，再接可操作UI。
2. 同步落实分类/模板保存与统一台账；新记录固定当时分类及主备版本，备用可不配，无主模板不接收新数据。
3. 逐次主动处理、原段归档、人工推进、跨租户转交和备用切换分别提交、分别反馈；分配不自动起呼。启动核前段结束且结果保存，转交核执行结束且不再呼叫，二者不能套同一准入。
4. 把旧入口统一定位新工作区，保留显式存量查询与原处理入口，不给存量创建模板实例或按同名配置/手机号合并。
5. 冻结图集由官方发布适配器复用，分两独立交付步骤验收，不重绘泳道、时序或几何。

## 文件责任与实现约定

- 新增 mock/business-flow.js：现有 mock/brand-leads.js 是旧线索模型，不能承载新分类/模板实例；新样本集中mock，不在页面硬编码原始数据表。至少含线索类和一个使用租户内节点的另一分类，以及明确的失败/待核/无备用/无映射状态样本。
- 新增 js/components/business-flow-store.js：复用 AppState、PlatformUI、CloudCallRuntime 及 BrandLeadStore 的身份/品牌/资源事实，只保存新业务台账和操作状态，不复制第二套租户或品牌身份。共享API和返回状态在01先约定。
- 新增 flow-configuration.js 和其CSS：原 business-categories.js 只服务旧租户分类，品牌共用配置另设模块，避免按名称接管旧配置。
- 新增 business-flow.js 和其CSS：旧 brand-leads.js 不具备分类固定版本、节点与批次统一语义；PAGE-11203/04共用一个新台账和同一详情，不按监管角色复制台账。
- 03 owner统一负责 index.html、js/nav.js、js/app.js 的加载顺序、业务路由、独立前缀与专属权限；js/alicti-storage.js只修改本轮prefix为alicti-v120-class-flow:，不迁移或清理旧key；不扩大 cloud.view 或既有执行资源资格。保留底座后台视觉与当前账号/租户组件。
- 所有演示写入使用 alicti-v120-class-flow:；不读取旧版本持久态作为新记录，不清理其他前缀。旧项目目录及P0基底不改。
- 五份S3物化事实视图（project/business-rules/feature-list/source-materials/field-map）只读。涉及字段直接使用既有FLD，不手补协议字段；实现决策与新疑问写 decisions/open-items。

## 风险与依赖

- accepted_risk 的 ISSUE-11206、11207、11211、11212、11215、11222 和 open 的 ISSUE-11214 原状态承接；Mock不能把 API partial/missing 或 production_verified=false 升级为已联调。
- 只模拟冻结允许的本方内部状态和既有AI/预外呼/人工方式。受理、执行结束、结果保存、归属和节点指针分开存储；迟到结果精确回原租户/轮次/段/节点版本。
- 01的BrandLeadStore只读hook允许查询BusinessFlowStore.hasBusinessForTenant，阻止新业务发生后修改租户品牌/身份；不跨两份ledger双写归属或伪称事务原子。
- 提交时复核原版本/指针、角色、当前归属、资源、合法路径及同次结果。响应未知先核对同次结果，不自动重发；保存失败/范围待核/真实空状态分别反馈。
- 业务、场景、字段或接口结论的缺口回上游需求分析重新冻结；本阶段不生成新业务规则、导出、删除、发布/停用、自动调度、说明文档或标注任务。

## S8集成核验安排（不计入S7执行步骤）

七步均经独立 prototype-verifier 单步核验后，由总控进入S8：在1440和1920桌面检查六页布局、资源/console、四交付导航和直达鉴权；完整演示 FLOW-11201..11207 的配置→导入→分配→主动处理→结果→人工推进/转交→备用接续与历史截止。另核对取消、过期提交、同次重复/结果未知、部分成功/全重复、空列表与读取失败、无主/无备用/无映射、在途/排队/重呼、原段迟到结果、新租户持久恢复及P0回归。

按17 FUNC逐项从需求到UI/Store及从可见按钮/路由回指FUNC双向核对，检查40 AC、6 PAGE、19 ACTION、15 SC/15 SEQ的实际证据。核对完整且无新增功能后才进入后续总控阶段。本任务只输出计划，不把这些检查写成通过。

## 本次用户纠正与追加实施（D-003）

用户已明确统一业务分类菜单、原有数据归东风日产、旧完整自定义字段/取数接口并入品牌分类、恢复完整导入分配并从导入详情看业务数据。前述01..07保留作历史，发生冲突时以本节及08..10为准，不以旧简化实现排除原能力。

| Step ID | 本次交付 | 主文件与责任 | 依赖 |
| --- | --- | --- | --- |
| step-08 | CustomerBusiness品牌单一分类/字段/flowBinding源，BFS同catalog投影、旧东风日产数据映射及引用保护 | components/customer-business、business-flow-store、business-configuration-usage；mock/business-flow（BusinessData来源metadata仅投影，不改源码） | 先独立实现并验证 |
| step-09 | 唯一业务分类的品牌selector及分类/自定义字段/取数接口三页签，原完整editor追加主备；模板页保留 | pages/business-categories、flow-configuration及两CSS | step-08 |
| step-10 | 完整导入分配菜单/批次流程恢复，导入详情内看业务数据和记录；原能力与资源保护恢复 | pages/customer-tasks、business-flow；customer-followup/interface-field/store-picker按需适配；nav/app/index及business-flow.css | step-08；与09文件分离 |

当前优先级转为08→09/10→S8集成回归。保留新模板记录的稳定编码/版本/节点及权限，保留旧历史原处理；配置单一源与批次/业务记录引用映射不得通过跨账UI双写伪造原子。旧8字段类型、接口依赖/值域/授权、选项业务编码、使用位置与安全删除、原完整CSV/预览/分配/任务能力都在能力恢复清单中。具体字段和文件以execution-steps追加块为准。

新LOCAL验收R-045..R-052未实现/未核验，不能继承原01..07的Pass。完成后重新跑受影响的17FUNC双向核对、完整旧能力路径、1440/1920和四核心交付；本计划不写通过。

## D-005追加：模板删除与空节点编辑

用户明确要求模板页新增/编辑/删除可用且清楚，新建无预设节点，添加节点为空，由超管/本品牌管理员逐个配置。本地原型据此直接扩展；模板删除单列LOCAL，不计入原FUNC-11211/11212，不改冻结BR-11224/CLAUDE事实视图，不伪称正式需求基线已重冻。

| Step ID | 本轮交付 | 精确文件 | 依赖 |
| --- | --- | --- | --- |
| step-11 | 模板删除、完整当前/历史分类及记录/待核引用保护，引用原因/未知结果可核 | js/components/business-flow-store.js；js/components/customer-business.js（仅必要的完整绑定引用读取/保留支持） | 先独立实现并核验 |
| step-12 | 清晰列表新增/编辑/删除，0预设节点与逐个添加空节点，定位校验与受限原因 | js/pages/flow-configuration.js；assets/css/flow-configuration.css | step-11通过 |

新增R-053..R-057均为Pending，不能继承此前通过结论。删除默认仅允许无任何分类（含历史配置）、记录和待核引用的模板；读取失败/范围未知拒绝，提交再次复核。编辑仍追加不可变版本，既有记录/分类引用与统一配置功能保持。12完成后由总控安排受影响步骤与1440/1920实际回归；本计划不写通过、不推进阶段。
