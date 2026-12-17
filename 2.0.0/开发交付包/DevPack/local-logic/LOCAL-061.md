# LOCAL-061 转入冷线索分配规则

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [转入冷线索分配规则 · FUNC\-061](../features/FUNC-061.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-061

触发：接入层或本轮完成后的决策命中转冷去向。

## 前置条件

- 智能培育系统
- 由智能培育系统在授权租户边界内完成并留存可核对结果。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-061-STEP-01

接入普通规则或接入兜底可选转冷。完成轮次的续培决策允许时，也可获选转冷。

读取：无；写入：无

规则：GR-RULES

### LOCAL-061-STEP-02

核对所选同租户适用冷线索二级分类的规则 ID 和可用性，记录规则版本及原任务、原轮或接入策略的关系。

读取：无；写入：无

规则：GR-RULES

### LOCAL-061-STEP-03

目标办理成功后结束原任务。目标不可用或保存失败时保留原任务待处理，已有原次结果沿原次核对。

读取：无；写入：无

规则：GR-RULES

### LOCAL-061-STEP-04

回访结果选下次回访时，预约时间减本轮提交时间必须严格大于配置天数阈值，符合其他回访结果的分支不受影响。命中后再独立等待所配置天数才触发下一轮冷线索分配；按每满 24 小时，接入即转冷时以命中时间起算，历史未配置仍即时处理，原型调度不等于生产调度。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-061-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-242 目标规则不可用时保留原任务、原轮和待处理原因，恢复后沿原轮重试。

涉及字段：无

验证：CHECK-AC-241-RULES, CHECK-AC-242-RULES, CHECK-AC-529-RULES

### LOCAL-061-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：保存失败时保留原任务，恢复或重试时保持原次关联并避免产生部分转冷记录或重复目标任务。

涉及字段：无

验证：CHECK-AC-241-RULES, CHECK-AC-242-RULES, CHECK-AC-529-RULES

## 完成后的状态

- 执行接入后或完成轮次获选的转冷线索动作，按指定的同租户冷线索规则办理，成功后关闭原任务。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-241, acceptance:AC-242, acceptance:AC-529, features:FUNC-061, features:FUNC-061/boundary/business_rules/0, features:FUNC-061/boundary/business_rules/1, features:FUNC-061/boundary/business_rules/2, features:FUNC-061/boundary/business_rules/3, features:FUNC-061/boundary/exception_paths/0, features:FUNC-061/boundary/exception_paths/1

验证：CHECK-AC-241-RULES, CHECK-AC-242-RULES, CHECK-AC-529-RULES

## 实施任务

未声明；请结合范围说明核对。
