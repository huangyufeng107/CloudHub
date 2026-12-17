# LOCAL-105 提交对话标签检核

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交对话标签检核 · FUNC\-105](../features/FUNC-105.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-105

触发：有权人员发起提交对话标签检核

## 前置条件

- 本租户管理员
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-105-STEP-01

本租户管理员可在质检明细或看板定位原记录标签，然后选择通过或不通过并填写说明。

读取：无；写入：无

规则：GR-QA

### LOCAL-105-STEP-02

保存后的标签检核可追溯原记录和业务线索，读回检核参考、说明、人员、时间；同一关联线索按当前记录口径回显。

读取：无；写入：无

规则：GR-QA

### LOCAL-105-STEP-03

超管和坐席按授权查看已有关联标签与检核结论，当前坐席不能替其他坐席写入，说明缺失或无可检核标签时保留原结论。

读取：无；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-105-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：超管和坐席按授权查看已有关联标签与检核结论，当前坐席不能替其他坐席写入，说明缺失或无可检核标签时保留原结论。

涉及字段：无

验证：CHECK-AC-339-QA, CHECK-AC-340-QA, CHECK-AC-341-QA

## 完成后的状态

- 本租户管理员可在质检明细或看板定位原记录标签，然后选择通过或不通过并填写说明。；失败保留原有效数据并反馈可核对状态。
- 本租户管理员可在质检明细或看板定位原记录标签，然后选择通过或不通过并填写说明。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-339, acceptance:AC-340, acceptance:AC-341, features:FUNC-105, features:FUNC-105/boundary/business_rules/0, features:FUNC-105/boundary/business_rules/1, features:FUNC-105/boundary/exception_paths/0, pages:PAGE-21017/source_specs/0/actions/3, pages:PAGE-21019/source_specs/0/actions/3

验证：CHECK-AC-339-QA, CHECK-AC-340-QA, CHECK-AC-341-QA

## 实施任务

未声明；请结合范围说明核对。
