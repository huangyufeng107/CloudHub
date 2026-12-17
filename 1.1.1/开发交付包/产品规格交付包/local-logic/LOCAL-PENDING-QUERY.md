# LOCAL-PENDING-QUERY 按名称时间次数查询待联系客户

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按条件查询待联系客户 · FUNC\-034](../features/FUNC-034.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-034

触发：本人待联系名单提交查询或重置

## 前置条件

- 当前企业/租户/坐席范围有效，仅查询本人合法待联系业务名单。

## 必须遵守的全局规则

- [BR-044](../global-logic.md#BR-044)

## 输入与输出

输入：[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-PENDING-CUSTOMER-NAME](../field-specs.md#FIELD-PENDING-CUSTOMER-NAME)、[FIELD-PENDING-FOLLOWUP-FROM](../field-specs.md#FIELD-PENDING-FOLLOWUP-FROM)、[FIELD-PENDING-FOLLOWUP-TO](../field-specs.md#FIELD-PENDING-FOLLOWUP-TO)、[FIELD-PENDING-FOLLOWUP-MIN](../field-specs.md#FIELD-PENDING-FOLLOWUP-MIN)、[FIELD-PENDING-FOLLOWUP-MAX](../field-specs.md#FIELD-PENDING-FOLLOWUP-MAX)

输出：[FIELD-PENDING-FOLLOWUP-COUNT](../field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT)、[FIELD-PENDING-LAST-FOLLOWUP-AT](../field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT)

## 处理步骤

### LOCAL-PENDING-QUERY-STEP-1

读取姓名片段、上次跟进时间起止和次数最小最大；验证非负整数及合法时间顺序。

读取：FIELD-CALL-CONTEXT, FIELD-PENDING-CUSTOMER-NAME, FIELD-PENDING-FOLLOWUP-FROM, FIELD-PENDING-FOLLOWUP-TO, FIELD-PENDING-FOLLOWUP-MIN, FIELD-PENDING-FOLLOWUP-MAX, FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT；写入：无

规则：BR-044

### LOCAL-PENDING-QUERY-STEP-2

在当前本人业务名单内按已保存沟通记录callId去重，计数并取最近保存时间；纯拨号/导入/分配不计。

读取：FIELD-CALL-CONTEXT, FIELD-PENDING-CUSTOMER-NAME, FIELD-PENDING-FOLLOWUP-FROM, FIELD-PENDING-FOLLOWUP-TO, FIELD-PENDING-FOLLOWUP-MIN, FIELD-PENDING-FOLLOWUP-MAX, FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT；写入：FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT

规则：BR-044

### LOCAL-PENDING-QUERY-STEP-3

姓名模糊+时间/次数范围组合过滤，端点包含、时间结束包含所选分钟；先筛后按原列表10项分页，合法查询/重置回第一页。

读取：FIELD-CALL-CONTEXT, FIELD-PENDING-CUSTOMER-NAME, FIELD-PENDING-FOLLOWUP-FROM, FIELD-PENDING-FOLLOWUP-TO, FIELD-PENDING-FOLLOWUP-MIN, FIELD-PENDING-FOLLOWUP-MAX, FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT；写入：无

规则：BR-044

## 分支与异常

### LOCAL-PENDING-QUERY-BRANCH-1

条件：范围非法或缺乏当前权限

结果：非法保输入和原结果并定位控件；无权不展示其他租户/坐席数据。

涉及字段：FIELD-CALL-CONTEXT, FIELD-PENDING-CUSTOMER-NAME, FIELD-PENDING-FOLLOWUP-FROM, FIELD-PENDING-FOLLOWUP-TO, FIELD-PENDING-FOLLOWUP-MIN, FIELD-PENDING-FOLLOWUP-MAX, FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT

验证：CHECK-157, CHECK-158

### LOCAL-PENDING-QUERY-BRANCH-2

条件：无匹配或空边界/0次

结果：无匹配显示空态；空边界不限制，0有效；未跟进无时间且次数0，带时间范围时不匹配未跟进项。

涉及字段：FIELD-CALL-CONTEXT, FIELD-PENDING-CUSTOMER-NAME, FIELD-PENDING-FOLLOWUP-FROM, FIELD-PENDING-FOLLOWUP-TO, FIELD-PENDING-FOLLOWUP-MIN, FIELD-PENDING-FOLLOWUP-MAX, FIELD-PENDING-FOLLOWUP-COUNT, FIELD-PENDING-LAST-FOLLOWUP-AT

验证：CHECK-157, CHECK-158

## 完成后的状态

- 返回组合过滤后的分页结果；查询不改客户状态或联系资格。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-PENDING-CUSTOMER-NAME](../field-specs.md#FIELD-PENDING-CUSTOMER-NAME)
- [FIELD-PENDING-FOLLOWUP-FROM](../field-specs.md#FIELD-PENDING-FOLLOWUP-FROM)
- [FIELD-PENDING-FOLLOWUP-TO](../field-specs.md#FIELD-PENDING-FOLLOWUP-TO)
- [FIELD-PENDING-FOLLOWUP-MIN](../field-specs.md#FIELD-PENDING-FOLLOWUP-MIN)
- [FIELD-PENDING-FOLLOWUP-MAX](../field-specs.md#FIELD-PENDING-FOLLOWUP-MAX)
- [FIELD-PENDING-FOLLOWUP-COUNT](../field-specs.md#FIELD-PENDING-FOLLOWUP-COUNT)
- [FIELD-PENDING-LAST-FOLLOWUP-AT](../field-specs.md#FIELD-PENDING-LAST-FOLLOWUP-AT)

## 来源与验证

来源条目：acceptance:AC-157, acceptance:AC-158, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-034, features:FUNC-034/boundary/business_rules/0, features:FUNC-034/boundary/exception_paths/0, pages:PAGE-008/actions/1, pages:PAGE-008/fields/5, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/40, project_facts:CURRENT-FIELD-CATALOG/mappings/41, project_facts:CURRENT-FIELD-CATALOG/mappings/42, project_facts:CURRENT-FIELD-CATALOG/mappings/43, project_facts:CURRENT-FIELD-CATALOG/mappings/44, project_facts:CURRENT-FIELD-CATALOG/mappings/45, project_facts:CURRENT-FIELD-CATALOG/mappings/46, scenarios:SC-017, scenarios:SC-017/alternate_flows/0, scenarios:SC-017/alternate_flows/0/steps/0, scenarios:SC-017/alternate_flows/1, scenarios:SC-017/alternate_flows/1/steps/0, scenarios:SC-017/main_flow/0, scenarios:SC-017/main_flow/1, scenarios:SC-017/main_flow/2, scenarios:SC-017/main_flow/3, scenarios:SC-017/postconditions/0, scenarios:SC-017/preconditions/0, sections:SEC-SCOPE-184, sequences:SEQ-019, sequences:SEQ-019/messages/0, sequences:SEQ-019/messages/1, sequences:SEQ-019/messages/2, sequences:SEQ-019/messages/3, sequences:SEQ-019/messages/4, sequences:SEQ-019/messages/5, sequences:SEQ-019/messages/6, sequences:SEQ-019/messages/7, sequences:SEQ-019/messages/8

验证：CHECK-157, CHECK-158

## 实施任务

未声明；请结合范围说明核对。
