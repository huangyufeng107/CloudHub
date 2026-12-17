# LOCAL-075 停用配置

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [停用配置 · FUNC\-075](../features/FUNC-075.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-075

触发：停用后停止新增选用，已有绑定沿原版本。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-075-STEP-01

停用后停止新增选用，已有绑定沿原版本。

读取：无；写入：无

规则：GR-RULES

### LOCAL-075-STEP-02

当前候选状态与原任务历史绑定隔离。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-075-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：过期写入须刷新。

涉及字段：无

验证：CHECK-AC-303-RULES, CHECK-AC-484-RULES, CHECK-AC-486-RULES, CHECK-AC-487-RULES

## 完成后的状态

- 显式停用当前配置并退出新业务候选；停用普通保存不启用，原任务及原来件继续读取原绑定版本。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-303, acceptance:AC-484, acceptance:AC-486, acceptance:AC-487, features:FUNC-075, features:FUNC-075/boundary/business_rules/0, features:FUNC-075/boundary/business_rules/1, features:FUNC-075/boundary/business_rules/2, features:FUNC-075/boundary/business_rules/3, features:FUNC-075/boundary/exception_paths/0, pages:PAGE-21011/source_specs/0/actions/6, pages:PAGE-21012/source_specs/0/actions/5, pages:PAGE-21013/source_specs/0/actions/4

验证：CHECK-AC-303-RULES, CHECK-AC-484-RULES, CHECK-AC-486-RULES, CHECK-AC-487-RULES

## 实施任务

未声明；请结合范围说明核对。
