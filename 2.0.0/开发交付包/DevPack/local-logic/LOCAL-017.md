# LOCAL-017 按业务事件判定本轮后续动作

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按业务事件判定本轮后续动作 · FUNC\-017](../features/FUNC-017.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-017

触发：任务接入，或绑定版本对应的原轮有效完成。企微必须获得可关联原轮的有效完成。

## 前置条件

- 智能培育系统
- 智能培育系统负责从已保存树形结构和可用业务事实判定本组去向。外呼目标目录、实际执行和回执按各自逻辑接口边界核对。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-017-STEP-01

接入按原绑定版本判断根层。来件条件使用本次来件，未发生的回访不参与判断。按当前组顺位选择普通策略或适用兜底。

读取：无；写入：无

规则：GR-RULES

### LOCAL-017-STEP-02

完成一轮先由 FUNC-043 判定下发。明确未命中且无应待处理缺口时，才用刚完成的直属父策略轮次结果判断后续组。已绑定的旧版沿原事件和适用性办理。

读取：无；写入：无

规则：GR-RULES

### LOCAL-017-STEP-03

后续组配置的上一轮字段取刚完成的直属父轮。AI、预外呼及人工外呼使用各自适用的通话状态、回访结果、线索状态、意向等级及标签；企微本轮结果来自同轮有效完成回包。

读取：无；写入：无

规则：GR-RULES

### LOCAL-017-STEP-04

组内普通规则按优先级判断，全部确定未命中可采用人工配置的末位兜底。缺少决定性数据时，保留原轮待处理，暂缓后续优先级及兜底。只有不限时按无附加条件。

读取：无；写入：无

规则：GR-RULES

### LOCAL-017-STEP-05

续培在原任务开启下一轮并保存执行路径、兜底标记和轮次。没有后续去向时交 FUNC-018。历史版本沿原绑定。

读取：无；写入：无

规则：GR-RULES

### LOCAL-017-STEP-06

接入和直属续培中，适用预评级的规则只使用 FUNC-067 核对过、归属原线索、原任务和原轮的本次有效查询结果。补齐证据后沿原轮重判本组。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-017-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-109 高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。

涉及字段：无

验证：CHECK-AC-107-RULES, CHECK-AC-108-RULES, CHECK-AC-109-RULES, CHECK-AC-135-RULES, CHECK-AC-248-RULES, CHECK-AC-270-RULES, CHECK-AC-271-RULES

### LOCAL-017-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：获选目标不可用或状态待核时保留原轮、绑定版本和已执行路径。沿原次核对目标及失败原因。

涉及字段：无

验证：CHECK-AC-107-RULES, CHECK-AC-108-RULES, CHECK-AC-109-RULES, CHECK-AC-135-RULES, CHECK-AC-248-RULES, CHECK-AC-270-RULES, CHECK-AC-271-RULES

### LOCAL-017-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：若缺少决定规则是否命中的业务事实，保留原轮等待补齐。规则已命中但门店为空时由 FUNC-043 登记下发待确认事项，继续跟进不另开一轮。接入直发沿根层策略的固定目标。

涉及字段：无

验证：CHECK-AC-107-RULES, CHECK-AC-108-RULES, CHECK-AC-109-RULES, CHECK-AC-135-RULES, CHECK-AC-248-RULES, CHECK-AC-270-RULES, CHECK-AC-271-RULES

### LOCAL-017-BRANCH-04

条件：出现本项所述的异常、权限或判定问题

结果：高优先级适用规则因预评级缺失无法判定时保留原轮待处理，暂缓受影响的低优先级规则及兜底。来件同名数据和外部推送的智能预测均不能提供本次评级证据。

涉及字段：无

验证：CHECK-AC-107-RULES, CHECK-AC-108-RULES, CHECK-AC-109-RULES, CHECK-AC-135-RULES, CHECK-AC-248-RULES, CHECK-AC-270-RULES, CHECK-AC-271-RULES

## 完成后的状态

- 按绑定版本和本轮适用事实选择后续动作。规则判断有结论且不下发时再判断续培。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-107, acceptance:AC-108, acceptance:AC-109, acceptance:AC-135, acceptance:AC-248, acceptance:AC-270, acceptance:AC-271, features:FUNC-017, features:FUNC-017/boundary/business_rules/0, features:FUNC-017/boundary/business_rules/1, features:FUNC-017/boundary/business_rules/2, features:FUNC-017/boundary/business_rules/3, features:FUNC-017/boundary/business_rules/4, features:FUNC-017/boundary/business_rules/5, features:FUNC-017/boundary/business_rules/6, features:FUNC-017/boundary/business_rules/7, features:FUNC-017/boundary/business_rules/8, features:FUNC-017/boundary/business_rules/9, features:FUNC-017/boundary/exception_paths/0, features:FUNC-017/boundary/exception_paths/1, features:FUNC-017/boundary/exception_paths/2, features:FUNC-017/boundary/exception_paths/3, scenarios:SC-023/alternate_flows/0, scenarios:SC-023/alternate_flows/0/steps/0, scenarios:SC-023/alternate_flows/1, scenarios:SC-023/alternate_flows/1/steps/0, scenarios:SC-023/alternate_flows/10, scenarios:SC-023/alternate_flows/10/steps/0, scenarios:SC-023/alternate_flows/2, scenarios:SC-023/alternate_flows/2/steps/0, scenarios:SC-023/alternate_flows/3, scenarios:SC-023/alternate_flows/3/steps/0, scenarios:SC-023/alternate_flows/4, scenarios:SC-023/alternate_flows/4/steps/0, scenarios:SC-023/alternate_flows/5, scenarios:SC-023/alternate_flows/5/steps/0, scenarios:SC-023/alternate_flows/6, scenarios:SC-023/alternate_flows/6/steps/0, scenarios:SC-023/alternate_flows/7, scenarios:SC-023/alternate_flows/7/steps/0, scenarios:SC-023/alternate_flows/8, scenarios:SC-023/alternate_flows/8/steps/0, scenarios:SC-023/alternate_flows/9, scenarios:SC-023/alternate_flows/9/steps/0, scenarios:SC-023/main_flow/0, scenarios:SC-023/main_flow/1, scenarios:SC-023/main_flow/2, scenarios:SC-023/postconditions/0, scenarios:SC-023/preconditions/0, scenarios:SC-033/alternate_flows/0, scenarios:SC-033/alternate_flows/0/steps/0, scenarios:SC-033/alternate_flows/0/steps/1, scenarios:SC-033/alternate_flows/1, scenarios:SC-033/alternate_flows/1/steps/0, scenarios:SC-033/main_flow/0, scenarios:SC-033/main_flow/1, scenarios:SC-033/main_flow/2, scenarios:SC-033/postconditions/0, scenarios:SC-033/preconditions/0, sequences:SEQ-023/messages/0, sequences:SEQ-023/messages/1, sequences:SEQ-023/messages/10, sequences:SEQ-023/messages/11, sequences:SEQ-023/messages/12, sequences:SEQ-023/messages/13, sequences:SEQ-023/messages/14, sequences:SEQ-023/messages/15, sequences:SEQ-023/messages/16, sequences:SEQ-023/messages/17, sequences:SEQ-023/messages/18, sequences:SEQ-023/messages/19, sequences:SEQ-023/messages/2, sequences:SEQ-023/messages/20, sequences:SEQ-023/messages/21, sequences:SEQ-023/messages/3, sequences:SEQ-023/messages/4, sequences:SEQ-023/messages/5, sequences:SEQ-023/messages/6, sequences:SEQ-023/messages/7, sequences:SEQ-023/messages/8, sequences:SEQ-023/messages/9, sequences:SEQ-033/messages/0, sequences:SEQ-033/messages/1, sequences:SEQ-033/messages/2, sequences:SEQ-033/messages/3, sequences:SEQ-033/messages/4, sequences:SEQ-033/messages/5

验证：CHECK-AC-107-RULES, CHECK-AC-108-RULES, CHECK-AC-109-RULES, CHECK-AC-135-RULES, CHECK-AC-248-RULES, CHECK-AC-270-RULES, CHECK-AC-271-RULES

## 实施任务

未声明；请结合范围说明核对。
