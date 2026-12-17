# LOCAL-020 编排本轮 AI 外呼执行

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [编排本轮 AI 外呼执行 · FUNC\-020](../features/FUNC-020.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-020

触发：培育模板命中 AI 外呼动作且已定位本轮对应的 AI 外呼任务

## 前置条件

- 智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-004、API-005，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-020-STEP-01

按所选 AI 外呼任务 ID 关联本轮

读取：无；写入：无

规则：GR-AI

### LOCAL-020-STEP-02

不可用时保留原轮待处理

读取：无；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-020-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-116 目标任务不可用或状态待核时，保留原轮待处理并显示原因，不切换到另一任务。派发失败或排队但未实际执行时记实际状态。尚未接听的预外呼不按已承接处理。

涉及字段：无

验证：CHECK-AC-113-AI, CHECK-AC-116-AI

### LOCAL-020-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：已选目标不可用或状态待核时保留在当前轮待处理，记录目标和原因。

涉及字段：无

验证：CHECK-AC-113-AI, CHECK-AC-116-AI

## 完成后的状态

- 依据命中动作指定的本租户 AI 外呼任务 ID 关联原培育任务及当轮，记录本次能取到的执行事实。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-113, acceptance:AC-116, features:FUNC-020, features:FUNC-020/boundary/business_rules/0, features:FUNC-020/boundary/exception_paths/0, features:FUNC-020/boundary/exception_paths/1

验证：CHECK-AC-113-AI, CHECK-AC-116-AI

## 实施任务

未声明；请结合范围说明核对。
