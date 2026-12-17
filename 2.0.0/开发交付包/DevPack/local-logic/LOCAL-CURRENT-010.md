# LOCAL-CURRENT-010 维护 AI 外呼任务及任务内名单

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](../features/FUNC-CURRENT-010.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-010

触发：有权人员发起「维护 AI 外呼任务及任务内名单」

## 前置条件

- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-010-STEP-01

在 AI 外呼任务的合适状态添加或导入名单，维护适用场景及任务状态，查看实际名单和任务数据。

读取：无；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-CURRENT-010-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-010-AI

## 完成后的状态

- 在 AI 外呼任务的合适状态添加或导入名单，维护适用场景及任务状态，查看实际名单和任务数据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-010, features:FUNC-CURRENT-010

验证：CHECK-AC-CURRENT-010-AI

## 实施任务

未声明；请结合范围说明核对。
