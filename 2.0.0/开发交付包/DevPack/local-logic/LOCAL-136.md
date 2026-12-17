# LOCAL-136 重新提交已完成申诉审核

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [重新提交已完成申诉审核 · FUNC\-136](../features/FUNC-136.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-136

触发：有权人员发起重新提交申诉审核

## 前置条件

- 本租户管理员
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-136-STEP-01

本租户管理员可对已完成审核的申诉显式重新提交审核，填写本次逐项意见和回复形成新审核中草稿；新审批前保持旧生效结论及分数，审批完成后保留前次回复、逐项结论、审批人与时间作为历史，不覆盖历史。

读取：无；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-136-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、账号租户变化或当前版本失效时不交付/写入错误范围的结果。

涉及字段：无

验证：CHECK-AC-406-QA

## 完成后的状态

- 本租户管理员可对已完成审核的申诉显式重新提交审核，填写本次逐项意见和回复形成新审核中草稿；新审批前保持旧生效结论及分数，审批完成后保留前次回复、逐项结论、审批人与时间作为历史，不覆盖历史。；失败保留原有效数据并反馈可核对状态。
- 本租户管理员可对已完成审核的申诉显式重新提交审核，填写本次逐项意见和回复形成新审核中草稿；新审批前保持旧生效结论及分数，审批完成后保留前次回复、逐项结论、审批人与时间作为历史，不覆盖历史。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-406, features:FUNC-136, features:FUNC-136/boundary/business_rules/0, features:FUNC-136/boundary/business_rules/1, features:FUNC-136/boundary/business_rules/2, features:FUNC-136/boundary/exception_paths/0, pages:PAGE-21018/source_specs/0/actions/4, scenarios:SC-128/alternate_flows/0, scenarios:SC-128/alternate_flows/0/steps/0, scenarios:SC-128/main_flow/0, scenarios:SC-128/main_flow/1, scenarios:SC-128/main_flow/2, scenarios:SC-128/main_flow/3, scenarios:SC-128/postconditions/0, scenarios:SC-128/preconditions/0, sequences:SEQ-128/messages/0, sequences:SEQ-128/messages/1, sequences:SEQ-128/messages/2, sequences:SEQ-128/messages/3, sequences:SEQ-128/messages/4

验证：CHECK-AC-406-QA

## 实施任务

未声明；请结合范围说明核对。
