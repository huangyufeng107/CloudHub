# LOCAL-READ-CUSTOMER 沿原规则展示档案业务汇总及来源

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [弹窗查询接口数据并保存本次通话信息 · FUNC\-030](../features/FUNC-030.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-030

触发：有权人员打开客户档案及对应通话详情

## 前置条件

- 当前账号、企业/租户/对象和处理阶段有对应权限；输入来自本局部声明的当前对象。
- 沿当前已确认范围执行；不借原型或历史ID扩张权限。

## 必须遵守的全局规则

- [BR-024](../global-logic.md#BR-024)
- [BR-037](../global-logic.md#BR-037)
- [BR-042](../global-logic.md#BR-042)

## 输入与输出

输入：[FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)、[FIELD-SAVED-BUSINESS-SNAPSHOT](../field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)、[FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE)、[FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)、[FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)、[FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)

输出：

## 处理步骤

### LOCAL-READ-CUSTOMER-STEP-1

沿原档案权限与归并机制定位实际已保存记录 从已保存快照的series字段读取当时对象或数组，按当时模式显示每项名称/编码；不引用当前字段库重解释历史。

读取：FIELD-CALL-CONTEXT, FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-SERIES-SELECTION；写入：无

规则：BR-024, BR-037, BR-042

### LOCAL-READ-CUSTOMER-STEP-2

显示接口车系当时来源；原门店文本沿普通字段汇总，可进入原通话详情追溯

读取：FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-PLANNED-STORE, FIELD-OTHER-BUSINESS-VALUES, FIELD-CATEGORY-ARCHIVE；写入：无

规则：BR-024, BR-037, BR-042

## 分支与异常

### LOCAL-READ-CUSTOMER-BRANCH-1

条件：本次文本为空或不同通次含不同字段

结果：不新增空文本清除汇总或跨通配对逻辑，不把新车系和旧门店构造新一组意向

涉及字段：FIELD-SAVED-BUSINESS-SNAPSHOT, FIELD-PLANNED-STORE

验证：CHECK-138, CHECK-HISTORY-ISOLATION

### LOCAL-READ-CUSTOMER-BRANCH-2

条件：只存在归档库存但没有实际记录

结果：不凭库存创建历史候选或扩大查看范围

涉及字段：FIELD-CALL-CONTEXT, FIELD-CATEGORY-ARCHIVE

验证：CHECK-148, CHECK-150

## 完成后的状态

- 仅本次动作的合法结果生效；取消或核对/保存异常保留原对象与输入，不宣称成功。

## 字段定义

- [FIELD-CALL-CONTEXT](../field-specs.md#FIELD-CALL-CONTEXT)
- [FIELD-CATEGORY-ARCHIVE](../field-specs.md#FIELD-CATEGORY-ARCHIVE)
- [FIELD-OTHER-BUSINESS-VALUES](../field-specs.md#FIELD-OTHER-BUSINESS-VALUES)
- [FIELD-PLANNED-STORE](../field-specs.md#FIELD-PLANNED-STORE)
- [FIELD-SAVED-BUSINESS-SNAPSHOT](../field-specs.md#FIELD-SAVED-BUSINESS-SNAPSHOT)
- [FIELD-SERIES-SELECTION](../field-specs.md#FIELD-SERIES-SELECTION)

## 来源与验证

来源条目：acceptance:AC-138, acceptance:AC-148, acceptance:AC-150, acceptance:AC-152, acceptance:AC-155, decisions:DEC-PRODUCT-CURRENT-184, features:FUNC-030, features:FUNC-030/boundary/business_rules/0, features:FUNC-030/boundary/business_rules/1, features:FUNC-030/boundary/business_rules/10, features:FUNC-030/boundary/business_rules/11, features:FUNC-030/boundary/business_rules/2, features:FUNC-030/boundary/business_rules/3, features:FUNC-030/boundary/business_rules/4, features:FUNC-030/boundary/business_rules/5, features:FUNC-030/boundary/business_rules/6, features:FUNC-030/boundary/business_rules/7, features:FUNC-030/boundary/business_rules/8, features:FUNC-030/boundary/business_rules/9, features:FUNC-030/boundary/exception_paths/0, features:FUNC-030/boundary/exception_paths/1, features:FUNC-030/boundary/exception_paths/2, features:FUNC-030/boundary/exception_paths/3, interfaces:API-018, pages:PAGE-007/fields/2, pages:PAGE-008/actions/1, pages:PAGE-008/fields/1, pages:PAGE-009/fields/0, pages:PAGE-009/fields/1, pages:PAGE-009/fields/3, pages:PAGE-010, pages:PAGE-010/fields/0, pages:PAGE-010/fields/1, pages:PAGE-010/fields/2, project_facts:CURRENT-FIELD-CATALOG/mappings/21, project_facts:CURRENT-FIELD-CATALOG/mappings/22, project_facts:CURRENT-FIELD-CATALOG/mappings/32, project_facts:CURRENT-FIELD-CATALOG/mappings/34, project_facts:CURRENT-FIELD-CATALOG/mappings/35, rules:BR-024, rules:BR-037, rules:BR-042, sections:SEC-SCOPE-184

验证：CHECK-138, CHECK-148, CHECK-150, CHECK-HISTORY-ISOLATION

## 实施任务

未声明；请结合范围说明核对。
