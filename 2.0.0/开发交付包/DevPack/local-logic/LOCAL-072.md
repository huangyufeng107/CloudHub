# LOCAL-072 查看配置版本

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看配置版本 · FUNC\-072](../features/FUNC-072.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-072

触发：返回当前及已保存历史版本的只读内容。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-072-STEP-01

返回当前及已保存历史版本的只读内容。

读取：无；写入：无

规则：GR-RULES

### LOCAL-072-STEP-02

三类配置统一显示启用、停用、草稿三态并支持状态筛选，状态由明确保存或启停操作形成。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-072-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：跨租户、无权限或不存在时拒绝读取。

涉及字段：无

验证：CHECK-AC-300-RULES, CHECK-AC-480-RULES, CHECK-AC-522-RULES

## 完成后的状态

- 返回当前及已保存历史版本的只读内容。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-300, acceptance:AC-480, acceptance:AC-522, features:FUNC-072, features:FUNC-072/boundary/business_rules/0, features:FUNC-072/boundary/business_rules/1, features:FUNC-072/boundary/exception_paths/0, pages:PAGE-21011/source_specs/0/actions/3, pages:PAGE-21012/source_specs/0/actions/2, pages:PAGE-21013/source_specs/0/actions/1, scenarios:SC-098/alternate_flows/0, scenarios:SC-098/alternate_flows/0/steps/0, scenarios:SC-098/alternate_flows/1, scenarios:SC-098/alternate_flows/1/steps/0, scenarios:SC-098/alternate_flows/2, scenarios:SC-098/alternate_flows/2/steps/0, scenarios:SC-098/alternate_flows/3, scenarios:SC-098/alternate_flows/3/steps/0, scenarios:SC-098/alternate_flows/4, scenarios:SC-098/alternate_flows/4/steps/0, scenarios:SC-098/alternate_flows/5, scenarios:SC-098/alternate_flows/5/steps/0, scenarios:SC-098/main_flow/0, scenarios:SC-098/main_flow/1, scenarios:SC-098/main_flow/2, scenarios:SC-098/main_flow/3, scenarios:SC-098/main_flow/4, scenarios:SC-098/postconditions/0, scenarios:SC-098/preconditions/0, sequences:SEQ-098/messages/0, sequences:SEQ-098/messages/1, sequences:SEQ-098/messages/10, sequences:SEQ-098/messages/2, sequences:SEQ-098/messages/3, sequences:SEQ-098/messages/4, sequences:SEQ-098/messages/5, sequences:SEQ-098/messages/6, sequences:SEQ-098/messages/7, sequences:SEQ-098/messages/8, sequences:SEQ-098/messages/9

验证：CHECK-AC-300-RULES, CHECK-AC-480-RULES, CHECK-AC-522-RULES

## 实施任务

未声明；请结合范围说明核对。
