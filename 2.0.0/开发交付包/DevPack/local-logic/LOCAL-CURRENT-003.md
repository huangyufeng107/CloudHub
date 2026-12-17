# LOCAL-CURRENT-003 维护租户资料与启停

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [维护租户资料与启停 · FUNC\-CURRENT\-003](../features/FUNC-CURRENT-003.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-003

触发：有权人员发起「维护租户资料与启停」

## 前置条件

- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-003-STEP-01

保存当前角色有权维护的租户名称、类型、品牌、编码和状态。

读取：无；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-CURRENT-003-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-003-AUTH

## 完成后的状态

- 保存当前角色有权维护的租户名称、类型、品牌、编码和状态。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-003, features:FUNC-CURRENT-003, pages:PAGE-2004

验证：CHECK-AC-CURRENT-003-AUTH

## 实施任务

未声明；请结合范围说明核对。
