# LOCAL-137 查询外呼敏感词库

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询外呼敏感词库 · FUNC\-137](../features/FUNC-137.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-137

触发：有权人员发起查询敏感词资料

## 前置条件

- 本租户管理员
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：[FIELD-148](../field-specs.md#FIELD-148)、[FIELD-149](../field-specs.md#FIELD-149)、[FIELD-150](../field-specs.md#FIELD-150)

## 处理步骤

### LOCAL-137-STEP-01

本租户管理员查询外呼敏感词库，可按关键词、类别编码或名称搜索、分页，查看编码、类别、词句、扣分和可选最高扣分限制；不包含其他品牌租户记录。

读取：无；写入：无

规则：GR-QA

### LOCAL-137-STEP-02

敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。

读取：FIELD-148, FIELD-149, FIELD-150；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-137-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。

涉及字段：无

验证：CHECK-AC-410-QA, CHECK-AC-414-QA

## 完成后的状态

- 本租户管理员查询外呼敏感词库，可按关键词、类别编码或名称搜索、分页，查看编码、类别、词句、扣分和可选最高扣分限制；不包含其他品牌租户记录。；失败保留原有效数据并反馈可核对状态。
- 本租户管理员查询外呼敏感词库，可按关键词、类别编码或名称搜索、分页，查看编码、类别、词句、扣分和可选最高扣分限制；不包含其他品牌租户记录。

## 字段定义

- [FIELD-148](../field-specs.md#FIELD-148)
- [FIELD-149](../field-specs.md#FIELD-149)
- [FIELD-150](../field-specs.md#FIELD-150)

## 来源与验证

来源条目：acceptance:AC-410, acceptance:AC-414, features:FUNC-137, features:FUNC-137/boundary/business_rules/0, features:FUNC-137/boundary/business_rules/1, features:FUNC-137/boundary/exception_paths/0, pages:PAGE-21023, pages:PAGE-21023/fields/0, pages:PAGE-21023/fields/1, pages:PAGE-21023/fields/2, pages:PAGE-21023/source_specs/0/actions/0, scenarios:SC-129/alternate_flows/0, scenarios:SC-129/alternate_flows/0/steps/0, scenarios:SC-129/alternate_flows/0/steps/1, scenarios:SC-129/alternate_flows/1, scenarios:SC-129/alternate_flows/1/steps/0, scenarios:SC-129/alternate_flows/1/steps/1, scenarios:SC-129/alternate_flows/2, scenarios:SC-129/alternate_flows/2/steps/0, scenarios:SC-129/main_flow/0, scenarios:SC-129/main_flow/1, scenarios:SC-129/main_flow/2, scenarios:SC-129/main_flow/3, scenarios:SC-129/main_flow/4, scenarios:SC-129/postconditions/0, scenarios:SC-129/preconditions/0, sequences:SEQ-129/messages/0, sequences:SEQ-129/messages/1, sequences:SEQ-129/messages/2, sequences:SEQ-129/messages/3, sequences:SEQ-129/messages/4, sequences:SEQ-129/messages/5, sequences:SEQ-129/messages/6, sequences:SEQ-129/messages/7

验证：CHECK-AC-410-QA, CHECK-AC-414-QA

## 实施任务

未声明；请结合范围说明核对。
