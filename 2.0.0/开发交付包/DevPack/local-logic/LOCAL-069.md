# LOCAL-069 登记本次明确失败的流水

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [登记本次明确失败的流水 · FUNC\-069](../features/FUNC-069.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-069

触发：导入、分配或下发达到明确失败结果

## 前置条件

- 智能培育系统
- 智能培育系统按角色及租户范围保存或核对可追溯的业务事实。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-069-STEP-01

记录失败类型、原因、时间，以及可取得的原批次、本地线索编码、任务 ID、请求和文件行号。未取得的关联保持空缺。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-069-STEP-02

同一失败事件重送返回原流水。同一下发请求重试后再次明确失败时生成新流水并关联原请求。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-069-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：全部文件行校验失败时可逐行登记，无有效导入则不建空批次。

涉及字段：无

验证：CHECK-AC-277-INTAKE, CHECK-AC-278-INTAKE, CHECK-AC-279-INTAKE

### LOCAL-069-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：等待或未知结果在首次明确失败之后才登记流水。

涉及字段：无

验证：CHECK-AC-277-INTAKE, CHECK-AC-278-INTAKE, CHECK-AC-279-INTAKE

## 完成后的状态

- 按每次明确发生的导入、分配或下发失败登记独立流水，保留原业务关联并对同一失败事件幂等。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-277, acceptance:AC-278, acceptance:AC-279, features:FUNC-069, features:FUNC-069/boundary/business_rules/0, features:FUNC-069/boundary/business_rules/1, features:FUNC-069/boundary/exception_paths/0, features:FUNC-069/boundary/exception_paths/1, scenarios:SC-097/alternate_flows/0, scenarios:SC-097/alternate_flows/0/steps/0, scenarios:SC-097/alternate_flows/1, scenarios:SC-097/alternate_flows/1/steps/0, scenarios:SC-097/alternate_flows/2, scenarios:SC-097/alternate_flows/2/steps/0, scenarios:SC-097/main_flow/0, scenarios:SC-097/main_flow/1, scenarios:SC-097/main_flow/2, scenarios:SC-097/main_flow/3, scenarios:SC-097/postconditions/0, scenarios:SC-097/preconditions/0, sequences:SEQ-078/messages/0, sequences:SEQ-078/messages/1, sequences:SEQ-078/messages/2, sequences:SEQ-078/messages/3, sequences:SEQ-078/messages/4, sequences:SEQ-078/messages/5, sequences:SEQ-078/messages/6

验证：CHECK-AC-277-INTAKE, CHECK-AC-278-INTAKE, CHECK-AC-279-INTAKE

## 实施任务

未声明；请结合范围说明核对。
