# 管理租户成员及账号状态 · FUNC\-CURRENT\-004

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

查看账号和租户成员，区分全局账号与该租户成员的有效状态。按授权维护角色和模块访问。

来源业务域：系统管理；来源业务模块：登录、品牌、账号和租户授权。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md) — 共用页面，另有 2 个功能

## 局部逻辑

- [管理租户成员及账号状态 · LOCAL\-CURRENT\-004](../local-logic/LOCAL-CURRENT-004.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：有权人员发起「管理租户成员及账号状态」

- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 处理步骤

1. **LOCAL\-CURRENT\-004\-STEP\-01**：查看账号和租户成员，区分全局账号与该租户成员的有效状态。按授权维护角色和模块访问。

### 分支与异常

- **LOCAL\-CURRENT\-004\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。。

### 完成后的状态

- 查看账号和租户成员，区分全局账号与该租户成员的有效状态。按授权维护角色和模块访问。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [成员状态 · FIELD\-CORE\-27](../field-specs.md#FIELD-CORE-27)；依据：[管理租户成员及账号状态 · LOCAL\-CURRENT\-004](../local-logic/LOCAL-CURRENT-004.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [内部账号与所属租户 · FIELD\-056](../field-specs.md#FIELD-056)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [账号用途 · FIELD\-057](../field-specs.md#FIELD-057)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [作业能力 · FIELD\-058](../field-specs.md#FIELD-058)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [AliCTI 接入有效性 · FIELD\-059](../field-specs.md#FIELD-059)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [管理角色授权 · FIELD\-060](../field-specs.md#FIELD-060)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [当前企微关联 · FIELD\-061](../field-specs.md#FIELD-061)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [通讯录候选 · FIELD\-062](../field-specs.md#FIELD-062)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

- [企微绑定身份 · FIELD\-063](../field-specs.md#FIELD-063)；依据：[账号管理 · UI\-PAGE\-2003](../ui-pages/UI-PAGE-2003.md)

## 本功能验收

- **AC\-CURRENT\-004**：仅停用选定租户成员时，该账号在该租户失去成员权限。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-CURRENT\-004。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-CURRENT\-004

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
