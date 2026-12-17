# LOCAL-091 查看基础数据字典类别及字典项

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看基础数据字典类别及字典项 · FUNC\-091](../features/FUNC-091.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-091

触发：有权人员在当前租户需要执行「查看基础数据字典类别及字典项」。

## 前置条件

- 有权租户管理员或超管
- 智能培育系统按操作者和租户核对本方配置与操作。本操作无独立外部调用。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：[FIELD-069](../field-specs.md#FIELD-069)、[FIELD-070](../field-specs.md#FIELD-070)、[FIELD-071](../field-specs.md#FIELD-071)、[FIELD-072](../field-specs.md#FIELD-072)

## 处理步骤

### LOCAL-091-STEP-01

授权的东风日产租户从系统管理基础配置打开基础数据字典，读取当前十类。95 条是演示默认值。移除类型的本地旧覆盖被剔除，保留类型已有的覆盖继续读取。

读取：FIELD-069, FIELD-070, FIELD-071, FIELD-072；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-091-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：数据、权限或当前使用范围已变化时提示核对，保留已保存事实。

涉及字段：无

验证：CHECK-AC-291-FIELDS

## 完成后的状态

- 读取东风日产有权范围的现行十类基础字典。

## 字段定义

- [FIELD-069](../field-specs.md#FIELD-069)
- [FIELD-070](../field-specs.md#FIELD-070)
- [FIELD-071](../field-specs.md#FIELD-071)
- [FIELD-072](../field-specs.md#FIELD-072)

## 来源与验证

来源条目：acceptance:AC-291, features:FUNC-091, features:FUNC-091/boundary/business_rules/0, features:FUNC-091/boundary/exception_paths/0, pages:PAGE-21007, pages:PAGE-21007/fields/0, pages:PAGE-21007/fields/1, pages:PAGE-21007/fields/2, pages:PAGE-21007/fields/3, pages:PAGE-21007/source_specs/0/actions/0, scenarios:SC-104/alternate_flows/0, scenarios:SC-104/alternate_flows/0/steps/0, scenarios:SC-104/main_flow/0, scenarios:SC-104/main_flow/1, scenarios:SC-104/main_flow/2, scenarios:SC-104/main_flow/3, scenarios:SC-104/postconditions/0, scenarios:SC-104/preconditions/0, sequences:SEQ-104/messages/0, sequences:SEQ-104/messages/1, sequences:SEQ-104/messages/2, sequences:SEQ-104/messages/3, sequences:SEQ-104/messages/4

验证：CHECK-AC-291-FIELDS

## 实施任务

未声明；请结合范围说明核对。
