# LOCAL-173 查询当前任务推荐话术

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询当前任务推荐话术 · FUNC\-173](../features/FUNC-173.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-173

触发：按当前分类与应用返回话术、来源或空态。

## 前置条件

- 当前培育任务坐席
- 本方有权配置或查询，不承诺供应商未核验接口。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-173-STEP-01

按当前分类与应用返回话术、来源或空态。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-173-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：按原因展示空态或失败，不读其他分类或复用上次错误结果。

涉及字段：无

验证：CHECK-AC-514-FILL

## 完成后的状态

- 按当前分类与应用返回话术、来源或空态。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-514, features:FUNC-173, features:FUNC-173/boundary/business_rules/0, features:FUNC-173/boundary/exception_paths/0, pages:PAGE-2202/source_specs/0/actions/14, scenarios:SC-157/alternate_flows/0, scenarios:SC-157/alternate_flows/0/steps/0, scenarios:SC-157/main_flow/0, scenarios:SC-157/main_flow/1, scenarios:SC-157/main_flow/2, scenarios:SC-157/main_flow/3, scenarios:SC-157/postconditions/0, scenarios:SC-157/preconditions/0, sequences:SEQ-157/messages/0, sequences:SEQ-157/messages/1, sequences:SEQ-157/messages/2, sequences:SEQ-157/messages/3, sequences:SEQ-157/messages/4, sequences:SEQ-157/messages/5, sequences:SEQ-157/messages/6

验证：CHECK-AC-514-FILL

## 实施任务

未声明；请结合范围说明核对。
