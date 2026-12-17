# LOCAL-CURRENT-020 维护技能和适用级别

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [维护技能和适用级别 · FUNC\-CURRENT\-020](../features/FUNC-CURRENT-020.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-020

触发：有权人员发起「维护技能和适用级别」

## 前置条件

- 持久化资源引用同租户有效对象。禁用、删除或换绑须复核仍存在的依赖与正在进行的业务。

## 必须遵守的全局规则

- [GR-RESOURCES](../global-logic.md#GR-RESOURCES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-020-STEP-01

查看、保存、停用或删除授权范围的技能。视坐席关联维护适用技能级别。

读取：无；写入：无

规则：GR-RESOURCES

## 分支与异常

### LOCAL-CURRENT-020-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-020-RESOURCES

## 完成后的状态

- 查看、保存、停用或删除授权范围的技能。视坐席关联维护适用技能级别。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-020, features:FUNC-CURRENT-020, pages:PAGE-2211

验证：CHECK-AC-CURRENT-020-RESOURCES

## 实施任务

未声明；请结合范围说明核对。
