# LOCAL-CURRENT-013 查询 AI 服务及用量

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询 AI 服务及用量 · FUNC\-CURRENT\-013](../features/FUNC-CURRENT-013.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-013

触发：有权人员发起「查询 AI 服务及用量」

## 前置条件

- 费用、用量及充值明细按租户及账期对齐；账期和真实计费合同保持待供应商核对。

## 必须遵守的全局规则

- [GR-AIUSAGE](../global-logic.md#GR-AIUSAGE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-013-STEP-01

按授权聚合 AI 服务及可核对的通话用量明细。

读取：无；写入：无

规则：GR-AIUSAGE

## 分支与异常

### LOCAL-CURRENT-013-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-013-AIUSAGE

## 完成后的状态

- 按授权聚合 AI 服务及可核对的通话用量明细。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-013, features:FUNC-CURRENT-013, pages:PAGE-2102

验证：CHECK-AC-CURRENT-013-AIUSAGE

## 实施任务

未声明；请结合范围说明核对。
