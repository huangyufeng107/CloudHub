# 查看本轮任务与办理事实 · FUNC\-019

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

按本人权限查询原任务的办理进度、原轮次和对应凭据。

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

- [查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：从培育任务列表打开需要核对的任务轮次

- 有权限查看本人轮次的承接坐席
- 智能培育系统负责本操作的业务处理与可核对结果。 本操作使用本方配置或已取得的业务事实，无独立外部接口调用。

### 处理步骤

1. **LOCAL\-019\-STEP\-01**：核对来源线索、任务和轮次关系，查看该轮适用的通话状态、回访结果、线索状态、意向等级和话单标签。

2. **LOCAL\-019\-STEP\-02**：显示实际策略路径、兜底标记、当前轮及已绑定版本。历史平铺任务按原版本事实查看。

3. **LOCAL\-019\-STEP\-03**：核对缺判断数据、外呼目标待核或不可用的待处理原因，查看续培、结案、转冷或下发状态。

4. **LOCAL\-019\-STEP\-04**：下发事项展示原轮命中类型、门店集合与办理状态。身份、归属和逐目标回执可核实后分别展示原线索、派生线索及其凭据。

5. **LOCAL\-019\-STEP\-05**：当前承接坐席在原轮办理区核对企微回访编号、推送时间、最近有效进展和本段计时起点。

6. **LOCAL\-019\-STEP\-06**：显示可办理的下发待确认、异常待核或提审事项，以及系统已提交和目标确认状态。

7. **LOCAL\-019\-STEP\-07**：原任务详情随同一轮显示适用预评级的判定证据状态。缺证原因区分应用未启用、已停用、状态待核、调用超时、结果缺失和归属不可核对。

8. **LOCAL\-019\-STEP\-08**：本人任务列表按适用工作模式和当前轮实际去向展示各办理队列。本轮规则已命中且零门店的事项在现有待下发办理入口按「下发待确认」展示，和待提审、审核中、已下发依状态区分。免审且资料齐全的任务自动提交后进入实际发送记录。

### 分支与异常

- **LOCAL\-019\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，AC\-109 高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。。

- **LOCAL\-019\-BRANCH\-02**：当出现本项所述的异常、权限或判定问题，AC\-120 时段外保留原轮待分配，不扣配额，不到点自动补派。 无合格候选时保留原轮待分配。分配审核分别显示非工作时间、当天暂无符合条件的坐席排班或工作时间／排班配置待核对。 上班后管理员可复核工作时间、当天排班及承接资格并指派。。

- **LOCAL\-019\-BRANCH\-03**：当出现本项所述的异常、权限或判定问题，AC\-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。。

### 完成后的状态

- 按本人权限查询原任务的办理进度、原轮次和对应凭据。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [无业务 SDK 参数的软电话接听方法（历史文档） · FIELD\-001](../field-specs.md#FIELD-001)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [enterpriseId · FIELD\-002](../field-specs.md#FIELD-002)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [cno · FIELD\-003](../field-specs.md#FIELD-003)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [taskId · FIELD\-004](../field-specs.md#FIELD-004)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [fileId · FIELD\-005](../field-specs.md#FIELD-005)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [tel · FIELD\-006](../field-specs.md#FIELD-006)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [uniqueId（事件文档） · FIELD\-007](../field-specs.md#FIELD-007)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [tel（必填） · FIELD\-008](../field-specs.md#FIELD-008)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId（可选） · FIELD\-009](../field-specs.md#FIELD-009)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [timeout（可选） · FIELD\-010](../field-specs.md#FIELD-010)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [dialTelTimeout（可选） · FIELD\-011](../field-specs.md#FIELD-011)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [type · FIELD\-012](../field-specs.md#FIELD-012)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [reqType · FIELD\-013](../field-specs.md#FIELD-013)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [code · FIELD\-014](../field-specs.md#FIELD-014)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [msg · FIELD\-015](../field-specs.md#FIELD-015)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId · FIELD\-016](../field-specs.md#FIELD-016)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [errorCode（失败时，历史 SDK） · FIELD\-017](../field-specs.md#FIELD-017)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [mainUniqueId · FIELD\-018](../field-specs.md#FIELD-018)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId · FIELD\-019](../field-specs.md#FIELD-019)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [查询时段 · FIELD\-020](../field-specs.md#FIELD-020)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [mainUniqueId · FIELD\-021](../field-specs.md#FIELD-021)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId · FIELD\-022](../field-specs.md#FIELD-022)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [呼叫结果及通话时间字段 · FIELD\-023](../field-specs.md#FIELD-023)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [mainUniqueId · FIELD\-024](../field-specs.md#FIELD-024)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId · FIELD\-025](../field-specs.md#FIELD-025)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [taskIds（任务筛选） · FIELD\-026](../field-specs.md#FIELD-026)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [查询时段 · FIELD\-027](../field-specs.md#FIELD-027)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [mainUniqueId · FIELD\-028](../field-specs.md#FIELD-028)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [requestUniqueId · FIELD\-029](../field-specs.md#FIELD-029)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [任务与状态字段（历史文档状态 43 双方接听，42 坐席未接） · FIELD\-030](../field-specs.md#FIELD-030)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据） · FIELD\-031](../field-specs.md#FIELD-031)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [任务编号 · FIELD\-CORE\-11](../field-specs.md#FIELD-CORE-11)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [轮次编号 · FIELD\-CORE\-12](../field-specs.md#FIELD-CORE-12)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [培育任务状态 · FIELD\-CORE\-14](../field-specs.md#FIELD-CORE-14)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [当前电话办理状态 · FIELD\-CORE\-15](../field-specs.md#FIELD-CORE-15)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

- [下次跟进时间 · FIELD\-CORE\-16](../field-specs.md#FIELD-CORE-16)；依据：[查看本轮任务与办理事实 · LOCAL\-019](../local-logic/LOCAL-019.md)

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

- **AC\-104**：按新来件指定规则 ID 及版本清洗。窗口选择首条建任务时，只有首条开办任务，后续合格原生来件与之关联。新任务在接入层选择策略或已配置兜底，记录实际规则和模板版本、执行策略及全部关联来件。

- **AC\-105**：同来源应用和来源线索编号的在途回流在同号窗口前始终接续原任务及轮次，保留已绑定版本和来源轨迹。异源同号仅在当前规则开启在途过滤且命中在途任务时记录并过滤。

- **AC\-106**：模板更新后，在途任务及其后续轮次保留原任务 ID、已绑定版本和策略路径，旧版任务继续按原模板规则执行。新任务采用当前指定分配规则与绑定模板版本。

- **AC\-109**：高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。

- **AC\-110**：完成叶子且无后续去向、明示结束或转冷成功时记录任务结束及原因。下发规则命中后暂停续培并登记本轮下发事项。未选意向门店时进入「下发待确认」；门店、目标及字段齐全后按审核设置办理。已实际下发的任务终止后续培育。

- **AC\-113**：AI 外呼按模板选定的同租户 AI 外呼任务 ID 关联当轮，记录实际目标身份，执行可追溯到原培育任务及当次呼叫。原型以待执行登记验证目标，不发起生产外呼。

- **AC\-114**：预外呼按模板选定的同租户预外呼任务 ID 关联当轮，记录实际目标身份。真实承接以坐席实际接听为准，可沿原培育任务和当次呼叫追溯。

- **AC\-115**：人工外呼使用工作台和云呼叫人工外呼能力，执行可追溯到原培育任务及当次呼叫。

- **AC\-120**：时段外保留原轮待分配，不扣配额，不到点自动补派。 无合格候选时保留原轮待分配。分配审核分别显示非工作时间、当天暂无符合条件的坐席排班或工作时间／排班配置待核对。 上班后管理员可复核工作时间、当天排班及承接资格并指派。

- **AC\-121**：实际呼叫分别记录并关联原轮及当次话单。人工或预外呼同轮重拨由坐席正式提交回访；AI 业务结果沿原轮和当次呼叫归集。正式提交已有本轮表单的回访时，在原任务和轮次保存分类版本、摘要字段 ID 和保存键。本轮草稿、话单及仅用于轮次判定的 AI 回包不作为正式回访。 AI 外呼使用原任务本轮正式保存的 AI 结果进入培育与下发判定。填写联动的固定值、限制选项、预填和必填校验均不参与 AI 外呼结果办理，也不拦截原轮。

- **AC\-122**：同一任务逐次关联回访与当次话单，人工、AI 和预外呼各可核对独立话单。后续策略仅使用已完成上一轮所对应的实际渠道标签。

- **AC\-123**：话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。

- **AC\-126**：紧邻上一轮同为企微时，上一轮坐席仍可承接且企微账号有效则由其接续。本次推送使用本轮企微回访编号，与上一轮独立。

- **AC\-131**：按原任务关联回访生成移交包，携带原培育任务 ID 及本轮企微回访记录 ID。原型由本轮承接坐席在培育工作台模拟推送。

- **AC\-134**：进展和完成回包均核对与移交包相同的原培育任务 ID 与本轮企微回访记录 ID，并归到该任务的该轮次。本地模拟一并核对当前轮次 ID。

- **AC\-116**：目标任务不可用或状态待核时，保留原轮待处理并显示原因，不切换到另一任务。派发失败或排队但未实际执行时记实际状态。尚未接听的预外呼不按已承接处理。

- **AC\-241**：接入后或续轮时命中转冷，记录原任务、执行轮次和结束原因，将线索交给指定 ID 的本租户冷线索分类分配规则。目标办理成功后结束原任务并保留版本和关联结果。

- **AC\-242**：目标规则不可用时原任务留在本轮待处理，恢复后按原轮重试。保存失败不得产生部分转冷记录或重复目标任务。

- **AC\-245**：有权负责坐席在原任务能找到「下发待确认」事项及零门店原因，并在同一任务、轮次和模板版本下补充确认门店后续办。已有完整有效的本轮门店且免审时自动提交；提审、匹配核对及驳回重提沿原办理入口。原生或派生归属按 AC\-574 核对。

- **AC\-246**：已有逐线索流水中，原生线索本地编码等于传入编码，派生线索保留独立本地编码且传入编码为 null。确认、重试或本方保存失败不得造成重复办理。本轮已有有效门店时沿该集合办理；本轮原为空时在「下发待确认」事项中确认的门店须能与原空值分别追溯。原生归属与门店集合不一致时见 AC\-574。

- **AC\-108**：每轮有效完成后先按任务绑定的下发模板判断。企微仅由有效完成回包触发。明确未命中且无应待处理缺口时，才以完成父策略为上一轮判其直属后续组。续培沿原任务开启下一轮。完成叶子或直属组、兜底均无可执行去向时结束。

- **AC\-248**：配置 R1、R2、R3 三条接入策略，并配置 R1\-A、R1\-B、R1\-C 的不同第二轮去向及各组之后的策略。客户只沿已实际命中的父策略推进，各层仅在本组普通规则明确均未命中时走本组兜底。任务可追溯实际策略路径、兜底标记和对应轮次。

- **AC\-137**：本轮首次推送成功时起算。收到同任务同轮次的有效进展回包即记为已跟进，保留原任务和轮次，按系统收到该有效进展的时间重新计时。

- **AC\-138**：进行中的轮次连续满 7 天及以内不提示。连续超过 7 天仍无新的有效企微回包时标记「企微跟进异常」，在培育工作台提醒当前承接坐席。

- **AC\-270**：运行时应用未配置、查询超时、返回缺失或结果不可核实时，本规则预评级条件按事实缺失保留待处理。该状态保持原任务、原轮次及同组优先级，取得有效结果后沿原轮重新评估。

- **AC\-271**：优先级按当前策略组执行。高优先级本次适用规则缺预评级证据时保留待处理，只有获得有效结果且确认未命中后才可继续比较后续规则或兜底。来件中的同名字段和外部主动推送的智能预测均不得充当本次预评级查询结果。

- **AC\-289**：本人任务列表按适用工作模式和当前轮实际去向展示各办理队列。本轮规则已命中且零门店的事项在现有待下发办理入口按「下发待确认」展示，和待提审、审核中、已下发依状态区分。免审且资料齐全的任务自动提交后进入实际发送记录。

- **AC\-571**：零门店第一次命中时即登记原任务 ID、轮次、绑定模板版本、命中类型和目标渠道，标为「下发待确认」，原因是本轮未选择意向门店。同轮重复完成或刷新只看到同一事项。此时无发送请求、成功数或回执；由有权负责人员核对，明确补充确认门店后复用原事项，重新核验并按原渠道及审核设置续办。已有选择但仅名称、来源冲突、门店停用或映射失败时，列明相应问题，核对全量通过后提交，不能默发有效子集。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-019。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-019

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
