# LOCAL-051 核对结果未知的外部原请求

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [核对结果未知的外部原请求 · FUNC\-051](../features/FUNC-051.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-051

触发：本笔已提交外部下发的结果未知，发起原次结果核对

## 前置条件

- 发送租户有外部交接权限的人员
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-016，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-051-STEP-01

按同一原下发记录及实际目标核对原请求。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-051-STEP-02

有对应受理回执时更新原记录；确认明确失败时由 FUNC-069 登记失败流水；仍未知时原请求维持待核。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-051-STEP-03

区分原业务门店集合、原应用和实际请求层级。证据只能确认到应用时以应用为核对范围。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-051-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-216 结果未知时先核对原请求，未确认失败时保持待核对；明确失败后沿原次请求重试，仍追溯同一下发记录。外部接口受理不替代本系统接收流水或门店实收。

涉及字段：无

验证：CHECK-AC-216-DELIVERY

## 完成后的状态

- 沿原任务、原请求与目标核对外部提交结果，保存核对所得的可验证结论。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-216, features:FUNC-051, features:FUNC-051/boundary/business_rules/0, features:FUNC-051/boundary/business_rules/1, features:FUNC-051/boundary/business_rules/2, features:FUNC-051/boundary/exception_paths/0, pages:PAGE-2227/source_specs/0/actions/1

验证：CHECK-AC-216-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
