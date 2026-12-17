# LOCAL-024 保存分类的回访填写字段

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存分类的回访填写字段 · FUNC\-024](../features/FUNC-024.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-024

触发：需要维护该业务分类的回访填写字段

## 前置条件

- 有该分类配置权限的业务配置人员
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：[FIELD-CORE-06](../field-specs.md#FIELD-CORE-06)、[FIELD-R20-SUMMARY-FIELD-REF](../field-specs.md#FIELD-R20-SUMMARY-FIELD-REF)

## 处理步骤

### LOCAL-024-R20-S01

回访填写字段与适用分类关联

读取：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF；写入：无

规则：GR-FIELDS

### LOCAL-024-R20-S02

从当前轮任务读取对应填写字段

读取：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF；写入：无

规则：GR-FIELDS

### LOCAL-024-R20-S03

待跟进、拨号及通话阶段可按分类填写适用字段并暂存；标明必填，接触状态由坐席按实际通话手动选择，同轮保留且新轮重新填写。计时更新不应丢失输入与焦点。挂断回到原任务原轮的回访提交，预填跨本轮办理延续。

读取：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF；写入：无

规则：GR-FIELDS

### LOCAL-024-R20-S04

符合约束的普通填写枚举允许单选/多选互换，不开放用途、标识或接口依赖字段。培育策略按二级分类读取启用的来件和回访字段、枚举。不可跨分类，不改历史值。 在业务分类的二级分类填写字段内设置末次回访摘要来源。意向等级、意向车系、意向门店各可绑定一个已启用的填写字段 ID。唯一标准字段可自动识别；存在多个候选时需指定，旧意向级别允许显式绑定，评级代码按原意向级别显示。绑定随分类保存，使用完整的本轮回访表单写入原记录的摘要绑定快照。

读取：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF；写入：无

规则：GR-FIELDS

### LOCAL-024-R20-S05

在业务分类的二级分类填写字段内设置末次回访摘要来源。意向等级、意向车系、意向门店各可绑定一个已启用的填写字段 ID。唯一标准字段可自动识别；存在多个候选时需指定，旧意向级别允许显式绑定，评级代码按原意向级别显示。绑定随分类保存，使用完整的本轮回访表单写入原记录的摘要绑定快照。

读取：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-024-R20-B01

条件：该业务操作出现以下边界情形。

结果：缺失影响结论的事实时，原事项保留，以当前状态解释。

涉及字段：FIELD-CORE-06, FIELD-R20-SUMMARY-FIELD-REF

验证：CHECK-AC-018-FIELDS, CHECK-AC-121-FIELDS, CHECK-AC-285-FIELDS, CHECK-AC-523-FIELDS

## 完成后的状态

- 按分类提供同轮字段配置及必填标识，待跟进、拨号和通话时可预填并暂存。
- 按分类提供同轮字段配置及必填标识，待跟进、拨号和通话时可预填并暂存。 在业务分类的二级分类填写字段内设置末次回访摘要来源。意向等级、意向车系、意向门店各可绑定一个已启用的填写字段 ID。唯一标准字段可自动识别；存在多个候选时需指定，旧意向级别允许显式绑定，评级代码按原意向级别显示。绑定随分类保存，使用完整的本轮回访表单写入原记录的摘要绑定快照。

## 字段定义

- [FIELD-CORE-06](../field-specs.md#FIELD-CORE-06)
- [FIELD-R20-SUMMARY-FIELD-REF](../field-specs.md#FIELD-R20-SUMMARY-FIELD-REF)

## 来源与验证

来源条目：acceptance:AC-018, acceptance:AC-121, acceptance:AC-285, acceptance:AC-523, features:FUNC-024, features:FUNC-024/boundary/business_rules/0, features:FUNC-024/boundary/business_rules/1, features:FUNC-024/boundary/business_rules/2, features:FUNC-024/boundary/business_rules/3, pages:PAGE-2223/source_specs/1/actions/0, features:FUNC-024/boundary/business_rules/4, pages:PAGE-2223/fields/7

验证：CHECK-AC-018-FIELDS, CHECK-AC-121-FIELDS, CHECK-AC-285-FIELDS, CHECK-AC-523-FIELDS

## 实施任务

未声明；请结合范围说明核对。
