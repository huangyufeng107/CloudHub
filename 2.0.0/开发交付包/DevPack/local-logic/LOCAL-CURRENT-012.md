# LOCAL-CURRENT-012 查看与维护 AI 外呼黑名单

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看与维护 AI 外呼黑名单 · FUNC\-CURRENT\-012](../features/FUNC-CURRENT-012.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-012

触发：有权人员发起「查看与维护 AI 外呼黑名单」

## 前置条件

- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

## 必须遵守的全局规则

- [GR-AI](../global-logic.md#GR-AI)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-012-STEP-01

对授权范围内的号码维护外呼拦截记录。

读取：无；写入：无

规则：GR-AI

## 分支与异常

### LOCAL-CURRENT-012-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-012-AI

## 完成后的状态

- 对授权范围内的号码维护外呼拦截记录。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-012, features:FUNC-CURRENT-012, pages:PAGE-2007

验证：CHECK-AC-CURRENT-012-AI

## 实施任务

未声明；请结合范围说明核对。
