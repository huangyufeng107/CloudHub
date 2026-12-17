# LOCAL-103 查看原通话质检详情

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看原通话质检详情 · FUNC\-103](../features/FUNC-103.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-103

触发：有权人员发起查看原通话质检详情

## 前置条件

- 有权查看的租户管理员、超管或绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：[FIELD-135](../field-specs.md#FIELD-135)、[FIELD-136](../field-specs.md#FIELD-136)、[FIELD-137](../field-specs.md#FIELD-137)

## 处理步骤

### LOCAL-103-STEP-01

从质检明细或看板打开准确授权通话，按原任务、轮次及回访核对得分、细项、合规红线、可用转写、AI外呼来源、员工质检及对话标签；后台结果显示Agent、原请求及评分依据版本。

读取：无；写入：无

规则：GR-QA

### LOCAL-103-STEP-02

无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。

读取：无；写入：无

规则：GR-QA

### LOCAL-103-STEP-03

质检详情按原通话及回访定位原任务和轮次，可切换可用的AI外呼信息、员工质检维度及对话标签；没有对应来源时显示缺失，不以别的通话补齐。

读取：无；写入：无

规则：GR-QA

### LOCAL-103-STEP-04

单通质检记录存在当前有效的合规红线或违规下发判定时，总分为0；申诉审批只按已生效结论重算，仍有有效红线或违规时不得回补为非零。

读取：无；写入：无

规则：GR-QA

### LOCAL-103-STEP-05

质检明细保存并展示提交时的Agent引用、原请求、评分依据及版本，历史结果沿原快照追溯；后续规则或关联变化不静默改写旧评分，删除配置界面不删除历史评分版本。

读取：FIELD-135, FIELD-136, FIELD-137；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-103-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。

涉及字段：无

验证：CHECK-AC-334-QA, CHECK-AC-335-QA, CHECK-AC-402-QA, CHECK-AC-403-QA, CHECK-AC-420-QA

## 完成后的状态

- 从质检明细或看板打开准确授权通话，按原任务、轮次及回访核对得分、细项、合规红线、可用转写、AI外呼来源、员工质检及对话标签；后台结果显示Agent、原请求及评分依据版本。；失败保留原有效数据并反馈可核对状态。
- 从质检明细或看板打开准确授权通话，按原任务、轮次及回访核对得分、细项、合规红线、可用转写、AI外呼来源、员工质检及对话标签；后台结果显示Agent、原请求及评分依据版本。

## 字段定义

- [FIELD-135](../field-specs.md#FIELD-135)
- [FIELD-136](../field-specs.md#FIELD-136)
- [FIELD-137](../field-specs.md#FIELD-137)

## 来源与验证

来源条目：acceptance:AC-334, acceptance:AC-335, acceptance:AC-402, acceptance:AC-403, acceptance:AC-420, features:FUNC-103, features:FUNC-103/boundary/business_rules/0, features:FUNC-103/boundary/business_rules/1, features:FUNC-103/boundary/business_rules/2, features:FUNC-103/boundary/exception_paths/0, pages:PAGE-21017/source_specs/0/actions/2, pages:PAGE-21018, pages:PAGE-21018/fields/0, pages:PAGE-21018/fields/1, pages:PAGE-21018/fields/2, pages:PAGE-21018/source_specs/0/actions/2, pages:PAGE-21019/source_specs/0/actions/1

验证：CHECK-AC-334-QA, CHECK-AC-335-QA, CHECK-AC-402-QA, CHECK-AC-403-QA, CHECK-AC-420-QA

## 实施任务

未声明；请结合范围说明核对。
