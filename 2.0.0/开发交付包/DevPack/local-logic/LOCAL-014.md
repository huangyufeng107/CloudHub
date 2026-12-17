# LOCAL-014 保存培育模板规则

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存培育模板规则 · FUNC\-014](../features/FUNC-014.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-014

触发：需要为匹配后进入培育的线索制定策略

## 前置条件

- 有权配置培育模板的人员
- 智能培育系统维护模板草稿、动作及绑定版本。AI 与预外呼的任务候选和条件字典按 API-023/024 已登记逻辑接口及本地模拟核对。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：[FIELD-092](../field-specs.md#FIELD-092)、[FIELD-093](../field-specs.md#FIELD-093)、[FIELD-094](../field-specs.md#FIELD-094)、[FIELD-095](../field-specs.md#FIELD-095)、[FIELD-096](../field-specs.md#FIELD-096)、[FIELD-097](../field-specs.md#FIELD-097)、[FIELD-098](../field-specs.md#FIELD-098)、[FIELD-099](../field-specs.md#FIELD-099)、[FIELD-100](../field-specs.md#FIELD-100)、[FIELD-101](../field-specs.md#FIELD-101)、[FIELD-102](../field-specs.md#FIELD-102)、[FIELD-103](../field-specs.md#FIELD-103)、[FIELD-104](../field-specs.md#FIELD-104)、[FIELD-105](../field-specs.md#FIELD-105)、[FIELD-106](../field-specs.md#FIELD-106)、[FIELD-107](../field-specs.md#FIELD-107)、[FIELD-108](../field-specs.md#FIELD-108)、[FIELD-CORE-08](../field-specs.md#FIELD-CORE-08)

## 处理步骤

### LOCAL-014-STEP-01

接入层的来件条件使用本次来件字段。可配置人工外呼、AI 外呼、预外呼、企微培育，以及接入后转冷线索、直发和转待处理。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-02

各父策略的直属后续组可按上一轮通话状态、回访结果、线索状态、意向等级和渠道匹配的话单标签组合与、或、非。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-03

标签来源跟随上一轮实际执行的 AI、人工或预外呼。企微分支隐藏通话标签条件。历史轮次条件保留原判定，界面只读并可显式移除。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-04

普通策略可选择「不限」。仅配置不限时按无附加条件参与普通优先级。混合时不限行不参加运算。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-05

接入组和每个直属后续组可手动设置或移除一个末位兜底。可选人工、AI、预外呼、企微或培育结束，接入兜底可选转冷、下发或转待处理。兜底无独立条件或后续组。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-06

新增接入、后续、兜底及转冷规则使用标明类型和父策略的独立弹窗。取消丢弃本次弹窗草稿，确认暂存后随主配置一次保存。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-07

分配规则由顶部共享入口引用或新建同二级分类的下发模板；独立培育页保留既有入口。AI、预外呼和转冷分别绑定允许的本租户目标。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-08

旧平铺模板可显式转树形后保存为新版。历史版本及原在途任务绑定可查。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-09

选择预评级条件时展示本租户预评分应用状态，保存前只读取本地接入配置并复核本租户已配置且当前范围可用。新预评级支持大于、小于、等于，历史不等于按原版兼容，其运行值由 FUNC-067 在适用规则办理时查询。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-10

先选当前动作。人工紧接人工分配规则，AI 与预外呼各自紧接本租户的可用目标任务，再设置条件。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-11

后续组从已绑定的直属父动作和任务加载适用字典；父来源改变后刷新相关选项。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-12

完整保存或启用复核已配置预评分系统及当前范围，无单独依赖启停门槛。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-13

未完成培育及子下发草稿由FUNC-166保存。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-14

培育策略选择AI外呼动作时读取当前租户、品牌和动作类型的候选任务，以稳定ID保存并复核可用性；区分可用、明确不可用和待核，不按名称自动匹配，不把目标失效改成其他策略执行。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-15

培育策略中的配置AI外呼场景入口在新标签页打开有权场景配置，当前策略未保存草稿保留；返回后主动刷新目录，不自动保存草稿、不替换已选目标。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-16

培育策略与分配流入条件支持枚举多选或逐项添加比较值，等于任一命中，不等于排除全部，保留文本前导零和原有组级逻辑。同级同组可拖动排序，兜底、不同行为组和下发优先不拖动。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-17

分配规则第二步采用左侧策略树、右侧单条编辑；顶部汇总来件、培育、本轮结束后的去向，共享下发模板仅在顶部提供入口。移除后续节点时定位同组相邻策略，组空则回父节点；切换策略或步骤保留模板基本信息的展开态和草稿。不改字段、组内优先级、兜底、权限、保存、启用和绑定版本。

读取：无；写入：无

规则：GR-RULES

### LOCAL-014-STEP-18

培育策略新建入口及列表展示当前品牌可见的全部一级分类，包括暂无可用二级的一级。选中一级只展示它下的可用二级，切换一级清空之前的二级；保存仍绑定原来的二级，不擅自改已有模板或历史版本。

读取：FIELD-092, FIELD-093, FIELD-094, FIELD-095, FIELD-096, FIELD-097, FIELD-098, FIELD-099, FIELD-100, FIELD-101, FIELD-102, FIELD-103, FIELD-104, FIELD-105, FIELD-106, FIELD-107, FIELD-108, FIELD-CORE-08；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-014-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-249 兜底重复、排在普通规则前、兜底或终止去向挂后续组时，提示具体问题并保留草稿。同组可不设兜底。

涉及字段：无

验证：CHECK-AC-101-RULES, CHECK-AC-102-RULES, CHECK-AC-103-RULES, CHECK-AC-247-RULES, CHECK-AC-249-RULES, CHECK-AC-250-RULES, CHECK-AC-268-RULES, CHECK-AC-272-RULES, CHECK-AC-273-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-493-RULES, CHECK-AC-494-RULES, CHECK-AC-495-RULES, CHECK-AC-496-RULES, CHECK-AC-390-RULES, CHECK-AC-391-RULES, CHECK-AC-524-RULES, CHECK-AC-541-RULES, CHECK-AC-559-RULES

### LOCAL-014-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：已选目标缺失、不可用、类型或租户不符、暂时无法核对时保留草稿，提示配置人员调整。

涉及字段：无

验证：CHECK-AC-101-RULES, CHECK-AC-102-RULES, CHECK-AC-103-RULES, CHECK-AC-247-RULES, CHECK-AC-249-RULES, CHECK-AC-250-RULES, CHECK-AC-268-RULES, CHECK-AC-272-RULES, CHECK-AC-273-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-493-RULES, CHECK-AC-494-RULES, CHECK-AC-495-RULES, CHECK-AC-496-RULES, CHECK-AC-390-RULES, CHECK-AC-391-RULES, CHECK-AC-524-RULES, CHECK-AC-541-RULES, CHECK-AC-559-RULES

### LOCAL-014-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：字典部分可读时仅展示可核对项并保留草稿，提示重选失效值。预评分配置缺失或范围待核时拦截完整保存及启用，明确保存草稿可保留未完成内容。

涉及字段：无

验证：CHECK-AC-101-RULES, CHECK-AC-102-RULES, CHECK-AC-103-RULES, CHECK-AC-247-RULES, CHECK-AC-249-RULES, CHECK-AC-250-RULES, CHECK-AC-268-RULES, CHECK-AC-272-RULES, CHECK-AC-273-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-493-RULES, CHECK-AC-494-RULES, CHECK-AC-495-RULES, CHECK-AC-496-RULES, CHECK-AC-390-RULES, CHECK-AC-391-RULES, CHECK-AC-524-RULES, CHECK-AC-541-RULES, CHECK-AC-559-RULES

## 完成后的状态

- 保存同一棵树形培育规则及模板引用；独立入口展示有权两级分类，已绑定版本不变。

## 字段定义

- [FIELD-092](../field-specs.md#FIELD-092)
- [FIELD-093](../field-specs.md#FIELD-093)
- [FIELD-094](../field-specs.md#FIELD-094)
- [FIELD-095](../field-specs.md#FIELD-095)
- [FIELD-096](../field-specs.md#FIELD-096)
- [FIELD-097](../field-specs.md#FIELD-097)
- [FIELD-098](../field-specs.md#FIELD-098)
- [FIELD-099](../field-specs.md#FIELD-099)
- [FIELD-100](../field-specs.md#FIELD-100)
- [FIELD-101](../field-specs.md#FIELD-101)
- [FIELD-102](../field-specs.md#FIELD-102)
- [FIELD-103](../field-specs.md#FIELD-103)
- [FIELD-104](../field-specs.md#FIELD-104)
- [FIELD-105](../field-specs.md#FIELD-105)
- [FIELD-106](../field-specs.md#FIELD-106)
- [FIELD-107](../field-specs.md#FIELD-107)
- [FIELD-108](../field-specs.md#FIELD-108)
- [FIELD-CORE-08](../field-specs.md#FIELD-CORE-08)

## 来源与验证

来源条目：acceptance:AC-101, acceptance:AC-102, acceptance:AC-103, acceptance:AC-247, acceptance:AC-249, acceptance:AC-250, acceptance:AC-268, acceptance:AC-272, acceptance:AC-273, acceptance:AC-390, acceptance:AC-391, acceptance:AC-485, acceptance:AC-486, acceptance:AC-493, acceptance:AC-494, acceptance:AC-495, acceptance:AC-496, acceptance:AC-524, acceptance:AC-541, acceptance:AC-559, features:FUNC-014, features:FUNC-014/boundary/business_rules/0, features:FUNC-014/boundary/business_rules/1, features:FUNC-014/boundary/business_rules/10, features:FUNC-014/boundary/business_rules/11, features:FUNC-014/boundary/business_rules/12, features:FUNC-014/boundary/business_rules/13, features:FUNC-014/boundary/business_rules/14, features:FUNC-014/boundary/business_rules/15, features:FUNC-014/boundary/business_rules/16, features:FUNC-014/boundary/business_rules/17, features:FUNC-014/boundary/business_rules/18, features:FUNC-014/boundary/business_rules/2, features:FUNC-014/boundary/business_rules/3, features:FUNC-014/boundary/business_rules/4, features:FUNC-014/boundary/business_rules/5, features:FUNC-014/boundary/business_rules/6, features:FUNC-014/boundary/business_rules/7, features:FUNC-014/boundary/business_rules/8, features:FUNC-014/boundary/business_rules/9, features:FUNC-014/boundary/exception_paths/0, features:FUNC-014/boundary/exception_paths/1, features:FUNC-014/boundary/exception_paths/2, pages:PAGE-21011/source_specs/0/actions/2, pages:PAGE-21012, pages:PAGE-21012/fields/0, pages:PAGE-21012/fields/1, pages:PAGE-21012/fields/10, pages:PAGE-21012/fields/11, pages:PAGE-21012/fields/12, pages:PAGE-21012/fields/13, pages:PAGE-21012/fields/14, pages:PAGE-21012/fields/15, pages:PAGE-21012/fields/16, pages:PAGE-21012/fields/2, pages:PAGE-21012/fields/3, pages:PAGE-21012/fields/4, pages:PAGE-21012/fields/5, pages:PAGE-21012/fields/6, pages:PAGE-21012/fields/7, pages:PAGE-21012/fields/8, pages:PAGE-21012/fields/9, pages:PAGE-21012/source_specs/0/actions/0, scenarios:SC-021/alternate_flows/0, scenarios:SC-021/alternate_flows/0/steps/0, scenarios:SC-021/alternate_flows/1, scenarios:SC-021/alternate_flows/1/steps/0, scenarios:SC-021/alternate_flows/2, scenarios:SC-021/alternate_flows/2/steps/0, scenarios:SC-021/alternate_flows/2/steps/1, scenarios:SC-021/alternate_flows/3, scenarios:SC-021/alternate_flows/3/steps/0, scenarios:SC-021/alternate_flows/4, scenarios:SC-021/alternate_flows/4/steps/0, scenarios:SC-021/alternate_flows/5, scenarios:SC-021/alternate_flows/5/steps/0, scenarios:SC-021/alternate_flows/6, scenarios:SC-021/alternate_flows/6/steps/0, scenarios:SC-021/main_flow/0, scenarios:SC-021/main_flow/1, scenarios:SC-021/main_flow/2, scenarios:SC-021/main_flow/3, scenarios:SC-021/postconditions/0, scenarios:SC-021/preconditions/0, scenarios:SC-095/alternate_flows/0, scenarios:SC-095/alternate_flows/0/steps/0, scenarios:SC-095/alternate_flows/1, scenarios:SC-095/alternate_flows/1/steps/0, scenarios:SC-095/alternate_flows/2, scenarios:SC-095/alternate_flows/2/steps/0, scenarios:SC-095/alternate_flows/3, scenarios:SC-095/alternate_flows/3/steps/0, scenarios:SC-095/main_flow/0, scenarios:SC-095/main_flow/1, scenarios:SC-095/main_flow/2, scenarios:SC-095/main_flow/3, scenarios:SC-095/main_flow/4, scenarios:SC-095/main_flow/5, scenarios:SC-095/main_flow/6, scenarios:SC-095/postconditions/0, scenarios:SC-095/preconditions/0, sequences:SEQ-021/messages/0, sequences:SEQ-021/messages/1, sequences:SEQ-021/messages/10, sequences:SEQ-021/messages/11, sequences:SEQ-021/messages/12, sequences:SEQ-021/messages/13, sequences:SEQ-021/messages/14, sequences:SEQ-021/messages/15, sequences:SEQ-021/messages/16, sequences:SEQ-021/messages/17, sequences:SEQ-021/messages/18, sequences:SEQ-021/messages/19, sequences:SEQ-021/messages/2, sequences:SEQ-021/messages/20, sequences:SEQ-021/messages/21, sequences:SEQ-021/messages/22, sequences:SEQ-021/messages/3, sequences:SEQ-021/messages/4, sequences:SEQ-021/messages/5, sequences:SEQ-021/messages/6, sequences:SEQ-021/messages/7, sequences:SEQ-021/messages/8, sequences:SEQ-021/messages/9, sequences:SEQ-076/messages/0, sequences:SEQ-076/messages/1, sequences:SEQ-076/messages/10, sequences:SEQ-076/messages/2, sequences:SEQ-076/messages/3, sequences:SEQ-076/messages/4, sequences:SEQ-076/messages/5, sequences:SEQ-076/messages/6, sequences:SEQ-076/messages/7, sequences:SEQ-076/messages/8, sequences:SEQ-076/messages/9

验证：CHECK-AC-101-RULES, CHECK-AC-102-RULES, CHECK-AC-103-RULES, CHECK-AC-247-RULES, CHECK-AC-249-RULES, CHECK-AC-250-RULES, CHECK-AC-268-RULES, CHECK-AC-272-RULES, CHECK-AC-273-RULES, CHECK-AC-485-RULES, CHECK-AC-486-RULES, CHECK-AC-493-RULES, CHECK-AC-494-RULES, CHECK-AC-495-RULES, CHECK-AC-496-RULES, CHECK-AC-390-RULES, CHECK-AC-391-RULES, CHECK-AC-524-RULES, CHECK-AC-541-RULES, CHECK-AC-559-RULES

## 实施任务

未声明；请结合范围说明核对。
