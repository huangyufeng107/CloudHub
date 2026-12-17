# 按条件查询待联系客户 · FUNC\-034

**READY\_FOR\_ENGINEERING\_DESIGN — 产品可交接，工程设计需补齐**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

待联系客户支持客户名称模糊、上次跟进时间起止、跟进次数最小最大组合查询；先过滤当前租户本人合法可联系名单再分页，查询/重置正确。 跟进次数按业务名单已保存沟通记录callId去重，纯拨号/导入/分配不计；上次跟进取最近保存时刻。0有效，最小/最大含端点，时间含所选分钟；非法范围保留草稿与原结果，未跟进客户无时间且次数为0。

来源业务域：未提供；来源业务模块：未提供。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md) — 共用页面，另有 2 个功能

## 局部逻辑

- [按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：本人待联系名单提交查询或重置

- 当前企业/租户/坐席范围有效，仅查询本人合法待联系业务名单。

### 处理步骤

1. **LOCAL\-PENDING\-QUERY\-STEP\-1**：读取姓名片段、上次跟进时间起止和次数最小最大；验证非负整数及合法时间顺序。

2. **LOCAL\-PENDING\-QUERY\-STEP\-2**：在当前本人业务名单内按已保存沟通记录callId去重，计数并取最近保存时间；纯拨号/导入/分配不计。

3. **LOCAL\-PENDING\-QUERY\-STEP\-3**：姓名模糊\+时间/次数范围组合过滤，端点包含、时间结束包含所选分钟；先筛后按原列表10项分页，合法查询/重置回第一页。

### 分支与异常

- **LOCAL\-PENDING\-QUERY\-BRANCH\-1**：当范围非法或缺乏当前权限，非法保输入和原结果并定位控件；无权不展示其他租户/坐席数据。。

- **LOCAL\-PENDING\-QUERY\-BRANCH\-2**：当无匹配或空边界/0次，无匹配显示空态；空边界不限制，0有效；未跟进无时间且次数0，带时间范围时不匹配未跟进项。。

### 完成后的状态

- 返回组合过滤后的分页结果；查询不改客户状态或联系资格。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [通话及业务对象上下文 · FIELD\-CALL\-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [客户名称模糊条件 · FIELD\-PENDING\-CUSTOMER\-NAME](../field-specs.md#FIELD-PENDING-CUSTOMER-NAME)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [上次跟进开始时间 · FIELD\-PENDING\-FOLLOWUP\-FROM](../field-specs.md#FIELD-PENDING-FOLLOWUP-FROM)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [上次跟进结束时间 · FIELD\-PENDING\-FOLLOWUP\-TO](../field-specs.md#FIELD-PENDING-FOLLOWUP-TO)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [最小跟进次数 · FIELD\-PENDING\-FOLLOWUP\-MIN](../field-specs.md#FIELD-PENDING-FOLLOWUP-MIN)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [最大跟进次数 · FIELD\-PENDING\-FOLLOWUP\-MAX](../field-specs.md#FIELD-PENDING-FOLLOWUP-MAX)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [已保存跟进次数 · FIELD\-PENDING\-FOLLOWUP\-COUNT](../field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

- [最近跟进保存时刻 · FIELD\-PENDING\-LAST\-FOLLOWUP\-AT](../field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT)；依据：[按名称时间次数查询待联系客户 · LOCAL\-PENDING\-QUERY](../local-logic/LOCAL-PENDING-QUERY.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [本次接口车系选择 · FIELD\-SERIES\-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [计划到店门店原文本 · FIELD\-PLANNED\-STORE](../field-specs.md#FIELD-PLANNED-STORE)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [其他既有业务字段值 · FIELD\-OTHER\-BUSINESS\-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [原导入意向信息 · FIELD\-IMPORTED\-INTENTION](../field-specs.md#FIELD-IMPORTED-INTENTION)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [处理结果 · FIELD\-HANDLING\-RESULT](../field-specs.md#FIELD-HANDLING-RESULT)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

- [本通整版业务表单 · FIELD\-CALL\-VERSION](../field-specs.md#FIELD-CALL-VERSION)；依据：[坐席工作台通话与话后处理 · UI\-PAGE\-008](../ui-pages/UI-PAGE-008.md)

## 本功能验收

- **AC\-157**：待联系客户支持客户名称模糊、上次跟进时间起止、跟进次数最小最大组合查询；先过滤当前租户本人合法可联系名单再分页，查询/重置正确。

- **AC\-158**：跟进次数按业务名单已保存沟通记录callId去重，纯拨号/导入/分配不计；上次跟进取最近保存时刻。0有效，最小/最大含端点，时间含所选分钟；非法范围保留草稿与原结果，未跟进客户无时间且次数为0。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-034。产品：来源快照 / 1\.1\.1。

来源类型：current；来源指纹：e92ac5831959a331f7db5d432dcd49ac46d246c967109932b18da0f5c682e0e6。

- documentation/input/functions\.json\#FUNC\-034

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
