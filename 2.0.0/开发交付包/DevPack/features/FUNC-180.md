# 删除已下载的导入失败日志 · FUNC\-180

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

有权管理员下载失败明细后，确认移除单条导入失败日志。批次统计、成功客户和任务不变。

来源业务域：业务&amp;客户；来源业务模块：导入批次。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md) — 共用页面，另有 11 个功能

## 局部逻辑

- [删除已下载的导入失败日志 · LOCAL\-180](../local-logic/LOCAL-180.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：管理员在明细下载 CSV 后确认删除。

- 本租户有失败日志查看权限的管理员
- 智能培育系统按本租户授权读取已登记的失败流水和现有原业务关联。

### 处理步骤

1. **LOCAL\-180\-STEP\-01**：有权管理员下载失败明细后，确认移除单条导入失败日志。批次统计、成功客户和任务不变。

### 分支与异常

- **LOCAL\-180\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，越权查询被拒绝。缺少已核实的原业务标识时不拼造关联。。

### 完成后的状态

- 有权管理员下载失败明细后，确认移除单条导入失败日志。批次统计、成功客户和任务不变。

## 本功能明确关联的字段

尚无单功能页面／局部说明明确声明字段，不能从共用模块推定。

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [接入所用业务分类 · FIELD\-206](../field-specs.md#FIELD-206)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [来件标识 · FIELD\-207](../field-specs.md#FIELD-207)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [失败流水及类型 · FIELD\-208](../field-specs.md#FIELD-208)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [失败原因及原业务关联 · FIELD\-209](../field-specs.md#FIELD-209)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [筛选、搜索和分页 · FIELD\-210](../field-specs.md#FIELD-210)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [办理去向 · FIELD\-211](../field-specs.md#FIELD-211)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [在途任务过滤结果 · FIELD\-212](../field-specs.md#FIELD-212)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [同号窗口 · FIELD\-213](../field-specs.md#FIELD-213)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [分配规则 ID 及版本 · FIELD\-214](../field-specs.md#FIELD-214)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [下发及同步结果 · FIELD\-215](../field-specs.md#FIELD-215)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [文件名单、业务分类及分配规则 · FIELD\-216](../field-specs.md#FIELD-216)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [批次列表与二级名单 · FIELD\-217](../field-specs.md#FIELD-217)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [导入失败数量 · FIELD\-218](../field-specs.md#FIELD-218)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [租户标识 · FIELD\-CORE\-01](../field-specs.md#FIELD-CORE-01)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [来源请求标识 · FIELD\-CORE\-02](../field-specs.md#FIELD-CORE-02)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [导入批次编号 · FIELD\-CORE\-03](../field-specs.md#FIELD-CORE-03)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [实际导入文件行 · FIELD\-CORE\-04](../field-specs.md#FIELD-CORE-04)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

## 本功能验收

- **AC\-527**：管理员可在导入失败详情下载 CSV 后确认删除单条导入失败记录；保留不含原内容的删除标记和原批次统计，禁止重现已删明细，不删除成功线索、任务或其他类别失败。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-180。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-180

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
