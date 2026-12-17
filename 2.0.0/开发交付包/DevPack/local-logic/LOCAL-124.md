# LOCAL-124 查看外呼任务的三个页签

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看外呼任务的三个页签 · FUNC\-124](../features/FUNC-124.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-124

触发：进入查看外呼并切换结果页签

## 前置条件

- 有对应AI模块和页面权限的人员
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：[FIELD-160](../field-specs.md#FIELD-160)、[FIELD-161](../field-specs.md#FIELD-161)、[FIELD-162](../field-specs.md#FIELD-162)、[FIELD-163](../field-specs.md#FIELD-163)、[FIELD-164](../field-specs.md#FIELD-164)、[FIELD-165](../field-specs.md#FIELD-165)

## 处理步骤

### LOCAL-124-STEP-01

AI外呼任务的查看外呼保留数据概览、呼叫名单、任务详情三个页签，围绕准确任务ID及当前授权租户展示既有真实结果或明确空态。

读取：无；写入：无

规则：GR-AI

### LOCAL-124-STEP-02

仅本地场景关联且尚无平台返回时，三个查看外呼页签均保留页面结构，说明本地已关联/平台状态待核，统计用未取得标识、名单用空态、详情显示准确关联；不能空白，也不能填造零统计、供应商详情或名单。

读取：FIELD-160, FIELD-161, FIELD-162, FIELD-163, FIELD-164, FIELD-165；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-124-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-392-AI, CHECK-AC-393-AI, CHECK-AC-394-AI

## 完成后的状态

- AI外呼任务的查看外呼保留数据概览、呼叫名单、任务详情三个页签，围绕准确任务ID及当前授权租户展示既有真实结果或明确空态。 仅本地场景关联且尚无平台返回时，三个查看外呼页签均保留页面结构，说明本地已关联/平台状态待核，统计用未取得标识、名单用空态、详情显示准确关联；不能空白，也不能填造零统计、供应商详情或名单。

## 字段定义

- [FIELD-160](../field-specs.md#FIELD-160)
- [FIELD-161](../field-specs.md#FIELD-161)
- [FIELD-162](../field-specs.md#FIELD-162)
- [FIELD-163](../field-specs.md#FIELD-163)
- [FIELD-164](../field-specs.md#FIELD-164)
- [FIELD-165](../field-specs.md#FIELD-165)

## 来源与验证

来源条目：acceptance:AC-392, acceptance:AC-393, acceptance:AC-394, features:FUNC-124, features:FUNC-124/boundary/business_rules/0, features:FUNC-124/boundary/business_rules/1, features:FUNC-124/boundary/business_rules/2, features:FUNC-124/boundary/exception_paths/0, pages:PAGE-2103, pages:PAGE-2103/fields/0, pages:PAGE-2103/fields/1, pages:PAGE-2103/fields/2, pages:PAGE-2103/fields/3, pages:PAGE-2103/fields/4, pages:PAGE-2103/fields/5, pages:PAGE-2103/source_specs/0/actions/0, pages:PAGE-2103/source_specs/1/actions/0, scenarios:SC-126/alternate_flows/0, scenarios:SC-126/alternate_flows/0/steps/0, scenarios:SC-126/alternate_flows/1, scenarios:SC-126/alternate_flows/1/steps/0, scenarios:SC-126/main_flow/0, scenarios:SC-126/main_flow/1, scenarios:SC-126/main_flow/2, scenarios:SC-126/main_flow/3, scenarios:SC-126/postconditions/0, scenarios:SC-126/preconditions/0, sequences:SEQ-126/messages/0, sequences:SEQ-126/messages/1, sequences:SEQ-126/messages/2, sequences:SEQ-126/messages/3, sequences:SEQ-126/messages/4, sequences:SEQ-126/messages/5, sequences:SEQ-126/messages/6

验证：CHECK-AC-392-AI, CHECK-AC-393-AI, CHECK-AC-394-AI

## 实施任务

未声明；请结合范围说明核对。
