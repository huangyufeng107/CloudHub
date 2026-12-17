# LOCAL-CURRENT-016 维护预外呼任务与名单

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [维护预外呼任务与名单 · FUNC\-CURRENT\-016](../features/FUNC-CURRENT-016.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-016

触发：有权人员发起「维护预外呼任务与名单」

## 前置条件

- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

## 必须遵守的全局规则

- [GR-TELEPHONY](../global-logic.md#GR-TELEPHONY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-016-STEP-01

新建、编辑和查询预外呼任务。按当前任务状态操作名单、呼叫顺序和执行设置。

读取：无；写入：无

规则：GR-TELEPHONY

## 分支与异常

### LOCAL-CURRENT-016-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-016-TELEPHONY

## 完成后的状态

- 新建、编辑和查询预外呼任务。按当前任务状态操作名单、呼叫顺序和执行设置。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-016, features:FUNC-CURRENT-016

验证：CHECK-AC-CURRENT-016-TELEPHONY

## 实施任务

未声明；请结合范围说明核对。
