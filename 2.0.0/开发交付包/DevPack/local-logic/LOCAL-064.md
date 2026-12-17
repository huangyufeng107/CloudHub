# LOCAL-064 保存外部依赖登记

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存外部依赖登记 · FUNC\-064](../features/FUNC-064.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-064

触发：提交外部依赖表单

## 前置条件

- 有权租户管理员或超管
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-INTEGRATIONS](../global-logic.md#GR-INTEGRATIONS)

## 输入与输出

输入：

输出：[FIELD-232](../field-specs.md#FIELD-232)、[FIELD-233](../field-specs.md#FIELD-233)、[FIELD-234](../field-specs.md#FIELD-234)、[FIELD-235](../field-specs.md#FIELD-235)、[FIELD-236](../field-specs.md#FIELD-236)

## 处理步骤

### LOCAL-064-STEP-01

外部依赖登记应用名称、接口名称、接口地址、appid、appsecret、备注及适用范围。应用名称必填并有必填标识，appid与appsecret可空；填入接口地址时校验地址格式。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-064-STEP-02

外部依赖取消启用/停用，保存配置后即按适用范围供业务读取；旧停用标记不再阻断依赖。预评级仍须核对当前租户已配置预评分系统，登记成功不等于真实供应商已连通。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-064-STEP-03

外部依赖和智能体关联的适用范围使用默认收起的下拉多选，展开后按品牌分组，支持整组选中；收起显示已选租户标签，标签×可直接取消。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-064-STEP-04

适用范围由同一租户管理目录提供，按所选品牌与租户交集生效；每个租户必须属于所选品牌及操作者授权范围。共享行仅展示当前有权范围，跨范围保存保持原配置。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-064-STEP-05

企微配置并入应用接入的外部依赖，不再提供独立企微凭据编辑页或启停入口。原有效企微配置与适用范围继续可读，凭据不回显；租户独占配置和共享配置沿相同权限边界维护。

读取：无；写入：无

规则：GR-INTEGRATIONS

### LOCAL-064-STEP-06

租户管理员只维护本租户独占外部依赖、智能体关联及外部接入；超管按授予范围维护共享配置。共享行的本租户关联可读且只读，凭据与其他租户资料不对无权人员开放。

读取：FIELD-232, FIELD-233, FIELD-234, FIELD-235, FIELD-236；写入：无

规则：GR-INTEGRATIONS

## 分支与异常

### LOCAL-064-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-265-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS, CHECK-AC-371-INTEGRATIONS, CHECK-AC-372-INTEGRATIONS, CHECK-AC-373-INTEGRATIONS, CHECK-AC-374-INTEGRATIONS, CHECK-AC-375-INTEGRATIONS, CHECK-AC-235-INTEGRATIONS, CHECK-AC-236-INTEGRATIONS, CHECK-AC-395-INTEGRATIONS

## 完成后的状态

- 名称必填、可选标识/凭据与作用范围保存后直接供有权业务读取。

## 字段定义

- [FIELD-232](../field-specs.md#FIELD-232)
- [FIELD-233](../field-specs.md#FIELD-233)
- [FIELD-234](../field-specs.md#FIELD-234)
- [FIELD-235](../field-specs.md#FIELD-235)
- [FIELD-236](../field-specs.md#FIELD-236)

## 来源与验证

来源条目：acceptance:AC-235, acceptance:AC-236, acceptance:AC-265, acceptance:AC-267, acceptance:AC-371, acceptance:AC-372, acceptance:AC-373, acceptance:AC-374, acceptance:AC-375, acceptance:AC-395, features:FUNC-064, features:FUNC-064/boundary/business_rules/0, features:FUNC-064/boundary/business_rules/1, features:FUNC-064/boundary/business_rules/2, features:FUNC-064/boundary/business_rules/3, features:FUNC-064/boundary/business_rules/4, features:FUNC-064/boundary/exception_paths/0, pages:PAGE-2220, pages:PAGE-2220/fields/0, pages:PAGE-2220/fields/1, pages:PAGE-2220/fields/2, pages:PAGE-2220/fields/3, pages:PAGE-2220/fields/4, pages:PAGE-2220/source_specs/0/actions/0, scenarios:SC-041/alternate_flows/0, scenarios:SC-041/alternate_flows/0/steps/0, scenarios:SC-041/alternate_flows/1, scenarios:SC-041/alternate_flows/1/steps/0, scenarios:SC-041/main_flow/0, scenarios:SC-041/main_flow/1, scenarios:SC-041/main_flow/2, scenarios:SC-041/main_flow/3, scenarios:SC-041/postconditions/0, scenarios:SC-041/preconditions/0, scenarios:SC-094/alternate_flows/0, scenarios:SC-094/alternate_flows/0/steps/0, scenarios:SC-094/alternate_flows/1, scenarios:SC-094/alternate_flows/1/steps/0, scenarios:SC-094/main_flow/0, scenarios:SC-094/main_flow/1, scenarios:SC-094/main_flow/2, scenarios:SC-094/main_flow/3, scenarios:SC-094/postconditions/0, scenarios:SC-094/preconditions/0, sequences:SEQ-041/messages/0, sequences:SEQ-041/messages/1, sequences:SEQ-041/messages/2, sequences:SEQ-041/messages/3, sequences:SEQ-041/messages/4, sequences:SEQ-041/messages/5, sequences:SEQ-041/messages/6, sequences:SEQ-075/messages/0, sequences:SEQ-075/messages/1, sequences:SEQ-075/messages/2, sequences:SEQ-075/messages/3, sequences:SEQ-075/messages/4, sequences:SEQ-075/messages/5, sequences:SEQ-075/messages/6

验证：CHECK-AC-265-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS, CHECK-AC-371-INTEGRATIONS, CHECK-AC-372-INTEGRATIONS, CHECK-AC-373-INTEGRATIONS, CHECK-AC-374-INTEGRATIONS, CHECK-AC-375-INTEGRATIONS, CHECK-AC-235-INTEGRATIONS, CHECK-AC-236-INTEGRATIONS, CHECK-AC-395-INTEGRATIONS

## 实施任务

未声明；请结合范围说明核对。
