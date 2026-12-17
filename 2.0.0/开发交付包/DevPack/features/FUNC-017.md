# 按业务事件判定本轮后续动作 · FUNC\-017

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

按绑定版本和本轮适用事实选择后续动作。规则判断有结论且不下发时再判断续培。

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

- [按业务事件判定本轮后续动作 · LOCAL\-017](../local-logic/LOCAL-017.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：任务接入，或绑定版本对应的原轮有效完成。企微必须获得可关联原轮的有效完成。

- 智能培育系统
- 智能培育系统负责从已保存树形结构和可用业务事实判定本组去向。外呼目标目录、实际执行和回执按各自逻辑接口边界核对。

### 处理步骤

1. **LOCAL\-017\-STEP\-01**：接入按原绑定版本判断根层。来件条件使用本次来件，未发生的回访不参与判断。按当前组顺位选择普通策略或适用兜底。

2. **LOCAL\-017\-STEP\-02**：完成一轮先由 FUNC\-043 判定下发。明确未命中且无应待处理缺口时，才用刚完成的直属父策略轮次结果判断后续组。已绑定的旧版沿原事件和适用性办理。

3. **LOCAL\-017\-STEP\-03**：后续组配置的上一轮字段取刚完成的直属父轮。AI、预外呼及人工外呼使用各自适用的通话状态、回访结果、线索状态、意向等级及标签；企微本轮结果来自同轮有效完成回包。

4. **LOCAL\-017\-STEP\-04**：组内普通规则按优先级判断，全部确定未命中可采用人工配置的末位兜底。缺少决定性数据时，保留原轮待处理，暂缓后续优先级及兜底。只有不限时按无附加条件。

5. **LOCAL\-017\-STEP\-05**：续培在原任务开启下一轮并保存执行路径、兜底标记和轮次。没有后续去向时交 FUNC\-018。历史版本沿原绑定。

6. **LOCAL\-017\-STEP\-06**：接入和直属续培中，适用预评级的规则只使用 FUNC\-067 核对过、归属原线索、原任务和原轮的本次有效查询结果。补齐证据后沿原轮重判本组。

### 分支与异常

- **LOCAL\-017\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，AC\-109 高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。。

- **LOCAL\-017\-BRANCH\-02**：当出现本项所述的异常、权限或判定问题，获选目标不可用或状态待核时保留原轮、绑定版本和已执行路径。沿原次核对目标及失败原因。。

- **LOCAL\-017\-BRANCH\-03**：当出现本项所述的异常、权限或判定问题，若缺少决定规则是否命中的业务事实，保留原轮等待补齐。规则已命中但门店为空时由 FUNC\-043 登记下发待确认事项，继续跟进不另开一轮。接入直发沿根层策略的固定目标。。

- **LOCAL\-017\-BRANCH\-04**：当出现本项所述的异常、权限或判定问题，高优先级适用规则因预评级缺失无法判定时保留原轮待处理，暂缓受影响的低优先级规则及兜底。来件同名数据和外部推送的智能预测均不能提供本次评级证据。。

### 完成后的状态

- 按绑定版本和本轮适用事实选择后续动作。规则判断有结论且不下发时再判断续培。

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

- **AC\-107**：接入时只判定模板根层。来件条件读取本次来件，适用预评级条件按 AC\-269 读取本次有效查询结果。接入时不读取未发生的回访。绑定旧版模板时沿用旧版对首轮条件的适用规则。

- **AC\-108**：每轮有效完成后先按任务绑定的下发模板判断。企微仅由有效完成回包触发。明确未命中且无应待处理缺口时，才以完成父策略为上一轮判其直属后续组。续培沿原任务开启下一轮。完成叶子或直属组、兜底均无可执行去向时结束。

- **AC\-109**：高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。

- **AC\-135**：有效企微完成回包归档原轮后，先判任务所绑定的下发规则。命中即办理本轮下发：未选门店进入「下发待确认」，已选门店按目标、字段与审核要求继续。明确未命中且无影响判断的缺口时再判直属后续策略。

- **AC\-248**：配置 R1、R2、R3 三条接入策略，并配置 R1\-A、R1\-B、R1\-C 的不同第二轮去向及各组之后的策略。客户只沿已实际命中的父策略推进，各层仅在本组普通规则明确均未命中时走本组兜底。任务可追溯实际策略路径、兜底标记和对应轮次。

- **AC\-270**：运行时应用未配置、查询超时、返回缺失或结果不可核实时，本规则预评级条件按事实缺失保留待处理。该状态保持原任务、原轮次及同组优先级，取得有效结果后沿原轮重新评估。

- **AC\-271**：优先级按当前策略组执行。高优先级本次适用规则缺预评级证据时保留待处理，只有获得有效结果且确认未命中后才可继续比较后续规则或兜底。来件中的同名字段和外部主动推送的智能预测均不得充当本次预评级查询结果。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-017。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-017

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
