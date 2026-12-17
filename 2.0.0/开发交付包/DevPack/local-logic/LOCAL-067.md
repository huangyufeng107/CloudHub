# LOCAL-067 查询适用的外部预评级

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询适用的外部预评级 · FUNC\-067](../features/FUNC-067.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-067

触发：接入根层或已明确未命中下发的直属续培中，当前适用规则需要预评级

## 前置条件

- 智能培育系统
- 本系统核验本租户状态和查询结果归属。预评级计算由外部应用承担。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-067-STEP-01

按原任务所属租户复核本地预评分应用配置，状态已配置且当前范围可用时才发查询。

读取：无；写入：无

规则：GR-FILL

### LOCAL-067-STEP-02

核对本次查询结果及其源线索、原任务和原轮归属，将本次有效结果交同组策略判断。

读取：无；写入：无

规则：GR-FILL

### LOCAL-067-STEP-03

等待中保持原轮与判定顺序，取得有效结果后沿原轮继续。

读取：无；写入：无

规则：GR-FILL

### LOCAL-067-STEP-04

原任务原轮查询归属及同组顺位保持。

读取：无；写入：无

规则：GR-FILL

### LOCAL-067-STEP-05

真实评级值域及排序仍由ISSUE-015核验。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-067-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：运行期应用未配置、配置失效或适用范围无法核对时，保留原任务、原轮和原因，本次办理不发预评分请求。

涉及字段：无

验证：CHECK-AC-269-FILL, CHECK-AC-270-FILL, CHECK-AC-271-FILL, CHECK-AC-495-FILL, CHECK-AC-496-FILL

### LOCAL-067-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：超时、缺值或归属待核按缺证处理。待核的高优先级规则暂缓受影响的低优先级规则及兜底。

涉及字段：无

验证：CHECK-AC-269-FILL, CHECK-AC-270-FILL, CHECK-AC-271-FILL, CHECK-AC-495-FILL, CHECK-AC-496-FILL

### LOCAL-067-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：来件同名字段和外部主动推送结果不充当本次查询的判定事实。

涉及字段：无

验证：CHECK-AC-269-FILL, CHECK-AC-270-FILL, CHECK-AC-271-FILL, CHECK-AC-495-FILL, CHECK-AC-496-FILL

## 完成后的状态

- 适用规则需要预评级时核对原任务租户已配置预评分系统及当前范围，取得原次有效结果或登记原轮缺证。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-269, acceptance:AC-270, acceptance:AC-271, acceptance:AC-495, acceptance:AC-496, features:FUNC-067, features:FUNC-067/boundary/business_rules/0, features:FUNC-067/boundary/business_rules/1, features:FUNC-067/boundary/business_rules/2, features:FUNC-067/boundary/business_rules/3, features:FUNC-067/boundary/business_rules/4, features:FUNC-067/boundary/business_rules/5, features:FUNC-067/boundary/exception_paths/0, features:FUNC-067/boundary/exception_paths/1, features:FUNC-067/boundary/exception_paths/2

验证：CHECK-AC-269-FILL, CHECK-AC-270-FILL, CHECK-AC-271-FILL, CHECK-AC-495-FILL, CHECK-AC-496-FILL

## 实施任务

未声明；请结合范围说明核对。
