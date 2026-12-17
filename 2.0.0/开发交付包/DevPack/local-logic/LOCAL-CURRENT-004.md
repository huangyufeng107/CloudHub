# LOCAL-CURRENT-004 管理租户成员及账号状态

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](../features/FUNC-CURRENT-004.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-004

触发：有权人员发起「管理租户成员及账号状态」

## 前置条件

- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：[FIELD-CORE-27](../field-specs.md#FIELD-CORE-27)

## 处理步骤

### LOCAL-CURRENT-004-STEP-01

查看账号和租户成员，区分全局账号与该租户成员的有效状态。按授权维护角色和模块访问。

读取：FIELD-CORE-27；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-CURRENT-004-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-004-AUTH

## 完成后的状态

- 查看账号和租户成员，区分全局账号与该租户成员的有效状态。按授权维护角色和模块访问。

## 字段定义

- [FIELD-CORE-27](../field-specs.md#FIELD-CORE-27)

## 来源与验证

来源条目：acceptance:AC-CURRENT-004, features:FUNC-CURRENT-004

验证：CHECK-AC-CURRENT-004-AUTH

## 实施任务

未声明；请结合范围说明核对。
