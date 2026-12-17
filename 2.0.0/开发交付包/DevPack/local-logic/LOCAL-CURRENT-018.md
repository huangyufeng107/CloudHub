# LOCAL-CURRENT-018 查询云外呼话单

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询云外呼话单 · FUNC\-CURRENT\-018](../features/FUNC-CURRENT-018.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-018

触发：有权人员发起「查询云外呼话单」

## 前置条件

- 回访或话单先到均按原次关联，同号不同任务或不同轮不替代。同一执行记录原人工、预测与转 AI 的证据。

## 必须遵守的全局规则

- [GR-CALLS](../global-logic.md#GR-CALLS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-018-STEP-01

按有权账户查询人工及预外呼话单，核对呼叫时间、方式、话单和任务轮次。

读取：无；写入：无

规则：GR-CALLS

## 分支与异常

### LOCAL-CURRENT-018-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-018-CALLS

## 完成后的状态

- 按有权账户查询人工及预外呼话单，核对呼叫时间、方式、话单和任务轮次。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-018, features:FUNC-CURRENT-018

验证：CHECK-AC-CURRENT-018-CALLS

## 实施任务

未声明；请结合范围说明核对。
