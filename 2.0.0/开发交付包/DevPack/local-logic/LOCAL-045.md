# LOCAL-045 确认本系统移交接收

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [确认本系统移交接收 · FUNC\-045](../features/FUNC-045.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-045

触发：本租户收到指向本租户的独立内部移交，具备接收办理权限的人员发起确认。

## 前置条件

- 接收租户的智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-045-STEP-01

保存本租户实际接收目标及独立流水，关联原发送请求、原任务和原轮次。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-045-STEP-02

仅有对应流水时确认接收事实，重复确认复用原流水。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-045-STEP-03

发送方、原任务和原请求与本租户目标匹配后才能确认。同总部一次受理保留全部门店业务编码，收取次数不能当作各门店实收。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-045-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-213 没有生成接收流水单号时不能认定接收成功，不能用发送方任务结束状态替代接收凭证。

涉及字段：无

验证：CHECK-AC-211-DELIVERY, CHECK-AC-213-DELIVERY, CHECK-AC-256-DELIVERY

## 完成后的状态

- 接收租户核对指向本租户的原请求并登记实际接收流水，重复确认复用原流水。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-211, acceptance:AC-213, acceptance:AC-256, features:FUNC-045, features:FUNC-045/boundary/business_rules/0, features:FUNC-045/boundary/business_rules/1, features:FUNC-045/boundary/business_rules/2, features:FUNC-045/boundary/exception_paths/0, pages:PAGE-2227/source_specs/1/actions/2, scenarios:SC-064/alternate_flows/0, scenarios:SC-064/alternate_flows/0/steps/0, scenarios:SC-064/main_flow/0, scenarios:SC-064/main_flow/1, scenarios:SC-064/main_flow/2, scenarios:SC-064/main_flow/3, scenarios:SC-064/postconditions/0, scenarios:SC-064/preconditions/0, sequences:SEQ-064/messages/0, sequences:SEQ-064/messages/1, sequences:SEQ-064/messages/2, sequences:SEQ-064/messages/3, sequences:SEQ-064/messages/4, sequences:SEQ-064/messages/5

验证：CHECK-AC-211-DELIVERY, CHECK-AC-213-DELIVERY, CHECK-AC-256-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
