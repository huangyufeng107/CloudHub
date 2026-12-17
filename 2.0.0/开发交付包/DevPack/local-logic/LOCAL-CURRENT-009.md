# LOCAL-CURRENT-009 查询及查看客户档案

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询及查看客户档案 · FUNC\-CURRENT\-009](../features/FUNC-CURRENT-009.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-009

触发：有权人员发起「查询及查看客户档案」

## 前置条件

- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

## 必须遵守的全局规则

- [GR-CUSTOMER](../global-logic.md#GR-CUSTOMER)

## 输入与输出

输入：

输出：[FIELD-CORE-28](../field-specs.md#FIELD-CORE-28)

## 处理步骤

### LOCAL-CURRENT-009-STEP-01

按来源、联系情况或客户条件筛选档案，详情关联客户业务信息、历史回访和实际下发。

读取：FIELD-CORE-28；写入：无

规则：GR-CUSTOMER

## 分支与异常

### LOCAL-CURRENT-009-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-CURRENT-009-CUSTOMER

## 完成后的状态

- 按来源、联系情况或客户条件筛选档案，详情关联客户业务信息、历史回访和实际下发。

## 字段定义

- [FIELD-CORE-28](../field-specs.md#FIELD-CORE-28)

## 来源与验证

来源条目：acceptance:AC-CURRENT-009, features:FUNC-CURRENT-009

验证：CHECK-AC-CURRENT-009-CUSTOMER

## 实施任务

未声明；请结合范围说明核对。
