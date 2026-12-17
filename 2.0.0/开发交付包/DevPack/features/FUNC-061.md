# 转入冷线索分配规则 · FUNC\-061

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

执行接入后或完成轮次获选的转冷线索动作，按指定的同租户冷线索规则办理，成功后关闭原任务。

来源业务域：坐席工作台；来源业务模块：培育作业。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md) — 共用页面，另有 33 个功能

## 局部逻辑

- [转入冷线索分配规则 · LOCAL\-061](../local-logic/LOCAL-061.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：接入层或本轮完成后的决策命中转冷去向。

- 智能培育系统
- 由智能培育系统在授权租户边界内完成并留存可核对结果。

### 处理步骤

1. **LOCAL\-061\-STEP\-01**：接入普通规则或接入兜底可选转冷。完成轮次的续培决策允许时，也可获选转冷。

2. **LOCAL\-061\-STEP\-02**：核对所选同租户适用冷线索二级分类的规则 ID 和可用性，记录规则版本及原任务、原轮或接入策略的关系。

3. **LOCAL\-061\-STEP\-03**：目标办理成功后结束原任务。目标不可用或保存失败时保留原任务待处理，已有原次结果沿原次核对。

4. **LOCAL\-061\-STEP\-04**：回访结果选下次回访时，预约时间减本轮提交时间必须严格大于配置天数阈值，符合其他回访结果的分支不受影响。命中后再独立等待所配置天数才触发下一轮冷线索分配；按每满 24 小时，接入即转冷时以命中时间起算，历史未配置仍即时处理，原型调度不等于生产调度。

### 分支与异常

- **LOCAL\-061\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，AC\-242 目标规则不可用时保留原任务、原轮和待处理原因，恢复后沿原轮重试。。

- **LOCAL\-061\-BRANCH\-02**：当出现本项所述的异常、权限或判定问题，保存失败时保留原任务，恢复或重试时保持原次关联并避免产生部分转冷记录或重复目标任务。。

### 完成后的状态

- 执行接入后或完成轮次获选的转冷线索动作，按指定的同租户冷线索规则办理，成功后关闭原任务。

## 本功能明确关联的字段

尚无单功能页面／局部说明明确声明字段，不能从共用模块推定。

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [原培育任务和当前轮次 · FIELD\-172](../field-specs.md#FIELD-172)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [当前承接坐席与绑定模板版本 · FIELD\-173](../field-specs.md#FIELD-173)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [转冷线索去向 · FIELD\-174](../field-specs.md#FIELD-174)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [外呼目标任务和状态 · FIELD\-175](../field-specs.md#FIELD-175)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [下发类型与逐条线索 · FIELD\-176](../field-specs.md#FIELD-176)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [下发事项及接收目标 · FIELD\-177](../field-specs.md#FIELD-177)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [预评级与待处理原因 · FIELD\-178](../field-specs.md#FIELD-178)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [原始导入字段 · FIELD\-179](../field-specs.md#FIELD-179)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [按任务分组的回访记录 · FIELD\-180](../field-specs.md#FIELD-180)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [客户画像标签 · FIELD\-181](../field-specs.md#FIELD-181)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [实时预评级 · FIELD\-182](../field-specs.md#FIELD-182)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮智能评级结果 · FIELD\-183](../field-specs.md#FIELD-183)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [当前执行策略和策略路径 · FIELD\-184](../field-specs.md#FIELD-184)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [接触状态 · FIELD\-185](../field-specs.md#FIELD-185)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [查询推荐话术 · FIELD\-186](../field-specs.md#FIELD-186)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [按赛马顺序查看外部门店 · FIELD\-187](../field-specs.md#FIELD-187)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [原任务与轮次 · FIELD\-188](../field-specs.md#FIELD-188)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本次呼叫或预外呼任务关联 · FIELD\-189](../field-specs.md#FIELD-189)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [拨打及接听状态 · FIELD\-190](../field-specs.md#FIELD-190)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [预外呼任务与接听依据 · FIELD\-191](../field-specs.md#FIELD-191)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [关联通话记录 · FIELD\-192](../field-specs.md#FIELD-192)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [自动通话分析结果 · FIELD\-193](../field-specs.md#FIELD-193)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮回访与当次话单 · FIELD\-194](../field-specs.md#FIELD-194)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [企微回访记录 ID 与好友核验结果 · FIELD\-195](../field-specs.md#FIELD-195)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [企微跟进事实与提醒 · FIELD\-196](../field-specs.md#FIELD-196)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [当前通话接通状态 · FIELD\-197](../field-specs.md#FIELD-197)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [回访表单字段及填单反馈 · FIELD\-198](../field-specs.md#FIELD-198)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [本轮培育事实 · FIELD\-199](../field-specs.md#FIELD-199)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [普通下发的本轮意向门店 · FIELD\-200](../field-specs.md#FIELD-200)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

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

## 本功能验收

- **AC\-241**：接入后或续轮时命中转冷，记录原任务、执行轮次和结束原因，将线索交给指定 ID 的本租户冷线索分类分配规则。目标办理成功后结束原任务并保留版本和关联结果。

- **AC\-242**：目标规则不可用时原任务留在本轮待处理，恢复后按原轮重试。保存失败不得产生部分转冷记录或重复目标任务。

- **AC\-529**：回访结果选下次回访时，预约时间减本轮提交时间必须严格大于配置天数阈值，符合其他回访结果的分支不受影响。命中后再独立等待所配置天数才触发下一轮冷线索分配；按每满 24 小时，接入即转冷时以命中时间起算，历史未配置仍即时处理，原型调度不等于生产调度。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-061。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-061

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
