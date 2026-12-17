# 设置天网接入适用业务分类 · FUNC\-008

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

按当前租户的分类目录选定二级业务分类，显示完整路径。同一分类支持多套分配规则，共用分类的导入字段。

来源业务域：业务&amp;客户；来源业务模块：客户管理。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md) — 共用页面，另有 11 个功能

## 局部逻辑

- [设置天网接入适用业务分类 · LOCAL\-008](../local-logic/LOCAL-008.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：双方线下商定天网传入字段后，为当前接入设定适用业务分类

- 业务配置人员
- 业务配置人员在智能培育系统内保存接入配置所用的业务分类。

### 处理步骤

1. **LOCAL\-008\-STEP\-01**：使用真实分类目录的一级、二级路径

2. **LOCAL\-008\-STEP\-02**：按二级分类识别适用规则及可配置范围

3. **LOCAL\-008\-STEP\-03**：分类名称或标识与导入字段和来件入口一致

4. **LOCAL\-008\-STEP\-04**：按二级分类定位共用导入配置及可选分配规则

### 分支与异常

- **LOCAL\-008\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。。

### 完成后的状态

- 按当前租户的分类目录选定二级业务分类，显示完整路径。同一分类支持多套分配规则，共用分类的导入字段。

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

- **AC\-018**：同一租户、同一已启用二级业务分类可维护多套分配规则。新建按一级、二级分类级联选择，列表按二级分类过滤。天网和合作方在同一二级分类内共用一套导入字段和校验，包括 R1–R12 的 R 渠道及启用的线索状态字典。 分类只定义本方字段及校验；外部来件字段名按选定分配规则配置。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-008。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-008

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
