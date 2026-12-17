# LOCAL-060 保存或清空本租户坐席评分

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存或清空本租户坐席评分 · FUNC\-060](../features/FUNC-060.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-060

触发：业务需要维护人工评分时

## 前置条件

- 有坐席维护权限的租户管理员
- 由智能培育系统在授权租户边界内完成并留存可核对结果。

## 必须遵守的全局规则

- [GR-SEAT](../global-logic.md#GR-SEAT)

## 输入与输出

输入：

输出：[FIELD-125](../field-specs.md#FIELD-125)、[FIELD-126](../field-specs.md#FIELD-126)、[FIELD-127](../field-specs.md#FIELD-127)

## 处理步骤

### LOCAL-060-STEP-01

评分允许小数，空值用于主动清空

读取：无；写入：无

规则：GR-SEAT

### LOCAL-060-STEP-02

展示人工来源及更新时间

读取：无；写入：无

规则：GR-SEAT

### LOCAL-060-STEP-03

重新分配读取当前值，历史已分配任务按原决定承接

读取：无；写入：无

规则：GR-SEAT

### LOCAL-060-STEP-04

旧模板内评分仅在该坐席未通过新功能维护时用作兼容值，主动清空后按未评分处理

读取：FIELD-125, FIELD-126, FIELD-127；写入：无

规则：GR-SEAT

## 分支与异常

### LOCAL-060-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：分值超出 0–100 或维护权限不足时，提示具体原因并保留上次已保存评分。

涉及字段：无

验证：CHECK-AC-239-SEAT, CHECK-AC-240-SEAT

## 完成后的状态

- 有坐席维护权限的租户管理员保存或清空本租户坐席的 0–100 人工评分，保留评分来源和更新时间，下一次评分筛选读取最新值。

## 字段定义

- [FIELD-125](../field-specs.md#FIELD-125)
- [FIELD-126](../field-specs.md#FIELD-126)
- [FIELD-127](../field-specs.md#FIELD-127)

## 来源与验证

来源条目：acceptance:AC-239, acceptance:AC-240, features:FUNC-060, features:FUNC-060/boundary/business_rules/0, features:FUNC-060/boundary/exception_paths/0, pages:PAGE-21014, pages:PAGE-21014/fields/0, pages:PAGE-21014/fields/1, pages:PAGE-21014/fields/2, pages:PAGE-21014/source_specs/0/actions/0, scenarios:SC-071/alternate_flows/0, scenarios:SC-071/alternate_flows/0/steps/0, scenarios:SC-071/main_flow/0, scenarios:SC-071/main_flow/1, scenarios:SC-071/main_flow/2, scenarios:SC-071/postconditions/0, scenarios:SC-071/preconditions/0, sequences:SEQ-071/messages/0, sequences:SEQ-071/messages/1, sequences:SEQ-071/messages/2, sequences:SEQ-071/messages/3

验证：CHECK-AC-239-SEAT, CHECK-AC-240-SEAT

## 实施任务

未声明；请结合范围说明核对。
