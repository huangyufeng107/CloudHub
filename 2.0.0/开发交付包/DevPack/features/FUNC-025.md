# 提交本轮业务回访 · FUNC\-025

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

正式提交回访，保存原任务、本轮正式填写及门店身份，按原轮办理评级和下发判定。 正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。 提交人工或预外呼回访时，按原任务、分配规则版本、轮次和字段快照复核。智能填单建议与人工回访后的评级回填沿原授权和字段锁定规则处理。

来源业务域：坐席工作台；来源业务模块：业务回访。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md) — 共用页面，另有 33 个功能

## 局部逻辑

- [提交本轮业务回访 · LOCAL\-025](../local-logic/LOCAL-025.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：本轮发生可对应的实际人工或预外呼，坐席填写并提交本轮回访

- 本轮人工或预外呼的实际承接坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

### 处理步骤

1. **LOCAL\-025\-R21\-S01**：已有业务回访内容继续按分类填写

2. **LOCAL\-025\-R21\-S02**：记录适用通话状态、回访结果、线索状态和意向等级

3. **LOCAL\-025\-R21\-S03**：回访与话单沿同一任务及轮次归档

4. **LOCAL\-025\-R21\-S04**：保存本轮回访、执行续培和手动下发分别保留状态

5. **LOCAL\-025\-R21\-S05**：待跟进、拨号及通话阶段可按分类填写适用字段并暂存；标明必填，接触状态由坐席按实际通话手动选择。计时更新不应丢失输入与焦点。挂断回到原任务原轮的回访提交，预填跨本轮办理延续。

6. **LOCAL\-025\-R21\-S06**：挂断后同轮核对适用必填并正式提交一次回访，暂存或取消不提前归档。保留每次实际呼叫编号及任务、轮次和承接人；原轮重拨分别记实际呼叫，本轮正式提交关联当次回访，完成后先判下发，明确未命中才续培。

7. **LOCAL\-025\-R21\-S07**：接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。

8. **LOCAL\-025\-R21\-S08**：留存本轮正式保存的意向门店编码、字段身份和适用版本。同一业务门店按稳定来源与编码去重；草稿和前轮选项不会产生正式下发范围。

9. **LOCAL\-025\-R21\-S09**：正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。

10. **LOCAL\-025\-R21\-S10**：提交人工或预外呼回访时，按原任务、分配规则版本、轮次和字段快照复核。智能填单建议与人工回访后的评级回填沿原授权和字段锁定规则处理。

### 分支与异常

- **LOCAL\-025\-R21\-B01**：当对应原轮或历史兼容分支。，AC\-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。。

### 完成后的状态

- 正式提交回访，保存原任务、本轮正式填写及门店身份，按原轮办理评级和下发判定。
- 正式提交回访，保存原任务、本轮正式填写及门店身份，按原轮办理评级和下发判定。 正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。 提交人工或预外呼回访时，按原任务、分配规则版本、轮次和字段快照复核。智能填单建议与人工回访后的评级回填沿原授权和字段锁定规则处理。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [回访保存时的摘要绑定 · FIELD\-R20\-VISIT\-SNAPSHOT](../field-specs.md#FIELD-R20-VISIT-SNAPSHOT)；依据：[提交本轮业务回访 · LOCAL\-025](../local-logic/LOCAL-025.md)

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

## 本功能验收

- **AC\-121**：实际呼叫分别记录并关联原轮及当次话单。人工或预外呼同轮重拨由坐席正式提交回访；AI 业务结果沿原轮和当次呼叫归集。正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。 AI 外呼使用原任务本轮正式保存的 AI 结果进入培育与下发判定。填写联动的固定值、限制选项、预填和必填校验均不参与 AI 外呼结果办理，也不拦截原轮。

- **AC\-123**：话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

- **AC\-285**：待跟进、拨号及通话阶段可按分类填写适用字段并暂存；标明必填，接触状态由坐席按实际通话手动选择，同轮保留且新轮重新填写。计时更新不应丢失输入与焦点。挂断回到原任务原轮的回访提交，预填跨本轮办理延续。

- **AC\-286**：挂断后同轮核对适用必填并正式提交一次回访，暂存或取消不提前归档。保留每次实际呼叫编号及任务、轮次和承接人；原轮重拨分别记实际呼叫，本轮正式提交关联当次回访，完成后先判下发，明确未命中才续培。 符合线索智能评级场景时，先保存事实并等待SC\-141/142异步结算，再判下发及续培。

- **AC\-458**：接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。

- **AC\-570**：门店单选或多选决定本轮可填范围，不作为普通下发准入条件。同一已命中任务本轮选 0 家时生成「下发待确认」事项；单选 A、多选仅选 A、选 A、A 时均按一个 A 办理；选 A、B 或 A、A、B 均按 A、B 两家办理。按稳定编码及来源去重，保留前导零。上一轮 A、本轮 B 时只使用本轮 B。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-025。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-025

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
