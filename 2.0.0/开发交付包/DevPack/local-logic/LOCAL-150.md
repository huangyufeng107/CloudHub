# LOCAL-150 保存线索智能评级规则

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存线索智能评级规则 · FUNC\-150](../features/FUNC-150.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-150

触发：在智能体关联的线索智能评级中配置规则

## 前置条件

- 有权配置人员
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-150-STEP-01

关联场景从“高意向线索下发”“战败线索”固定项中至少选一项。每个条目配置人工填写值多选、AI输出参照值多选和未命中默认值单选，所有选项复用当前租户业务分类已关联的有效单选意向等级字段和字典，不另建评级枚举。

读取：无；写入：无

规则：GR-FILL

### LOCAL-150-STEP-02

保存前复核权限、租户品牌、字段与字典版本、规则版本、场景及默认值；启用还须存在当前范围可用的线索智能评级关联。共享只读配置不可修改；取消不保存，取消关联场景保留其编辑值但不执行。

读取：无；写入：无

规则：GR-FILL

### LOCAL-150-STEP-03

页面只保留规则配置、保存和必要说明；已保存规则试算页面及入口删除。未命中默认值须由运营明确选择，不写死A/C/F；双集合可为空，空集合不会命中。

读取：无；写入：无

规则：GR-FILL

### LOCAL-150-STEP-04

评级规则保存须选择有权、已启用的适用二级分类；从该分类读取有效意向等级，正式送评校验本轮场景和分类。保存成功回列表；失败保留草稿。

读取：无；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-150-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-432 保存前复核权限、租户品牌、字段与字典版本、规则版本、场景及默认值；启用还须存在当前范围可用的线索智能评级关联。共享只读配置不可修改；取消不保存，取消关联场景保留其编辑值但不执行。

涉及字段：无

验证：CHECK-AC-430-FILL, CHECK-AC-431-FILL, CHECK-AC-432-FILL, CHECK-AC-433-FILL, CHECK-AC-506-FILL

## 完成后的状态

- 页面只保留规则配置、保存和必要说明；已保存规则试算页面及入口删除。未命中默认值须由运营明确选择，不写死A/C/F；双集合可为空，空集合不会命中。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-430, acceptance:AC-431, acceptance:AC-432, acceptance:AC-433, acceptance:AC-506, features:FUNC-150, features:FUNC-150/boundary/business_rules/0, features:FUNC-150/boundary/business_rules/1, features:FUNC-150/boundary/exception_paths/0, pages:PAGE-21022/source_specs/0/actions/1, scenarios:SC-140/alternate_flows/0, scenarios:SC-140/alternate_flows/0/steps/0, scenarios:SC-140/main_flow/0, scenarios:SC-140/main_flow/1, scenarios:SC-140/main_flow/2, scenarios:SC-140/postconditions/0, scenarios:SC-140/preconditions/0, sequences:SEQ-140/messages/0, sequences:SEQ-140/messages/1, sequences:SEQ-140/messages/2, sequences:SEQ-140/messages/3

验证：CHECK-AC-430-FILL, CHECK-AC-431-FILL, CHECK-AC-432-FILL, CHECK-AC-433-FILL, CHECK-AC-506-FILL

## 实施任务

未声明；请结合范围说明核对。
