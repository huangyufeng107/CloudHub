# LOCAL-104 导出质检明细

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [导出质检明细 · FUNC\-104](../features/FUNC-104.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-104

触发：有权人员发起导出质检明细

## 前置条件

- 有权查看的租户管理员、超管或绑定坐席
- 智能培育系统负责本方资料、授权和可核对结果；供应商算法、媒体和生产接口不在本轮验证结论内。

## 必须遵守的全局规则

- [GR-QA](../global-logic.md#GR-QA)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-104-STEP-01

质检明细可分别导出当前筛选结果及质检明细。生成的 Excel 包含适用列和授权范围内的行，能与原通话明细对应。

读取：无；写入：无

规则：GR-QA

### LOCAL-104-STEP-02

越权、账号或租户切换后不交付原越权范围的 Excel。暂无匹配或文件暂不可生成时提示当前状态。

读取：无；写入：无

规则：GR-QA

## 分支与异常

### LOCAL-104-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：越权、账号或租户切换后不交付原越权范围的 Excel。暂无匹配或文件暂不可生成时提示当前状态。

涉及字段：无

验证：CHECK-AC-337-QA, CHECK-AC-338-QA

## 完成后的状态

- 质检明细可分别导出当前筛选结果及质检明细。生成的 Excel 包含适用列和授权范围内的行，能与原通话明细对应。；失败保留原有效数据并反馈可核对状态。
- 质检明细可分别导出当前筛选结果及质检明细。生成的 Excel 包含适用列和授权范围内的行，能与原通话明细对应。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-337, acceptance:AC-338, features:FUNC-104, features:FUNC-104/boundary/business_rules/0, features:FUNC-104/boundary/business_rules/1, features:FUNC-104/boundary/exception_paths/0, pages:PAGE-21019/source_specs/0/actions/2

验证：CHECK-AC-337-QA, CHECK-AC-338-QA

## 实施任务

未声明；请结合范围说明核对。
