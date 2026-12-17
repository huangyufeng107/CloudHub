# LOCAL-106 提交本人通话质检申诉

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交本人通话质检申诉 · FUNC\-106](../features/FUNC-106.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-106

触发：有权人员发起提交本人通话质检申诉

## 前置条件

- 绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-106-STEP-01

已绑定坐席只能对本人已质检通话中尚未申诉的可申诉扣分细项及适用合规红线进行勾选，按原通话提交一份申诉。

读取：无；写入：无

规则：GR-QA

### LOCAL-106-STEP-02

申诉原因必填，按原质检记录、原通话和细项编号保存待审核状态、提交人及提交时间，可在本人质检申诉列表读回。

读取：无；写入：无

规则：GR-QA

### LOCAL-106-STEP-03

缺少原因、未选细项、同一细项已申诉、归属不符或写入失败时，不新建申诉，不改变原评分。

读取：无；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-106-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：缺少原因、未选细项、同一细项已申诉、归属不符或写入失败时，不新建申诉，不改变原评分。

涉及字段：无

验证：CHECK-AC-342-QA, CHECK-AC-343-QA, CHECK-AC-344-QA

## 完成后的状态

- 已绑定坐席只能对本人已质检通话中尚未申诉的可申诉扣分细项及适用合规红线进行勾选，按原通话提交一份申诉。；失败保留原有效数据并反馈可核对状态。
- 已绑定坐席只能对本人已质检通话中尚未申诉的可申诉扣分细项及适用合规红线进行勾选，按原通话提交一份申诉。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-342, acceptance:AC-343, acceptance:AC-344, features:FUNC-106, features:FUNC-106/boundary/business_rules/0, features:FUNC-106/boundary/business_rules/1, features:FUNC-106/boundary/business_rules/2, features:FUNC-106/boundary/exception_paths/0, pages:PAGE-21019/source_specs/0/actions/4, scenarios:SC-112/alternate_flows/0, scenarios:SC-112/alternate_flows/0/steps/0, scenarios:SC-112/main_flow/0, scenarios:SC-112/main_flow/1, scenarios:SC-112/main_flow/2, scenarios:SC-112/main_flow/3, scenarios:SC-112/postconditions/0, scenarios:SC-112/preconditions/0, sequences:SEQ-112/messages/0, sequences:SEQ-112/messages/1, sequences:SEQ-112/messages/2, sequences:SEQ-112/messages/3, sequences:SEQ-112/messages/4

验证：CHECK-AC-342-QA, CHECK-AC-343-QA, CHECK-AC-344-QA

## 实施任务

未声明；请结合范围说明核对。
