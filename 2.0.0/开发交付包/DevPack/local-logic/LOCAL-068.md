# LOCAL-068 提交文件批次按选定规则办理

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交文件批次按选定规则办理 · FUNC\-068](../features/FUNC-068.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-068

触发：有权的本租户管理员确认本批文件预览及所选规则

## 前置条件

- 本租户管理员
- 智能培育系统办理分类字段校验、原批次入库及已选规则移交。外部通道沿对应场景处理。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：[FIELD-CORE-03](../field-specs.md#FIELD-CORE-03)、[FIELD-CORE-04](../field-specs.md#FIELD-CORE-04)

## 处理步骤

### LOCAL-068-STEP-01

选择二级分类及文件，读取分类共用的必填、格式与字典定义，按行校验并预览，再确认本批分配规则。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-068-STEP-02

规则候选在同租户、同品牌及同分类有效。记录有效来件和原文件批次，由所选规则处理并将符合条件的来件交绑定培育模板。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-068-STEP-03

保留原批次、原来件、文件行号和已实际生成的任务 ID。批次列表、来件详情及名单详情的手工分配入口退出。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-068-STEP-04

先自动识别分类列和预览，表头不匹配提示修改文件；按原文件行查询实际任务和关联来件。

读取：FIELD-CORE-03, FIELD-CORE-04；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-068-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：文件行校验失败时按实际证据保留行号、原因及可用线索编码。有有效行时继续处理。全部失败时按原文件行登记失败流水。空批次不创建。

涉及字段：无

验证：CHECK-AC-276-INTAKE, CHECK-AC-277-INTAKE, CHECK-AC-526-INTAKE

### LOCAL-068-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：缺有效规则，或有效行明确分配、处理保存失败时保留已导入记录、原批次和原行，交 FUNC-069 记录明确失败。正常过滤及待核沿原状态。

涉及字段：无

验证：CHECK-AC-276-INTAKE, CHECK-AC-277-INTAKE, CHECK-AC-526-INTAKE

## 完成后的状态

- 提交已按二级分类校验并确认分配规则的文件批次，保存有效记录并按该规则交绑定培育模板，保留原批次、来件和实际新任务关联。

## 字段定义

- [FIELD-CORE-03](../field-specs.md#FIELD-CORE-03)
- [FIELD-CORE-04](../field-specs.md#FIELD-CORE-04)

## 来源与验证

来源条目：acceptance:AC-276, acceptance:AC-277, acceptance:AC-526, features:FUNC-068, features:FUNC-068/boundary/business_rules/0, features:FUNC-068/boundary/business_rules/1, features:FUNC-068/boundary/exception_paths/0, features:FUNC-068/boundary/exception_paths/1, pages:PAGE-2204/source_specs/0/actions/3, scenarios:SC-096/alternate_flows/0, scenarios:SC-096/alternate_flows/0/steps/0, scenarios:SC-096/alternate_flows/1, scenarios:SC-096/alternate_flows/1/steps/0, scenarios:SC-096/alternate_flows/2, scenarios:SC-096/alternate_flows/2/steps/0, scenarios:SC-096/alternate_flows/3, scenarios:SC-096/alternate_flows/3/steps/0, scenarios:SC-096/main_flow/0, scenarios:SC-096/main_flow/1, scenarios:SC-096/main_flow/2, scenarios:SC-096/main_flow/3, scenarios:SC-096/postconditions/0, scenarios:SC-096/preconditions/0, sequences:SEQ-077/messages/0, sequences:SEQ-077/messages/1, sequences:SEQ-077/messages/10, sequences:SEQ-077/messages/2, sequences:SEQ-077/messages/3, sequences:SEQ-077/messages/4, sequences:SEQ-077/messages/5, sequences:SEQ-077/messages/6, sequences:SEQ-077/messages/7, sequences:SEQ-077/messages/8, sequences:SEQ-077/messages/9

验证：CHECK-AC-276-INTAKE, CHECK-AC-277-INTAKE, CHECK-AC-526-INTAKE

## 实施任务

未声明；请结合范围说明核对。
