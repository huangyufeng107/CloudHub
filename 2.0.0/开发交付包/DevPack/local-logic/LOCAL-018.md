# LOCAL-018 登记培育任务结束

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [登记培育任务结束 · FUNC\-018](../features/FUNC-018.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-018

触发：实际轮次完成后无有效下发或续培去向，命中培育结束，或下发、转冷取得可核对的结束依据。

## 前置条件

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-018-STEP-01

本轮下发判断未命中，并且没有后续策略组，或者后续普通规则及兜底均无继续去向时，记录任务结束。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-018-STEP-02

普通策略或本组兜底获选培育结束时，记录结案。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-018-STEP-03

结束时保留业务轮次、条件事实、已执行路径及绑定版本。已下发或转冷成功时按原结果保留相应结束依据。

读取：无；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-018-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：下发命中停止续培；零门店登记下发待确认。一笔人工待办、提交申请或发送记录不能替代该路径要求的收口凭据。

涉及字段：无

验证：CHECK-AC-110-QUEUE

### LOCAL-018-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：绑定下发模板尚待处理或下发结果未知时，继续保存原轮和关联事实。

涉及字段：无

验证：CHECK-AC-110-QUEUE

## 完成后的状态

- 以已核实的结束依据登记原任务结束原因、原轮次及实际办理凭据。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-110, features:FUNC-018, features:FUNC-018/boundary/business_rules/0, features:FUNC-018/boundary/business_rules/1, features:FUNC-018/boundary/business_rules/2, features:FUNC-018/boundary/exception_paths/0, features:FUNC-018/boundary/exception_paths/1, scenarios:SC-024/alternate_flows/0, scenarios:SC-024/alternate_flows/0/steps/0, scenarios:SC-024/main_flow/0, scenarios:SC-024/main_flow/1, scenarios:SC-024/main_flow/2, scenarios:SC-024/postconditions/0, scenarios:SC-024/preconditions/0, sequences:SEQ-024/messages/0, sequences:SEQ-024/messages/1, sequences:SEQ-024/messages/2, sequences:SEQ-024/messages/3

验证：CHECK-AC-110-QUEUE

## 实施任务

未声明；请结合范围说明核对。
