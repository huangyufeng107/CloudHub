# 判定本轮下发去向 · FUNC\-043

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

以有效完成的原轮事实判断绑定的下发规则。命中后登记一笔本轮下发事项，按已核实的门店与审核要求分流。

来源业务域：坐席工作台；来源业务模块：下发办理。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md) — 共用页面，另有 33 个功能

- [业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md) — 共用页面，另有 12 个功能

## 局部逻辑

- [判定本轮下发去向 · LOCAL\-043](../local-logic/LOCAL-043.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：当前培育轮次已有效完成，企微轮由原轮有效完成回包进入判定

- 发送租户的智能培育系统
- 智能培育系统负责本操作的业务处理与可核对结果。

### 处理步骤

1. **LOCAL\-043\-STEP\-01**：首轮、后续轮和叶子轮均按当前轮适用事实判定。企微仅使用已归档有效完成回包。

2. **LOCAL\-043\-STEP\-02**：按命中的业务类型读取该模板版本的接收通道、外部接收系统及是否审核。

3. **LOCAL\-043\-STEP\-03**：缺适用事实时保留原轮待处理，补齐后沿原轮重判。

4. **LOCAL\-043\-STEP\-04**：每轮完成后先判原模板的意向或低质下发条件，确认命中后停止续培并进入相应办理路径。

5. **LOCAL\-043\-STEP\-05**：已转 AI 时检查原任务绑定的下发模板版本是否配置 AI 条件；有配置则等待同轮且关联原预外呼的 AI 最终结果，按 AI 条件和字段取值；明确未命中按原后续培育走。未转 AI 继续原预外呼规则，不借用其它轮或人工数据代替 AI 数据。

6. **LOCAL\-043\-STEP\-06**：确认转 AI 且原绑定模板没有配置 AI 条件时，进入本租户分配审核下的“待管理员判断”独立队列；不自动下发、不进入下发审核、不提前继续培育。管理处置动作及后续选择不在本次原型冻结范围。

7. **LOCAL\-043\-STEP\-07**：重复、跨轮或未与原呼叫匹配的回调不得产生重复下发或跨轮处理。原型只模拟回调；真实订阅、认证、事件标识与同源可关联性留生产联调，不把机器人接通事件视为直接给出转接原因。

8. **LOCAL\-043\-STEP\-08**：原任务本轮命中即登记一笔下发事项。未选意向门店时进入「下发待确认」，此时无实际提交和成功回执。

9. **LOCAL\-043\-STEP\-09**：按本轮正式填写或原事项补充确认的门店稳定编码及目录来源去重，保留前导零。核对整组字段、权限和目标均通过后执行。

10. **LOCAL\-043\-STEP\-10**：免审且资料齐全时由系统直接提交。开启审核时先冻结门店集合、接收目标、字段和版本，审批通过后据原申请执行。

### 分支与异常

- **LOCAL\-043\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，AC\-206 缺少影响当前规则命中结论的适用字段时，保留原轮待处理，补齐后按原轮数据继续判定。已命中规则、仅缺办理所需意向门店时，任务状态为「下发待确认」。。

- **LOCAL\-043\-BRANCH\-02**：当出现本项所述的异常、权限或判定问题，AC\-207 企微轮的通话状态及通话标签不适用。下发及后续规则不得用其他轮或其他渠道的话单代换。。

- **LOCAL\-043\-BRANCH\-03**：当出现本项所述的异常、权限或判定问题，已选门店中存在失效、跨范围、多义或错误来源时列出具体问题，保留原事项等待整组核对，不先发送有效子集。。

### 完成后的状态

- 以有效完成的原轮事实判断绑定的下发规则。命中后登记一笔本轮下发事项，按已核实的门店与审核要求分流。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [下发事项状态 · FIELD\-CORE\-22](../field-specs.md#FIELD-CORE-22)；依据：[判定本轮下发去向 · LOCAL\-043](../local-logic/LOCAL-043.md)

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

- [本轮实际意向门店 · FIELD\-CORE\-23](../field-specs.md#FIELD-CORE-23)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [提审内容身份 · FIELD\-CORE\-25](../field-specs.md#FIELD-CORE-25)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [回访保存时的摘要绑定 · FIELD\-R20\-VISIT\-SNAPSHOT](../field-specs.md#FIELD-R20-VISIT-SNAPSHOT)；依据：[坐席作业 · UI\-PAGE\-2202](../ui-pages/UI-PAGE-2202.md)

- [来件或任务关联 · FIELD\-245](../field-specs.md#FIELD-245)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [外部请求证据 · FIELD\-246](../field-specs.md#FIELD-246)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [本租户规则、培育策略和新任务 ID · FIELD\-247](../field-specs.md#FIELD-247)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [同品牌本系统移交 · FIELD\-248](../field-specs.md#FIELD-248)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [下载包证据 · FIELD\-249](../field-specs.md#FIELD-249)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [下发办理记录 · FIELD\-250](../field-specs.md#FIELD-250)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [逐条原生及派生线索明细 · FIELD\-251](../field-specs.md#FIELD-251)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [目标类型与可核对凭据 · FIELD\-252](../field-specs.md#FIELD-252)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [本方下发失败流水 · FIELD\-253](../field-specs.md#FIELD-253)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [接收租户与上游任务 ID · FIELD\-254](../field-specs.md#FIELD-254)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [本租户接收流水单号 · FIELD\-255](../field-specs.md#FIELD-255)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

- [实际发送请求编号 · FIELD\-CORE\-24](../field-specs.md#FIELD-CORE-24)；依据：[业务记录详情 · UI\-PAGE\-2227](../ui-pages/UI-PAGE-2227.md)

## 本功能验收

- **AC\-204**：从首轮起，任一轮完成后先按任务绑定的下发模板和原轮数据判定下发规则，各轮均不以已选门店数量作为判断前置条件。规则命中时登记本任务、本轮和命中业务类型的下发事项并停止续培；零门店进入「下发待确认」。已选门店按渠道核对目标及必需资料。规则明确未命中且无影响判断的资料缺口时，沿既有直属后续策略办理。

- **AC\-205**：企微轮只在收到有效完成回包后，用原轮回包适用字段先判绑定下发模板。命中后按目标通道和审核开关办理，明确未命中且无影响结论的缺口时才进入当前策略的直属后续组。真实回包合同与联调由 ISSUE\-004 核验。

- **AC\-206**：缺少影响当前规则命中结论的适用字段时，保留原轮待处理，补齐后按原轮数据继续判定。已命中规则、仅缺办理所需意向门店时，任务状态为「下发待确认」。

- **AC\-207**：企微轮的通话状态及通话标签不适用。下发及后续规则不得用其他轮或其他渠道的话单代换。

- **AC\-253**：本轮已命中普通下发，门店集合非空且全部目标、权限和必需字段可核验时，免审由系统向命中类型配置的内部或外部目标提交，记录原任务、轮次、模板版本和系统操作人。零门店即使免审也先进入「下发待确认」。接入直发仍按原策略及解析的来件门店办理。

- **AC\-254**：意向下发与低质线索下发分别配置条件、审核开关和目标渠道，外部仅绑定选定的接收系统。任务取原绑定版本。已在途的历史任务和已发送流水沿原版本核对，不批量改写旧数量方式或重发。

- **AC\-530**：接入后直发条件取本次来件导入字段，先展示条件，不要求先选目标；固定下发字段取当前二级启用填写字段，可配置多个字段并逐条手填固定值。发送仍取原来件意向门店，目标和审核没有变化，不能用固定下发值作为本次来件条件。

- **AC\-551**：已转 AI 时检查原任务绑定的下发模板版本是否配置 AI 条件；有配置则等待同轮且关联原预外呼的 AI 最终结果，按 AI 条件和字段取值；明确未命中按原后续培育走。未转 AI 继续原预外呼规则，不借用其它轮或人工数据代替 AI 数据。

- **AC\-552**：确认转 AI 且原绑定模板没有配置 AI 条件时，进入本租户分配审核下的“待管理员判断”独立队列；不自动下发、不进入下发审核、不提前继续培育。管理处置动作及后续选择不在本次原型冻结范围。

- **AC\-553**：重复、跨轮或未与原呼叫匹配的回调不得产生重复下发或跨轮处理。原型只模拟回调；真实订阅、认证、事件标识与同源可关联性留生产联调，不把机器人接通事件视为直接给出转接原因。

- **AC\-570**：门店单选或多选决定本轮可填范围，不作为普通下发准入条件。同一已命中任务本轮选 0 家时生成「下发待确认」事项；单选 A、多选仅选 A、选 A、A 时均按一个 A 办理；选 A、B 或 A、A、B 均按 A、B 两家办理。按稳定编码及来源去重，保留前导零。上一轮 A、本轮 B 时只使用本轮 B。

- **AC\-571**：零门店第一次命中时即登记原任务 ID、轮次、绑定模板版本、命中类型和目标渠道，标为「下发待确认」，原因是本轮未选择意向门店。同轮重复完成或刷新只看到同一事项。此时无发送请求、成功数或回执；由有权负责人员核对，明确补充确认门店后复用原事项，重新核验并按原渠道及审核设置续办。已有选择但仅名称、来源冲突、门店停用或映射失败时，列明相应问题，核对全量通过后提交，不能默发有效子集。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-043。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-043

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
