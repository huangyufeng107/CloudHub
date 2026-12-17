# LOCAL-036 保存智能体百炼应用配置

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存智能体百炼应用配置 · FUNC\-036](../features/FUNC-036.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-036

触发：提交所选内置或自定义智能体的应用配置

## 前置条件

- 有权租户管理员或超管
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：[FIELD-045](../field-specs.md#FIELD-045)、[FIELD-046](../field-specs.md#FIELD-046)、[FIELD-047](../field-specs.md#FIELD-047)、[FIELD-048](../field-specs.md#FIELD-048)、[FIELD-049](../field-specs.md#FIELD-049)、[FIELD-141](../field-specs.md#FIELD-141)、[FIELD-142](../field-specs.md#FIELD-142)、[FIELD-143](../field-specs.md#FIELD-143)、[FIELD-144](../field-specs.md#FIELD-144)、[FIELD-145](../field-specs.md#FIELD-145)、[FIELD-146](../field-specs.md#FIELD-146)、[FIELD-147](../field-specs.md#FIELD-147)

## 处理步骤

### LOCAL-036-STEP-01

有权租户管理员或超管在智能体关联维护名称、百炼应用配置、适用范围和备注；内置与自定义表单一致，配置结果在有权范围可核对。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-02

配置使用现有百炼应用，不创建云端智能体，也不依赖应用接入→外部依赖的百炼接口目录。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-03

同租户智能填单与通话分析仍须使用不同应用 ID；出现冲突不得静默共用。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-04

保留智能话术推荐、线索智能评级、智能填单、通话分析、智能质检及独立自定义智能体；自定义登记不改变内置能力绑定，门店智能推荐不恢复。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-05

直接填写应用 ID 和 API Key，两项初次配置必填；业务空间 ID 可填写、可清空。已有同一应用配置，密钥留空保留；换应用 ID 必须重填。密钥不在列表、回显和操作记录中暴露，原型只保存测试密钥摘要，不发送供应商请求。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-06

租户、品牌、配置版本及原有权限继续核验；共享配置只读，失效关联不能当作已成功调用；更换业务空间不得沿用旧连接身份。

读取：无；写入：无

规则：GR-FILL

### LOCAL-036-STEP-07

旧目录引用及旧纯应用 ID 记录不批量迁移、不按 ID 猜测匹配；有权人员显式补填密钥后保存直接配置，内置关联仍可解除。

读取：FIELD-045, FIELD-046, FIELD-047, FIELD-048, FIELD-049, FIELD-141, FIELD-142, FIELD-143, FIELD-144, FIELD-145, FIELD-146, FIELD-147；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-036-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-225-FILL, CHECK-AC-226-FILL, CHECK-AC-238-FILL, CHECK-AC-373-FILL, CHECK-AC-374-FILL, CHECK-AC-376-FILL, CHECK-AC-377-FILL, CHECK-AC-378-FILL, CHECK-AC-396-FILL, CHECK-AC-395-FILL

## 完成后的状态

- 按能力保存百炼应用配置、凭据配置状态、可选业务空间及适用范围，内置和自定义表单一致。

## 字段定义

- [FIELD-045](../field-specs.md#FIELD-045)
- [FIELD-046](../field-specs.md#FIELD-046)
- [FIELD-047](../field-specs.md#FIELD-047)
- [FIELD-048](../field-specs.md#FIELD-048)
- [FIELD-049](../field-specs.md#FIELD-049)
- [FIELD-141](../field-specs.md#FIELD-141)
- [FIELD-142](../field-specs.md#FIELD-142)
- [FIELD-143](../field-specs.md#FIELD-143)
- [FIELD-144](../field-specs.md#FIELD-144)
- [FIELD-145](../field-specs.md#FIELD-145)
- [FIELD-146](../field-specs.md#FIELD-146)
- [FIELD-147](../field-specs.md#FIELD-147)

## 来源与验证

来源条目：acceptance:AC-225, acceptance:AC-226, acceptance:AC-238, acceptance:AC-373, acceptance:AC-374, acceptance:AC-376, acceptance:AC-377, acceptance:AC-378, acceptance:AC-395, acceptance:AC-396, features:FUNC-036, features:FUNC-036/boundary/business_rules/0, features:FUNC-036/boundary/business_rules/1, features:FUNC-036/boundary/business_rules/2, features:FUNC-036/boundary/business_rules/3, features:FUNC-036/boundary/exception_paths/0, interfaces:API-018/request_fields/0, interfaces:API-018/request_fields/1, interfaces:API-018/request_fields/2, interfaces:API-018/request_fields/3, interfaces:API-018/response_fields/0, pages:PAGE-21022, pages:PAGE-21022/fields/0, pages:PAGE-21022/fields/1, pages:PAGE-21022/fields/2, pages:PAGE-21022/fields/3, pages:PAGE-21022/fields/4, pages:PAGE-21022/fields/5, pages:PAGE-21022/fields/6, pages:PAGE-21022/source_specs/0/actions/0, scenarios:SC-035/alternate_flows/0, scenarios:SC-035/alternate_flows/0/steps/0, scenarios:SC-035/alternate_flows/1, scenarios:SC-035/alternate_flows/1/steps/0, scenarios:SC-035/main_flow/0, scenarios:SC-035/main_flow/1, scenarios:SC-035/main_flow/2, scenarios:SC-035/main_flow/3, scenarios:SC-035/postconditions/0, scenarios:SC-035/preconditions/0, sequences:SEQ-035/messages/0, sequences:SEQ-035/messages/1, sequences:SEQ-035/messages/2, sequences:SEQ-035/messages/3, sequences:SEQ-035/messages/4, sequences:SEQ-035/messages/5, sequences:SEQ-035/messages/6

验证：CHECK-AC-225-FILL, CHECK-AC-226-FILL, CHECK-AC-238-FILL, CHECK-AC-373-FILL, CHECK-AC-374-FILL, CHECK-AC-376-FILL, CHECK-AC-377-FILL, CHECK-AC-378-FILL, CHECK-AC-396-FILL, CHECK-AC-395-FILL

## 实施任务

未声明；请结合范围说明核对。
