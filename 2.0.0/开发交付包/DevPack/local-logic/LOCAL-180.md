# LOCAL-180 删除已下载的导入失败日志

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [删除已下载的导入失败日志 · FUNC\-180](../features/FUNC-180.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-180

触发：管理员在明细下载 CSV 后确认删除。

## 前置条件

- 本租户有失败日志查看权限的管理员
- 智能培育系统按本租户授权读取已登记的失败流水和现有原业务关联。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-180-STEP-01

有权管理员下载失败明细后，确认移除单条导入失败日志。批次统计、成功客户和任务不变。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-180-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权查询被拒绝。缺少已核实的原业务标识时不拼造关联。

涉及字段：无

验证：CHECK-AC-527-INTAKE

## 完成后的状态

- 有权管理员下载失败明细后，确认移除单条导入失败日志。批次统计、成功客户和任务不变。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-527, features:FUNC-180, features:FUNC-180/boundary/business_rules/0, features:FUNC-180/boundary/exception_paths/0, pages:PAGE-2204/source_specs/1/actions/1

验证：CHECK-AC-527-INTAKE

## 实施任务

未声明；请结合范围说明核对。
