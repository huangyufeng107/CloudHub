# LOCAL-013 查看来件清洗与模板匹配轨迹

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看来件清洗与模板匹配轨迹 · FUNC\-013](../features/FUNC-013.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-013

触发：从导入批次打开同次来件的清洗及匹配轨迹

## 前置条件

- 有权核对来件的业务人员
- 智能培育系统在授权范围内读取已保存的清洗和匹配轨迹。外部历史查询由 FUNC-012 在相应节点执行。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-013-STEP-01

展示本次指定分配规则及版本、节点条件、实际取值、状态、动作、原因和后续去向。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-013-STEP-02

核对同源接续、异源同号过滤、规则独立同号窗口及记录依据。展示窗口首笔留资时间和来件关联，已下发窗口的新增来件保留待处理原因。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-013-STEP-03

按已存证据展示适用历史节点的查询来源、时间和状态。外部历史未接入或查询失败时，核对对应的配置动作、实际去向及原因。展示实际获选的接入策略或兜底。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-013-STEP-04

天网来件明细显示原始字段、处理原因与去向，下方不展开清洗轨迹。清洗、过滤和匹配证据保留在处理记录中。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-013-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-019 核对共用字段的校验结果和失败原因，以及所选分配规则的流入去向。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

### LOCAL-013-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-026 核对本规则的窗口锚点、窗口内处理结果及到达边界后进入的新窗口。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

### LOCAL-013-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：AC-027 按实际记录查看未通过、过滤、数据缺失及未形成匹配去向的状态和原因。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

### LOCAL-013-BRANCH-04

条件：出现本项所述的异常、权限或判定问题

结果：AC-029 本系统历史的命中、未命中、无历史和影响判定的数据缺失各按配置执行，轨迹记录所用证据和结果。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

### LOCAL-013-BRANCH-05

条件：出现本项所述的异常、权限或判定问题

结果：AC-030 可核对查到、查无、未接入和查询失败四类记录。未接入或查询失败时，显示已保存动作与实际后续节点或其他办理结果。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

## 完成后的状态

- 在授权导入批次查看来件的清洗事实、窗口关联、实际去向及首次策略或同源接续依据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-019, acceptance:AC-025, acceptance:AC-026, acceptance:AC-027, acceptance:AC-028, acceptance:AC-029, acceptance:AC-030, acceptance:AC-104, features:FUNC-013, features:FUNC-013/boundary/business_rules/0, features:FUNC-013/boundary/business_rules/1, features:FUNC-013/boundary/business_rules/10, features:FUNC-013/boundary/business_rules/2, features:FUNC-013/boundary/business_rules/3, features:FUNC-013/boundary/business_rules/4, features:FUNC-013/boundary/business_rules/5, features:FUNC-013/boundary/business_rules/6, features:FUNC-013/boundary/business_rules/7, features:FUNC-013/boundary/business_rules/8, features:FUNC-013/boundary/business_rules/9, features:FUNC-013/boundary/exception_paths/0, features:FUNC-013/boundary/exception_paths/1, features:FUNC-013/boundary/exception_paths/2, features:FUNC-013/boundary/exception_paths/3, features:FUNC-013/boundary/exception_paths/4, pages:PAGE-2204/source_specs/0/actions/2

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE, CHECK-AC-104-INTAKE

## 实施任务

未声明；请结合范围说明核对。
