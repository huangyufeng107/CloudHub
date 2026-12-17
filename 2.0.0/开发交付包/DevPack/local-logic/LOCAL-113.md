# LOCAL-113 后台按截止时点提交结束通话

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [后台按截止时点提交结束通话 · FUNC\-113](../features/FUNC-113.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-113

触发：后台截止时点到达

## 前置条件

- 智能培育系统后台调度
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-TELEPHONY](../global-logic.md#GR-TELEPHONY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-113-STEP-01

后台定时收集截止时间前本租户已结束坐席通话，含云呼叫话单及培育人工/预外呼，同轮重拨按独立通话编号处理；不纳入草稿、未实际执行的取消或范围外话单。本地演示为北京时间每日02:00，并在有权租户环境恢复后补跑，不提供手动执行页面。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-02

后台读取当前租户有效智能质检关联，冻结已有有效评分规则或内置规则的版本，按原通话去重后分批提交API-026逻辑请求；按品牌租户、原通话、任务、轮次、坐席账号、请求、Agent引用与当次评分版本验证回包。有效细项形成质检明细，无需质检保留原因。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-03

无可用Agent或原坐席归属不明时保留后台待处理；请求超时、空回包、错配或判分无效时记录失败原因，不形成有效评分。本轮不恢复模型维护或任务记录/人工重试UI；仅有本地模拟证据，生产周期、接口、媒体和补偿待核。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-04

所有角色均不提供质检任务记录及质检模型配置菜单、查询、新建、编辑、启用或手动执行/失败重试页面；旧页面地址不恢复这些操作。定时执行保持后台能力，结果按权限在质检明细查看。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-05

后台提交前只读采用本租户已有有效评分规则的版本快照；没有可用规则时采用可核验的内置规则版本。无需先进入模型配置或人工启用，不产生模型维护草稿或启用切换操作。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-06

无可用智能质检关联、通话账号归属待核或结果失败时在后台保留待处理/失败原因，不伪造质检结论；本轮不新增任何人工重试入口，真实超时、自动补偿、生产调度与媒体合同待核。

读取：无；写入：无

规则：GR-TELEPHONY

### LOCAL-113-STEP-07

质检明细保存并展示提交时的Agent引用、原请求、评分依据及版本，历史结果沿原快照追溯；后续规则或关联变化不静默改写旧评分，删除配置界面不删除历史评分版本。

读取：无；写入：无

规则：GR-TELEPHONY

## 分支与异常

### LOCAL-113-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：无可用Agent或原坐席归属不明时保留后台待处理；请求超时、空回包、错配或判分无效时记录失败原因，不形成有效评分。本轮不恢复模型维护或任务记录/人工重试UI；仅有本地模拟证据，生产周期、接口、媒体和补偿待核。

涉及字段：无

验证：CHECK-AC-354-TELEPHONY, CHECK-AC-355-TELEPHONY, CHECK-AC-356-TELEPHONY, CHECK-AC-407-TELEPHONY, CHECK-AC-408-TELEPHONY, CHECK-AC-409-TELEPHONY, CHECK-AC-420-TELEPHONY

### LOCAL-113-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：无可用智能质检关联、通话账号归属待核或结果失败时在后台保留待处理/失败原因，不伪造质检结论；本轮不新增任何人工重试入口，真实超时、自动补偿、生产调度与媒体合同待核。

涉及字段：无

验证：CHECK-AC-354-TELEPHONY, CHECK-AC-355-TELEPHONY, CHECK-AC-356-TELEPHONY, CHECK-AC-407-TELEPHONY, CHECK-AC-408-TELEPHONY, CHECK-AC-409-TELEPHONY, CHECK-AC-420-TELEPHONY

## 完成后的状态

- 后台定时收集截止时间前本租户已结束坐席通话，含云呼叫话单及培育人工/预外呼，同轮重拨按独立通话编号处理；不纳入草稿、未实际执行的取消或范围外话单。本地演示为北京时间每日02:00，并在有权租户环境恢复后补跑，不提供手动执行页面。；失败保留原有效数据并反馈可核对状态。
- 后台定时收集截止时间前本租户已结束坐席通话，含云呼叫话单及培育人工/预外呼，同轮重拨按独立通话编号处理；不纳入草稿、未实际执行的取消或范围外话单。本地演示为北京时间每日02:00，并在有权租户环境恢复后补跑，不提供手动执行页面。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-354, acceptance:AC-355, acceptance:AC-356, acceptance:AC-407, acceptance:AC-408, acceptance:AC-409, acceptance:AC-420, features:FUNC-113, features:FUNC-113/boundary/business_rules/0, features:FUNC-113/boundary/business_rules/1, features:FUNC-113/boundary/business_rules/2, features:FUNC-113/boundary/business_rules/3, features:FUNC-113/boundary/business_rules/4, features:FUNC-113/boundary/business_rules/5, features:FUNC-113/boundary/business_rules/6, features:FUNC-113/boundary/business_rules/7, features:FUNC-113/boundary/business_rules/8, features:FUNC-113/boundary/business_rules/9, features:FUNC-113/boundary/exception_paths/0, features:FUNC-113/boundary/exception_paths/1, scenarios:SC-116/alternate_flows/0, scenarios:SC-116/alternate_flows/0/steps/0, scenarios:SC-116/alternate_flows/1, scenarios:SC-116/alternate_flows/1/steps/0, scenarios:SC-116/main_flow/0, scenarios:SC-116/main_flow/1, scenarios:SC-116/main_flow/2, scenarios:SC-116/main_flow/3, scenarios:SC-116/main_flow/4, scenarios:SC-116/main_flow/5, scenarios:SC-116/main_flow/6, scenarios:SC-116/main_flow/7, scenarios:SC-116/postconditions/0, scenarios:SC-116/preconditions/0, sequences:SEQ-116/messages/0, sequences:SEQ-116/messages/1, sequences:SEQ-116/messages/2, sequences:SEQ-116/messages/3, sequences:SEQ-116/messages/4, sequences:SEQ-116/messages/5, sequences:SEQ-116/messages/6, sequences:SEQ-116/messages/7, sequences:SEQ-116/messages/8, sequences:SEQ-116/messages/9

验证：CHECK-AC-354-TELEPHONY, CHECK-AC-355-TELEPHONY, CHECK-AC-356-TELEPHONY, CHECK-AC-407-TELEPHONY, CHECK-AC-408-TELEPHONY, CHECK-AC-409-TELEPHONY, CHECK-AC-420-TELEPHONY

## 实施任务

未声明；请结合范围说明核对。
