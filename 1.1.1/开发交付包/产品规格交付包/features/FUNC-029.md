# 保存接口车系及通用取数字段配置 · FUNC\-029

**READY\_FOR\_ENGINEERING\_DESIGN — 产品可交接，工程设计需补齐**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

填写方式拆为接口取数（单选）和接口取数（多选），由字段决定；默认本次意向车系仍单选，管理员可按评审调整；分类仍只放一个意向车系字段。 接口字典不维护入参/出参元数据；映射两端均手填上游取值字段名、下游入参字段名，可多行；保留安全名称、唯一入参、逐行必需/可选和无环检查，不强制已声明属性/类型/值域。实际参数由联调核对。 条件来源列出当前租户自定义字段并排除当前字段。普通字段用value读取当前值，接口字段从已选记录读取手填属性；多选来源逐项取同一属性形成数组，不能擅取第一项。任一必需则分类显示上游，全部可选不强制。

来源业务域：未提供；来源业务模块：未提供。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [业务分类与字段配置 · UI\-PAGE\-007](../ui-pages/UI-PAGE-007.md) — 共用页面，另有 2 个功能

## 局部逻辑

- [保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：管理员提交字段定义

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

### 处理步骤

1. **LOCAL\-FIELD\-SAVE\-STEP\-1**：选择接口取数（单选）或（多选），模式存字段；选择当前租户可用字典条目，不维护URL/鉴权/入出参字典。

2. **LOCAL\-FIELD\-SAVE\-STEP\-2**：条件开启后从本租户其他自定义字段选择一个来源，排除自身，停用不能新选；每行手填上游属性名、下游入参名并设置必需性。

3. **LOCAL\-FIELD\-SAVE\-STEP\-3**：普通字段属性名必须value；接口读取选中记录属性，多选来源逐项组成数组。检查名称安全、下游名唯一、单上游及无环；不要求元数据声明或值域匹配。

4. **LOCAL\-FIELD\-SAVE\-STEP\-4**：保存到字段库；分类引用、顺序、显示、必填由分类另存。新定义只供后续新通话，本通/话后继续原完整定义。

### 分支与异常

- **LOCAL\-FIELD\-SAVE\-BRANCH\-1**：当名称/映射不完整、重复参数、自身/循环或普通源非value，不入库，定位具体行/输入并保留父子草稿。。

- **LOCAL\-FIELD\-SAVE\-BRANCH\-2**：当条件关闭，清除依赖和完整映射列表，独立查询。。

- **LOCAL\-FIELD\-SAVE\-BRANCH\-3**：当全部参数可选，不强制分类加入上游；未填时不传这些参数。。

- **LOCAL\-FIELD\-SAVE\-BRANCH\-4**：当取消或写入失败/并发变化，保留原定义和输入，不自动保存分类或删除已入库字段。。

### 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

- [保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：管理员在业务分类配置添加/移除、排序和保存字段引用

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-CLASS\-FIELDS\-SAVE\-STEP\-1**：引用已存字段，分别设置顺序、显示和必填，可移除预置引用

2. **LOCAL\-CLASS\-FIELDS\-SAVE\-STEP\-2**：检查必需依赖可在分类提供；可选缺失仅说明而不强补

3. **LOCAL\-CLASS\-FIELDS\-SAVE\-STEP\-3**：保存分类新配置供后续通话使用，不改健康本通整版

### 分支与异常

- **LOCAL\-CLASS\-FIELDS\-SAVE\-BRANCH\-1**：当必需上游未加入/不显示，明确定位所需来源，用户调整后再保存，不自动改其他必填。

- **LOCAL\-CLASS\-FIELDS\-SAVE\-BRANCH\-2**：当可选上游未加入/隐藏，可保存；后续按条件无值规则省参。

- **LOCAL\-CLASS\-FIELDS\-SAVE\-BRANCH\-3**：当明确空引用集合，允许沿原规则保存且刷新不补；当前有效通话照旧版。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

- [启用当前字段定义 · LOCAL\-FIELD\-ENABLE](../local-logic/LOCAL-FIELD-ENABLE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：有权管理员在字段列表点击已停用字段的启用

- 本租户及成员维护权限有效，目标当前存在，当前版本可可靠核对。
- 此入口承载已有字段配置维护，不新增独立本期功能或接口授权。

### 处理步骤

1. **LOCAL\-FIELD\-ENABLE\-STEP\-1**：读取目标字段及明确的启用true目标，所有字段使用相同行操作。

2. **LOCAL\-FIELD\-ENABLE\-STEP\-2**：重查权限、目标版本、定义及依赖完整性；启用不扩大接口/租户资格。

3. **LOCAL\-FIELD\-ENABLE\-STEP\-3**：同次保存目标状态与定义，成功后刷新状态及相反操作按钮；不改变进行中通话版。

### 分支与异常

- **LOCAL\-FIELD\-ENABLE\-BRANCH\-1**：当身份/目标版本、读取或保存条件发生变化，保留原定义与状态，提示当前不能完成；不覆盖其他写入。。

- **LOCAL\-FIELD\-ENABLE\-BRANCH\-2**：当已有本通整版或历史快照，继续原独立快照，新字段状态不替换本通；字典启停与接口授权仍实时。。

### 完成后的状态

- 成功仅更新当前字段定义及启停状态；旧通话/话后和历史快照保持，异常保留原配置。

- [停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：有权管理员在字段列表点击已启用字段的停用

- 本租户及成员维护权限有效，目标当前存在，当前版本可可靠核对。
- 此入口承载已有字段配置维护，不新增独立本期功能或接口授权。

### 处理步骤

1. **LOCAL\-FIELD\-DISABLE\-STEP\-1**：读取目标字段及明确的停用false目标，所有字段使用相同行操作。

2. **LOCAL\-FIELD\-DISABLE\-STEP\-2**：重查权限、目标版本、定义及依赖完整性；当前启用分类仍显示时提示先关闭分类显示，不自动改分类或依赖。

3. **LOCAL\-FIELD\-DISABLE\-STEP\-3**：同次保存目标状态与定义，成功后刷新状态及相反操作按钮；不改变进行中通话版。

### 分支与异常

- **LOCAL\-FIELD\-DISABLE\-BRANCH\-1**：当身份/目标版本、读取或保存条件发生变化，保留原定义与状态，提示当前不能完成；不覆盖其他写入。。

- **LOCAL\-FIELD\-DISABLE\-BRANCH\-2**：当已有本通整版或历史快照，继续原独立快照，新字段状态不替换本通；字典启停与接口授权仍实时。。

- **LOCAL\-FIELD\-DISABLE\-BRANCH\-3**：当当前启用分类显示该字段或必要配置依赖不满足，说明需调整的当前配置，保持启用；与删除时所有当前引用均须解除的规则区分。。

### 完成后的状态

- 成功仅更新当前字段定义及启停状态；旧通话/话后和历史快照保持，异常保留原配置。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [字段定义整体 · FIELD\-DEFINITION](../field-specs.md#FIELD-DEFINITION)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)、[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[启用当前字段定义 · LOCAL\-FIELD\-ENABLE](../local-logic/LOCAL-FIELD-ENABLE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

- [自定义字段稳定标识 · FIELD\-DEFINITION\-ID](../field-specs.md#FIELD-DEFINITION-ID)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)、[启用当前字段定义 · LOCAL\-FIELD\-ENABLE](../local-logic/LOCAL-FIELD-ENABLE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

- [字段名称 · FIELD\-DEFINITION\-LABEL](../field-specs.md#FIELD-DEFINITION-LABEL)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [填写方式 · FIELD\-DEFINITION\-TYPE](../field-specs.md#FIELD-DEFINITION-TYPE)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [上游依赖展示 · FIELD\-DEPENDENCY\-SUMMARY](../field-specs.md#FIELD-DEPENDENCY-SUMMARY)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [字段取数接口引用 · FIELD\-DICTIONARY\-REF](../field-specs.md#FIELD-DICTIONARY-REF)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [下游入参字段名 · FIELD\-DOWNSTREAM\-PARAM](../field-specs.md#FIELD-DOWNSTREAM-PARAM)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [查询条件是否必需 · FIELD\-QUERY\-REQUIRED](../field-specs.md#FIELD-QUERY-REQUIRED)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [上游字段 · FIELD\-UPSTREAM\-ID](../field-specs.md#FIELD-UPSTREAM-ID)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [上游取值属性 · FIELD\-UPSTREAM\-PROPERTY](../field-specs.md#FIELD-UPSTREAM-PROPERTY)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [是否使用其他字段作为条件 · FIELD\-USE\-UPSTREAM](../field-specs.md#FIELD-USE-UPSTREAM)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [字段库启用状态 · FIELD\-DEFINITION\-ENABLED](../field-specs.md#FIELD-DEFINITION-ENABLED)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)、[启用当前字段定义 · LOCAL\-FIELD\-ENABLE](../local-logic/LOCAL-FIELD-ENABLE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

- [接口选择模式 · FIELD\-INTERFACE\-SELECTION\-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [多行参数映射 · FIELD\-PARAMETER\-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)；依据：[保存字段模式及多行手工映射 · LOCAL\-FIELD\-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)

- [业务分类识别与配置 · FIELD\-CATEGORY\-DEFINITION](../field-specs.md#FIELD-CATEGORY-DEFINITION)；依据：[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

- [分类字段引用集合 · FIELD\-CLASS\-FIELD\-REFS](../field-specs.md#FIELD-CLASS-FIELD-REFS)；依据：[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

- [分类字段顺序 · FIELD\-CLASS\-ORDER](../field-specs.md#FIELD-CLASS-ORDER)；依据：[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)

- [分类字段是否必填 · FIELD\-CLASS\-REQUIRED](../field-specs.md#FIELD-CLASS-REQUIRED)；依据：[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)

- [分类字段是否显示 · FIELD\-CLASS\-VISIBLE](../field-specs.md#FIELD-CLASS-VISIBLE)；依据：[保存分类引用、显示顺序与必填 · LOCAL\-CLASS\-FIELDS\-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[停用当前字段定义 · LOCAL\-FIELD\-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

## 共用说明中的字段上下文

未声明额外的共享字段上下文。

## 本功能验收

- **AC\-109**：本次意向车系改为“接口取数”，引用超管配置并授权的Mapping车系编码查询条目，默认单选且无上游条件；管理员不再手工维护该字段车系候选。通用接口条件映射继续，原计划到店门店仍普通文本，本期不启用接口门店选择。 本期直接初始化当前Mapping接口车系按字段模式选择与原计划到店门店文本，不读取、转换或合并旧原型预置配置，不做历史配置或业务数据迁移，不保留旧预置关联的兼容告警与自动修补路径。当版新建字段标识在后续维护中保持稳定，各分类对当前字段的正常引用沿各自顺序、显示、必填及权限规则保存；普通自定义字段、有效通用上下游依赖和当前通话整版配置保护继续保留。旧资料仅作历史追溯，不作为本版运行输入。

- **AC\-110**：开启条件时，从当前租户其他自定义字段选择一个来源并排除自身；可增删多行，手填上游取值字段名和下游入参字段名，设置每行必需/可选。普通字段上游名只能填value；接口字段读取所选记录属性，多选值逐项组成数组。参数名安全且唯一，无环；不要求字典入出参声明、值域或必需覆盖，实际契约由联调核对。

- **AC\-111**：本期不新建或启用接口意向门店字段供客服查选，不维护自定义门店候选库；门店使用原计划到店门店文本。本期无初始存量，不要求旧接口车系、单/多门店格式转换、数据迁移、回填或历史兼容验收；保留项目历史讨论、材料及实际旧文件。

- **AC\-120**：本次接口车系与原门店文本分别沿通话开始固定的业务分类配置是否必填；车系必填需一个有效接口项，门店按原文本规则。未接通仍沿v1\.1\.0准确条件，不统一强制门店接口选择。

- **AC\-121**：参数的必需/可选与客服填写字段必填分别配置。多行中任一参数必需时，分类须显示同一个上游字段；全部可选时不强制加入。运行时必需参数缺值停止本次下游查询，可选缺值只省略该参数；已填上游无效或属性/类型不符不能当空省略。当前Mapping车系无上游，原门店文本不联动，分类填写要求及完整映射沿本通开始版。

- **AC\-124**：开启条件时，从当前租户其他自定义字段选择一个来源并排除自身；可增删多行，手填上游取值字段名和下游入参字段名，设置每行必需/可选。普通字段上游名只能填value；接口字段读取所选记录属性，多选值逐项组成数组。参数名安全且唯一，无环；不要求字典入出参声明、值域或必需覆盖，实际契约由联调核对。

- **AC\-151**：填写方式拆为接口取数（单选）和接口取数（多选），由字段决定；默认本次意向车系仍单选，管理员可按评审调整；分类仍只放一个意向车系字段。

- **AC\-153**：接口字典不维护入参/出参元数据；映射两端均手填上游取值字段名、下游入参字段名，可多行；保留安全名称、唯一入参、逐行必需/可选和无环检查，不强制已声明属性/类型/值域。实际参数由联调核对。

- **AC\-154**：条件来源列出当前租户自定义字段并排除当前字段。普通字段用value读取当前值，接口字段从已选记录读取手填属性；多选来源逐项取同一属性形成数组，不能擅取第一项。任一必需则分类显示上游，全部可选不强制。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-029。产品：来源快照 / 1\.1\.1。

来源类型：current；来源指纹：e92ac5831959a331f7db5d432dcd49ac46d246c967109932b18da0f5c682e0e6。

- documentation/input/functions\.json\#FUNC\-029

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
