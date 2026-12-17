# LOCAL-095 确认导入有效基础字典项

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [确认导入有效基础字典项 · FUNC\-095](../features/FUNC-095.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-095

触发：有权人员在当前租户需要执行「确认导入有效基础字典项」。

## 前置条件

- 本租户管理员
- 智能培育系统按操作者和租户核对本方配置与操作。本操作无独立外部调用。

## 必须遵守的全局规则

- [GR-FIELDS](../global-logic.md#GR-FIELDS)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-095-STEP-01

适用类提供模板下载及上传逐行预览，支持 XLSX、UTF-8 CSV 和原 DCC XML XLS。确认仅处理通过校验的记录，按仅新增或新增并更新执行，返回成功和失败信息，并保留项编码。

读取：无；写入：无

规则：GR-FIELDS

## 分支与异常

### LOCAL-095-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：数据、权限或当前使用范围已变化时提示核对，保留已保存事实。

涉及字段：无

验证：CHECK-AC-294-FIELDS

## 完成后的状态

- 预览并按选择的规则导入通过核验的字典项。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-294, features:FUNC-095, features:FUNC-095/boundary/business_rules/0, features:FUNC-095/boundary/exception_paths/0, pages:PAGE-21007/source_specs/0/actions/4

验证：CHECK-AC-294-FIELDS

## 实施任务

未声明；请结合范围说明核对。
