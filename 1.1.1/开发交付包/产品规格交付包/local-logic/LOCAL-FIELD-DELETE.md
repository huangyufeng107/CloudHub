# LOCAL-FIELD-DELETE 删除当前字段库定义并保留通话快照

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [删除自定义字段并保留通话快照 · FUNC\-032](../features/FUNC-032.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-032

触发：有本租户业务配置权限的人员删除字段定义

## 前置条件

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

## 必须遵守的全局规则

- [BR-039](../global-logic.md#BR-039)
- [BR-040](../global-logic.md#BR-040)
- [BR-041](../global-logic.md#BR-041)

## 输入与输出

输入：[FIELD-DEFINITION-ID](../field-specs.md#FIELD-DEFINITION-ID)、[FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)、[FIELD-CLASS-FIELD-REFS](../field-specs.md#FIELD-CLASS-FIELD-REFS)、[FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)、[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)

输出：[FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)

## 处理步骤

### LOCAL-FIELD-DELETE-STEP-1

点击删除时核对当前分类引用（含隐藏/停用）及其他当前字段的直接查询依赖；可选条件仍是配置引用，历史及完整本通/归档快照只作保留影响。

读取：FIELD-DEFINITION-ID, FIELD-DEFINITION, FIELD-CLASS-FIELD-REFS, FIELD-CATEGORY-ARCHIVE, FIELD-CALL-CONTEXT；写入：无

规则：BR-039, BR-040, BR-041

### LOCAL-FIELD-DELETE-STEP-2

确认时重查目标、权限、配置版本及当前引用；历史已填值不阻挡，移除当前字段库定义。

读取：FIELD-DEFINITION-ID, FIELD-DEFINITION；写入：FIELD-DEFINITION

规则：BR-039, BR-040, BR-041

### LOCAL-FIELD-DELETE-STEP-3

历史详情按当时快照显示，本通/话后按开始版保存，归档独立定义不变；刷新不补默认。

读取：FIELD-DEFINITION；写入：无

规则：BR-039, BR-040, BR-041

## 分支与异常

### LOCAL-FIELD-DELETE-BRANCH-1

条件：当前分类/其他字段直接引用存在或必要依据无法核对

结果：仅列当前需要解除的分类或字段名称，并提供去修改分类/字段入口；不列历史编号。先核对同一弹层请求、身份/租户及引用仍存在，再打开正确对象；修改需另行保存，旧入口或引用变化不误开对象。

涉及字段：FIELD-DEFINITION-ID, FIELD-CLASS-FIELD-REFS, FIELD-CATEGORY-ARCHIVE, FIELD-CALL-CONTEXT

验证：CHECK-144, CHECK-REFERENCE-EDIT

### LOCAL-FIELD-DELETE-BRANCH-2

条件：普通/预置字段已有完整通话或归档快照且当前配置引用已解除

结果：仍允许删除字段库定义，保留当时名称、类型、选项和值供历史/本通继续。

涉及字段：FIELD-DEFINITION-ID, FIELD-DEFINITION

验证：CHECK-143, CHECK-146

### LOCAL-FIELD-DELETE-BRANCH-3

条件：取消、当前配置引用/身份版本变化或读写异常

结果：保留原定义及草稿；仅完整快照新增或变化不使确认过期。

涉及字段：FIELD-DEFINITION-ID, FIELD-DEFINITION

验证：CHECK-145

## 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)
- [FIELD-CLASS-FIELD-REFS](../field-specs.md#FIELD-CLASS-FIELD-REFS)
- [FIELD-DEFINITION](../field-specs.md#FIELD-DEFINITION)
- [FIELD-DEFINITION-ID](../field-specs.md#FIELD-DEFINITION-ID)

## 来源与验证

来源条目：acceptance:AC-143, acceptance:AC-144, acceptance:AC-145, acceptance:AC-146, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-032, features:FUNC-032/boundary/business_rules/0, features:FUNC-032/boundary/business_rules/1, features:FUNC-032/boundary/business_rules/2, features:FUNC-032/boundary/exception_paths/0, pages:PAGE-007, pages:PAGE-007/actions/0, pages:PAGE-007/actions/1, pages:PAGE-007/actions/2, pages:PAGE-007/fields/11, project_facts:CURRENT-FIELD-CATALOG/mappings/15, project_facts:CURRENT-FIELD-CATALOG/mappings/19, project_facts:CURRENT-FIELD-CATALOG/mappings/21, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/5, rules:BR-039, rules:BR-040, rules:BR-041, scenarios:SC-015, scenarios:SC-015/alternate_flows/0, scenarios:SC-015/alternate_flows/0/steps/0, scenarios:SC-015/alternate_flows/1, scenarios:SC-015/alternate_flows/1/steps/0, scenarios:SC-015/alternate_flows/2, scenarios:SC-015/alternate_flows/2/steps/0, scenarios:SC-015/main_flow/0, scenarios:SC-015/main_flow/1, scenarios:SC-015/main_flow/2, scenarios:SC-015/main_flow/3, scenarios:SC-015/main_flow/4, scenarios:SC-015/postconditions/0, scenarios:SC-015/postconditions/1, scenarios:SC-015/preconditions/0, scenarios:SC-015/preconditions/1, sections:SEC-SCOPE-184, sequences:SEQ-017, sequences:SEQ-017/messages/0, sequences:SEQ-017/messages/1, sequences:SEQ-017/messages/10, sequences:SEQ-017/messages/11, sequences:SEQ-017/messages/12, sequences:SEQ-017/messages/13, sequences:SEQ-017/messages/14, sequences:SEQ-017/messages/2, sequences:SEQ-017/messages/3, sequences:SEQ-017/messages/4, sequences:SEQ-017/messages/5, sequences:SEQ-017/messages/6, sequences:SEQ-017/messages/7, sequences:SEQ-017/messages/8, sequences:SEQ-017/messages/9

验证：CHECK-143, CHECK-144, CHECK-145, CHECK-146, CHECK-REFERENCE-EDIT

## 实施任务

未声明；请结合范围说明核对。
