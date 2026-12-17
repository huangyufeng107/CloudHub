# LOCAL-074 启用配置

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [启用配置 · FUNC\-074](../features/FUNC-074.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-074

触发：验证分类、结构及引用后恢复作为新任务候选。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-074-STEP-01

验证分类、结构及引用后恢复作为新任务候选。

读取：无；写入：无

规则：GR-RULES

### LOCAL-074-STEP-02

草稿和停用对象均须完整校验，不局部启用。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-074-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：旧型规则或引用不可用时保留原启停状态。

涉及字段：无

验证：CHECK-AC-302-RULES, CHECK-AC-305-RULES, CHECK-AC-485-RULES, CHECK-AC-487-RULES, CHECK-AC-489-RULES

## 完成后的状态

- 显式启用草稿或停用配置，完整校验分类、规则、目标和引用后一次生效；失败保持原状态，原任务绑定不变。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-302, acceptance:AC-305, acceptance:AC-485, acceptance:AC-487, acceptance:AC-489, features:FUNC-074, features:FUNC-074/boundary/business_rules/0, features:FUNC-074/boundary/business_rules/1, features:FUNC-074/boundary/business_rules/2, features:FUNC-074/boundary/business_rules/3, features:FUNC-074/boundary/business_rules/4, features:FUNC-074/boundary/exception_paths/0, pages:PAGE-21011/source_specs/0/actions/5, pages:PAGE-21012/source_specs/0/actions/4, pages:PAGE-21013/source_specs/0/actions/3

验证：CHECK-AC-302-RULES, CHECK-AC-305-RULES, CHECK-AC-485-RULES, CHECK-AC-487-RULES, CHECK-AC-489-RULES

## 实施任务

未声明；请结合范围说明核对。
