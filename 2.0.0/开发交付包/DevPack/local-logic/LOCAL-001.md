# LOCAL-001 展示智能培育系统授权入口

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [展示智能培育系统授权入口 · FUNC\-001](../features/FUNC-001.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-001

触发：进入智能培育系统并准备办理业务

## 前置条件

- 获授权的业务人员
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-AUTH](../global-logic.md#GR-AUTH)

## 输入与输出

输入：

输出：[FIELD-256](../field-specs.md#FIELD-256)、[FIELD-257](../field-specs.md#FIELD-257)、[FIELD-258](../field-specs.md#FIELD-258)、[FIELD-259](../field-specs.md#FIELD-259)

## 处理步骤

### LOCAL-001-STEP-01

按角色和租户呈现五组主入口

读取：无；写入：无

规则：GR-AUTH

### LOCAL-001-STEP-02

培育中心标识外部天网来源及三类规则入口

读取：无；写入：无

规则：GR-AUTH

### LOCAL-001-STEP-03

工作台定位培育任务与坐席指派，系统设置按权限定位智能体关联及应用接入

读取：无；写入：无

规则：GR-AUTH

### LOCAL-001-STEP-04

允许的角色从系统管理的应用接入进入本系统依赖或外部应用。从导入批次进入已授权的接收记录和失败日志。

读取：无；写入：无

规则：GR-AUTH

### LOCAL-001-STEP-05

从「坐席工作台 → 培育作业」访问坐席作业、分配审核、下发审核及通话成效的对应授权入口；分配只做指派／改派。三类通话记录在呼叫中心通话记录下，AI 通话、线索、计费统计仅在报表中心 AI 外呼报表下。

读取：无；写入：无

规则：GR-AUTH

### LOCAL-001-STEP-06

系统管理的接入配置二级菜单为应用接入、智能体关联、云呼叫账号。应用接入包含外部依赖和外部接入两个页签；云呼叫账号沿用现有功能，不因菜单重组复制账号维护。

读取：FIELD-256, FIELD-257, FIELD-258, FIELD-259；写入：无

规则：GR-AUTH

## 分支与异常

### LOCAL-001-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-002 本版菜单及演示数据排除留资未满、三无忧。「坐席工作台 → 培育作业 → 分配审核」办理指派。下发审核开关在下发模板维护，开启后的待下发由负责坐席办理。

涉及字段：无

验证：CHECK-AC-001-AUTH, CHECK-AC-002-AUTH, CHECK-AC-282-AUTH, CHECK-AC-370-AUTH

## 完成后的状态

- 按角色、租户与最终菜单路径展示培育作业、配置、通话记录及报表入口。

## 字段定义

- [FIELD-256](../field-specs.md#FIELD-256)
- [FIELD-257](../field-specs.md#FIELD-257)
- [FIELD-258](../field-specs.md#FIELD-258)
- [FIELD-259](../field-specs.md#FIELD-259)

## 来源与验证

来源条目：acceptance:AC-001, acceptance:AC-002, acceptance:AC-282, acceptance:AC-370, features:FUNC-001, features:FUNC-001/boundary/business_rules/0, features:FUNC-001/boundary/business_rules/1, features:FUNC-001/boundary/exception_paths/0, pages:PAGE-WORKSPACE, pages:PAGE-WORKSPACE/fields/0, pages:PAGE-WORKSPACE/fields/1, pages:PAGE-WORKSPACE/fields/2, pages:PAGE-WORKSPACE/fields/3, pages:PAGE-WORKSPACE/source_specs/0/actions/0, scenarios:SC-001/alternate_flows/0, scenarios:SC-001/alternate_flows/0/steps/0, scenarios:SC-001/main_flow/0, scenarios:SC-001/main_flow/1, scenarios:SC-001/main_flow/2, scenarios:SC-001/main_flow/3, scenarios:SC-001/postconditions/0, scenarios:SC-001/preconditions/0, sequences:SEQ-001/messages/0, sequences:SEQ-001/messages/1, sequences:SEQ-001/messages/2, sequences:SEQ-001/messages/3, sequences:SEQ-001/messages/4

验证：CHECK-AC-001-AUTH, CHECK-AC-002-AUTH, CHECK-AC-282-AUTH, CHECK-AC-370-AUTH

## 实施任务

未声明；请结合范围说明核对。
