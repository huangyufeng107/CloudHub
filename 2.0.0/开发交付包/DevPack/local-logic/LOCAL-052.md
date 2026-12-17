# LOCAL-052 沿原次重试明确失败的外部下发

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [沿原次重试明确失败的外部下发 · FUNC\-052](../features/FUNC-052.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-052

触发：原外部请求明确失败，且相应本方失败流水已登记，有权人员从原次记录发起重试。

## 前置条件

- 发送租户有外部交接权限的人员
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-016，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-052-STEP-01

核对明确失败的原次回执和对应本方失败流水。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-052-STEP-02

沿原请求、实际目标和同一下发记录重试，区分本次尝试。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-052-STEP-03

再次明确失败由 FUNC-069 登记独立流水，重复回执复用对应尝试原流水。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-052-STEP-04

同一目标的重复提交或回包沿原请求处理。未知结果先核原请求，已确认成功的目标不重复发送。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-052-STEP-05

接收方只提供应用级状态时，不能擅自按门店明细生成重试请求。具体重试粒度及接口键待合同联调。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-052-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：原次未知时走 FUNC-051 核对。已确认失败但流水未写入时保留失败凭据，补记成功后方可重试。

涉及字段：无

验证：CHECK-AC-216-DELIVERY

### LOCAL-052-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：重试仍未知时保留同一原请求待核。

涉及字段：无

验证：CHECK-AC-216-DELIVERY

## 完成后的状态

- 在原外部请求可识别且符合重试条件时，按可核实的失败范围重试并保存该次尝试。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-216, features:FUNC-052, features:FUNC-052/boundary/business_rules/0, features:FUNC-052/boundary/business_rules/1, features:FUNC-052/boundary/business_rules/2, features:FUNC-052/boundary/exception_paths/0, features:FUNC-052/boundary/exception_paths/1, pages:PAGE-2227/source_specs/0/actions/2

验证：CHECK-AC-216-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
