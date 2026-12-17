# LOCAL-070 查询并核对本租户失败流水

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查询并核对本租户失败流水 · FUNC\-070](../features/FUNC-070.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-070

触发：运营需要追溯明确失败

## 前置条件

- 本租户有失败日志查看权限的管理员
- 智能培育系统按本租户授权读取已登记的失败流水和现有原业务关联。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-070-STEP-01

通过导入批次的失败日志入口，按类型、流水号、批次、本地线索编码、任务 ID 或请求查询并分页。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-070-STEP-02

从查询结果打开原失败详情，核对原因、发生时间和已有业务关联。刷新沿用原流水。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-070-STEP-03

文件全部校验失败时，可直接从导入批次的失败日志入口查询原行流水。批次号仅在确有已保存关联时显示。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-070-STEP-04

批次「导入失败」列有失败时可点击数量，按当前批次打开失败名单，零条不提供跳转。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-070-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权查询被拒绝。缺少已核实的原业务标识时不拼造关联。

涉及字段：无

验证：CHECK-AC-278-INTAKE, CHECK-AC-279-INTAKE, CHECK-AC-280-INTAKE

## 完成后的状态

- 本租户有权管理员按已有业务标识查询并分页核对失败流水，打开该次失败详情并追溯现有原业务关系。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-278, acceptance:AC-279, acceptance:AC-280, features:FUNC-070, features:FUNC-070/boundary/business_rules/0, features:FUNC-070/boundary/business_rules/1, features:FUNC-070/boundary/exception_paths/0, pages:PAGE-2204/source_specs/1/actions/0

验证：CHECK-AC-278-INTAKE, CHECK-AC-279-INTAKE, CHECK-AC-280-INTAKE

## 实施任务

未声明；请结合范围说明核对。
