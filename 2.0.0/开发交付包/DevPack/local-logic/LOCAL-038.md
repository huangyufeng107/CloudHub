# LOCAL-038 自动生成并保存当次通话分析结果

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [自动生成并保存当次通话分析结果 · FUNC\-038](../features/FUNC-038.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-038

触发：培育任务生成通话记录

## 前置条件

- 智能培育系统
- 智能培育系统负责自动触发、租户内数据汇总、外部调用、保存和结果展示。分析处理由外部智能体完成，标签生成及与小结的处理由外部系统负责。API-014 按 G2 使用逻辑接口和模拟结果。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：[FIELD-041](../field-specs.md#FIELD-041)、[FIELD-042](../field-specs.md#FIELD-042)、[FIELD-043](../field-specs.md#FIELD-043)、[FIELD-044](../field-specs.md#FIELD-044)

## 处理步骤

### LOCAL-038-STEP-01

通话记录生成后，使用任务所属租户的通话分析专用智能体 ID 自动发起

读取：无；写入：无

规则：GR-FILL

### LOCAL-038-STEP-02

汇总当前培育任务的通话记录，以及在任务所属租户内按客户手机号匹配的历史通话标签、小结和填单信息

读取：无；写入：无

规则：GR-FILL

### LOCAL-038-STEP-03

保存可用结果，在当前任务的对应通话记录中按授权展示

读取：FIELD-041, FIELD-042, FIELD-043, FIELD-044；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-038-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：通话分析关联未配置时直接显示缺省值，人工可继续办理。

涉及字段：无

验证：CHECK-AC-228-FILL

### LOCAL-038-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：智能体调用超时或结果不可用时显示缺省值，人工可继续办理。

涉及字段：无

验证：CHECK-AC-228-FILL

## 完成后的状态

- 有效分析结果已保存，可在培育任务的对应通话记录中展示。
- 在当前通话记录上下文取得并保留分析结果。

## 字段定义

- [FIELD-041](../field-specs.md#FIELD-041)
- [FIELD-042](../field-specs.md#FIELD-042)
- [FIELD-043](../field-specs.md#FIELD-043)
- [FIELD-044](../field-specs.md#FIELD-044)

## 来源与验证

来源条目：acceptance:AC-228, features:FUNC-038, features:FUNC-038/boundary/business_rules/0, features:FUNC-038/boundary/business_rules/1, features:FUNC-038/boundary/business_rules/2, features:FUNC-038/boundary/exception_paths/0, features:FUNC-038/boundary/exception_paths/1, interfaces:API-014/request_fields/0, interfaces:API-014/request_fields/1, interfaces:API-014/request_fields/2, interfaces:API-014/response_fields/0, scenarios:SC-037/alternate_flows/0, scenarios:SC-037/alternate_flows/0/steps/0, scenarios:SC-037/alternate_flows/1, scenarios:SC-037/alternate_flows/1/steps/0, scenarios:SC-037/alternate_flows/2, scenarios:SC-037/alternate_flows/2/steps/0, scenarios:SC-037/main_flow/0, scenarios:SC-037/main_flow/1, scenarios:SC-037/main_flow/2, scenarios:SC-037/main_flow/3, scenarios:SC-037/main_flow/4, scenarios:SC-037/main_flow/5, scenarios:SC-037/postconditions/0, scenarios:SC-037/preconditions/0, sequences:SEQ-037/messages/0, sequences:SEQ-037/messages/1, sequences:SEQ-037/messages/2, sequences:SEQ-037/messages/3, sequences:SEQ-037/messages/4, sequences:SEQ-037/messages/5, sequences:SEQ-037/messages/6, sequences:SEQ-037/messages/7, sequences:SEQ-037/messages/8

验证：CHECK-AC-228-FILL

## 实施任务

未声明；请结合范围说明核对。
