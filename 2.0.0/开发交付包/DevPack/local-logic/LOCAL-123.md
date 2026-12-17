# LOCAL-123 保存AI业务场景及准确任务关联

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存AI业务场景及准确任务关联 · FUNC\-123](../features/FUNC-123.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-123

触发：提交创建或编辑场景

## 前置条件

- 有对应AI模块和页面权限的人员
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：[FIELD-169](../field-specs.md#FIELD-169)、[FIELD-170](../field-specs.md#FIELD-170)、[FIELD-171](../field-specs.md#FIELD-171)

## 处理步骤

### LOCAL-123-STEP-01

AI业务场景及AI外呼任务需要引用租户时统一读取本系统租户管理数据；普通创建账号按其授权租户列表读取，超管按其全部品牌管理授权读取对应租户，不另造名称列表或示例租户。

读取：无；写入：无

规则：GR-AI

### LOCAL-123-STEP-02

场景、任务与培育目标目录使用稳定租户ID和任务/场景关联ID保存归属；名称只展示，重名、改名或无明确归属的旧示例不得靠名称或当前打开者自动归属。

读取：无；写入：无

规则：GR-AI

### LOCAL-123-STEP-03

读取和保存时校验账号、当前租户、品牌、AI模块及对应页面权限；不可用租户不可选择，权限或目录失效显示原因并保留已保存状态，不借配置读取扩展数据权限。

读取：无；写入：无

规则：GR-AI

### LOCAL-123-STEP-04

保存AI业务场景后，AI外呼任务列表与培育策略目标目录均读取已保存的相同场景/任务关联；返回后或重新读取可见新保存关联，未保存草稿不进入目录。

读取：无；写入：无

规则：GR-AI

### LOCAL-123-STEP-05

本地已关联状态与供应商平台任务状态区分。仅本地关联时不伪称平台任务已创建、已运行或已拨打，不复制已有平台任务，不虚构外呼统计。

读取：FIELD-169, FIELD-170, FIELD-171；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-123-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-385-AI, CHECK-AC-386-AI, CHECK-AC-387-AI, CHECK-AC-388-AI, CHECK-AC-389-AI, CHECK-AC-394-AI

## 完成后的状态

- 已保存场景、AI任务列表和培育目标目录读取同一稳定归属与任务关联。

## 字段定义

- [FIELD-169](../field-specs.md#FIELD-169)
- [FIELD-170](../field-specs.md#FIELD-170)
- [FIELD-171](../field-specs.md#FIELD-171)

## 来源与验证

来源条目：acceptance:AC-385, acceptance:AC-386, acceptance:AC-387, acceptance:AC-388, acceptance:AC-389, acceptance:AC-394, features:FUNC-123, features:FUNC-123/boundary/business_rules/0, features:FUNC-123/boundary/business_rules/1, features:FUNC-123/boundary/exception_paths/0, pages:PAGE-2110, pages:PAGE-2110/fields/0, pages:PAGE-2110/fields/1, pages:PAGE-2110/fields/2, pages:PAGE-2110/source_specs/0/actions/0, scenarios:SC-125/alternate_flows/0, scenarios:SC-125/alternate_flows/0/steps/0, scenarios:SC-125/alternate_flows/1, scenarios:SC-125/alternate_flows/1/steps/0, scenarios:SC-125/main_flow/0, scenarios:SC-125/main_flow/1, scenarios:SC-125/main_flow/2, scenarios:SC-125/main_flow/3, scenarios:SC-125/main_flow/4, scenarios:SC-125/postconditions/0, scenarios:SC-125/preconditions/0, sequences:SEQ-125/messages/0, sequences:SEQ-125/messages/1, sequences:SEQ-125/messages/2, sequences:SEQ-125/messages/3, sequences:SEQ-125/messages/4, sequences:SEQ-125/messages/5, sequences:SEQ-125/messages/6, sequences:SEQ-125/messages/7

验证：CHECK-AC-385-AI, CHECK-AC-386-AI, CHECK-AC-387-AI, CHECK-AC-388-AI, CHECK-AC-389-AI, CHECK-AC-394-AI

## 实施任务

未声明；请结合范围说明核对。
