# LOCAL-155 查询培育任务AI画像标签

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询培育任务AI画像标签 · FUNC\-155](../features/FUNC-155.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-155

触发：打开工作台客户画像

## 前置条件

- 本轮承接坐席或有权管理员
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-155-STEP-01

客户画像按同线索有权任务归组，逐任务、轮次和实际AI呼叫显示标签及来源、生成时间；只读准确关联且已完成的AI话单、正式AI回访或显式AI已完成轮次标签。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-155-STEP-02

同一实际呼叫来源优先级为话单、正式回访、轮次；可核对同一执行身份时去重，不合并不同呼叫的标签历史。任务及记录按实际时间倒序。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-155-STEP-03

人工/预外呼标签、智能分析/评级/导入标签、静态画像建议、当前场景配置的标签定义不作为AI画像事实；tagCallMode/tagMethod标明非AI或来源不明的来源标签不纳入画像，已核实AI完成事实可保留无标签记录，不以手机号猜测AI平台全表归属。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-155-STEP-04

无可靠AI来源显示暂无AI画像；真实AI完成但未返回标签显示未产生标签，保留可核对的任务/轮次记录。原始历史标签不随现配置变化而重命名或重算。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-155-STEP-05

遵守与回访历史一致的租户和任务权限；原型夹具只能证明本地筛选展示，正式AI标签字段、执行ID映射与接口归属继续待核。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-155-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-448 人工/预外呼标签、智能分析/评级/导入标签、静态画像建议、当前场景配置的标签定义不作为AI画像事实；tagCallMode/tagMethod标明非AI或来源不明的来源标签不纳入画像，已核实AI完成事实可保留无标签记录，不以手机号猜测AI平台全表归属。

涉及字段：无

验证：CHECK-AC-446-QUEUE, CHECK-AC-447-QUEUE, CHECK-AC-448-QUEUE, CHECK-AC-449-QUEUE, CHECK-AC-450-QUEUE

### LOCAL-155-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-449 无可靠AI来源显示暂无AI画像；真实AI完成但未返回标签显示未产生标签，保留可核对的任务/轮次记录。原始历史标签不随现配置变化而重命名或重算。

涉及字段：无

验证：CHECK-AC-446-QUEUE, CHECK-AC-447-QUEUE, CHECK-AC-448-QUEUE, CHECK-AC-449-QUEUE, CHECK-AC-450-QUEUE

### LOCAL-155-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：AC-450 遵守与回访历史一致的租户和任务权限；原型夹具只能证明本地筛选展示，正式AI标签字段、执行ID映射与接口归属继续待核。

涉及字段：无

验证：CHECK-AC-446-QUEUE, CHECK-AC-447-QUEUE, CHECK-AC-448-QUEUE, CHECK-AC-449-QUEUE, CHECK-AC-450-QUEUE

## 完成后的状态

- 遵守与回访历史一致的租户和任务权限；原型夹具只能证明本地筛选展示，正式AI标签字段、执行ID映射与接口归属继续待核。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-446, acceptance:AC-447, acceptance:AC-448, acceptance:AC-449, acceptance:AC-450, features:FUNC-155, features:FUNC-155/boundary/business_rules/0, features:FUNC-155/boundary/business_rules/1, features:FUNC-155/boundary/exception_paths/0, features:FUNC-155/boundary/exception_paths/1, features:FUNC-155/boundary/exception_paths/2, pages:PAGE-2202/source_specs/0/actions/12, scenarios:SC-145/alternate_flows/0, scenarios:SC-145/alternate_flows/0/steps/0, scenarios:SC-145/main_flow/0, scenarios:SC-145/main_flow/1, scenarios:SC-145/main_flow/2, scenarios:SC-145/postconditions/0, scenarios:SC-145/preconditions/0, sequences:SEQ-145/messages/0, sequences:SEQ-145/messages/1, sequences:SEQ-145/messages/2, sequences:SEQ-145/messages/3

验证：CHECK-AC-446-QUEUE, CHECK-AC-447-QUEUE, CHECK-AC-448-QUEUE, CHECK-AC-449-QUEUE, CHECK-AC-450-QUEUE

## 实施任务

未声明；请结合范围说明核对。
