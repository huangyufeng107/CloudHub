# LOCAL-022 自动选择本轮人工外呼坐席

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [自动选择本轮人工外呼坐席 · FUNC\-022](../features/FUNC-022.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-022

触发：人工外呼轮次进入选人

## 前置条件

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-022-STEP-01

人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 工作时段内，从本租户当天有有效班次且符合本轮承接资格的坐席中选择。休息日、未排班或班次无法核对的坐席不可分配。当天有有效班次的坐席可离线接收任务，个人班次起止和班中休息时段不作为分配门槛。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-022-STEP-02

按配置顺序逐级读取上一层候选集，取最低当前负载、最少当日接待或最高评分，并列全部保留。最终唯一直接派发，最终并列按轮询。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-022-STEP-03

提交前复核资格，成功时保存各层依据并交原轮工作台。历史模板的在线筛选不执行，保留其余步骤相对顺序及绑定版本。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-022-STEP-04

按当前租户配置的北京时间工作时段判断，默认每天 09:00–20:55，包含截止分钟。 工作时段内，从本租户当天有有效班次且符合本轮承接资格的坐席中选择。休息日、未排班或班次无法核对的坐席不可分配。当天有有效班次的坐席可离线接收任务，个人班次起止和班中休息时段不作为分配门槛。 时段外保留原轮待分配，不扣配额，不到点自动补派。 随机分配是最后一步，在筛选后仍合格的候选中等概率抽选；唯一候选直接分派，未配置随机时保留原轮询。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-022-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-120 时段外保留原轮待分配，不扣配额，不到点自动补派。 无合格候选时保留原轮待分配。分配审核分别显示非工作时间、当天暂无符合条件的坐席排班或工作时间／排班配置待核对。 上班后管理员可复核工作时间、当天排班及承接资格并指派。

涉及字段：无

验证：CHECK-AC-117-QUEUE, CHECK-AC-118-QUEUE, CHECK-AC-119-QUEUE, CHECK-AC-120-QUEUE, CHECK-AC-274-QUEUE, CHECK-AC-528-QUEUE

### LOCAL-022-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：未实际尝试的普通等待继续按现有待分配状态呈现。

涉及字段：无

验证：CHECK-AC-117-QUEUE, CHECK-AC-118-QUEUE, CHECK-AC-119-QUEUE, CHECK-AC-120-QUEUE, CHECK-AC-274-QUEUE, CHECK-AC-528-QUEUE

## 完成后的状态

- 人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 按配置逐级筛选，保存原轮和分配证据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-117, acceptance:AC-118, acceptance:AC-119, acceptance:AC-120, acceptance:AC-274, acceptance:AC-528, features:FUNC-022, features:FUNC-022/boundary/business_rules/0, features:FUNC-022/boundary/business_rules/1, features:FUNC-022/boundary/business_rules/2, features:FUNC-022/boundary/business_rules/3, features:FUNC-022/boundary/business_rules/4, features:FUNC-022/boundary/exception_paths/0, features:FUNC-022/boundary/exception_paths/1

验证：CHECK-AC-117-QUEUE, CHECK-AC-118-QUEUE, CHECK-AC-119-QUEUE, CHECK-AC-120-QUEUE, CHECK-AC-274-QUEUE, CHECK-AC-528-QUEUE

## 实施任务

未声明；请结合范围说明核对。
