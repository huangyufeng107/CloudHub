# LOCAL-009 保存二级分类的共用导入字段定义

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存二级分类的共用导入字段定义 · FUNC\-009](../features/FUNC-009.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-009

触发：有权限的业务配置人员维护所选二级业务分类的导入字段

## 前置条件

- 业务配置人员
- 双方线下约定天网等外部应用传入的字段。本系统维护同一租户二级业务分类的共用映射和字段校验。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：[FIELD-064](../field-specs.md#FIELD-064)、[FIELD-065](../field-specs.md#FIELD-065)、[FIELD-066](../field-specs.md#FIELD-066)、[FIELD-237](../field-specs.md#FIELD-237)、[FIELD-238](../field-specs.md#FIELD-238)、[FIELD-239](../field-specs.md#FIELD-239)、[FIELD-240](../field-specs.md#FIELD-240)、[FIELD-241](../field-specs.md#FIELD-241)、[FIELD-242](../field-specs.md#FIELD-242)、[FIELD-243](../field-specs.md#FIELD-243)、[FIELD-CORE-05](../field-specs.md#FIELD-CORE-05)

## 处理步骤

### LOCAL-009-STEP-01

按双方线下确认的字段定义配置接入映射和基础校验

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-009-STEP-02

R 渠道和线索状态可供来件条件读取

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-009-STEP-03

来件清洗按本次映射字段取值并保留依据

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-009-STEP-04

同二级分类共用导入字段和校验

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-009-STEP-05

新建自定义导入字段由系统生成稳定字段 ID，不要求也不显示手填外部业务编码；二级分类继续定义启用字段、类型、是否必填和字典。同一字段定义可被同分类多套分配规则共用。填写字段、选项编码、来源线索编号和值本身不属此次改动。

读取：FIELD-064, FIELD-065, FIELD-066, FIELD-237, FIELD-238, FIELD-239, FIELD-240, FIELD-241, FIELD-242, FIELD-243, FIELD-CORE-05；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-009-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-019 接入校验读取该租户二级分类共用的必填、格式和字典定义，校验失败时保留原因。各分配规则的流入去向分别配置。

涉及字段：无

验证：CHECK-AC-018-FIELDS, CHECK-AC-019-FIELDS, CHECK-AC-561-FIELDS

## 完成后的状态

- 保存二级分类共用的导入字段定义和校验，新字段仅由系统生成 ID，不维护外部编码。

## 字段定义

- [FIELD-064](../field-specs.md#FIELD-064)
- [FIELD-065](../field-specs.md#FIELD-065)
- [FIELD-066](../field-specs.md#FIELD-066)
- [FIELD-237](../field-specs.md#FIELD-237)
- [FIELD-238](../field-specs.md#FIELD-238)
- [FIELD-239](../field-specs.md#FIELD-239)
- [FIELD-240](../field-specs.md#FIELD-240)
- [FIELD-241](../field-specs.md#FIELD-241)
- [FIELD-242](../field-specs.md#FIELD-242)
- [FIELD-243](../field-specs.md#FIELD-243)
- [FIELD-CORE-05](../field-specs.md#FIELD-CORE-05)

## 来源与验证

来源条目：acceptance:AC-018, acceptance:AC-019, acceptance:AC-561, features:FUNC-009, features:FUNC-009/boundary/business_rules/0, features:FUNC-009/boundary/business_rules/1, features:FUNC-009/boundary/business_rules/2, features:FUNC-009/boundary/exception_paths/0, pages:PAGE-2006, pages:PAGE-2006/fields/0, pages:PAGE-2006/fields/1, pages:PAGE-2006/fields/2, pages:PAGE-2006/source_specs/0/actions/0, pages:PAGE-2223, pages:PAGE-2223/fields/0, pages:PAGE-2223/fields/1, pages:PAGE-2223/fields/2, pages:PAGE-2223/fields/3, pages:PAGE-2223/fields/4, pages:PAGE-2223/fields/5, pages:PAGE-2223/fields/6, pages:PAGE-2223/source_specs/0/actions/0

验证：CHECK-AC-018-FIELDS, CHECK-AC-019-FIELDS, CHECK-AC-561-FIELDS

## 实施任务

未声明；请结合范围说明核对。
