# LOCAL-008 设置天网接入适用业务分类

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [设置天网接入适用业务分类 · FUNC\-008](../features/FUNC-008.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-008

触发：双方线下商定天网传入字段后，为当前接入设定适用业务分类

## 前置条件

- 业务配置人员
- 业务配置人员在智能培育系统内保存接入配置所用的业务分类。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-008-STEP-01

使用真实分类目录的一级、二级路径

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-008-STEP-02

按二级分类识别适用规则及可配置范围

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-008-STEP-03

分类名称或标识与导入字段和来件入口一致

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-008-STEP-04

按二级分类定位共用导入配置及可选分配规则

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-008-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-018-INTAKE

## 完成后的状态

- 按当前租户的分类目录选定二级业务分类，显示完整路径。同一分类支持多套分配规则，共用分类的导入字段。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-018, features:FUNC-008, features:FUNC-008/boundary/business_rules/0, features:FUNC-008/boundary/business_rules/1, pages:PAGE-2204/source_specs/0/actions/0, scenarios:SC-008/main_flow/0, scenarios:SC-008/main_flow/1, scenarios:SC-008/main_flow/2, scenarios:SC-008/postconditions/0, scenarios:SC-008/preconditions/0, sequences:SEQ-008/messages/0, sequences:SEQ-008/messages/1, sequences:SEQ-008/messages/2

验证：CHECK-AC-018-INTAKE

## 实施任务

未声明；请结合范围说明核对。
