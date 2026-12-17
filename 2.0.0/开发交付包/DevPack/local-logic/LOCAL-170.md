# LOCAL-170 保存填写联动规则

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存填写联动规则 · FUNC\-170](../features/FUNC-170.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-170

触发：配置人员为实际分配规则维护人工回访表单的联动约束。

## 前置条件

- 有权配置人员
- 由智能培育系统按租户、品牌、分配规则及配置权限办理保存和预览。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：[FIELD-153](../field-specs.md#FIELD-153)、[FIELD-R21-LINKAGE-CONDITION](../field-specs.md#FIELD-R21-LINKAGE-CONDITION)、[FIELD-R21-LINKAGE-HISTORY](../field-specs.md#FIELD-R21-LINKAGE-HISTORY)

## 处理步骤

### LOCAL-170-R21-S01

填写联动只用于人工外呼和预外呼的坐席回访，两种方式共用同一套规则。由实际分配规则带出二级分类、启用的填写字段及可选项，配置与预览采用同一适用范围。

读取：FIELD-153；写入：无

规则：GR-RULES

### LOCAL-170-R21-S02

人工外呼或预外呼表单的下游文本、长文本可以在空白时预填。保留人工改写或手动清空的结果，遵循本轮规则及字段权限。

读取：FIELD-153；写入：无

规则：GR-RULES

### LOCAL-170-R21-S03

旧纯 AI 规则从配置列表隐藏，旧混合规则只读取人工／预外呼部分。历史配置及已保存回访快照继续可追溯。

读取：FIELD-153；写入：FIELD-R21-LINKAGE-CONDITION, FIELD-R21-LINKAGE-HISTORY

规则：GR-RULES

## 分支与异常

### LOCAL-170-R21-B01

条件：对应原轮或历史兼容分支。

结果：不启用冲突配置；本轮无有效配置时不得套别的规则，无权或失效时提示复核。

涉及字段：FIELD-153

验证：CHECK-AC-509-RULES, CHECK-AC-510-RULES, CHECK-AC-511-RULES, CHECK-AC-525-RULES

### LOCAL-170-R21-B02

条件：对应原轮或历史兼容分支。

结果：纯 AI 历史规则在配置列表隐藏，混合历史规则读取人工侧。原回访与快照可追溯；仅因旧 AI 联动无法继续的未办结事项，按已保存的原轮 AI 结果续办。

涉及字段：FIELD-153

验证：CHECK-AC-509-RULES, CHECK-AC-510-RULES, CHECK-AC-511-RULES, CHECK-AC-525-RULES

## 完成后的状态

- 有权配置人员在实际分配规则下保存人工外呼和预外呼共用的填写约束。

## 字段定义

- [FIELD-153](../field-specs.md#FIELD-153)
- [FIELD-R21-LINKAGE-CONDITION](../field-specs.md#FIELD-R21-LINKAGE-CONDITION)
- [FIELD-R21-LINKAGE-HISTORY](../field-specs.md#FIELD-R21-LINKAGE-HISTORY)

## 来源与验证

来源条目：acceptance:AC-509, acceptance:AC-510, acceptance:AC-511, acceptance:AC-525, features:FUNC-170, features:FUNC-170/boundary/business_rules/0, features:FUNC-170/boundary/business_rules/1, features:FUNC-170/boundary/exception_paths/0, pages:PAGE-21025, pages:PAGE-21025/fields/0, pages:PAGE-21025/source_specs/0/actions/0, scenarios:SC-155/alternate_flows/0, scenarios:SC-155/alternate_flows/0/steps/0, scenarios:SC-155/main_flow/0, scenarios:SC-155/main_flow/1, scenarios:SC-155/main_flow/2, scenarios:SC-155/postconditions/0, scenarios:SC-155/preconditions/0, sequences:SEQ-155/messages/0, sequences:SEQ-155/messages/1, sequences:SEQ-155/messages/2, sequences:SEQ-155/messages/3, sequences:SEQ-155/messages/4, decisions:R21-HUMAN-FIELD-LINKAGE, pages:PAGE-21025/fields/1, pages:PAGE-21025/fields/2, scenarios:SC-155/postconditions/1

验证：CHECK-AC-509-RULES, CHECK-AC-510-RULES, CHECK-AC-511-RULES, CHECK-AC-525-RULES

## 实施任务

未声明；请结合范围说明核对。
