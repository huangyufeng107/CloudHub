# LOCAL-CURRENT-037 按字段及渠道配置下发取值方式

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](../features/FUNC-CURRENT-037.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-CURRENT-037

触发：打开下发配置的意向或低质线索规则并编辑下发字段。

## 前置条件

- 有权租户配置人员

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-CURRENT-037-R20-S01

逐字段选择使用本轮回访填写、使用本轮 AI 结果或每次使用固定值。界面仅显示当前方式的控件。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-CURRENT-037-R20-S02

固定值按字段类型选择启用的单选／多选项，或输入有效数值、日期、文本。枚举保存显示值与稳定选项编码。接口字段采用本轮结果。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-CURRENT-037-R20-S03

明确选择固定值须填写。数值零是有效值。普通下发从对应原轮取已保存的值，AI 接触状态自动关联本轮 AI 通话状态，来源与字段类型匹配。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-CURRENT-037-R20-S04

旧模板沿保存的版本、值及历史必填规则执行。新建与编辑后的下发字段遵从当前界面和保存校验。

读取：无；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-CURRENT-037-R20-B01

条件：该业务操作出现以下边界情形。

结果：固定值为空、选项已停用或来源与字段不匹配时提示重选，并保留已保存版本。

涉及字段：无

验证：CHECK-AC-CURRENT-037-DELIVERY, CHECK-AC-CURRENT-038-DELIVERY

### LOCAL-CURRENT-037-R20-B02

条件：该业务操作出现以下边界情形。

结果：历史已有固定值从原保存值回显，旧模板本轮结果缺失遵循该版本的字段要求。

涉及字段：无

验证：CHECK-AC-CURRENT-037-DELIVERY, CHECK-AC-CURRENT-038-DELIVERY

## 完成后的状态

- 普通下发以 r20 正式规则为准。每个字段明确选本轮结果或固定值。固定值按字段自己的类型、启用选项保存。AI 接触状态自动取同次 AI 通话状态。选项、来源和缺值按实际类别及绑定版本核对。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-CURRENT-037, acceptance:AC-CURRENT-038, features:FUNC-CURRENT-037, features:FUNC-CURRENT-037/boundary/exception_paths/0, features:FUNC-CURRENT-037/boundary/exception_paths/1

验证：CHECK-AC-CURRENT-037-DELIVERY, CHECK-AC-CURRENT-038-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
