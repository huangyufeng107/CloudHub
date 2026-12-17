# LOCAL-CURRENT-008 按五队列查看本人的培育任务

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](../features/FUNC-CURRENT-008.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-008

触发：有权人员发起「按五队列查看本人的培育任务」

## 前置条件

- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-CORE-17](../field-specs.md#FIELD-CORE-17)

## 处理步骤

### LOCAL-CURRENT-008-S1

按当前租户、品牌、本人负责坐席及电话工作模式取有权任务。待接听由预外呼入口处理，接听成功后确认归属。

读取：FIELD-CORE-17；写入：无

规则：GR-QUEUE

### LOCAL-CURRENT-008-S2

按下述优先分支匹配第一个满足条件的队列。以原任务的通话、回访和下发状态即时计算，保留本轮关联。

读取：FIELD-CORE-17；写入：无

规则：GR-QUEUE

### LOCAL-CURRENT-008-S3

队列计数取当前模式的可见任务。关键词和跟进安排仅影响当前列表；保留话后填写、待审核、待处理排序。

读取：FIELD-CORE-17；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-CURRENT-008-CASE-01

条件：原下发事项的状态为「已下发」

结果：进入已下发。系统自动模拟发送且有模拟标记时显示已自动下发（模拟）。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-02

条件：通话状态为 active

结果：进入跟进中。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-03

条件：通话为 requested 且当前接触结果为未接听

结果：保留已跟进，确认重拨后进入跟进中。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-04

条件：通话为 requested 的其余情况

结果：显示在待跟进，等待拨出。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-05

条件：通话结束且处于 aftercall

结果：进入已跟进，保留正式提交回访入口。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-06

条件：原下发事项为下发待确认、下发待核对或待下发

结果：进入待下发并按事项状态提供门店补充、错误核对或提交审核。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-07

条件：原下发事项待审核，或任务已完成、已结束

结果：进入已跟进。审核驳回恢复待下发。审核通过并确认发送后移入已下发。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-08

条件：培育状态待处理且下游处理已关联本轮回访

结果：进入已跟进并显示实际待核原因。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-09

条件：待 AI 外呼或待企微培育

结果：进入跟进中基础分组，按归属与实际电话模式筛选。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

### LOCAL-CURRENT-008-CASE-10

条件：其余本人有权的待办

结果：进入待跟进。预外呼模式隐藏待跟进；尚未登录模式时展示本人可见数据。

涉及字段：FIELD-CORE-17

验证：CHECK-AC-CURRENT-008-QUEUE

## 完成后的状态

- 按下发、通话和培育状态优先级归队。以归属、电话模式及本租户授权确定可见范围，搜索和跟进安排仅过滤当前列表。

## 字段定义

- [FIELD-CORE-17](../field-specs.md#FIELD-CORE-17)

## 来源与验证

来源条目：acceptance:AC-CURRENT-008, features:FUNC-CURRENT-008

验证：CHECK-AC-CURRENT-008-QUEUE

## 实施任务

未声明；请结合范围说明核对。
