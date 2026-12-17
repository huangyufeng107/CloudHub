# LOCAL-005 配置内部账号的作业能力

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [配置内部账号的作业能力 · FUNC\-005](../features/FUNC-005.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-005

触发：设置作业账号能力或开设纯管理账号

## 前置条件

- 有账号配置权限的管理人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：[FIELD-056](../field-specs.md#FIELD-056)、[FIELD-057](../field-specs.md#FIELD-057)、[FIELD-058](../field-specs.md#FIELD-058)、[FIELD-059](../field-specs.md#FIELD-059)、[FIELD-060](../field-specs.md#FIELD-060)、[FIELD-061](../field-specs.md#FIELD-061)、[FIELD-062](../field-specs.md#FIELD-062)、[FIELD-063](../field-specs.md#FIELD-063)

## 处理步骤

### LOCAL-005-STEP-01

作业账号至少选择一项有效能力

读取：无；写入：无

规则：GR-AUTH

### LOCAL-005-STEP-02

核对本租户云呼叫接入事实

读取：无；写入：无

规则：GR-AUTH

### LOCAL-005-STEP-03

纯管理账号按角色取得入口

读取：无；写入：无

规则：GR-AUTH

### LOCAL-005-STEP-04

能力未选或接入不成立时拒绝相应保存或开通

读取：FIELD-056, FIELD-057, FIELD-058, FIELD-059, FIELD-060, FIELD-061, FIELD-062, FIELD-063；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-005-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-011 作业账号未选择任一种作业能力时，系统拒绝保存并提示至少开通一项。

涉及字段：无

验证：CHECK-AC-009-AUTH, CHECK-AC-010-AUTH, CHECK-AC-011-AUTH, CHECK-AC-012-AUTH

### LOCAL-005-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-012 当前租户没有有效 AliCTI 接入时，拒绝启用云呼叫并提示接入条件未满足。

涉及字段：无

验证：CHECK-AC-009-AUTH, CHECK-AC-010-AUTH, CHECK-AC-011-AUTH, CHECK-AC-012-AUTH

## 完成后的状态

- 保存作业账号的 AI 外呼、云呼叫或双开配置，纯管理账号按角色授予管理入口。

## 字段定义

- [FIELD-056](../field-specs.md#FIELD-056)
- [FIELD-057](../field-specs.md#FIELD-057)
- [FIELD-058](../field-specs.md#FIELD-058)
- [FIELD-059](../field-specs.md#FIELD-059)
- [FIELD-060](../field-specs.md#FIELD-060)
- [FIELD-061](../field-specs.md#FIELD-061)
- [FIELD-062](../field-specs.md#FIELD-062)
- [FIELD-063](../field-specs.md#FIELD-063)

## 来源与验证

来源条目：acceptance:AC-009, acceptance:AC-010, acceptance:AC-011, acceptance:AC-012, features:FUNC-005, features:FUNC-005/boundary/business_rules/0, features:FUNC-005/boundary/business_rules/1, features:FUNC-005/boundary/exception_paths/0, features:FUNC-005/boundary/exception_paths/1, pages:PAGE-2003, pages:PAGE-2003/fields/0, pages:PAGE-2003/fields/1, pages:PAGE-2003/fields/2, pages:PAGE-2003/fields/3, pages:PAGE-2003/fields/4, pages:PAGE-2003/fields/5, pages:PAGE-2003/fields/6, pages:PAGE-2003/fields/7, pages:PAGE-2003/source_specs/0/actions/0, scenarios:SC-005/alternate_flows/0, scenarios:SC-005/alternate_flows/0/steps/0, scenarios:SC-005/alternate_flows/1, scenarios:SC-005/alternate_flows/1/steps/0, scenarios:SC-005/alternate_flows/2, scenarios:SC-005/alternate_flows/2/steps/0, scenarios:SC-005/alternate_flows/2/steps/1, scenarios:SC-005/main_flow/0, scenarios:SC-005/main_flow/1, scenarios:SC-005/main_flow/2, scenarios:SC-005/postconditions/0, scenarios:SC-005/preconditions/0, sequences:SEQ-005/messages/0, sequences:SEQ-005/messages/1, sequences:SEQ-005/messages/2, sequences:SEQ-005/messages/3, sequences:SEQ-005/messages/4, sequences:SEQ-005/messages/5, sequences:SEQ-005/messages/6, sequences:SEQ-005/messages/7

验证：CHECK-AC-009-AUTH, CHECK-AC-010-AUTH, CHECK-AC-011-AUTH, CHECK-AC-012-AUTH

## 实施任务

未声明；请结合范围说明核对。
