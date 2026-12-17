# LOCAL-078 提交原轮下发审核

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交原轮下发审核 · FUNC\-078](../features/FUNC-078.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-078

触发：原事项要求审核且门店集合、接收目标与拟发送字段全量可核，负责坐席提交。

## 前置条件

- 本轮跟进坐席
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-CORE-25](../field-specs.md#FIELD-CORE-25)

## 处理步骤

### LOCAL-078-STEP-01

本系统保存一笔原任务原轮的待审核申请，尚无下发流水。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-078-STEP-02

待下发提交审核前按原轮和绑定版本核对并记录拟发送内容；缺必填字段不创建审核、不发送。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-078-STEP-03

相同原任务、轮次、命中类型及门店集合的重复提审复用原处理。零门店待确认或目标未核实时不创建待审核申请。

读取：FIELD-CORE-25；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-078-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：重复、越权和失效目标拒绝；审批驳回后可重新提审。

涉及字段：无

验证：CHECK-AC-310-DELIVERY, CHECK-AC-311-DELIVERY, CHECK-AC-312-DELIVERY, CHECK-AC-547-DELIVERY, CHECK-AC-573-DELIVERY

## 完成后的状态

- 负责坐席在原事项核对齐备后，提交绑定当前门店集合及拟发送字段的一笔审核申请。

## 字段定义

- [FIELD-CORE-25](../field-specs.md#FIELD-CORE-25)

## 来源与验证

来源条目：acceptance:AC-310, acceptance:AC-311, acceptance:AC-312, acceptance:AC-547, acceptance:AC-573, features:FUNC-078, features:FUNC-078/boundary/business_rules/0, features:FUNC-078/boundary/business_rules/1, features:FUNC-078/boundary/business_rules/2, features:FUNC-078/boundary/exception_paths/0, pages:PAGE-2202/source_specs/0/actions/9, scenarios:SC-100/alternate_flows/0, scenarios:SC-100/alternate_flows/0/steps/0, scenarios:SC-100/alternate_flows/1, scenarios:SC-100/alternate_flows/1/steps/0, scenarios:SC-100/alternate_flows/2, scenarios:SC-100/alternate_flows/2/steps/0, scenarios:SC-100/alternate_flows/3, scenarios:SC-100/alternate_flows/3/steps/0, scenarios:SC-100/alternate_flows/4, scenarios:SC-100/alternate_flows/4/steps/0, scenarios:SC-100/main_flow/0, scenarios:SC-100/main_flow/1, scenarios:SC-100/main_flow/2, scenarios:SC-100/main_flow/3, scenarios:SC-100/postconditions/0, scenarios:SC-100/preconditions/0, sequences:SEQ-100/messages/0, sequences:SEQ-100/messages/1, sequences:SEQ-100/messages/2, sequences:SEQ-100/messages/3, sequences:SEQ-100/messages/4, sequences:SEQ-100/messages/5, sequences:SEQ-100/messages/6, sequences:SEQ-100/messages/7, sequences:SEQ-100/messages/8

验证：CHECK-AC-310-DELIVERY, CHECK-AC-311-DELIVERY, CHECK-AC-312-DELIVERY, CHECK-AC-547-DELIVERY, CHECK-AC-573-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
