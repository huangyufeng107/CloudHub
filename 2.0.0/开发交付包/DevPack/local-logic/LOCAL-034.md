# LOCAL-034 归档本轮企微回包

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [归档本轮企微回包 · FUNC\-034](../features/FUNC-034.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-034

触发：已确认该轮推送成功，收到能核对原任务和企微回访编号的进展或完成回包

## 前置条件

- 逻辑上由企微回传方发起，智能培育系统核验并归档
- 智能培育系统负责本业务操作、授权与可核对结果。 外部能力见 API-012，按 G2 用逻辑接口或模拟结果进行分析；真实协议与提供方内部实现不在此功能中定义。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-034-STEP-01

以原培育任务 ID 和本轮企微回访 ID 归入当前轮次，并区分进展、完成及无效或已处理事件。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-034-STEP-02

有效新进展只登记原轮跟进事实，并用系统收到时间交 FUNC-035 更新本轮计时。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-034-STEP-03

首次有效完成按原轮归档适用结果并结束本轮计时，交 FUNC-043 判定下发及触发去向。明确未命中且可继续时由 FUNC-017 判直属后续组。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-034-STEP-04

错轮、缺标识、无效、重复或迟到事件沿原记录核对。企微轮的通话状态及标签不适用。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-034-STEP-05

完成后按绑定模板、下发通道和适用审核开关分流。只有明确不下发时，才把原轮完成事实交直属续培判定。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-034-STEP-06

有效完成且原轮下发命中时，零门店在原轮登记下发待确认，后续重复回包复用原事项。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-034-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-136 进展回包只登记该轮跟进，当前轮保持进行中。缺少标识、标识相互不匹配或无法归入当前轮的回包不得推进。重复完成回包沿原办理结果核对，不重复归档或推进。

涉及字段：无

验证：CHECK-AC-134-QUEUE, CHECK-AC-135-QUEUE, CHECK-AC-136-QUEUE, CHECK-AC-137-QUEUE, CHECK-AC-139-QUEUE, CHECK-AC-140-QUEUE, CHECK-AC-205-QUEUE, CHECK-AC-206-QUEUE, CHECK-AC-207-QUEUE, CHECK-AC-571-QUEUE

## 完成后的状态

- 按原任务和原轮归档有效企微完成回包，将当轮事实交绑定下发规则判定。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-134, acceptance:AC-135, acceptance:AC-136, acceptance:AC-137, acceptance:AC-139, acceptance:AC-140, acceptance:AC-205, acceptance:AC-206, acceptance:AC-207, acceptance:AC-571, features:FUNC-034, features:FUNC-034/boundary/business_rules/0, features:FUNC-034/boundary/business_rules/1, features:FUNC-034/boundary/business_rules/2, features:FUNC-034/boundary/business_rules/3, features:FUNC-034/boundary/exception_paths/0, pages:PAGE-2202/source_specs/0/actions/8, scenarios:SC-062/alternate_flows/0, scenarios:SC-062/alternate_flows/0/steps/0, scenarios:SC-062/alternate_flows/1, scenarios:SC-062/alternate_flows/1/steps/0, scenarios:SC-062/alternate_flows/2, scenarios:SC-062/alternate_flows/2/steps/0, scenarios:SC-062/alternate_flows/3, scenarios:SC-062/alternate_flows/3/steps/0, scenarios:SC-062/alternate_flows/4, scenarios:SC-062/alternate_flows/4/steps/0, scenarios:SC-062/alternate_flows/5, scenarios:SC-062/alternate_flows/5/steps/0, scenarios:SC-062/alternate_flows/6, scenarios:SC-062/alternate_flows/6/steps/0, scenarios:SC-062/alternate_flows/7, scenarios:SC-062/alternate_flows/7/steps/0, scenarios:SC-062/alternate_flows/8, scenarios:SC-062/alternate_flows/8/steps/0, scenarios:SC-062/alternate_flows/9, scenarios:SC-062/alternate_flows/9/steps/0, scenarios:SC-062/main_flow/0, scenarios:SC-062/main_flow/1, scenarios:SC-062/main_flow/2, scenarios:SC-062/main_flow/3, scenarios:SC-062/main_flow/4, scenarios:SC-062/main_flow/5, scenarios:SC-062/main_flow/6, scenarios:SC-062/postconditions/0, scenarios:SC-062/preconditions/0, scenarios:SC-062/preconditions/1, sequences:SEQ-062/messages/0, sequences:SEQ-062/messages/1, sequences:SEQ-062/messages/10, sequences:SEQ-062/messages/11, sequences:SEQ-062/messages/12, sequences:SEQ-062/messages/13, sequences:SEQ-062/messages/14, sequences:SEQ-062/messages/15, sequences:SEQ-062/messages/16, sequences:SEQ-062/messages/2, sequences:SEQ-062/messages/3, sequences:SEQ-062/messages/4, sequences:SEQ-062/messages/5, sequences:SEQ-062/messages/6, sequences:SEQ-062/messages/7, sequences:SEQ-062/messages/8, sequences:SEQ-062/messages/9

验证：CHECK-AC-134-QUEUE, CHECK-AC-135-QUEUE, CHECK-AC-136-QUEUE, CHECK-AC-137-QUEUE, CHECK-AC-139-QUEUE, CHECK-AC-140-QUEUE, CHECK-AC-205-QUEUE, CHECK-AC-206-QUEUE, CHECK-AC-207-QUEUE, CHECK-AC-571-QUEUE

## 实施任务

未声明；请结合范围说明核对。
