# LOCAL-042 登记接入直发去向

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [登记接入直发去向 · FUNC\-042](../features/FUNC-042.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-042

触发：来件清洗通过，接入层匹配到配置了有效下发对象的直发策略。

## 前置条件

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-DELIVERY](../global-logic.md#GR-DELIVERY)

## 输入与输出

输入：

输出：[FIELD-245](../field-specs.md#FIELD-245)、[FIELD-246](../field-specs.md#FIELD-246)、[FIELD-247](../field-specs.md#FIELD-247)、[FIELD-248](../field-specs.md#FIELD-248)、[FIELD-249](../field-specs.md#FIELD-249)、[FIELD-250](../field-specs.md#FIELD-250)、[FIELD-251](../field-specs.md#FIELD-251)、[FIELD-252](../field-specs.md#FIELD-252)、[FIELD-253](../field-specs.md#FIELD-253)、[FIELD-254](../field-specs.md#FIELD-254)、[FIELD-255](../field-specs.md#FIELD-255)

## 处理步骤

### LOCAL-042-STEP-01

按接入策略条件确定直发对象和清洗后的意向门店。内部按编码唯一匹配同品牌可用门店并复核发送资格，外部使用策略指定演示系统。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-042-STEP-02

固定一店，使用绑定模板的映射和适用审核设置。开启审核时登记待下发；关闭时按确定目标交给模拟发送。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-042-STEP-03

店码缺失、不唯一、停用或越权时保留原任务和待处理原因。

读取：无；写入：无

规则：GR-DELIVERY

### LOCAL-042-STEP-04

接入直发固定策略对象与清洗后意向门店。开启意向下发审核时由坐席确认并提审，通过后按原配置发送；关闭模拟自动直发。

读取：FIELD-245, FIELD-246, FIELD-247, FIELD-248, FIELD-249, FIELD-250, FIELD-251, FIELD-252, FIELD-253, FIELD-254, FIELD-255；写入：无

规则：GR-DELIVERY

## 分支与异常

### LOCAL-042-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：缺适用判定事实或有效目标时保留原来件和待处理原因。

涉及字段：无

验证：CHECK-AC-111-DELIVERY, CHECK-AC-112-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY

### LOCAL-042-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：审核开启时先登记待下发；尚无负责坐席的原任务由本租户管理员指派，保存固定对象、意向门店和原次状态。

涉及字段：无

验证：CHECK-AC-111-DELIVERY, CHECK-AC-112-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY

## 完成后的状态

- 接入直发固定原来件意向门店和策略对象，按接入策略及原绑定审核规则登记直发去向。

## 字段定义

- [FIELD-245](../field-specs.md#FIELD-245)
- [FIELD-246](../field-specs.md#FIELD-246)
- [FIELD-247](../field-specs.md#FIELD-247)
- [FIELD-248](../field-specs.md#FIELD-248)
- [FIELD-249](../field-specs.md#FIELD-249)
- [FIELD-250](../field-specs.md#FIELD-250)
- [FIELD-251](../field-specs.md#FIELD-251)
- [FIELD-252](../field-specs.md#FIELD-252)
- [FIELD-253](../field-specs.md#FIELD-253)
- [FIELD-254](../field-specs.md#FIELD-254)
- [FIELD-255](../field-specs.md#FIELD-255)

## 来源与验证

来源条目：acceptance:AC-111, acceptance:AC-112, acceptance:AC-258, acceptance:AC-259, acceptance:AC-260, features:FUNC-042, features:FUNC-042/boundary/business_rules/0, features:FUNC-042/boundary/business_rules/1, features:FUNC-042/boundary/business_rules/2, features:FUNC-042/boundary/business_rules/3, features:FUNC-042/boundary/business_rules/4, features:FUNC-042/boundary/business_rules/5, features:FUNC-042/boundary/business_rules/6, features:FUNC-042/boundary/exception_paths/0, features:FUNC-042/boundary/exception_paths/1, pages:PAGE-2227, pages:PAGE-2227/fields/0, pages:PAGE-2227/fields/1, pages:PAGE-2227/fields/10, pages:PAGE-2227/fields/2, pages:PAGE-2227/fields/3, pages:PAGE-2227/fields/4, pages:PAGE-2227/fields/5, pages:PAGE-2227/fields/6, pages:PAGE-2227/fields/7, pages:PAGE-2227/fields/8, pages:PAGE-2227/fields/9

验证：CHECK-AC-111-DELIVERY, CHECK-AC-112-DELIVERY, CHECK-AC-258-DELIVERY, CHECK-AC-259-DELIVERY, CHECK-AC-260-DELIVERY

## 实施任务

未声明；请结合范围说明核对。
