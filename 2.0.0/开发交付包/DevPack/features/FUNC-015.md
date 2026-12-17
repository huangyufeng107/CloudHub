# 创建并绑定培育任务 · FUNC\-015

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

为清洗后确定需要新建培育任务的来件创建任务，固定实际分配、培育和适用下发模板版本，建立原生线索关系并交接入层判定。

来源业务域：坐席工作台；来源业务模块：培育作业。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md) — 共用页面，另有 33 个功能

- [导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md) — 共用页面，另有 11 个功能

## 局部逻辑

- [创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：来件匹配培育模板且需要培育

- 智能培育系统
- 智能培育系统负责本业务操作、授权与可核对结果。

### 处理步骤

1. **LOCAL\-015\-STEP\-01**：保留传入线索编码与相同的本地线索编码、来源应用及任务关联。

2. **LOCAL\-015\-STEP\-02**：先建任务并固定版本。树形模板由接入层普通规则或接入兜底处理，获选培育时开启首轮。

3. **LOCAL\-015\-STEP\-03**：同一任务的首轮及续轮有各自轮次标识，并保留实际策略路径。

4. **LOCAL\-015\-STEP\-04**：首笔窗口任务为本规则稳定 ID 下后续符合条件来件的关联依据。

### 分支与异常

- **LOCAL\-015\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。。

### 完成后的状态

- 为清洗后确定需要新建培育任务的来件创建任务，固定实际分配、培育和适用下发模板版本，建立原生线索关系并交接入层判定。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [原培育任务和当前轮次 · FIELD\-172](../field-specs.md#FIELD-172)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [当前承接坐席与绑定模板版本 · FIELD\-173](../field-specs.md#FIELD-173)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [转冷线索去向 · FIELD\-174](../field-specs.md#FIELD-174)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [外呼目标任务和状态 · FIELD\-175](../field-specs.md#FIELD-175)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [下发类型与逐条线索 · FIELD\-176](../field-specs.md#FIELD-176)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [下发事项及接收目标 · FIELD\-177](../field-specs.md#FIELD-177)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [预评级与待处理原因 · FIELD\-178](../field-specs.md#FIELD-178)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [原始导入字段 · FIELD\-179](../field-specs.md#FIELD-179)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [按任务分组的回访记录 · FIELD\-180](../field-specs.md#FIELD-180)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [客户画像标签 · FIELD\-181](../field-specs.md#FIELD-181)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [实时预评级 · FIELD\-182](../field-specs.md#FIELD-182)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [本轮智能评级结果 · FIELD\-183](../field-specs.md#FIELD-183)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [当前执行策略和策略路径 · FIELD\-184](../field-specs.md#FIELD-184)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [接触状态 · FIELD\-185](../field-specs.md#FIELD-185)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [查询推荐话术 · FIELD\-186](../field-specs.md#FIELD-186)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [按赛马顺序查看外部门店 · FIELD\-187](../field-specs.md#FIELD-187)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [原任务与轮次 · FIELD\-188](../field-specs.md#FIELD-188)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [本次呼叫或预外呼任务关联 · FIELD\-189](../field-specs.md#FIELD-189)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [拨打及接听状态 · FIELD\-190](../field-specs.md#FIELD-190)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [预外呼任务与接听依据 · FIELD\-191](../field-specs.md#FIELD-191)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [关联通话记录 · FIELD\-192](../field-specs.md#FIELD-192)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [自动通话分析结果 · FIELD\-193](../field-specs.md#FIELD-193)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [本轮回访与当次话单 · FIELD\-194](../field-specs.md#FIELD-194)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [企微回访记录 ID 与好友核验结果 · FIELD\-195](../field-specs.md#FIELD-195)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [企微跟进事实与提醒 · FIELD\-196](../field-specs.md#FIELD-196)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [当前通话接通状态 · FIELD\-197](../field-specs.md#FIELD-197)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [回访表单字段及填单反馈 · FIELD\-198](../field-specs.md#FIELD-198)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [本轮培育事实 · FIELD\-199](../field-specs.md#FIELD-199)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

- [普通下发的本轮意向门店 · FIELD\-200](../field-specs.md#FIELD-200)；依据：[创建并绑定培育任务 · LOCAL\-015](../local-logic/LOCAL-015.md)

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [任务编号 · FIELD\-CORE\-11](../field-specs.md#FIELD-CORE-11)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [轮次编号 · FIELD\-CORE\-12](../field-specs.md#FIELD-CORE-12)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [培育任务状态 · FIELD\-CORE\-14](../field-specs.md#FIELD-CORE-14)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [当前电话办理状态 · FIELD\-CORE\-15](../field-specs.md#FIELD-CORE-15)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [下次跟进时间 · FIELD\-CORE\-16](../field-specs.md#FIELD-CORE-16)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [五队列结果 · FIELD\-CORE\-17](../field-specs.md#FIELD-CORE-17)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮 AI 通话状态 · FIELD\-CORE\-18](../field-specs.md#FIELD-CORE-18)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮 AI 通话时长 · FIELD\-CORE\-19](../field-specs.md#FIELD-CORE-19)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [AI 结果意向等级 · FIELD\-CORE\-20](../field-specs.md#FIELD-CORE-20)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [AI 结果线索状态 · FIELD\-CORE\-21](../field-specs.md#FIELD-CORE-21)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [下发事项状态 · FIELD\-CORE\-22](../field-specs.md#FIELD-CORE-22)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮实际意向门店 · FIELD\-CORE\-23](../field-specs.md#FIELD-CORE-23)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [提审内容身份 · FIELD\-CORE\-25](../field-specs.md#FIELD-CORE-25)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [回访保存时的摘要绑定 · FIELD\-R20\-VISIT\-SNAPSHOT](../field-specs.md#FIELD-R20-VISIT-SNAPSHOT)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [接入所用业务分类 · FIELD\-206](../field-specs.md#FIELD-206)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [来件标识 · FIELD\-207](../field-specs.md#FIELD-207)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [失败流水及类型 · FIELD\-208](../field-specs.md#FIELD-208)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [失败原因及原业务关联 · FIELD\-209](../field-specs.md#FIELD-209)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [筛选、搜索和分页 · FIELD\-210](../field-specs.md#FIELD-210)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [办理去向 · FIELD\-211](../field-specs.md#FIELD-211)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [在途任务过滤结果 · FIELD\-212](../field-specs.md#FIELD-212)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [同号窗口 · FIELD\-213](../field-specs.md#FIELD-213)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [分配规则 ID 及版本 · FIELD\-214](../field-specs.md#FIELD-214)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [下发及同步结果 · FIELD\-215](../field-specs.md#FIELD-215)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [文件名单、业务分类及分配规则 · FIELD\-216](../field-specs.md#FIELD-216)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [批次列表与二级名单 · FIELD\-217](../field-specs.md#FIELD-217)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [导入失败数量 · FIELD\-218](../field-specs.md#FIELD-218)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [租户标识 · FIELD\-CORE\-01](../field-specs.md#FIELD-CORE-01)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [来源请求标识 · FIELD\-CORE\-02](../field-specs.md#FIELD-CORE-02)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [导入批次编号 · FIELD\-CORE\-03](../field-specs.md#FIELD-CORE-03)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

- [实际导入文件行 · FIELD\-CORE\-04](../field-specs.md#FIELD-CORE-04)；依据：[导入批次 · UI\-PAGE\-2204](../ui-pages/UI-PAGE-2204.md)

## 本功能验收

- **AC\-104**：按新来件指定规则 ID 及版本清洗。窗口选择首条建任务时，只有首条开办任务，后续合格原生来件与之关联。新任务在接入层选择策略或已配置兜底，记录实际规则和模板版本、执行策略及全部关联来件。

- **AC\-106**：模板更新后，在途任务及其后续轮次保留原任务 ID、已绑定版本和策略路径，旧版任务继续按原模板规则执行。新任务采用当前指定分配规则与绑定模板版本。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-015。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-015

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
