# LOCAL-026 登记本轮 AI 外呼回访结果

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [登记本轮 AI 外呼回访结果 · FUNC\-026](../features/FUNC-026.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-026

触发：收到可关联原任务、本轮及当次 AI 外呼的已约定业务结果

## 前置条件

- AI 外呼平台提供本轮业务结果，智能培育系统办理归档
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-005，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：[FIELD-CORE-18](../field-specs.md#FIELD-CORE-18)、[FIELD-CORE-19](../field-specs.md#FIELD-CORE-19)、[FIELD-CORE-20](../field-specs.md#FIELD-CORE-20)、[FIELD-CORE-21](../field-specs.md#FIELD-CORE-21)

## 处理步骤

### LOCAL-026-R21-S01

核对原任务、轮次及当次呼叫

读取：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21；写入：无

规则：GR-AI

### LOCAL-026-R21-S02

使用约定适用字段归入本轮

读取：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21；写入：无

规则：GR-AI

### LOCAL-026-R21-S03

原次核对重复结果

读取：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21；写入：无

规则：GR-AI

### LOCAL-026-R21-S04

AI 外呼使用原任务本轮正式保存的 AI 结果进入培育与下发判定。填写联动的固定值、限制选项、预填和必填校验均不参与 AI 外呼结果办理，也不拦截原轮。

读取：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-026-R21-B01

条件：对应原轮或历史兼容分支。

结果：AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

涉及字段：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21

验证：CHECK-AC-121-AI, CHECK-AC-123-AI

### LOCAL-026-R21-B02

条件：对应原轮或历史兼容分支。

结果：仅因旧 AI 填写联动待核对且未办结的任务，再次办理时沿原轮使用正式保存的 AI 结果。原次归集和已执行去向核对沿原流程。

涉及字段：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21

验证：CHECK-AC-121-AI, CHECK-AC-123-AI

### LOCAL-026-R21-B03

条件：对应原轮或历史兼容分支。

结果：已保存原轮 AI 结果不会因旧坐席表单联动而被改值。旧联动待核的未办结任务沿原轮继续。

涉及字段：FIELD-CORE-18, FIELD-CORE-19, FIELD-CORE-20, FIELD-CORE-21

验证：CHECK-AC-121-AI, CHECK-AC-123-AI

## 完成后的状态

- 收到可定位本轮的约定 AI 外呼结果时，把适用回访字段归入该次实际呼叫对应的原回访。
- 收到可定位本轮的约定 AI 外呼结果时，把适用回访字段归入该次实际呼叫对应的原回访。 AI 外呼使用原任务本轮正式保存的 AI 结果进入培育与下发判定。填写联动的固定值、限制选项、预填和必填校验均不参与 AI 外呼结果办理，也不拦截原轮。

## 字段定义

- [FIELD-CORE-18](../field-specs.md#FIELD-CORE-18)
- [FIELD-CORE-19](../field-specs.md#FIELD-CORE-19)
- [FIELD-CORE-20](../field-specs.md#FIELD-CORE-20)
- [FIELD-CORE-21](../field-specs.md#FIELD-CORE-21)

## 来源与验证

来源条目：acceptance:AC-121, acceptance:AC-123, features:FUNC-026, features:FUNC-026/boundary/business_rules/0, features:FUNC-026/boundary/business_rules/1, features:FUNC-026/boundary/exception_paths/0, decisions:R21-HUMAN-FIELD-LINKAGE, features:FUNC-026/boundary/business_rules/2, features:FUNC-026/boundary/exception_paths/1, scenarios:SC-155/postconditions/1

验证：CHECK-AC-121-AI, CHECK-AC-123-AI

## 实施任务

未声明；请结合范围说明核对。
