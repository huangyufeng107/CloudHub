# LOCAL-055 查询导入批次培育及交接统计

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询导入批次培育及交接统计 · FUNC\-055](../features/FUNC-055.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-055

触发：有报表权限的租户人员需要核对某天网批次从导入到交接的数据。

## 前置条件

- 有报表权限的租户人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-REPORTS](../global-logic.md#GR-REPORTS)

## 输入与输出

输入：

输出：[FIELD-227](../field-specs.md#FIELD-227)、[FIELD-228](../field-specs.md#FIELD-228)、[FIELD-229](../field-specs.md#FIELD-229)

## 处理步骤

### LOCAL-055-STEP-01

按授权租户和天网批次查询各阶段统计及交接对账。

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-055-STEP-02

通话使用实际话单。内部按各实际接收目标的独立流水核对，外部受理、下载包和门店实收各采各自凭据。

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-055-STEP-03

原次重送复用既有事实；门店实收缺证时按待核。

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-055-STEP-04

获授权坐席可看到分配给自己的导入批次及其中任务；关联本人任务使用实际承接/分配关系，不只按创建人过滤。管理员按原授权范围查看，未分配给本人的其他任务不因共享批次而开放。

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-055-STEP-05

原事项、实际提交、各目标明确受理及门店实收分开统计。同号原生/派生明细仅用可核实关系，重复事件不增加原次数。

读取：FIELD-227, FIELD-228, FIELD-229；写入：无

规则：GR-REPORTS

## 分支与异常

### LOCAL-055-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-224 同一来源重送复用原事实，不增加漏斗计数；不能用其他租户的记录或用某种交接结果替代另外一种结果。

涉及字段：无

验证：CHECK-AC-221-REPORTS, CHECK-AC-222-REPORTS, CHECK-AC-224-REPORTS, CHECK-AC-461-REPORTS

## 完成后的状态

- 按授权租户和批次统计导入、培育和已提交的交接，按实际凭据区分目标状态。

## 字段定义

- [FIELD-227](../field-specs.md#FIELD-227)
- [FIELD-228](../field-specs.md#FIELD-228)
- [FIELD-229](../field-specs.md#FIELD-229)

## 来源与验证

来源条目：acceptance:AC-221, acceptance:AC-222, acceptance:AC-224, acceptance:AC-461, features:FUNC-055, features:FUNC-055/boundary/business_rules/0, features:FUNC-055/boundary/business_rules/1, features:FUNC-055/boundary/business_rules/2, features:FUNC-055/boundary/business_rules/3, features:FUNC-055/boundary/business_rules/4, features:FUNC-055/boundary/exception_paths/0, pages:PAGE-2209, pages:PAGE-2209/fields/0, pages:PAGE-2209/fields/1, pages:PAGE-2209/fields/2, pages:PAGE-2209/source_specs/0/actions/0, scenarios:SC-068/alternate_flows/0, scenarios:SC-068/alternate_flows/0/steps/0, scenarios:SC-068/alternate_flows/1, scenarios:SC-068/alternate_flows/1/steps/0, scenarios:SC-068/alternate_flows/2, scenarios:SC-068/alternate_flows/2/steps/0, scenarios:SC-068/alternate_flows/3, scenarios:SC-068/alternate_flows/3/steps/0, scenarios:SC-068/main_flow/0, scenarios:SC-068/main_flow/1, scenarios:SC-068/main_flow/2, scenarios:SC-068/main_flow/3, scenarios:SC-068/postconditions/0, scenarios:SC-068/preconditions/0, sequences:SEQ-068/messages/0, sequences:SEQ-068/messages/1, sequences:SEQ-068/messages/2, sequences:SEQ-068/messages/3, sequences:SEQ-068/messages/4, sequences:SEQ-068/messages/5, sequences:SEQ-068/messages/6, sequences:SEQ-068/messages/7, sequences:SEQ-068/messages/8, sequences:SEQ-068/messages/9

验证：CHECK-AC-221-REPORTS, CHECK-AC-222-REPORTS, CHECK-AC-224-REPORTS, CHECK-AC-461-REPORTS

## 实施任务

未声明；请结合范围说明核对。
