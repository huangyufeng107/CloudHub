# LOCAL-SERIES-QUERY 在弹窗查询并按字段模式选择车系

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](../features/FUNC-030.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-030

触发：通话或有权业务编辑点击车系接口字段

## 前置条件

- 当前租户/对象/角色及编辑上下文有效；来源和模式使用当前编辑或本通固定版。

## 必须遵守的全局规则

- [BR-024](../global-logic.md#BR-024)
- [BR-025](../global-logic.md#BR-025)
- [BR-028](../global-logic.md#BR-028)
- [BR-029](../global-logic.md#BR-029)
- [BR-033](../global-logic.md#BR-033)
- [BR-036](../global-logic.md#BR-036)
- [BR-038](../global-logic.md#BR-038)

## 输入与输出

输入：[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)、[FIELD-DICTIONARY-REF](../field-specs.md#FIELD-DICTIONARY-REF)、[FIELD-MAPPING-MEDIA-FILTER](../field-specs.md#FIELD-MAPPING-MEDIA-FILTER)、[FIELD-MAPPING-STATE-FILTER](../field-specs.md#FIELD-MAPPING-STATE-FILTER)、[FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)

输出：[FIELD-OFFICIAL-SERIES-ID](../field-specs.md#FIELD-OFFICIAL-SERIES-ID)、[FIELD-SERIES-CODE](../field-specs.md#FIELD-SERIES-CODE)、[FIELD-SERIES-NAME](../field-specs.md#FIELD-SERIES-NAME)、[FIELD-SERIES-MEDIA-ID](../field-specs.md#FIELD-SERIES-MEDIA-ID)、[FIELD-SERIES-SOURCE-STATE](../field-specs.md#FIELD-SERIES-SOURCE-STATE)、[FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)

## 处理步骤

### LOCAL-SERIES-QUERY-STEP-1

按本通字段模式打开统一弹窗；车系列表为序号、车系名称、车系编码、勾选，单选radio或多选checkbox。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE；写入：FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-NAME, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-SOURCE-STATE, FIELD-SERIES-SELECTION

规则：BR-024, BR-025, BR-028, BR-029, BR-033, BR-036, BR-038

### LOCAL-SERIES-QUERY-STEP-2

按名称和编码分别模糊搜索；查询完整后才可暂选。当前条件、来源、身份、租户或编辑会话变化时旧请求失效。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE；写入：FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-NAME, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-SOURCE-STATE, FIELD-SERIES-SELECTION

规则：BR-024, BR-025, BR-028, BR-029, BR-033, BR-036, BR-038

### LOCAL-SERIES-QUERY-STEP-3

弹窗内勾选只改暂选；确认按模式带回对象或完整数组，保存每项编码/当时名称及必要来源属性。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE；写入：FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-NAME, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-SOURCE-STATE, FIELD-SERIES-SELECTION

规则：BR-024, BR-025, BR-028, BR-029, BR-033, BR-036, BR-038

### LOCAL-SERIES-QUERY-STEP-4

取消/返回/关闭不改表单原值；来源恢复、待重选等沿当前重查及人工确认规则。

读取：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE；写入：FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-NAME, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-SOURCE-STATE, FIELD-SERIES-SELECTION

规则：BR-024, BR-025, BR-028, BR-029, BR-033, BR-036, BR-038

## 分支与异常

### LOCAL-SERIES-QUERY-BRANCH-1

条件：加载/失败/部分结果

结果：保留输入，不能用旧候选新选；区分完整空集与异常。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE

验证：CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-123, CHECK-151, CHECK-152

### LOCAL-SERIES-QUERY-BRANCH-2

条件：单选/多选

结果：单选替换一项，多选可增减并确认整组；不可默认只取第一项。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE

验证：CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-123, CHECK-151, CHECK-152

### LOCAL-SERIES-QUERY-BRANCH-3

条件：取消或旧响应

结果：不回填或覆盖后续编辑。

涉及字段：FIELD-CALL-CONTEXT, FIELD-CALL-VERSION, FIELD-DICTIONARY-REF, FIELD-MAPPING-MEDIA-FILTER, FIELD-MAPPING-STATE-FILTER, FIELD-OFFICIAL-SERIES-ID, FIELD-SERIES-CODE, FIELD-SERIES-MEDIA-ID, FIELD-SERIES-NAME, FIELD-SERIES-SELECTION, FIELD-SERIES-SOURCE-STATE, FIELD-INTERFACE-SELECTION-MODE

验证：CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-123, CHECK-151, CHECK-152

## 完成后的状态

- 成功按本局部定义的结果生效；失败/取消保留原对象和输入，不伪称保存或选择成功。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CALL-VERSION](../field-specs.md#FIELD-CALL-VERSION)
- [FIELD-DICTIONARY-REF](../field-specs.md#FIELD-DICTIONARY-REF)
- [FIELD-MAPPING-MEDIA-FILTER](../field-specs.md#FIELD-MAPPING-MEDIA-FILTER)
- [FIELD-MAPPING-STATE-FILTER](../field-specs.md#FIELD-MAPPING-STATE-FILTER)
- [FIELD-OFFICIAL-SERIES-ID](../field-specs.md#FIELD-OFFICIAL-SERIES-ID)
- [FIELD-SERIES-CODE](../field-specs.md#FIELD-SERIES-CODE)
- [FIELD-SERIES-MEDIA-ID](../field-specs.md#FIELD-SERIES-MEDIA-ID)
- [FIELD-SERIES-NAME](../field-specs.md#FIELD-SERIES-NAME)
- [FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)
- [FIELD-SERIES-SOURCE-STATE](../field-specs.md#FIELD-SERIES-SOURCE-STATE)
- [FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE)

## 来源与验证

来源条目：acceptance:AC-112, acceptance:AC-113, acceptance:AC-115, acceptance:AC-123, acceptance:AC-132, acceptance:AC-135, acceptance:AC-137, acceptance:AC-152, acceptance:AC-155, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-030, features:FUNC-030/boundary/business_rules/0, features:FUNC-030/boundary/business_rules/1, features:FUNC-030/boundary/business_rules/10, features:FUNC-030/boundary/business_rules/11, features:FUNC-030/boundary/business_rules/2, features:FUNC-030/boundary/business_rules/3, features:FUNC-030/boundary/business_rules/4, features:FUNC-030/boundary/business_rules/5, features:FUNC-030/boundary/business_rules/6, features:FUNC-030/boundary/business_rules/7, features:FUNC-030/boundary/business_rules/8, features:FUNC-030/boundary/business_rules/9, features:FUNC-030/boundary/exception_paths/0, features:FUNC-030/boundary/exception_paths/1, features:FUNC-030/boundary/exception_paths/2, features:FUNC-030/boundary/exception_paths/3, interfaces:API-015, interfaces:API-015/request_fields/2, interfaces:API-015/request_fields/3, interfaces:API-015/response_fields/0, interfaces:API-015/response_fields/1, interfaces:API-015/response_fields/2, interfaces:API-015/response_fields/3, pages:PAGE-007/fields/1, pages:PAGE-007/fields/12, pages:PAGE-007/fields/3, pages:PAGE-008, pages:PAGE-008/actions/0, pages:PAGE-008/actions/1, pages:PAGE-008/fields/0, pages:PAGE-008/fields/3, pages:PAGE-009/fields/0, pages:PAGE-010/fields/0, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/23, project_facts:CURRENT-FIELD-CATALOG/mappings/24, project_facts:CURRENT-FIELD-CATALOG/mappings/25, project_facts:CURRENT-FIELD-CATALOG/mappings/26, project_facts:CURRENT-FIELD-CATALOG/mappings/27, project_facts:CURRENT-FIELD-CATALOG/mappings/28, project_facts:CURRENT-FIELD-CATALOG/mappings/29, project_facts:CURRENT-FIELD-CATALOG/mappings/30, project_facts:CURRENT-FIELD-CATALOG/mappings/31, project_facts:CURRENT-FIELD-CATALOG/mappings/37, project_facts:CURRENT-FIELD-CATALOG/mappings/8, rules:BR-024, rules:BR-025, rules:BR-028, rules:BR-029, rules:BR-033, rules:BR-036, rules:BR-038, scenarios:SC-013, scenarios:SC-013/alternate_flows/0, scenarios:SC-013/alternate_flows/0/steps/0, scenarios:SC-013/alternate_flows/0/steps/1, scenarios:SC-013/alternate_flows/1, scenarios:SC-013/alternate_flows/1/steps/0, scenarios:SC-013/alternate_flows/1/steps/1, scenarios:SC-013/alternate_flows/10, scenarios:SC-013/alternate_flows/10/steps/0, scenarios:SC-013/alternate_flows/11, scenarios:SC-013/alternate_flows/11/steps/0, scenarios:SC-013/alternate_flows/11/steps/1, scenarios:SC-013/alternate_flows/12, scenarios:SC-013/alternate_flows/12/steps/0, scenarios:SC-013/alternate_flows/12/steps/1, scenarios:SC-013/alternate_flows/13, scenarios:SC-013/alternate_flows/13/steps/0, scenarios:SC-013/alternate_flows/13/steps/1, scenarios:SC-013/alternate_flows/14, scenarios:SC-013/alternate_flows/14/steps/0, scenarios:SC-013/alternate_flows/14/steps/1, scenarios:SC-013/alternate_flows/2, scenarios:SC-013/alternate_flows/2/steps/0, scenarios:SC-013/alternate_flows/2/steps/1, scenarios:SC-013/alternate_flows/3, scenarios:SC-013/alternate_flows/3/steps/0, scenarios:SC-013/alternate_flows/3/steps/1, scenarios:SC-013/alternate_flows/4, scenarios:SC-013/alternate_flows/4/steps/0, scenarios:SC-013/alternate_flows/4/steps/1, scenarios:SC-013/alternate_flows/5, scenarios:SC-013/alternate_flows/5/steps/0, scenarios:SC-013/alternate_flows/6, scenarios:SC-013/alternate_flows/6/steps/0, scenarios:SC-013/alternate_flows/7, scenarios:SC-013/alternate_flows/7/steps/0, scenarios:SC-013/alternate_flows/7/steps/1, scenarios:SC-013/alternate_flows/8, scenarios:SC-013/alternate_flows/8/steps/0, scenarios:SC-013/alternate_flows/9, scenarios:SC-013/alternate_flows/9/steps/0, scenarios:SC-013/alternate_flows/9/steps/1, scenarios:SC-013/main_flow/0, scenarios:SC-013/main_flow/1, scenarios:SC-013/main_flow/10, scenarios:SC-013/main_flow/2, scenarios:SC-013/main_flow/3, scenarios:SC-013/main_flow/4, scenarios:SC-013/main_flow/5, scenarios:SC-013/main_flow/6, scenarios:SC-013/main_flow/7, scenarios:SC-013/main_flow/8, scenarios:SC-013/main_flow/9, scenarios:SC-013/postconditions/0, scenarios:SC-013/postconditions/1, scenarios:SC-013/postconditions/2, scenarios:SC-013/postconditions/3, scenarios:SC-013/preconditions/0, scenarios:SC-013/preconditions/1, scenarios:SC-013/preconditions/2, sections:SEC-SCOPE-184, sequences:SEQ-015, sequences:SEQ-015/messages/0, sequences:SEQ-015/messages/1, sequences:SEQ-015/messages/10, sequences:SEQ-015/messages/11, sequences:SEQ-015/messages/12, sequences:SEQ-015/messages/13, sequences:SEQ-015/messages/14, sequences:SEQ-015/messages/15, sequences:SEQ-015/messages/16, sequences:SEQ-015/messages/17, sequences:SEQ-015/messages/18, sequences:SEQ-015/messages/19, sequences:SEQ-015/messages/2, sequences:SEQ-015/messages/20, sequences:SEQ-015/messages/21, sequences:SEQ-015/messages/22, sequences:SEQ-015/messages/23, sequences:SEQ-015/messages/24, sequences:SEQ-015/messages/25, sequences:SEQ-015/messages/26, sequences:SEQ-015/messages/27, sequences:SEQ-015/messages/28, sequences:SEQ-015/messages/29, sequences:SEQ-015/messages/3, sequences:SEQ-015/messages/30, sequences:SEQ-015/messages/31, sequences:SEQ-015/messages/32, sequences:SEQ-015/messages/33, sequences:SEQ-015/messages/34, sequences:SEQ-015/messages/35, sequences:SEQ-015/messages/4, sequences:SEQ-015/messages/5, sequences:SEQ-015/messages/6, sequences:SEQ-015/messages/7, sequences:SEQ-015/messages/8, sequences:SEQ-015/messages/9

验证：CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-123, CHECK-151, CHECK-152

## 实施任务

未声明；请结合范围说明核对。
