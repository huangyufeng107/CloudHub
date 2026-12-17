# LOCAL-006 保存本租户坐席与内部账号绑定

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存本租户坐席与内部账号绑定 · FUNC\-006](../features/FUNC-006.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-006

触发：需要在当前租户为坐席建立作业身份

## 前置条件

- 有坐席配置权限的管理人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-SEAT](../global-logic.md#GR-SEAT)

## 输入与输出

输入：

输出：[FIELD-230](../field-specs.md#FIELD-230)、[FIELD-231](../field-specs.md#FIELD-231)

## 处理步骤

### LOCAL-006-STEP-01

核对有效坐席、有效内部账号及同租户

读取：无；写入：无

规则：GR-SEAT

### LOCAL-006-STEP-02

校验双向一对一

读取：无；写入：无

规则：GR-SEAT

### LOCAL-006-STEP-03

冲突时提示并保留原关系

读取：FIELD-230, FIELD-231；写入：无

规则：GR-SEAT

## 分支与异常

### LOCAL-006-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-014 尝试把已经绑定其他坐席的内部账号再绑定到另一坐席时，提示重复并保留原绑定。

涉及字段：无

验证：CHECK-AC-013-SEAT, CHECK-AC-014-SEAT, CHECK-AC-015-SEAT

### LOCAL-006-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-015 尝试用另一租户的内部账号建立坐席绑定，或使一个坐席同时保有多个有效内部账号关系时，不产生新的冲突绑定。

涉及字段：无

验证：CHECK-AC-013-SEAT, CHECK-AC-014-SEAT, CHECK-AC-015-SEAT

## 完成后的状态

- 按同租户有效关系保存坐席与内部账号双向一对一绑定，对冲突申请保留原绑定。

## 字段定义

- [FIELD-230](../field-specs.md#FIELD-230)
- [FIELD-231](../field-specs.md#FIELD-231)

## 来源与验证

来源条目：acceptance:AC-013, acceptance:AC-014, acceptance:AC-015, features:FUNC-006, features:FUNC-006/boundary/business_rules/0, features:FUNC-006/boundary/exception_paths/0, features:FUNC-006/boundary/exception_paths/1, pages:PAGE-2210, pages:PAGE-2210/fields/0, pages:PAGE-2210/fields/1, pages:PAGE-2210/source_specs/0/actions/0, scenarios:SC-006/alternate_flows/0, scenarios:SC-006/alternate_flows/0/steps/0, scenarios:SC-006/alternate_flows/1, scenarios:SC-006/alternate_flows/1/steps/0, scenarios:SC-006/main_flow/0, scenarios:SC-006/main_flow/1, scenarios:SC-006/main_flow/2, scenarios:SC-006/postconditions/0, scenarios:SC-006/preconditions/0, sequences:SEQ-006/messages/0, sequences:SEQ-006/messages/1, sequences:SEQ-006/messages/2, sequences:SEQ-006/messages/3, sequences:SEQ-006/messages/4

验证：CHECK-AC-013-SEAT, CHECK-AC-014-SEAT, CHECK-AC-015-SEAT

## 实施任务

未声明；请结合范围说明核对。
