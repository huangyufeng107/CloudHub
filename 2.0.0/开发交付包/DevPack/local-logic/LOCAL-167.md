# LOCAL-167 保存下发模板草稿

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存下发模板草稿 · FUNC\-167](../features/FUNC-167.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-167

触发：保存下发模板草稿

## 前置条件

- 本租户有权配置人员
- 本系统核验当前权限、原业务对象、保存意图及可追溯结果；外部真实接口与联调另核。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-167-R20-S01

分类名称最小业务校验，未完成业务配置可保留。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-167-R20-S02

父子本次修改原子保存，共享未改对象仅引用。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-167-R20-S03

重开恢复草稿，历史绑定版本保持。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-167-R20-S04

下发配置新建入口及列表展示当前品牌可见的全部一级分类，按一级联动适用二级。没有可用二级时明确提示；既有模板回显所绑定的一级和二级，不重绑分类、模板或已在途任务。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-167-R20-S05

草稿中取消固定数量模式的录入、回显和必填约束，原草稿权限控制和原子语义保留。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-167-R20-S06

下发模板草稿可保存各行的取值方式及未完成输入，重新打开回显；固定值未设置或 AI 来源不适用时，在正式保存及启用校验提示。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-167-R20-B01

条件：该业务操作出现以下边界情形。

结果：权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。

涉及字段：无

验证：CHECK-AC-481-DELIVERY, CHECK-AC-482-DELIVERY, CHECK-AC-483-DELIVERY, CHECK-AC-484-DELIVERY, CHECK-AC-487-DELIVERY, CHECK-AC-488-DELIVERY, CHECK-AC-489-DELIVERY, CHECK-AC-560-DELIVERY

## 完成后的状态

- 在有权二级分类下保存下发模板草稿，恢复可编辑的两类规则、目标渠道、接收系统与审核要求。
- 在有权二级分类下保存下发模板草稿，恢复可编辑的两类规则、目标渠道、接收系统与审核要求。 下发模板草稿可保存各行的取值方式及未完成输入，重新打开回显；固定值未设置或 AI 来源不适用时，在正式保存及启用校验提示。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-481, acceptance:AC-482, acceptance:AC-483, acceptance:AC-484, acceptance:AC-487, acceptance:AC-488, acceptance:AC-489, acceptance:AC-560, features:FUNC-167, features:FUNC-167/boundary/business_rules/0, features:FUNC-167/boundary/business_rules/1, features:FUNC-167/boundary/business_rules/2, features:FUNC-167/boundary/business_rules/3, features:FUNC-167/boundary/business_rules/4, features:FUNC-167/boundary/business_rules/5, features:FUNC-167/boundary/business_rules/6, features:FUNC-167/boundary/exception_paths/0, pages:PAGE-21013/source_specs/0/actions/6, scenarios:SC-152/alternate_flows/0, scenarios:SC-152/alternate_flows/0/steps/0, scenarios:SC-152/alternate_flows/1, scenarios:SC-152/alternate_flows/1/steps/0, scenarios:SC-152/alternate_flows/2, scenarios:SC-152/alternate_flows/2/steps/0, scenarios:SC-152/alternate_flows/3, scenarios:SC-152/alternate_flows/3/steps/0, scenarios:SC-152/main_flow/0, scenarios:SC-152/main_flow/1, scenarios:SC-152/main_flow/2, scenarios:SC-152/main_flow/3, scenarios:SC-152/main_flow/4, scenarios:SC-152/main_flow/5, scenarios:SC-152/postconditions/0, scenarios:SC-152/preconditions/0, sequences:SEQ-152/messages/0, sequences:SEQ-152/messages/1, sequences:SEQ-152/messages/2, sequences:SEQ-152/messages/3, sequences:SEQ-152/messages/4, sequences:SEQ-152/messages/5, sequences:SEQ-152/messages/6, sequences:SEQ-152/messages/7, sequences:SEQ-152/messages/8, sequences:SEQ-152/messages/9, features:FUNC-167/boundary/business_rules/7, features:FUNC-167/boundary/business_rules/8

验证：CHECK-AC-481-DELIVERY, CHECK-AC-482-DELIVERY, CHECK-AC-483-DELIVERY, CHECK-AC-484-DELIVERY, CHECK-AC-487-DELIVERY, CHECK-AC-488-DELIVERY, CHECK-AC-489-DELIVERY, CHECK-AC-560-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
