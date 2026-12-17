# LOCAL-CURRENT-031 查询 AI 通话统计

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询 AI 通话统计 · FUNC\-CURRENT\-031](../features/FUNC-CURRENT-031.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-031

触发：有权人员发起「查询 AI 通话统计」

## 前置条件

- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

## 必须遵守的全局规则

- [GR-REPORTS](../global-logic.md#GR-REPORTS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-031-STEP-01

按有效话单与有权对象汇总 AI 外呼、接通或相应指标。

读取：无；写入：无

规则：GR-REPORTS

## 分支与异常

### LOCAL-CURRENT-031-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-031-REPORTS

## 完成后的状态

- 按有效话单与有权对象汇总 AI 外呼、接通或相应指标。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-031, features:FUNC-CURRENT-031

验证：CHECK-AC-CURRENT-031-REPORTS

## 实施任务

未声明；请结合范围说明核对。
