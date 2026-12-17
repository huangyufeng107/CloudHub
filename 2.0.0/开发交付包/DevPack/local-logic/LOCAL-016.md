# LOCAL-016 接续在途培育任务

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [接续在途培育任务 · FUNC\-016](../features/FUNC-016.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-016

触发：通过基础校验后，在当前租户和品牌内唯一命中同一来源应用和线索编号的在途任务。

## 前置条件

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-016-STEP-01

在同号窗口判断前接续

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-02

待下发仍按在途判断

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-03

新来件关联保留原任务 ID、当前轮次及其绑定版本

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-04

不同来源编号且同一手机号的过滤结果属于 FUNC-012

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-05

同源接续不由异源同号过滤开关控制

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-06

即使流入去向是过滤，唯一同源在途仍接续原任务。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-016-STEP-07

已绑定树形任务保留其实际策略路径及当前轮。旧版平铺任务沿其原来办理事实。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-016-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-105-QUEUE, CHECK-AC-106-QUEUE

## 完成后的状态

- 唯一同源在途命中时将来件接回原任务，保留当前轮、已执行策略路径和原绑定版本。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-105, acceptance:AC-106, features:FUNC-016, features:FUNC-016/boundary/business_rules/0, features:FUNC-016/boundary/business_rules/1, features:FUNC-016/boundary/business_rules/2, features:FUNC-016/boundary/business_rules/3

验证：CHECK-AC-105-QUEUE, CHECK-AC-106-QUEUE

## 实施任务

未声明；请结合范围说明核对。
