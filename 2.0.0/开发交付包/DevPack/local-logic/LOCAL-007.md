# LOCAL-007 从企微通讯录选择成员并保存账号关联

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](../features/FUNC-007.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-007

触发：账号管理中的成员行打开企微关联

## 前置条件

- 有本租户成员管理权限的管理员或获授权超管
- 企微通讯录提供只读候选；本系统负责范围校验、选人保存、清空及留痕。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：[FIELD-054](../field-specs.md#FIELD-054)、[FIELD-055](../field-specs.md#FIELD-055)

## 处理步骤

### LOCAL-007-STEP-01

读取当前企业、授权范围及本方权限交集内的候选；按姓名／账号搜索，部门区分同名

读取：无；写入：无

规则：GR-AUTH

### LOCAL-007-STEP-02

按 CorpID + UserID 保存、回显、换绑或显式清空，保留历史绑定

读取：无；写入：无

规则：GR-AUTH

### LOCAL-007-STEP-03

目录不可用或无结果不允许手填，同租户查重和并发保护保留

读取：FIELD-054, FIELD-055；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-007-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：目录未授权、失败或无候选不开放手填；已有绑定保留

涉及字段：无

验证：CHECK-AC-016-AUTH, CHECK-AC-017-AUTH, CHECK-AC-234-AUTH, CHECK-AC-568-AUTH, CHECK-AC-569-AUTH

### LOCAL-007-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：重复、越权、无效成员或关联并发变化拒绝保存

涉及字段：无

验证：CHECK-AC-016-AUTH, CHECK-AC-017-AUTH, CHECK-AC-234-AUTH, CHECK-AC-568-AUTH, CHECK-AC-569-AUTH

## 完成后的状态

- 有权人员在账号管理为平台成员搜索并单选授权企微员工，明确确认后保存；可核对、换绑和清空；旧绑定保留。

## 字段定义

- [FIELD-054](../field-specs.md#FIELD-054)
- [FIELD-055](../field-specs.md#FIELD-055)

## 来源与验证

来源条目：acceptance:AC-016, acceptance:AC-017, acceptance:AC-234, acceptance:AC-568, acceptance:AC-569, features:FUNC-007, features:FUNC-007/boundary/business_rules/0, features:FUNC-007/boundary/business_rules/1, features:FUNC-007/boundary/business_rules/2, features:FUNC-007/boundary/exception_paths/0, features:FUNC-007/boundary/exception_paths/1, interfaces:API-031/request_fields/0, interfaces:API-031/response_fields/0, pages:PAGE-2003/source_specs/0/actions/1, scenarios:SC-007/alternate_flows/0, scenarios:SC-007/alternate_flows/0/steps/0, scenarios:SC-007/alternate_flows/1, scenarios:SC-007/alternate_flows/1/steps/0, scenarios:SC-007/alternate_flows/2, scenarios:SC-007/alternate_flows/2/steps/0, scenarios:SC-007/main_flow/0, scenarios:SC-007/main_flow/1, scenarios:SC-007/main_flow/2, scenarios:SC-007/main_flow/3, scenarios:SC-007/main_flow/4, scenarios:SC-007/main_flow/5, scenarios:SC-007/postconditions/0, scenarios:SC-007/preconditions/0, scenarios:SC-007/preconditions/1, sequences:SEQ-007/messages/0, sequences:SEQ-007/messages/1, sequences:SEQ-007/messages/10, sequences:SEQ-007/messages/11, sequences:SEQ-007/messages/12, sequences:SEQ-007/messages/2, sequences:SEQ-007/messages/3, sequences:SEQ-007/messages/4, sequences:SEQ-007/messages/5, sequences:SEQ-007/messages/6, sequences:SEQ-007/messages/7, sequences:SEQ-007/messages/8, sequences:SEQ-007/messages/9

验证：CHECK-AC-016-AUTH, CHECK-AC-017-AUTH, CHECK-AC-234-AUTH, CHECK-AC-568-AUTH, CHECK-AC-569-AUTH

## 实施任务

未声明；请结合范围说明核对。
