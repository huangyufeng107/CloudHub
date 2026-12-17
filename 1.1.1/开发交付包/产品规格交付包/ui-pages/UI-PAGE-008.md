# UI-PAGE-008 坐席工作台通话与话后处理

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](../features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](../features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](../features/FUNC-034.md)

## 产品与逻辑依据

源页面：PAGE-008

功能：FUNC-030, FUNC-033, FUNC-034

- [LOCAL-CALL-FORM](../local-logic/LOCAL-CALL-FORM.md)
- [LOCAL-SERIES-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)
- [LOCAL-GENERIC-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)
- [LOCAL-IMPORT-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)
- [LOCAL-FOLLOWUP-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)
- [LOCAL-PENDING-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

## 页面布局

- 沿原工作台通话与话后区域；本次填写/导入信息并排Tab，默认填写，同通切换保值。
- 所有接口字段用紧凑已选摘要和选择入口打开弹窗；车系弹窗顶部名称/编码两个模糊筛选，四列表格，底部取消/确认及已选提示可达。
- 电话、备注、两项处理结果与原保存入口保持可达；接口查询问题不阻止结束电话。
- 原待联系客户区域顶部增加名称、上次跟进起止、跟进次数最小最大和查询/重置；表格显示最近跟进/次数，筛后分页。

## 组件

- [UI-TABS](../ui-spec.md#UI-TABS)
- [UI-INPUT](../ui-spec.md#UI-INPUT)
- [UI-SELECT](../ui-spec.md#UI-SELECT)
- [UI-QUERY](../ui-spec.md#UI-QUERY)
- [UI-DEPENDENCY](../ui-spec.md#UI-DEPENDENCY)
- [UI-FEEDBACK](../ui-spec.md#UI-FEEDBACK)
- [UI-READONLY](../ui-spec.md#UI-READONLY)
- [UI-CALLBAR](../ui-spec.md#UI-CALLBAR)
- [UI-PICKER](../ui-spec.md#UI-PICKER)
- [UI-RANGE](../ui-spec.md#UI-RANGE)
- [UI-TABLE](../ui-spec.md#UI-TABLE)

## 页面状态

- normal：本通按开始版显示；全部接口字段弹窗按single/multiple选择，车系四列及双模糊查询，确认带回、取消不改。原门店文本独立，处理结果仅待继续跟进/已完成。待联系组合查询限本人本租户。

- loading：弹窗显示加载和暂不可新选，保留原值及其他输入；名单查询显示原区域局部进度，原电话控制与未完成填写保持。

- empty：接口完整查询成功无结果明确暂无可选项，空查询不自由新增；待联系无匹配保留条件可重置，无跟进显示次数0/时间—；导入缺项显示未提供。

- error：查询失败/不完整与空结果分开，保留输入、暂选及已选；来源不可用显示保留但不作有效值。名单非法范围定位且原结果不变；保存错误保留全部输入，业务错误先显露填写定位。

- no_permission：通话、租户、本人对象或阶段变化拒绝对应查选/保存并丢弃旧响应；名单不扩大跨租户/他人范围；固定表单不绕过实时账号和接口授权。

## 交互与反馈

### UI-PAGE-008-ACTION-1

触发：合法通话开始/原处理上下文建立，在客服查选与保存之前

行为：固定本通表单和合法原业务上下文：按对应局部步骤和分支反馈，原值及当前输入在取消/核对不通过时按规则保留。

局部逻辑：LOCAL-CALL-FORM

测试：CHECK-133, CHECK-148, CHECK-150, CHECK-CALL-VERSION

### UI-PAGE-008-ACTION-2

触发：客服点击本次意向车系选择入口、在弹窗筛选或重试

行为：打开弹窗按当前本通模式显示radio或checkbox；名称、编码分别模糊查询，四列完整有效候选暂选。确认前复核完整条件与来源资格后带回，取消不改原值，过期响应不供新选。

局部逻辑：LOCAL-SERIES-QUERY

测试：CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-151, CHECK-152

### UI-PAGE-008-ACTION-3

触发：实际启用的普通接口字段查询或任一上游变化

行为：所有接口字段同用选择弹窗；查询按本通一个来源的完整映射列表逐行取值。普通value及多选数组、可选空只省自身、必需缺值停止；来源或任意参数变化作废传递下游旧查询/确认，完整新结果重判，待重选恢复须人工确认。

局部逻辑：LOCAL-GENERIC-QUERY

测试：CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-137, CHECK-152, CHECK-153, CHECK-154

### UI-PAGE-008-ACTION-4

触发：客服切导入页签并明确发起车系核对/确认

行为：只读导入核对并明确带入车系：按对应局部步骤和分支反馈，原值及当前输入在取消/核对不通过时按规则保留。

局部逻辑：LOCAL-IMPORT-CONFIRM

测试：CHECK-114, CHECK-117, CHECK-115, CHECK-IMPORT-RACE, CHECK-116

### UI-PAGE-008-ACTION-5

触发：客服使用原保存并完成入口提交当前通话业务信息

行为：先核对两项合法处理结果与原独立通话状态要求，再按本通整版字段、接口模式和有效值走原保存路径；两项均可完成本通保存，待继续保留后续联系，已完成才触发适用客户完成/回传。失败保留输入，重试不重复生成跟进。

局部逻辑：LOCAL-FOLLOWUP-SAVE

测试：CHECK-119, CHECK-120, CHECK-121, CHECK-132, CHECK-133, CHECK-135, CHECK-150, CHECK-151, CHECK-155, CHECK-DRAFT-RESULT, CHECK-UNCONNECTED

### UI-PAGE-008-PENDING-QUERY

触发：本人坐席提交待联系客户名称/时间/次数条件，或点击重置

行为：校验日期分钟及非负整数范围；合法组合条件先过滤本人本租户企业合法业务名单，按已保存沟通callId去重计算次数/最近时间，排序分页回首页；非法条件保留草稿和原结果，重置清空边界。

局部逻辑：LOCAL-PENDING-QUERY

测试：CHECK-157, CHECK-158

## 字段呈现

### [FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION) — 本次意向车系

组件：UI-PICKER

辅助说明：所有接口字段统一弹窗；按字段单/多选，确认才带回，取消保持原值。

显示条件：本通分类显示时，在本次填写Tab显示选择入口。

编辑条件：仅本人可处理阶段且来源可用、条件有效；弹窗完整候选可选。

必填提示：按本通分类必填；单选一项、多选至少一项有效值。

校验时机：查询完成及条件/权限变化更新有效性，确认复核；正式保存按开始版校验。

错误文案：请选择当前有效车系；来源异常保留显示并重试。

展示格式：弹窗序号/车系名称/车系编码/选择四列，名称与编码各一模糊筛选；摘要显示当时名称及必要编码。

### [FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE) — 计划到店门店

组件：UI-INPUT

辅助说明：原普通文本字段，独立填写，无车系依赖。

显示条件：本通分类显示时。

编辑条件：本人原填写阶段可编辑。

必填提示：沿本通分类单独设置。

校验时机：原保存时按原文本规则校验。

错误文案：请填写有效计划到店门店文本。

展示格式：沿原文本控件；不增加接口门店选择、编码或NEV/ICE限制。

### [FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES) — 其他客服填写字段

组件：UI-INPUT

辅助说明：普通字段沿原类型，接口字段均弹窗；普通/接口多选均完整保留。

显示条件：本通分类实际显示的各字段。

编辑条件：本人可处理阶段；接口还需有效来源/条件。

必填提示：每字段沿本通分类分别必填。

校验时机：原保存及接口状态变化时校验，0/false保留。

错误文案：请检查对应字段有效值或查询条件。

展示格式：实际按字段类型用各控件，不把整组数据改成一个文本框。

### [FIELD-IMPORTED-INTENTION](../field-specs.md#FIELD-IMPORTED-INTENTION) — 导入信息

组件：UI-READONLY

辅助说明：原始车系/门店只读；车系经明确确认且官方code精确匹配才带入，门店不自动写文本。

显示条件：导入信息Tab。

编辑条件：只读；仅提供明确核对/确认操作，不修改原数据。

必填提示：原资料不要求客服补齐。

校验时机：确认时核对通话/租户/编辑版本，过期结果不带入。

错误文案：未匹配或查询未完成，请核对后重试。

展示格式：缺项显示未提供；切Tab保留本次填写。

### [FIELD-HANDLING-RESULT](../field-specs.md#FIELD-HANDLING-RESULT) — 处理结果

组件：UI-SELECT

辅助说明：待继续跟进保留后续联系；已完成才结束相应客户跟进/触发适用DCC回传。

显示条件：原通话及话后处理结果位置。

编辑条件：本人可处理阶段沿原规则填写。

必填提示：话后正式保存必选。

校验时机：提交仅接受这两项，原通话状态与未接通规则独立校验。

错误文案：请选择待继续跟进或已完成。

展示格式：仅两枚举，不与呼叫接通结果或processingStatus混为一项。

### [FIELD-PENDING-CUSTOMER-NAME](../field-specs.md#FIELD-PENDING-CUSTOMER-NAME) — 客户名称

组件：UI-INPUT

辅助说明：名称支持模糊包含匹配，与时间、次数组合。

显示条件：工作台待联系客户筛选栏。

编辑条件：本人当前租户有效坐席可填。

必填提示：可空；空不限。

校验时机：点击查询才更新有效条件并回首页。

错误文案：请核对客户名称查询条件。

展示格式：按原输入控件，trim，不展示跨范围结果。

### [FIELD-PENDING-FOLLOWUP-FROM](../field-specs.md#FIELD-PENDING-FOLLOWUP-FROM) — 上次跟进开始时间

组件：UI-RANGE

辅助说明：只对已保存跟进的最近时间筛选，开始分钟含起点。

显示条件：待联系客户筛选栏时间范围左侧。

编辑条件：本人当前租户坐席。

必填提示：可空，单边允许。

校验时机：日期合法且不得晚于结束；非法保留草稿和原结果。

错误文案：请输入有效开始时间，且不得晚于结束。

展示格式：datetime-local至分钟，有可见标签；空不自动补当天。

### [FIELD-PENDING-FOLLOWUP-TO](../field-specs.md#FIELD-PENDING-FOLLOWUP-TO) — 上次跟进结束时间

组件：UI-RANGE

辅助说明：结束范围包含所选整分钟，未跟进客户无时间。

显示条件：待联系客户筛选栏时间范围右侧。

编辑条件：本人当前租户坐席。

必填提示：可空，单边允许。

校验时机：不得早于开始；合法条件先筛后分页。

错误文案：结束时间不能早于开始。

展示格式：datetime-local至分钟，开始/结束同组。

### [FIELD-PENDING-FOLLOWUP-MIN](../field-specs.md#FIELD-PENDING-FOLLOWUP-MIN) — 最小跟进次数

组件：UI-RANGE

辅助说明：每条业务名单按已保存沟通记录callId去重；0有效。

显示条件：待联系客户筛选栏次数范围左侧。

编辑条件：本人当前租户坐席。

必填提示：可空，空不限。

校验时机：非负安全整数且不超过最大；非法不替换旧结果。

错误文案：最小次数须为非负整数且不大于最大。

展示格式：数字输入min0/step1，空不转0。

### [FIELD-PENDING-FOLLOWUP-MAX](../field-specs.md#FIELD-PENDING-FOLLOWUP-MAX) — 最大跟进次数

组件：UI-RANGE

辅助说明：最小至最大含端点；只有拨号、导入、分配不计跟进。

显示条件：待联系客户筛选栏次数范围右侧。

编辑条件：本人当前租户坐席。

必填提示：可空，空不限。

校验时机：非负安全整数且不小于最小；合法查询回第一页。

错误文案：最大次数须为非负整数且不小于最小。

展示格式：数字输入，0与空清晰区分。

### [FIELD-PENDING-FOLLOWUP-COUNT](../field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT) — 跟进次数

组件：UI-READONLY

辅助说明：每个业务名单项已保存沟通记录按callId去重，同通重复保存不重复计。

显示条件：待联系客户表格。

编辑条件：只读。

必填提示：无用户必填。

校验时机：查询时在当前授权名单范围派生，再筛选分页。

错误文案：统计读取异常须提示，不能把异常当0。

展示格式：显示非负整数；真正未跟进显示0，不用拨号次数补。

### [FIELD-PENDING-LAST-FOLLOWUP-AT](../field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT) — 上次跟进时间

组件：UI-READONLY

辅助说明：显示该名单最近实际保存跟进时刻，不是分配/导入/纯拨号时间。

显示条件：待联系客户表格。

编辑条件：只读。

必填提示：无用户必填。

校验时机：与去重跟进统计同口径计算；异常明确提示。

错误文案：跟进时间读取异常，请重试。

展示格式：原系统日期时间格式，未跟进显示—；业务时区一致。

### [FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION) — 本通填写规则说明

组件：UI-READONLY

辅助说明：沿用同一字段规格，不另设重复输入。

显示条件：只展示沿本通开始版填写的说明，不展示内部版本ID或技术字段

编辑条件：不可编辑或手动重载健康本通表单

必填提示：本呈现不增加业务必填，按原字段或本通定义。

校验时机：沿对应定义/查询/保存时点核对，读取历史不按新定义重验。

错误文案：非法输入沿定义定位并保留草稿；只读字段不提供编辑提交。

展示格式：字段模式、映射等内部整版由系统固定；界面仅说明新配置下一通生效。

## 实施与验证

无

测试声明：CHECK-133, CHECK-148, CHECK-150, CHECK-CALL-VERSION, CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-123, CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-121, CHECK-134, CHECK-117, CHECK-IMPORT-RACE, CHECK-116, CHECK-120, CHECK-DRAFT-RESULT, CHECK-151, CHECK-152, CHECK-153, CHECK-154, CHECK-155, CHECK-156, CHECK-157, CHECK-158

来源：
- documentation/input/pages.json#PAGE-008
- docs/rules-appendix.json
