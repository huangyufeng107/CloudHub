# LOCAL-031 重新核验本轮企微好友关系

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [重新核验本轮企微好友关系 · FUNC\-031](../features/FUNC-031.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-031

触发：原轮首次核验失败或关系未知，当前承接坐席主动从原轮发起重新查询

## 前置条件

- 有权办理原轮次的承接坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-010，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-031-STEP-01

沿原轮和已选坐席重查

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-031-STEP-02

按实际结果进入对应办理分支

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-031-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。

涉及字段：无

验证：CHECK-AC-129-QUEUE, CHECK-AC-130-QUEUE

## 完成后的状态

- 好友查询失败或暂无法判定时，承接坐席在原轮重查。仍失败时保留原轮和承接坐席。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-129, acceptance:AC-130, features:FUNC-031, features:FUNC-031/boundary/business_rules/0, features:FUNC-031/boundary/exception_paths/0

验证：CHECK-AC-129-QUEUE, CHECK-AC-130-QUEUE

## 实施任务

未声明；请结合范围说明核对。
