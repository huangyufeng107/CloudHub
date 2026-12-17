# LOCAL-035 提醒本轮企微超期未跟进

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提醒本轮企微超期未跟进 · FUNC\-035](../features/FUNC-035.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-035

触发：本轮推送已确认成功且仍在进行。按首次成功时间或最近一次有效新进展的系统收到时间检查

## 前置条件

- 智能培育系统，当前轮承接坐席接收提醒
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-035-STEP-01

首次成功才启用本轮计时，有效新进展清除本段异常并从系统收到时间重算。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-035-STEP-02

连续满 7 天及以内无提醒。严格超过 7 天时先核对本段记录，再登记并向当前承接坐席展示。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-035-STEP-03

有效完成关闭本轮计时和提醒，错轮或无效及重复进展不重算。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-035-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-139 未成功推送前不计时。无效、无法归入本轮或重复的回包均不重算。连续超时的同一段只提醒一次，反复检查或打开工作台不重复登记。

涉及字段：无

验证：CHECK-AC-137-QUEUE, CHECK-AC-138-QUEUE, CHECK-AC-139-QUEUE, CHECK-AC-140-QUEUE

### LOCAL-035-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-140 有效进展清除当前超时标记，从收到进展重算，在下一独立连续超时段可再提醒。有效完成回包关闭该轮提醒并进入下发优先判定。

涉及字段：无

验证：CHECK-AC-137-QUEUE, CHECK-AC-138-QUEUE, CHECK-AC-139-QUEUE, CHECK-AC-140-QUEUE

## 完成后的状态

- 企微轮从首次成功推送起计时，进行中有新有效进展时重算。连续超过 7 天后先核对该时段的提醒记录，再向当前承接坐席提醒一次。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-137, acceptance:AC-138, acceptance:AC-139, acceptance:AC-140, features:FUNC-035, features:FUNC-035/boundary/business_rules/0, features:FUNC-035/boundary/business_rules/1, features:FUNC-035/boundary/business_rules/2, features:FUNC-035/boundary/exception_paths/0, features:FUNC-035/boundary/exception_paths/1, pages:PAGE-2202/source_specs/0/actions/6

验证：CHECK-AC-137-QUEUE, CHECK-AC-138-QUEUE, CHECK-AC-139-QUEUE, CHECK-AC-140-QUEUE

## 实施任务

未声明；请结合范围说明核对。
