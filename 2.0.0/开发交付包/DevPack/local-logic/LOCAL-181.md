# LOCAL-181 保存分配规则业务编码

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [保存分配规则业务编码 · FUNC\-181](../features/FUNC-181.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-181

触发：在规则列表的业务编码配置弹窗确认保存

## 前置条件

- 有权限的管理员或授权超管
- 本系统处理字段展示、校验和规则版本；不执行供应商对接。

## 必须遵守的全局规则

- [GR-RULES](../global-logic.md#GR-RULES)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-181-STEP-01

有权限的配置人员从分配规则列表每行打开「业务编码配置」，看到该规则、二级分类、版本与适用导入字段；每个字段一行输入外部报文字段名。弹窗沿现有配置样式，表头和输入起始线对齐，输入统一等高，宽窄窗口不横向溢出，保存、取消可用。

读取：无；写入：无

规则：GR-RULES

### LOCAL-181-STEP-02

保存前核对当前租户、分类、配置权和原规则版本。同一规则内两个字段的实际读取编码不可相同（含留空的默认编码）；不同规则可重复使用同一编码。冲突、已变更版本及越权不保存，保留可继续编辑的输入。取消不保存。

读取：无；写入：无

规则：GR-RULES

### LOCAL-181-STEP-03

保存有变化的配置形成当前规则新版本，并按原状态继续启用、停用或草稿；未改无须新版本。重开回显当前映射，只影响其后新接入来件。既有来件、任务、规则旧版本和字段快照不迁移、不回填、不重绑。

读取：无；写入：无

规则：GR-RULES

## 分支与异常

### LOCAL-181-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：保存前核对当前租户、分类、配置权和原规则版本。同一规则内两个字段的实际读取编码不可相同（含留空的默认编码）；不同规则可重复使用同一编码。冲突、已变更版本及越权不保存，保留可继续编辑的输入。取消不保存。

涉及字段：无

验证：CHECK-AC-562-RULES, CHECK-AC-563-RULES, CHECK-AC-564-RULES

## 完成后的状态

- 只在有权限的当前规则保存外部编码；有变化才形成新版本，重开可回显，旧历史不改。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-562, acceptance:AC-563, acceptance:AC-564, features:FUNC-181, features:FUNC-181/boundary/business_rules/0, features:FUNC-181/boundary/business_rules/1, features:FUNC-181/boundary/exception_paths/0, pages:PAGE-21011/source_specs/0/actions/9, scenarios:SC-163/alternate_flows/0, scenarios:SC-163/alternate_flows/0/steps/0, scenarios:SC-163/alternate_flows/1, scenarios:SC-163/alternate_flows/1/steps/0, scenarios:SC-163/alternate_flows/2, scenarios:SC-163/alternate_flows/2/steps/0, scenarios:SC-163/main_flow/0, scenarios:SC-163/main_flow/1, scenarios:SC-163/main_flow/2, scenarios:SC-163/main_flow/3, scenarios:SC-163/main_flow/4, scenarios:SC-163/postconditions/0, scenarios:SC-163/postconditions/1, scenarios:SC-163/preconditions/0, sequences:SEQ-163/messages/0, sequences:SEQ-163/messages/1, sequences:SEQ-163/messages/2, sequences:SEQ-163/messages/3, sequences:SEQ-163/messages/4, sequences:SEQ-163/messages/5, sequences:SEQ-163/messages/6, sequences:SEQ-163/messages/7, sequences:SEQ-163/messages/8

验证：CHECK-AC-562-RULES, CHECK-AC-563-RULES, CHECK-AC-564-RULES

## 实施任务

未声明；请结合范围说明核对。
