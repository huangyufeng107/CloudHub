# LOCAL-080 通过下发审核并发起下发

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [通过下发审核并发起下发 · FUNC\-080](../features/FUNC-080.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-080

触发：本租户管理员打开已正式提审的原任务申请并选择通过。

## 前置条件

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-080-STEP-01

重核原申请后记录通过与审核人，按原方式和实际目标发起一次下发。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-080-STEP-02

通过审核前复核原轮次、原绑定版本、权益范围、原轮实选或待确认事项内补充确认的门店集合、解析目标和拟下发内容。有变化时按原流程修正后重提。实际提交范围与获批快照一致。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-080-STEP-03

同一目标的重复提交或回包沿原请求处理。未知结果先核原请求，已确认成功的目标不重复发送。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-080-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：状态陈旧、目标变化、重复确认或保存失败时保留原办理事实。

涉及字段：无

验证：CHECK-AC-314-DELIVERY, CHECK-AC-316-DELIVERY, CHECK-AC-548-DELIVERY, CHECK-AC-573-DELIVERY

## 完成后的状态

- 管理员复核原轮审核快照并批准，按获批的门店集合与接收目标发起一次下发。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-314, acceptance:AC-316, acceptance:AC-548, acceptance:AC-573, features:FUNC-080, features:FUNC-080/boundary/business_rules/0, features:FUNC-080/boundary/business_rules/1, features:FUNC-080/boundary/business_rules/2, features:FUNC-080/boundary/exception_paths/0, pages:PAGE-21015/source_specs/0/actions/1

验证：CHECK-AC-314-DELIVERY, CHECK-AC-316-DELIVERY, CHECK-AC-548-DELIVERY, CHECK-AC-573-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
