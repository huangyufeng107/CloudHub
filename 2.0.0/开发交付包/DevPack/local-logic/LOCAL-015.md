# LOCAL-015 创建并绑定培育任务

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [创建并绑定培育任务 · FUNC\-015](../features/FUNC-015.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-015

触发：来件匹配培育模板且需要培育

## 前置条件

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

## 必须遵守的全局规则

- [GR-QUEUE](../global-logic.md#GR-QUEUE)

## 输入与输出

输入：

输出：[FIELD-172](../field-specs.md#FIELD-172)、[FIELD-173](../field-specs.md#FIELD-173)、[FIELD-174](../field-specs.md#FIELD-174)、[FIELD-175](../field-specs.md#FIELD-175)、[FIELD-176](../field-specs.md#FIELD-176)、[FIELD-177](../field-specs.md#FIELD-177)、[FIELD-178](../field-specs.md#FIELD-178)、[FIELD-179](../field-specs.md#FIELD-179)、[FIELD-180](../field-specs.md#FIELD-180)、[FIELD-181](../field-specs.md#FIELD-181)、[FIELD-182](../field-specs.md#FIELD-182)、[FIELD-183](../field-specs.md#FIELD-183)、[FIELD-184](../field-specs.md#FIELD-184)、[FIELD-185](../field-specs.md#FIELD-185)、[FIELD-186](../field-specs.md#FIELD-186)、[FIELD-187](../field-specs.md#FIELD-187)、[FIELD-188](../field-specs.md#FIELD-188)、[FIELD-189](../field-specs.md#FIELD-189)、[FIELD-190](../field-specs.md#FIELD-190)、[FIELD-191](../field-specs.md#FIELD-191)、[FIELD-192](../field-specs.md#FIELD-192)、[FIELD-193](../field-specs.md#FIELD-193)、[FIELD-194](../field-specs.md#FIELD-194)、[FIELD-195](../field-specs.md#FIELD-195)、[FIELD-196](../field-specs.md#FIELD-196)、[FIELD-197](../field-specs.md#FIELD-197)、[FIELD-198](../field-specs.md#FIELD-198)、[FIELD-199](../field-specs.md#FIELD-199)、[FIELD-200](../field-specs.md#FIELD-200)

## 处理步骤

### LOCAL-015-STEP-01

保留传入线索编码与相同的本地线索编码、来源应用及任务关联。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-015-STEP-02

先建任务并固定版本。树形模板由接入层普通规则或接入兜底处理，获选培育时开启首轮。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-015-STEP-03

同一任务的首轮及续轮有各自轮次标识，并保留实际策略路径。

读取：无；写入：无

规则：GR-QUEUE

### LOCAL-015-STEP-04

首笔窗口任务为本规则稳定 ID 下后续符合条件来件的关联依据。

读取：FIELD-172, FIELD-173, FIELD-174, FIELD-175, FIELD-176, FIELD-177, FIELD-178, FIELD-179, FIELD-180, FIELD-181, FIELD-182, FIELD-183, FIELD-184, FIELD-185, FIELD-186, FIELD-187, FIELD-188, FIELD-189, FIELD-190, FIELD-191, FIELD-192, FIELD-193, FIELD-194, FIELD-195, FIELD-196, FIELD-197, FIELD-198, FIELD-199, FIELD-200；写入：无

规则：GR-QUEUE

## 分支与异常

### LOCAL-015-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。

涉及字段：无

验证：CHECK-AC-104-QUEUE, CHECK-AC-106-QUEUE

## 完成后的状态

- 为清洗后确定需要新建培育任务的来件创建任务，固定实际分配、培育和适用下发模板版本，建立原生线索关系并交接入层判定。

## 字段定义

- [FIELD-172](../field-specs.md#FIELD-172)
- [FIELD-173](../field-specs.md#FIELD-173)
- [FIELD-174](../field-specs.md#FIELD-174)
- [FIELD-175](../field-specs.md#FIELD-175)
- [FIELD-176](../field-specs.md#FIELD-176)
- [FIELD-177](../field-specs.md#FIELD-177)
- [FIELD-178](../field-specs.md#FIELD-178)
- [FIELD-179](../field-specs.md#FIELD-179)
- [FIELD-180](../field-specs.md#FIELD-180)
- [FIELD-181](../field-specs.md#FIELD-181)
- [FIELD-182](../field-specs.md#FIELD-182)
- [FIELD-183](../field-specs.md#FIELD-183)
- [FIELD-184](../field-specs.md#FIELD-184)
- [FIELD-185](../field-specs.md#FIELD-185)
- [FIELD-186](../field-specs.md#FIELD-186)
- [FIELD-187](../field-specs.md#FIELD-187)
- [FIELD-188](../field-specs.md#FIELD-188)
- [FIELD-189](../field-specs.md#FIELD-189)
- [FIELD-190](../field-specs.md#FIELD-190)
- [FIELD-191](../field-specs.md#FIELD-191)
- [FIELD-192](../field-specs.md#FIELD-192)
- [FIELD-193](../field-specs.md#FIELD-193)
- [FIELD-194](../field-specs.md#FIELD-194)
- [FIELD-195](../field-specs.md#FIELD-195)
- [FIELD-196](../field-specs.md#FIELD-196)
- [FIELD-197](../field-specs.md#FIELD-197)
- [FIELD-198](../field-specs.md#FIELD-198)
- [FIELD-199](../field-specs.md#FIELD-199)
- [FIELD-200](../field-specs.md#FIELD-200)

## 来源与验证

来源条目：acceptance:AC-104, acceptance:AC-106, features:FUNC-015, features:FUNC-015/boundary/business_rules/0, features:FUNC-015/boundary/business_rules/1, features:FUNC-015/boundary/business_rules/2, features:FUNC-015/boundary/business_rules/3, features:FUNC-015/boundary/business_rules/4, pages:PAGE-2202, pages:PAGE-2202/fields/0, pages:PAGE-2202/fields/1, pages:PAGE-2202/fields/10, pages:PAGE-2202/fields/11, pages:PAGE-2202/fields/12, pages:PAGE-2202/fields/13, pages:PAGE-2202/fields/14, pages:PAGE-2202/fields/15, pages:PAGE-2202/fields/16, pages:PAGE-2202/fields/17, pages:PAGE-2202/fields/18, pages:PAGE-2202/fields/19, pages:PAGE-2202/fields/2, pages:PAGE-2202/fields/20, pages:PAGE-2202/fields/21, pages:PAGE-2202/fields/22, pages:PAGE-2202/fields/23, pages:PAGE-2202/fields/24, pages:PAGE-2202/fields/25, pages:PAGE-2202/fields/26, pages:PAGE-2202/fields/27, pages:PAGE-2202/fields/28, pages:PAGE-2202/fields/3, pages:PAGE-2202/fields/4, pages:PAGE-2202/fields/5, pages:PAGE-2202/fields/6, pages:PAGE-2202/fields/7, pages:PAGE-2202/fields/8, pages:PAGE-2202/fields/9

验证：CHECK-AC-104-QUEUE, CHECK-AC-106-QUEUE

## 实施任务

未声明；请结合范围说明核对。
