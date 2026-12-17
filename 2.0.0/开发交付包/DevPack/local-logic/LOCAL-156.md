# LOCAL-156 查看当前线索实时预评级

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看当前线索实时预评级 · FUNC\-156](../features/FUNC-156.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-156

触发：点击工作台预评级页签

## 前置条件

- 本轮承接坐席
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-156-STEP-01

工作台保留线索详情、回访记录、客户画像、预评级四个页签；进入预评级时查询当前租户已配置且范围可用的预评级应用，不将预评级与通话完成后的线索智能评级混用。

读取：无；写入：无

规则：GR-FILL

### LOCAL-156-STEP-02

显示查询中、成功的原始评级/评分及更新时间、未配置、无结果和失败等状态。45/68/87等数字仅是原型示例，不作为正式枚举或评分阈值。

读取：无；写入：无

规则：GR-FILL

### LOCAL-156-STEP-03

返回前后核对当前账号、租户、任务和原线索；切换对象的旧结果不回填新对象。应用引用/权限失效时不调用并说明原因，可继续原有获授权操作。

读取：无；写入：无

规则：GR-FILL

### LOCAL-156-STEP-04

页签查询不替代策略运行期API-025的原轮判定，也不因查看改变人工评级、AI结算或下发状态；真实查询合同沿ISSUE-015核验。

读取：无；写入：无

规则：GR-FILL

### LOCAL-156-STEP-05

预评分从当前分类已关联的场景应用取数；未关联时指引先登记应用，再到业务分类维护关联。查询只读，不改变回访后评级。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-156-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-453 返回前后核对当前账号、租户、任务和原线索；切换对象的旧结果不回填新对象。应用引用/权限失效时不调用并说明原因，可继续原有获授权操作。

涉及字段：无

验证：CHECK-AC-451-FILL, CHECK-AC-452-FILL, CHECK-AC-453-FILL, CHECK-AC-454-FILL, CHECK-AC-508-FILL

### LOCAL-156-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-454 页签查询不替代策略运行期API-025的原轮判定，也不因查看改变人工评级、AI结算或下发状态；真实查询合同沿ISSUE-015核验。

涉及字段：无

验证：CHECK-AC-451-FILL, CHECK-AC-452-FILL, CHECK-AC-453-FILL, CHECK-AC-454-FILL, CHECK-AC-508-FILL

## 完成后的状态

- 页签查询不替代策略运行期API-025的原轮判定，也不因查看改变人工评级、AI结算或下发状态；真实查询合同沿ISSUE-015核验。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-451, acceptance:AC-452, acceptance:AC-453, acceptance:AC-454, acceptance:AC-508, features:FUNC-156, features:FUNC-156/boundary/business_rules/0, features:FUNC-156/boundary/exception_paths/0, features:FUNC-156/boundary/exception_paths/1, pages:PAGE-2202/source_specs/0/actions/13, scenarios:SC-146/alternate_flows/0, scenarios:SC-146/alternate_flows/0/steps/0, scenarios:SC-146/main_flow/0, scenarios:SC-146/main_flow/1, scenarios:SC-146/main_flow/2, scenarios:SC-146/main_flow/3, scenarios:SC-146/postconditions/0, scenarios:SC-146/preconditions/0, sequences:SEQ-146/messages/0, sequences:SEQ-146/messages/1, sequences:SEQ-146/messages/2, sequences:SEQ-146/messages/3, sequences:SEQ-146/messages/4

验证：CHECK-AC-451-FILL, CHECK-AC-452-FILL, CHECK-AC-453-FILL, CHECK-AC-454-FILL, CHECK-AC-508-FILL

## 实施任务

未声明；请结合范围说明核对。
