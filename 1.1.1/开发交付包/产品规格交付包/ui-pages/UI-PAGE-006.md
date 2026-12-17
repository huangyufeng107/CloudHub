# UI-PAGE-006 取数接口字典

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [新增业务数据接口条目 · FUNC\-023](../features/FUNC-023.md)
- [编辑取数接口条目 · FUNC\-024](../features/FUNC-024.md)
- [启用业务数据接口条目 · FUNC\-025](../features/FUNC-025.md)
- [停用业务数据接口条目 · FUNC\-026](../features/FUNC-026.md)
- [开放接口条目的租户使用范围 · FUNC\-027](../features/FUNC-027.md)
- [撤销接口条目的租户使用授权 · FUNC\-028](../features/FUNC-028.md)
- [删除未使用取数接口字典条目 · FUNC\-031](../features/FUNC-031.md)

## 产品与逻辑依据

源页面：PAGE-006

功能：FUNC-023, FUNC-024, FUNC-025, FUNC-026, FUNC-027, FUNC-028, FUNC-031

- [LOCAL-DICT-CREATE](../local-logic/LOCAL-DICT-CREATE.md)
- [LOCAL-DICT-EDIT](../local-logic/LOCAL-DICT-EDIT.md)
- [LOCAL-DICT-ENABLE](../local-logic/LOCAL-DICT-ENABLE.md)
- [LOCAL-DICT-DISABLE](../local-logic/LOCAL-DICT-DISABLE.md)
- [LOCAL-TENANT-GRANT](../local-logic/LOCAL-TENANT-GRANT.md)
- [LOCAL-TENANT-REVOKE](../local-logic/LOCAL-TENANT-REVOKE.md)
- [LOCAL-DICT-DELETE](../local-logic/LOCAL-DICT-DELETE.md)

## 页面布局

- 业务分类菜单第三Tab“取数接口字典”；超管查看统一全量，ADMIN可见本租户专用与获授权共享条目。
- 沿既有列表、筛选分页和右侧编辑抽屉；共享条目对ADMIN明确只读，不提供误导编辑/启停/删除入口；新增专用条目固定本租户。

## 组件

