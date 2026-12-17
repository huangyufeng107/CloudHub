# 查询及查看客户档案 · FUNC\-CURRENT\-009

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

按来源、联系情况或客户条件筛选档案，详情关联客户业务信息、历史回访和实际下发。

来源业务域：业务&amp;客户；来源业务模块：客户档案与历史关联。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md) — 共用页面，另有 2 个功能

## 局部逻辑

- [查询及查看客户档案 · LOCAL\-CURRENT\-009](../local-logic/LOCAL-CURRENT-009.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：有权人员发起「查询及查看客户档案」

- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 处理步骤

1. **LOCAL\-CURRENT\-009\-STEP\-01**：按来源、联系情况或客户条件筛选档案，详情关联客户业务信息、历史回访和实际下发。

### 分支与异常

- **LOCAL\-CURRENT\-009\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。。

### 完成后的状态

- 按来源、联系情况或客户条件筛选档案，详情关联客户业务信息、历史回访和实际下发。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [归一客户号码 · FIELD\-CORE\-28](../field-specs.md#FIELD-CORE-28)；依据：[查询及查看客户档案 · LOCAL\-CURRENT\-009](../local-logic/LOCAL-CURRENT-009.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [客户基础资料 · FIELD\-201](../field-specs.md#FIELD-201)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [最后一次回访 · FIELD\-202](../field-specs.md#FIELD-202)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [培育任务 · FIELD\-203](../field-specs.md#FIELD-203)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [逐次回访填写 · FIELD\-204](../field-specs.md#FIELD-204)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [逐目标实际下发 · FIELD\-205](../field-specs.md#FIELD-205)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [末次回访来源与摘要 · FIELD\-CURRENT\-039](../field-specs.md#FIELD-CURRENT-039)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [意向等级 · FIELD\-R20\-AI\-INTENT](../field-specs.md#FIELD-R20-AI-INTENT)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [通话时间 · FIELD\-R20\-AI\-START](../field-specs.md#FIELD-R20-AI-START)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [通话状态 · FIELD\-R20\-AI\-STATUS](../field-specs.md#FIELD-R20-AI-STATUS)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

- [通话小结 · FIELD\-R20\-AI\-SUMMARY](../field-specs.md#FIELD-R20-AI-SUMMARY)；依据：[客户档案 · UI\-PAGE\-2203](../ui-pages/UI-PAGE-2203.md)

## 本功能验收

- **AC\-CURRENT\-009**：同号跨租户隔离，原任务和原轮的记录可读回，明细按真实保存结果显示。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-CURRENT\-009。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-CURRENT\-009

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
