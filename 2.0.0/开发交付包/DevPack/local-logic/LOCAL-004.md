# LOCAL-004 切换超管在智能培育系统中的租户视角

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [切换超管在智能培育系统中的租户视角 · FUNC\-004](../features/FUNC-004.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-004

触发：需要查看指定租户业务

## 前置条件

- 超管
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-004-STEP-01

核对目标租户存在且获授权

读取：无；写入：无

规则：GR-AUTH

### LOCAL-004-STEP-02

同步当前租户与业务数据

读取：无；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-004-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-008-AUTH

## 完成后的状态

- 超管选取获授权的现有租户，切换后返回该租户的业务数据及当前视角。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-008, features:FUNC-004, features:FUNC-004/boundary/business_rules/0, features:FUNC-004/boundary/business_rules/1, pages:PAGE-WORKSPACE/source_specs/0/actions/2, scenarios:SC-004/main_flow/0, scenarios:SC-004/main_flow/1, scenarios:SC-004/main_flow/2, scenarios:SC-004/postconditions/0, scenarios:SC-004/preconditions/0, sequences:SEQ-004/messages/0, sequences:SEQ-004/messages/1, sequences:SEQ-004/messages/2

验证：CHECK-AC-008-AUTH

## 实施任务

未声明；请结合范围说明核对。
