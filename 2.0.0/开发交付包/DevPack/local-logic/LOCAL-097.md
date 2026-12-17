# LOCAL-097 从独立取数接口字典核对原引用

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [从独立取数接口字典核对原引用 · FUNC\-097](../features/FUNC-097.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-097

触发：有权人员在当前租户需要执行「从独立取数接口字典核对原引用」。

## 前置条件

- 有权维护业务字段的用户
- 智能培育系统按操作者和租户核对本方配置与操作。本操作无独立外部调用。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：[FIELD-130](../field-specs.md#FIELD-130)、[FIELD-131](../field-specs.md#FIELD-131)

## 处理步骤

### LOCAL-097-STEP-01

享有原权限的账号从「系统管理 → 基础配置 → 取数接口字典」查看有权接口。业务字段页不再重复提供字典维护，授权及既有配置连续。

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-097-STEP-02

业务字段的接口取数单选和多选继续引用原接口编号，显示本租户已授权的接口。字典配置迁移前后的已保存引用在刷新后可读，越权访问拒绝。

读取：无；写入：无

规则：GR-FIELDS

### LOCAL-097-STEP-03

独立取数接口字典按所属品牌管理，当前品牌授权管理员维护，取消共享条目与额外租户授权；明确其他品牌不迁移，旧无品牌条目按原 ID 归东风日产，已有字段引用不改。其他应用接入权限不变。

读取：FIELD-130, FIELD-131；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-097-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：数据、权限或当前使用范围已变化时提示核对，保留已保存事实。

涉及字段：无

验证：CHECK-AC-296-FIELDS, CHECK-AC-297-FIELDS, CHECK-AC-507-FIELDS

## 完成后的状态

- 在独立字典页核对原有接口和授权，业务字段沿编号连续引用。

## 字段定义

- [FIELD-130](../field-specs.md#FIELD-130)
- [FIELD-131](../field-specs.md#FIELD-131)

## 来源与验证

来源条目：acceptance:AC-296, acceptance:AC-297, acceptance:AC-507, features:FUNC-097, features:FUNC-097/boundary/business_rules/0, features:FUNC-097/boundary/exception_paths/0, pages:PAGE-21016, pages:PAGE-21016/fields/0, pages:PAGE-21016/fields/1, pages:PAGE-21016/source_specs/0/actions/0, scenarios:SC-105/alternate_flows/0, scenarios:SC-105/alternate_flows/0/steps/0, scenarios:SC-105/main_flow/0, scenarios:SC-105/main_flow/1, scenarios:SC-105/main_flow/2, scenarios:SC-105/main_flow/3, scenarios:SC-105/postconditions/0, scenarios:SC-105/preconditions/0, sequences:SEQ-105/messages/0, sequences:SEQ-105/messages/1, sequences:SEQ-105/messages/2, sequences:SEQ-105/messages/3, sequences:SEQ-105/messages/4

验证：CHECK-AC-296-FIELDS, CHECK-AC-297-FIELDS, CHECK-AC-507-FIELDS

## 实施任务

未声明；请结合范围说明核对。
