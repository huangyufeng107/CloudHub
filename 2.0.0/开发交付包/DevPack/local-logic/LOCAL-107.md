# LOCAL-107 查询质检申诉列表

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询质检申诉列表 · FUNC\-107](../features/FUNC-107.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-107

触发：有权人员发起查询质检申诉列表

## 前置条件

- 有权查看的租户管理员、超管或绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-107-STEP-01

按角色范围查询并定位质检申诉：本租户管理员查看本租户，超管只读授权租户，坐席仅看本人；当前生效结论、审核中回复和前次审批记录分别呈现。

读取：无；写入：无

规则：GR-QA

### LOCAL-107-STEP-02

缺少当前有效审核回复、越权、账号租户变化、并发过期或保存失败时不改变生效结论和原评分；终态仅可通过显式重新提交审核形成新草稿，不以重复审批覆盖旧结果。

读取：无；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-107-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：缺少当前有效审核回复、越权、账号租户变化、并发过期或保存失败时不改变生效结论和原评分；终态仅可通过显式重新提交审核形成新草稿，不以重复审批覆盖旧结果。

涉及字段：无

验证：CHECK-AC-345-QA, CHECK-AC-347-QA

## 完成后的状态

- 按角色范围查询并定位质检申诉：本租户管理员查看本租户，超管只读授权租户，坐席仅看本人；当前生效结论、审核中回复和前次审批记录分别呈现。；失败保留原有效数据并反馈可核对状态。
- 按角色范围查询并定位质检申诉：本租户管理员查看本租户，超管只读授权租户，坐席仅看本人；当前生效结论、审核中回复和前次审批记录分别呈现。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-345, acceptance:AC-347, features:FUNC-107, features:FUNC-107/boundary/business_rules/0, features:FUNC-107/boundary/business_rules/1, features:FUNC-107/boundary/exception_paths/0, pages:PAGE-21018/source_specs/0/actions/0, scenarios:SC-113/alternate_flows/0, scenarios:SC-113/alternate_flows/0/steps/0, scenarios:SC-113/main_flow/0, scenarios:SC-113/main_flow/1, scenarios:SC-113/main_flow/2, scenarios:SC-113/main_flow/3, scenarios:SC-113/main_flow/4, scenarios:SC-113/main_flow/5, scenarios:SC-113/postconditions/0, scenarios:SC-113/preconditions/0, sequences:SEQ-113/messages/0, sequences:SEQ-113/messages/1, sequences:SEQ-113/messages/2, sequences:SEQ-113/messages/3, sequences:SEQ-113/messages/4, sequences:SEQ-113/messages/5, sequences:SEQ-113/messages/6

验证：CHECK-AC-345-QA, CHECK-AC-347-QA

## 实施任务

未声明；请结合范围说明核对。
