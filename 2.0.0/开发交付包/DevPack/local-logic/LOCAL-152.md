# LOCAL-152 结算并回填线索智能评级

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [结算并回填线索智能评级 · FUNC\-152](../features/FUNC-152.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-152

触发：收到原次AI评级结果、明确失败或本方超时事件

## 前置条件

- 智能培育系统
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-152-STEP-01

返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。

读取：无；写入：无

规则：GR-FILL

### LOCAL-152-STEP-02

人工未填写、AI空值/非法值/失败/超时均按本轮快照的场景默认值结算。默认值在目标任务适用字段中失效、原对象或绑定无法核对时保留异常待处理，不随意换成其他枚举。生产超时阈值和失败协议待接口核验。

读取：无；写入：无

规则：GR-FILL

### LOCAL-152-STEP-03

重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。

读取：无；写入：无

规则：GR-FILL

### LOCAL-152-STEP-04

最终结果只回填准确recordId对应任务记录和该次回访的既有意向等级字段，保留人工原值、AI原值、命中原因和最终值；不改导入快照，不猜测原生/派生编码或另写原生表。回填与恢复原轮办理在同一业务保存中提交，任一步保存失败整体回滚，不留下成功回填标记，不重复下发；成功后先判下发、未命中再续培。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-152-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-436 人工未填写、AI空值/非法值/失败/超时均按本轮快照的场景默认值结算。默认值在目标任务适用字段中失效、原对象或绑定无法核对时保留异常待处理，不随意换成其他枚举。生产超时阈值和失败协议待接口核验。

涉及字段：无

验证：CHECK-AC-435-FILL, CHECK-AC-436-FILL, CHECK-AC-437-FILL, CHECK-AC-438-FILL

### LOCAL-152-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-437 重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。

涉及字段：无

验证：CHECK-AC-435-FILL, CHECK-AC-436-FILL, CHECK-AC-437-FILL, CHECK-AC-438-FILL

## 完成后的状态

- 将唯一结算结果写入准确recordId既有字段和原次回访，并在同一业务保存中恢复原轮办理；失败整体回滚，不保留成功标记或重复下发。
- 最终结果只回填准确recordId对应任务记录和该次回访的既有意向等级字段，保留人工原值、AI原值、命中原因和最终值；不改导入快照，不猜测原生/派生编码或另写原生表。回填与恢复原轮办理在同一业务保存中提交，任一步保存失败整体回滚，不留下成功回填标记，不重复下发；成功后先判下发、未命中再续培。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-435, acceptance:AC-436, acceptance:AC-437, acceptance:AC-438, features:FUNC-152, features:FUNC-152/boundary/business_rules/0, features:FUNC-152/boundary/business_rules/1, features:FUNC-152/boundary/business_rules/2, features:FUNC-152/boundary/exception_paths/0, features:FUNC-152/boundary/exception_paths/1, scenarios:SC-142/alternate_flows/0, scenarios:SC-142/alternate_flows/0/steps/0, scenarios:SC-142/main_flow/0, scenarios:SC-142/main_flow/1, scenarios:SC-142/main_flow/2, scenarios:SC-142/main_flow/3, scenarios:SC-142/postconditions/0, scenarios:SC-142/preconditions/0, sequences:SEQ-142/messages/0, sequences:SEQ-142/messages/1, sequences:SEQ-142/messages/2, sequences:SEQ-142/messages/3, sequences:SEQ-142/messages/4

验证：CHECK-AC-435-FILL, CHECK-AC-436-FILL, CHECK-AC-437-FILL, CHECK-AC-438-FILL

## 实施任务

未声明；请结合范围说明核对。
