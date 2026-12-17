# LOCAL-063 确认原下发事项的门店

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [确认原下发事项的门店 · FUNC\-063](../features/FUNC-063.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-063

触发：负责坐席打开本人本轮已获选的零门店待确认事项，或核对原集合中明确待核的门店。

## 前置条件

- 该任务的负责坐席
- 由智能培育系统在授权租户边界内完成并留存可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-CORE-23](../field-specs.md#FIELD-CORE-23)

## 处理步骤

### LOCAL-063-R20-S01

受理零门店命中后的原事项，坐席在当前账号权限下补充确认真实门店并留痕。对已有但失效、来源冲突或越权的门店逐项提示并整组复核。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S02

已有完整门店集合的普通下发不要求坐席再次选店。接入直发继续核对原策略固定对象与门店。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S03

确认前核对原任务、轮次、责任坐席、模板版本及待办状态。保存后保留本次确认人与门店集合，回访记录和评级可追溯。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S04

没有确定合法目标时仍在原事项等待核对，待确认期间不计发送。确认齐备后，系统按原类型及渠道自动提交或由负责坐席提审。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S05

独立待下发队列展示需本人处理的具体事项及原因。审核驳回可继续原事项；已有成功目标沿原回执核对。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S06

普通下发按模板当时保存的取值方式解析。固定值取已保存选项或明确录入值。使用本轮回访填写时，人工／预外呼读取原任务本轮唯一可核对的正式回访对应字段。AI 方式使用本轮可核对的 AI 结果，接触状态固定对应本轮 AI 通话状态，其他字段从适用的状态、整数秒时长和本租户类型、本二级分类下同供应商启用标签中选择。字段来源应匹配类型，枚举和日期不能使用通话秒数，数值字段可选择秒数。普通下发的可选业务字段缺值时省略，0 是有效值。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S07

历史配置按原绑定版本执行，包括旧映射、固定值优先及已有必填约束。编辑新版时回显旧方式，来源不匹配时提示重选。接入直发沿原来件门店和原手填固定值，企微按现有口径办理。真实接收方字段编码、必填合同、报文与回执按原议题联调。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S08

系统内常规下发按绑定类型、渠道及本轮结果携带解析字段；必填缺值不发送，选填缺值省略。保留原接收方授权、匹配及去重。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S09

逐条核对原生与派生线索的来源和门店。归属构成提交必要条件且无法唯一核对时，原事项留待有权人员核对，不默认第一家、不执行来件与门店的笛卡尔积。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

### LOCAL-063-R20-S10

按原绑定版解析出站字段，普通可选字段缺值省略。

读取：FIELD-CORE-23；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-063-R20-B01

条件：该业务操作出现以下边界情形。

结果：未确认、撤销或权限变化时原事项保留。含不可核实目标的集合须整组核对，不能先发送有效子集。

涉及字段：FIELD-CORE-23

验证：CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-255-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY, CHECK-AC-532-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-546-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY, CHECK-AC-574-DELIVERY

### LOCAL-063-R20-B02

条件：该业务操作出现以下边界情形。

结果：本方保存失败且尚未发起下发时回滚未完成变更并保持待下发。明确失败由 FUNC-069 登记本方流水；负责坐席重新核对后沿原次办理。

涉及字段：FIELD-CORE-23

验证：CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-255-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY, CHECK-AC-532-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-546-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY, CHECK-AC-574-DELIVERY

### LOCAL-063-R20-B03

条件：该业务操作出现以下边界情形。

结果：下发已发起后结果未知时核对同一原请求。重复提交或已确认结果沿原记录查证。

涉及字段：FIELD-CORE-23

验证：CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-255-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY, CHECK-AC-532-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-546-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY, CHECK-AC-574-DELIVERY

## 完成后的状态

- 有权负责坐席在同一任务本轮的「下发待确认」事项中补充确认门店，复核后进入原渠道的提交或提审。
- 有权负责坐席在同一任务本轮的「下发待确认」事项中补充确认门店，复核后进入原渠道的提交或提审。 按原绑定版解析出站字段，普通可选字段缺值省略。

## 字段定义

- [FIELD-CORE-23](../field-specs.md#FIELD-CORE-23)

## 来源与验证

来源条目：acceptance:AC-245, acceptance:AC-246, acceptance:AC-252, acceptance:AC-254, acceptance:AC-255, acceptance:AC-259, acceptance:AC-260, acceptance:AC-532, acceptance:AC-543, acceptance:AC-545, acceptance:AC-546, acceptance:AC-570, acceptance:AC-571, acceptance:AC-574, features:FUNC-063, features:FUNC-063/boundary/business_rules/0, features:FUNC-063/boundary/business_rules/1, features:FUNC-063/boundary/business_rules/10, features:FUNC-063/boundary/business_rules/11, features:FUNC-063/boundary/business_rules/2, features:FUNC-063/boundary/business_rules/3, features:FUNC-063/boundary/business_rules/4, features:FUNC-063/boundary/business_rules/5, features:FUNC-063/boundary/business_rules/6, features:FUNC-063/boundary/business_rules/7, features:FUNC-063/boundary/business_rules/8, features:FUNC-063/boundary/business_rules/9, features:FUNC-063/boundary/exception_paths/0, features:FUNC-063/boundary/exception_paths/1, features:FUNC-063/boundary/exception_paths/2, pages:PAGE-2202/source_specs/0/actions/7, features:FUNC-063/boundary/business_rules/12, features:FUNC-063/boundary/business_rules/13

验证：CHECK-AC-245-DELIVERY, CHECK-AC-246-DELIVERY, CHECK-AC-252-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-255-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY, CHECK-AC-532-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-546-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY, CHECK-AC-574-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
