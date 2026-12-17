# LOCAL-048 提交外部系统下发

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [提交外部系统下发 · FUNC\-048](../features/FUNC-048.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-048

触发：普通外部下发的门店、应用和必要字段均可核实，且已满足原模板的审核条件；接入直发沿原策略与原来件目标。

## 前置条件

- 发送租户的智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。 相关外部交互见API-015，按 G2 的逻辑接口或模拟结果进行分析，实际协议与提供方内部实现待核。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-CORE-24](../field-specs.md#FIELD-CORE-24)

## 处理步骤

### LOCAL-048-R20-S01

记录一次业务下发及原轮各门店编码，提交到模板绑定的外部系统。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S02

接入直发从清洗来件读取意向门店和映射字段。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S03

开始发送前核对原任务、轮次、绑定版本、类型与权限。审核开启时复核原申请已批准，记录实际原请求。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S04

普通下发按模板当时保存的取值方式解析。固定值取已保存选项或明确录入值。使用本轮回访填写时，人工／预外呼读取原任务本轮唯一可核对的正式回访对应字段。AI 方式使用本轮可核对的 AI 结果，接触状态固定对应本轮 AI 通话状态，其他字段从适用的状态、整数秒时长和本租户类型、本二级分类下同供应商启用标签中选择。字段来源应匹配类型，枚举和日期不能使用通话秒数，数值字段可选择秒数。普通下发的可选业务字段缺值时省略，0 是有效值。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S05

其他必需字段缺值时指出字段，已有门店但无法匹配时保留整组待核；选填缺值省略，数值零有效。零门店命中先登记下发待确认。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S06

历史配置按原绑定版本执行，包括旧映射、固定值优先及已有必填约束。编辑新版时回显旧方式，来源不匹配时提示重选。接入直发沿原来件门店和原手填固定值，企微按现有口径办理。真实接收方字段编码、必填合同、报文与回执按原议题联调。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S07

模板命中的外部渠道指向一个绑定应用，业务范围保留全部正式确认的门店编码。数组或拆请求、幂等键、部分受理和重试要由接收方合同核验。应用级受理仅计一笔应用受理。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S08

逐条核对原生与派生线索的来源和门店。归属构成提交必要条件且无法唯一核对时，原事项留待有权人员核对，不默认第一家、不执行来件与门店的笛卡尔积。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

### LOCAL-048-R20-S09

同一目标的重复提交或回包沿原请求处理。未知结果先核原请求，已确认成功的目标不重复发送。

读取：FIELD-CORE-24；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-048-R20-B01

条件：该业务操作出现以下边界情形。

结果：目标缺失、不可用或执行依据不足时保留原任务及原因。

涉及字段：FIELD-CORE-24

验证：CHECK-AC-112-DELIVERY, CHECK-AC-214-DELIVERY, CHECK-AC-215-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-544-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-572-DELIVERY

### LOCAL-048-R20-B02

条件：该业务操作出现以下边界情形。

结果：原请求已有提交时沿原记录核对结果。确有失败时按 FUNC-052 的条件重试。

涉及字段：FIELD-CORE-24

验证：CHECK-AC-112-DELIVERY, CHECK-AC-214-DELIVERY, CHECK-AC-215-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-544-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-572-DELIVERY

## 完成后的状态

- 按命中的原类型向模板绑定的同一外部应用提交正式门店集合及已解析字段，保存实际请求和关联信息。
- 按命中的原类型向模板绑定的同一外部应用提交正式门店集合及已解析字段，保存实际请求和关联信息。 普通下发按模板当时保存的取值方式解析。固定值取已保存选项或明确录入值。使用本轮回访填写时，人工／预外呼读取原任务本轮唯一可核对的正式回访对应字段。AI 方式使用本轮可核对的 AI 结果，接触状态固定对应本轮 AI 通话状态，其他字段从适用的状态、整数秒时长和本租户类型、本二级分类下同供应商启用标签中选择。字段来源应匹配类型，枚举和日期不能使用通话秒数，数值字段可选择秒数。普通下发的可选业务字段缺值时省略，0 是有效值。

## 字段定义

- [FIELD-CORE-24](../field-specs.md#FIELD-CORE-24)

## 来源与验证

来源条目：acceptance:AC-112, acceptance:AC-214, acceptance:AC-215, acceptance:AC-252, acceptance:AC-253, acceptance:AC-257, acceptance:AC-258, acceptance:AC-543, acceptance:AC-544, acceptance:AC-545, acceptance:AC-572, features:FUNC-048, features:FUNC-048/boundary/business_rules/0, features:FUNC-048/boundary/business_rules/1, features:FUNC-048/boundary/business_rules/2, features:FUNC-048/boundary/business_rules/3, features:FUNC-048/boundary/business_rules/4, features:FUNC-048/boundary/business_rules/5, features:FUNC-048/boundary/business_rules/6, features:FUNC-048/boundary/business_rules/7, features:FUNC-048/boundary/exception_paths/0, features:FUNC-048/boundary/exception_paths/1, scenarios:SC-065/alternate_flows/0, scenarios:SC-065/alternate_flows/0/steps/0, scenarios:SC-065/alternate_flows/0/steps/1, scenarios:SC-065/alternate_flows/1, scenarios:SC-065/alternate_flows/1/steps/0, scenarios:SC-065/alternate_flows/2, scenarios:SC-065/alternate_flows/2/steps/0, scenarios:SC-065/alternate_flows/2/steps/1, scenarios:SC-065/alternate_flows/3, scenarios:SC-065/alternate_flows/3/steps/0, scenarios:SC-065/alternate_flows/4, scenarios:SC-065/alternate_flows/4/steps/0, scenarios:SC-065/alternate_flows/5, scenarios:SC-065/alternate_flows/5/steps/0, scenarios:SC-065/main_flow/0, scenarios:SC-065/main_flow/1, scenarios:SC-065/main_flow/2, scenarios:SC-065/main_flow/3, scenarios:SC-065/main_flow/4, scenarios:SC-065/postconditions/0, scenarios:SC-065/preconditions/0, sequences:SEQ-065/messages/0, sequences:SEQ-065/messages/1, sequences:SEQ-065/messages/10, sequences:SEQ-065/messages/11, sequences:SEQ-065/messages/12, sequences:SEQ-065/messages/13, sequences:SEQ-065/messages/14, sequences:SEQ-065/messages/15, sequences:SEQ-065/messages/16, sequences:SEQ-065/messages/17, sequences:SEQ-065/messages/18, sequences:SEQ-065/messages/2, sequences:SEQ-065/messages/3, sequences:SEQ-065/messages/4, sequences:SEQ-065/messages/5, sequences:SEQ-065/messages/6, sequences:SEQ-065/messages/7, sequences:SEQ-065/messages/8, sequences:SEQ-065/messages/9, features:FUNC-048/boundary/business_rules/8, features:FUNC-048/boundary/business_rules/9

验证：CHECK-AC-112-DELIVERY, CHECK-AC-214-DELIVERY, CHECK-AC-215-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-544-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-572-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
