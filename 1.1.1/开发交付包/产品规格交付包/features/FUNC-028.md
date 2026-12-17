# 撤销接口条目的租户使用授权 · FUNC\-028

**READY\_FOR\_ENGINEERING\_DESIGN — 产品可交接，工程设计需补齐**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

超管移除并保存指定接口对某租户的使用授权，仅停止该接口与租户的新查询和选择，保留历史与配置，未提交值显示不可用。

来源业务域：未提供；来源业务模块：未提供。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [取数接口字典 · UI\-PAGE\-006](../ui-pages/UI-PAGE-006.md) — 共用页面，另有 6 个功能

## 局部逻辑

- [撤销租户使用授权 · LOCAL\-TENANT\-REVOKE](../local-logic/LOCAL-TENANT-REVOKE.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：超管保存租户集合并移除指定租户

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

### 处理步骤

1. **LOCAL\-TENANT\-REVOKE\-STEP\-1**：识别本条目被移除的租户，保存明确差集

2. **LOCAL\-TENANT\-REVOKE\-STEP\-2**：仅停止相应接口/租户的新查选，原字段/历史和未提交值显示保留

### 分支与异常

- **LOCAL\-TENANT\-REVOKE\-BRANCH\-1**：当已有原引用、选择或在途请求，显示来源不可用，不删配置/历史，旧响应不供新选。

- **LOCAL\-TENANT\-REVOKE\-BRANCH\-2**：当其他条目或其他有效租户，继续原使用范围，不全局停用。

### 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [取数接口条目标识 · FIELD\-DICT\-ID](../field-specs.md#FIELD-DICT-ID)；依据：[撤销租户使用授权 · LOCAL\-TENANT\-REVOKE](../local-logic/LOCAL-TENANT-REVOKE.md)

- [可用租户集合 · FIELD\-TENANT\-GRANTS](../field-specs.md#FIELD-TENANT-GRANTS)；依据：[撤销租户使用授权 · LOCAL\-TENANT\-REVOKE](../local-logic/LOCAL-TENANT-REVOKE.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [接口名称 · FIELD\-DICT\-NAME](../field-specs.md#FIELD-DICT-NAME)；依据：[取数接口字典 · UI\-PAGE\-006](../ui-pages/UI-PAGE-006.md)

- [取数能力 · FIELD\-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)；依据：[取数接口字典 · UI\-PAGE\-006](../ui-pages/UI-PAGE-006.md)

- [接口启用状态 · FIELD\-DICT\-ENABLED](../field-specs.md#FIELD-DICT-ENABLED)；依据：[取数接口字典 · UI\-PAGE\-006](../ui-pages/UI-PAGE-006.md)

## 本功能验收

- **AC\-107**：超管能够为业务数据接口字典条目勾选可用租户并保存。

- **AC\-122**：超管撤销某接口对某租户的使用授权生效后，停止该租户对该接口的新查询和新选择；作用范围限定为当前接口与租户，不全局停用接口或影响其他有效授权。

- **AC\-123**：撤销后保留历史已保存数据及既有字段配置，当前租户相应接口引用显示不可用；尚未提交的选择保留显示并提示“来源不可用”，不作为有效值提交，旧请求返回数据也不再提供新选择。选填项可由客服清除后保存，必填项沿已有规则；不禁用整个表单。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-028。产品：来源快照 / 1\.1\.1。

来源类型：current；来源指纹：e92ac5831959a331f7db5d432dcd49ac46d246c967109932b18da0f5c682e0e6。

- documentation/input/functions\.json\#FUNC\-028

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
