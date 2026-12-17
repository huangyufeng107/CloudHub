# LOCAL-057 核对天网场景对应的 AI 外呼统计

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [核对天网场景对应的 AI 外呼统计 · FUNC\-057](../features/FUNC-057.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-057

触发：从 AI 报表核对本租户天网相关的 AI 外呼统计

## 前置条件

- 有对应报表权限的租户人员
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-REPORTS](../global-logic.md#GR-REPORTS)

## 输入与输出

输入：

输出：[FIELD-166](../field-specs.md#FIELD-166)

## 处理步骤

### LOCAL-057-STEP-01

明确授权租户、天网相关的 AI 外呼及其真实话单依据

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-057-STEP-02

沿用已确认 AI 报表入口

读取：无；写入：无

规则：GR-REPORTS

### LOCAL-057-STEP-03

撤下独立 AI 线索统计，保留 AI 通话统计、计费统计及 AI 线索回访记录；移除 e3sPlus 账号关联，保留企微关联、坐席绑定和只读历史。

读取：FIELD-166；写入：无

规则：GR-REPORTS

## 分支与异常

### LOCAL-057-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-221-REPORTS, CHECK-AC-535-REPORTS

## 完成后的状态

- 在既有 AI 报表承载范围内核对天网相关 AI 外呼统计事实，通话指标依实际对应话单计算。

## 字段定义

- [FIELD-166](../field-specs.md#FIELD-166)

## 来源与验证

来源条目：acceptance:AC-221, acceptance:AC-535, features:FUNC-057, features:FUNC-057/boundary/business_rules/0, features:FUNC-057/boundary/business_rules/1, pages:PAGE-2105, pages:PAGE-2105/fields/0, pages:PAGE-2105/source_specs/0/actions/0

验证：CHECK-AC-221-REPORTS, CHECK-AC-535-REPORTS

## 实施任务

未声明；请结合范围说明核对。
