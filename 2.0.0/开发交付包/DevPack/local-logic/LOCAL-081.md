# LOCAL-081 驳回下发审核申请

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [驳回下发审核申请 · FUNC\-081](../features/FUNC-081.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-081

触发：填写驳回原因后退回负责坐席，维持原任务原轮及历史。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-081-STEP-01

填写驳回原因后退回负责坐席，维持原任务原轮及历史。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-081-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：驳回缺少理由或权限失效时不改变状态。

涉及字段：无

验证：CHECK-AC-315-DELIVERY

## 完成后的状态

- 填写驳回原因后退回负责坐席，维持原任务原轮及历史。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-315, features:FUNC-081, features:FUNC-081/boundary/business_rules/0, features:FUNC-081/boundary/business_rules/1, features:FUNC-081/boundary/exception_paths/0, pages:PAGE-21015/source_specs/0/actions/2

验证：CHECK-AC-315-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
