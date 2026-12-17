# LOCAL-179 驳回填单审核

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [驳回填单审核 · FUNC\-179](../features/FUNC-179.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-179

触发：有权管理员或超管办理当前租户的智能填单审核。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-179-STEP-01

管理员须输入原因才能驳回同轮待审核记录，并保留人、时间和原因。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-179-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：无权身份或越租户不能查询。

涉及字段：无

验证：CHECK-AC-540-FILL

## 完成后的状态

- 管理员须输入原因才能驳回同轮待审核记录，并保留人、时间和原因。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-540, features:FUNC-179, features:FUNC-179/boundary/business_rules/0, features:FUNC-179/boundary/exception_paths/0, pages:PAGE-21027/source_specs/0/actions/2

验证：CHECK-AC-540-FILL

## 实施任务

未声明；请结合范围说明核对。
