# LOCAL-102 筛选质检通话明细

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [筛选质检通话明细 · FUNC\-102](../features/FUNC-102.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-102

触发：有权人员发起查询质检通话明细

## 前置条件

- 有权查看的租户管理员、超管或绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：[FIELD-138](../field-specs.md#FIELD-138)、[FIELD-139](../field-specs.md#FIELD-139)、[FIELD-140](../field-specs.md#FIELD-140)

## 处理步骤

### LOCAL-102-STEP-01

支持质检日期、通话时长和完整性、评分、质检状态等条件查询，按所选评分项目展示动态列，记录仅在获授权范围内。

读取：无；写入：无

规则：GR-QA

### LOCAL-102-STEP-02

无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。

读取：无；写入：无

规则：GR-QA

### LOCAL-102-STEP-03

质检详情按原通话及回访定位原任务和轮次，可切换可用的AI外呼信息、员工质检维度及对话标签；没有对应来源时显示缺失，不以别的通话补齐。

读取：FIELD-138, FIELD-139, FIELD-140；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-102-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。

涉及字段：无

验证：CHECK-AC-333-QA, CHECK-AC-335-QA, CHECK-AC-402-QA

## 完成后的状态

- 支持质检日期、通话时长和完整性、评分、质检状态等条件查询，按所选评分项目展示动态列，记录仅在获授权范围内。；失败保留原有效数据并反馈可核对状态。
- 支持质检日期、通话时长和完整性、评分、质检状态等条件查询，按所选评分项目展示动态列，记录仅在获授权范围内。

## 字段定义

- [FIELD-138](../field-specs.md#FIELD-138)
- [FIELD-139](../field-specs.md#FIELD-139)
- [FIELD-140](../field-specs.md#FIELD-140)

## 来源与验证

来源条目：acceptance:AC-333, acceptance:AC-335, acceptance:AC-402, features:FUNC-102, features:FUNC-102/boundary/business_rules/0, features:FUNC-102/boundary/business_rules/1, features:FUNC-102/boundary/exception_paths/0, pages:PAGE-21019, pages:PAGE-21019/fields/0, pages:PAGE-21019/fields/1, pages:PAGE-21019/fields/2, pages:PAGE-21019/source_specs/0/actions/0, scenarios:SC-111/alternate_flows/0, scenarios:SC-111/alternate_flows/0/steps/0, scenarios:SC-111/alternate_flows/1, scenarios:SC-111/alternate_flows/1/steps/0, scenarios:SC-111/main_flow/0, scenarios:SC-111/main_flow/1, scenarios:SC-111/main_flow/2, scenarios:SC-111/main_flow/3, scenarios:SC-111/main_flow/4, scenarios:SC-111/main_flow/5, scenarios:SC-111/main_flow/6, scenarios:SC-111/main_flow/7, scenarios:SC-111/postconditions/0, scenarios:SC-111/preconditions/0, sequences:SEQ-111/messages/0, sequences:SEQ-111/messages/1, sequences:SEQ-111/messages/2, sequences:SEQ-111/messages/3, sequences:SEQ-111/messages/4, sequences:SEQ-111/messages/5, sequences:SEQ-111/messages/6, sequences:SEQ-111/messages/7, sequences:SEQ-111/messages/8, sequences:SEQ-111/messages/9

验证：CHECK-AC-333-QA, CHECK-AC-335-QA, CHECK-AC-402-QA

## 实施任务

未声明；请结合范围说明核对。
