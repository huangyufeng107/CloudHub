# LOCAL-GENERIC-QUERY 按完整手工映射查询下游接口

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](../features/FUNC-030.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-030

触发：通话需要查询通用下游字段

## 前置条件

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

## 必须遵守的全局规则

- [BR-024](../global-logic.md#BR-024)
- [BR-030](../global-logic.md#BR-030)
- [BR-031](../global-logic.md#BR-031)
- [BR-033](../global-logic.md#BR-033)
- [BR-035](../global-logic.md#BR-035)
- [BR-036](../global-logic.md#BR-036)

## 输入与输出

输入：[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)、[FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)、[FIELD-DICTIONARY-REF](../field-specs.md#FIELD-DICTIONARY-REF)、[FIELD-USE-UPSTREAM](../field-specs.md#FIELD-USE-UPSTREAM)、[FIELD-UPSTREAM-ID](../field-specs.md#FIELD-UPSTREAM-ID)、[FIELD-UPSTREAM-PROPERTY](../field-specs.md#FIELD-UPSTREAM-PROPERTY)、[FIELD-DOWNSTREAM-PARAM](../field-specs.md#FIELD-DOWNSTREAM-PARAM)、[FIELD-QUERY-REQUIRED](../field-specs.md#FIELD-QUERY-REQUIRED)、[FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)、[FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)、[FIELD-PARAMETER-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)

输出：[FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)

## 处理步骤

### LOCAL-GENERIC-QUERY-STEP-1

从同一上游当前值读取完整parameterBindings。普通字段用value，接口字段读取所选记录手填属性；上游多选逐项同属性输出数组。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS；写入：FIELD-OTHER-BUSINESS-VALUES

规则：BR-024, BR-030, BR-031, BR-033, BR-035, BR-036

### LOCAL-GENERIC-QUERY-STEP-2

逐行组装同一次下游请求；0/false有效。缺必需值（多选任一项缺失也算）停止，空可选参数不传，其他有效参数保留。 多选来源可选属性部分为空时仅传非空项数组，全空才省略此参数；必需属性任一记录缺失即停止，不取首项、不保留无意义空元素。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS；写入：FIELD-OTHER-BUSINESS-VALUES

规则：BR-024, BR-030, BR-031, BR-033, BR-035, BR-036

### LOCAL-GENERIC-QUERY-STEP-3

已填上游无效、格式错误或已知适配类型不符不能作为空条件放宽；无字典入出参声明不作为本地配置阻挡。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS；写入：FIELD-OTHER-BUSINESS-VALUES

规则：BR-024, BR-030, BR-031, BR-033, BR-035, BR-036

### LOCAL-GENERIC-QUERY-STEP-4

完整模式/映射及上游值纳入条件版本；旧请求不能授权新选择；查询完整成功后沿统一弹窗单/多选带回。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS；写入：FIELD-OTHER-BUSINESS-VALUES

规则：BR-024, BR-030, BR-031, BR-033, BR-035, BR-036

## 分支与异常

### LOCAL-GENERIC-QUERY-BRANCH-1

条件：任一必需值缺失

结果：说明具体参数并指导填写关联字段，零下游请求。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS

验证：CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-137, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-115, CHECK-121, CHECK-134, CHECK-135, CHECK-153, CHECK-154

### LOCAL-GENERIC-QUERY-BRANCH-2

条件：可选值为空

结果：仅省略该参数；全部可选且无上游时允许无条件查询。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS

验证：CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-137, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-115, CHECK-121, CHECK-134, CHECK-135, CHECK-153, CHECK-154

### LOCAL-GENERIC-QUERY-BRANCH-3

条件：来源或上下文变化/异步过期/结果不完整

结果：保留原值，拒绝新选，允许重新查全后确认。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DEFINITION, FIELD-DICTIONARY-REF, FIELD-DOWNSTREAM-PARAM, FIELD-OTHER-BUSINESS-VALUES, FIELD-PLANNED-STORE, FIELD-QUERY-REQUIRED, FIELD-SERIES-SELECTION, FIELD-UPSTREAM-ID, FIELD-UPSTREAM-PROPERTY, FIELD-USE-UPSTREAM, FIELD-INTERFACE-SELECTION-MODE, FIELD-PARAMETER-BINDINGS

验证：CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-137, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-115, CHECK-121, CHECK-134, CHECK-135, CHECK-153, CHECK-154

## 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)
- [FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)
- [FIELD-DICTIONARY-REF](../field-specs.md#FIELD-DICTIONARY-REF)
- [FIELD-DOWNSTREAM-PARAM](../field-specs.md#FIELD-DOWNSTREAM-PARAM)
- [FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)
- [FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE)
- [FIELD-QUERY-REQUIRED](../field-specs.md#FIELD-QUERY-REQUIRED)
- [FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)
- [FIELD-UPSTREAM-ID](../field-specs.md#FIELD-UPSTREAM-ID)
- [FIELD-UPSTREAM-PROPERTY](../field-specs.md#FIELD-UPSTREAM-PROPERTY)
- [FIELD-USE-UPSTREAM](../field-specs.md#FIELD-USE-UPSTREAM)
- [FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)
- [FIELD-PARAMETER-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS)

## 来源与验证

来源条目：acceptance:AC-114, acceptance:AC-115, acceptance:AC-118, acceptance:AC-119, acceptance:AC-121, acceptance:AC-124, acceptance:AC-125, acceptance:AC-126, acceptance:AC-134, acceptance:AC-135, acceptance:AC-136, acceptance:AC-137, acceptance:AC-152, acceptance:AC-155, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-030, features:FUNC-030/boundary/business_rules/0, features:FUNC-030/boundary/business_rules/1, features:FUNC-030/boundary/business_rules/10, features:FUNC-030/boundary/business_rules/11, features:FUNC-030/boundary/business_rules/2, features:FUNC-030/boundary/business_rules/3, features:FUNC-030/boundary/business_rules/4, features:FUNC-030/boundary/business_rules/5, features:FUNC-030/boundary/business_rules/6, features:FUNC-030/boundary/business_rules/7, features:FUNC-030/boundary/business_rules/8, features:FUNC-030/boundary/business_rules/9, features:FUNC-030/boundary/exception_paths/0, features:FUNC-030/boundary/exception_paths/1, features:FUNC-030/boundary/exception_paths/2, features:FUNC-030/boundary/exception_paths/3, pages:PAGE-007/fields/1, pages:PAGE-007/fields/12, pages:PAGE-007/fields/2, pages:PAGE-007/fields/3, pages:PAGE-007/fields/4, pages:PAGE-007/fields/5, pages:PAGE-007/fields/6, pages:PAGE-007/fields/7, pages:PAGE-007/fields/8, pages:PAGE-008, pages:PAGE-008/actions/0, pages:PAGE-008/actions/1, pages:PAGE-008/fields/0, pages:PAGE-008/fields/1, pages:PAGE-008/fields/3, pages:PAGE-009/fields/0, pages:PAGE-009/fields/1, pages:PAGE-009/fields/3, pages:PAGE-010/fields/0, pages:PAGE-010/fields/1, project_facts:CURRENT-FIELD-CATALOG/mappings/10, project_facts:CURRENT-FIELD-CATALOG/mappings/11, project_facts:CURRENT-FIELD-CATALOG/mappings/12, project_facts:CURRENT-FIELD-CATALOG/mappings/13, project_facts:CURRENT-FIELD-CATALOG/mappings/15, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/23, project_facts:CURRENT-FIELD-CATALOG/mappings/29, project_facts:CURRENT-FIELD-CATALOG/mappings/32, project_facts:CURRENT-FIELD-CATALOG/mappings/34, project_facts:CURRENT-FIELD-CATALOG/mappings/37, project_facts:CURRENT-FIELD-CATALOG/mappings/38, project_facts:CURRENT-FIELD-CATALOG/mappings/8, project_facts:CURRENT-FIELD-CATALOG/mappings/9, rules:BR-024, rules:BR-030, rules:BR-031, rules:BR-033, rules:BR-035, rules:BR-036, scenarios:SC-013, scenarios:SC-013/alternate_flows/0, scenarios:SC-013/alternate_flows/0/steps/0, scenarios:SC-013/alternate_flows/0/steps/1, scenarios:SC-013/alternate_flows/1, scenarios:SC-013/alternate_flows/1/steps/0, scenarios:SC-013/alternate_flows/1/steps/1, scenarios:SC-013/alternate_flows/10, scenarios:SC-013/alternate_flows/10/steps/0, scenarios:SC-013/alternate_flows/11, scenarios:SC-013/alternate_flows/11/steps/0, scenarios:SC-013/alternate_flows/11/steps/1, scenarios:SC-013/alternate_flows/12, scenarios:SC-013/alternate_flows/12/steps/0, scenarios:SC-013/alternate_flows/12/steps/1, scenarios:SC-013/alternate_flows/13, scenarios:SC-013/alternate_flows/13/steps/0, scenarios:SC-013/alternate_flows/13/steps/1, scenarios:SC-013/alternate_flows/14, scenarios:SC-013/alternate_flows/14/steps/0, scenarios:SC-013/alternate_flows/14/steps/1, scenarios:SC-013/alternate_flows/2, scenarios:SC-013/alternate_flows/2/steps/0, scenarios:SC-013/alternate_flows/2/steps/1, scenarios:SC-013/alternate_flows/3, scenarios:SC-013/alternate_flows/3/steps/0, scenarios:SC-013/alternate_flows/3/steps/1, scenarios:SC-013/alternate_flows/4, scenarios:SC-013/alternate_flows/4/steps/0, scenarios:SC-013/alternate_flows/4/steps/1, scenarios:SC-013/alternate_flows/5, scenarios:SC-013/alternate_flows/5/steps/0, scenarios:SC-013/alternate_flows/6, scenarios:SC-013/alternate_flows/6/steps/0, scenarios:SC-013/alternate_flows/7, scenarios:SC-013/alternate_flows/7/steps/0, scenarios:SC-013/alternate_flows/7/steps/1, scenarios:SC-013/alternate_flows/8, scenarios:SC-013/alternate_flows/8/steps/0, scenarios:SC-013/alternate_flows/9, scenarios:SC-013/alternate_flows/9/steps/0, scenarios:SC-013/alternate_flows/9/steps/1, scenarios:SC-013/main_flow/0, scenarios:SC-013/main_flow/1, scenarios:SC-013/main_flow/10, scenarios:SC-013/main_flow/2, scenarios:SC-013/main_flow/3, scenarios:SC-013/main_flow/4, scenarios:SC-013/main_flow/5, scenarios:SC-013/main_flow/6, scenarios:SC-013/main_flow/7, scenarios:SC-013/main_flow/8, scenarios:SC-013/main_flow/9, scenarios:SC-013/postconditions/0, scenarios:SC-013/postconditions/1, scenarios:SC-013/postconditions/2, scenarios:SC-013/postconditions/3, scenarios:SC-013/preconditions/0, scenarios:SC-013/preconditions/1, scenarios:SC-013/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-015, sequences:SEQ-015/messages/0, sequences:SEQ-015/messages/1, sequences:SEQ-015/messages/10, sequences:SEQ-015/messages/11, sequences:SEQ-015/messages/12, sequences:SEQ-015/messages/13, sequences:SEQ-015/messages/14, sequences:SEQ-015/messages/15, sequences:SEQ-015/messages/16, sequences:SEQ-015/messages/17, sequences:SEQ-015/messages/18, sequences:SEQ-015/messages/19, sequences:SEQ-015/messages/2, sequences:SEQ-015/messages/20, sequences:SEQ-015/messages/21, sequences:SEQ-015/messages/22, sequences:SEQ-015/messages/23, sequences:SEQ-015/messages/24, sequences:SEQ-015/messages/25, sequences:SEQ-015/messages/26, sequences:SEQ-015/messages/27, sequences:SEQ-015/messages/28, sequences:SEQ-015/messages/29, sequences:SEQ-015/messages/3, sequences:SEQ-015/messages/30, sequences:SEQ-015/messages/31, sequences:SEQ-015/messages/32, sequences:SEQ-015/messages/33, sequences:SEQ-015/messages/34, sequences:SEQ-015/messages/35, sequences:SEQ-015/messages/4, sequences:SEQ-015/messages/5, sequences:SEQ-015/messages/6, sequences:SEQ-015/messages/7, sequences:SEQ-015/messages/8, sequences:SEQ-015/messages/9

验证：CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-137, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-115, CHECK-121, CHECK-134, CHECK-135, CHECK-153, CHECK-154

## 实施任务

未声明；请结合范围说明核对。
