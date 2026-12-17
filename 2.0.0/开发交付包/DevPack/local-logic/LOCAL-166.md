# LOCAL-166 保存培育策略草稿

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存培育策略草稿 · FUNC\-166](../features/FUNC-166.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-166

触发：保存培育策略草稿

## 前置条件

- 本租户有权配置人员
- 本系统核验当前权限、原业务对象、保存意图及可追溯结果；外部真实接口与联调另核。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-166-STEP-01

分类名称最小业务校验，未完成业务配置可保留。

读取：无；写入：无

规则：GR-RULES

### LOCAL-166-STEP-02

父子本次修改原子保存，共享未改对象仅引用。

读取：无；写入：无

规则：GR-RULES

### LOCAL-166-STEP-03

重开恢复草稿，历史绑定版本保持。

读取：无；写入：无

规则：GR-RULES

### LOCAL-166-STEP-04

培育策略新建入口及列表展示当前品牌可见的全部一级分类，包括暂无可用二级的一级。选中一级只展示它下的可用二级，切换一级清空之前的二级；保存仍绑定原来的二级，不擅自改已有模板或历史版本。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-166-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。

涉及字段：无

验证：CHECK-AC-481-RULES, CHECK-AC-482-RULES, CHECK-AC-483-RULES, CHECK-AC-484-RULES, CHECK-AC-487-RULES, CHECK-AC-488-RULES, CHECK-AC-489-RULES, CHECK-AC-559-RULES

## 完成后的状态

- 按有效二级分类和名称保存未完成培育策略及关联更改为草稿，保留原子语义与绑定。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-481, acceptance:AC-482, acceptance:AC-483, acceptance:AC-484, acceptance:AC-487, acceptance:AC-488, acceptance:AC-489, acceptance:AC-559, features:FUNC-166, features:FUNC-166/boundary/business_rules/0, features:FUNC-166/boundary/business_rules/1, features:FUNC-166/boundary/business_rules/2, features:FUNC-166/boundary/business_rules/3, features:FUNC-166/boundary/business_rules/4, features:FUNC-166/boundary/exception_paths/0, pages:PAGE-21012/source_specs/0/actions/7, scenarios:SC-151/alternate_flows/0, scenarios:SC-151/alternate_flows/0/steps/0, scenarios:SC-151/alternate_flows/1, scenarios:SC-151/alternate_flows/1/steps/0, scenarios:SC-151/alternate_flows/2, scenarios:SC-151/alternate_flows/2/steps/0, scenarios:SC-151/alternate_flows/3, scenarios:SC-151/alternate_flows/3/steps/0, scenarios:SC-151/main_flow/0, scenarios:SC-151/main_flow/1, scenarios:SC-151/main_flow/2, scenarios:SC-151/main_flow/3, scenarios:SC-151/main_flow/4, scenarios:SC-151/main_flow/5, scenarios:SC-151/postconditions/0, scenarios:SC-151/preconditions/0, sequences:SEQ-151/messages/0, sequences:SEQ-151/messages/1, sequences:SEQ-151/messages/2, sequences:SEQ-151/messages/3, sequences:SEQ-151/messages/4, sequences:SEQ-151/messages/5, sequences:SEQ-151/messages/6, sequences:SEQ-151/messages/7, sequences:SEQ-151/messages/8, sequences:SEQ-151/messages/9

验证：CHECK-AC-481-RULES, CHECK-AC-482-RULES, CHECK-AC-483-RULES, CHECK-AC-484-RULES, CHECK-AC-487-RULES, CHECK-AC-488-RULES, CHECK-AC-489-RULES, CHECK-AC-559-RULES

## 实施任务

未声明；请结合范围说明核对。
