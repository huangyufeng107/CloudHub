# LOCAL-002 追溯一条天网来件的办理结果

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [追溯一条天网来件的办理结果 · FUNC\-002](../features/FUNC-002.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-002

触发：从导入批次打开某条已登记来件，核对其后续办理结果

## 前置条件

- 有权查看该来件的业务人员
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：[FIELD-206](../field-specs.md#FIELD-206)、[FIELD-207](../field-specs.md#FIELD-207)、[FIELD-208](../field-specs.md#FIELD-208)、[FIELD-209](../field-specs.md#FIELD-209)、[FIELD-210](../field-specs.md#FIELD-210)、[FIELD-211](../field-specs.md#FIELD-211)、[FIELD-212](../field-specs.md#FIELD-212)、[FIELD-213](../field-specs.md#FIELD-213)、[FIELD-214](../field-specs.md#FIELD-214)、[FIELD-215](../field-specs.md#FIELD-215)、[FIELD-216](../field-specs.md#FIELD-216)、[FIELD-217](../field-specs.md#FIELD-217)、[FIELD-218](../field-specs.md#FIELD-218)、[FIELD-244](../field-specs.md#FIELD-244)

## 处理步骤

### LOCAL-002-STEP-01

核对原来件、所选承接方式、原任务和已发生的回访、企微或下发记录。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-002-STEP-02

同请求重送沿原记录。唯一同源在途续办保留任务、轮次和绑定版本。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-002-STEP-03

同号窗口续件可追溯窗口首笔任务。导入批次显示来源应用、原生线索的传入与本地编码、同步培育结果及本笔实际下发门店。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-002-STEP-04

接入直发以实际接入策略和已保存的关联为准。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-002-STEP-05

从业务名单联查原来件及准确生成的业务，外呼由分配规则承接。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-002-STEP-06

从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 天网来件明细显示原始字段、处理原因与去向，下方不展开清洗轨迹。清洗、过滤和匹配证据保留在处理记录中。

读取：FIELD-206, FIELD-207, FIELD-208, FIELD-209, FIELD-210, FIELD-211, FIELD-212, FIELD-213, FIELD-214, FIELD-215, FIELD-216, FIELD-217, FIELD-218, FIELD-244；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-002-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-021 相同租户、来源应用和请求标识同时匹配原请求时，按原次返回处理中状态或已完成结果。同次来件记录及后续处理不会因重送新增一份。

涉及字段：无

验证：CHECK-AC-003-INTAKE, CHECK-AC-004-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-104-INTAKE, CHECK-AC-105-INTAKE, CHECK-AC-106-INTAKE, CHECK-AC-515-INTAKE, CHECK-AC-516-INTAKE

## 完成后的状态

- 从批次来件追溯该线索对应的培育任务、轮次和下发结果，核对分配规则、绑定版本及编码关系。

## 字段定义

- [FIELD-206](../field-specs.md#FIELD-206)
- [FIELD-207](../field-specs.md#FIELD-207)
- [FIELD-208](../field-specs.md#FIELD-208)
- [FIELD-209](../field-specs.md#FIELD-209)
- [FIELD-210](../field-specs.md#FIELD-210)
- [FIELD-211](../field-specs.md#FIELD-211)
- [FIELD-212](../field-specs.md#FIELD-212)
- [FIELD-213](../field-specs.md#FIELD-213)
- [FIELD-214](../field-specs.md#FIELD-214)
- [FIELD-215](../field-specs.md#FIELD-215)
- [FIELD-216](../field-specs.md#FIELD-216)
- [FIELD-217](../field-specs.md#FIELD-217)
- [FIELD-218](../field-specs.md#FIELD-218)
- [FIELD-244](../field-specs.md#FIELD-244)

## 来源与验证

来源条目：acceptance:AC-003, acceptance:AC-004, acceptance:AC-021, acceptance:AC-104, acceptance:AC-105, acceptance:AC-106, acceptance:AC-515, acceptance:AC-516, features:FUNC-002, features:FUNC-002/boundary/business_rules/0, features:FUNC-002/boundary/business_rules/1, features:FUNC-002/boundary/business_rules/2, features:FUNC-002/boundary/business_rules/3, features:FUNC-002/boundary/business_rules/4, features:FUNC-002/boundary/business_rules/5, features:FUNC-002/boundary/business_rules/6, features:FUNC-002/boundary/business_rules/7, features:FUNC-002/boundary/business_rules/8, features:FUNC-002/boundary/exception_paths/0, pages:PAGE-2204, pages:PAGE-2204/fields/0, pages:PAGE-2204/fields/1, pages:PAGE-2204/fields/10, pages:PAGE-2204/fields/11, pages:PAGE-2204/fields/12, pages:PAGE-2204/fields/2, pages:PAGE-2204/fields/3, pages:PAGE-2204/fields/4, pages:PAGE-2204/fields/5, pages:PAGE-2204/fields/6, pages:PAGE-2204/fields/7, pages:PAGE-2204/fields/8, pages:PAGE-2204/fields/9, pages:PAGE-2204/source_specs/0/actions/1, pages:PAGE-2226, pages:PAGE-2226/fields/0, pages:PAGE-2226/source_specs/0/actions/0, scenarios:SC-002/alternate_flows/0, scenarios:SC-002/alternate_flows/0/steps/0, scenarios:SC-002/alternate_flows/0/steps/1, scenarios:SC-002/main_flow/0, scenarios:SC-002/main_flow/1, scenarios:SC-002/main_flow/2, scenarios:SC-002/main_flow/3, scenarios:SC-002/postconditions/0, scenarios:SC-002/preconditions/0, scenarios:SC-009/alternate_flows/0, scenarios:SC-009/alternate_flows/0/steps/0, scenarios:SC-009/alternate_flows/1, scenarios:SC-009/alternate_flows/1/steps/0, scenarios:SC-009/alternate_flows/1/steps/1, scenarios:SC-009/alternate_flows/2, scenarios:SC-009/alternate_flows/2/steps/0, scenarios:SC-009/main_flow/0, scenarios:SC-009/main_flow/1, scenarios:SC-009/main_flow/2, scenarios:SC-009/main_flow/3, scenarios:SC-009/postconditions/0, scenarios:SC-009/preconditions/0, scenarios:SC-022/alternate_flows/0, scenarios:SC-022/alternate_flows/0/steps/0, scenarios:SC-022/alternate_flows/1, scenarios:SC-022/alternate_flows/1/steps/0, scenarios:SC-022/alternate_flows/2, scenarios:SC-022/alternate_flows/2/steps/0, scenarios:SC-022/alternate_flows/3, scenarios:SC-022/alternate_flows/3/steps/0, scenarios:SC-022/alternate_flows/4, scenarios:SC-022/alternate_flows/4/steps/0, scenarios:SC-022/main_flow/0, scenarios:SC-022/main_flow/1, scenarios:SC-022/main_flow/2, scenarios:SC-022/postconditions/0, scenarios:SC-022/preconditions/0, scenarios:SC-040/alternate_flows/0, scenarios:SC-040/alternate_flows/0/steps/0, scenarios:SC-040/alternate_flows/1, scenarios:SC-040/alternate_flows/1/steps/0, scenarios:SC-040/alternate_flows/2, scenarios:SC-040/alternate_flows/2/steps/0, scenarios:SC-040/main_flow/0, scenarios:SC-040/main_flow/1, scenarios:SC-040/main_flow/2, scenarios:SC-040/postconditions/0, scenarios:SC-040/postconditions/1, scenarios:SC-040/preconditions/0, scenarios:SC-158/alternate_flows/0, scenarios:SC-158/alternate_flows/0/steps/0, scenarios:SC-158/main_flow/0, scenarios:SC-158/main_flow/1, scenarios:SC-158/main_flow/2, scenarios:SC-158/postconditions/0, scenarios:SC-158/preconditions/0, sequences:SEQ-002/messages/0, sequences:SEQ-002/messages/1, sequences:SEQ-002/messages/2, sequences:SEQ-002/messages/3, sequences:SEQ-002/messages/4, sequences:SEQ-002/messages/5, sequences:SEQ-009/messages/0, sequences:SEQ-009/messages/1, sequences:SEQ-009/messages/2, sequences:SEQ-009/messages/3, sequences:SEQ-009/messages/4, sequences:SEQ-009/messages/5, sequences:SEQ-009/messages/6, sequences:SEQ-009/messages/7, sequences:SEQ-022/messages/0, sequences:SEQ-022/messages/1, sequences:SEQ-022/messages/2, sequences:SEQ-022/messages/3, sequences:SEQ-022/messages/4, sequences:SEQ-022/messages/5, sequences:SEQ-022/messages/6, sequences:SEQ-022/messages/7, sequences:SEQ-040/messages/0, sequences:SEQ-040/messages/1, sequences:SEQ-040/messages/10, sequences:SEQ-040/messages/2, sequences:SEQ-040/messages/3, sequences:SEQ-040/messages/4, sequences:SEQ-040/messages/5, sequences:SEQ-040/messages/6, sequences:SEQ-040/messages/7, sequences:SEQ-040/messages/8, sequences:SEQ-040/messages/9, sequences:SEQ-158/messages/0, sequences:SEQ-158/messages/1, sequences:SEQ-158/messages/2, sequences:SEQ-158/messages/3, sequences:SEQ-158/messages/4

验证：CHECK-AC-003-INTAKE, CHECK-AC-004-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-104-INTAKE, CHECK-AC-105-INTAKE, CHECK-AC-106-INTAKE, CHECK-AC-515-INTAKE, CHECK-AC-516-INTAKE

## 实施任务

未声明；请结合范围说明核对。
