# LOCAL-174 保存分配规则赛马配置

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存分配规则赛马配置 · FUNC\-174](../features/FUNC-174.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-174

触发：保存当前分配规则的独立赛马设置，固定从原导入意向门店取值。

## 前置条件

- 分配规则维护人员或下发坐席
- 本方有权配置或查询，不承诺供应商未核验接口。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：[FIELD-154](../field-specs.md#FIELD-154)

## 处理步骤

### LOCAL-174-STEP-01

保存当前分配规则的独立赛马设置，固定从原导入意向门店取值。

读取：FIELD-154；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-174-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：候选保持原序，不动选中值、数量、审核或内部下发。

涉及字段：无

验证：CHECK-AC-519-RULES, CHECK-AC-520-RULES

## 完成后的状态

- 保存当前分配规则的独立赛马设置，固定从原导入意向门店取值。

## 字段定义

- [FIELD-154](../field-specs.md#FIELD-154)

## 来源与验证

来源条目：acceptance:AC-519, acceptance:AC-520, features:FUNC-174, features:FUNC-174/boundary/business_rules/0, features:FUNC-174/boundary/exception_paths/0, pages:PAGE-21026, pages:PAGE-21026/fields/0, pages:PAGE-21026/source_specs/0/actions/0

验证：CHECK-AC-519-RULES, CHECK-AC-520-RULES

## 实施任务

未声明；请结合范围说明核对。
