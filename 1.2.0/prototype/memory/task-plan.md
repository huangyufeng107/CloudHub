# 任务计划

本计划基于 S2 已批准启动方案、S3 只读事实记忆和 S5 真实结构，承接冻结基线 `ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-564ca68ff7b5d6c7`。当前仅完成 S6 拆分，不表示业务实现或核验通过。

## 实施目标

在锁定的 1.1.1 独立副本上，以现有后台样式实现 7 项功能、4 个增量页面、8 个业务动作和 16 条验收条件。保留所有旧菜单、既有页面、账号及租户上下文、人工通话草稿保护；不把本平台缩减为 4 页。演示使用本地静态 Mock，不调用真实供方或外部业务系统。

冻结 ID 保留原号。品牌档案的新建和修改分别为 FUNC-11201 / FUNC-11202；租户关联为 FUNC-11203；两向转交共用 FUNC-11204；启动与结果归档为独立 FUNC-11205 / FUNC-11206；资料查看为 FUNC-11207，列表只是入口。Mock 事件切换属于演示工具，不另计业务功能。

## 顺序与文件落点

| Step ID | 可观察交付 | 主要落点 | 依赖 |
| --- | --- | --- | --- |
| step-01 | 任何浏览器预览前完成 v120 存储与缓存隔离，集中样本可读取且与旧历史分离 | js/alicti-storage.js、js/review-view-cache.js、index.html；新建 mock/brand-leads.js、js/components/brand-lead-store.js | 无 |
| step-02 | 超管可登记／修改独立品牌档案，在既有租户页完成首次关联与锁定反馈 | 新建 js/pages/brand-archives.js、assets/css/brand-leads.css；扩展 js/pages/account-tenant.js、js/components/account-tenant-forms.js、js/nav.js、index.html、js/components/brand-lead-store.js | step-01 通过 |
| step-03 | 当前／历史身份分别从编码列表进入有权详情，摘要和详情同步裁剪 | 新建 js/pages/brand-leads.js；扩展 js/nav.js、index.html、assets/css/brand-leads.css、js/components/brand-lead-store.js | step-02 通过 |
| step-04 | 人员逐次启动 AI／预外呼／人工段，明确区分受理、结束、结果保存，归档独立完成 | js/pages/brand-leads.js、js/components/brand-lead-store.js、js/components/demo-switch.js、assets/css/brand-leads.css、mock/brand-leads.js | step-03 通过 |
| step-05 | 总部下发／门店上交及回流可操作，成功切归属、增轮次、限制转出可见范围 | js/pages/brand-leads.js、js/components/brand-lead-store.js、js/components/demo-switch.js、assets/css/brand-leads.css、mock/brand-leads.js | step-04 通过 |
| step-06 | 复用发布冻结业务图集，并按统一工具同时发布其关联的时序图集 | flowcharts/business-process.html、flowcharts/sequence-interaction.html | step-05 通过 |
| step-07 | 独立核验已发布时序图集的来源、消息语义及桌面阅读能力 | flowcharts/sequence-interaction.html（verify-only） | step-06 通过 |
| step-08 | 关联系统蓝图表达本方／外部责任与 Mock 缺口；四个交付视图与只读页面结构图均可进入 | related-systems/index.html、config/nav.json、index.html、js/review-view-cache.js | step-07 通过 |
| step-09 | 创建业务租户同次保存品牌身份，记录立即定位且独立标签页／重开仍可查询；失败无半成品 | js/app.js、js/components/brand-lead-store.js、js/components/account-tenant-forms.js、js/pages/account-tenant.js、index.html | step-01 至 step-08 已有实现；本次 S6 修订及 S7 预检通过 |

步骤的精确 create / update / verify-only 清单、输入、字段、验收和失败回流见 `memory/execution-steps.md`。每步实现后立即交 `prototype-verifier`；涉及浏览器时由其使用 `playwright-cli`。前一步未通过，禁止继续后一步。不把全局验证或 S9 收尾列为普通实现步骤。

## 新文件的必要性与复用

- `mock/brand-leads.js`：集中本期品牌档案、租户关联、新模型线索、轮次、执行段、结果快照及事件样本。旧 `mock/data.js` 沿用账号、成员、tenantId、enterpriseId；其中账号品牌属性和旧手机号档案不能承担本期业务台账。
- `js/components/brand-lead-store.js`：集中本期持久化、身份核定、资料投影、串行与转交约束，避免页面各写一套权限和剪裁逻辑。使用现有 AppState / CloudCallRuntime 上下文，不另造账号权限系统。
- `js/pages/brand-archives.js`：底座没有独立品牌档案页面。复用 PlatformUI、表格、弹层和现有样式，承载 PAGE-11201 的两个操作。
- `js/pages/brand-leads.js`：底座客户档案以手机号组织，报表聚合亦不等同新品牌编码模型；本文件聚焦 PAGE-11203 / PAGE-11204。详情为非菜单路由，不建完整 AI 工作区。
- `assets/css/brand-leads.css`：只容纳四页增量特有的身份、轮次、状态及弹层样式，保持深蓝侧栏、白色表格卡片和既有蓝色主按钮。现有 global.css / app.css 只复用，不列为默认改写范围。

原则上无需改写旧客户档案、线索成效、云呼叫任务页、坐席工作台或外部接口模拟器；既有资源／结果表单能力按只读契约复用。确需超出精确清单修改时，先向总控说明原因、影响和映射，修订计划后再实施。

## 字段与样本任务

字段语义唯一来源为只读 `memory/field-map.md` 的 28 FLD。本计划仅定义原型 Mock 落点，不新增正式 API 字段或供方状态枚举：

