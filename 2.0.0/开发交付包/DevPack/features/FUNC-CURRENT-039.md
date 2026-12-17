# 按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

来源业务域：业务&amp;客户；来源业务模块：客户档案。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md) — 共用页面，另有 2 个功能

## 局部逻辑

- [按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：按已保存回访绑定查阅末次摘要

- 当前角色有权操作本租户对应分类或查看该客户。

### 处理步骤

1. **LOCAL\-CURRENT\-039\-R20\-S01**：在同一档案的有权任务中按正式回访实际保存时间选唯一末次，并展示原分类、任务和轮次。

2. **LOCAL\-CURRENT\-039\-R20\-S02**：非 AI 回访按原字段快照显示时间、意向、车系和门店。

3. **LOCAL\-CURRENT\-039\-R20\-S03**：AI 外呼按同任务、同轮、同次话单核对意向等级、开始时间、通话状态和已保存小结。预外呼转 AI 时读取实际 AI 通话。

4. **LOCAL\-CURRENT\-039\-R20\-S04**：同轮重拨仍锁定末次正式回访所对应的同次通话。资料单项缺值显示未记录，关联或证据无法核验显示待核对。

### 分支与异常

- **LOCAL\-CURRENT\-039\-R20\-B01**：当该业务操作出现以下边界情形。，同日只有日期精度且影响最近一次判断，或有部分来源不可核对时，摘要显示「待核对」，可展开任务核对原记录。。

- **LOCAL\-CURRENT\-039\-AI\-UNIQUE**：当末次正式回访唯一且实际为 AI 外呼，原任务、原轮、原通话关联唯一。，显示 AI 意向等级、实际通话开始时间、规范化状态及该次已保存小结。转 AI 时使用关联的实际 AI 通话。。

- **LOCAL\-CURRENT\-039\-AI\-AMBIGUOUS**：当同次资料仅缺单项或多个已保存凭据冲突。，缺少的单项显示未记录。冲突的单项或不能唯一关联的通话摘要显示待核对，已有可核对的其他值按实际显示。。

### 完成后的状态

- 在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [末次回访来源与摘要 · FIELD\-CURRENT\-039](../field-specs.md#FIELD-CURRENT-039)；依据：[按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

- [意向等级 · FIELD\-R20\-AI\-INTENT](../field-specs.md#FIELD-R20-AI-INTENT)；依据：[按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

- [通话时间 · FIELD\-R20\-AI\-START](../field-specs.md#FIELD-R20-AI-START)；依据：[按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

- [通话状态 · FIELD\-R20\-AI\-STATUS](../field-specs.md#FIELD-R20-AI-STATUS)；依据：[按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

- [通话小结 · FIELD\-R20\-AI\-SUMMARY](../field-specs.md#FIELD-R20-AI-SUMMARY)；依据：[按已保存回访绑定查阅末次摘要 · LOCAL\-CURRENT\-039](../local-logic/LOCAL-CURRENT-039.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [客户基础资料 · FIELD\-201](../field-specs.md#FIELD-201)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [最后一次回访 · FIELD\-202](../field-specs.md#FIELD-202)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [培育任务 · FIELD\-203](../field-specs.md#FIELD-203)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [逐次回访填写 · FIELD\-204](../field-specs.md#FIELD-204)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [逐目标实际下发 · FIELD\-205](../field-specs.md#FIELD-205)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [归一客户号码 · FIELD\-CORE\-28](../field-specs.md#FIELD-CORE-28)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

## 本功能验收

- **AC\-CURRENT\-040**：摘要显示最新回访已保存的意向车系、原任务和轮次。意向门店显示未记录，保留逐任务回访和下发记录。

- **AC\-CURRENT\-041**：最近一次无法唯一确定时，时间和意向摘要显示待核对，提供按任务核对原记录的路径。

- **AC\-CURRENT\-042**：展示业务字典中的意向等级、实际 AI 通话开始时间、同次通话状态和已保存的通话小结。末次取回访保存时间，不被较晚的其他话单改变。

- **AC\-CURRENT\-043**：按正式回访关联的实际 AI 通话取值，不使用原预外呼或其他重拨。若仅缺小结，其他项目显示且小结未记录。关联不唯一时提示待核对。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-CURRENT\-039。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-CURRENT\-039

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
