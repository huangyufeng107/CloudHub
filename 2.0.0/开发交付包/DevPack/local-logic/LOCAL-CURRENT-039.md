# LOCAL-CURRENT-039 按已保存回访绑定查阅末次摘要

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](../features/FUNC-CURRENT-039.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-039

触发：按已保存回访绑定查阅末次摘要

## 前置条件

- 当前角色有权操作本租户对应分类或查看该客户。

## 必须遵守的全局规则

- [GR-CUSTOMER](../global-logic.md#GR-CUSTOMER)

## 输入与输出

输入：

输出：[FIELD-CURRENT-039](../field-specs.md#FIELD-CURRENT-039)、[FIELD-R20-AI-INTENT](../field-specs.md#FIELD-R20-AI-INTENT)、[FIELD-R20-AI-START](../field-specs.md#FIELD-R20-AI-START)、[FIELD-R20-AI-STATUS](../field-specs.md#FIELD-R20-AI-STATUS)、[FIELD-R20-AI-SUMMARY](../field-specs.md#FIELD-R20-AI-SUMMARY)

## 处理步骤

### LOCAL-CURRENT-039-R20-S01

在同一档案的有权任务中按正式回访实际保存时间选唯一末次，并展示原分类、任务和轮次。

读取：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY；写入：无

规则：GR-CUSTOMER

### LOCAL-CURRENT-039-R20-S02

非 AI 回访按原字段快照显示时间、意向、车系和门店。

读取：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY；写入：无

规则：GR-CUSTOMER

### LOCAL-CURRENT-039-R20-S03

AI 外呼按同任务、同轮、同次话单核对意向等级、开始时间、通话状态和已保存小结。预外呼转 AI 时读取实际 AI 通话。

读取：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY；写入：无

规则：GR-CUSTOMER

### LOCAL-CURRENT-039-R20-S04

同轮重拨仍锁定末次正式回访所对应的同次通话。资料单项缺值显示未记录，关联或证据无法核验显示待核对。

读取：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY；写入：FIELD-CURRENT-039

规则：GR-CUSTOMER

## 分支与异常

### LOCAL-CURRENT-039-R20-B01

条件：该业务操作出现以下边界情形。

结果：同日只有日期精度且影响最近一次判断，或有部分来源不可核对时，摘要显示「待核对」，可展开任务核对原记录。

涉及字段：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY

验证：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

### LOCAL-CURRENT-039-AI-UNIQUE

条件：末次正式回访唯一且实际为 AI 外呼，原任务、原轮、原通话关联唯一。

结果：显示 AI 意向等级、实际通话开始时间、规范化状态及该次已保存小结。转 AI 时使用关联的实际 AI 通话。

涉及字段：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY

验证：CHECK-AC-CURRENT-042-CUSTOMER

### LOCAL-CURRENT-039-AI-AMBIGUOUS

条件：同次资料仅缺单项或多个已保存凭据冲突。

结果：缺少的单项显示未记录。冲突的单项或不能唯一关联的通话摘要显示待核对，已有可核对的其他值按实际显示。

涉及字段：FIELD-CURRENT-039, FIELD-R20-AI-INTENT, FIELD-R20-AI-START, FIELD-R20-AI-STATUS, FIELD-R20-AI-SUMMARY

验证：CHECK-AC-CURRENT-043-CUSTOMER

## 完成后的状态

- 在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

## 字段定义

- [FIELD-CURRENT-039](../field-specs.md#FIELD-CURRENT-039)
- [FIELD-R20-AI-INTENT](../field-specs.md#FIELD-R20-AI-INTENT)
- [FIELD-R20-AI-START](../field-specs.md#FIELD-R20-AI-START)
- [FIELD-R20-AI-STATUS](../field-specs.md#FIELD-R20-AI-STATUS)
- [FIELD-R20-AI-SUMMARY](../field-specs.md#FIELD-R20-AI-SUMMARY)

## 来源与验证

来源条目：features:FUNC-CURRENT-039, decisions:PROTOTYPE-FUNC-CURRENT-039, pages:PAGE-2203/fields/5, acceptance:AC-CURRENT-040, acceptance:AC-CURRENT-041, features:FUNC-CURRENT-039/boundary/exception_paths/0, acceptance:AC-CURRENT-042, acceptance:AC-CURRENT-043, pages:PAGE-2203/fields/1

验证：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

## 实施任务

未声明；请结合范围说明核对。
