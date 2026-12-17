# 归档本轮企微回包 · FUNC\-034

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

按原任务和原轮归档有效企微完成回包，将当轮事实交绑定下发规则判定。

来源业务域：坐席工作台；来源业务模块：企微培育。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md) — 共用页面，另有 33 个功能

## 局部逻辑

- [归档本轮企微回包 · LOCAL\-034](../local-logic/LOCAL-034.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：已确认该轮推送成功，收到能核对原任务和企微回访编号的进展或完成回包

- 逻辑上由企微回传方发起，智能培育系统核验并归档
- 智能培育系统负责本业务操作、授权与可核对结果。 外部能力见 API\-012，按 G2 用逻辑接口或模拟结果进行分析；真实协议与提供方内部实现不在此功能中定义。

### 处理步骤

1. **LOCAL\-034\-STEP\-01**：以原培育任务 ID 和本轮企微回访 ID 归入当前轮次，并区分进展、完成及无效或已处理事件。

2. **LOCAL\-034\-STEP\-02**：有效新进展只登记原轮跟进事实，并用系统收到时间交 FUNC\-035 更新本轮计时。

3. **LOCAL\-034\-STEP\-03**：首次有效完成按原轮归档适用结果并结束本轮计时，交 FUNC\-043 判定下发及触发去向。明确未命中且可继续时由 FUNC\-017 判直属后续组。

4. **LOCAL\-034\-STEP\-04**：错轮、缺标识、无效、重复或迟到事件沿原记录核对。企微轮的通话状态及标签不适用。

5. **LOCAL\-034\-STEP\-05**：完成后按绑定模板、下发通道和适用审核开关分流。只有明确不下发时，才把原轮完成事实交直属续培判定。

6. **LOCAL\-034\-STEP\-06**：有效完成且原轮下发命中时，零门店在原轮登记下发待确认，后续重复回包复用原事项。

### 分支与异常

- **LOCAL\-034\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，AC\-136 进展回包只登记该轮跟进，当前轮保持进行中。缺少标识、标识相互不匹配或无法归入当前轮的回包不得推进。重复完成回包沿原办理结果核对，不重复归档或推进。。

### 完成后的状态

- 按原任务和原轮归档有效企微完成回包，将当轮事实交绑定下发规则判定。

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

- **AC\-134**：进展和完成回包均核对与移交包相同的原培育任务 ID 与本轮企微回访记录 ID，并归到该任务的该轮次。本地模拟一并核对当前轮次 ID。

- **AC\-135**：有效企微完成回包归档原轮后，先判任务所绑定的下发规则。命中即办理本轮下发：未选门店进入「下发待确认」，已选门店按目标、字段与审核要求继续。明确未命中且无影响判断的缺口时再判直属后续策略。

- **AC\-136**：进展回包只登记该轮跟进，当前轮保持进行中。缺少标识、标识相互不匹配或无法归入当前轮的回包不得推进。重复完成回包沿原办理结果核对，不重复归档或推进。

- **AC\-137**：本轮首次推送成功时起算。收到同任务同轮次的有效进展回包即记为已跟进，保留原任务和轮次，按系统收到该有效进展的时间重新计时。

- **AC\-139**：未成功推送前不计时。无效、无法归入本轮或重复的回包均不重算。连续超时的同一段只提醒一次，反复检查或打开工作台不重复登记。

- **AC\-140**：有效进展清除当前超时标记，从收到进展重算，在下一独立连续超时段可再提醒。有效完成回包关闭该轮提醒并进入下发优先判定。

- **AC\-205**：企微轮只在收到有效完成回包后，用原轮回包适用字段先判绑定下发模板。命中后按目标通道和审核开关办理，明确未命中且无影响结论的缺口时才进入当前策略的直属后续组。真实回包合同与联调由 ISSUE\-004 核验。

- **AC\-206**：缺少影响当前规则命中结论的适用字段时，保留原轮待处理，补齐后按原轮数据继续判定。已命中规则、仅缺办理所需意向门店时，任务状态为「下发待确认」。

- **AC\-207**：企微轮的通话状态及通话标签不适用。下发及后续规则不得用其他轮或其他渠道的话单代换。

- **AC\-571**：零门店第一次命中时即登记原任务 ID、轮次、绑定模板版本、命中类型和目标渠道，标为「下发待确认」，原因是本轮未选择意向门店。同轮重复完成或刷新只看到同一事项。此时无发送请求、成功数或回执；由有权负责人员核对，明确补充确认门店后复用原事项，重新核验并按原渠道及审核设置续办。已有选择但仅名称、来源冲突、门店停用或映射失败时，列明相应问题，核对全量通过后提交，不能默发有效子集。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-034。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-034

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
