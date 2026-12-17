# LOCAL-029 确定本轮企微承接路径

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [确定本轮企微承接路径 · FUNC\-029](../features/FUNC-029.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-029

触发：进入企微培育轮次，需依据本任务紧邻上一轮及当前承接资格确定办理路径

## 前置条件

- 智能培育系统
- 智能培育系统确定办理路径及待办状态。管理员实际提交承接人由 FUNC-040 保存。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-029-STEP-01

首个实际培育步骤为企微或紧邻上一轮为 AI 外呼时登记待指定。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-029-STEP-02

紧邻人工或预外呼且实际承接者具备资格时交该坐席核验好友。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-029-STEP-03

紧邻企微且原坐席资格及账号有效时沿用该坐席，本次仍使用当前轮回访编号。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-029-STEP-04

原应承接的坐席资格或企微账号不满足时保留原任务、原轮次并登记待改派。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-029-STEP-05

指派或改派时重新核对本租户同轮的坐席有效资格及企微账号。原需核验好友的分支在新承接者生效后按其账号核验。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-029-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-127 应承接坐席无有效企微账号或不可承接时，在「分配审核」登记企微待改派。由本租户管理员选择具备资格且已关联有效企微账号的本租户坐席，原需查询好友的分支按新承接坐席账号查询。

涉及字段：无

验证：CHECK-AC-124-QUEUE, CHECK-AC-125-QUEUE, CHECK-AC-126-QUEUE, CHECK-AC-127-QUEUE

## 完成后的状态

- 按首个实际培育步骤或紧邻上一轮的事实确定企微承接路径。符合接续条件时沿用原坐席，需人工选择时登记待指定或待改派。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-124, acceptance:AC-125, acceptance:AC-126, acceptance:AC-127, features:FUNC-029, features:FUNC-029/boundary/business_rules/0, features:FUNC-029/boundary/business_rules/1, features:FUNC-029/boundary/business_rules/2, features:FUNC-029/boundary/exception_paths/0

验证：CHECK-AC-124-QUEUE, CHECK-AC-125-QUEUE, CHECK-AC-126-QUEUE, CHECK-AC-127-QUEUE

## 实施任务

未声明；请结合范围说明核对。
