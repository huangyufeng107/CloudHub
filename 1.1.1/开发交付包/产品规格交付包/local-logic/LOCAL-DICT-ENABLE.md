# LOCAL-DICT-ENABLE 启用接口条目

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [启用业务数据接口条目 · FUNC\-025](../features/FUNC-025.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-025

触发：超管或本租户专用条目ADMIN明确启用目标条目

## 前置条件

- 超管具有全局维护权，或ADMIN在当前企业/租户仅维护本租户专用条目；共享条目只读且其他租户专用不可操作。
- 当前身份、配置版本和目标引用状态可可靠复核。

## 必须遵守的全局规则

- [BR-023](../global-logic.md#BR-023)
- [BR-024](../global-logic.md#BR-024)
- [BR-036](../global-logic.md#BR-036)

## 输入与输出

输入：[FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)、[FIELD-DICT-ENABLED](../field-specs.md#FIELD-DICT-ENABLED)、[FIELD-TENANT-GRANTS](../field-specs.md#FIELD-TENANT-GRANTS)

输出：[FIELD-DICT-ENABLED](../field-specs.md#FIELD-DICT-ENABLED)

## 处理步骤

### LOCAL-DICT-ENABLE-STEP-1

核对目标及权限，保存明确启用目标

读取：FIELD-DICT-ID, FIELD-DICT-ENABLED；写入：FIELD-DICT-ENABLED

规则：BR-023, BR-024, BR-036

### LOCAL-DICT-ENABLE-STEP-2

新使用仍核对租户授权，既有不可用值按恢复规则处理

读取：FIELD-DICT-ID, FIELD-TENANT-GRANTS；写入：无

规则：BR-023, BR-024, BR-036

## 分支与异常

### LOCAL-DICT-ENABLE-BRANCH-1

条件：未授权租户尝试新查询

结果：仍拒绝，不因启用变成全租户可用

涉及字段：FIELD-TENANT-GRANTS

验证：CHECK-129

### LOCAL-DICT-ENABLE-BRANCH-2

条件：已有不可用旧值

结果：保留待核对，不自动有效

涉及字段：FIELD-DICT-ENABLED

验证：CHECK-137

### LOCAL-DICT-ENABLE-ROLE-BRANCH

条件：ADMIN操作共享/其他租户条目或试图变更租户授权

结果：拒绝并保留目标/草稿；共享条目由超管修改，不修改任何租户范围。

涉及字段：FIELD-DICT-ENABLED, FIELD-DICT-ID, FIELD-TENANT-GRANTS

验证：CHECK-156

## 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。
- 租户授权变更仅超管可执行；ADMIN维护不扩大其他租户可用范围。

## 字段定义

- [FIELD-DICT-ENABLED](../field-specs.md#FIELD-DICT-ENABLED)
- [FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)
- [FIELD-TENANT-GRANTS](../field-specs.md#FIELD-TENANT-GRANTS)

## 来源与验证

来源条目：acceptance:AC-129, acceptance:AC-131, acceptance:AC-137, acceptance:AC-156, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-025, features:FUNC-025/boundary/business_rules/0, features:FUNC-025/boundary/business_rules/1, features:FUNC-025/boundary/business_rules/2, features:FUNC-025/boundary/exception_paths/0, pages:PAGE-006, pages:PAGE-006/actions/0, pages:PAGE-006/actions/1, pages:PAGE-006/actions/2, pages:PAGE-006/actions/3, pages:PAGE-006/actions/4, pages:PAGE-006/actions/5, pages:PAGE-006/fields/2, pages:PAGE-006/fields/3, project_facts:CURRENT-FIELD-CATALOG/mappings/0, project_facts:CURRENT-FIELD-CATALOG/mappings/3, project_facts:CURRENT-FIELD-CATALOG/mappings/4, rules:BR-023, rules:BR-024, rules:BR-036, scenarios:SC-008/preconditions/2, scenarios:SC-009/preconditions/2, scenarios:SC-010, scenarios:SC-010/alternate_flows/0, scenarios:SC-010/alternate_flows/0/steps/0, scenarios:SC-010/alternate_flows/1, scenarios:SC-010/alternate_flows/1/steps/0, scenarios:SC-010/alternate_flows/1/steps/1, scenarios:SC-010/main_flow/0, scenarios:SC-010/main_flow/1, scenarios:SC-010/main_flow/2, scenarios:SC-010/main_flow/3, scenarios:SC-010/main_flow/4, scenarios:SC-010/postconditions/0, scenarios:SC-010/postconditions/1, scenarios:SC-010/postconditions/2, scenarios:SC-010/preconditions/0, scenarios:SC-010/preconditions/1, scenarios:SC-010/preconditions/2, scenarios:SC-014/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-012, sequences:SEQ-012/messages/0, sequences:SEQ-012/messages/1, sequences:SEQ-012/messages/10, sequences:SEQ-012/messages/11, sequences:SEQ-012/messages/12, sequences:SEQ-012/messages/13, sequences:SEQ-012/messages/14, sequences:SEQ-012/messages/15, sequences:SEQ-012/messages/2, sequences:SEQ-012/messages/3, sequences:SEQ-012/messages/4, sequences:SEQ-012/messages/5, sequences:SEQ-012/messages/6, sequences:SEQ-012/messages/7, sequences:SEQ-012/messages/8, sequences:SEQ-012/messages/9

验证：CHECK-129, CHECK-131, CHECK-137, CHECK-156

## 实施任务

未声明；请结合范围说明核对。
