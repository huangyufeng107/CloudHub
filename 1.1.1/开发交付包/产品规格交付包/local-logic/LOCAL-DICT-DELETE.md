# LOCAL-DICT-DELETE 确认删除未使用接口条目

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [删除未使用取数接口字典条目 · FUNC\-031](../features/FUNC-031.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-031

触发：超管或本租户专用条目ADMIN确认删除无使用引用的目标条目

## 前置条件

- 超管具有全局维护权，或ADMIN在当前企业/租户仅维护本租户专用条目；共享条目只读且其他租户专用不可操作。
- 当前身份、配置版本和目标引用状态可可靠复核。

## 必须遵守的全局规则

- [BR-024](../global-logic.md#BR-024)
- [BR-039](../global-logic.md#BR-039)
- [BR-040](../global-logic.md#BR-040)
- [BR-041](../global-logic.md#BR-041)

## 输入与输出

输入：[FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)、[FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)、[FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)、[FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)、[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)

输出：[FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)

## 处理步骤

### LOCAL-DICT-DELETE-STEP-1

只读核对实际字段/归档/业务和未完通话来源引用，列具体位置

读取：FIELD-DICT-ID, FIELD-DEFINITION, FIELD-CATEGORY-ARCHIVE, FIELD-CALL-CONTEXT；写入：无

规则：BR-024, BR-039, BR-040, BR-041

### LOCAL-DICT-DELETE-STEP-2

确认后重查权限、目标/配置版本及使用状态，未知时不删除

读取：FIELD-DICT-ID；写入：无

规则：BR-024, BR-039, BR-040, BR-041

### LOCAL-DICT-DELETE-STEP-3

仅移除未用目标，异常不报成功且只回滚自有写入，刷新不补默认

读取：FIELD-DICT-ID；写入：FIELD-DICT-ID

规则：BR-024, BR-039, BR-040, BR-041

## 分支与异常

### LOCAL-DICT-DELETE-BRANCH-1

条件：有配置/归档/业务或本通保留来源

结果：阻止物理删除并列租户、字段、记录/通话位置，不级联

涉及字段：FIELD-DEFINITION, FIELD-CATEGORY-ARCHIVE, FIELD-CALL-CONTEXT

验证：CHECK-140

### LOCAL-DICT-DELETE-BRANCH-2

条件：确认期间新增引用/权限版本变化/读取或写入异常

结果：保留目标与草稿，不覆盖外部新写

涉及字段：FIELD-DICT-ID

验证：CHECK-141, CHECK-REFERENCE-RACE

### LOCAL-DICT-DELETE-BRANCH-3

条件：未用默认条目明确删除

结果：可删除；fresh不生悬空默认引用，停用/撤权/读坏不当删除

涉及字段：FIELD-DICT-ID

验证：CHECK-142, CHECK-EMPTY-CATALOG

### LOCAL-DICT-DELETE-ROLE-BRANCH

条件：ADMIN操作共享/其他租户条目或试图变更租户授权

结果：拒绝并保留目标/草稿；共享条目由超管修改，不修改任何租户范围。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CAPABILITY, FIELD-CATEGORY-ARCHIVE, FIELD-DEFINITION, FIELD-DICT-ID

验证：CHECK-156

## 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。
- 租户授权变更仅超管可执行；ADMIN维护不扩大其他租户可用范围。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CAPABILITY](../field-specs.md#FIELD-CAPABILITY)
- [FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)
- [FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)
- [FIELD-DICT-ID](../field-specs.md#FIELD-DICT-ID)

## 来源与验证

来源条目：acceptance:AC-139, acceptance:AC-140, acceptance:AC-141, acceptance:AC-142, acceptance:AC-156, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-031, features:FUNC-031/boundary/business_rules/0, features:FUNC-031/boundary/business_rules/1, features:FUNC-031/boundary/business_rules/2, features:FUNC-031/boundary/exception_paths/0, pages:PAGE-006, pages:PAGE-006/actions/0, pages:PAGE-006/actions/1, pages:PAGE-006/actions/2, pages:PAGE-006/actions/3, pages:PAGE-006/actions/4, pages:PAGE-006/actions/5, pages:PAGE-006/fields/1, project_facts:CURRENT-FIELD-CATALOG/mappings/0, project_facts:CURRENT-FIELD-CATALOG/mappings/15, project_facts:CURRENT-FIELD-CATALOG/mappings/2, project_facts:CURRENT-FIELD-CATALOG/mappings/21, project_facts:CURRENT-FIELD-CATALOG/mappings/22, rules:BR-024, rules:BR-039, rules:BR-040, rules:BR-041, scenarios:SC-008/preconditions/2, scenarios:SC-009/preconditions/2, scenarios:SC-010/preconditions/2, scenarios:SC-014, scenarios:SC-014/alternate_flows/0, scenarios:SC-014/alternate_flows/0/steps/0, scenarios:SC-014/alternate_flows/1, scenarios:SC-014/alternate_flows/1/steps/0, scenarios:SC-014/alternate_flows/2, scenarios:SC-014/alternate_flows/2/steps/0, scenarios:SC-014/main_flow/0, scenarios:SC-014/main_flow/1, scenarios:SC-014/main_flow/2, scenarios:SC-014/main_flow/3, scenarios:SC-014/main_flow/4, scenarios:SC-014/postconditions/0, scenarios:SC-014/postconditions/1, scenarios:SC-014/preconditions/0, scenarios:SC-014/preconditions/1, scenarios:SC-014/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-016, sequences:SEQ-016/messages/0, sequences:SEQ-016/messages/1, sequences:SEQ-016/messages/10, sequences:SEQ-016/messages/11, sequences:SEQ-016/messages/12, sequences:SEQ-016/messages/13, sequences:SEQ-016/messages/14, sequences:SEQ-016/messages/2, sequences:SEQ-016/messages/3, sequences:SEQ-016/messages/4, sequences:SEQ-016/messages/5, sequences:SEQ-016/messages/6, sequences:SEQ-016/messages/7, sequences:SEQ-016/messages/8, sequences:SEQ-016/messages/9

验证：CHECK-139, CHECK-140, CHECK-141, CHECK-142, CHECK-156

## 实施任务

未声明；请结合范围说明核对。
