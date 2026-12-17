# LOCAL-040 为本租户待办理任务指派坐席

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [为本租户待办理任务指派坐席 · FUNC\-040](../features/FUNC-040.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-040

触发：人工或企微原路径需指派，或模板开启审核且待下发任务缺负责坐席。

## 前置条件

- 本租户管理员
- 智能培育系统校验当前租户权限及适用资格，保存指派并关联原任务和已有轮次。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-073](../field-specs.md#FIELD-073)、[FIELD-074](../field-specs.md#FIELD-074)、[FIELD-075](../field-specs.md#FIELD-075)、[FIELD-076](../field-specs.md#FIELD-076)、[FIELD-077](../field-specs.md#FIELD-077)、[FIELD-CORE-13](../field-specs.md#FIELD-CORE-13)

## 处理步骤

### LOCAL-040-STEP-01

人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 提交时复核租户、品牌及原轮承接资格。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-040-STEP-02

企微候选须启用、有效绑定内部账号、具备培育工作台权限及有效企微账号。保存后保留原企微回访 ID，并按原好友核验或移交推送分支继续。需核验时使用新坐席本人账号。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-040-STEP-03

已进入待下发且尚无负责坐席时按本轮资格指派。指派成功后由负责坐席在原轮办理，任务仍处于待下发。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-040-STEP-04

有效提交保留原任务、原轮次、已绑定版本、实际策略路径及有效指派结果。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-040-STEP-05

人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 分配审核分别显示非工作时间、当天暂无符合条件的坐席排班或工作时间／排班配置待核对。

读取：FIELD-073, FIELD-074, FIELD-075, FIELD-076, FIELD-077, FIELD-CORE-13；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-040-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-127 应承接坐席无有效企微账号或不可承接时，在「分配审核」登记企微待改派。由本租户管理员选择具备资格且已关联有效企微账号的本租户坐席，原需查询好友的分支按新承接坐席账号查询。

涉及字段：无

验证：CHECK-AC-124-QUEUE, CHECK-AC-127-QUEUE, CHECK-AC-231-QUEUE, CHECK-AC-232-QUEUE, CHECK-AC-233-QUEUE, CHECK-AC-111-QUEUE, CHECK-AC-281-QUEUE

### LOCAL-040-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-233 跨租户、品牌或本轮承接范围的坐席，账号未启用或无培育工作台权限的坐席，以及未关联有效企微账号的企微候选坐席，均不建立有效指派。

涉及字段：无

验证：CHECK-AC-124-QUEUE, CHECK-AC-127-QUEUE, CHECK-AC-231-QUEUE, CHECK-AC-232-QUEUE, CHECK-AC-233-QUEUE, CHECK-AC-111-QUEUE, CHECK-AC-281-QUEUE

### LOCAL-040-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：直发指派遇到越权、跨租户或坐席资格不符时保留原任务及待下发状态。

涉及字段：无

验证：CHECK-AC-124-QUEUE, CHECK-AC-127-QUEUE, CHECK-AC-231-QUEUE, CHECK-AC-232-QUEUE, CHECK-AC-233-QUEUE, CHECK-AC-111-QUEUE, CHECK-AC-281-QUEUE

## 完成后的状态

- 在分配审核直接为本租户待办的原任务当前轮指派或改派有资格的坐席，保存承接关系并按原分支继续。

## 字段定义

- [FIELD-073](../field-specs.md#FIELD-073)
- [FIELD-074](../field-specs.md#FIELD-074)
- [FIELD-075](../field-specs.md#FIELD-075)
- [FIELD-076](../field-specs.md#FIELD-076)
- [FIELD-077](../field-specs.md#FIELD-077)
- [FIELD-CORE-13](../field-specs.md#FIELD-CORE-13)

## 来源与验证

来源条目：acceptance:AC-111, acceptance:AC-124, acceptance:AC-127, acceptance:AC-231, acceptance:AC-232, acceptance:AC-233, acceptance:AC-281, features:FUNC-040, features:FUNC-040/boundary/business_rules/0, features:FUNC-040/boundary/business_rules/1, features:FUNC-040/boundary/business_rules/2, features:FUNC-040/boundary/business_rules/3, features:FUNC-040/boundary/business_rules/4, features:FUNC-040/boundary/business_rules/5, features:FUNC-040/boundary/business_rules/6, features:FUNC-040/boundary/exception_paths/0, features:FUNC-040/boundary/exception_paths/1, features:FUNC-040/boundary/exception_paths/2, pages:PAGE-21008, pages:PAGE-21008/fields/0, pages:PAGE-21008/fields/1, pages:PAGE-21008/fields/2, pages:PAGE-21008/fields/3, pages:PAGE-21008/fields/4, pages:PAGE-21008/source_specs/0/actions/0, scenarios:SC-039/alternate_flows/0, scenarios:SC-039/alternate_flows/0/steps/0, scenarios:SC-039/alternate_flows/1, scenarios:SC-039/alternate_flows/1/steps/0, scenarios:SC-039/main_flow/0, scenarios:SC-039/main_flow/1, scenarios:SC-039/main_flow/2, scenarios:SC-039/main_flow/3, scenarios:SC-039/postconditions/0, scenarios:SC-039/preconditions/0, sequences:SEQ-039/messages/0, sequences:SEQ-039/messages/1, sequences:SEQ-039/messages/10, sequences:SEQ-039/messages/11, sequences:SEQ-039/messages/2, sequences:SEQ-039/messages/3, sequences:SEQ-039/messages/4, sequences:SEQ-039/messages/5, sequences:SEQ-039/messages/6, sequences:SEQ-039/messages/7, sequences:SEQ-039/messages/8, sequences:SEQ-039/messages/9

验证：CHECK-AC-124-QUEUE, CHECK-AC-127-QUEUE, CHECK-AC-231-QUEUE, CHECK-AC-232-QUEUE, CHECK-AC-233-QUEUE, CHECK-AC-111-QUEUE, CHECK-AC-281-QUEUE

## 实施任务

未声明；请结合范围说明核对。
