# LOCAL-168 新建预外呼任务时保存客户提示音

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [新建预外呼任务时保存客户提示音 · FUNC\-168](../features/FUNC-168.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-168

触发：新建任务时保存客户提示音

## 前置条件

- 本租户有权配置人员
- 本系统核验当前权限、原业务对象、保存意图及可追溯结果；外部真实接口与联调另核。

## 必须遵守的全局规则

- [GR-TELEPHONY](../global-logic.md#GR-TELEPHONY)

## 输入与输出

输入：

输出：[FIELD-050](../field-specs.md#FIELD-050)、[FIELD-051](../field-specs.md#FIELD-051)、[FIELD-052](../field-specs.md#FIELD-052)、[FIELD-053](../field-specs.md#FIELD-053)、[FIELD-219](../field-specs.md#FIELD-219)、[FIELD-220](../field-specs.md#FIELD-220)、[FIELD-221](../field-specs.md#FIELD-221)、[FIELD-222](../field-specs.md#FIELD-222)

## 处理步骤

### LOCAL-168-STEP-01

有权目录选择、保存、清空和回显。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-168-STEP-02

客户接听后呼转坐席前用途，与其他语音设置独立。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-168-STEP-03

旧值不静默替换，取消或失败保留原确认值。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-168-STEP-04

任务客户侧提示音只提供企业语音和不播放。原型四条本地模拟数据，不调用 AliCti；开发按企业语音文件列表文档确认接口、权限、清空和播放。客户接听后、呼转坐席前播放，历史原值不自动改写。公共语音不进入范围。

读取：FIELD-050, FIELD-051, FIELD-052, FIELD-053, FIELD-219, FIELD-220, FIELD-221, FIELD-222；写入：无

规则：GR-TELEPHONY

## 分支与异常

### LOCAL-168-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。

涉及字段：无

验证：CHECK-AC-497-TELEPHONY, CHECK-AC-498-TELEPHONY, CHECK-AC-499-TELEPHONY, CHECK-AC-500-TELEPHONY, CHECK-AC-501-TELEPHONY, CHECK-AC-502-TELEPHONY, CHECK-AC-503-TELEPHONY, CHECK-AC-504-TELEPHONY, CHECK-AC-505-TELEPHONY, CHECK-AC-534-TELEPHONY

## 完成后的状态

- 任务客户侧提示音只提供企业语音和不播放。原型四条本地模拟数据，不调用 AliCti；开发按企业语音文件列表文档确认接口、权限、清空和播放。客户接听后、呼转坐席前播放，历史原值不自动改写。公共语音不进入范围。

## 字段定义

- [FIELD-050](../field-specs.md#FIELD-050)
- [FIELD-051](../field-specs.md#FIELD-051)
- [FIELD-052](../field-specs.md#FIELD-052)
- [FIELD-053](../field-specs.md#FIELD-053)
- [FIELD-219](../field-specs.md#FIELD-219)
- [FIELD-220](../field-specs.md#FIELD-220)
- [FIELD-221](../field-specs.md#FIELD-221)
- [FIELD-222](../field-specs.md#FIELD-222)

## 来源与验证

来源条目：acceptance:AC-497, acceptance:AC-498, acceptance:AC-499, acceptance:AC-500, acceptance:AC-501, acceptance:AC-502, acceptance:AC-503, acceptance:AC-504, acceptance:AC-505, acceptance:AC-534, features:FUNC-168, features:FUNC-168/boundary/business_rules/0, features:FUNC-168/boundary/business_rules/1, features:FUNC-168/boundary/business_rules/2, features:FUNC-168/boundary/business_rules/3, features:FUNC-168/boundary/business_rules/4, features:FUNC-168/boundary/exception_paths/0, interfaces:API-028/request_fields/0, interfaces:API-028/request_fields/1, interfaces:API-028/request_fields/2, interfaces:API-028/response_fields/0, pages:PAGE-2205, pages:PAGE-2205/fields/0, pages:PAGE-2205/fields/1, pages:PAGE-2205/fields/2, pages:PAGE-2205/fields/3, pages:PAGE-2205/source_specs/0/actions/0, scenarios:SC-153/alternate_flows/0, scenarios:SC-153/alternate_flows/0/steps/0, scenarios:SC-153/alternate_flows/1, scenarios:SC-153/alternate_flows/1/steps/0, scenarios:SC-153/alternate_flows/2, scenarios:SC-153/alternate_flows/2/steps/0, scenarios:SC-153/alternate_flows/3, scenarios:SC-153/alternate_flows/3/steps/0, scenarios:SC-153/alternate_flows/4, scenarios:SC-153/alternate_flows/4/steps/0, scenarios:SC-153/main_flow/0, scenarios:SC-153/main_flow/1, scenarios:SC-153/main_flow/2, scenarios:SC-153/main_flow/3, scenarios:SC-153/main_flow/4, scenarios:SC-153/main_flow/5, scenarios:SC-153/main_flow/6, scenarios:SC-153/main_flow/7, scenarios:SC-153/postconditions/0, scenarios:SC-153/preconditions/0, sequences:SEQ-153/messages/0, sequences:SEQ-153/messages/1, sequences:SEQ-153/messages/10, sequences:SEQ-153/messages/11, sequences:SEQ-153/messages/12, sequences:SEQ-153/messages/2, sequences:SEQ-153/messages/3, sequences:SEQ-153/messages/4, sequences:SEQ-153/messages/5, sequences:SEQ-153/messages/6, sequences:SEQ-153/messages/7, sequences:SEQ-153/messages/8, sequences:SEQ-153/messages/9

验证：CHECK-AC-497-TELEPHONY, CHECK-AC-498-TELEPHONY, CHECK-AC-499-TELEPHONY, CHECK-AC-500-TELEPHONY, CHECK-AC-501-TELEPHONY, CHECK-AC-502-TELEPHONY, CHECK-AC-503-TELEPHONY, CHECK-AC-504-TELEPHONY, CHECK-AC-505-TELEPHONY, CHECK-AC-534-TELEPHONY

## 实施任务

未声明；请结合范围说明核对。
