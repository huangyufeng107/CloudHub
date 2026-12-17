# LOCAL-037 智能填充当前回访表单的空白字段

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [智能填充当前回访表单的空白字段 · FUNC\-037](../features/FUNC-037.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-037

触发：当前通话已接通，坐席点击回访表单的「智能填单」

## 前置条件

- 有权办理当前培育任务的承接坐席
- 智能培育系统负责触发检查、按填单关联提交当次通话、应用可用返回值及页面反馈。外部智能体负责生成候选字段值。API-013 按 G2 使用逻辑接口和模拟结果。

## 必须遵守的全局规则

- [GR-FILL](../global-logic.md#GR-FILL)

## 输入与输出

输入：

输出：[FIELD-037](../field-specs.md#FIELD-037)、[FIELD-038](../field-specs.md#FIELD-038)、[FIELD-039](../field-specs.md#FIELD-039)、[FIELD-040](../field-specs.md#FIELD-040)

## 处理步骤

### LOCAL-037-STEP-01

在当次通话已接通时接收坐席发起

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-02

使用本租户的智能填单专用智能体 ID 提交当次通话记录

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-03

接收候选字段值，仅填充当前回访表单返回时仍为空的字段

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-04

当前表单有效接触状态为已接通/正常接通时填单可用；仅旧无字段表单回退电话接通/话后状态。收到本次响应后复核用户、租户、同次呼叫、任务、轮次与有效绑定，只补仍为空的可填字段，保留 0、已选多选及等待期间手工输入。换任务／轮次、旧响应、未接通、未配置、超时或返回不可用不覆盖表单，可继续人工。

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-05

智能填单只补当前可填且仍空字段，并排除接触状态；按钮和提示以当前表单有效接通选项实时联动。旧表单无接触状态字段时才回退电话接通状态，不让旧电话字段阻断已选择的有效表单。

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-06

当前表单有接触状态字段时，以当前有效选项为准：选择已接通/正常接通后联动启用智能填单，未选、非接通或选项失效时禁用并说明原因。仅旧无该字段表单回退当前电话的接通/话后状态。点击后使用智能体关联的百炼接口引用提交可用的本次业务材料；返回只补仍空字段并排除接触状态，已有值保留，失败可继续人工办理。

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-07

发起与返回均核对当前账号、租户、任务、轮次、表单接触状态来源和所选值、原次请求及准确接口引用/版本；只补仍为空的可填字段，保留0、已选多选和等待期间手输。切换对象/接触状态、旧响应、关联失效、超时或不可用结果不覆盖表单。

读取：无；写入：无

规则：GR-FILL

### LOCAL-037-STEP-08

同轮保留智能填单建议、超时/失败及请求依据；正式提交后仅最近有效建议待审核。管理员、超管在授权租户对照建议和最终提交，经确认通过或驳回（原因必填），记录操作者和时间，不改写回访或阻塞培育。四条模拟记录仅供演示。

读取：FIELD-037, FIELD-038, FIELD-039, FIELD-040；写入：无

规则：GR-FILL

## 分支与异常

### LOCAL-037-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：通话未接通时按钮无法发起调用。

涉及字段：无

验证：CHECK-AC-227-FILL, CHECK-AC-288-FILL, CHECK-AC-459-FILL, CHECK-AC-533-FILL

### LOCAL-037-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：智能填单关联未配置时直接显示缺省值，人工可继续办理。

涉及字段：无

验证：CHECK-AC-227-FILL, CHECK-AC-288-FILL, CHECK-AC-459-FILL, CHECK-AC-533-FILL

### LOCAL-037-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：智能体调用超时或结果不可用时显示缺省值，人工可继续填写并提交。

涉及字段：无

验证：CHECK-AC-227-FILL, CHECK-AC-288-FILL, CHECK-AC-459-FILL, CHECK-AC-533-FILL

## 完成后的状态

- 接通后的智能填单使用本租户启用的关联，返回时只补本次同轮仍为空的可填字段。

## 字段定义

- [FIELD-037](../field-specs.md#FIELD-037)
- [FIELD-038](../field-specs.md#FIELD-038)
- [FIELD-039](../field-specs.md#FIELD-039)
- [FIELD-040](../field-specs.md#FIELD-040)

## 来源与验证

来源条目：acceptance:AC-227, acceptance:AC-288, acceptance:AC-459, acceptance:AC-533, features:FUNC-037, features:FUNC-037/boundary/business_rules/0, features:FUNC-037/boundary/business_rules/1, features:FUNC-037/boundary/business_rules/2, features:FUNC-037/boundary/business_rules/3, features:FUNC-037/boundary/business_rules/4, features:FUNC-037/boundary/exception_paths/0, features:FUNC-037/boundary/exception_paths/1, features:FUNC-037/boundary/exception_paths/2, interfaces:API-013/request_fields/0, interfaces:API-013/request_fields/1, interfaces:API-013/request_fields/2, interfaces:API-013/response_fields/0, pages:PAGE-2202/source_specs/0/actions/2, scenarios:SC-036/alternate_flows/0, scenarios:SC-036/alternate_flows/0/steps/0, scenarios:SC-036/alternate_flows/1, scenarios:SC-036/alternate_flows/1/steps/0, scenarios:SC-036/alternate_flows/2, scenarios:SC-036/alternate_flows/2/steps/0, scenarios:SC-036/alternate_flows/3, scenarios:SC-036/alternate_flows/3/steps/0, scenarios:SC-036/main_flow/0, scenarios:SC-036/main_flow/1, scenarios:SC-036/main_flow/2, scenarios:SC-036/main_flow/3, scenarios:SC-036/main_flow/4, scenarios:SC-036/main_flow/5, scenarios:SC-036/main_flow/6, scenarios:SC-036/postconditions/0, scenarios:SC-036/preconditions/0, sequences:SEQ-036/messages/0, sequences:SEQ-036/messages/1, sequences:SEQ-036/messages/10, sequences:SEQ-036/messages/11, sequences:SEQ-036/messages/2, sequences:SEQ-036/messages/3, sequences:SEQ-036/messages/4, sequences:SEQ-036/messages/5, sequences:SEQ-036/messages/6, sequences:SEQ-036/messages/7, sequences:SEQ-036/messages/8, sequences:SEQ-036/messages/9

验证：CHECK-AC-227-FILL, CHECK-AC-288-FILL, CHECK-AC-459-FILL, CHECK-AC-533-FILL

## 实施任务

未声明；请结合范围说明核对。
