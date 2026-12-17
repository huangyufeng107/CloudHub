# LOCAL-172 保存分类场景应用关联

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存分类场景应用关联 · FUNC\-172](../features/FUNC-172.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-172

触发：保存当前分类在对应场景下引用的应用及版本。

## 前置条件

- 有权的应用维护人员或分类管理员
- 本方有权配置或查询，不承诺供应商未核验接口。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-172-STEP-01

保存当前分类在对应场景下引用的应用及版本。

读取：无；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-172-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：不切换到别的应用，不伪造成功或新增下发；保留原次状态待核。

涉及字段：无

验证：CHECK-AC-512-FIELDS, CHECK-AC-513-FIELDS

## 完成后的状态

- 保存当前分类在对应场景下引用的应用及版本。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-512, acceptance:AC-513, features:FUNC-172, features:FUNC-172/boundary/business_rules/0, features:FUNC-172/boundary/exception_paths/0, pages:PAGE-2006/source_specs/0/actions/1, scenarios:SC-156/alternate_flows/0, scenarios:SC-156/alternate_flows/0/steps/0, scenarios:SC-156/main_flow/0, scenarios:SC-156/main_flow/1, scenarios:SC-156/main_flow/2, scenarios:SC-156/main_flow/3, scenarios:SC-156/postconditions/0, scenarios:SC-156/preconditions/0, sequences:SEQ-156/messages/0, sequences:SEQ-156/messages/1, sequences:SEQ-156/messages/10, sequences:SEQ-156/messages/11, sequences:SEQ-156/messages/12, sequences:SEQ-156/messages/2, sequences:SEQ-156/messages/3, sequences:SEQ-156/messages/4, sequences:SEQ-156/messages/5, sequences:SEQ-156/messages/6, sequences:SEQ-156/messages/7, sequences:SEQ-156/messages/8, sequences:SEQ-156/messages/9

验证：CHECK-AC-512-FIELDS, CHECK-AC-513-FIELDS

## 实施任务

未声明；请结合范围说明核对。
