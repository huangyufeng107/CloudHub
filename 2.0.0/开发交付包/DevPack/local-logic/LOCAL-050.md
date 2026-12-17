# LOCAL-050 查看下发记录与交接凭据

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看下发记录与交接凭据 · FUNC\-050](../features/FUNC-050.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-050

触发：从下发模板或培育任务上下文进入并打开对应下发记录核对凭据

## 前置条件

- 有权查看原下发记录和相应凭据的业务人员
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-050-STEP-01

普通下发展示本轮实际确认的门店集合、渠道及可确认的接收目标；接入直发展示原来件固定门店，历史绑定按原版本追溯。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-050-STEP-02

逐实际目标查与原任务和轮次关联的接收流水、接收方任务、外部回执或文件事实。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-050-STEP-03

逐实际目标查询原请求、任务、轮次、模式、提交次数、接收流水或受理凭据。责任坐席仅可核对本人原下发结果。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-050-STEP-04

零门店只有一笔原事项。应用级受理显示该应用的凭据，同总部接收一笔保留门店明细；明细与实际逐店回执分别呈现。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-050-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-112-DELIVERY, CHECK-AC-204-DELIVERY, CHECK-AC-208-DELIVERY, CHECK-AC-214-DELIVERY, CHECK-AC-215-DELIVERY, CHECK-AC-217-DELIVERY, CHECK-AC-219-DELIVERY, CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-256-DELIVERY, CHECK-AC-572-DELIVERY, CHECK-AC-575-DELIVERY

## 完成后的状态

- 按权限查看原任务同轮的下发事项、原请求、接收对象和可核对的处理凭据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-112, acceptance:AC-204, acceptance:AC-208, acceptance:AC-214, acceptance:AC-215, acceptance:AC-217, acceptance:AC-219, acceptance:AC-245, acceptance:AC-246, acceptance:AC-253, acceptance:AC-256, acceptance:AC-572, acceptance:AC-575, features:FUNC-050, features:FUNC-050/boundary/business_rules/0, features:FUNC-050/boundary/business_rules/1, features:FUNC-050/boundary/business_rules/10, features:FUNC-050/boundary/business_rules/11, features:FUNC-050/boundary/business_rules/2, features:FUNC-050/boundary/business_rules/3, features:FUNC-050/boundary/business_rules/4, features:FUNC-050/boundary/business_rules/5, features:FUNC-050/boundary/business_rules/6, features:FUNC-050/boundary/business_rules/7, features:FUNC-050/boundary/business_rules/8, features:FUNC-050/boundary/business_rules/9, pages:PAGE-2227/source_specs/0/actions/0, scenarios:SC-066/alternate_flows/0, scenarios:SC-066/alternate_flows/0/steps/0, scenarios:SC-066/alternate_flows/0/steps/1, scenarios:SC-066/alternate_flows/1, scenarios:SC-066/alternate_flows/1/steps/0, scenarios:SC-066/main_flow/0, scenarios:SC-066/main_flow/1, scenarios:SC-066/main_flow/2, scenarios:SC-066/postconditions/0, scenarios:SC-066/preconditions/0, scenarios:SC-066/preconditions/1, scenarios:SC-067/alternate_flows/0, scenarios:SC-067/alternate_flows/0/steps/0, scenarios:SC-067/alternate_flows/1, scenarios:SC-067/alternate_flows/1/steps/0, scenarios:SC-067/main_flow/0, scenarios:SC-067/main_flow/1, scenarios:SC-067/main_flow/2, scenarios:SC-067/postconditions/0, scenarios:SC-067/preconditions/0, sequences:SEQ-066/messages/0, sequences:SEQ-066/messages/1, sequences:SEQ-066/messages/2, sequences:SEQ-066/messages/3, sequences:SEQ-066/messages/4, sequences:SEQ-067/messages/0, sequences:SEQ-067/messages/1, sequences:SEQ-067/messages/2, sequences:SEQ-067/messages/3, sequences:SEQ-067/messages/4, sequences:SEQ-067/messages/5

验证：CHECK-AC-112-DELIVERY, CHECK-AC-204-DELIVERY, CHECK-AC-208-DELIVERY, CHECK-AC-214-DELIVERY, CHECK-AC-215-DELIVERY, CHECK-AC-217-DELIVERY, CHECK-AC-219-DELIVERY, CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-256-DELIVERY, CHECK-AC-572-DELIVERY, CHECK-AC-575-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
