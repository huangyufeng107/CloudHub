# LOCAL-079 查询下发审核申请

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询下发审核申请 · FUNC\-079](../features/FUNC-079.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-079

触发：可按权限查询本租户待审核、已通过与已驳回申请及原任务信息。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-128](../field-specs.md#FIELD-128)、[FIELD-129](../field-specs.md#FIELD-129)

## 处理步骤

### LOCAL-079-STEP-01

可按权限查询本租户待审核、已通过与已驳回申请及原任务信息。

读取：FIELD-128, FIELD-129；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-079-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：无权身份或越租户不能查询。

涉及字段：无

验证：CHECK-AC-313-DELIVERY

## 完成后的状态

- 可按权限查询本租户待审核、已通过与已驳回申请及原任务信息。

## 字段定义

- [FIELD-128](../field-specs.md#FIELD-128)
- [FIELD-129](../field-specs.md#FIELD-129)

## 来源与验证

来源条目：acceptance:AC-313, features:FUNC-079, features:FUNC-079/boundary/business_rules/0, features:FUNC-079/boundary/business_rules/1, features:FUNC-079/boundary/exception_paths/0, pages:PAGE-21015, pages:PAGE-21015/fields/0, pages:PAGE-21015/fields/1, pages:PAGE-21015/source_specs/0/actions/0, scenarios:SC-101/alternate_flows/0, scenarios:SC-101/alternate_flows/0/steps/0, scenarios:SC-101/alternate_flows/1, scenarios:SC-101/alternate_flows/1/steps/0, scenarios:SC-101/main_flow/0, scenarios:SC-101/main_flow/1, scenarios:SC-101/main_flow/2, scenarios:SC-101/main_flow/3, scenarios:SC-101/postconditions/0, scenarios:SC-101/preconditions/0, sequences:SEQ-101/messages/0, sequences:SEQ-101/messages/1, sequences:SEQ-101/messages/2, sequences:SEQ-101/messages/3, sequences:SEQ-101/messages/4, sequences:SEQ-101/messages/5

验证：CHECK-AC-313-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
