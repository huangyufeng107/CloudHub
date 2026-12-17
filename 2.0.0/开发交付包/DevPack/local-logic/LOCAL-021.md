# LOCAL-021 接听并确认本轮预外呼承接

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [接听并确认本轮预外呼承接 · FUNC\-021](../features/FUNC-021.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-021

触发：本次预外呼已到达坐席，坐席实际接听时核对承接事实

## 前置条件

- 本轮实际接听的坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-006，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-021-STEP-01

按所选预外呼任务 ID 关联本轮

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-021-STEP-02

实际接听后确认承接

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-021-STEP-03

不可用时保留原轮待处理

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-021-STEP-04

预外呼只有当前接听并取得承接事实才进入本人跟进中，未接听不形成已承接任务；挂断进入原任务原轮的已跟进回访，预外呼模式不显示待跟进入口。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-021-STEP-05

同一通已关联到原任务、原轮次的预外呼结果回调中，ivrId（有效非零 ID）或 ivrName（去空白后非空）任一有值即为已转 AI；回调明确给了导航字段但无值为否，未有可核对回调为待确认。任务配置和独立话单查询不作为确认依据。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-021-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-116 目标任务不可用或状态待核时，保留原轮待处理并显示原因，不切换到另一任务。派发失败或排队但未实际执行时记实际状态。尚未接听的预外呼不按已承接处理。

涉及字段：无

验证：CHECK-AC-114-QUEUE, CHECK-AC-116-QUEUE, CHECK-AC-287-QUEUE, CHECK-AC-549-QUEUE

### LOCAL-021-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：已选目标不可用或状态待核时保留在当前轮待处理，记录目标和原因。

涉及字段：无

验证：CHECK-AC-114-QUEUE, CHECK-AC-116-QUEUE, CHECK-AC-287-QUEUE, CHECK-AC-549-QUEUE

## 完成后的状态

- 正常预外呼确认实际承接；已转 AI 保存源回调事实并保留任务、轮次与计划。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-114, acceptance:AC-116, acceptance:AC-287, acceptance:AC-549, features:FUNC-021, features:FUNC-021/boundary/business_rules/0, features:FUNC-021/boundary/business_rules/1, features:FUNC-021/boundary/business_rules/2, features:FUNC-021/boundary/business_rules/3, features:FUNC-021/boundary/exception_paths/0, features:FUNC-021/boundary/exception_paths/1, pages:PAGE-2202/source_specs/1/actions/0

验证：CHECK-AC-114-QUEUE, CHECK-AC-116-QUEUE, CHECK-AC-287-QUEUE, CHECK-AC-549-QUEUE

## 实施任务

未声明；请结合范围说明核对。
