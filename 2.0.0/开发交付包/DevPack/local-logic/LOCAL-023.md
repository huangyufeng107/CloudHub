# LOCAL-023 发起本轮人工外呼

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [发起本轮人工外呼 · FUNC\-023](../features/FUNC-023.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-023

触发：坐席从有权办理的人工外呼轮次发起拨打

## 前置条件

- 本轮实际承接的坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-007、API-008，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-023-STEP-01

发起已承接的当前轮外呼

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-023-STEP-02

记录已取得的执行、排队或失败事实

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-023-STEP-03

人工首拨及重拨均沿本人仍有权办理的有效任务发起，号码以任务为准；无任务、错误坐席和租户、非人工模式、当前已有未办结通话及其他资格不符时不能发起。全局电话条不再提供临时拨号，旧名单同样复核任务和号码。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-023-STEP-04

人工拨号请求和实际拨出分记，首拨未实际拨出仍待跟进；确认拨出后进入跟进中并开始计时，挂断或确定结束后冻结时长并进入已跟进。原轮未接听可重拨；取消未实际执行的重拨仍留原未接听事实和待提交草稿。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-023-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-116 派发失败或排队但尚未实际执行时，记录该次执行状态。

涉及字段：无

验证：CHECK-AC-115-QUEUE, CHECK-AC-116-QUEUE, CHECK-AC-283-QUEUE, CHECK-AC-284-QUEUE

## 完成后的状态

- 坐席按本人有效任务的原号码发起或重拨，按实际拨出和挂断证据记录原次呼叫。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-115, acceptance:AC-116, acceptance:AC-283, acceptance:AC-284, features:FUNC-023, features:FUNC-023/boundary/business_rules/0, features:FUNC-023/boundary/business_rules/1, features:FUNC-023/boundary/business_rules/2, features:FUNC-023/boundary/exception_paths/0, pages:PAGE-2202/source_specs/1/actions/1

验证：CHECK-AC-115-QUEUE, CHECK-AC-116-QUEUE, CHECK-AC-283-QUEUE, CHECK-AC-284-QUEUE

## 实施任务

未声明；请结合范围说明核对。
