# LOCAL-065 登记外部接入应用身份

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [登记外部接入应用身份 · FUNC\-065](../features/FUNC-065.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-065

触发：确认新应用登记

## 前置条件

- 有权租户管理员或超管
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-INTEGRATIONS](../global-logic.md#GR-INTEGRATIONS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-065-STEP-01

沿1.1.0已有外部接入结构登记应用身份、回传配置及授权租户。本租户管理员仅登记本租户独占应用，有权超管按授权登记共享应用。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-065-STEP-02

租户管理员只维护本租户独占外部依赖、智能体关联及外部接入；超管按授予范围维护共享配置。共享行的本租户关联可读且只读，凭据与其他租户资料不对无权人员开放。

读取：无；写入：无

规则：GR-INTEGRATIONS

## 分支与异常

### LOCAL-065-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-266-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS, CHECK-AC-383-INTEGRATIONS, CHECK-AC-395-INTEGRATIONS

## 完成后的状态

- 沿1.1.0已有外部接入结构登记应用身份、回传配置及授权租户。本租户管理员仅登记本租户独占应用，有权超管按授权登记共享应用。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-266, acceptance:AC-267, acceptance:AC-383, acceptance:AC-395, features:FUNC-065, features:FUNC-065/boundary/business_rules/0, features:FUNC-065/boundary/business_rules/1, features:FUNC-065/boundary/exception_paths/0, pages:PAGE-2220/source_specs/0/actions/1, scenarios:SC-120/alternate_flows/0, scenarios:SC-120/alternate_flows/0/steps/0, scenarios:SC-120/main_flow/0, scenarios:SC-120/main_flow/1, scenarios:SC-120/main_flow/2, scenarios:SC-120/main_flow/3, scenarios:SC-120/postconditions/0, scenarios:SC-120/preconditions/0, sequences:SEQ-120/messages/0, sequences:SEQ-120/messages/1, sequences:SEQ-120/messages/2, sequences:SEQ-120/messages/3, sequences:SEQ-120/messages/4, sequences:SEQ-120/messages/5

验证：CHECK-AC-266-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS, CHECK-AC-383-INTEGRATIONS, CHECK-AC-395-INTEGRATIONS

## 实施任务

未声明；请结合范围说明核对。
