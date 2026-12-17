# LOCAL-120 查询外部接入应用

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询外部接入应用 · FUNC\-120](../features/FUNC-120.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-120

触发：提交查询或重置条件

## 前置条件

- 有权租户管理员或超管
- 智能培育系统完成当前有权操作并提供可核对结果；外部供应商真实合同按既有ISSUE核验。

## 必须遵守的全局规则

- [GR-INTEGRATIONS](../global-logic.md#GR-INTEGRATIONS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-120-STEP-01

外部接入沿1.1.0已有结构按应用名称或appId查询授权范围内的应用列表，查询为空显示空态，重置恢复授权范围列表；不显示其他租户的应用或共享凭据。

读取：无；写入：无

规则：GR-INTEGRATIONS

## 分支与异常

### LOCAL-120-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。

涉及字段：无

验证：CHECK-AC-380-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS

## 完成后的状态

- 外部接入沿1.1.0已有结构按应用名称或appId查询授权范围内的应用列表，查询为空显示空态，重置恢复授权范围列表；不显示其他租户的应用或共享凭据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-267, acceptance:AC-380, features:FUNC-120, features:FUNC-120/boundary/business_rules/0, features:FUNC-120/boundary/business_rules/1, features:FUNC-120/boundary/exception_paths/0, pages:PAGE-2220/source_specs/0/actions/3, scenarios:SC-122/alternate_flows/0, scenarios:SC-122/alternate_flows/0/steps/0, scenarios:SC-122/main_flow/0, scenarios:SC-122/main_flow/1, scenarios:SC-122/main_flow/2, scenarios:SC-122/postconditions/0, scenarios:SC-122/preconditions/0, sequences:SEQ-122/messages/0, sequences:SEQ-122/messages/1, sequences:SEQ-122/messages/2, sequences:SEQ-122/messages/3, sequences:SEQ-122/messages/4

验证：CHECK-AC-380-INTEGRATIONS, CHECK-AC-267-INTEGRATIONS

## 实施任务

未声明；请结合范围说明核对。
