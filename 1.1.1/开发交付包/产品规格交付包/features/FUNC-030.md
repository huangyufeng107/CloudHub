# 弹窗查询接口数据并保存本次通话信息 · FUNC\-030

**READY\_FOR\_ENGINEERING\_DESIGN — 产品可交接，工程设计需补齐**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

通话中的所有接口字段统一弹窗选择，车系列表包含序号、车系名称、车系编码、勾选按钮；支持名称和编码分别模糊查询，单选/多选沿字段模式，确认才带回，取消不改原值。 通话处理结果仅待继续跟进和已完成。待继续保留后续联系；已完成才触发完成语义和DCC完成回传。呼叫接通状态和未接通独立必填规则保持。 本通固定开始时字段及选择模式，所有值按当前通话保存为快照；原门店文本独立。

来源业务域：未提供；来源业务模块：未提供。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md) — 共用页面，另有 2 个功能

- [通话详情（本次客户业务信息） · UI\-PAGE\-009](../ui-pages/UI-PAGE-009.md) — 共用页面，另有 1 个功能

- [客户档案（业务信息汇总） · UI\-PAGE\-010](../ui-pages/UI-PAGE-010.md) — 共用页面，另有 1 个功能

## 局部逻辑

- [固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：合法通话开始/原处理上下文建立，在客服查选与保存之前

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-CALL\-FORM\-STEP\-1**：核对真实通话/任务与账号租户对象资格，已有归档业务须确有原名单/任务上下文

2. **LOCAL\-CALL\-FORM\-STEP\-2**：开始时固定本通整版目录、字段、引用和约束，未选类型也固定可用目录

3. **LOCAL\-CALL\-FORM\-STEP\-3**：通话及话后保留同版，权限及来源实时检查另行执行

### 分支与异常

- **LOCAL\-CALL\-FORM\-BRANCH\-1**：当后台新配置或分类逻辑删除，不替换健康本通版，新通话采用后续配置；旧任务有合法上下文则沿归档。

- **LOCAL\-CALL\-FORM\-BRANCH\-2**：当缺失/损坏开始版，保留全部编辑并明确核对/恢复，不把最新配置自动冒充原版，通话控制沿原机制。

- **LOCAL\-CALL\-FORM\-BRANCH\-3**：当新业务仅提交旧分类ID，拒绝，不凭ID取得旧任务资格。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

- [在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：通话或有权业务编辑点击车系接口字段

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

### 处理步骤

1. **LOCAL\-SERIES\-QUERY\-STEP\-1**：按本通字段模式打开统一弹窗；车系列表为序号、车系名称、车系编码、勾选，单选radio或多选checkbox。

2. **LOCAL\-SERIES\-QUERY\-STEP\-2**：按名称和编码分别模糊搜索；查询完整后才可暂选。当前条件、来源、身份、租户或编辑会话变化时旧请求失效。

3. **LOCAL\-SERIES\-QUERY\-STEP\-3**：弹窗内勾选只改暂选；确认按模式带回对象或完整数组，保存每项编码/当时名称及必要来源属性。

4. **LOCAL\-SERIES\-QUERY\-STEP\-4**：取消/返回/关闭不改表单原值；来源恢复、待重选等沿当前重查及人工确认规则。

### 分支与异常

- **LOCAL\-SERIES\-QUERY\-BRANCH\-1**：当加载/失败/部分结果，保留输入，不能用旧候选新选；区分完整空集与异常。。

- **LOCAL\-SERIES\-QUERY\-BRANCH\-2**：当单选/多选，单选替换一项，多选可增减并确认整组；不可默认只取第一项。。

- **LOCAL\-SERIES\-QUERY\-BRANCH\-3**：当取消或旧响应，不回填或覆盖后续编辑。。

### 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

- [按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：通话需要查询通用下游字段

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

### 处理步骤

1. **LOCAL\-GENERIC\-QUERY\-STEP\-1**：从同一上游当前值读取完整parameterBindings。普通字段用value，接口字段读取所选记录手填属性；上游多选逐项同属性输出数组。

2. **LOCAL\-GENERIC\-QUERY\-STEP\-2**：逐行组装同一次下游请求；0/false有效。缺必需值（多选任一项缺失也算）停止，空可选参数不传，其他有效参数保留。 多选来源可选属性部分为空时仅传非空项数组，全空才省略此参数；必需属性任一记录缺失即停止，不取首项、不保留无意义空元素。

3. **LOCAL\-GENERIC\-QUERY\-STEP\-3**：已填上游无效、格式错误或已知适配类型不符不能作为空条件放宽；无字典入出参声明不作为本地配置阻挡。

4. **LOCAL\-GENERIC\-QUERY\-STEP\-4**：完整模式/映射及上游值纳入条件版本；旧请求不能授权新选择；查询完整成功后沿统一弹窗单/多选带回。

### 分支与异常

- **LOCAL\-GENERIC\-QUERY\-BRANCH\-1**：当任一必需值缺失，说明具体参数并指导填写关联字段，零下游请求。。

- **LOCAL\-GENERIC\-QUERY\-BRANCH\-2**：当可选值为空，仅省略该参数；全部可选且无上游时允许无条件查询。。

- **LOCAL\-GENERIC\-QUERY\-BRANCH\-3**：当来源或上下文变化/异步过期/结果不完整，保留原值，拒绝新选，允许重新查全后确认。。

### 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

- [只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：客服切导入页签并明确发起车系核对/确认

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-IMPORT\-CONFIRM\-STEP\-1**：展示原导入只读，页签切换保留本次填写；明确操作后核对导入官方编码

2. **LOCAL\-IMPORT\-CONFIRM\-STEP\-2**：查询并按官方code精确匹配，反馈进度与结果；提交带入前核对上下文及后续编辑

3. **LOCAL\-IMPORT\-CONFIRM\-STEP\-3**：只有匹配且明确确认才带入本次选择，并回本次填写供检查

### 分支与异常

- **LOCAL\-IMPORT\-CONFIRM\-BRANCH\-1**：当未匹配/仅同名或媒体ID/取消，不改本次值，不猜匹配，不回写原导入或门店文本。

- **LOCAL\-IMPORT\-CONFIRM\-BRANCH\-2**：当切换通话/租户或继续编辑后旧结果返回，丢弃过期带入，不覆盖新输入。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

- [按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：客服在通话结束后提交保存

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

### 处理步骤

1. **LOCAL\-FOLLOWUP\-SAVE\-STEP\-1**：读取开始时整版表单，含字段选择模式及完整参数列表；新配置下一通生效，实时权限/来源资格仍复核。

2. **LOCAL\-FOLLOWUP\-SAVE\-STEP\-2**：处理结果仅待继续跟进、已完成；原未接通独立必填规则保持。已填接口按模式逐项校验，原门店文本独立，导入原始信息保留。

3. **LOCAL\-FOLLOWUP\-SAVE\-STEP\-3**：保存本通code/name、必要来源属性、模式和业务字段快照；单选对象/多选数组，保存失败保留草稿供重试，不承诺新增跨设备恢复。

4. **LOCAL\-FOLLOWUP\-SAVE\-STEP\-4**：两结果均可完成本次话后保存；待继续跟进保留后续待联系资格，已完成才结束客户跟进并按既有条件触发DCC完成回传。

### 分支与异常

- **LOCAL\-FOLLOWUP\-SAVE\-BRANCH\-1**：当必填缺失、值未确认或来源不可用，定位并保留输入；选填可由客服明确清除后再保存。。

- **LOCAL\-FOLLOWUP\-SAVE\-BRANCH\-2**：当保存失败或并发/阶段变化，不宣称完成，保留输入并沿原重试/防重复规则处理。。

- **LOCAL\-FOLLOWUP\-SAVE\-BRANCH\-3**：当待继续跟进或已完成，按已保存结果分开处理名单及DCC语义；不把结果枚举当processingStatus。。

### 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

- [按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：从原通话详情入口查看某一有权访问的通次

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-READ\-CALL\-STEP\-1**：校验该具体通次归属与原查看权限，不凭归档库存构造记录 从已保存快照的series字段读取当时对象或数组，按当时模式显示每项名称/编码；不引用当前字段库重解释历史。

2. **LOCAL\-READ\-CALL\-STEP\-2**：读取当通已保存快照、原导入和普通文本；必要时使用对应归档定义只读解释

### 分支与异常

- **LOCAL\-READ\-CALL\-BRANCH\-1**：当上游改名/停用或live定义更改，仍展示当时名称/字段结果，不为查看重查接口。

- **LOCAL\-READ\-CALL\-BRANCH\-2**：当没有该通结果或无权限，明确空态/无权，不从其他通次补值，不开放历史编辑。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

- [沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：有权人员打开客户档案及对应通话详情

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-READ\-CUSTOMER\-STEP\-1**：沿原档案权限与归并机制定位实际已保存记录 从已保存快照的series字段读取当时对象或数组，按当时模式显示每项名称/编码；不引用当前字段库重解释历史。

2. **LOCAL\-READ\-CUSTOMER\-STEP\-2**：显示接口车系当时来源；原门店文本沿普通字段汇总，可进入原通话详情追溯

### 分支与异常

- **LOCAL\-READ\-CUSTOMER\-BRANCH\-1**：当本次文本为空或不同通次含不同字段，不新增空文本清除汇总或跨通配对逻辑，不把新车系和旧门店构造新一组意向。

- **LOCAL\-READ\-CUSTOMER\-BRANCH\-2**：当只存在归档库存但没有实际记录，不凭库存创建历史候选或扩大查看范围。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [通话及业务对象上下文 · FIELD\-CALL\-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)、[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [本通整版业务表单 · FIELD\-CALL\-VERSION](../field-specs.md#FIELD-CALL-VERSION)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)、[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)

- [已删除分类保留定义 · FIELD\-CATEGORY\-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [业务分类识别与配置 · FIELD\-CATEGORY\-DEFINITION](../field-specs.md#FIELD-CATEGORY-DEFINITION)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)

- [分类字段引用集合 · FIELD\-CLASS\-FIELD\-REFS](../field-specs.md#FIELD-CLASS-FIELD-REFS)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)

- [字段定义整体 · FIELD\-DEFINITION](../field-specs.md#FIELD-DEFINITION)；依据：[固定本通表单和合法原业务上下文 · LOCAL\-CALL\-FORM](../local-logic/LOCAL-CALL-FORM.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [字段取数接口引用 · FIELD\-DICTIONARY\-REF](../field-specs.md#FIELD-DICTIONARY-REF)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [Mapping预置媒体范围 · FIELD\-MAPPING\-MEDIA\-FILTER](../field-specs.md#FIELD-MAPPING-MEDIA-FILTER)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [Mapping预置状态范围 · FIELD\-MAPPING\-STATE\-FILTER](../field-specs.md#FIELD-MAPPING-STATE-FILTER)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [官方车系ID · FIELD\-OFFICIAL\-SERIES\-ID](../field-specs.md#FIELD-OFFICIAL-SERIES-ID)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [本次车系编码 · FIELD\-SERIES\-CODE](../field-specs.md#FIELD-SERIES-CODE)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)

- [媒体车系ID来源快照 · FIELD\-SERIES\-MEDIA\-ID](../field-specs.md#FIELD-SERIES-MEDIA-ID)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [车系当时名称 · FIELD\-SERIES\-NAME](../field-specs.md#FIELD-SERIES-NAME)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [本次接口车系选择 · FIELD\-SERIES\-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [车系状态原值快照 · FIELD\-SERIES\-SOURCE\-STATE](../field-specs.md#FIELD-SERIES-SOURCE-STATE)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)

- [接口选择模式 · FIELD\-INTERFACE\-SELECTION\-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)；依据：[在弹窗查询并按字段模式选择车系 · LOCAL\-SERIES\-QUERY](../local-logic/LOCAL-SERIES-QUERY.md)、[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)

- [下游入参字段名 · FIELD\-DOWNSTREAM\-PARAM](../field-specs.md#FIELD-DOWNSTREAM-PARAM)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [其他既有业务字段值 · FIELD\-OTHER\-BUSINESS\-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [计划到店门店原文本 · FIELD\-PLANNED\-STORE](../field-specs.md#FIELD-PLANNED-STORE)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [查询条件是否必需 · FIELD\-QUERY\-REQUIRED](../field-specs.md#FIELD-QUERY-REQUIRED)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [上游字段 · FIELD\-UPSTREAM\-ID](../field-specs.md#FIELD-UPSTREAM-ID)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [上游取值属性 · FIELD\-UPSTREAM\-PROPERTY](../field-specs.md#FIELD-UPSTREAM-PROPERTY)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [是否使用其他字段作为条件 · FIELD\-USE\-UPSTREAM](../field-specs.md#FIELD-USE-UPSTREAM)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)

- [多行参数映射 · FIELD\-PARAMETER\-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)；依据：[按完整手工映射查询下游接口 · LOCAL\-GENERIC\-QUERY](../local-logic/LOCAL-GENERIC-QUERY.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)

- [原导入意向信息 · FIELD\-IMPORTED\-INTENTION](../field-specs.md#FIELD-IMPORTED-INTENTION)；依据：[只读导入核对并明确带入车系 · LOCAL\-IMPORT\-CONFIRM](../local-logic/LOCAL-IMPORT-CONFIRM.md)、[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)

- [同通业务字段与来源快照 · FIELD\-SAVED\-BUSINESS\-SNAPSHOT](../field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)；依据：[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)、[按具体通次读取当时业务快照 · LOCAL\-READ\-CALL](../local-logic/LOCAL-READ-CALL.md)、[沿原规则展示档案业务汇总及来源 · LOCAL\-READ\-CUSTOMER](../local-logic/LOCAL-READ-CUSTOMER.md)

- [处理结果 · FIELD\-HANDLING\-RESULT](../field-specs.md#FIELD-HANDLING-RESULT)；依据：[按本通模式保存跟进及两项处理结果 · LOCAL\-FOLLOWUP\-SAVE](../local-logic/LOCAL-FOLLOWUP-SAVE.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [客户名称模糊条件 · FIELD\-PENDING\-CUSTOMER\-NAME](../field-specs.md#FIELD-PENDING-CUSTOMER-NAME)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [上次跟进开始时间 · FIELD\-PENDING\-FOLLOWUP\-FROM](../field-specs.md#FIELD-PENDING-FOLLOWUP-FROM)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [上次跟进结束时间 · FIELD\-PENDING\-FOLLOWUP\-TO](../field-specs.md#FIELD-PENDING-FOLLOWUP-TO)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [最小跟进次数 · FIELD\-PENDING\-FOLLOWUP\-MIN](../field-specs.md#FIELD-PENDING-FOLLOWUP-MIN)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [最大跟进次数 · FIELD\-PENDING\-FOLLOWUP\-MAX](../field-specs.md#FIELD-PENDING-FOLLOWUP-MAX)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [已保存跟进次数 · FIELD\-PENDING\-FOLLOWUP\-COUNT](../field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [最近跟进保存时刻 · FIELD\-PENDING\-LAST\-FOLLOWUP\-AT](../field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

## 本功能验收

- **AC\-112**：通话所有接口字段统一弹窗选择，单选radio/多选checkbox由字段配置决定；车系序号、名称、编码、勾选四列，名称与编码模糊查找；确认带回、取消保留原值，完整候选才允许新选。 原计划到店门店继续文本，本期不启用接口门店选择。

- **AC\-113**：当前候选接口为GET /mapping/api/open/mapping\-car\-series/code，裸数组name、relation\_id、car\_state、media\_car\_series\_id；code暂采用String\(relation\_id\)、name展示，媒体ID与状态单独保留，不与DCC编码混用。默认media\_id=10/car\_state=1，不传brand\_id/is\_nev\_car\_type\_flag；编码选择和范围为本轮实施假定，正式接入前核对，不补状态枚举。

- **AC\-114**：门店使用原plannedStoreName文本；更换或清空接口车系不查询门店，不限制文本为NEV/ICE门店，不自动清空或改写门店文本。

- **AC\-115**：车系接口尚无环境主机及真实响应，原型按净化契约使用合成数据展示加载/成功/空集/异常；不冒称线上接通。查询异常保留输入重试，成功空结果与异常分开，旧响应不得覆盖当前通话/租户/配置/编辑版本。门店接口继续暂缓，不作为本期车系接入阻断。

- **AC\-116**：保留本次记录的原始意向车系和门店信息；本次填写不覆盖原导入值。

- **AC\-117**：原导入只读；客服明确确认后，按导入车系编码与当前接口官方ID的字符串code精确匹配并带入。未匹配/过期/取消不改当前值；不以同名或媒体ID猜测。导入编码实际口径待正式核对，导入门店不自动写入原文本。

- **AC\-118**：所配置上游值或查询映射变化后，传递使各下游旧条件请求及旧确认立即失效并保留已填显示；在完整新结果下逐项重判，仍匹配的原有效项可保留，失配项保留待重选，不默删或提交。无依赖字段不受无关车系变化影响。

- **AC\-119**：待重选项不作为当前条件有效值提交或回传；重新匹配后须客服明确确认或选择才恢复。多选中有无效项须处理或移除，不静默过滤；此规则适用于依赖下游字段，不另加必填要求。

- **AC\-125**：通用接口按所选上游属性及下游入参映射；可选未加入/隐藏/未填时不传，必需缺值停止，已填无效/属性类型/参数异常不当空放宽。Mapping车系默认独立查询文档默认媒体/状态范围；原门店文本不调用外部链，不要求DCC编码映射。

- **AC\-126**：通用接口依赖链任一上游变化，作废传递下游的旧查询和旧条件确认并保留显示；完整新结果逐项判断，仍匹配原有效项可保留，失配待重选，待重选重匹配或来源恢复须确认。本期原计划到店门店文本无车系依赖，不因车系变更而失效。

- **AC\-132**：包括本次车系在内实际启用接口查询异常导致本通配置必填无法完成时，保留全部当前输入供重试，不用自由选项绕过来源；原门店文本可继续填写。未接通原规则保持，生产草稿持久化/跨设备恢复契约未由模拟验证。

- **AC\-133**：进行中通话及话后处理固定开始时整版分类、字段、必填、选项、依赖与接口绑定配置，保存使用同一版，新配置从下一通生效，不因新增必填/隐藏/删字段/改类型/选项/依赖而丢值或卡住收尾。账号权限及接口启停/租户授权实时校验。保存按原通话条件、本通模式下有效车系选择、原门店文本及其他字段校验；无初始存量兼容，生产草稿承诺不扩大。

- **AC\-134**：通用接口查询条件必需时，上游须加入分类并显示且有效非空；未满足提示补齐，不查下游。可选条件上游未加入/隐藏/未填写时不传参数独立查询，有效值才传，已填无效不能作为空值放宽。关闭条件无需映射。条件必需性与分类字段必填分开，本期原计划到店门店文本不应用接口条件。

- **AC\-135**：当前独立或关联条件的查询失败或不完整时保留输入并提示重试，查全后才允许新选择；不以此判旧值失配。已填值按当前条件依据和原保存规则校验，参数配置不匹配须明确报配置问题，不能回退为全部。

- **AC\-136**：通用接口清空必需上游停止下游并保留待重选，可选清空切无该参数完整重判；待重选重匹配须确认，普通仍匹配有效项可保留。Mapping车系无上游；清空该车系不改原门店文本。

- **AC\-137**：接口重新启用或租户重新获得授权后，尚未提交的来源不可用旧值须按当前条件重新查询，确认仍匹配并由客服明确确认或选择后才恢复有效；失败、部分失败或不匹配不能直接恢复。已保存历史不受影响。

- **AC\-138**：每次保存唯一车系官方ID字符串code和当时name，同时保留relation\_id、media\_car\_series\_id、car\_state来源快照；详情读当时值，后续改名不回写。plannedStoreName每通/详情/档案汇总沿原普通字段规则，不新增跨通配对或空文本清空汇总。原导入只读；无初始存量迁移/回填/旧格式兼容。

- **AC\-152**：通话中的所有接口字段统一弹窗选择，车系列表包含序号、车系名称、车系编码、勾选按钮；支持名称和编码分别模糊查询，单选/多选沿字段模式，确认才带回，取消不改原值。

- **AC\-155**：通话处理结果仅待继续跟进和已完成。待继续保留后续联系；已完成才触发完成语义和DCC完成回传。呼叫接通状态和未接通独立必填规则保持。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-030。产品：来源快照 / 1\.1\.1。

来源类型：current；来源指纹：e92ac5831959a331f7db5d432dcd49ac46d246c967109932b18da0f5c682e0e6。

- documentation/input/functions\.json\#FUNC\-030

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