| 字段组 | 展示与数据责任 | 承接步骤 |
| --- | --- | --- |
| FLD-001、FLD-002、FLD-003 | 档案 name / id / remark；名称 trim 后必填且可重名，稳定标识只读，备注空值明示 | step-01、step-02 |
| FLD-004、FLD-005、FLD-006、FLD-007、FLD-008 | 现有租户标识及名称、当前／本次品牌、总部／门店身份、可信锁定原因；未知不得当未关联 | step-01、step-02 |
| FLD-009、FLD-010、FLD-011、FLD-012、FLD-013、FLD-014、FLD-015、FLD-016 | 有权线索列表投影；品牌+编码定位，摘要／轮次／执行概况与历史截止按身份剪裁 | step-01、step-03、step-05 |
| FLD-017、FLD-018、FLD-021、FLD-027 | 详情有权资料与历史字段／结果快照；当前方和转出方范围分别取得 | step-01、step-03、step-04、step-05 |
| FLD-019、FLD-020、FLD-024、FLD-025 | 本段方式、既有执行条件、人工结果、受理／结束／保存独立结论 | step-01、step-04 |
| FLD-022、FLD-023、FLD-026、FLD-028 | 两向目标、单条不再呼叫准入、归属和轮次一致保存后的办理结果 | step-01、step-05 |

样本必须覆盖媒体→总部→门店→总部再分发和门店自有→门店→总部→门店；同码回流增轮、同号异码不合并、同名品牌、首次绑定、已绑定有线索锁定、缺唯一总部、当前／转出／再次接收、迟到结果及字段快照、无权／无资源／空／失败／未知／取消。原型重置仅作用本版本新模型样本，不清空旧版本存储，不将旧历史初始化。

## 核心一致性边界

下一培育段启动要求前段已结束且结果已保存；首段无需虚构前段。方式须每次由人员选择启动，不自动衔接。FUNC-11206 同时覆盖 AI／预外呼事件归档和人工提交结果，不能仅用人工表单代表所有结果保存。

转交准入要求该条执行安排已结束且确认不再呼叫，并复核归属、转交岗位、品牌方向、有效唯一总部及目标关系；不额外要求前段结果已保存。转交本次办理必须归属与接续轮次一致保存才成功，未知先核对同次实际结果，禁止盲目重发、重复建轮。外链、停止受理、整任务暂停或人员勾选都不是单条证明。

已转出身份连列表摘要也只能来自截止前已发生结果，隐藏后续摘要、当前轮次、执行概况及额外基本资料；再次收回优先当前身份。迟到结果按实际发生与归属事件判断；字段库修改／删除不重解释历史快照。品牌／总部身份和转交岗位均不自动增加查看或执行资格。

## 风险与后续门禁

五项 accepted_risk 和 ISSUE-11214 前序基底限制原样保留，实施 Mock 不关闭它们。API-11203 / 04 / 05 为 partial；API-11206 / 07 / 08 / 09 为 missing；内部 API-11201 / 02 的 not_required 不等于生产实现验证。平台提供入站接口供外部传入；既有出站回传范围不扩，各轮不新增回传规则。

本轮桌面 1440 / 1920，使用静态 HTTP，所有临时验证脚本、截图及浏览器产物放 `/private/tmp`；不在业务项目安装依赖或生成测试工程。两份冻结 HTML 图集通过官方 `publish-diagrams` 复用几何和语义，不重画、不窄栏化、不增加移动端任务。页面结构图从冻结只读入口打开，不复制后修改其事实。

本期 `interactionDoc=false`、`annotations=false`，不生成额外功能说明、标注提示词或人工标注。本计划不修改冻结包、启动计划、CLAUDE.md、五份派生事实和阶段状态；S6 合格后由总控推进，S7 每步通过后才继续，最终全局验收另行执行。

## 2026-10-22 两项 P0 评审修复

实际用户指令为“修复两个 p0 问题”，对应上一轮变更计划的“创建租户后记录可见与持久化”和“创建租户同时关联品牌”。本次 `CHANGE-11210-p0-tenant-create-brand` 复用现有 PAGE-11202 / FUNC-11203 / ACTION-11203 的租户及品牌关联能力改善创建衔接，不新增正式 FUNC，不扩展超管线索监管、线索工作区整合或模板流转；这些仍未实施。原 G3 输入、S2 批准及五份事实记忆保持不变，不表示重新批准需求或产品业务门禁。

修前实际浏览器已证实：合法新建租户在同页及同页刷新可见，独立新标签页中缺失，而其 AliCti 账号仍可读取；管理身份存于 sessionStorage，品牌台账存于 localStorage。不能将此证据表述成“所有提交均未生成记录”。新增租户表单目前没有品牌选择项。复现证据为 `/private/tmp/v120-p0-evidence/reproduce-result.json`。

两个 P0 通过同一 step-09 耦合交付：把通过现有安全验证的管理身份快照与新租户品牌关联写入同一版本本地台账，一次持久写入成功后才发布到内存、切工作账号及定位列表；不采用先保存租户再保存关联的两段成功路径。保留已有会话数据的兼容恢复及 canonical 持久数据优先，旧标签页陈旧提交须拒绝而非覆盖新记录。现有账号、租户成员、内置超管的过滤校验继续生效。

创建必填品牌直接复用 `FLD-007`，总部／门店映射 `FLD-006`，名称及租户身份沿用 `FLD-008`；已有关系和锁定状态仍为 `FLD-004` / `FLD-005`。保存前重新校验品牌存在、单品牌、唯一总部、AliCti 有效且未被其他业务租户占用；存量首次绑定、不迁移旧历史、已有绑定与身份保护保持。最终验收覆盖 R-030 至 R-033，全部临时验证产物留在 `/private/tmp/v120-p0-evidence`。
