# LOCAL-077 预览分类文件导入校验

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [预览分类文件导入校验 · FUNC\-077](../features/FUNC-077.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-077

触发：按分类匹配表头并显示按文件行区分的有效和失败结果。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-077-STEP-01

按分类匹配表头并显示按文件行区分的有效和失败结果。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-077-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：表头未识别、字段格式无效时给出原因。

涉及字段：无

验证：CHECK-AC-306-INTAKE, CHECK-AC-307-INTAKE

## 完成后的状态

- 按分类匹配表头并显示按文件行区分的有效和失败结果。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-306, acceptance:AC-307, features:FUNC-077, features:FUNC-077/boundary/business_rules/0, features:FUNC-077/boundary/exception_paths/0, pages:PAGE-2204/source_specs/0/actions/4, scenarios:SC-099/alternate_flows/0, scenarios:SC-099/alternate_flows/0/steps/0, scenarios:SC-099/main_flow/0, scenarios:SC-099/main_flow/1, scenarios:SC-099/main_flow/2, scenarios:SC-099/main_flow/3, scenarios:SC-099/postconditions/0, scenarios:SC-099/preconditions/0, sequences:SEQ-099/messages/0, sequences:SEQ-099/messages/1, sequences:SEQ-099/messages/2, sequences:SEQ-099/messages/3, sequences:SEQ-099/messages/4

验证：CHECK-AC-306-INTAKE, CHECK-AC-307-INTAKE

## 实施任务

未声明；请结合范围说明核对。
