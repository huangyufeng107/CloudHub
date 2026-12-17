# LOCAL-041 配置下发模板

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [配置下发模板 · FUNC\-041](../features/FUNC-041.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-041

触发：有权限的业务人员在下发配置页面或培育策略中保存或引用下发模板。

## 前置条件

- 有模板配置权限的业务人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-109](../field-specs.md#FIELD-109)、[FIELD-110](../field-specs.md#FIELD-110)、[FIELD-111](../field-specs.md#FIELD-111)、[FIELD-112](../field-specs.md#FIELD-112)、[FIELD-113](../field-specs.md#FIELD-113)、[FIELD-114](../field-specs.md#FIELD-114)、[FIELD-115](../field-specs.md#FIELD-115)、[FIELD-116](../field-specs.md#FIELD-116)、[FIELD-117](../field-specs.md#FIELD-117)、[FIELD-118](../field-specs.md#FIELD-118)、[FIELD-119](../field-specs.md#FIELD-119)、[FIELD-120](../field-specs.md#FIELD-120)、[FIELD-121](../field-specs.md#FIELD-121)、[FIELD-122](../field-specs.md#FIELD-122)、[FIELD-123](../field-specs.md#FIELD-123)、[FIELD-124](../field-specs.md#FIELD-124)、[FIELD-R20-DELIVERY-VALUE-MODE](../field-specs.md#FIELD-R20-DELIVERY-VALUE-MODE)

## 处理步骤

### LOCAL-041-R22-S01

分别维护意向和低质下发条件、目标和下发字段映射。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S02

内部按租户授权匹配目标，外部选择当前可用的接收应用。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S03

校验后读回适用版本。新任务采用生效版本，在途任务保留原绑定。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S04

两类下发各自保留接收渠道、外部接收系统及审核设置。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S05

多选集合保存回显，历史单值兼容，原审核、目标及条件逻辑不变。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S06

未完成下发草稿由FUNC-167保存。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S07

新增 AI 外呼意向下发、低质线索下发规则时，条件字段可选择回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。「线索状态」退出新增条件选项。 已保存的 AI 外呼「线索状态」条件显示「原配置」，按原绑定版本、保存值和同轮 AI 事实执行。保留或移除该历史条件以实际模板配置为准。 人工／预外呼取本轮填写与对应话单。回访结果与非负整数秒呼叫时长取本轮可核对的 AI 话单；意向等级取本轮 AI 结果，并按原模板保存时的品牌字典识别编码或名称。 中台标签仍可独立配置，按当前租户类型、供应商、二级分类和启用的标签映射核对。历史规则继续按原绑定版本执行。 须依赖该项才能判定且缺失、无法唯一关联或无法识别时，保留原轮待处理。未知值不得作为未命中，也不得以 0、其他轮次、其他租户或人工数据补齐。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S08

意向与低质下发按人工／预外呼与 AI 区分条件及下发字段。可选择当前二级分类启用的填写字段，配置下发指定值和接收方必填；同一渠道的目标字段去重。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S09

普通下发按模板当时保存的取值方式解析。固定值取已保存选项或明确录入值。使用本轮回访填写时，人工／预外呼读取原任务本轮唯一可核对的正式回访对应字段。AI 方式使用本轮可核对的 AI 结果，接触状态固定对应本轮 AI 通话状态，其他字段从适用的状态、整数秒时长和本租户类型、本二级分类下同供应商启用标签中选择。字段来源应匹配类型，枚举和日期不能使用通话秒数，数值字段可选择秒数。普通下发的可选业务字段缺值时省略，0 是有效值。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S10

历史配置按原绑定版本执行，包括旧映射、固定值优先及已有必填约束。编辑新版时回显旧方式，来源不匹配时提示重选。接入直发沿原来件门店和原手填固定值，企微按现有口径办理。真实接收方字段编码、必填合同、报文与回执按原议题联调。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S11

下发配置新建入口及列表展示当前品牌可见的全部一级分类，按一级联动适用二级。没有可用二级时明确提示；既有模板回显所绑定的一级和二级，不重绑分类、模板或已在途任务。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S12

新增 AI 外呼意向下发、低质线索下发规则时，条件字段可选择回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。「线索状态」退出新增条件选项。 已保存的 AI 外呼「线索状态」条件显示「原配置」，按原绑定版本、保存值和同轮 AI 事实执行。保留或移除该历史条件以实际模板配置为准。 回访结果与非负整数秒呼叫时长取本轮可核对的 AI 话单；意向等级取本轮 AI 结果，并按原模板保存时的品牌字典识别编码或名称。 中台标签仍可独立配置，按当前租户类型、供应商、二级分类和启用的标签映射核对。历史规则继续按原绑定版本执行。 须依赖该项才能判定且缺失、无法唯一关联或无法识别时，保留原轮待处理。未知值不得作为未命中，也不得以 0、其他轮次、其他租户或人工数据补齐。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

### LOCAL-041-R22-S13

意向与低质下发分别维护人工／预外呼、AI 外呼的条件和下发字段。每行从当前二级分类启用的填写字段中选择，并显式选择使用本轮结果或每次使用固定值。固定值使用字段自己的控件，单选和多选读取启用选项，文本、数值和日期按类型录入。选择固定值后须设置有效值。本轮结果方式仅显示适用来源。切换方式后以当前方式为准，切换下发字段清除原取值及来源。渠道内目标字段不能重复。

读取：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-041-R20-B01

条件：该业务操作出现以下边界情形。

结果：条件、目标渠道、审核设置或外部接收应用无效时指出缺项，保留原有效配置；未完成的模板可保留草稿。

涉及字段：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124

验证：CHECK-AC-201-DELIVERY, CHECK-AC-202-DELIVERY, CHECK-AC-203-DELIVERY, CHECK-AC-251-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-308-DELIVERY, CHECK-AC-309-DELIVERY, CHECK-AC-485-DELIVERY, CHECK-AC-486-DELIVERY, CHECK-AC-490-DELIVERY, CHECK-AC-491-DELIVERY, CHECK-AC-492-DELIVERY, CHECK-AC-531-DELIVERY, CHECK-AC-536-DELIVERY, CHECK-AC-542-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-560-DELIVERY

### LOCAL-041-R22-B-CURRENT

条件：在 AI 外呼页签新增意向或低质下发规则。

结果：从回访结果（通话状态）、意向等级、呼叫时长（秒）、中台标签选择当前条件。线索状态退出新增选择。

涉及字段：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE

验证：CHECK-AC-531-DELIVERY

### LOCAL-041-R22-B-HISTORY

条件：原 AI 下发规则已经保存线索状态条件。

结果：显示线索状态为原配置。按已绑定原版本读取保存值并用原任务本轮 AI 事实判定。按照原规则解释缺少影响结论的事实。

涉及字段：FIELD-109, FIELD-110, FIELD-111, FIELD-112, FIELD-113, FIELD-114, FIELD-115, FIELD-116, FIELD-117, FIELD-118, FIELD-119, FIELD-120, FIELD-121, FIELD-122, FIELD-123, FIELD-124, FIELD-R20-DELIVERY-VALUE-MODE

验证：CHECK-AC-531-DELIVERY

## 完成后的状态

- 按业务分类保存意向下发和低质下发的规则、字段映射、目标通道与审核设置，形成可绑定的新模板版本。
- 新增 AI 外呼意向、低质线索下发规则可选回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。已保存的「线索状态」条件显示「原配置」，按原绑定版本及同轮事实执行。

## 字段定义

- [FIELD-109](../field-specs.md#FIELD-109)
- [FIELD-110](../field-specs.md#FIELD-110)
- [FIELD-111](../field-specs.md#FIELD-111)
- [FIELD-112](../field-specs.md#FIELD-112)
- [FIELD-113](../field-specs.md#FIELD-113)
- [FIELD-114](../field-specs.md#FIELD-114)
- [FIELD-115](../field-specs.md#FIELD-115)
- [FIELD-116](../field-specs.md#FIELD-116)
- [FIELD-117](../field-specs.md#FIELD-117)
- [FIELD-118](../field-specs.md#FIELD-118)
- [FIELD-119](../field-specs.md#FIELD-119)
- [FIELD-120](../field-specs.md#FIELD-120)
- [FIELD-121](../field-specs.md#FIELD-121)
- [FIELD-122](../field-specs.md#FIELD-122)
- [FIELD-123](../field-specs.md#FIELD-123)
- [FIELD-124](../field-specs.md#FIELD-124)
- [FIELD-R20-DELIVERY-VALUE-MODE](../field-specs.md#FIELD-R20-DELIVERY-VALUE-MODE)

## 来源与验证

来源条目：acceptance:AC-201, acceptance:AC-202, acceptance:AC-203, acceptance:AC-251, acceptance:AC-254, acceptance:AC-257, acceptance:AC-308, acceptance:AC-309, acceptance:AC-485, acceptance:AC-486, acceptance:AC-490, acceptance:AC-491, acceptance:AC-492, acceptance:AC-531, acceptance:AC-536, acceptance:AC-542, acceptance:AC-543, acceptance:AC-545, acceptance:AC-560, features:FUNC-041, features:FUNC-041/boundary/business_rules/0, features:FUNC-041/boundary/business_rules/1, features:FUNC-041/boundary/business_rules/10, features:FUNC-041/boundary/business_rules/11, features:FUNC-041/boundary/business_rules/12, features:FUNC-041/boundary/business_rules/13, features:FUNC-041/boundary/business_rules/14, features:FUNC-041/boundary/business_rules/15, features:FUNC-041/boundary/business_rules/2, features:FUNC-041/boundary/business_rules/3, features:FUNC-041/boundary/business_rules/4, features:FUNC-041/boundary/business_rules/5, features:FUNC-041/boundary/business_rules/6, features:FUNC-041/boundary/business_rules/7, features:FUNC-041/boundary/business_rules/8, features:FUNC-041/boundary/business_rules/9, features:FUNC-041/boundary/exception_paths/0, pages:PAGE-21011/source_specs/0/actions/1, pages:PAGE-21012/source_specs/0/actions/1, pages:PAGE-21013, pages:PAGE-21013/fields/0, pages:PAGE-21013/fields/1, pages:PAGE-21013/fields/10, pages:PAGE-21013/fields/11, pages:PAGE-21013/fields/12, pages:PAGE-21013/fields/13, pages:PAGE-21013/fields/14, pages:PAGE-21013/fields/15, pages:PAGE-21013/fields/2, pages:PAGE-21013/fields/3, pages:PAGE-21013/fields/4, pages:PAGE-21013/fields/5, pages:PAGE-21013/fields/6, pages:PAGE-21013/fields/7, pages:PAGE-21013/fields/8, pages:PAGE-21013/fields/9, pages:PAGE-21013/source_specs/0/actions/0, scenarios:SC-061/alternate_flows/0, scenarios:SC-061/alternate_flows/0/steps/0, scenarios:SC-061/alternate_flows/1, scenarios:SC-061/alternate_flows/1/steps/0, scenarios:SC-061/alternate_flows/2, scenarios:SC-061/alternate_flows/2/steps/0, scenarios:SC-061/main_flow/0, scenarios:SC-061/main_flow/1, scenarios:SC-061/main_flow/2, scenarios:SC-061/postconditions/0, scenarios:SC-061/preconditions/0, sequences:SEQ-061/messages/0, sequences:SEQ-061/messages/1, sequences:SEQ-061/messages/2, sequences:SEQ-061/messages/3, sequences:SEQ-061/messages/4, sequences:SEQ-061/messages/5, features:FUNC-041/boundary/business_rules/16, features:FUNC-041/boundary/business_rules/17, features:FUNC-041/boundary/business_rules/18, features:FUNC-041/boundary/business_rules/19, pages:PAGE-21013/fields/16, decisions:R22-AI-DELIVERY-CONDITION

验证：CHECK-AC-201-DELIVERY, CHECK-AC-202-DELIVERY, CHECK-AC-203-DELIVERY, CHECK-AC-251-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-308-DELIVERY, CHECK-AC-309-DELIVERY, CHECK-AC-485-DELIVERY, CHECK-AC-486-DELIVERY, CHECK-AC-490-DELIVERY, CHECK-AC-491-DELIVERY, CHECK-AC-492-DELIVERY, CHECK-AC-531-DELIVERY, CHECK-AC-536-DELIVERY, CHECK-AC-542-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-560-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
