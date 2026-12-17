# LOCAL-CURRENT-005 维护工作时间和月度排班

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [维护工作时间和月度排班 · FUNC\-CURRENT\-005](../features/FUNC-CURRENT-005.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-005

触发：有权人员发起「维护工作时间和月度排班」

## 前置条件

- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

## 必须遵守的全局规则

- [GR-SEAT](../global-logic.md#GR-SEAT)

## 输入与输出

输入：

输出：[FIELD-CORE-09](../field-specs.md#FIELD-CORE-09)、[FIELD-CORE-10](../field-specs.md#FIELD-CORE-10)

## 处理步骤

### LOCAL-CURRENT-005-STEP-01

管理员维护工作时间和班次目录，按日期为坐席维护或导入排班，支持导出当前范围。

读取：FIELD-CORE-09, FIELD-CORE-10；写入：无

规则：GR-SEAT

## 分支与异常

### LOCAL-CURRENT-005-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-005-SEAT

## 完成后的状态

- 管理员维护工作时间和班次目录，按日期为坐席维护或导入排班，支持导出当前范围。

## 字段定义

- [FIELD-CORE-09](../field-specs.md#FIELD-CORE-09)
- [FIELD-CORE-10](../field-specs.md#FIELD-CORE-10)

## 来源与验证

来源条目：acceptance:AC-CURRENT-005, features:FUNC-CURRENT-005, pages:PAGE-21001

验证：CHECK-AC-CURRENT-005-SEAT

## 实施任务

未声明；请结合范围说明核对。
