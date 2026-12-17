# LOCAL-154 查询同线索任务回访历史

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询同线索任务回访历史 · FUNC\-154](../features/FUNC-154.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-154

触发：打开工作台回访记录

## 前置条件

- 本轮承接坐席或有权管理员
- 智能培育系统负责本操作的授权、编排、保存与展示；第三方算法/平台内部实现及正式协议不在本方原型证据范围。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-154-STEP-01

按同线索强身份（租户、品牌、业务分类、来源应用、原线索编码）归组任务，显示每个已完成培育任务ID及逐条正式回访；不以手机号合并不同业务线索。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-154-STEP-02

任务组按实际最近回访时间倒序，组内每次回访按实际回访时间倒序；缺失时间排最后。展示任务ID、轮次、实际外呼方式、时间、办理人、接触状态、回访结果、线索状态、意向等级及备注和当时自定义字段。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-154-STEP-03

当前任务未结束但已有正式回访时保留“当前任务”分组；只有草稿不当成回访。取消/撤回任务不冒充已完成任务，已有真实下发事实按实际状态保留。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-154-STEP-04

坐席仅看本人获授权任务；管理人员跨承接人查看需同时具备现有查看及分配页读取授权。历史办理人可与现承接人不同，按任务权限过滤，不删除真实历史作者。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-154-STEP-05

展示前、异步读取后及打开话单前复核账号/租户/对象，切换账号租户后旧缓存失效；无记录显示空态，缺失历史字段用当时快照名称/原值保留，不套用当前新字典改写。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-154-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-444 坐席仅看本人获授权任务；管理人员跨承接人查看需同时具备现有查看及分配页读取授权。历史办理人可与现承接人不同，按任务权限过滤，不删除真实历史作者。

涉及字段：无

验证：CHECK-AC-441-QUEUE, CHECK-AC-442-QUEUE, CHECK-AC-443-QUEUE, CHECK-AC-444-QUEUE, CHECK-AC-445-QUEUE

### LOCAL-154-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-445 展示前、异步读取后及打开话单前复核账号/租户/对象，切换账号租户后旧缓存失效；无记录显示空态，缺失历史字段用当时快照名称/原值保留，不套用当前新字典改写。

涉及字段：无

验证：CHECK-AC-441-QUEUE, CHECK-AC-442-QUEUE, CHECK-AC-443-QUEUE, CHECK-AC-444-QUEUE, CHECK-AC-445-QUEUE

## 完成后的状态

- 展示前、异步读取后及打开话单前复核账号/租户/对象，切换账号租户后旧缓存失效；无记录显示空态，缺失历史字段用当时快照名称/原值保留，不套用当前新字典改写。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-441, acceptance:AC-442, acceptance:AC-443, acceptance:AC-444, acceptance:AC-445, features:FUNC-154, features:FUNC-154/boundary/business_rules/0, features:FUNC-154/boundary/business_rules/1, features:FUNC-154/boundary/exception_paths/0, features:FUNC-154/boundary/exception_paths/1, pages:PAGE-2202/source_specs/0/actions/11, scenarios:SC-144/alternate_flows/0, scenarios:SC-144/alternate_flows/0/steps/0, scenarios:SC-144/main_flow/0, scenarios:SC-144/main_flow/1, scenarios:SC-144/main_flow/2, scenarios:SC-144/postconditions/0, scenarios:SC-144/preconditions/0, sequences:SEQ-144/messages/0, sequences:SEQ-144/messages/1, sequences:SEQ-144/messages/2, sequences:SEQ-144/messages/3

验证：CHECK-AC-441-QUEUE, CHECK-AC-442-QUEUE, CHECK-AC-443-QUEUE, CHECK-AC-444-QUEUE, CHECK-AC-445-QUEUE

## 实施任务

未声明；请结合范围说明核对。
