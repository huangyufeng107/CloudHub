# LOCAL-DICT-EDIT 编辑名称及未引用能力

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [编辑取数接口条目 · FUNC\-024](../features/FUNC-024.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-024

触发：超管编辑统一条目，或ADMIN编辑本租户专用条目并提交

## 前置条件

- 超管具有全局维护权，或ADMIN在当前企业/租户仅维护本租户专用条目；共享条目只读且其他租户专用不可操作。
- 当前身份、配置版本和目标引用状态可可靠复核。

## 必须遵守的全局规则

- [BR-023](../global-logic.md#BR-023)
- [BR-024](../global-logic.md#BR-024)
- [BR-034](../global-logic.md#BR-034)
- [BR-039](../global-logic.md#BR-039)

## 输入与输出

输入：[FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)、[FIELD-DICT-NAME](../field-specs.md#FIELD-DICT-NAME)、[FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)

输出：[FIELD-DICT-NAME](../field-specs.md#FIELD-DICT-NAME)、[FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)

## 处理步骤

### LOCAL-DICT-EDIT-STEP-1

读取目标、当前名称和实际/保留引用；区分能力可改、已引用锁定、无法核对锁定

读取：FIELD-DICT-ID, FIELD-DICT-NAME, FIELD-CAPABILITY；写入：无

规则：BR-023, BR-024, BR-034, BR-039

### LOCAL-DICT-EDIT-STEP-2

用户提交后重查名称规则、权限、目标版本及使用状态

读取：FIELD-DICT-ID, FIELD-DICT-NAME, FIELD-CAPABILITY；写入：无

规则：BR-023, BR-024, BR-034, BR-039

### LOCAL-DICT-EDIT-STEP-3

无引用才替换能力并保持ID，完成存储核对；异常仅撤销本次自有写入

读取：FIELD-DICT-ID, FIELD-CAPABILITY；写入：FIELD-DICT-NAME, FIELD-CAPABILITY

规则：BR-023, BR-024, BR-034, BR-039

## 分支与异常

### LOCAL-DICT-EDIT-BRANCH-1

条件：当前无实际及保留引用

结果：能力允许修改，名称仍按全局规则

涉及字段：FIELD-DICT-ID, FIELD-CAPABILITY

验证：CHECK-128, CHECK-IMPLICIT-REFERENCE

### LOCAL-DICT-EDIT-BRANCH-2

条件：已有引用或无法完整核对

结果：能力固定，名称仍可按原权限编辑；换来源须新建条目再调字段引用

涉及字段：FIELD-CAPABILITY

验证：CHECK-128, CHECK-131

### LOCAL-DICT-EDIT-BRANCH-3

条件：打开后新增引用、身份/版本或存储变化

结果：拒绝过期替换且保留输入与原配置，不覆盖外部新写

涉及字段：FIELD-DICT-ID, FIELD-DICT-NAME, FIELD-CAPABILITY

验证：CHECK-REFERENCE-RACE

### LOCAL-DICT-EDIT-ROLE-BRANCH

条件：ADMIN操作共享/其他租户条目或试图变更租户授权

结果：拒绝并保留目标/草稿；共享条目由超管修改，不修改任何租户范围。

涉及字段：FIELD-CAPABILITY, FIELD-DICT-ID, FIELD-DICT-NAME

验证：CHECK-156

## 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。
- 租户授权变更仅超管可执行；ADMIN维护不扩大其他租户可用范围。

## 字段定义

- [FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)
- [FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)
- [FIELD-DICT-NAME](../field-specs.md#FIELD-DICT-NAME)

## 来源与验证

来源条目：acceptance:AC-128, acceptance:AC-131, acceptance:AC-156, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-024, features:FUNC-024/boundary/business_rules/0, features:FUNC-024/boundary/business_rules/1, features:FUNC-024/boundary/business_rules/2, features:FUNC-024/boundary/exception_paths/0, features:FUNC-024/boundary/exception_paths/1, features:FUNC-024/boundary/exception_paths/2, features:FUNC-024/boundary/exception_paths/3, pages:PAGE-006, pages:PAGE-006/actions/0, pages:PAGE-006/actions/1, pages:PAGE-006/actions/2, pages:PAGE-006/actions/3, pages:PAGE-006/actions/4, pages:PAGE-006/actions/5, pages:PAGE-006/fields/0, pages:PAGE-006/fields/1, project_facts:CURRENT-FIELD-CATALOG/mappings/0, project_facts:CURRENT-FIELD-CATALOG/mappings/1, project_facts:CURRENT-FIELD-CATALOG/mappings/2, rules:BR-023, rules:BR-024, rules:BR-034, rules:BR-039, scenarios:SC-008/preconditions/2, scenarios:SC-009, scenarios:SC-009/alternate_flows/0, scenarios:SC-009/alternate_flows/0/steps/0, scenarios:SC-009/alternate_flows/1, scenarios:SC-009/alternate_flows/1/steps/0, scenarios:SC-009/alternate_flows/1/steps/1, scenarios:SC-009/main_flow/0, scenarios:SC-009/main_flow/1, scenarios:SC-009/main_flow/2, scenarios:SC-009/main_flow/3, scenarios:SC-009/main_flow/4, scenarios:SC-009/postconditions/0, scenarios:SC-009/postconditions/1, scenarios:SC-009/postconditions/2, scenarios:SC-009/postconditions/3, scenarios:SC-009/preconditions/0, scenarios:SC-009/preconditions/1, scenarios:SC-009/preconditions/2, scenarios:SC-010/preconditions/2, scenarios:SC-014/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-011, sequences:SEQ-011/messages/0, sequences:SEQ-011/messages/1, sequences:SEQ-011/messages/10, sequences:SEQ-011/messages/11, sequences:SEQ-011/messages/12, sequences:SEQ-011/messages/2, sequences:SEQ-011/messages/3, sequences:SEQ-011/messages/4, sequences:SEQ-011/messages/5, sequences:SEQ-011/messages/6, sequences:SEQ-011/messages/7, sequences:SEQ-011/messages/8, sequences:SEQ-011/messages/9

验证：CHECK-128, CHECK-131, CHECK-REFERENCE-RACE, CHECK-IMPLICIT-REFERENCE, CHECK-156

## 实施任务

未声明；请结合范围说明核对。
