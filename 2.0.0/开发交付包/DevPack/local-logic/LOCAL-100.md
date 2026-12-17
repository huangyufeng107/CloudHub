# LOCAL-100 查询质检看板

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询质检看板 · FUNC\-100](../features/FUNC-100.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-100

触发：有权人员发起按当前条件查询质检看板

## 前置条件

- 有权查看的租户管理员、超管或绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：[FIELD-132](../field-specs.md#FIELD-132)、[FIELD-133](../field-specs.md#FIELD-133)、[FIELD-134](../field-specs.md#FIELD-134)

## 处理步骤

### LOCAL-100-STEP-01

租户管理员和有权超管查看当前租户全部坐席；绑定坐席只查看本人。切换租户后看板、坐席筛选、统计及结果同步隔离。

读取：无；写入：无

规则：GR-QA

### LOCAL-100-STEP-02

按日期、坐席范围、车型、员工指标及线索扩展条件查询，查看质检总览、诊断建议、维度细项得分、合规及红线扣分、日周月趋势和人员/线索诊断列表，趋势提示与当前筛选对应。

读取：无；写入：无

规则：GR-QA

### LOCAL-100-STEP-03

当前租户或本人无符合条件记录时，显示空结果；越权范围不返回记录，且不进入统计分母。

读取：无；写入：无

规则：GR-QA

### LOCAL-100-STEP-04

看板按当前授权支持坐席范围、合规及红线扣分汇总、员工指标、线索扩展条件和趋势提示，员工、线索及趋势统计统一使用当前筛选。

读取：无；写入：无

规则：GR-QA

### LOCAL-100-STEP-05

违规、客户高频提问及竞品车型排行随当前日期、坐席和租户范围更新；查看全部竞品仅展开同一授权筛选下的排名，不放宽数据范围。

读取：FIELD-132, FIELD-133, FIELD-134；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-100-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：当前租户或本人无符合条件记录时，显示空结果；越权范围不返回记录，且不进入统计分母。

涉及字段：无

验证：CHECK-AC-330-QA, CHECK-AC-331-QA, CHECK-AC-332-QA, CHECK-AC-400-QA, CHECK-AC-401-QA

## 完成后的状态

- 租户管理员和有权超管查看当前租户全部坐席；绑定坐席只查看本人。切换租户后看板、坐席筛选、统计及结果同步隔离。；失败保留原有效数据并反馈可核对状态。
- 租户管理员和有权超管查看当前租户全部坐席；绑定坐席只查看本人。切换租户后看板、坐席筛选、统计及结果同步隔离。

## 字段定义

- [FIELD-132](../field-specs.md#FIELD-132)
- [FIELD-133](../field-specs.md#FIELD-133)
- [FIELD-134](../field-specs.md#FIELD-134)

## 来源与验证

来源条目：acceptance:AC-330, acceptance:AC-331, acceptance:AC-332, acceptance:AC-400, acceptance:AC-401, features:FUNC-100, features:FUNC-100/boundary/business_rules/0, features:FUNC-100/boundary/business_rules/1, features:FUNC-100/boundary/exception_paths/0, pages:PAGE-21017, pages:PAGE-21017/fields/0, pages:PAGE-21017/fields/1, pages:PAGE-21017/fields/2, pages:PAGE-21017/source_specs/0/actions/0, scenarios:SC-110/alternate_flows/0, scenarios:SC-110/alternate_flows/0/steps/0, scenarios:SC-110/alternate_flows/1, scenarios:SC-110/alternate_flows/1/steps/0, scenarios:SC-110/main_flow/0, scenarios:SC-110/main_flow/1, scenarios:SC-110/main_flow/2, scenarios:SC-110/main_flow/3, scenarios:SC-110/main_flow/4, scenarios:SC-110/postconditions/0, scenarios:SC-110/preconditions/0, sequences:SEQ-110/messages/0, sequences:SEQ-110/messages/1, sequences:SEQ-110/messages/2, sequences:SEQ-110/messages/3, sequences:SEQ-110/messages/4, sequences:SEQ-110/messages/5, sequences:SEQ-110/messages/6

验证：CHECK-AC-330-QA, CHECK-AC-331-QA, CHECK-AC-332-QA, CHECK-AC-400-QA, CHECK-AC-401-QA

## 实施任务

未声明；请结合范围说明核对。
