# LOCAL-043 判定本轮下发去向

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [判定本轮下发去向 · FUNC\-043](../features/FUNC-043.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-043

触发：当前培育轮次已有效完成，企微轮由原轮有效完成回包进入判定

## 前置条件

- 发送租户的智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-CORE-22](../field-specs.md#FIELD-CORE-22)

## 处理步骤

### LOCAL-043-STEP-01

首轮、后续轮和叶子轮均按当前轮适用事实判定。企微仅使用已归档有效完成回包。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-02

按命中的业务类型读取该模板版本的接收通道、外部接收系统及是否审核。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-03

缺适用事实时保留原轮待处理，补齐后沿原轮重判。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-04

每轮完成后先判原模板的意向或低质下发条件，确认命中后停止续培并进入相应办理路径。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-05

已转 AI 时检查原任务绑定的下发模板版本是否配置 AI 条件；有配置则等待同轮且关联原预外呼的 AI 最终结果，按 AI 条件和字段取值；明确未命中按原后续培育走。未转 AI 继续原预外呼规则，不借用其它轮或人工数据代替 AI 数据。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-06

确认转 AI 且原绑定模板没有配置 AI 条件时，进入本租户分配审核下的“待管理员判断”独立队列；不自动下发、不进入下发审核、不提前继续培育。管理处置动作及后续选择不在本次原型冻结范围。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-07

重复、跨轮或未与原呼叫匹配的回调不得产生重复下发或跨轮处理。原型只模拟回调；真实订阅、认证、事件标识与同源可关联性留生产联调，不把机器人接通事件视为直接给出转接原因。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-08

原任务本轮命中即登记一笔下发事项。未选意向门店时进入「下发待确认」，此时无实际提交和成功回执。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-09

按本轮正式填写或原事项补充确认的门店稳定编码及目录来源去重，保留前导零。核对整组字段、权限和目标均通过后执行。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-043-STEP-10

免审且资料齐全时由系统直接提交。开启审核时先冻结门店集合、接收目标、字段和版本，审批通过后据原申请执行。

读取：FIELD-CORE-22；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-043-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-206 缺少影响当前规则命中结论的适用字段时，保留原轮待处理，补齐后按原轮数据继续判定。已命中规则、仅缺办理所需意向门店时，任务状态为「下发待确认」。

涉及字段：无

验证：CHECK-AC-204-DELIVERY, CHECK-AC-205-DELIVERY, CHECK-AC-206-DELIVERY, CHECK-AC-207-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-530-DELIVERY, CHECK-AC-551-DELIVERY, CHECK-AC-552-DELIVERY, CHECK-AC-553-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY

### LOCAL-043-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-207 企微轮的通话状态及通话标签不适用。下发及后续规则不得用其他轮或其他渠道的话单代换。

涉及字段：无

验证：CHECK-AC-204-DELIVERY, CHECK-AC-205-DELIVERY, CHECK-AC-206-DELIVERY, CHECK-AC-207-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-530-DELIVERY, CHECK-AC-551-DELIVERY, CHECK-AC-552-DELIVERY, CHECK-AC-553-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY

### LOCAL-043-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：已选门店中存在失效、跨范围、多义或错误来源时列出具体问题，保留原事项等待整组核对，不先发送有效子集。

涉及字段：无

验证：CHECK-AC-204-DELIVERY, CHECK-AC-205-DELIVERY, CHECK-AC-206-DELIVERY, CHECK-AC-207-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-530-DELIVERY, CHECK-AC-551-DELIVERY, CHECK-AC-552-DELIVERY, CHECK-AC-553-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY

## 完成后的状态

- 以有效完成的原轮事实判断绑定的下发规则。命中后登记一笔本轮下发事项，按已核实的门店与审核要求分流。

## 字段定义

- [FIELD-CORE-22](../field-specs.md#FIELD-CORE-22)

## 来源与验证

来源条目：acceptance:AC-204, acceptance:AC-205, acceptance:AC-206, acceptance:AC-207, acceptance:AC-253, acceptance:AC-254, acceptance:AC-530, acceptance:AC-551, acceptance:AC-552, acceptance:AC-553, acceptance:AC-570, acceptance:AC-571, features:FUNC-043, features:FUNC-043/boundary/business_rules/0, features:FUNC-043/boundary/business_rules/1, features:FUNC-043/boundary/business_rules/10, features:FUNC-043/boundary/business_rules/11, features:FUNC-043/boundary/business_rules/12, features:FUNC-043/boundary/business_rules/2, features:FUNC-043/boundary/business_rules/3, features:FUNC-043/boundary/business_rules/4, features:FUNC-043/boundary/business_rules/5, features:FUNC-043/boundary/business_rules/6, features:FUNC-043/boundary/business_rules/7, features:FUNC-043/boundary/business_rules/8, features:FUNC-043/boundary/business_rules/9, features:FUNC-043/boundary/exception_paths/0, features:FUNC-043/boundary/exception_paths/1, features:FUNC-043/boundary/exception_paths/2

验证：CHECK-AC-204-DELIVERY, CHECK-AC-205-DELIVERY, CHECK-AC-206-DELIVERY, CHECK-AC-207-DELIVERY, CHECK-AC-253-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-530-DELIVERY, CHECK-AC-551-DELIVERY, CHECK-AC-552-DELIVERY, CHECK-AC-553-DELIVERY, CHECK-AC-570-DELIVERY, CHECK-AC-571-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
