# LOCAL-090 继续本人已存在的原通话

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [继续本人已存在的原通话 · FUNC\-090](../features/FUNC-090.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-090

触发：有权人员在当前租户需要执行「继续本人已存在的原通话」。

## 前置条件

- 本轮承接坐席
- 智能培育系统按操作者和租户核对本方配置与操作。本操作无独立外部调用。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-067](../field-specs.md#FIELD-067)、[FIELD-068](../field-specs.md#FIELD-068)

## 处理步骤

### LOCAL-090-STEP-01

已存在的未办结旧通话，可从电话栏进入本租户本人的通话成效回到原会话和草稿。接续前核对当前坐席、租户和原通话，不能借此发起无任务外呼或打开他人通话。

读取：FIELD-067, FIELD-068；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-090-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：数据、权限或当前使用范围已变化时提示核对，保留已保存事实。

涉及字段：无

验证：CHECK-AC-290-QUEUE

## 完成后的状态

- 从通话成效续办仍在本人当前租户的原电话会话。

## 字段定义

- [FIELD-067](../field-specs.md#FIELD-067)
- [FIELD-068](../field-specs.md#FIELD-068)

## 来源与验证

来源条目：acceptance:AC-290, features:FUNC-090, features:FUNC-090/boundary/business_rules/0, features:FUNC-090/boundary/exception_paths/0, pages:PAGE-21005, pages:PAGE-21005/fields/0, pages:PAGE-21005/fields/1, pages:PAGE-21005/source_specs/0/actions/0

验证：CHECK-AC-290-QUEUE

## 实施任务

未声明；请结合范围说明核对。
