# LOCAL-027 补齐本次回访与当次话单的关系

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [补齐本次回访与当次话单的关系 · FUNC\-027](../features/FUNC-027.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-027

触发：同一次外呼的回访或话单先到，或收到可补齐该轮关联的另一侧事实

## 前置条件

- 智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-005、API-008、API-009，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-027-STEP-01

核对本次实际呼叫的关联关系

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-027-STEP-02

按原轮补齐两侧事实

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-027-STEP-03

沿原次核对重复事件

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-027-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

涉及字段：无

验证：CHECK-AC-122-QUEUE, CHECK-AC-123-QUEUE

## 完成后的状态

- 回访或话单任一先到时保留该侧事实，另一个到达后核对并补齐两者在原轮次的关系。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-122, acceptance:AC-123, features:FUNC-027, features:FUNC-027/boundary/business_rules/0, features:FUNC-027/boundary/business_rules/1, features:FUNC-027/boundary/exception_paths/0

验证：CHECK-AC-122-QUEUE, CHECK-AC-123-QUEUE

## 实施任务

未声明；请结合范围说明核对。
