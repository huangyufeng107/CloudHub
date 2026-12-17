# LOCAL-CURRENT-038 设置分类的末次回访摘要字段

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](../features/FUNC-CURRENT-038.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-038

触发：设置分类的末次回访摘要字段

## 前置条件

- 当前角色有权操作本租户对应分类或查看该客户。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：[FIELD-CURRENT-038](../field-specs.md#FIELD-CURRENT-038)、[FIELD-R20-CATEGORY-SUMMARY](../field-specs.md#FIELD-R20-CATEGORY-SUMMARY)

## 处理步骤

### LOCAL-CURRENT-038-R20-S01

打开指定二级分类的「末次回访摘要字段」。

读取：FIELD-CURRENT-038；写入：无

规则：GR-FIELDS

### LOCAL-CURRENT-038-R20-S02

为各摘要项选择同分类启用且类型适用的填写字段。每个填写字段只能用于一个摘要项。

读取：FIELD-CURRENT-038；写入：无

规则：GR-FIELDS

### LOCAL-CURRENT-038-R20-S03

保存并重新打开分类时，已保存选择能够回显。保存本轮正式回访时保留当时的字段名称、值及摘要绑定。

读取：FIELD-CURRENT-038；写入：FIELD-CURRENT-038, FIELD-R20-CATEGORY-SUMMARY

规则：GR-FIELDS

## 分支与异常

### LOCAL-CURRENT-038-R20-B01

条件：该业务操作出现以下边界情形。

结果：已选择字段停用、移除或类型不适用时，在分类配置中提示重新选择。已有已保存回访沿其原绑定读取。

涉及字段：FIELD-CURRENT-038

验证：CHECK-AC-CURRENT-039-FIELDS

## 完成后的状态

- 意向等级、车系和门店来源各绑定一个同分类启用填写字段。唯一标准字段可自动识别，特殊分类可显式选择。正式回访保存当时分类版本及摘要绑定。

## 字段定义

- [FIELD-CURRENT-038](../field-specs.md#FIELD-CURRENT-038)
- [FIELD-R20-CATEGORY-SUMMARY](../field-specs.md#FIELD-R20-CATEGORY-SUMMARY)

## 来源与验证

来源条目：features:FUNC-CURRENT-038, decisions:PROTOTYPE-FUNC-CURRENT-038, pages:PAGE-2006/fields/3, acceptance:AC-CURRENT-039, features:FUNC-CURRENT-038/boundary/exception_paths/0, pages:PAGE-2006/fields/4

验证：CHECK-AC-CURRENT-039-FIELDS

## 实施任务

未声明；请结合范围说明核对。
