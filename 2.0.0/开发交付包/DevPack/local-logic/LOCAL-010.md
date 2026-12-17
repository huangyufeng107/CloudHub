# LOCAL-010 接收外部来件并复用原次处理状态

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [接收外部来件并复用原次处理状态 · FUNC\-010](../features/FUNC-010.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-010

触发：外部天网调用本系统提供的线索接收接口提交新来件或重送原次请求

## 前置条件

- 天网上游发起方
- 外部天网发起请求，智能培育系统提供 API-001 并登记来件或返回原次状态。S5 使用已确认的逻辑接口与模拟结果。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：[FIELD-CORE-01](../field-specs.md#FIELD-CORE-01)、[FIELD-CORE-02](../field-specs.md#FIELD-CORE-02)

## 处理步骤

### LOCAL-010-STEP-01

请求必传具体分配规则 ID

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-02

校验规则可用性、租户和品牌归属及二级分类一致性

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-03

登记实际规则和版本

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-04

同一请求重送保持已记录路径

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-05

外部来件以原接入元信息中的显式分配规则 ID 确定当前租户、分类、可用规则和版本，再读取该版本配置的外部字段名。规则 A 的 mobile 和规则 B 的 customerTel 可映射到同一手机号字段；清洗、培育等沿内标识和值处理，不用外部字段名选规则。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-06

已显式配置编码的字段只读取该编码；规则 A 只收到规则 B 的编码时不得串用，若缺的是必填项，沿原校验保留缺失原因且不建业务。同一来源重送原请求继续复用原结果。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-010-STEP-07

映射留空沿用旧规则或字段的历史默认名；仅有系统 ID 的新自定义字段以字段 ID 为缺省名。手工文件导入仍按分类列映射和选定规则处理，不依赖外部来件别名。原型模拟字段不是生产供应商契约。

读取：FIELD-CORE-01, FIELD-CORE-02；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-010-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-021 同租户、同来源应用、同请求标识的重送按原次返回处理中状态或完成结果，保留原请求的规则及版本。重送不会重新选规则或产生新的来件及下游任务。

涉及字段：无

验证：CHECK-AC-020-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-022-INTAKE, CHECK-AC-565-INTAKE, CHECK-AC-566-INTAKE, CHECK-AC-567-INTAKE

### LOCAL-010-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-022 新请求的分配规则 ID 缺失、不可用、越租户或与二级分类不符时返回明确原因，不发起路由。合法的新请求即使线索原键相同仍进入业务清洗。同手机号不同原键各有来件记录。

涉及字段：无

验证：CHECK-AC-020-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-022-INTAKE, CHECK-AC-565-INTAKE, CHECK-AC-566-INTAKE, CHECK-AC-567-INTAKE

### LOCAL-010-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：新请求的规则归属品牌不符时返回拒绝原因，不进入清洗。

涉及字段：无

验证：CHECK-AC-020-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-022-INTAKE, CHECK-AC-565-INTAKE, CHECK-AC-566-INTAKE, CHECK-AC-567-INTAKE

### LOCAL-010-BRANCH-04

条件：出现本项所述的异常、权限或判定问题

结果：已显式配置编码的字段只读取该编码；规则 A 只收到规则 B 的编码时不得串用，若缺的是必填项，沿原校验保留缺失原因且不建业务。同一来源重送原请求继续复用原结果。

涉及字段：无

验证：CHECK-AC-020-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-022-INTAKE, CHECK-AC-565-INTAKE, CHECK-AC-566-INTAKE, CHECK-AC-567-INTAKE

## 完成后的状态

- 接收获授权来源来件，先锁定指定规则版本再读取其字段映射，继续按原规则校验及去重。

## 字段定义

- [FIELD-CORE-01](../field-specs.md#FIELD-CORE-01)
- [FIELD-CORE-02](../field-specs.md#FIELD-CORE-02)

## 来源与验证

来源条目：acceptance:AC-020, acceptance:AC-021, acceptance:AC-022, acceptance:AC-565, acceptance:AC-566, acceptance:AC-567, features:FUNC-010, features:FUNC-010/boundary/business_rules/0, features:FUNC-010/boundary/business_rules/1, features:FUNC-010/boundary/business_rules/2, features:FUNC-010/boundary/business_rules/3, features:FUNC-010/boundary/exception_paths/0, features:FUNC-010/boundary/exception_paths/1, features:FUNC-010/boundary/exception_paths/2, features:FUNC-010/boundary/exception_paths/3

验证：CHECK-AC-020-INTAKE, CHECK-AC-021-INTAKE, CHECK-AC-022-INTAKE, CHECK-AC-565-INTAKE, CHECK-AC-566-INTAKE, CHECK-AC-567-INTAKE

## 实施任务

未声明；请结合范围说明核对。
