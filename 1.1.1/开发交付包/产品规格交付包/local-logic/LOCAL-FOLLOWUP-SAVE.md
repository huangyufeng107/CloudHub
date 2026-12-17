# LOCAL-FOLLOWUP-SAVE 按本通模式保存跟进及两项处理结果

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](../features/FUNC-030.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-030

触发：客服在通话结束后提交保存

## 前置条件

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

## 必须遵守的全局规则

- [BR-024](../global-logic.md#BR-024)
- [BR-027](../global-logic.md#BR-027)
- [BR-032](../global-logic.md#BR-032)
- [BR-033](../global-logic.md#BR-033)
- [BR-037](../global-logic.md#BR-037)
- [BR-042](../global-logic.md#BR-042)

## 输入与输出

输入：[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)、[FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)、[FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE)、[FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)、[FIELD-IMPORTED-INTENTION](../field-specs.md#FIELD-IMPORTED-INTENTION)、[FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)、[FIELD-PARAMETER-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)、[FIELD-HANDLING-RESULT](../field-specs.md#FIELD-HANDLING-RESULT)

输出：[FIELD-SAVED-BUSINESS-SNAPSHOT](../field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)

## 处理步骤

### LOCAL-FOLLOWUP-SAVE-STEP-1

读取开始时整版表单，含字段选择模式及完整参数列表；新配置下一通生效，实时权限/来源资格仍复核。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT；写入：FIELD-SAVED-BUSINESS-SNAPSHOT

规则：BR-024, BR-027, BR-032, BR-033, BR-037, BR-042

### LOCAL-FOLLOWUP-SAVE-STEP-2

处理结果仅待继续跟进、已完成；原未接通独立必填规则保持。已填接口按模式逐项校验，原门店文本独立，导入原始信息保留。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT；写入：FIELD-SAVED-BUSINESS-SNAPSHOT

规则：BR-024, BR-027, BR-032, BR-033, BR-037, BR-042

### LOCAL-FOLLOWUP-SAVE-STEP-3

保存本通code/name、必要来源属性、模式和业务字段快照；单选对象/多选数组，保存失败保留草稿供重试，不承诺新增跨设备恢复。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT；写入：FIELD-SAVED-BUSINESS-SNAPSHOT

规则：BR-024, BR-027, BR-032, BR-033, BR-037, BR-042

### LOCAL-FOLLOWUP-SAVE-STEP-4

两结果均可完成本次话后保存；待继续跟进保留后续待联系资格，已完成才结束客户跟进并按既有条件触发DCC完成回传。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT；写入：FIELD-SAVED-BUSINESS-SNAPSHOT

规则：BR-024, BR-027, BR-032, BR-033, BR-037, BR-042

## 分支与异常

### LOCAL-FOLLOWUP-SAVE-BRANCH-1

条件：必填缺失、值未确认或来源不可用

结果：定位并保留输入；选填可由客服明确清除后再保存。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT

验证：CHECK-138, CHECK-119, CHECK-120, CHECK-121, CHECK-132, CHECK-133, CHECK-135, CHECK-150, CHECK-DRAFT-RESULT, CHECK-114, CHECK-116, CHECK-123, CHECK-151, CHECK-155

### LOCAL-FOLLOWUP-SAVE-BRANCH-2

条件：保存失败或并发/阶段变化

结果：不宣称完成，保留输入并沿原重试/防重复规则处理。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT

验证：CHECK-138, CHECK-119, CHECK-120, CHECK-121, CHECK-132, CHECK-133, CHECK-135, CHECK-150, CHECK-DRAFT-RESULT, CHECK-114, CHECK-116, CHECK-123, CHECK-151, CHECK-155

### LOCAL-FOLLOWUP-SAVE-BRANCH-3

条件：待继续跟进或已完成

结果：按已保存结果分开处理名单及DCC语义；不把结果枚举当processingStatus。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-CATEGORY-ARCHIVE, FIELD-IMPORTED-INTENTION, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS, FIELD-HANDLING-RESULT

验证：CHECK-138, CHECK-119, CHECK-120, CHECK-121, CHECK-132, CHECK-133, CHECK-135, CHECK-150, CHECK-DRAFT-RESULT, CHECK-114, CHECK-116, CHECK-123, CHECK-151, CHECK-155

## 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)
- [FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)
- [FIELD-IMPORTED-INTENTION](../field-specs.md#FIELD-IMPORTED-INTENTION)
- [FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)
- [FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE)
- [FIELD-SAVED-BUSINESS-SNAPSHOT](../field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)
- [FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)
- [FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)
- [FIELD-PARAMETER-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)
- [FIELD-HANDLING-RESULT](../field-specs.md#FIELD-HANDLING-RESULT)

## 来源与验证

来源条目：acceptance:AC-114, acceptance:AC-116, acceptance:AC-119, acceptance:AC-120, acceptance:AC-121, acceptance:AC-123, acceptance:AC-132, acceptance:AC-133, acceptance:AC-135, acceptance:AC-138, acceptance:AC-150, acceptance:AC-152, acceptance:AC-155, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-030, features:FUNC-030/boundary/business_rules/0, features:FUNC-030/boundary/business_rules/1, features:FUNC-030/boundary/business_rules/10, features:FUNC-030/boundary/business_rules/11, features:FUNC-030/boundary/business_rules/2, features:FUNC-030/boundary/business_rules/3, features:FUNC-030/boundary/business_rules/4, features:FUNC-030/boundary/business_rules/5, features:FUNC-030/boundary/business_rules/6, features:FUNC-030/boundary/business_rules/7, features:FUNC-030/boundary/business_rules/8, features:FUNC-030/boundary/business_rules/9, features:FUNC-030/boundary/exception_paths/0, features:FUNC-030/boundary/exception_paths/1, features:FUNC-030/boundary/exception_paths/2, features:FUNC-030/boundary/exception_paths/3, interfaces:API-015, interfaces:API-015/request_fields/2, interfaces:API-015/request_fields/3, interfaces:API-015/response_fields/0, interfaces:API-015/response_fields/1, interfaces:API-015/response_fields/2, interfaces:API-015/response_fields/3, interfaces:API-018, pages:PAGE-007/fields/1, pages:PAGE-007/fields/12, pages:PAGE-007/fields/2, pages:PAGE-008, pages:PAGE-008/actions/0, pages:PAGE-008/actions/1, pages:PAGE-008/fields/0, pages:PAGE-008/fields/1, pages:PAGE-008/fields/2, pages:PAGE-008/fields/3, pages:PAGE-008/fields/4, pages:PAGE-009/fields/0, pages:PAGE-009/fields/1, pages:PAGE-009/fields/2, pages:PAGE-009/fields/3, pages:PAGE-010/fields/0, pages:PAGE-010/fields/1, pages:PAGE-010/fields/2, project_facts:CURRENT-FIELD-CATALOG/mappings/21, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/23, project_facts:CURRENT-FIELD-CATALOG/mappings/29, project_facts:CURRENT-FIELD-CATALOG/mappings/32, project_facts:CURRENT-FIELD-CATALOG/mappings/33, project_facts:CURRENT-FIELD-CATALOG/mappings/34, project_facts:CURRENT-FIELD-CATALOG/mappings/35, project_facts:CURRENT-FIELD-CATALOG/mappings/37, project_facts:CURRENT-FIELD-CATALOG/mappings/38, project_facts:CURRENT-FIELD-CATALOG/mappings/39, rules:BR-024, rules:BR-027, rules:BR-032, rules:BR-033, rules:BR-037, rules:BR-042, scenarios:SC-013, scenarios:SC-013/alternate_flows/0, scenarios:SC-013/alternate_flows/0/steps/0, scenarios:SC-013/alternate_flows/0/steps/1, scenarios:SC-013/alternate_flows/1, scenarios:SC-013/alternate_flows/1/steps/0, scenarios:SC-013/alternate_flows/1/steps/1, scenarios:SC-013/alternate_flows/10, scenarios:SC-013/alternate_flows/10/steps/0, scenarios:SC-013/alternate_flows/11, scenarios:SC-013/alternate_flows/11/steps/0, scenarios:SC-013/alternate_flows/11/steps/1, scenarios:SC-013/alternate_flows/12, scenarios:SC-013/alternate_flows/12/steps/0, scenarios:SC-013/alternate_flows/12/steps/1, scenarios:SC-013/alternate_flows/13, scenarios:SC-013/alternate_flows/13/steps/0, scenarios:SC-013/alternate_flows/13/steps/1, scenarios:SC-013/alternate_flows/14, scenarios:SC-013/alternate_flows/14/steps/0, scenarios:SC-013/alternate_flows/14/steps/1, scenarios:SC-013/alternate_flows/2, scenarios:SC-013/alternate_flows/2/steps/0, scenarios:SC-013/alternate_flows/2/steps/1, scenarios:SC-013/alternate_flows/3, scenarios:SC-013/alternate_flows/3/steps/0, scenarios:SC-013/alternate_flows/3/steps/1, scenarios:SC-013/alternate_flows/4, scenarios:SC-013/alternate_flows/4/steps/0, scenarios:SC-013/alternate_flows/4/steps/1, scenarios:SC-013/alternate_flows/5, scenarios:SC-013/alternate_flows/5/steps/0, scenarios:SC-013/alternate_flows/6, scenarios:SC-013/alternate_flows/6/steps/0, scenarios:SC-013/alternate_flows/7, scenarios:SC-013/alternate_flows/7/steps/0, scenarios:SC-013/alternate_flows/7/steps/1, scenarios:SC-013/alternate_flows/8, scenarios:SC-013/alternate_flows/8/steps/0, scenarios:SC-013/alternate_flows/9, scenarios:SC-013/alternate_flows/9/steps/0, scenarios:SC-013/alternate_flows/9/steps/1, scenarios:SC-013/main_flow/0, scenarios:SC-013/main_flow/1, scenarios:SC-013/main_flow/10, scenarios:SC-013/main_flow/2, scenarios:SC-013/main_flow/3, scenarios:SC-013/main_flow/4, scenarios:SC-013/main_flow/5, scenarios:SC-013/main_flow/6, scenarios:SC-013/main_flow/7, scenarios:SC-013/main_flow/8, scenarios:SC-013/main_flow/9, scenarios:SC-013/postconditions/0, scenarios:SC-013/postconditions/1, scenarios:SC-013/postconditions/2, scenarios:SC-013/postconditions/3, scenarios:SC-013/preconditions/0, scenarios:SC-013/preconditions/1, scenarios:SC-013/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-015, sequences:SEQ-015/messages/0, sequences:SEQ-015/messages/1, sequences:SEQ-015/messages/10, sequences:SEQ-015/messages/11, sequences:SEQ-015/messages/12, sequences:SEQ-015/messages/13, sequences:SEQ-015/messages/14, sequences:SEQ-015/messages/15, sequences:SEQ-015/messages/16, sequences:SEQ-015/messages/17, sequences:SEQ-015/messages/18, sequences:SEQ-015/messages/19, sequences:SEQ-015/messages/2, sequences:SEQ-015/messages/20, sequences:SEQ-015/messages/21, sequences:SEQ-015/messages/22, sequences:SEQ-015/messages/23, sequences:SEQ-015/messages/24, sequences:SEQ-015/messages/25, sequences:SEQ-015/messages/26, sequences:SEQ-015/messages/27, sequences:SEQ-015/messages/28, sequences:SEQ-015/messages/29, sequences:SEQ-015/messages/3, sequences:SEQ-015/messages/30, sequences:SEQ-015/messages/31, sequences:SEQ-015/messages/32, sequences:SEQ-015/messages/33, sequences:SEQ-015/messages/34, sequences:SEQ-015/messages/35, sequences:SEQ-015/messages/4, sequences:SEQ-015/messages/5, sequences:SEQ-015/messages/6, sequences:SEQ-015/messages/7, sequences:SEQ-015/messages/8, sequences:SEQ-015/messages/9

验证：CHECK-138, CHECK-119, CHECK-120, CHECK-121, CHECK-132, CHECK-133, CHECK-135, CHECK-150, CHECK-DRAFT-RESULT, CHECK-114, CHECK-116, CHECK-123, CHECK-151, CHECK-155

## 实施任务

未声明；请结合范围说明核对。
