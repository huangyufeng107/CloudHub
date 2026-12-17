# LOCAL-030 核验本轮企微好友关系

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [核验本轮企微好友关系 · FUNC\-030](../features/FUNC-030.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-030

触发：当前轮需核验好友关系时，承接坐席在原轮办理区发起首次核验

## 前置条件

- 本轮承接坐席
- 智能培育系统核对本轮承接资格和结果。API-010 在评审按本地模拟验收，实际企微查询及账号映射待 ISSUE-004。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-032](../field-specs.md#FIELD-032)、[FIELD-033](../field-specs.md#FIELD-033)、[FIELD-034](../field-specs.md#FIELD-034)、[FIELD-035](../field-specs.md#FIELD-035)、[FIELD-036](../field-specs.md#FIELD-036)

## 处理步骤

### LOCAL-030-STEP-01

基于实际选定账号与线索手机号核验

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-030-STEP-02

明确非好友才提示添加

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-030-STEP-03

失败保留当前轮及已选坐席

读取：FIELD-032, FIELD-033, FIELD-034, FIELD-035, FIELD-036；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-030-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。

涉及字段：无

验证：CHECK-AC-128-QUEUE, CHECK-AC-129-QUEUE

## 完成后的状态

- 在需要核验好友的原企微轮，由当前承接坐席发起核验，系统区分明确好友、明确非好友和查询失败。

## 字段定义

- [FIELD-032](../field-specs.md#FIELD-032)
- [FIELD-033](../field-specs.md#FIELD-033)
- [FIELD-034](../field-specs.md#FIELD-034)
- [FIELD-035](../field-specs.md#FIELD-035)
- [FIELD-036](../field-specs.md#FIELD-036)

## 来源与验证

来源条目：acceptance:AC-128, acceptance:AC-129, features:FUNC-030, features:FUNC-030/boundary/business_rules/0, features:FUNC-030/boundary/exception_paths/0, interfaces:API-010/request_fields/0, interfaces:API-010/request_fields/1, interfaces:API-010/response_fields/0, interfaces:API-010/response_fields/1, interfaces:API-010/response_fields/2, pages:PAGE-2202/source_specs/0/actions/4, scenarios:SC-031/alternate_flows/0, scenarios:SC-031/alternate_flows/0/steps/0, scenarios:SC-031/alternate_flows/1, scenarios:SC-031/alternate_flows/1/steps/0, scenarios:SC-031/alternate_flows/2, scenarios:SC-031/alternate_flows/2/steps/0, scenarios:SC-031/alternate_flows/3, scenarios:SC-031/alternate_flows/3/steps/0, scenarios:SC-031/main_flow/0, scenarios:SC-031/main_flow/1, scenarios:SC-031/main_flow/2, scenarios:SC-031/postconditions/0, scenarios:SC-031/preconditions/0, sequences:SEQ-031/messages/0, sequences:SEQ-031/messages/1, sequences:SEQ-031/messages/2, sequences:SEQ-031/messages/3, sequences:SEQ-031/messages/4, sequences:SEQ-031/messages/5, sequences:SEQ-031/messages/6, sequences:SEQ-031/messages/7, sequences:SEQ-031/messages/8, sequences:SEQ-031/messages/9

验证：CHECK-AC-128-QUEUE, CHECK-AC-129-QUEUE

## 实施任务

未声明；请结合范围说明核对。
