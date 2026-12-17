# LOCAL-033 重新推送当前轮企微任务

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [重新推送当前轮企微任务 · FUNC\-033](../features/FUNC-033.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-033

触发：明确非好友且已确认添加，或模拟推送明确失败，当前承接坐席从原轮主动重推

## 前置条件

- 有权办理原轮次的承接坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-011，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-033-STEP-01

承接坐席从原轮发起，复用原任务及本轮企微回访编号和对应移交包。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-033-STEP-02

沿本轮记录模拟重推结果。首次成功记录计时起点，已有首次成功时间继续保留。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-033-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。

涉及字段：无

验证：CHECK-AC-129-QUEUE, CHECK-AC-130-QUEUE, CHECK-AC-133-QUEUE

### LOCAL-033-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-133 推送失败保留当前任务、轮次和企微回访编号，可重试。7 天计时从本轮首次推送成功时启动。

涉及字段：无

验证：CHECK-AC-129-QUEUE, CHECK-AC-130-QUEUE, CHECK-AC-133-QUEUE

## 完成后的状态

- 当前承接坐席在明确非好友后确认添加，或在模拟推送明确失败后，从原轮重推，沿用原任务、轮次和企微回访编号。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-129, acceptance:AC-130, acceptance:AC-133, features:FUNC-033, features:FUNC-033/boundary/business_rules/0, features:FUNC-033/boundary/business_rules/1, features:FUNC-033/boundary/business_rules/2, features:FUNC-033/boundary/exception_paths/0, features:FUNC-033/boundary/exception_paths/1

验证：CHECK-AC-129-QUEUE, CHECK-AC-130-QUEUE, CHECK-AC-133-QUEUE

## 实施任务

未声明；请结合范围说明核对。
