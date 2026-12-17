# LOCAL-028 查看回访对应的当次话单

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看回访对应的当次话单 · FUNC\-028](../features/FUNC-028.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-028

触发：从本轮回访记录打开该次呼叫对应的话单

## 前置条件

- 有权查看该回访和对应话单的人员
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-167](../field-specs.md#FIELD-167)、[FIELD-168](../field-specs.md#FIELD-168)、[FIELD-223](../field-specs.md#FIELD-223)、[FIELD-224](../field-specs.md#FIELD-224)、[FIELD-225](../field-specs.md#FIELD-225)、[FIELD-226](../field-specs.md#FIELD-226)

## 处理步骤

### LOCAL-028-STEP-01

从回访定位当次话单

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-028-STEP-02

核对三类来源的实际关系

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-028-STEP-03

尚无话单时保留待补

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-028-STEP-04

预外呼通话记录列表及详情均显示“是否转 AI”（是、否、待确认），与下发判定共用同一回调事实，不更改实际关联的原任务、原轮次与计划节点。

读取：FIELD-167, FIELD-168, FIELD-223, FIELD-224, FIELD-225, FIELD-226；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-028-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

涉及字段：无

验证：CHECK-AC-122-QUEUE, CHECK-AC-123-QUEUE, CHECK-AC-550-QUEUE

## 完成后的状态

- 有权查看对应话单，预外呼列表与详情以同一回调事实展示是否转 AI。

## 字段定义

- [FIELD-167](../field-specs.md#FIELD-167)
- [FIELD-168](../field-specs.md#FIELD-168)
- [FIELD-223](../field-specs.md#FIELD-223)
- [FIELD-224](../field-specs.md#FIELD-224)
- [FIELD-225](../field-specs.md#FIELD-225)
- [FIELD-226](../field-specs.md#FIELD-226)

## 来源与验证

来源条目：acceptance:AC-122, acceptance:AC-123, acceptance:AC-550, features:FUNC-028, features:FUNC-028/boundary/business_rules/0, features:FUNC-028/boundary/business_rules/1, features:FUNC-028/boundary/business_rules/2, features:FUNC-028/boundary/exception_paths/0, pages:PAGE-2108, pages:PAGE-2108/fields/0, pages:PAGE-2108/fields/1, pages:PAGE-2108/source_specs/0/actions/0, pages:PAGE-2202/source_specs/0/actions/3, pages:PAGE-2208, pages:PAGE-2208/fields/0, pages:PAGE-2208/fields/1, pages:PAGE-2208/fields/2, pages:PAGE-2208/fields/3, pages:PAGE-2208/source_specs/0/actions/0, pages:PAGE-2208/source_specs/1/actions/0

验证：CHECK-AC-122-QUEUE, CHECK-AC-123-QUEUE, CHECK-AC-550-QUEUE

## 实施任务

未声明；请结合范围说明核对。
