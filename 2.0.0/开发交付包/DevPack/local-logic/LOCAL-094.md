# LOCAL-094 删除未被引用的基础字典项

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [删除未被引用的基础字典项 · FUNC\-094](../features/FUNC-094.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-094

触发：有权人员在当前租户需要执行「删除未被引用的基础字典项」。

## 前置条件

- 本租户管理员
- 智能培育系统按操作者和租户核对本方配置与操作。本操作无独立外部调用。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-094-STEP-01

有权租户管理员可修改启停状态和删除未引用项。已引用项删除拦截，失效操作范围或写入失败保留已保存数据；超管不显示新增、导入、启停及删除动作。

读取：无；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-094-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：数据、权限或当前使用范围已变化时提示核对，保留已保存事实。

涉及字段：无

验证：CHECK-AC-293-FIELDS

## 完成后的状态

- 删除前检查引用，存在引用时维持记录并提示。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-293, features:FUNC-094, features:FUNC-094/boundary/business_rules/0, features:FUNC-094/boundary/exception_paths/0, pages:PAGE-21007/source_specs/0/actions/3

验证：CHECK-AC-293-FIELDS

## 实施任务

未声明；请结合范围说明核对。
