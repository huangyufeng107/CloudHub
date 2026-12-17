# LOCAL-046 查看本租户移交接收记录

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看本租户移交接收记录 · FUNC\-046](../features/FUNC-046.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-046

触发：有接收查看权限的人员从「导入批次 → 内部接收记录」打开对应记录。

## 前置条件

- 接收租户有相应查阅权限的业务人员
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-046-STEP-01

显示实际送达本租户的记录及其原业务关联，待确认的移交也可查阅。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-046-STEP-02

接收证据、接收方任务编号按记录实际已有事实回显。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-046-STEP-03

门店租户回同品牌总部时，同一总部建立一笔交接，并保存全部已确认门店编码。若无法核实总部可承载全部明细，原事项待核。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-046-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-213 没有生成接收流水单号时不能认定接收成功，不能用发送方任务结束状态替代接收凭证。

涉及字段：无

验证：CHECK-AC-211-DELIVERY, CHECK-AC-212-DELIVERY, CHECK-AC-213-DELIVERY, CHECK-AC-256-DELIVERY

## 完成后的状态

- 按本租户授权查询实际对本租户创建的接收记录及其原任务、原请求和门店明细。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-211, acceptance:AC-212, acceptance:AC-213, acceptance:AC-256, features:FUNC-046, features:FUNC-046/boundary/business_rules/0, features:FUNC-046/boundary/business_rules/1, features:FUNC-046/boundary/business_rules/2, features:FUNC-046/boundary/exception_paths/0, pages:PAGE-2227/source_specs/1/actions/0

验证：CHECK-AC-211-DELIVERY, CHECK-AC-212-DELIVERY, CHECK-AC-213-DELIVERY, CHECK-AC-256-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