- [UI-TABS](../ui-spec.md#UI-TABS)
- [UI-TABLE](../ui-spec.md#UI-TABLE)
- [UI-INPUT](../ui-spec.md#UI-INPUT)
- [UI-SELECT](../ui-spec.md#UI-SELECT)
- [UI-CHECK](../ui-spec.md#UI-CHECK)
- [UI-DRAWER](../ui-spec.md#UI-DRAWER)
- [UI-CONFIRM](../ui-spec.md#UI-CONFIRM)
- [UI-FEEDBACK](../ui-spec.md#UI-FEEDBACK)
- [UI-READONLY](../ui-spec.md#UI-READONLY)

## 页面状态

- normal：超管维护统一字典及授权；ADMIN维护本租户专用条目，获授权共享条目只读。展示名称、能力、可用范围及状态，沿现有抽屉维护。

- loading：列表、提交或引用核对显示局部进度；未查清不允许换能力/确认删除，保留当前输入。

- empty：区分无可用条目与筛选无结果；有权人员可新增范围内条目，不补回已删默认条目。

- error：名称空白/超长/全局重名就近提示；引用/并发/保存错误保留输入；身份范围变化停止旧提交。

- no_permission：非超管/ADMIN无维护入口；ADMIN其他租户专用不可见，共享只读；直接请求同样拒绝越权或跨租户授权，不暴露全局引用详情。

## 交互与反馈

### UI-PAGE-006-ACTION-1

触发：超管新增统一条目，或ADMIN新增本租户专用条目

行为：填写名称、已接入能力和启用状态；超管可选租户，ADMIN自动固定当前租户不可改授权；保存时核对全局名称、身份及范围。

局部逻辑：LOCAL-DICT-CREATE

测试：CHECK-105, CHECK-106, CHECK-127, CHECK-131, CHECK-156

### UI-PAGE-006-ACTION-2

触发：有维护权人员编辑指定条目

行为：超管可维护全量；ADMIN仅专用条目可编辑。无实际/保留引用才可换能力，名称保持稳定ID；提交重核范围/引用/目标版本。

局部逻辑：LOCAL-DICT-EDIT

测试：CHECK-128, CHECK-131, CHECK-REFERENCE-RACE, CHECK-IMPLICIT-REFERENCE, CHECK-156

### UI-PAGE-006-ACTION-3

触发：有维护权人员明确启用条目

行为：超管或当前专用条目ADMIN保存明确启用状态；共享ADMIN只读。启用仍须授权，旧未提交值恢复须重查确认。

局部逻辑：LOCAL-DICT-ENABLE

测试：CHECK-129, CHECK-131, CHECK-137, CHECK-156

### UI-PAGE-006-ACTION-4

触发：有维护权人员明确停用条目

行为：只在维护范围保存明确停用；停止新查选，保留配置、历史及未提交显示；不扩大到其他条目/租户。

局部逻辑：LOCAL-DICT-DISABLE

测试：CHECK-130, CHECK-131, CHECK-123, CHECK-156

### UI-PAGE-006-ACTION-5

触发：超管保存租户集合并新增部分租户

行为：开放租户使用范围：按对应局部步骤和分支反馈，原值及当前输入在取消/核对不通过时按规则保留。

局部逻辑：LOCAL-TENANT-GRANT

测试：CHECK-107, CHECK-108, CHECK-137

### UI-PAGE-006-ACTION-6

触发：超管保存租户集合并移除指定租户

行为：撤销租户使用授权：按对应局部步骤和分支反馈，原值及当前输入在取消/核对不通过时按规则保留。

局部逻辑：LOCAL-TENANT-REVOKE

测试：CHECK-107, CHECK-122, CHECK-123, CHECK-137

### UI-PAGE-006-ACTION-7

触发：超管或本租户专用条目ADMIN点击删除

行为：核对当前及保留来源引用；仅未使用可确认物理删除，身份/租户/目标及引用变化拒绝过期提交。共享ADMIN不提供删除，不级联删除字段/历史。

局部逻辑：LOCAL-DICT-DELETE

测试：CHECK-139, CHECK-140, CHECK-141, CHECK-142, CHECK-156

## 字段呈现

### [FIELD-DICT-NAME](../field-specs.md#FIELD-DICT-NAME) — 接口名称

组件：UI-INPUT

辅助说明：自定义业务名称，trim后最多60字；全局不重名，英文忽略大小写。

显示条件：新增或编辑抽屉及列表。

编辑条件：超管或本租户专用条目ADMIN；共享ADMIN只读。

必填提示：必填。

校验时机：保存时重核全局名称及权限；失败保留输入。

错误文案：请填写不重名且60字以内的接口名称。

展示格式：按原名称控件展示，超长不截断存储；空白作为未填。

### [FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY) — 取数能力

组件：UI-SELECT

辅助说明：选择已接入能力；有实际/保留引用或核对失败时固定，需要新能力先由研发接入。

显示条件：新增或编辑抽屉及列表。

编辑条件：维护权限有效；换能力须确认为未引用，提交再查。

必填提示：新增必选；编辑不得清空。

校验时机：打开/提交时核对引用、身份、目标版本。

错误文案：接口已被引用或暂无法核对，不能更换取数能力。

展示格式：能力显示业务名称；不提供URL、鉴权、入出参schema编辑。

### [FIELD-TENANT-GRANTS](../field-specs.md#FIELD-TENANT-GRANTS) — 可用租户

组件：UI-CHECK

辅助说明：超管勾选租户；ADMIN专用条目固定当前租户，不能授予其他租户。

显示条件：超管抽屉显示勾选；ADMIN显示本租户固定范围；共享按授权只读。

编辑条件：仅超管可编辑授权。

必填提示：允许超管空集合，空不代表全部；ADMIN必须固定本租户。

校验时机：每次保存重核授权范围及身份。

错误文案：当前不能修改租户授权，请核对范围。

展示格式：租户名称及勾选明确，ADMIN范围只读不显示可修改的跨租户控件。

### [FIELD-DICT-ENABLED](../field-specs.md#FIELD-DICT-ENABLED) — 状态

组件：UI-CHECK

辅助说明：启用/停用与租户授权独立；停用保留历史。

显示条件：列表及维护抽屉。

编辑条件：超管或本租户专用条目ADMIN；共享只读。

必填提示：状态必须明确。

校验时机：提交保存成功才刷新状态与行操作。

错误文案：状态未保存，请保留输入重试。

展示格式：状态标识及相反操作一致；禁用不能只靠颜色。

## 实施与验证

无

测试声明：CHECK-105, CHECK-106, CHECK-127, CHECK-131, CHECK-128, CHECK-REFERENCE-RACE, CHECK-IMPLICIT-REFERENCE, CHECK-129, CHECK-137, CHECK-130, CHECK-123, CHECK-107, CHECK-108, CHECK-122, CHECK-139, CHECK-140, CHECK-141, CHECK-142, CHECK-156

来源：
- documentation/input/pages.json#PAGE-006
- docs/rules-appendix.json
