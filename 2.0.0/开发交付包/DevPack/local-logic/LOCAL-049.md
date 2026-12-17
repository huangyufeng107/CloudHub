# LOCAL-049 按受理回执更新外部交接结果

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按受理回执更新外部交接结果 · FUNC\-049](../features/FUNC-049.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-049

触发：收到可归入原请求的外部业务受理回执

## 前置条件

- 外部接收系统提供受理事实，由智能培育系统更新原记录
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-015，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-049-STEP-01

以原请求和实际目标匹配业务受理凭据，更新同一下发记录。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-049-STEP-02

已取得受理证据时记录接口交接受理，并保留与内部接收、门店实收各自的证据口径。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-049-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-216 结果未知时先核对原请求，未确认失败时保持待核对；明确失败后沿原次请求重试，仍追溯同一下发记录。外部接口受理不替代本系统接收流水或门店实收。

涉及字段：无

验证：CHECK-AC-215-DELIVERY, CHECK-AC-216-DELIVERY

## 完成后的状态

- 取得可归入原请求的受理结果后更新同一下发记录，只凭对应受理回执确认本次接口交接成功。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-215, acceptance:AC-216, features:FUNC-049, features:FUNC-049/boundary/business_rules/0, features:FUNC-049/boundary/business_rules/1, features:FUNC-049/boundary/business_rules/2, features:FUNC-049/boundary/exception_paths/0

验证：CHECK-AC-215-DELIVERY, CHECK-AC-216-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
