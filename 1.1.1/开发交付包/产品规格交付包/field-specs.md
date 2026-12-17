# 字段级逻辑说明

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

本文件供按字段查询；先在功能页选择相关字段，再跳到这里阅读完整规则。本包的定义由同一份规划生成。

## 字段范围

模式：field_level

包含接口字典、通用字段/分类引用、接口候选、本通输入和历史归档；按业务实体与键复用字段，不将历史DCC物理候选当本期协议。

范围依据：
- docs/field-alignment.json
- docs/rules-appendix.json
- documentation/input/pages.json

## 字段索引

- [FIELD-DICT-ID](field-specs.md#FIELD-DICT-ID) 取数接口条目.id — 取数接口条目标识
- [FIELD-DICT-NAME](field-specs.md#FIELD-DICT-NAME) 取数接口条目.name — 接口名称
- [FIELD-CAPABILITY](field-specs.md#FIELD-CAPABILITY) 取数接口条目.capability — 取数能力
- [FIELD-TENANT-GRANTS](field-specs.md#FIELD-TENANT-GRANTS) 取数接口条目.tenants — 可用租户集合
- [FIELD-DICT-ENABLED](field-specs.md#FIELD-DICT-ENABLED) 取数接口条目.enabled — 接口启用状态
- [FIELD-DEFINITION-ID](field-specs.md#FIELD-DEFINITION-ID) 字段定义.id — 自定义字段稳定标识
- [FIELD-DEFINITION-LABEL](field-specs.md#FIELD-DEFINITION-LABEL) 字段定义.label — 字段名称
- [FIELD-DEFINITION-TYPE](field-specs.md#FIELD-DEFINITION-TYPE) 字段定义.type — 填写方式
- [FIELD-DICTIONARY-REF](field-specs.md#FIELD-DICTIONARY-REF) 字段定义.dictionaryRef — 字段取数接口引用
- [FIELD-USE-UPSTREAM](field-specs.md#FIELD-USE-UPSTREAM) 字段查询条件.enabled — 是否使用其他字段作为条件
- [FIELD-UPSTREAM-ID](field-specs.md#FIELD-UPSTREAM-ID) 字段查询条件.upstreamField — 上游字段
- [FIELD-UPSTREAM-PROPERTY](field-specs.md#FIELD-UPSTREAM-PROPERTY) 字段查询条件.sourceProperty — 上游取值属性
- [FIELD-DOWNSTREAM-PARAM](field-specs.md#FIELD-DOWNSTREAM-PARAM) 字段查询条件.targetParameter — 下游入参字段名
- [FIELD-QUERY-REQUIRED](field-specs.md#FIELD-QUERY-REQUIRED) 字段查询条件.required — 查询条件是否必需
- [FIELD-DEPENDENCY-SUMMARY](field-specs.md#FIELD-DEPENDENCY-SUMMARY) 字段查询条件.displaySummary — 上游依赖展示
- [FIELD-DEFINITION](field-specs.md#FIELD-DEFINITION) 字段库.definition — 字段定义整体
- [FIELD-CLASS-REQUIRED](field-specs.md#FIELD-CLASS-REQUIRED) 分类字段引用.required — 分类字段是否必填
- [FIELD-CLASS-VISIBLE](field-specs.md#FIELD-CLASS-VISIBLE) 分类字段引用.visible — 分类字段是否显示
- [FIELD-CLASS-ORDER](field-specs.md#FIELD-CLASS-ORDER) 分类字段引用.order — 分类字段顺序
- [FIELD-CLASS-FIELD-REFS](field-specs.md#FIELD-CLASS-FIELD-REFS) 业务分类.fieldReferences — 分类字段引用集合
- [FIELD-CATEGORY-DEFINITION](field-specs.md#FIELD-CATEGORY-DEFINITION) 业务分类.definition — 业务分类识别与配置
- [FIELD-CATEGORY-ARCHIVE](field-specs.md#FIELD-CATEGORY-ARCHIVE) 业务分类归档.retainedDefinition — 已删除分类保留定义
- [FIELD-CALL-CONTEXT](field-specs.md#FIELD-CALL-CONTEXT) 本次业务处理.context — 通话及业务对象上下文
- [FIELD-CALL-VERSION](field-specs.md#FIELD-CALL-VERSION) 本次业务处理.formDefinition — 本通整版业务表单
- [FIELD-OFFICIAL-SERIES-ID](field-specs.md#FIELD-OFFICIAL-SERIES-ID) 车系来源记录.relation_id — 官方车系ID
- [FIELD-SERIES-CODE](field-specs.md#FIELD-SERIES-CODE) 本次意向车系.code — 本次车系编码
- [FIELD-SERIES-NAME](field-specs.md#FIELD-SERIES-NAME) 本次意向车系.name — 车系当时名称
- [FIELD-SERIES-MEDIA-ID](field-specs.md#FIELD-SERIES-MEDIA-ID) 车系来源记录.media_car_series_id — 媒体车系ID来源快照
- [FIELD-SERIES-SOURCE-STATE](field-specs.md#FIELD-SERIES-SOURCE-STATE) 车系来源记录.car_state — 车系状态原值快照
- [FIELD-SERIES-SELECTION](field-specs.md#FIELD-SERIES-SELECTION) 本次业务填写.series — 本次接口车系选择
- [FIELD-MAPPING-MEDIA-FILTER](field-specs.md#FIELD-MAPPING-MEDIA-FILTER) 车系查询.media_id — Mapping预置媒体范围
- [FIELD-MAPPING-STATE-FILTER](field-specs.md#FIELD-MAPPING-STATE-FILTER) 车系查询.car_state — Mapping预置状态范围
- [FIELD-PLANNED-STORE](field-specs.md#FIELD-PLANNED-STORE) 本次业务填写.plannedStoreName — 计划到店门店原文本
- [FIELD-IMPORTED-INTENTION](field-specs.md#FIELD-IMPORTED-INTENTION) 客户原始导入.intention — 原导入意向信息
- [FIELD-OTHER-BUSINESS-VALUES](field-specs.md#FIELD-OTHER-BUSINESS-VALUES) 本次业务填写.otherValues — 其他既有业务字段值
- [FIELD-SAVED-BUSINESS-SNAPSHOT](field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT) 已保存业务信息.fieldSnapshot — 同通业务字段与来源快照
- [FIELD-DEFINITION-ENABLED](field-specs.md#FIELD-DEFINITION-ENABLED) 可复用字段定义.enabled — 字段库启用状态
- [FIELD-INTERFACE-SELECTION-MODE](field-specs.md#FIELD-INTERFACE-SELECTION-MODE) 字段定义.selectionMode — 接口选择模式
- [FIELD-PARAMETER-BINDINGS](field-specs.md#FIELD-PARAMETER-BINDINGS) 字段查询条件.parameterBindings — 多行参数映射
- [FIELD-HANDLING-RESULT](field-specs.md#FIELD-HANDLING-RESULT) 通话处理.agentDisposition — 处理结果
- [FIELD-PENDING-CUSTOMER-NAME](field-specs.md#FIELD-PENDING-CUSTOMER-NAME) 待联系查询.customerName — 客户名称模糊条件
- [FIELD-PENDING-FOLLOWUP-FROM](field-specs.md#FIELD-PENDING-FOLLOWUP-FROM) 待联系查询.lastFollowupFrom — 上次跟进开始时间
- [FIELD-PENDING-FOLLOWUP-TO](field-specs.md#FIELD-PENDING-FOLLOWUP-TO) 待联系查询.lastFollowupTo — 上次跟进结束时间
- [FIELD-PENDING-FOLLOWUP-MIN](field-specs.md#FIELD-PENDING-FOLLOWUP-MIN) 待联系查询.followupMin — 最小跟进次数
- [FIELD-PENDING-FOLLOWUP-MAX](field-specs.md#FIELD-PENDING-FOLLOWUP-MAX) 待联系查询.followupMax — 最大跟进次数
- [FIELD-PENDING-FOLLOWUP-COUNT](field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT) 待联系客户.followupCount — 已保存跟进次数
- [FIELD-PENDING-LAST-FOLLOWUP-AT](field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT) 待联系客户.lastFollowupAt — 最近跟进保存时刻

<a id="FIELD-DICT-ID"></a>

## FIELD-DICT-ID 取数接口条目标识

单功能页面／局部明确关联：

- [新增业务数据接口条目 · FUNC\-023](features/FUNC-023.md)
- [编辑取数接口条目 · FUNC\-024](features/FUNC-024.md)
- [启用业务数据接口条目 · FUNC\-025](features/FUNC-025.md)
- [停用业务数据接口条目 · FUNC\-026](features/FUNC-026.md)
- [开放接口条目的租户使用范围 · FUNC\-027](features/FUNC-027.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](features/FUNC-028.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)

业务对象：`取数接口条目`

字段：`id`

类型：string

格式/枚举/单位/精度：平台生成的稳定不透明标识，区别于接口名称及车系编码。

允许 null：False

必填条件：新增成功后的条目身份、编辑/启停/授权/删除及字段引用时必需；由系统生成，不让超管手填。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 新增成功时生成且唯一；改名、启停、授权及合法换能力均不改ID。
- 不得使用该ID冒充外部车系编码或租户标识。

### 读写权限

可读：
- 超管查看全量；本租户管理员仅查看本租户可用共享及专用条目；普通使用者仅按业务权限识别可用来源。

可写：
- 新增保存成功时平台生成，名称、状态、租户范围及合法换能力不改变标识。

### 各状态行为

- 填写/生成：平台生成的稳定不透明标识，区别于接口名称及车系编码。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：system

规则：平台生成的稳定不透明标识，区别于接口名称及车系编码。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 系统生成的不透明条目标识（合成）

非法/拒绝：
- 把接口名称或车系code当作条目标识

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DICT-ID

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/0
- rules:BR-034

局部说明：[LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md)、[LOCAL-DICT-EDIT](local-logic/LOCAL-DICT-EDIT.md)、[LOCAL-DICT-ENABLE](local-logic/LOCAL-DICT-ENABLE.md)、[LOCAL-DICT-DISABLE](local-logic/LOCAL-DICT-DISABLE.md)、[LOCAL-TENANT-GRANT](local-logic/LOCAL-TENANT-GRANT.md)、[LOCAL-TENANT-REVOKE](local-logic/LOCAL-TENANT-REVOKE.md)、[LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md)

任务：

测试：CHECK-105, CHECK-127, CHECK-128

<a id="FIELD-DICT-NAME"></a>

## FIELD-DICT-NAME 接口名称

单功能页面／局部明确关联：

- [新增业务数据接口条目 · FUNC\-023](features/FUNC-023.md)
- [编辑取数接口条目 · FUNC\-024](features/FUNC-024.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [启用业务数据接口条目 · FUNC\-025](features/FUNC-025.md)
- [停用业务数据接口条目 · FUNC\-026](features/FUNC-026.md)
- [开放接口条目的租户使用范围 · FUNC\-027](features/FUNC-027.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](features/FUNC-028.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)

业务对象：`取数接口条目`

字段：`name`

类型：string

格式/枚举/单位/精度：运营可识别的业务名称，去首尾空格后1至60字。

允许 null：False

必填条件：新增或编辑接口名称保存时必填，trim后1至60字。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 必填；trim后最多60字。
- 在全局字典中按英文大小写不敏感比较，不重名；同能力不同名称允许多条。

### 读写权限

可读：
- 超管查看全量；本租户管理员仅查看本租户可用共享及专用条目；普通使用者仅按业务权限识别可用来源。

可写：
- 超管可维护统一字典；租户管理员仅维护租户集合恰为本租户的专用条目。共享条目只读，其他租户专用条目不可查看/维护。

### 各状态行为

- 填写/生成：运营可识别的业务名称，去首尾空格后1至60字。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本租户专用“售前车系”，去首尾空格后不超过60字；同能力可用不同名称创建条目。

非法/拒绝：
- ADMIN修改共享接口名称；名称全局重名、空白或超过60字。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DICT-NAME

来源条目：
- pages:PAGE-006/fields/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/1
- rules:BR-034

局部说明：[LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md)、[LOCAL-DICT-EDIT](local-logic/LOCAL-DICT-EDIT.md)

任务：

测试：CHECK-105, CHECK-127, CHECK-128, CHECK-AUTH, CHECK-156

<a id="FIELD-CAPABILITY"></a>

## FIELD-CAPABILITY 取数能力

单功能页面／局部明确关联：

- [新增业务数据接口条目 · FUNC\-023](features/FUNC-023.md)
- [编辑取数接口条目 · FUNC\-024](features/FUNC-024.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [启用业务数据接口条目 · FUNC\-025](features/FUNC-025.md)
- [停用业务数据接口条目 · FUNC\-026](features/FUNC-026.md)
- [开放接口条目的租户使用范围 · FUNC\-027](features/FUNC-027.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](features/FUNC-028.md)

业务对象：`取数接口条目`

字段：`capability`

类型：string

格式/枚举/单位/精度：研发预置能力的稳定引用；不是URL、任意脚本或车系编码。

允许 null：False

必填条件：新增条目必选；更换时必须当前无实际或保留引用且提交核对通过。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 必须为研发已声明的可选择能力。
- 当前无实际/保留引用才可更换；有引用或无法核对则固定，提交时重查。
- 同能力可有独立条目；不因新增条目宣称真实接通。

### 读写权限

可读：
- 超管查看全量；本租户管理员仅查看本租户可用共享及专用条目；普通使用者仅按业务权限识别可用来源。

可写：
- 超管可维护统一字典；租户管理员仅维护租户集合恰为本租户的专用条目。共享条目只读，其他租户专用条目不可查看/维护。

### 各状态行为

- 填写/生成：研发预置能力的稳定引用；不是URL、任意脚本或车系编码。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本租户管理员为无实际及保留引用的专用条目换为已接入能力；提交重查引用。

非法/拒绝：
- ADMIN改共享能力；有引用仍直接换能力；填写任意URL当能力。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CAPABILITY

来源条目：
- pages:PAGE-006/fields/1
- project_facts:CURRENT-FIELD-CATALOG/mappings/2
- rules:BR-034

局部说明：[LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md)、[LOCAL-DICT-EDIT](local-logic/LOCAL-DICT-EDIT.md)、[LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md)

任务：

测试：CHECK-105, CHECK-128, CHECK-REFERENCE-RACE, CHECK-IMPLICIT-REFERENCE, CHECK-156

<a id="FIELD-TENANT-GRANTS"></a>

## FIELD-TENANT-GRANTS 可用租户集合

单功能页面／局部明确关联：

- [新增业务数据接口条目 · FUNC\-023](features/FUNC-023.md)
- [启用业务数据接口条目 · FUNC\-025](features/FUNC-025.md)
- [开放接口条目的租户使用范围 · FUNC\-027](features/FUNC-027.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑取数接口条目 · FUNC\-024](features/FUNC-024.md)
- [停用业务数据接口条目 · FUNC\-026](features/FUNC-026.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)

业务对象：`取数接口条目`

字段：`tenants`

类型：array<string>

格式/枚举/单位/精度：统一字典由超管勾选允许使用的租户稳定ID集合；租户管理员新增的专用条目由平台固定为当前租户单元素集合。

允许 null：False

必填条件：每次字典保存必须有明确集合；超管允许空集合，ADMIN必须且只能为当前租户。

### 默认与初始化

模式：derived；值：`null`

超管新增未勾选为空集合；ADMIN新增自动为当前租户，不显示可编辑授权选择；编辑保留原集合。

### 校验与关联约束

- 超管可新增/移除合法租户授权，去重；空集合表示未授权，不表示全部。
- ADMIN不得扩大或清空租户集合，不能把专用条目改为共享；超管后来扩大授权后，原ADMIN编辑立即失去修改资格。
- 启用状态、成员业务权限和对象归属独立校验，授权只对该条目生效。

### 读写权限

可读：
- 超管查看全量；本租户管理员仅查看本租户可用共享及专用条目；普通使用者仅按业务权限识别可用来源。

可写：
- 仅超管可编辑租户授权；ADMIN专用条目范围由平台固定为当前租户。

### 各状态行为

- 填写/生成：统一字典由超管勾选允许使用的租户稳定ID集合；租户管理员新增的专用条目由平台固定为当前租户单元素集合。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：超管明确勾选；ADMIN新增由平台取当前授权租户，提交时再核对身份和范围。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 超管授权甲乙形成共享；ADMIN新建固定授权甲且仅甲ADMIN可维护。

非法/拒绝：
- ADMIN将tenantIds改为甲乙；把空集合解释为全租户。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-TENANT-GRANTS

来源条目：
- pages:PAGE-006/fields/2
- project_facts:CURRENT-FIELD-CATALOG/mappings/3
- rules:BR-034

局部说明：[LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md)、[LOCAL-DICT-ENABLE](local-logic/LOCAL-DICT-ENABLE.md)、[LOCAL-TENANT-GRANT](local-logic/LOCAL-TENANT-GRANT.md)、[LOCAL-TENANT-REVOKE](local-logic/LOCAL-TENANT-REVOKE.md)

任务：

测试：CHECK-107, CHECK-108, CHECK-122, CHECK-123, CHECK-156

<a id="FIELD-DICT-ENABLED"></a>

## FIELD-DICT-ENABLED 接口启用状态

单功能页面／局部明确关联：

- [新增业务数据接口条目 · FUNC\-023](features/FUNC-023.md)
- [启用业务数据接口条目 · FUNC\-025](features/FUNC-025.md)
- [停用业务数据接口条目 · FUNC\-026](features/FUNC-026.md)
- [开放接口条目的租户使用范围 · FUNC\-027](features/FUNC-027.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑取数接口条目 · FUNC\-024](features/FUNC-024.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](features/FUNC-028.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)

业务对象：`取数接口条目`

字段：`enabled`

类型：boolean

格式/枚举/单位/精度：条目的启用/停用目标；启用不扩大租户范围，停用不删除。

允许 null：False

必填条件：新增或启停提交时必须有明确boolean目标；编辑保持未改状态。

### 默认与初始化

模式：literal；值：`true`

沿当前原型新建表单默认启用且明确显示；编辑保原状态，用户可在保存前选择停用。

### 校验与关联约束

- 保存时必须是明确的启用或停用状态。
- 停用/撤权实时停止新查询/新选，历史保留；恢复未提交旧值需重查确认。

### 读写权限

可读：
- 超管查看全量；本租户管理员仅查看本租户可用共享及专用条目；普通使用者仅按业务权限识别可用来源。

可写：
- 超管可维护统一字典；租户管理员仅维护租户集合恰为本租户的专用条目。共享条目只读，其他租户专用条目不可查看/维护。

### 各状态行为

- 填写/生成：条目的启用/停用目标；启用不扩大租户范围，停用不删除。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 新建表单明确显示启用；用户可改停用

非法/拒绝：
- 停用后顺便删历史或向未授权租户开放

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DICT-ENABLED

来源条目：
- pages:PAGE-006/fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/4
- rules:BR-034

局部说明：[LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md)、[LOCAL-DICT-ENABLE](local-logic/LOCAL-DICT-ENABLE.md)、[LOCAL-DICT-DISABLE](local-logic/LOCAL-DICT-DISABLE.md)、[LOCAL-TENANT-GRANT](local-logic/LOCAL-TENANT-GRANT.md)

任务：

测试：CHECK-129, CHECK-130, CHECK-131, CHECK-137, CHECK-156

<a id="FIELD-DEFINITION-ID"></a>

## FIELD-DEFINITION-ID 自定义字段稳定标识

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)

业务对象：`字段定义`

字段：`id`

类型：string

格式/枚举/单位/精度：字段独立且稳定的标识，区别于业务主键、接口条目ID和候选编码。

允许 null：False

必填条件：字段首次保存成功后及被分类/依赖引用或删除核对时必需。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 创建字段保存成功后稳定，引用按ID而非名称。
- 不能通过复用旧ID绕过已删对象或归档边界。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：字段独立且稳定的标识，区别于业务主键、接口条目ID和候选编码。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：system

规则：字段独立且稳定的标识，区别于业务主键、接口条目ID和候选编码。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 字段f-demo-01（仅合成标识）

非法/拒绝：
- 以显示名称代替稳定ID，或复用已删ID冒充旧对象

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEFINITION-ID

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/5
- rules:BR-026

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md)、[LOCAL-FIELD-ENABLE](local-logic/LOCAL-FIELD-ENABLE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-109, CHECK-110, CHECK-146

<a id="FIELD-DEFINITION-LABEL"></a>

## FIELD-DEFINITION-LABEL 字段名称

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段定义`

字段：`label`

类型：string

格式/枚举/单位/精度：租户维护的字段展示名称，沿现有字段名称约束。

允许 null：False

必填条件：保存字段定义时按既有字段名称约束必需；本次不重定义其他字段的长度。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 名称与字段ID分离，改名不重写旧通话快照。
- 本版不改变既有普通字段名称长度/重名约束。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：租户维护的字段展示名称，沿现有字段名称约束。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本次意向车系

非法/拒绝：
- 改名时同步改写已存通话的旧字段名称

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEFINITION-LABEL

来源条目：
- pages:PAGE-007/fields/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/6
- rules:BR-026

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)

任务：

测试：CHECK-109, CHECK-133, CHECK-138

<a id="FIELD-DEFINITION-TYPE"></a>

## FIELD-DEFINITION-TYPE 填写方式

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段定义`

字段：`type`

类型：string

格式/枚举/单位/精度：沿现有文本、数字、单选、多选、日期等普通方式，接口方式明确呈现“接口取数（单选）”与“接口取数（多选）”；底层接口类型及选择模式共同解释定义。

允许 null：False

必填条件：每次保存字段必须选择有效填写方式；接口方式必须同时明确single或multiple模式。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 接口模式由字段配置决定，不按车系/门店或能力类型强行决定单选、多选。
- 预置意向车系默认接口单选，可按评审修改接口选择模式；分类仍最多引用一个意向车系字段。
- 其他原有预置类型及选项保护、普通字段保存规则保持；接口候选不改为自由录入。

### 读写权限

可读：
- 具备本租户对应配置/对象查看权限的管理员；不跨租户展示配置。

可写：
- 具备本租户业务分类/字段维护权限的超级管理员或租户管理员；提交时重核身份、范围、目标版本。

### 各状态行为

- 填写/生成：沿现有文本、数字、单选、多选、日期等普通方式，接口方式明确呈现“接口取数（单选）”与“接口取数（多选）”；底层接口类型及选择模式共同解释定义。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接口取数（单选）保存type=interface、selectionMode=single；多选为multiple。

非法/拒绝：
- 按能力把已配置multiple强改single；分类加入两个意向车系字段。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEFINITION-TYPE

来源条目：
- acceptance:AC-143
- pages:PAGE-007/fields/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/7
- rules:BR-026
- pages:PAGE-007/fields/2

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)

任务：

测试：CHECK-109, CHECK-112, CHECK-146, CHECK-151

<a id="FIELD-DICTIONARY-REF"></a>

## FIELD-DICTIONARY-REF 字段取数接口引用

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段定义`

字段：`dictionaryRef`

类型：string

格式/枚举/单位/精度：从当前租户已启用且获授权接口条目中按可读名称选择，保存稳定条目标识；预置意向车系默认Mapping来源。

允许 null：True

必填条件：字段为接口取数且新增/换绑时必需；普通文本不适用，既有撤权引用保留供修复。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 新增或更换引用只接受当前租户可用条目；共享来源可使用不代表ADMIN可维护。
- 停用/撤权保留原引用和未提交显示供核对；禁止静默换绑，后续新查询/选择仍实时校验。
- 原plannedStoreName仍普通文本，本期不启用接口门店选择。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：从当前租户已启用且获授权接口条目中按可读名称选择，保存稳定条目标识；预置意向车系默认Mapping来源。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 选择可用共享Mapping条目配置接口车系字段；不编辑共享字典。

非法/拒绝：
- 用其他租户专用条目ID新建字段；撤权后自动换为另一个接口。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DICTIONARY-REF

来源条目：
- pages:PAGE-007/fields/1
- pages:PAGE-007/fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/8
- rules:BR-024
- rules:BR-026

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-108, CHECK-109, CHECK-110, CHECK-123, CHECK-133, CHECK-156, CHECK-151

<a id="FIELD-USE-UPSTREAM"></a>

## FIELD-USE-UPSTREAM 是否使用其他字段作为条件

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`enabled`

类型：boolean

格式/枚举/单位/精度：接口字段是否使用一个其他自定义字段作为查询条件，开启后为该来源维护多行参数映射；默认Mapping车系独立查询，门店文本不执行接口条件。

允许 null：False

必填条件：接口字段配置时明确是/否；开启时完整指定一个来源及至少一行映射，关闭时无需关联配置。

### 默认与初始化

模式：literal；值：`false`

新字段默认不关联；已有配置编辑保原选择，不自动迁移旧预置。

### 校验与关联约束

- 关闭不读取上游条件或发送其参数；开启支持一个来源、多行输出属性到不同下游参数。
- 字典不维护入出参schema，不能因缺少声明禁止开启或保存安全手填映射。
- 原普通字段作为下游不执行接口查询；可作为接口条件来源。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：接口字段是否使用一个其他自定义字段作为查询条件，开启后为该来源维护多行参数映射；默认Mapping车系独立查询，门店文本不执行接口条件。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 开启后选择上游并写code→seriesCode和brandCode→brandId。

非法/拒绝：
- 字典没有queryConditions就隐藏条件开关；关闭后仍发送旧映射参数。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-USE-UPSTREAM

来源条目：
- pages:PAGE-007/fields/4
- project_facts:CURRENT-FIELD-CATALOG/mappings/9
- rules:BR-035

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-110, CHECK-124, CHECK-125, CHECK-153, CHECK-154

<a id="FIELD-UPSTREAM-ID"></a>

## FIELD-UPSTREAM-ID 上游字段

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`upstreamField`

类型：string

格式/枚举/单位/精度：当前租户自定义字段列表中的一个其他字段稳定ID，可为普通字段或接口字段，排除当前字段。

允许 null：True

必填条件：开启条件时必须选择一个存在的合法来源；关闭不要求；所有映射行共用同一来源。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 来源候选包含本租户其他自定义字段，排除自身；停用字段不可新选，不跨租户使用。
- 拒绝自身、悬空定义和循环依赖，允许合法A→B→C；不新增多个上游字段聚合。
- 若任何映射行必需，分类须提供并显示该来源；全部可选时来源未加入分类或隐藏不强补。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：当前租户自定义字段列表中的一个其他字段稳定ID，可为普通字段或接口字段，排除当前字段。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 普通“省份编码”作为来源且属性填value；接口“意向车系”作为来源且属性填code。

非法/拒绝：
- 来源列表只有接口字段；选自身或另一租户字段；A→B→A。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-UPSTREAM-ID

来源条目：
- pages:PAGE-007/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/10
- rules:BR-035

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-110, CHECK-111, CHECK-124, CHECK-125, CHECK-134, CHECK-154, CHECK-153

<a id="FIELD-UPSTREAM-PROPERTY"></a>

## FIELD-UPSTREAM-PROPERTY 上游取值属性

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`sourceProperty`

类型：string

格式/枚举/单位/精度：每行手动输入从上游取值的属性名；接口字段读取已选记录的对应属性，普通字段必须填value以读取当前值。

允许 null：True

必填条件：开启条件后每一映射行必填安全属性名；条件可选不代表配置行可缺字段名。

### 默认与初始化

模式：none；值：`null`

新行由用户手填；编辑保留输入，不根据不存在的字典返回schema自动填或限制。

### 校验与关联约束

- 1至64位字母、数字或下划线，首位须字母或下划线，不得为__proto__、prototype或constructor；不支持点路径表达式。
- 普通字段仅允许value；普通多选的value与接口多选的逐记录同属性结果形成数组，不擅取首项。
- 不强制属性存在于字典声明或编码域声明；运行时核对实际值，已选来源无效不能当空绕过。
- 空值仅指undefined/null/空字符串或无选择；合法0和false必须传递。必需属性缺失阻止查询，可选属性空仅省略该参数。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：每行手动输入从上游取值的属性名；接口字段读取已选记录的对应属性，普通字段必须填value以读取当前值。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接口记录code→下游seriesCode、brandCode→brandId；普通字段value→province。

非法/拒绝：
- 普通字段写code；使用危险原型名；强制从字典未维护的属性下拉选择。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-UPSTREAM-PROPERTY

来源条目：
- pages:PAGE-007/fields/6
- project_facts:CURRENT-FIELD-CATALOG/mappings/11
- rules:BR-030

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-110, CHECK-124, CHECK-125, CHECK-134, CHECK-153, CHECK-154

<a id="FIELD-DOWNSTREAM-PARAM"></a>

## FIELD-DOWNSTREAM-PARAM 下游入参字段名

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`targetParameter`

类型：string

格式/枚举/单位/精度：每行手动填写下游接口实际接收的入参字段名；与上游属性名分别输入，允许不同名称。

允许 null：True

必填条件：开启条件时每行必填安全下游入参名，行间不可重复；关闭不要求。

### 默认与初始化

模式：none；值：`null`

用户按接口约定填写；编辑保留原输入，字典无入参声明不妨碍配置。

### 校验与关联约束

- 1至64位字母、数字或下划线，首位须字母或下划线，不得为__proto__、prototype或constructor；不支持点路径表达式。
- 同一映射列表中下游入参名唯一；同一上游属性可映射给不同下游参数。
- 不因下游名称没有字典声明而拒绝配置；实际参数及类型由联调核验，运行异常须明确提示并保留输入，不默删参数扩大范围。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：每行手动填写下游接口实际接收的入参字段名；与上游属性名分别输入，允许不同名称。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- code传seriesCode，brandCode传brand_id，两者名称不必相同。

非法/拒绝：
- 两行都写seriesCode；因名称不在字典下拉而禁止保存；请求异常后静默无参查询。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DOWNSTREAM-PARAM

来源条目：
- pages:PAGE-007/fields/7
- project_facts:CURRENT-FIELD-CATALOG/mappings/12
- rules:BR-030

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-110, CHECK-124, CHECK-125, CHECK-134, CHECK-153

<a id="FIELD-QUERY-REQUIRED"></a>

## FIELD-QUERY-REQUIRED 查询条件是否必需

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`required`

类型：boolean

格式/枚举/单位/精度：每行参数映射明确选择“必需”或“可选”；控制查询条件可否缺失，与业务分类的客服必填独立。

允许 null：False

必填条件：开启映射时每行必须有明确boolean；新行显示可选，用户可更改，false是可选而非缺值。

### 默认与初始化

模式：literal；值：`false`

新增映射行默认可选并明确展示；编辑保留原行选择，不按能力默认强制。

### 校验与关联约束

- 任一映射行必需则查询需要有效来源且该行属性齐全；多选来源该必需属性每个已选记录都具备。
- 全部可选时来源未加入/隐藏/未填允许无这些参数查询；有效来源某可选属性为空只省略该参数，其他映射继续。
- 已填但来源无效、实际属性值格式异常时不冒充空值；必需性不自动把上游或下游设为客服必填。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：每行参数映射明确选择“必需”或“可选”；控制查询条件可否缺失，与业务分类的客服必填独立。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- code必需、brandCode可选；brandCode空只不传brandId。

非法/拒绝：
- 将false当缺配置；可选参数空导致全部条件被删除；类型异常冒充无值。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-QUERY-REQUIRED

来源条目：
- pages:PAGE-007/fields/8
- project_facts:CURRENT-FIELD-CATALOG/mappings/13
- rules:BR-030
- rules:BR-035

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)

任务：

测试：CHECK-111, CHECK-124, CHECK-125, CHECK-134, CHECK-153, CHECK-154

<a id="FIELD-DEPENDENCY-SUMMARY"></a>

## FIELD-DEPENDENCY-SUMMARY 上游依赖展示

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`displaySummary`

类型：string

格式/枚举/单位/精度：从当前字段定义计算无依赖，或必需/可选、上游名称及参数行数；反映完整列表。

允许 null：False

必填条件：字段列表展示时从当前定义计算，无上游时显示无，不要求用户填写。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 只读派生，不以显示文本当来源ID或查询参数。
- 编辑条件后摘要同步刷新；每行映射不被第一行掩盖。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：从当前字段定义计算无依赖，或必需/可选、上游名称及参数行数；反映完整列表。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：字段列表按当前配置渲染时计算；不独立保存为业务事实。

### 来源与计算

来源类型：calculated

规则：依据条件开关、一个来源和所有映射行汇总；任一required=true显示必需。

依赖字段：[FIELD-USE-UPSTREAM](field-specs.md#FIELD-USE-UPSTREAM)、[FIELD-UPSTREAM-ID](field-specs.md#FIELD-UPSTREAM-ID)、[FIELD-PARAMETER-BINDINGS](field-specs.md#FIELD-PARAMETER-BINDINGS)

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：字段列表按当前配置渲染时计算；不独立保存为业务事实。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 无；必需·上游字段A；可选·上游字段A

非法/拒绝：
- 把展示名称当字段ID，或在未声明上游时显示虚假绑定

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEPENDENCY-SUMMARY

来源条目：
- pages:PAGE-007/fields/10
- project_facts:CURRENT-FIELD-CATALOG/mappings/14

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)

任务：

测试：CHECK-110, CHECK-111, CHECK-124, CHECK-153, CHECK-154

<a id="FIELD-DEFINITION"></a>

## FIELD-DEFINITION 字段定义整体

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段库`

字段：`definition`

类型：object

格式/枚举/单位/精度：普通属性、选项、接口绑定、字段选择模式、条件开关、单上游和完整参数映射集合的产品逻辑定义；不规定生产JSON/表结构。

允许 null：False

必填条件：保存字段、分类引用、本通捕获及归档时需要可可靠解释的对应定义。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 普通类型/选项沿原机制；接口模式由字段明确保存，Mapping默认单选可按配置改多选。
- 接口条件按安全名称、唯一入参、单上游和无环校验；不要求字典提供入出参schema。
- 字段独立入库，另存业务分类才加入后续业务；归档及本通定义独立保存，不因live删除而丢失。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：普通属性、选项、接口绑定、字段选择模式、条件开关、单上游和完整参数映射集合的产品逻辑定义；不规定生产JSON/表结构。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：system

规则：由当前合法字段输入形成可解释的完整定义。

依赖字段：[FIELD-DEFINITION-ID](field-specs.md#FIELD-DEFINITION-ID)、[FIELD-DEFINITION-LABEL](field-specs.md#FIELD-DEFINITION-LABEL)、[FIELD-DEFINITION-TYPE](field-specs.md#FIELD-DEFINITION-TYPE)、[FIELD-DEFINITION-ENABLED](field-specs.md#FIELD-DEFINITION-ENABLED)、[FIELD-INTERFACE-SELECTION-MODE](field-specs.md#FIELD-INTERFACE-SELECTION-MODE)、[FIELD-DICTIONARY-REF](field-specs.md#FIELD-DICTIONARY-REF)、[FIELD-USE-UPSTREAM](field-specs.md#FIELD-USE-UPSTREAM)、[FIELD-UPSTREAM-ID](field-specs.md#FIELD-UPSTREAM-ID)、[FIELD-PARAMETER-BINDINGS](field-specs.md#FIELD-PARAMETER-BINDINGS)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接口multiple及三行映射一起保存，分类另行引用。

非法/拒绝：
- 保存时只保第一映射或能力默认模式；旧通话直接引用可变live定义。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEFINITION

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/15
- rules:BR-026
- rules:BR-035

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md)、[LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md)、[LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md)、[LOCAL-FIELD-ENABLE](local-logic/LOCAL-FIELD-ENABLE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-109, CHECK-110, CHECK-111, CHECK-133, CHECK-146, CHECK-148, CHECK-151, CHECK-153, CHECK-154

<a id="FIELD-CLASS-REQUIRED"></a>

## FIELD-CLASS-REQUIRED 分类字段是否必填

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`分类字段引用`

字段：`required`

类型：boolean

格式/枚举/单位/精度：每个分类对各显示字段独立设置客服是否必须填写。

允许 null：False

必填条件：分类每个字段引用保存时有明确必填勾选；只在本通应校验且字段显示时要求用户补值。

### 默认与初始化

模式：derived；值：`null`

沿当前分类已显示的明确勾选；新加入项沿原分类控件初始化，不因接口来源隐式升级为必填。

### 校验与关联约束

- 车系与原门店文本分别设置，不因接口来源统一必填。
- 本通实际显示且原保存条件需要校验时生效；其他字段不被自动改必填。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：每个分类对各显示字段独立设置客服是否必须填写。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 车系必填、原门店文本选填，或按分类反向设置

非法/拒绝：
- 因接口来源将两者统一强制必填

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CLASS-REQUIRED

来源条目：
- pages:PAGE-007/fields/9
- project_facts:CURRENT-FIELD-CATALOG/mappings/16
- rules:BR-027

局部说明：[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)

任务：

测试：CHECK-120, CHECK-121, CHECK-132, CHECK-133

<a id="FIELD-CLASS-VISIBLE"></a>

## FIELD-CLASS-VISIBLE 分类字段是否显示

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`分类字段引用`

字段：`visible`

类型：boolean

格式/枚举/单位/精度：该分类是否向客服显示此字段，沿原分类配置。

允许 null：False

必填条件：分类每个字段引用保存时有明确显示勾选，不让隐藏字段产生新增输入阻断。

### 默认与初始化

模式：derived；值：`null`

沿当前分类显示勾选，编辑不擅自改变其他引用；新增项沿既有控件初始化。

### 校验与关联约束

- 隐藏字段不产生新增客服必填阻断。
- 必需上游必须在分类可提供，选填依赖不强制补字段。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：该分类是否向客服显示此字段，沿原分类配置。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 按当前分类勾选显示；隐藏配置仍是实际引用

非法/拒绝：
- 隐藏字段在客服看不到时仍强迫填写

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CLASS-VISIBLE

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/17
- rules:BR-032
- rules:BR-035

局部说明：[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-111, CHECK-120, CHECK-133

<a id="FIELD-CLASS-ORDER"></a>

## FIELD-CLASS-ORDER 分类字段顺序

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`分类字段引用`

字段：`order`

类型：integer

格式/枚举/单位/精度：分类中显示及填写顺序；使用原上下移/排序机制，不规定物理索引。

允许 null：False

必填条件：分类引用顺序保存时每个引用有确定位置，界面序号从1展示；底层索引由研发映射。

### 默认与初始化

模式：derived；值：`null`

新加入项沿原列表追加位置；移动后按原序列形成新顺序。

### 校验与关联约束

- 同分类引用次序确定，不重复引用相同字段。
- 新顺序只影响后续通话，本通版保原顺序。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 对应维护权限的超级管理员或本租户业务配置管理员

### 各状态行为

- 填写/生成：分类中显示及填写顺序；使用原上下移/排序机制，不规定物理索引。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同分类按车系、门店文本顺序显示

非法/拒绝：
- 同一字段重复引用或后台排序改动直接改变本通版

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CLASS-ORDER

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/18
- rules:BR-026
- rules:BR-032

局部说明：[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)

任务：

测试：CHECK-120, CHECK-133

<a id="FIELD-CLASS-FIELD-REFS"></a>

## FIELD-CLASS-FIELD-REFS 分类字段引用集合

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`业务分类`

字段：`fieldReferences`

类型：array<object>

格式/枚举/单位/精度：有序引用字段ID及显示、必填，允许清空；不是复制另一份字段定义。

允许 null：False

必填条件：分类保存及本通版捕获时必须是明确的有序集合，允许用户确认后的空集合。

### 默认与初始化

模式：derived；值：`null`

编辑加载当前分类已存集合；用户明确添加、移除或清空后保存，不重投影旧预置。

### 校验与关联约束

- 不强绑定六个统计字段或默认车系；预置也可移除分类引用。
- 校验引用定义和必需依赖闭合；可选不强制加入，不自动补字段。
- 显式空分类引用刷新仍为空。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：有序引用字段ID及显示、必填，允许清空；不是复制另一份字段定义。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：calculated

规则：有序引用字段ID及显示、必填，允许清空；不是复制另一份字段定义。

依赖字段：[FIELD-DEFINITION-ID](field-specs.md#FIELD-DEFINITION-ID)、[FIELD-CLASS-REQUIRED](field-specs.md#FIELD-CLASS-REQUIRED)、[FIELD-CLASS-VISIBLE](field-specs.md#FIELD-CLASS-VISIBLE)、[FIELD-CLASS-ORDER](field-specs.md#FIELD-CLASS-ORDER)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 明确空引用集合，或两项独立的显示/必填引用

非法/拒绝：
- 缺少必需来源却自动补进分类并改其他必填

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CLASS-FIELD-REFS

来源条目：
- pages:PAGE-007/fields/11
- project_facts:CURRENT-FIELD-CATALOG/mappings/19
- rules:BR-026
- rules:BR-035

局部说明：[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md)、[LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-109, CHECK-111, CHECK-120, CHECK-133, CHECK-146, CHECK-150

<a id="FIELD-CATEGORY-DEFINITION"></a>

## FIELD-CATEGORY-DEFINITION 业务分类识别与配置

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)

业务对象：`业务分类`

字段：`definition`

类型：object

格式/枚举/单位/精度：既有分类稳定标识、当时名称/编码规则、状态和字段引用；保留原分类编辑约束。

允许 null：False

必填条件：配置/删除所针对的分类以及本通目录中实际使用的分类须身份和定义明确；不让客服伪造旧ID。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 新业务只使用当前可选分类。
- 已删除分类ID不可用save/启用冒充复活，任意旧ID不表示已有业务资格。
- 分类逻辑删除不级联删除字段、接口或业务数据。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：既有分类稳定标识、当时名称/编码规则、状态和字段引用；保留原分类编辑约束。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 来源与计算

来源类型：system

规则：既有分类稳定标识、当时名称/编码规则、状态和字段引用；保留原分类编辑约束。

依赖字段：[FIELD-CLASS-FIELD-REFS](field-specs.md#FIELD-CLASS-FIELD-REFS)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：所属配置保存成功时按稳定对象标识写入；取消或提交核对不通过不修改已存对象。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 合法稳定分类及既有名称/编码规则和引用

非法/拒绝：
- 仅凭任意已删分类ID要求作为新业务保存

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CATEGORY-DEFINITION

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/20
- rules:BR-042

局部说明：[LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md)、[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-120, CHECK-133, CHECK-147, CHECK-148, CHECK-149, CHECK-150

<a id="FIELD-CATEGORY-ARCHIVE"></a>

## FIELD-CATEGORY-ARCHIVE 已删除分类保留定义

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`业务分类归档`

字段：`retainedDefinition`

类型：object

格式/枚举/单位/精度：目标分类当时名称/编码、实际全部refs及必要依赖defs/选项的只读归档。

允许 null：True

必填条件：逻辑删除成功时必须可靠保存目标分类闭包；尚未删除时允许没有归档。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 归档与逻辑删除同次成功，无法可靠归档时保留原分类。
- 只保目标引用及必要依赖，不归档整租户无关库存。
- 归档定义独立保留，不阻挡当前字段库删除；取数接口所需来源继续受保护，无恢复/清理/迁移UI。

### 读写权限

可读：
- 具有对应配置/对象查看权限的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 生成时机：逻辑删除成功时必须可靠保存目标分类闭包；尚未删除时允许没有归档。
- 独立保留：目标分类当时名称/编码、实际全部refs及必要依赖defs/选项的只读归档。
- 后续读取：按原对象与权限使用当时定义，不以最新配置替换；当前字段删除不抹去完整本通/历史/归档快照。

### 来源与计算

来源类型：system

规则：目标分类当时名称/编码、实际全部refs及必要依赖defs/选项的只读归档。

依赖字段：[FIELD-CATEGORY-DEFINITION](field-specs.md#FIELD-CATEGORY-DEFINITION)、[FIELD-CLASS-FIELD-REFS](field-specs.md#FIELD-CLASS-FIELD-REFS)、[FIELD-DEFINITION](field-specs.md#FIELD-DEFINITION)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：逻辑删除确认成功时与分类退出新业务选择一起保存，后续既有业务和历史只读使用。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 只保目标分类字段A及依赖B；无关C不归档

非法/拒绝：
- 复制整个租户库存并让无关字段永久被保留引用锁住

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CATEGORY-ARCHIVE

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/21
- rules:BR-042

局部说明：[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)、[LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md)、[LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md)、[LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md)

任务：

测试：CHECK-148, CHECK-149, CHECK-150, CHECK-ARCHIVE-CLOSURE

<a id="FIELD-CALL-CONTEXT"></a>

## FIELD-CALL-CONTEXT 通话及业务对象上下文

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [删除未使用取数接口字典条目 · FUNC\-031](features/FUNC-031.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`本次业务处理`

字段：`context`

类型：object

格式/枚举/单位/精度：既有账号、租户、企业、客户/具体通话及处理阶段身份；不是仅凭旧分类ID构造的权限。

允许 null：False

必填条件：发起查询、导入带入、正式保存及只读具体业务记录时都需有效授权上下文。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 查询、导入带入和保存均核对上下文及编辑版本。
- 归档处理须真实已有任务/名单或有效本通上下文，不凭伪造ID获得旧分类。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：既有账号、租户、企业、客户/具体通话及处理阶段身份；不是仅凭旧分类ID构造的权限。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：沿原通话/任务机制建立并保留处理身份；本功能不新建一套会话存储。

### 来源与计算

来源类型：system

规则：既有账号、租户、企业、客户/具体通话及处理阶段身份；不是仅凭旧分类ID构造的权限。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：沿原通话/任务机制建立并保留处理身份；本功能不新建一套会话存储。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 租户甲/本人通话X/实际有权的业务对象

非法/拒绝：
- 跨租户、跨通话，或伪造旧任务ID获得归档资格

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CALL-CONTEXT

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/22
- rules:BR-032
- rules:BR-042

局部说明：[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)、[LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md)、[LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md)、[LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md)、[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-115, CHECK-133, CHECK-148, CHECK-150, CHECK-AUTH

<a id="FIELD-CALL-VERSION"></a>

## FIELD-CALL-VERSION 本通整版业务表单

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`本次业务处理`

字段：`formDefinition`

类型：object

格式/枚举/单位/精度：开始时固定分类目录、字段定义、显示/必填/顺序/选项、接口绑定与选择模式、条件和全部映射行，保留至本通话后完成。

允许 null：False

必填条件：合法通话开始即形成并保持至话后完成，未选类型也先固定目录；不让后台新配置自动替换。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 未选业务类型时也固定可用目录；后台增删字段/模式/条件映射仅新通话生效，不阻断当前收尾。
- 完整列表和选择模式参加查询/确认上下文；后面映射行变化不能复用旧查询结果。
- 账号权限与接口启停/租户授权实时核验；缺失/损坏开始版保留输入并明示核对，不能用新配置假冒原版。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 生成时机：合法通话开始即形成并保持至话后完成，未选类型也先固定目录；不让后台新配置自动替换。
- 独立保留：开始时固定分类目录、字段定义、显示/必填/顺序/选项、接口绑定与选择模式、条件和全部映射行，保留至本通话后完成。
- 后续读取：按原对象与权限使用当时定义，不以最新配置替换；当前字段删除不抹去完整本通/历史/归档快照。

### 来源与计算

来源类型：system

规则：合法通话开始按已保存当前配置复制整版产品约束，不使用可变引用。

依赖字段：[FIELD-CATEGORY-DEFINITION](field-specs.md#FIELD-CATEGORY-DEFINITION)、[FIELD-DEFINITION](field-specs.md#FIELD-DEFINITION)、[FIELD-CLASS-FIELD-REFS](field-specs.md#FIELD-CLASS-FIELD-REFS)、[FIELD-INTERFACE-SELECTION-MODE](field-specs.md#FIELD-INTERFACE-SELECTION-MODE)、[FIELD-PARAMETER-BINDINGS](field-specs.md#FIELD-PARAMETER-BINDINGS)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：通话开始建立并在本通至话后完成范围保留；生产持有/恢复实现交研发，不能承诺跨设备。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本通multiple及4行映射，后台改single及3行后本通保持原版、下一通采用新版。

非法/拒绝：
- 后台改模式立刻把本通已选数组截成一个；第二映射变化不使请求失效。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-CALL-VERSION

来源条目：
- pages:PAGE-008/fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/23
- rules:BR-032

局部说明：[LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md)、[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)

任务：

测试：CHECK-133, CHECK-150, CHECK-CALL-VERSION, CHECK-151, CHECK-153

<a id="FIELD-OFFICIAL-SERIES-ID"></a>

## FIELD-OFFICIAL-SERIES-ID 官方车系ID

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`车系来源记录`

字段：`relation_id`

类型：integer

格式/枚举/单位/精度：接口声明的官方整数ID原值；实际取值范围和精度由联调核对，不猜正负上下限。

允许 null：False

必填条件：完整候选记录及有车系选择的来源快照按API声明具备；未选车系不伪造一条记录。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 不与媒体车系ID互换，不以名称生成ID。
- 完整无损保留，上游类型/精度与声明不符应明确报错，不截断猜测。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：external

规则：接口声明的官方整数ID原值；实际取值范围和精度由联调核对，不猜正负上下限。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：查询候选不直接成为正式业务；客服选择后保留本通输入，正式保存成功时与该次结果保存来源快照，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 合成官方整数ID 910001

非法/拒绝：
- 以媒体编码或名称推测官方ID，或截断损失精度

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-OFFICIAL-SERIES-ID

来源条目：
- interfaces:API-015/response_fields/1
- project_facts:CURRENT-FIELD-CATALOG/mappings/24

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-113, CHECK-117, CHECK-138

<a id="FIELD-SERIES-CODE"></a>

## FIELD-SERIES-CODE 本次车系编码

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`本次意向车系`

字段：`code`

类型：string

格式/枚举/单位/精度：当前按官方relation_id无损字符串化；编码口径为已接受的实施假定，研发联调核实。

允许 null：False

必填条件：每个已选车系正式保存时都有对应官方ID字符串编码；多选逐项保存，不选择时不造值。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 与导入编码精确比较，不猜同名或媒体ID。
- 编码作为标识不做数值运算，不能丢精度或擅改语义。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：calculated

规则：当前按官方relation_id无损字符串化；编码口径为已接受的实施假定，研发联调核实。

依赖字段：[FIELD-OFFICIAL-SERIES-ID](field-specs.md#FIELD-OFFICIAL-SERIES-ID)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：查询候选不直接成为正式业务；客服选择后保留本通输入，正式保存成功时与该次结果保存来源快照，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 合成官方ID910001对应字符串910001

非法/拒绝：
- 用媒体ID替代官方编码或按同名猜匹配

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SERIES-CODE

来源条目：
- project_facts:CURRENT-FIELD-CATALOG/mappings/25
- rules:BR-029
- rules:BR-037

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md)

任务：

测试：CHECK-113, CHECK-117, CHECK-138

<a id="FIELD-SERIES-NAME"></a>

## FIELD-SERIES-NAME 车系当时名称

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`本次意向车系`

字段：`name`

类型：string

格式/枚举/单位/精度：选择该车系时接口给出的展示名称，编码仍是身份依据。

允许 null：False

必填条件：有车系选择时保存该次名称，名称不作为身份或导入匹配依据。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 不能用名称代替编码做导入匹配。
- 保存后名称快照不随来源后来改名回写。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：external

规则：选择该车系时接口给出的展示名称，编码仍是身份依据。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：查询候选不直接成为正式业务；客服选择后保留本通输入，正式保存成功时与该次结果保存来源快照，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 车系示例甲：选择和保存时名称

非法/拒绝：
- 查看历史时改成今天上游返回的名称

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SERIES-NAME

来源条目：
- interfaces:API-015/response_fields/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/26

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-117, CHECK-138

<a id="FIELD-SERIES-MEDIA-ID"></a>

## FIELD-SERIES-MEDIA-ID 媒体车系ID来源快照

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`车系来源记录`

字段：`media_car_series_id`

类型：string

格式/枚举/单位/精度：接口媒体车系字符串ID，独立于官方编码，仅保存来源，不新增客服输入。

允许 null：False

必填条件：按当前接口声明保存已选记录的媒体ID；不要求客服补填，联调发现契约差异须核对。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 按当前声明保存实际返回，不补造。
- 不能用它替代官方code或当作门店编码。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：external

规则：接口媒体车系字符串ID，独立于官方编码，仅保存来源，不新增客服输入。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：查询候选不直接成为正式业务；客服选择后保留本通输入，正式保存成功时与该次结果保存来源快照，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 媒体示例ID media-demo-01

非法/拒绝：
- 将媒体ID当官方code或门店编码

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SERIES-MEDIA-ID

来源条目：
- interfaces:API-015/response_fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/27

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-113, CHECK-117, CHECK-138

<a id="FIELD-SERIES-SOURCE-STATE"></a>

## FIELD-SERIES-SOURCE-STATE 车系状态原值快照

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`车系来源记录`

字段：`car_state`

类型：integer

格式/枚举/单位/精度：接口原状态整数；业务枚举含义尚未说明，不猜NEV/ICE或营业状态。

允许 null：False

必填条件：按当前声明保存已选记录状态原值，包括合法0；不要求客服解释枚举。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 保留合法零值，不用真假值判断成空。
- 不凭原状态推导未提供的业务含义。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：external

规则：接口原状态整数；业务枚举含义尚未说明，不猜NEV/ICE或营业状态。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：查询候选不直接成为正式业务；客服选择后保留本通输入，正式保存成功时与该次结果保存来源快照，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原状态0：仅保存原值、不解释枚举

非法/拒绝：
- 把0当空覆盖成1或据此猜营业状态

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SERIES-SOURCE-STATE

来源条目：
- interfaces:API-015/response_fields/2
- project_facts:CURRENT-FIELD-CATALOG/mappings/28

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-113, CHECK-138

<a id="FIELD-SERIES-SELECTION"></a>

## FIELD-SERIES-SELECTION 本次接口车系选择

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`本次业务填写`

字段：`series`

类型：object|array

格式/枚举/单位/精度：按本通选择模式保存：single为一个已确认记录对象，multiple为已选记录数组；每项含code/name及必要官方/媒体/状态来源快照。

允许 null：True

必填条件：本通显示且分类设必填、原通话保存条件需校验时至少一项有效选择；单选恰一项，多选至少一项；选填可空，已填无效项必须处理。

### 默认与初始化

模式：derived；值：`null`

不预选候选；空选择按本通single为无选择、multiple为空数组表达，不因下拉或查询成功自动填值。

### 校验与关联约束

- 全部接口字段通过弹窗选择；single使用单选控制，multiple逐项勾选，确认才写回本通，取消不改原值。
- 车系候选表包含序号、名称、编码、勾选；名称与编码分别模糊筛选且组合生效，完整有效结果才可新选。
- 多选按编码保持已选集合，不因搜索隐藏而静默删除已选；无效、待重选或来源恢复项须重新查询并明确确认，不静默过滤。
- 来源启停、当前授权、通话/字段/条件及请求上下文有效；旧响应不得覆盖新上下文；已有有效依据无需每次保存前强制重查。
- 每一已选项保存当时code/name和必要来源，历史按当时模式和值只读；同官方ID冲突不任取。

### 读写权限

可读：
- 当前合法通话处理人员；历史查看沿具体通次/客户档案原有权限。

可写：
- 客服仅编辑本人本租户可处理通话中的实际输入；来源/快照属性由平台按确认和保存产生。

### 各状态行为

- 候选/暂选：查询完整有效候选后可在弹窗按本通模式暂选；暂选未确认不改本通值。
- 本通确认：确认后保留逐项实际编码、当时名称及必要来源；取消不改；待重选/来源恢复需重查并人工确认。
- 正式保存/历史：与本通业务正式保存当时模式和值；后续来源改名、停用或配置变化不回写历史。

### 来源与计算

来源类型：external

规则：客服在完整有效接口候选中按本通模式明确确认选择。

依赖字段：[FIELD-INTERFACE-SELECTION-MODE](field-specs.md#FIELD-INTERFACE-SELECTION-MODE)、[FIELD-SERIES-CODE](field-specs.md#FIELD-SERIES-CODE)、[FIELD-SERIES-NAME](field-specs.md#FIELD-SERIES-NAME)、[FIELD-OFFICIAL-SERIES-ID](field-specs.md#FIELD-OFFICIAL-SERIES-ID)、[FIELD-SERIES-MEDIA-ID](field-specs.md#FIELD-SERIES-MEDIA-ID)、[FIELD-SERIES-SOURCE-STATE](field-specs.md#FIELD-SERIES-SOURCE-STATE)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：弹窗暂选不直接落业务；确认后保留本通输入，正式保存成功与同通业务结果和当时模式写入快照。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- single保存一项code/name对象；multiple确认两项保存两对象数组。

非法/拒绝：
- 多选仅保存第一项；弹窗取消仍改值；搜索后静默丢弃暂时隐藏已选项。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SERIES-SELECTION

来源条目：
- pages:PAGE-008/fields/0
- pages:PAGE-009/fields/0
- pages:PAGE-010/fields/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/29
- rules:BR-033
- rules:BR-037

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)

任务：

测试：CHECK-112, CHECK-115, CHECK-119, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-151, CHECK-152

<a id="FIELD-MAPPING-MEDIA-FILTER"></a>

## FIELD-MAPPING-MEDIA-FILTER Mapping预置媒体范围

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`车系查询`

字段：`media_id`

类型：integer

格式/枚举/单位/精度：研发预置查询范围，当前文档默认10，非运营维护参数。

允许 null：False

必填条件：预置Mapping查询按文档默认或明确参数处理；不要求客服填写，省略/空字符串沿文档默认。

### 默认与初始化

模式：literal；值：`10`

沿文档当前默认媒体10作实施假定，研发联调核对；不向客服增加参数输入。

### 校验与关联约束

- 当前本次车系不传品牌/能源附加筛选。
- 范围为实施假定，联调需证明业务覆盖；不得把示例当真实授权。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：研发预置查询范围，当前文档默认10，非运营维护参数。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：调用预置车系能力时使用；正式业务只保存实际来源快照，不另存一份用户参数配置。

### 来源与计算

来源类型：system

规则：研发预置查询范围，当前文档默认10，非运营维护参数。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：调用预置车系能力时使用；正式业务只保存实际来源快照，不另存一份用户参数配置。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前媒体10实施假定；由研发联调核对覆盖

非法/拒绝：
- 客服任意填写媒体或隐式增加品牌/能源筛选

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-MAPPING-MEDIA-FILTER

来源条目：
- interfaces:API-015/request_fields/2
- project_facts:CURRENT-FIELD-CATALOG/mappings/30

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-113

<a id="FIELD-MAPPING-STATE-FILTER"></a>

## FIELD-MAPPING-STATE-FILTER Mapping预置状态范围

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

业务对象：`车系查询`

字段：`car_state`

类型：integer

格式/枚举/单位/精度：当前文档默认1的预置过滤，含义及范围交联调，不新增客服状态筛选。

允许 null：False

必填条件：预置Mapping查询按文档默认或明确参数处理；显式0不当空，不让客服选择未经声明的状态。

### 默认与初始化

模式：literal；值：`1`

沿文档当前默认状态1作实施假定；显式传入0按0保留，最终范围联调核对。

### 校验与关联约束

- 显式合法0不能被当成未填替换为默认1。
- 返回需符合本次明确请求条件，未知枚举不猜测。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：当前文档默认1的预置过滤，含义及范围交联调，不新增客服状态筛选。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：预置能力发起查询时使用；原状态按实际响应保存来源快照。

### 来源与计算

来源类型：system

规则：当前文档默认1的预置过滤，含义及范围交联调，不新增客服状态筛选。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：预置能力发起查询时使用；原状态按实际响应保存来源快照。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前状态1实施假定；明确传0时保留0

非法/拒绝：
- 用真假值判断将显式0重置成默认1

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-MAPPING-STATE-FILTER

来源条目：
- interfaces:API-015/request_fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/31

局部说明：[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)

任务：

测试：CHECK-113, CHECK-115

<a id="FIELD-PLANNED-STORE"></a>

## FIELD-PLANNED-STORE 计划到店门店原文本

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`本次业务填写`

字段：`plannedStoreName`

类型：string

格式/枚举/单位/精度：沿原普通文本字段由客服自行填写，无车系依赖及门店候选库。

允许 null：True

必填条件：仅本通显示、分类设该普通文本必填且原保存条件需校验时必填；选填可空，长度等沿原字段。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 分别沿本通分类配置判断必填，其余文本长度/字符约束复用原字段。
- 车系选择/清空不改文本，导入门店不自动写入。
- 不新增门店编码、NEV/ICE或车系门店匹配校验。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 客服仅写本人可处理的当前通话输入；平台按确认和保存结果生成系统/来源字段

### 各状态行为

- 填写/生成：沿原普通文本字段由客服自行填写，无车系依赖及门店候选库。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：沿原每通业务保存机制；通话详情及档案汇总沿普通文本规则，不新增空值清空汇总语义。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：沿原每通业务保存机制；通话详情及档案汇总沿普通文本规则，不新增空值清空汇总语义。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 计划到示例门店：普通文本

非法/拒绝：
- 因换车系清空文本，或以门店对象数组替代原文本

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PLANNED-STORE

来源条目：
- pages:PAGE-008/fields/1
- pages:PAGE-009/fields/1
- pages:PAGE-010/fields/1
- project_facts:CURRENT-FIELD-CATALOG/mappings/32
- rules:BR-037

局部说明：[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)

任务：

测试：CHECK-114, CHECK-120, CHECK-121, CHECK-138

<a id="FIELD-IMPORTED-INTENTION"></a>

## FIELD-IMPORTED-INTENTION 原导入意向信息

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`客户原始导入`

字段：`intention`

类型：object

格式/枚举/单位/精度：既有导入的原始车系/门店编码和名称等，只读保留，缺项显示未提供。

允许 null：True

必填条件：只有实际有导入资料时读取；无导入时显示未提供，不向客服增加补原始数据要求。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 不覆盖原导入，不按媒体ID或同名猜测带入。
- 仅车系明确确认且精确code匹配后带入本次选择；门店不自动改文本。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 填写/生成：既有导入的原始车系/门店编码和名称等，只读保留，缺项显示未提供。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：原导入流程保存时写入；本功能仅读取，不在确认带入或本次保存时回写原始信息。

### 来源与计算

来源类型：external

规则：既有导入的原始车系/门店编码和名称等，只读保留，缺项显示未提供。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：原导入流程保存时写入；本功能仅读取，不在确认带入或本次保存时回写原始信息。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原导入编码/名称与门店信息分别只读

非法/拒绝：
- 仅切页签就覆盖当前填写或按同名/媒体ID带入

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-IMPORTED-INTENTION

来源条目：
- pages:PAGE-008/fields/2
- pages:PAGE-009/fields/2
- project_facts:CURRENT-FIELD-CATALOG/mappings/33
- rules:BR-028

局部说明：[LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)

任务：

测试：CHECK-114, CHECK-117, CHECK-IMPORT-RACE, CHECK-116

<a id="FIELD-OTHER-BUSINESS-VALUES"></a>

## FIELD-OTHER-BUSINESS-VALUES 其他既有业务字段值

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`本次业务填写`

字段：`otherValues`

类型：object

格式/枚举/单位/精度：当前分类中其他普通/接口字段按稳定字段标识保存的值，沿原填写类型和业务语义。

允许 null：True

必填条件：各现有字段按本通显示、原类型及分别必填判断；合法0/false不等于空，已填无效值仍须校验。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 保留合法0/false，未知/隐藏非空值不静默丢弃。
- 普通字段沿原校验，启用通用接口字段另核对依赖和有效性。
- 本期不新建原六个统计字段等一套替代模型。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 客服仅写本人可处理的当前通话输入；平台按确认和保存结果生成系统/来源字段

### 各状态行为

- 填写/生成：当前分类中其他普通/接口字段按稳定字段标识保存的值，沿原填写类型和业务语义。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：沿原本通编辑与正式保存机制，按本通固定定义校验并写入。

### 来源与计算

来源类型：input

规则：由具备权限的操作者通过既有控件明确填写或选择；不擅自从其他字段猜测。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：沿原本通编辑与正式保存机制，按本通固定定义校验并写入。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原类型允许的0/false与其他实际字段值

非法/拒绝：
- 把合法零值当空丢弃，或将无效值静默过滤后报成功

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-OTHER-BUSINESS-VALUES

来源条目：
- pages:PAGE-009/fields/3
- project_facts:CURRENT-FIELD-CATALOG/mappings/34
- rules:BR-032

局部说明：[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)

任务：

测试：CHECK-119, CHECK-125, CHECK-133, CHECK-138, CHECK-UNCONNECTED

<a id="FIELD-SAVED-BUSINESS-SNAPSHOT"></a>

## FIELD-SAVED-BUSINESS-SNAPSHOT 同通业务字段与来源快照

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`已保存业务信息`

字段：`fieldSnapshot`

类型：object

格式/枚举/单位/精度：同一通话实际保存的字段ID/当时名称/类型/模式/完整定义及值、车系逐项来源、分类和处理结果快照，供详情/档案只读解释。

允许 null：False

必填条件：仅正式保存成功形成对应业务快照；查看无业务结果时显示空态，不从其他通次造值。

### 默认与初始化

模式：none；值：`null`

没有独立业务默认值；创建前不造值，编辑保留当前有效值，不用空默认覆盖既有数据。

### 校验与关联约束

- 只保存同一合法通话已提交并核对成功的结果；接口单选对象/多选数组与当时模式一致。
- 后续名称、模式、映射、字段/分类删除不污染旧通结果；完整本通和归档定义保留，不以历史引用阻止字段库删除。
- 门店文本及客户汇总沿原规则，不跨通拼接车系/门店，不新增空文本清除汇总语义。
- 处理结果为该通保存的待继续跟进或已完成；与呼叫接通结果和本次话后已保存状态分开。

### 读写权限

可读：
- 当前通话本人或按原权限可读该具体通话/档案的人员

可写：
- 平台或来源系统按本字段生命周期生成；用户不得直接伪造系统/来源值

### 各状态行为

- 生成时机：仅正式保存成功形成对应业务快照；查看无业务结果时显示空态，不从其他通次造值。
- 独立保留：同一通话实际保存的字段ID/当时名称/类型/模式/完整定义及值、车系逐项来源、分类和处理结果快照，供详情/档案只读解释。
- 后续读取：按原对象与权限使用当时定义，不以最新配置替换；当前字段删除不抹去完整本通/历史/归档快照。

### 来源与计算

来源类型：system

规则：由当前合法通话提交成功的实际结果及开始版生成当时快照。

依赖字段：[FIELD-CALL-CONTEXT](field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-CALL-VERSION](field-specs.md#FIELD-CALL-VERSION)、[FIELD-SERIES-SELECTION](field-specs.md#FIELD-SERIES-SELECTION)、[FIELD-PLANNED-STORE](field-specs.md#FIELD-PLANNED-STORE)、[FIELD-OTHER-BUSINESS-VALUES](field-specs.md#FIELD-OTHER-BUSINESS-VALUES)、[FIELD-HANDLING-RESULT](field-specs.md#FIELD-HANDLING-RESULT)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：原保存并完成成功时与本次结果同次保存；提交异常不生成成功历史，历史只读。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当通multiple两项及其模式/映射列表、当时名称归档后仍只读原值。

非法/拒绝：
- 用今天single定义重解释旧数组；当前字段删除导致历史无名称；跨通取最新名称拼接。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-SAVED-BUSINESS-SNAPSHOT

来源条目：
- pages:PAGE-009/fields/0
- pages:PAGE-010/fields/0
- pages:PAGE-010/fields/2
- project_facts:CURRENT-FIELD-CATALOG/mappings/35
- rules:BR-037
- rules:BR-042

局部说明：[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)、[LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md)、[LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md)

任务：

测试：CHECK-138, CHECK-133, CHECK-148, CHECK-150, CHECK-HISTORY-ISOLATION, CHECK-151, CHECK-152, CHECK-155

<a id="FIELD-DEFINITION-ENABLED"></a>

## FIELD-DEFINITION-ENABLED 字段库启用状态

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`可复用字段定义`

字段：`enabled`

类型：boolean

格式/枚举/单位/精度：字段自身的启用/停用状态；不等同于分类是否显示、接口是否启用或租户接口授权。

允许 null：False

必填条件：新增字段保存及明确启停时必须有boolean目标；false是停用，不等于缺值。

### 默认与初始化

模式：literal；值：`true`

沿现有字段新建表单默认启用；编辑保留当前状态，禁止因读取或重新进入自动恢复启用。

### 校验与关联约束

- 预置统计、Mapping及普通字段使用统一启停行操作；接口选择模式按字段当前定义保留，不重新锁成单选。
- 当前启用分类仍显示字段时先调整分类显示再停用；必要依赖和当前配置完整性继续核对，不自动改分类。
- 停用不解除当前分类/其他字段依赖；物理删除只受当前配置引用约束，历史/完整本通/归档定义不锁字段库。
- 保存重核本租户权限及目标版本；当前通话保持开始版，接口状态/授权仍实时独立检查。

### 读写权限

可读：
- 具备本租户字段配置查看权限的人员

可写：
- 具备本租户业务配置维护权限的管理员

### 各状态行为

- 填写/生成：字段自身的启用/停用状态；不等同于分类是否显示、接口是否启用或租户接口授权。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：首次字段保存或本租户启停提交成功时，与当前字段定义同次保存；提交异常保留原状态，通话快照独立不回写。

### 来源与计算

来源类型：input

规则：由有权人员明确点击行操作给出true/false；默认沿既有表单，不从分类或字典状态推断。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：首次字段保存或本租户启停提交成功时，与当前字段定义同次保存；提交异常保留原状态，通话快照独立不回写。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 字段库停用false持久保留，行操作变为启用
- 旧通话保留开始时true定义，之后仍能按该版保存

非法/拒绝：
- 只隐藏预置字段启停按钮或读取时把false改回true
- 把字段停用当作接口撤权或自动解除分类引用

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-DEFINITION-ENABLED

来源条目：
- pages:PAGE-007/actions/0
- project_facts:CURRENT-FIELD-CATALOG/mappings/36

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-FIELD-ENABLE](local-logic/LOCAL-FIELD-ENABLE.md)、[LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md)

任务：

测试：CHECK-FIELD-LIFECYCLE, CHECK-133, CHECK-151

<a id="FIELD-INTERFACE-SELECTION-MODE"></a>

## FIELD-INTERFACE-SELECTION-MODE 接口选择模式

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段定义`

字段：`selectionMode`

类型：string

格式/枚举/单位/精度：接口字段选择模式枚举single或multiple；与填写方式同一选择控件表达，无独立重复模式表单。

允许 null：False

必填条件：接口字段保存、本通捕获及接口已选值校验时必须明确；普通字段不适用。

### 默认与初始化

模式：derived；值：`null`

由用户选择的接口取数（单选/多选）明确得到；默认预置车系single，编辑保留原模式，不因能力默认而覆盖。

### 校验与关联约束

- 仅允许single或multiple；模式由字段而非接口种类决定。
- 单选值为一个记录对象，多选值为记录数组；已填值不符合本通模式须明确处理，不偷偷截取首项或强制转换。
- 本通开始版固定该模式，管理员改模式仅影响新通话；历史按当时模式和值显示。

### 读写权限

可读：
- 具备本租户对应配置/对象查看权限的管理员；不跨租户展示配置。

可写：
- 具备本租户业务分类/字段维护权限的超级管理员或租户管理员；提交时重核身份、范围、目标版本。

### 各状态行为

- 填写/生成：接口字段选择模式枚举single或multiple；与填写方式同一选择控件表达，无独立重复模式表单。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：与字段定义一并保存；本通捕获和正式业务快照保留当时模式。

### 来源与计算

来源类型：input

规则：由填写方式选项确定字段模式。

依赖字段：[FIELD-DEFINITION-TYPE](field-specs.md#FIELD-DEFINITION-TYPE)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：与字段定义一并保存；本通捕获和正式业务快照保留当时模式。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同一已接入能力可建单选字段或多选字段；车系默认single。

非法/拒绝：
- 多个已选车系只保存第一项；当前通话因后台改模式丢值。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-INTERFACE-SELECTION-MODE

来源条目：
- pages:PAGE-007/fields/1
- pages:PAGE-007/fields/12
- project_facts:CURRENT-FIELD-CATALOG/mappings/37

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)

任务：

测试：CHECK-151, CHECK-152, CHECK-CALL-VERSION

<a id="FIELD-PARAMETER-BINDINGS"></a>

## FIELD-PARAMETER-BINDINGS 多行参数映射

单功能页面／局部明确关联：

- [保存接口车系及通用取数字段配置 · FUNC\-029](features/FUNC-029.md)
- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [删除自定义字段并保留通话快照 · FUNC\-032](features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`字段查询条件`

字段：`parameterBindings`

类型：array<object>

格式/枚举/单位/精度：同一个上游来源的有序参数映射行集合，每行包含sourceValueKey、parameterName、required；允许增删多行，不新增多个来源。

允许 null：False

必填条件：条件开启时至少一行完整映射；关闭时查询不使用该列表，编辑稿可保留供用户调整。

### 默认与初始化

模式：literal；值：`[]`

未开启条件时无生效映射；新增一行时两名称待填、required=false；编辑完整保留列表。

### 校验与关联约束

- 每行手填安全上游属性名和下游参数名，并明确必需/可选；下游名全列表唯一，安全名称规则逐行校验。
- 所有行共用FIELD-UPSTREAM-ID；普通来源每行属性只能value，接口来源可写已选记录不同属性。
- 字典不维护入出参schema，保存不强制声明/类型/编码域匹配；生产协议由联调核验，不能对接失败自动删参。
- 可选空属性只不传该参数；必需缺值停止；0/false保留，多选来源每行按已选记录形成数组而非首项。
- 完整列表参与本通快照、查询条件标记和过期请求识别；第二行及以后变化同样使旧查询依据失效。

### 读写权限

可读：
- 具备本租户对应配置/对象查看权限的管理员；不跨租户展示配置。

可写：
- 具备本租户业务分类/字段维护权限的超级管理员或租户管理员；提交时重核身份、范围、目标版本。

### 各状态行为

- 填写/生成：同一个上游来源的有序参数映射行集合，每行包含sourceValueKey、parameterName、required；允许增删多行，不新增多个来源。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：与字段定义同次保存；完整列表捕获到本通版并保留在历史定义快照，当前通话不套后台新列表。

### 来源与计算

来源类型：input

规则：用户在同一上游下增删并填写映射行。

依赖字段：[FIELD-UPSTREAM-ID](field-specs.md#FIELD-UPSTREAM-ID)、[FIELD-UPSTREAM-PROPERTY](field-specs.md#FIELD-UPSTREAM-PROPERTY)、[FIELD-DOWNSTREAM-PARAM](field-specs.md#FIELD-DOWNSTREAM-PARAM)、[FIELD-QUERY-REQUIRED](field-specs.md#FIELD-QUERY-REQUIRED)

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：与字段定义同次保存；完整列表捕获到本通版并保留在历史定义快照，当前通话不套后台新列表。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- [{sourceValueKey:"code",parameterName:"seriesCode",required:true},{sourceValueKey:"brandCode",parameterName:"brandId",required:false}]。

非法/拒绝：
- 只保存第一映射行；两套映射同时生效；重复下游名；缺必需值改无参查询。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PARAMETER-BINDINGS

来源条目：
- pages:PAGE-007/fields/12
- project_facts:CURRENT-FIELD-CATALOG/mappings/38

局部说明：[LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md)、[LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md)、[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)

任务：

测试：CHECK-153, CHECK-154, CHECK-CALL-VERSION

<a id="FIELD-HANDLING-RESULT"></a>

## FIELD-HANDLING-RESULT 处理结果

单功能页面／局部明确关联：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)
- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

业务对象：`通话处理`

字段：`agentDisposition`

类型：string

格式/枚举/单位/精度：通话处理中由客服选择的两项枚举：待继续跟进、已完成；区别于呼叫接通状态和本次话后存储状态。

允许 null：False

必填条件：本人通话话后通过原保存并完成入口提交时必须选一项合法结果。

### 默认与初始化

模式：none；值：`null`

不预选完成；新通话待客服选择，同一编辑上下文保留未提交选择。

### 校验与关联约束

- 界面只呈现且提交只接受待继续跟进和已完成，不新增其他处置枚举。
- 两项均可完成本次话后保存；待继续跟进保留客户后续联系，已完成才标记业务完成并在适用场景触发DCC完成回传。
- 呼叫已接通/未接通、系统processingStatus及独立未接通必填不合并为处理结果；不能因换枚举跳过业务表单或权限校验。
- 保存失败保留结果和其他输入，不假报客户完成；重试避免重复写入同通跟进。

### 读写权限

可读：
- 当前合法通话处理人员；历史查看沿具体通次/客户档案原有权限。

可写：
- 客服仅编辑本人本租户可处理通话中的实际输入；来源/快照属性由平台按确认和保存产生。

### 各状态行为

- 填写/生成：通话处理中由客服选择的两项枚举：待继续跟进、已完成；区别于呼叫接通状态和本次话后存储状态。
- 提交核对：按本字段必需性、权限及对应局部规则核对；失败保留输入和原对象，不因配置变更改写健康本通。
- 完成/后续使用：与该通合法话后保存结果关联写入；成功后清理本次编辑，历史保持当时结果。

### 来源与计算

来源类型：input

规则：客服在原处理结果控件明确选择。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：与该通合法话后保存结果关联写入；成功后清理本次编辑，历史保持当时结果。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 待继续跟进完成本次保存，名单以后仍可联系；已完成触发适用业务完成路径。

非法/拒绝：
- “号码有误”作为新提交枚举；把待继续跟进等同本通未保存；未接通直接当业务已完成。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-HANDLING-RESULT

来源条目：
- pages:PAGE-008/fields/4
- project_facts:CURRENT-FIELD-CATALOG/mappings/39

局部说明：[LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md)

任务：

测试：CHECK-155, CHECK-DRAFT-RESULT, CHECK-UNCONNECTED

<a id="FIELD-PENDING-CUSTOMER-NAME"></a>

## FIELD-PENDING-CUSTOMER-NAME 客户名称模糊条件

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系查询`

字段：`customerName`

类型：string

格式/枚举/单位/精度：当前租户本人待联系业务名单的客户名称关键词；trim后按名称不区分英文大小写包含匹配。

允许 null：True

必填条件：点击查询时可填；空表示不限制客户名称。

### 默认与初始化

模式：literal；值：`""`

初始和重置为空，不带上个身份/租户的筛选条件。

### 校验与关联约束

- trim后作为名称子串过滤，不改变可见名单授权。

### 读写权限

可读：
- 当前有权坐席仅查看本人本租户待联系名单。

可写：
- 当前有权坐席填写自己的查询条件；无权身份不执行。

### 各状态行为

- 输入/展示：当前租户本人待联系业务名单的客户名称关键词；trim后按名称不区分英文大小写包含匹配。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：input

规则：用户在工作台待联系客户筛选栏填写。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：只保留当前坐席/租户查询草稿与已生效条件，不写入客户业务数据；身份范围切换重置。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 输入林匹配林语；与时间/次数条件同时生效。
- 空关键词不限制名称。

非法/拒绝：
- 按关键词查询其他租户或其他坐席客户；查询成功前覆盖旧结果。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-CUSTOMER-NAME

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/40

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-FOLLOWUP-FROM"></a>

## FIELD-PENDING-FOLLOWUP-FROM 上次跟进开始时间

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系查询`

字段：`lastFollowupFrom`

类型：string

格式/枚举/单位/精度：本地日期时间至分钟，YYYY-MM-DDTHH:mm；业务时区沿现有系统，研发统一前后端比较口径。

允许 null：True

必填条件：可选范围边界；只填一边则单边限制，空边界不限制。

### 默认与初始化

模式：literal；值：`""`

初始或重置为空，不构造默认时间范围。

### 校验与关联约束

- 必须是实际有效的日期和分钟；起止同时提供时结束不得早于开始。
- 开始边界含该分钟起点，结束边界含该分钟最后时刻；时间范围只匹配有已保存跟进时间的名单。
- 非法条件保留草稿、定位控件且保持原已生效查询结果；合法查询后先筛选再分页并回首页。

### 读写权限

可读：
- 当前本人本租户待联系名单权限内。

可写：
- 当前坐席维护本次查询边界，不编辑跟进保存时刻。

### 各状态行为

- 输入/展示：本地日期时间至分钟，YYYY-MM-DDTHH:mm；业务时区沿现有系统，研发统一前后端比较口径。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：input

规则：坐席在待联系客户查询栏选定日期时间。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：保留当前范围内查询草稿及有效条件；不持久改写客户/通话信息。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 2026-10-23T10:00作为含10:00:00的下限。
- 空边界表示该方向不限制。

非法/拒绝：
- 无效日期或结束早于开始后仍替换已生效结果。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-FOLLOWUP-FROM

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/41

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-FOLLOWUP-TO"></a>

## FIELD-PENDING-FOLLOWUP-TO 上次跟进结束时间

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系查询`

字段：`lastFollowupTo`

类型：string

格式/枚举/单位/精度：本地日期时间至分钟，YYYY-MM-DDTHH:mm；业务时区沿现有系统，研发统一前后端比较口径。

允许 null：True

必填条件：可选范围边界；只填一边则单边限制，空边界不限制。

### 默认与初始化

模式：literal；值：`""`

初始或重置为空，不构造默认时间范围。

### 校验与关联约束

- 必须是实际有效的日期和分钟；起止同时提供时结束不得早于开始。
- 开始边界含该分钟起点，结束边界含该分钟最后时刻；时间范围只匹配有已保存跟进时间的名单。
- 非法条件保留草稿、定位控件且保持原已生效查询结果；合法查询后先筛选再分页并回首页。

### 读写权限

可读：
- 当前本人本租户待联系名单权限内。

可写：
- 当前坐席维护本次查询边界，不编辑跟进保存时刻。

### 各状态行为

- 输入/展示：本地日期时间至分钟，YYYY-MM-DDTHH:mm；业务时区沿现有系统，研发统一前后端比较口径。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：input

规则：坐席在待联系客户查询栏选定日期时间。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：保留当前范围内查询草稿及有效条件；不持久改写客户/通话信息。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 2026-10-23T10:00作为含10:00:59.999的上限。
- 空边界表示该方向不限制。

非法/拒绝：
- 无效日期或结束早于开始后仍替换已生效结果。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-FOLLOWUP-TO

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/42

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-FOLLOWUP-MIN"></a>

## FIELD-PENDING-FOLLOWUP-MIN 最小跟进次数

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系查询`

字段：`followupMin`

类型：integer

格式/枚举/单位/精度：大于或等于0的安全整数；空输入独立表达不限制，0是有效范围边界。

允许 null：True

必填条件：可选次数边界；只填一边则单边过滤，两边都空不限制。

### 默认与初始化

模式：none；值：`null`

初始/重置为空边界，不把空字符串转成0。

### 校验与关联约束

- 非负整数，拒绝负数、小数、非数和超安全整数；最小不得大于最大。
- 次数范围含端点，0能匹配尚无保存跟进的名单；空值与0不混淆。
- 组合过滤在分页前完成；非法范围保留条件草稿和原查询结果，不自动交换范围。

### 读写权限

可读：
- 当前本人本租户待联系名单权限内。

可写：
- 当前坐席填写自己的次数查询边界。

### 各状态行为

- 输入/展示：大于或等于0的安全整数；空输入独立表达不限制，0是有效范围边界。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：input

规则：坐席在筛选栏填写最小或最大次数。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：只存当前查询草稿及有效条件；不修改业务跟进次数。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 最小0最大2，匹配0/1/2次；只填最大0匹配未跟进客户。

非法/拒绝：
- 空输入被转成0；最小5最大2仍执行；用拨号次数冒充保存跟进次数。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-FOLLOWUP-MIN

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/43

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-FOLLOWUP-MAX"></a>

## FIELD-PENDING-FOLLOWUP-MAX 最大跟进次数

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系查询`

字段：`followupMax`

类型：integer

格式/枚举/单位/精度：大于或等于0的安全整数；空输入独立表达不限制，0是有效范围边界。

允许 null：True

必填条件：可选次数边界；只填一边则单边过滤，两边都空不限制。

### 默认与初始化

模式：none；值：`null`

初始/重置为空边界，不把空字符串转成0。

### 校验与关联约束

- 非负整数，拒绝负数、小数、非数和超安全整数；最小不得大于最大。
- 次数范围含端点，0能匹配尚无保存跟进的名单；空值与0不混淆。
- 组合过滤在分页前完成；非法范围保留条件草稿和原查询结果，不自动交换范围。

### 读写权限

可读：
- 当前本人本租户待联系名单权限内。

可写：
- 当前坐席填写自己的次数查询边界。

### 各状态行为

- 输入/展示：大于或等于0的安全整数；空输入独立表达不限制，0是有效范围边界。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：input

规则：坐席在筛选栏填写最小或最大次数。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：只存当前查询草稿及有效条件；不修改业务跟进次数。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 最小0最大2，匹配0/1/2次；只填最大0匹配未跟进客户。

非法/拒绝：
- 空输入被转成0；最小5最大2仍执行；用拨号次数冒充保存跟进次数。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-FOLLOWUP-MAX

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/44

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-FOLLOWUP-COUNT"></a>

## FIELD-PENDING-FOLLOWUP-COUNT 已保存跟进次数

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系客户`

字段：`followupCount`

类型：integer

格式/枚举/单位/精度：每条业务名单项已保存沟通记录按callId去重后的次数；不是拨号尝试次数或客户跨名单总次数。

允许 null：False

必填条件：当前合法可联系名单展示及次数筛选时计算；从未跟进为0。

### 默认与初始化

模式：literal；值：`0`

没有符合口径的已保存跟进记录时显示0，不依据导入/分配补次数。

### 校验与关联约束

- 按当前业务名单项合并其已保存通话快照与有权通话记录，按callId去重；仅计已保存有效沟通结果的记录，纯拨号尝试、导入、分配和未保存草稿不计；不跨名单项、租户、企业或坐席扩大查询。
- 同一callId重复保存或由两个授权来源同时出现仅计一次；重试不重复加次数。
- 先计算并按名称/时间/次数组合过滤，再排序和分页；名单的联系资格沿原规则。

### 读写权限

可读：
- 当前本人本租户合法可联系业务名单内显示。

可写：
- 平台按已保存记录计算；用户不能修改次数。

### 各状态行为

- 输入/展示：每条业务名单项已保存沟通记录按callId去重后的次数；不是拨号尝试次数或客户跨名单总次数。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：calculated

规则：按当前业务名单项合并其已保存通话快照与有权通话记录，按callId去重；仅计已保存有效沟通结果的记录，纯拨号尝试、导入、分配和未保存草稿不计；不跨名单项、租户、企业或坐席扩大查询。

依赖字段：[FIELD-CALL-CONTEXT](field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-HANDLING-RESULT](field-specs.md#FIELD-HANDLING-RESULT)、[FIELD-SAVED-BUSINESS-SNAPSHOT](field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：查询展示时根据实际已保存记录计算；生产索引/聚合可由研发实现，但口径一致，不新建人工维护计数。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同一名单两个不同callId已保存，重复来源出现仍计2。
- 只有拨号或导入记录时计0。

非法/拒绝：
- 每点一次拨号就加1；同一callId重试重复计；同号跨名单合并。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-FOLLOWUP-COUNT

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/45

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158

<a id="FIELD-PENDING-LAST-FOLLOWUP-AT"></a>

## FIELD-PENDING-LAST-FOLLOWUP-AT 最近跟进保存时刻

单功能页面／局部明确关联：

- [按条件查询待联系客户 · FUNC\-034](features/FUNC-034.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](features/FUNC-030.md)
- [逻辑删除业务分类 · FUNC\-033](features/FUNC-033.md)

业务对象：`待联系客户`

字段：`lastFollowupAt`

类型：string

格式/枚举/单位/精度：同一业务名单项符合保存口径记录中最近的合法跟进保存时间；以原业务时区显示，未跟进显示—。

允许 null：True

必填条件：名单展示及时间范围过滤时计算；无已保存跟进时允许null。

### 默认与初始化

模式：none；值：`null`

未保存跟进为null，不用导入、分配或拨号时间填补。

### 校验与关联约束

- 按当前业务名单项合并其已保存通话快照与有权通话记录，按callId去重；仅计已保存有效沟通结果的记录，纯拨号尝试、导入、分配和未保存草稿不计；不跨名单项、租户、企业或坐席扩大查询。
- 仅从已满足保存口径的记录中取时间；单条记录依次采用有效dispositionAt、customerFollowup.updatedAt、at、endedAt，随后按callId去重集合取最大时刻。既有记录缺省字段不放宽已保存口径。
- 无时间的未跟进项可按0次数检索；提供任一时间边界时无时间项不匹配；日期范围含所选分钟。

### 读写权限

可读：
- 当前本人本租户合法可联系名单内显示。

可写：
- 平台依据实际保存记录派生；用户不可直接设置上次跟进时间。

### 各状态行为

- 输入/展示：同一业务名单项符合保存口径记录中最近的合法跟进保存时间；以原业务时区显示，未跟进显示—。
- 查询核对：合法条件先组合过滤再分页；非法条件保留草稿和原已生效结果；只读统计不提供编辑。
- 查询结束：仅更新当前查询结果与分页，不改写客户、通话或联系资格；身份/租户切换清理旧查询范围。

### 来源与计算

来源类型：calculated

规则：对同名单去重且符合已保存沟通口径的记录取最近有效保存时刻；不使用纯拨号或分配时刻。

依赖字段：[FIELD-CALL-CONTEXT](field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-HANDLING-RESULT](field-specs.md#FIELD-HANDLING-RESULT)、[FIELD-SAVED-BUSINESS-SNAPSHOT](field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：查询时派生/展示，不因筛选操作改写业务记录；生产聚合实现由研发对齐口径。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 两通保存于09:10和10:20，显示10:20；未保存跟进显示—。

非法/拒绝：
- 纯拨号10:30覆盖真实跟进10:20；未跟进直接用导入时间。

### 依据、使用位置与验证

来源：
- docs/field-alignment.json#FIELD-PENDING-LAST-FOLLOWUP-AT

来源条目：
- pages:PAGE-008/fields/5
- project_facts:CURRENT-FIELD-CATALOG/mappings/46

局部说明：[LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md)

任务：

测试：CHECK-157, CHECK-158
