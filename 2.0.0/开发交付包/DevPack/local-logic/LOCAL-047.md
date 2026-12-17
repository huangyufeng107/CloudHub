# LOCAL-047 建立接收租户的培育任务

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [建立接收租户的培育任务 · FUNC\-047](../features/FUNC-047.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-047

触发：本租户已取得接收流水，接收人选定适用的本租户分配规则和培育策略

## 前置条件

- 接收租户有相应办理权限的业务人员
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-047-STEP-01

使用本目标已确认的接收流水建立本地任务，保存所用规则、策略版本、原发送任务及原轮次的对应关系。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-047-STEP-02

重复或并发办理同一接收流水沿用已有任务。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-047-STEP-03

后续接收方任务沿本租户原接收流水建单，多门店业务明细本身不生成多份接收流水。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-047-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：已用流水返回原任务。配置校验失败保留接收流水及原因。

涉及字段：无

验证：CHECK-AC-212-DELIVERY, CHECK-AC-256-DELIVERY

## 完成后的状态

- 按本租户已经确认的接收流水建立本地培育任务，并保留与原任务、轮次和接收流水的关联。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-212, acceptance:AC-256, features:FUNC-047, features:FUNC-047/boundary/business_rules/0, features:FUNC-047/boundary/business_rules/1, features:FUNC-047/boundary/business_rules/2, features:FUNC-047/boundary/exception_paths/0, pages:PAGE-2227/source_specs/1/actions/1

验证：CHECK-AC-212-DELIVERY, CHECK-AC-256-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
