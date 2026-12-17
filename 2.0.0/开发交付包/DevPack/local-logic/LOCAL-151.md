# LOCAL-151 发起回访后线索异步评级

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [发起回访后线索异步评级 · FUNC\-151](../features/FUNC-151.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-151

触发：本轮人工或预外呼结束并正式保存回访

## 前置条件

- 智能培育系统
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-151-STEP-01

仅人工外呼或预外呼，且接触状态为正常接通，且严格匹配“高意向＋意向线索下发”或“战败＋战败”的已关联场景，才进入评级。未关联场景不调用，不改变原评级。

读取：无；写入：无

规则：GR-FILL

### LOCAL-151-STEP-02

通话结束且正式保存回访后才判断是否送评；草稿、取消及通话中不送评。符合启用关联场景时记录原任务、原轮、原次回访和呼叫、人工实际填写值、规则/字典/接口引用快照，异步发起线索智能评级，评级未结算前不以未定评级执行下发或续培。

读取：无；写入：无

规则：GR-FILL

### LOCAL-151-STEP-03

重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-151-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-437 重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。

涉及字段：无

验证：CHECK-AC-434-FILL, CHECK-AC-437-FILL

## 完成后的状态

- 重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-434, acceptance:AC-437, features:FUNC-151, features:FUNC-151/boundary/business_rules/0, features:FUNC-151/boundary/business_rules/1, features:FUNC-151/boundary/exception_paths/0, scenarios:SC-141/alternate_flows/0, scenarios:SC-141/alternate_flows/0/steps/0, scenarios:SC-141/main_flow/0, scenarios:SC-141/main_flow/1, scenarios:SC-141/main_flow/2, scenarios:SC-141/main_flow/3, scenarios:SC-141/postconditions/0, scenarios:SC-141/preconditions/0, sequences:SEQ-141/messages/0, sequences:SEQ-141/messages/1, sequences:SEQ-141/messages/2, sequences:SEQ-141/messages/3

验证：CHECK-AC-434-FILL, CHECK-AC-437-FILL

## 实施任务

未声明；请结合范围说明核对。
