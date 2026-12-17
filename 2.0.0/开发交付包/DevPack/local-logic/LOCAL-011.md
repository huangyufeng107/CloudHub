# LOCAL-011 按二级分类保存分配规则

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按二级分类保存分配规则 · FUNC\-011](../features/FUNC-011.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-011

触发：需要为一种业务配置清洗和匹配去向

## 前置条件

- 分配规则配置人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：[FIELD-078](../field-specs.md#FIELD-078)、[FIELD-079](../field-specs.md#FIELD-079)、[FIELD-080](../field-specs.md#FIELD-080)、[FIELD-081](../field-specs.md#FIELD-081)、[FIELD-082](../field-specs.md#FIELD-082)、[FIELD-083](../field-specs.md#FIELD-083)、[FIELD-084](../field-specs.md#FIELD-084)、[FIELD-085](../field-specs.md#FIELD-085)、[FIELD-086](../field-specs.md#FIELD-086)、[FIELD-087](../field-specs.md#FIELD-087)、[FIELD-088](../field-specs.md#FIELD-088)、[FIELD-089](../field-specs.md#FIELD-089)、[FIELD-090](../field-specs.md#FIELD-090)、[FIELD-091](../field-specs.md#FIELD-091)、[FIELD-CORE-07](../field-specs.md#FIELD-CORE-07)

## 处理步骤

### LOCAL-011-STEP-01

同一租户同二级分类可独立保存多套规则，每套有稳定 ID。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-02

流入、在途过滤开关、同号窗口在来件清洗中维护，开关初始开启。窗口按规则稳定 ID 区隔。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-03

培育策略中引用或新建同二级分类的培育模板，下发模板从策略上下文弹窗引用、新建或编辑。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-04

主配置抽屉只含来件清洗和培育策略两步。保存前摘要和校验与第二步配置一并展示。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-05

清洗的字典条件可按原规则多选，等于命中任一值，不等于排除所选全部值。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-06

来件清洗配置保留「在途任务过滤」和「同号固定窗口」标题旁的作用域提示。前者在同租户同品牌内可跨分类和规则，后者以当前分配规则稳定 ID 及首笔建任务时的留资时间为准。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-07

父子本次修改原子保存，显式启用与普通保存区分。

读取：无；写入：无

规则：GR-RULES

### LOCAL-011-STEP-08

未完成草稿另按FUNC-165。

读取：FIELD-078, FIELD-079, FIELD-080, FIELD-081, FIELD-082, FIELD-083, FIELD-084, FIELD-085, FIELD-086, FIELD-087, FIELD-088, FIELD-089, FIELD-090, FIELD-091, FIELD-CORE-07；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-011-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-023-RULES, CHECK-AC-024-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-487-RULES

## 完成后的状态

- 正式保存分配规则和本次关联修改，完整校验后原子生成版本；停用普通保存保持停用。

## 字段定义

- [FIELD-078](../field-specs.md#FIELD-078)
- [FIELD-079](../field-specs.md#FIELD-079)
- [FIELD-080](../field-specs.md#FIELD-080)
- [FIELD-081](../field-specs.md#FIELD-081)
- [FIELD-082](../field-specs.md#FIELD-082)
- [FIELD-083](../field-specs.md#FIELD-083)
- [FIELD-084](../field-specs.md#FIELD-084)
- [FIELD-085](../field-specs.md#FIELD-085)
- [FIELD-086](../field-specs.md#FIELD-086)
- [FIELD-087](../field-specs.md#FIELD-087)
- [FIELD-088](../field-specs.md#FIELD-088)
- [FIELD-089](../field-specs.md#FIELD-089)
- [FIELD-090](../field-specs.md#FIELD-090)
- [FIELD-091](../field-specs.md#FIELD-091)
- [FIELD-CORE-07](../field-specs.md#FIELD-CORE-07)

## 来源与验证

来源条目：acceptance:AC-023, acceptance:AC-024, acceptance:AC-485, acceptance:AC-486, acceptance:AC-487, features:FUNC-011, features:FUNC-011/boundary/business_rules/0, features:FUNC-011/boundary/business_rules/1, features:FUNC-011/boundary/business_rules/2, features:FUNC-011/boundary/business_rules/3, features:FUNC-011/boundary/business_rules/4, features:FUNC-011/boundary/business_rules/5, features:FUNC-011/boundary/business_rules/6, features:FUNC-011/boundary/business_rules/7, pages:PAGE-21011, pages:PAGE-21011/fields/0, pages:PAGE-21011/fields/1, pages:PAGE-21011/fields/10, pages:PAGE-21011/fields/11, pages:PAGE-21011/fields/12, pages:PAGE-21011/fields/13, pages:PAGE-21011/fields/2, pages:PAGE-21011/fields/3, pages:PAGE-21011/fields/4, pages:PAGE-21011/fields/5, pages:PAGE-21011/fields/6, pages:PAGE-21011/fields/7, pages:PAGE-21011/fields/8, pages:PAGE-21011/fields/9, pages:PAGE-21011/source_specs/0/actions/0, scenarios:SC-010/alternate_flows/0, scenarios:SC-010/alternate_flows/0/steps/0, scenarios:SC-010/main_flow/0, scenarios:SC-010/main_flow/1, scenarios:SC-010/main_flow/2, scenarios:SC-010/main_flow/3, scenarios:SC-010/main_flow/4, scenarios:SC-010/postconditions/0, scenarios:SC-010/preconditions/0, sequences:SEQ-010/messages/0, sequences:SEQ-010/messages/1, sequences:SEQ-010/messages/2, sequences:SEQ-010/messages/3, sequences:SEQ-010/messages/4, sequences:SEQ-010/messages/5

验证：CHECK-AC-023-RULES, CHECK-AC-024-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-487-RULES

## 实施任务

未声明；请结合范围说明核对。
