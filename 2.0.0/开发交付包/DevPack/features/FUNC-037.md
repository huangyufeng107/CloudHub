# 智能填充当前回访表单的空白字段 · FUNC\-037

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

接通后的智能填单使用本租户启用的关联，返回时只补本次同轮仍为空的可填字段。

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

- [智能填充当前回访表单的空白字段 · LOCAL\-037](../local-logic/LOCAL-037.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：当前通话已接通，坐席点击回访表单的「智能填单」

- 有权办理当前培育任务的承接坐席
- 智能培育系统负责触发检查、按填单关联提交当次通话、应用可用返回值及页面反馈。外部智能体负责生成候选字段值。API\-013 按 G2 使用逻辑接口和模拟结果。

### 处理步骤

1. **LOCAL\-037\-STEP\-01**：在当次通话已接通时接收坐席发起

2. **LOCAL\-037\-STEP\-02**：使用本租户的智能填单专用智能体 ID 提交当次通话记录

3. **LOCAL\-037\-STEP\-03**：接收候选字段值，仅填充当前回访表单返回时仍为空的字段

4. **LOCAL\-037\-STEP\-04**：当前表单有效接触状态为已接通/正常接通时填单可用；仅旧无字段表单回退电话接通/话后状态。收到本次响应后复核用户、租户、同次呼叫、任务、轮次与有效绑定，只补仍为空的可填字段，保留 0、已选多选及等待期间手工输入。换任务／轮次、旧响应、未接通、未配置、超时或返回不可用不覆盖表单，可继续人工。

5. **LOCAL\-037\-STEP\-05**：智能填单只补当前可填且仍空字段，并排除接触状态；按钮和提示以当前表单有效接通选项实时联动。旧表单无接触状态字段时才回退电话接通状态，不让旧电话字段阻断已选择的有效表单。

6. **LOCAL\-037\-STEP\-06**：当前表单有接触状态字段时，以当前有效选项为准：选择已接通/正常接通后联动启用智能填单，未选、非接通或选项失效时禁用并说明原因。仅旧无该字段表单回退当前电话的接通/话后状态。点击后使用智能体关联的百炼接口引用提交可用的本次业务材料；返回只补仍空字段并排除接触状态，已有值保留，失败可继续人工办理。

7. **LOCAL\-037\-STEP\-07**：发起与返回均核对当前账号、租户、任务、轮次、表单接触状态来源和所选值、原次请求及准确接口引用/版本；只补仍为空的可填字段，保留0、已选多选和等待期间手输。切换对象/接触状态、旧响应、关联失效、超时或不可用结果不覆盖表单。

8. **LOCAL\-037\-STEP\-08**：同轮保留智能填单建议、超时/失败及请求依据；正式提交后仅最近有效建议待审核。管理员、超管在授权租户对照建议和最终提交，经确认通过或驳回（原因必填），记录操作者和时间，不改写回访或阻塞培育。四条模拟记录仅供演示。

### 分支与异常

- **LOCAL\-037\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，通话未接通时按钮无法发起调用。。

- **LOCAL\-037\-BRANCH\-02**：当出现本项所述的异常、权限或判定问题，智能填单关联未配置时直接显示缺省值，人工可继续办理。。

- **LOCAL\-037\-BRANCH\-03**：当出现本项所述的异常、权限或判定问题，智能体调用超时或结果不可用时显示缺省值，人工可继续填写并提交。。

### 完成后的状态

- 接通后的智能填单使用本租户启用的关联，返回时只补本次同轮仍为空的可填字段。

## 本功能明确关联的字段

这些关系来自已声明的页面／局部说明；字段仍可能被其他功能复用。

- [APP ID（百炼候选） · FIELD\-037](../field-specs.md#FIELD-037)；依据：[智能填充当前回访表单的空白字段 · LOCAL\-037](../local-logic/LOCAL-037.md)

- [Workspace ID（部分业务空间／地域条件） · FIELD\-038](../field-specs.md#FIELD-038)；依据：[智能填充当前回访表单的空白字段 · LOCAL\-037](../local-logic/LOCAL-037.md)

- [通用输入（具体参数随选型） · FIELD\-039](../field-specs.md#FIELD-039)；依据：[智能填充当前回访表单的空白字段 · LOCAL\-037](../local-logic/LOCAL-037.md)

- [通用应用输出／请求标识（具体参数随选型） · FIELD\-040](../field-specs.md#FIELD-040)；依据：[智能填充当前回访表单的空白字段 · LOCAL\-037](../local-logic/LOCAL-037.md)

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

- **AC\-227**：当前表单有接触状态字段时，以当前有效选项为准：选择已接通/正常接通后联动启用智能填单，未选、非接通或选项失效时禁用并说明原因。仅旧无该字段表单回退当前电话的接通/话后状态。点击后使用智能体关联的百炼接口引用提交可用的本次业务材料；返回只补仍空字段并排除接触状态，已有值保留，失败可继续人工办理。

- **AC\-288**：发起与返回均核对当前账号、租户、任务、轮次、表单接触状态来源和所选值、原次请求及准确接口引用/版本；只补仍为空的可填字段，保留0、已选多选和等待期间手输。切换对象/接触状态、旧响应、关联失效、超时或不可用结果不覆盖表单。

- **AC\-459**：智能填单只补当前可填且仍空字段，并排除接触状态；按钮和提示以当前表单有效接通选项实时联动。旧表单无接触状态字段时才回退电话接通状态，不让旧电话字段阻断已选择的有效表单。

- **AC\-533**：同轮保留智能填单建议、超时/失败及请求依据；正式提交后仅最近有效建议待审核。管理员、超管在授权租户对照建议和最终提交，经确认通过或驳回（原因必填），记录操作者和时间，不改写回访或阻塞培育。四条模拟记录仅供演示。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-037。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-037

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
