# LOCAL-025 提交本轮业务回访

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交本轮业务回访 · FUNC\-025](../features/FUNC-025.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-025

触发：本轮发生可对应的实际人工或预外呼，坐席填写并提交本轮回访

## 前置条件

- 本轮人工或预外呼的实际承接坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-R20-VISIT-SNAPSHOT](../field-specs.md#FIELD-R20-VISIT-SNAPSHOT)

## 处理步骤

### LOCAL-025-R21-S01

已有业务回访内容继续按分类填写

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S02

记录适用通话状态、回访结果、线索状态和意向等级

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S03

回访与话单沿同一任务及轮次归档

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S04

保存本轮回访、执行续培和手动下发分别保留状态

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S05

待跟进、拨号及通话阶段可按分类填写适用字段并暂存；标明必填，接触状态由坐席按实际通话手动选择。计时更新不应丢失输入与焦点。挂断回到原任务原轮的回访提交，预填跨本轮办理延续。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S06

挂断后同轮核对适用必填并正式提交一次回访，暂存或取消不提前归档。保留每次实际呼叫编号及任务、轮次和承接人；原轮重拨分别记实际呼叫，本轮正式提交关联当次回访，完成后先判下发，明确未命中才续培。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S07

接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S08

留存本轮正式保存的意向门店编码、字段身份和适用版本。同一业务门店按稳定来源与编码去重；草稿和前轮选项不会产生正式下发范围。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S09

正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：无

规则：GR-QUEUE

### LOCAL-025-R21-S10

提交人工或预外呼回访时，按原任务、分配规则版本、轮次和字段快照复核。智能填单建议与人工回访后的评级回填沿原授权和字段锁定规则处理。

读取：FIELD-R20-VISIT-SNAPSHOT；写入：FIELD-R20-VISIT-SNAPSHOT

规则：GR-QUEUE

## 分支与异常

### LOCAL-025-R21-B01

条件：对应原轮或历史兼容分支。

结果：AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

涉及字段：FIELD-R20-VISIT-SNAPSHOT

验证：CHECK-AC-121-QUEUE, CHECK-AC-123-QUEUE, CHECK-AC-285-QUEUE, CHECK-AC-286-QUEUE, CHECK-AC-458-QUEUE, CHECK-AC-570-QUEUE

## 完成后的状态

- 正式提交回访，保存原任务、本轮正式填写及门店身份，按原轮办理评级和下发判定。
- 正式提交回访，保存原任务、本轮正式填写及门店身份，按原轮办理评级和下发判定。 正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。 提交人工或预外呼回访时，按原任务、分配规则版本、轮次和字段快照复核。智能填单建议与人工回访后的评级回填沿原授权和字段锁定规则处理。

## 字段定义

- [FIELD-R20-VISIT-SNAPSHOT](../field-specs.md#FIELD-R20-VISIT-SNAPSHOT)

## 来源与验证

来源条目：acceptance:AC-121, acceptance:AC-123, acceptance:AC-285, acceptance:AC-286, acceptance:AC-458, acceptance:AC-570, features:FUNC-025, features:FUNC-025/boundary/business_rules/0, features:FUNC-025/boundary/business_rules/1, features:FUNC-025/boundary/business_rules/2, features:FUNC-025/boundary/business_rules/3, features:FUNC-025/boundary/business_rules/4, features:FUNC-025/boundary/business_rules/5, features:FUNC-025/boundary/business_rules/6, features:FUNC-025/boundary/business_rules/7, features:FUNC-025/boundary/business_rules/8, features:FUNC-025/boundary/exception_paths/0, pages:PAGE-2202/source_specs/0/actions/1, features:FUNC-025/boundary/business_rules/10, features:FUNC-025/boundary/business_rules/9, features:FUNC-025/boundary/business_rules/11

验证：CHECK-AC-121-QUEUE, CHECK-AC-123-QUEUE, CHECK-AC-285-QUEUE, CHECK-AC-286-QUEUE, CHECK-AC-458-QUEUE, CHECK-AC-570-QUEUE

## 实施任务

未声明；请结合范围说明核对。
