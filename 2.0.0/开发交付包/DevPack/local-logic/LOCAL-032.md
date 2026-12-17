# LOCAL-032 推送本轮企微移交包

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [推送本轮企微移交包 · FUNC\-032](../features/FUNC-032.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-032

触发：本轮承接坐席已确定且符合所处分支的推送前提，在培育工作台提交移交

## 前置条件

- 本轮承接坐席
- 智能培育系统负责本业务操作、授权与可核对结果。 外部能力见 API-011，按 G2 用逻辑接口或模拟结果进行分析；真实协议与提供方内部实现不在此功能中定义。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-032-STEP-01

核对原任务 ID 和本轮企微回访 ID，随移交包携带实际关联回访与承接坐席。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-032-STEP-02

连续企微轮使用各自的回访编号，首次确认成功时保存同轮计时起点。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-032-STEP-03

评审原型模拟推送成功及失败，结果无法确认时缺少可起算的成功凭据。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-032-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-133 推送失败保留当前任务、轮次和企微回访编号，可重试。7 天计时从本轮首次推送成功时启动。

涉及字段：无

验证：CHECK-AC-131-QUEUE, CHECK-AC-132-QUEUE, CHECK-AC-133-QUEUE

## 完成后的状态

- 由本轮承接坐席发起移交。系统以原培育任务和本轮企微回访编号组包，保留同轮推送结果。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-131, acceptance:AC-132, acceptance:AC-133, features:FUNC-032, features:FUNC-032/boundary/business_rules/0, features:FUNC-032/boundary/business_rules/1, features:FUNC-032/boundary/exception_paths/0, pages:PAGE-2202/source_specs/0/actions/5

验证：CHECK-AC-131-QUEUE, CHECK-AC-132-QUEUE, CHECK-AC-133-QUEUE

## 实施任务

未声明；请结合范围说明核对。
