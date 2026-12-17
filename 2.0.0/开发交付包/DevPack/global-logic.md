# 全局逻辑说明

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

全局规则只在此定义，局部说明和任务通过编号引用；调整全局规则后需重新检查所有引用与测试。

## 系统目标与边界

全量 2.0.0 当前原型从授权与配置、线索接入、培育五队列和电话回访到下发、报表、质检及资源维护。 r20 重点细化普通下发字段取值、摘要字段绑定以及同次 AI 通话的已保存结果。 r22 更新 AI 外呼意向下发与低质下发的当前条件字段，保留旧规则执行口径。

平台负责权限、线索接入、任务轮次、工作台和下发等业务流程。外部供应商提供真实执行与接收证据，当前范围按可核字段和原请求归属。

## 参与角色

- 有权业务用户
- 云培育中心
- 外部授权应用

## 全局不变规则

<a id="GR-AUTH"></a>

### GR-AUTH

同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

来源条目：features:FUNC-001, decisions:CURRENT-RELEASE-CHANGE-007, decisions:CURRENT-RELEASE-CHANGE-008, decisions:CURRENT-RELEASE-CHANGE-009, decisions:CURRENT-RELEASE-CHANGE-010, decisions:CURRENT-RELEASE-CHANGE-028, interfaces:API-003, interfaces:API-019, interfaces:API-021, interfaces:API-031, open_items:ISSUE-001, open_items:ISSUE-003, open_items:ISSUE-004, open_items:ISSUE-006, open_items:ISSUE-008, open_items:ISSUE-009, open_items:ISSUE-011, open_items:ISSUE-027, pages:PAGE-2003/source_specs/0/actions/0, pages:PAGE-2003/source_specs/0/actions/1, pages:PAGE-WORKSPACE/source_specs/0/actions/0, pages:PAGE-WORKSPACE/source_specs/0/actions/1, pages:PAGE-WORKSPACE/source_specs/0/actions/2, pages:PAGE-WORKSPACE/source_specs/0/actions/3, rules:BR-001, rules:BR-004, rules:BR-005, rules:BR-006, rules:BR-008, rules:BR-236, rules:BR-267, rules:BR-268, scenarios:SC-001/alternate_flows/0, scenarios:SC-001/alternate_flows/0/steps/0, scenarios:SC-001/main_flow/0, scenarios:SC-001/main_flow/1, scenarios:SC-001/main_flow/2, scenarios:SC-001/main_flow/3, scenarios:SC-001/postconditions/0, scenarios:SC-001/preconditions/0, scenarios:SC-003/alternate_flows/0, scenarios:SC-003/alternate_flows/0/steps/0, scenarios:SC-003/alternate_flows/1, scenarios:SC-003/alternate_flows/1/steps/0, scenarios:SC-003/main_flow/0, scenarios:SC-003/main_flow/1, scenarios:SC-003/main_flow/2, scenarios:SC-003/postconditions/0, scenarios:SC-003/preconditions/0, scenarios:SC-004/main_flow/0, scenarios:SC-004/main_flow/1, scenarios:SC-004/main_flow/2, scenarios:SC-004/postconditions/0, scenarios:SC-004/preconditions/0, scenarios:SC-005/alternate_flows/0, scenarios:SC-005/alternate_flows/0/steps/0, scenarios:SC-005/alternate_flows/1, scenarios:SC-005/alternate_flows/1/steps/0, scenarios:SC-005/alternate_flows/2, scenarios:SC-005/alternate_flows/2/steps/0, scenarios:SC-005/alternate_flows/2/steps/1, scenarios:SC-005/main_flow/0, scenarios:SC-005/main_flow/1, scenarios:SC-005/main_flow/2, scenarios:SC-005/postconditions/0, scenarios:SC-005/preconditions/0, scenarios:SC-007/alternate_flows/0, scenarios:SC-007/alternate_flows/0/steps/0, scenarios:SC-007/alternate_flows/1, scenarios:SC-007/alternate_flows/1/steps/0, scenarios:SC-007/alternate_flows/2, scenarios:SC-007/alternate_flows/2/steps/0, scenarios:SC-007/main_flow/0, scenarios:SC-007/main_flow/1, scenarios:SC-007/main_flow/2, scenarios:SC-007/main_flow/3, scenarios:SC-007/main_flow/4, scenarios:SC-007/main_flow/5, scenarios:SC-007/postconditions/0, scenarios:SC-007/preconditions/0, scenarios:SC-007/preconditions/1, scenarios:SC-161/alternate_flows/0, scenarios:SC-161/alternate_flows/0/steps/0, scenarios:SC-161/main_flow/0, scenarios:SC-161/main_flow/1, scenarios:SC-161/postconditions/0, scenarios:SC-161/preconditions/0, sections:SECTION-AUTH, sequences:SEQ-001/messages/0, sequences:SEQ-001/messages/1, sequences:SEQ-001/messages/2, sequences:SEQ-001/messages/3, sequences:SEQ-001/messages/4, sequences:SEQ-003/messages/0, sequences:SEQ-003/messages/1, sequences:SEQ-003/messages/2, sequences:SEQ-003/messages/3, sequences:SEQ-003/messages/4, sequences:SEQ-004/messages/0, sequences:SEQ-004/messages/1, sequences:SEQ-004/messages/2, sequences:SEQ-005/messages/0, sequences:SEQ-005/messages/1, sequences:SEQ-005/messages/2, sequences:SEQ-005/messages/3, sequences:SEQ-005/messages/4, sequences:SEQ-005/messages/5, sequences:SEQ-005/messages/6, sequences:SEQ-005/messages/7, sequences:SEQ-007/messages/0, sequences:SEQ-007/messages/1, sequences:SEQ-007/messages/10, sequences:SEQ-007/messages/11, sequences:SEQ-007/messages/12, sequences:SEQ-007/messages/2, sequences:SEQ-007/messages/3, sequences:SEQ-007/messages/4, sequences:SEQ-007/messages/5, sequences:SEQ-007/messages/6, sequences:SEQ-007/messages/7, sequences:SEQ-007/messages/8, sequences:SEQ-007/messages/9, sequences:SEQ-161/messages/0, sequences:SEQ-161/messages/1, sequences:SEQ-161/messages/2, sequences:SEQ-161/messages/3

验证：CHECK-AC-001-AUTH

<a id="GR-SEAT"></a>

### GR-SEAT

人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

来源条目：features:FUNC-006, decisions:CURRENT-RELEASE-CHANGE-033, decisions:CURRENT-RELEASE-CHANGE-034, pages:PAGE-21014/source_specs/0/actions/0, pages:PAGE-2210/source_specs/0/actions/0, rules:BR-007, scenarios:SC-006/alternate_flows/0, scenarios:SC-006/alternate_flows/0/steps/0, scenarios:SC-006/alternate_flows/1, scenarios:SC-006/alternate_flows/1/steps/0, scenarios:SC-006/main_flow/0, scenarios:SC-006/main_flow/1, scenarios:SC-006/main_flow/2, scenarios:SC-006/postconditions/0, scenarios:SC-006/preconditions/0, scenarios:SC-071/alternate_flows/0, scenarios:SC-071/alternate_flows/0/steps/0, scenarios:SC-071/main_flow/0, scenarios:SC-071/main_flow/1, scenarios:SC-071/main_flow/2, scenarios:SC-071/postconditions/0, scenarios:SC-071/preconditions/0, sections:SECTION-SEAT, sequences:SEQ-006/messages/0, sequences:SEQ-006/messages/1, sequences:SEQ-006/messages/2, sequences:SEQ-006/messages/3, sequences:SEQ-006/messages/4, sequences:SEQ-071/messages/0, sequences:SEQ-071/messages/1, sequences:SEQ-071/messages/2, sequences:SEQ-071/messages/3

验证：CHECK-AC-013-SEAT

<a id="GR-INTAKE"></a>

### GR-INTAKE

保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

来源条目：features:FUNC-002, decisions:CURRENT-RELEASE-CHANGE-017, decisions:CURRENT-RELEASE-CHANGE-018, decisions:CURRENT-RELEASE-CHANGE-019, interfaces:API-001, interfaces:API-002, interfaces:API-020, interfaces:API-022, open_items:ISSUE-002, open_items:ISSUE-005, open_items:ISSUE-012, open_items:ISSUE-014, open_items:ISSUE-016, open_items:ISSUE-023, open_items:ISSUE-026, open_items:ISSUE-028, open_items:ISSUE-029, open_items:ISSUE-030, pages:PAGE-2204/source_specs/0/actions/0, pages:PAGE-2204/source_specs/0/actions/1, pages:PAGE-2204/source_specs/0/actions/2, pages:PAGE-2204/source_specs/0/actions/3, pages:PAGE-2204/source_specs/0/actions/4, pages:PAGE-2204/source_specs/1/actions/0, pages:PAGE-2204/source_specs/1/actions/1, pages:PAGE-2226/source_specs/0/actions/0, rules:BR-002, rules:BR-003, rules:BR-009, rules:BR-010, rules:BR-011, rules:BR-013, rules:BR-014, rules:BR-015, rules:BR-031, rules:BR-032, rules:BR-055, rules:BR-080, rules:BR-084, rules:BR-090, rules:BR-095, rules:BR-105, rules:BR-106, rules:BR-115, rules:BR-116, rules:BR-117, rules:BR-120, rules:BR-233, rules:BR-238, rules:BR-241, rules:BR-242, rules:BR-252, rules:BR-266, scenarios:SC-002/alternate_flows/0, scenarios:SC-002/alternate_flows/0/steps/0, scenarios:SC-002/alternate_flows/0/steps/1, scenarios:SC-002/main_flow/0, scenarios:SC-002/main_flow/1, scenarios:SC-002/main_flow/2, scenarios:SC-002/main_flow/3, scenarios:SC-002/postconditions/0, scenarios:SC-002/preconditions/0, scenarios:SC-008/main_flow/0, scenarios:SC-008/main_flow/1, scenarios:SC-008/main_flow/2, scenarios:SC-008/postconditions/0, scenarios:SC-008/preconditions/0, scenarios:SC-009/alternate_flows/0, scenarios:SC-009/alternate_flows/0/steps/0, scenarios:SC-009/alternate_flows/1, scenarios:SC-009/alternate_flows/1/steps/0, scenarios:SC-009/alternate_flows/1/steps/1, scenarios:SC-009/alternate_flows/2, scenarios:SC-009/alternate_flows/2/steps/0, scenarios:SC-009/main_flow/0, scenarios:SC-009/main_flow/1, scenarios:SC-009/main_flow/2, scenarios:SC-009/main_flow/3, scenarios:SC-009/postconditions/0, scenarios:SC-009/preconditions/0, scenarios:SC-011/alternate_flows/0, scenarios:SC-011/alternate_flows/0/steps/0, scenarios:SC-011/alternate_flows/1, scenarios:SC-011/alternate_flows/1/steps/0, scenarios:SC-011/alternate_flows/1/steps/1, scenarios:SC-011/alternate_flows/1/steps/2, scenarios:SC-011/alternate_flows/10, scenarios:SC-011/alternate_flows/10/steps/0, scenarios:SC-011/alternate_flows/11, scenarios:SC-011/alternate_flows/11/steps/0, scenarios:SC-011/alternate_flows/12, scenarios:SC-011/alternate_flows/12/steps/0, scenarios:SC-011/alternate_flows/13, scenarios:SC-011/alternate_flows/13/steps/0, scenarios:SC-011/alternate_flows/2, scenarios:SC-011/alternate_flows/2/steps/0, scenarios:SC-011/alternate_flows/3, scenarios:SC-011/alternate_flows/3/steps/0, scenarios:SC-011/alternate_flows/4, scenarios:SC-011/alternate_flows/4/steps/0, scenarios:SC-011/alternate_flows/5, scenarios:SC-011/alternate_flows/5/steps/0, scenarios:SC-011/alternate_flows/6, scenarios:SC-011/alternate_flows/6/steps/0, scenarios:SC-011/alternate_flows/7, scenarios:SC-011/alternate_flows/7/steps/0, scenarios:SC-011/alternate_flows/8, scenarios:SC-011/alternate_flows/8/steps/0, scenarios:SC-011/alternate_flows/9, scenarios:SC-011/alternate_flows/9/steps/0, scenarios:SC-011/main_flow/0, scenarios:SC-011/main_flow/1, scenarios:SC-011/main_flow/2, scenarios:SC-011/main_flow/3, scenarios:SC-011/main_flow/4, scenarios:SC-011/main_flow/5, scenarios:SC-011/postconditions/0, scenarios:SC-011/preconditions/0, scenarios:SC-022/alternate_flows/0, scenarios:SC-022/alternate_flows/0/steps/0, scenarios:SC-022/alternate_flows/1, scenarios:SC-022/alternate_flows/1/steps/0, scenarios:SC-022/alternate_flows/2, scenarios:SC-022/alternate_flows/2/steps/0, scenarios:SC-022/alternate_flows/3, scenarios:SC-022/alternate_flows/3/steps/0, scenarios:SC-022/alternate_flows/4, scenarios:SC-022/alternate_flows/4/steps/0, scenarios:SC-022/main_flow/0, scenarios:SC-022/main_flow/1, scenarios:SC-022/main_flow/2, scenarios:SC-022/postconditions/0, scenarios:SC-022/preconditions/0, scenarios:SC-040/alternate_flows/0, scenarios:SC-040/alternate_flows/0/steps/0, scenarios:SC-040/alternate_flows/1, scenarios:SC-040/alternate_flows/1/steps/0, scenarios:SC-040/alternate_flows/2, scenarios:SC-040/alternate_flows/2/steps/0, scenarios:SC-040/main_flow/0, scenarios:SC-040/main_flow/1, scenarios:SC-040/main_flow/2, scenarios:SC-040/postconditions/0, scenarios:SC-040/postconditions/1, scenarios:SC-040/preconditions/0, scenarios:SC-042/main_flow/0, scenarios:SC-042/main_flow/1, scenarios:SC-042/postconditions/0, scenarios:SC-042/preconditions/0, scenarios:SC-096/alternate_flows/0, scenarios:SC-096/alternate_flows/0/steps/0, scenarios:SC-096/alternate_flows/1, scenarios:SC-096/alternate_flows/1/steps/0, scenarios:SC-096/alternate_flows/2, scenarios:SC-096/alternate_flows/2/steps/0, scenarios:SC-096/alternate_flows/3, scenarios:SC-096/alternate_flows/3/steps/0, scenarios:SC-096/main_flow/0, scenarios:SC-096/main_flow/1, scenarios:SC-096/main_flow/2, scenarios:SC-096/main_flow/3, scenarios:SC-096/postconditions/0, scenarios:SC-096/preconditions/0, scenarios:SC-097/alternate_flows/0, scenarios:SC-097/alternate_flows/0/steps/0, scenarios:SC-097/alternate_flows/1, scenarios:SC-097/alternate_flows/1/steps/0, scenarios:SC-097/alternate_flows/2, scenarios:SC-097/alternate_flows/2/steps/0, scenarios:SC-097/main_flow/0, scenarios:SC-097/main_flow/1, scenarios:SC-097/main_flow/2, scenarios:SC-097/main_flow/3, scenarios:SC-097/postconditions/0, scenarios:SC-097/preconditions/0, scenarios:SC-099/alternate_flows/0, scenarios:SC-099/alternate_flows/0/steps/0, scenarios:SC-099/main_flow/0, scenarios:SC-099/main_flow/1, scenarios:SC-099/main_flow/2, scenarios:SC-099/main_flow/3, scenarios:SC-099/postconditions/0, scenarios:SC-099/preconditions/0, scenarios:SC-158/alternate_flows/0, scenarios:SC-158/alternate_flows/0/steps/0, scenarios:SC-158/main_flow/0, scenarios:SC-158/main_flow/1, scenarios:SC-158/main_flow/2, scenarios:SC-158/postconditions/0, scenarios:SC-158/preconditions/0, sections:SECTION-INTAKE, sequences:SEQ-002/messages/0, sequences:SEQ-002/messages/1, sequences:SEQ-002/messages/2, sequences:SEQ-002/messages/3, sequences:SEQ-002/messages/4, sequences:SEQ-002/messages/5, sequences:SEQ-008/messages/0, sequences:SEQ-008/messages/1, sequences:SEQ-008/messages/2, sequences:SEQ-009/messages/0, sequences:SEQ-009/messages/1, sequences:SEQ-009/messages/2, sequences:SEQ-009/messages/3, sequences:SEQ-009/messages/4, sequences:SEQ-009/messages/5, sequences:SEQ-009/messages/6, sequences:SEQ-009/messages/7, sequences:SEQ-011/messages/0, sequences:SEQ-011/messages/1, sequences:SEQ-011/messages/10, sequences:SEQ-011/messages/11, sequences:SEQ-011/messages/12, sequences:SEQ-011/messages/13, sequences:SEQ-011/messages/14, sequences:SEQ-011/messages/15, sequences:SEQ-011/messages/16, sequences:SEQ-011/messages/17, sequences:SEQ-011/messages/18, sequences:SEQ-011/messages/19, sequences:SEQ-011/messages/2, sequences:SEQ-011/messages/20, sequences:SEQ-011/messages/21, sequences:SEQ-011/messages/22, sequences:SEQ-011/messages/23, sequences:SEQ-011/messages/24, sequences:SEQ-011/messages/3, sequences:SEQ-011/messages/4, sequences:SEQ-011/messages/5, sequences:SEQ-011/messages/6, sequences:SEQ-011/messages/7, sequences:SEQ-011/messages/8, sequences:SEQ-011/messages/9, sequences:SEQ-022/messages/0, sequences:SEQ-022/messages/1, sequences:SEQ-022/messages/2, sequences:SEQ-022/messages/3, sequences:SEQ-022/messages/4, sequences:SEQ-022/messages/5, sequences:SEQ-022/messages/6, sequences:SEQ-022/messages/7, sequences:SEQ-040/messages/0, sequences:SEQ-040/messages/1, sequences:SEQ-040/messages/10, sequences:SEQ-040/messages/2, sequences:SEQ-040/messages/3, sequences:SEQ-040/messages/4, sequences:SEQ-040/messages/5, sequences:SEQ-040/messages/6, sequences:SEQ-040/messages/7, sequences:SEQ-040/messages/8, sequences:SEQ-040/messages/9, sequences:SEQ-042/messages/0, sequences:SEQ-042/messages/1, sequences:SEQ-077/messages/0, sequences:SEQ-077/messages/1, sequences:SEQ-077/messages/10, sequences:SEQ-077/messages/2, sequences:SEQ-077/messages/3, sequences:SEQ-077/messages/4, sequences:SEQ-077/messages/5, sequences:SEQ-077/messages/6, sequences:SEQ-077/messages/7, sequences:SEQ-077/messages/8, sequences:SEQ-077/messages/9, sequences:SEQ-078/messages/0, sequences:SEQ-078/messages/1, sequences:SEQ-078/messages/2, sequences:SEQ-078/messages/3, sequences:SEQ-078/messages/4, sequences:SEQ-078/messages/5, sequences:SEQ-078/messages/6, sequences:SEQ-099/messages/0, sequences:SEQ-099/messages/1, sequences:SEQ-099/messages/2, sequences:SEQ-099/messages/3, sequences:SEQ-099/messages/4, sequences:SEQ-158/messages/0, sequences:SEQ-158/messages/1, sequences:SEQ-158/messages/2, sequences:SEQ-158/messages/3, sequences:SEQ-158/messages/4

验证：CHECK-AC-003-INTAKE

<a id="GR-CUSTOMER"></a>

### GR-CUSTOMER

使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。 唯一末次回访按保存时间确定。AI 摘要按原任务、原轮、同次 AI 通话读取四项。

来源条目：features:FUNC-157, decisions:CURRENT-RELEASE-CHANGE-022, pages:PAGE-2203/source_specs/0/actions/0, rules:BR-210, rules:BR-262, rules:BR-263, scenarios:SC-147/alternate_flows/0, scenarios:SC-147/alternate_flows/0/steps/0, scenarios:SC-147/main_flow/0, scenarios:SC-147/main_flow/1, scenarios:SC-147/main_flow/2, scenarios:SC-147/main_flow/3, scenarios:SC-147/postconditions/0, scenarios:SC-147/preconditions/0, sections:SECTION-CUSTOMER, sequences:SEQ-147/messages/0, sequences:SEQ-147/messages/1, sequences:SEQ-147/messages/2, sequences:SEQ-147/messages/3, sequences:SEQ-147/messages/4, sequences:SEQ-147/messages/5, sequences:SEQ-147/messages/6, sequences:SEQ-147/messages/7, sequences:SEQ-147/messages/8, decisions:R20-FROZEN-BASELINE

验证：CHECK-AC-455-CUSTOMER

<a id="GR-FIELDS"></a>

### GR-FIELDS

保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。 末次回访摘要来源按二级分类和启用填写字段绑定，正式回访保存当时分类版本及字段身份。

来源条目：features:FUNC-009, decisions:CURRENT-RELEASE-CHANGE-011, decisions:CURRENT-RELEASE-CHANGE-012, decisions:CURRENT-RELEASE-CHANGE-013, decisions:CURRENT-RELEASE-CHANGE-014, decisions:CURRENT-RELEASE-CHANGE-015, decisions:CURRENT-RELEASE-CHANGE-016, decisions:CURRENT-RELEASE-CHANGE-030, decisions:CURRENT-RELEASE-CHANGE-048, decisions:CURRENT-RELEASE-CHANGE-051, interfaces:API-030, pages:PAGE-2006/source_specs/0/actions/0, pages:PAGE-2006/source_specs/0/actions/1, pages:PAGE-21007/source_specs/0/actions/0, pages:PAGE-21007/source_specs/0/actions/1, pages:PAGE-21007/source_specs/0/actions/2, pages:PAGE-21007/source_specs/0/actions/3, pages:PAGE-21007/source_specs/0/actions/4, pages:PAGE-21007/source_specs/0/actions/5, pages:PAGE-21007/source_specs/0/actions/6, pages:PAGE-21016/source_specs/0/actions/0, pages:PAGE-2223/source_specs/0/actions/0, pages:PAGE-2223/source_specs/1/actions/0, rules:BR-158, rules:BR-159, rules:BR-231, rules:BR-234, scenarios:SC-104/alternate_flows/0, scenarios:SC-104/alternate_flows/0/steps/0, scenarios:SC-104/main_flow/0, scenarios:SC-104/main_flow/1, scenarios:SC-104/main_flow/2, scenarios:SC-104/main_flow/3, scenarios:SC-104/postconditions/0, scenarios:SC-104/preconditions/0, scenarios:SC-105/alternate_flows/0, scenarios:SC-105/alternate_flows/0/steps/0, scenarios:SC-105/main_flow/0, scenarios:SC-105/main_flow/1, scenarios:SC-105/main_flow/2, scenarios:SC-105/main_flow/3, scenarios:SC-105/postconditions/0, scenarios:SC-105/preconditions/0, scenarios:SC-156/alternate_flows/0, scenarios:SC-156/alternate_flows/0/steps/0, scenarios:SC-156/main_flow/0, scenarios:SC-156/main_flow/1, scenarios:SC-156/main_flow/2, scenarios:SC-156/main_flow/3, scenarios:SC-156/postconditions/0, scenarios:SC-156/preconditions/0, scenarios:SC-159/alternate_flows/0, scenarios:SC-159/alternate_flows/0/steps/0, scenarios:SC-159/main_flow/0, scenarios:SC-159/main_flow/1, scenarios:SC-159/main_flow/2, scenarios:SC-159/postconditions/0, scenarios:SC-159/preconditions/0, sections:SECTION-FIELDS, sequences:SEQ-104/messages/0, sequences:SEQ-104/messages/1, sequences:SEQ-104/messages/2, sequences:SEQ-104/messages/3, sequences:SEQ-104/messages/4, sequences:SEQ-105/messages/0, sequences:SEQ-105/messages/1, sequences:SEQ-105/messages/2, sequences:SEQ-105/messages/3, sequences:SEQ-105/messages/4, sequences:SEQ-156/messages/0, sequences:SEQ-156/messages/1, sequences:SEQ-156/messages/10, sequences:SEQ-156/messages/11, sequences:SEQ-156/messages/12, sequences:SEQ-156/messages/2, sequences:SEQ-156/messages/3, sequences:SEQ-156/messages/4, sequences:SEQ-156/messages/5, sequences:SEQ-156/messages/6, sequences:SEQ-156/messages/7, sequences:SEQ-156/messages/8, sequences:SEQ-156/messages/9, sequences:SEQ-159/messages/0, sequences:SEQ-159/messages/1, sequences:SEQ-159/messages/2, sequences:SEQ-159/messages/3, sequences:SEQ-159/messages/4, sequences:SEQ-159/messages/5, decisions:R20-FROZEN-BASELINE

验证：CHECK-AC-018-FIELDS

<a id="GR-RULES"></a>

### GR-RULES

启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。 填写联动仅用于人工外呼和预外呼的坐席回访，两种方式共用规则。AI 外呼使用原轮保存的正式结果，联动的限制、固定值、预填与条件必填均不参与。

来源条目：features:FUNC-011, decisions:CURRENT-RELEASE-CHANGE-002, decisions:CURRENT-RELEASE-CHANGE-005, decisions:CURRENT-RELEASE-CHANGE-023, decisions:CURRENT-RELEASE-CHANGE-024, decisions:CURRENT-RELEASE-CHANGE-025, decisions:CURRENT-RELEASE-CHANGE-029, decisions:CURRENT-RELEASE-CHANGE-032, interfaces:API-012, interfaces:API-023, interfaces:API-024, interfaces:API-025, open_items:ISSUE-013, open_items:ISSUE-015, open_items:ISSUE-022, pages:PAGE-21011/source_specs/0/actions/0, pages:PAGE-21011/source_specs/0/actions/2, pages:PAGE-21011/source_specs/0/actions/3, pages:PAGE-21011/source_specs/0/actions/4, pages:PAGE-21011/source_specs/0/actions/5, pages:PAGE-21011/source_specs/0/actions/6, pages:PAGE-21011/source_specs/0/actions/7, pages:PAGE-21011/source_specs/0/actions/8, pages:PAGE-21011/source_specs/0/actions/9, pages:PAGE-21012/source_specs/0/actions/0, pages:PAGE-21012/source_specs/0/actions/2, pages:PAGE-21012/source_specs/0/actions/3, pages:PAGE-21012/source_specs/0/actions/4, pages:PAGE-21012/source_specs/0/actions/5, pages:PAGE-21012/source_specs/0/actions/6, pages:PAGE-21012/source_specs/0/actions/7, pages:PAGE-21013/source_specs/0/actions/1, pages:PAGE-21013/source_specs/0/actions/2, pages:PAGE-21013/source_specs/0/actions/3, pages:PAGE-21013/source_specs/0/actions/4, pages:PAGE-21013/source_specs/0/actions/5, pages:PAGE-21025/source_specs/0/actions/0, pages:PAGE-21026/source_specs/0/actions/0, pages:PAGE-2202/source_specs/0/actions/15, rules:BR-012, rules:BR-030, rules:BR-033, rules:BR-034, rules:BR-046, rules:BR-091, rules:BR-092, rules:BR-093, rules:BR-098, rules:BR-099, rules:BR-100, rules:BR-110, rules:BR-111, rules:BR-112, rules:BR-113, rules:BR-118, rules:BR-119, rules:BR-166, rules:BR-220, rules:BR-221, rules:BR-222, rules:BR-223, rules:BR-225, rules:BR-230, rules:BR-235, rules:BR-237, rules:BR-239, rules:BR-240, rules:BR-253, rules:BR-264, rules:BR-265, scenarios:SC-010/alternate_flows/0, scenarios:SC-010/alternate_flows/0/steps/0, scenarios:SC-010/main_flow/0, scenarios:SC-010/main_flow/1, scenarios:SC-010/main_flow/2, scenarios:SC-010/main_flow/3, scenarios:SC-010/main_flow/4, scenarios:SC-010/postconditions/0, scenarios:SC-010/preconditions/0, scenarios:SC-021/alternate_flows/0, scenarios:SC-021/alternate_flows/0/steps/0, scenarios:SC-021/alternate_flows/1, scenarios:SC-021/alternate_flows/1/steps/0, scenarios:SC-021/alternate_flows/2, scenarios:SC-021/alternate_flows/2/steps/0, scenarios:SC-021/alternate_flows/2/steps/1, scenarios:SC-021/alternate_flows/3, scenarios:SC-021/alternate_flows/3/steps/0, scenarios:SC-021/alternate_flows/4, scenarios:SC-021/alternate_flows/4/steps/0, scenarios:SC-021/alternate_flows/5, scenarios:SC-021/alternate_flows/5/steps/0, scenarios:SC-021/alternate_flows/6, scenarios:SC-021/alternate_flows/6/steps/0, scenarios:SC-021/main_flow/0, scenarios:SC-021/main_flow/1, scenarios:SC-021/main_flow/2, scenarios:SC-021/main_flow/3, scenarios:SC-021/postconditions/0, scenarios:SC-021/preconditions/0, scenarios:SC-023/alternate_flows/0, scenarios:SC-023/alternate_flows/0/steps/0, scenarios:SC-023/alternate_flows/1, scenarios:SC-023/alternate_flows/1/steps/0, scenarios:SC-023/alternate_flows/10, scenarios:SC-023/alternate_flows/10/steps/0, scenarios:SC-023/alternate_flows/2, scenarios:SC-023/alternate_flows/2/steps/0, scenarios:SC-023/alternate_flows/3, scenarios:SC-023/alternate_flows/3/steps/0, scenarios:SC-023/alternate_flows/4, scenarios:SC-023/alternate_flows/4/steps/0, scenarios:SC-023/alternate_flows/5, scenarios:SC-023/alternate_flows/5/steps/0, scenarios:SC-023/alternate_flows/6, scenarios:SC-023/alternate_flows/6/steps/0, scenarios:SC-023/alternate_flows/7, scenarios:SC-023/alternate_flows/7/steps/0, scenarios:SC-023/alternate_flows/8, scenarios:SC-023/alternate_flows/8/steps/0, scenarios:SC-023/alternate_flows/9, scenarios:SC-023/alternate_flows/9/steps/0, scenarios:SC-023/main_flow/0, scenarios:SC-023/main_flow/1, scenarios:SC-023/main_flow/2, scenarios:SC-023/postconditions/0, scenarios:SC-023/preconditions/0, scenarios:SC-033/alternate_flows/0, scenarios:SC-033/alternate_flows/0/steps/0, scenarios:SC-033/alternate_flows/0/steps/1, scenarios:SC-033/alternate_flows/1, scenarios:SC-033/alternate_flows/1/steps/0, scenarios:SC-033/main_flow/0, scenarios:SC-033/main_flow/1, scenarios:SC-033/main_flow/2, scenarios:SC-033/postconditions/0, scenarios:SC-033/preconditions/0, scenarios:SC-095/alternate_flows/0, scenarios:SC-095/alternate_flows/0/steps/0, scenarios:SC-095/alternate_flows/1, scenarios:SC-095/alternate_flows/1/steps/0, scenarios:SC-095/alternate_flows/2, scenarios:SC-095/alternate_flows/2/steps/0, scenarios:SC-095/alternate_flows/3, scenarios:SC-095/alternate_flows/3/steps/0, scenarios:SC-095/main_flow/0, scenarios:SC-095/main_flow/1, scenarios:SC-095/main_flow/2, scenarios:SC-095/main_flow/3, scenarios:SC-095/main_flow/4, scenarios:SC-095/main_flow/5, scenarios:SC-095/main_flow/6, scenarios:SC-095/postconditions/0, scenarios:SC-095/preconditions/0, scenarios:SC-098/alternate_flows/0, scenarios:SC-098/alternate_flows/0/steps/0, scenarios:SC-098/alternate_flows/1, scenarios:SC-098/alternate_flows/1/steps/0, scenarios:SC-098/alternate_flows/2, scenarios:SC-098/alternate_flows/2/steps/0, scenarios:SC-098/alternate_flows/3, scenarios:SC-098/alternate_flows/3/steps/0, scenarios:SC-098/alternate_flows/4, scenarios:SC-098/alternate_flows/4/steps/0, scenarios:SC-098/alternate_flows/5, scenarios:SC-098/alternate_flows/5/steps/0, scenarios:SC-098/main_flow/0, scenarios:SC-098/main_flow/1, scenarios:SC-098/main_flow/2, scenarios:SC-098/main_flow/3, scenarios:SC-098/main_flow/4, scenarios:SC-098/postconditions/0, scenarios:SC-098/preconditions/0, scenarios:SC-150/alternate_flows/0, scenarios:SC-150/alternate_flows/0/steps/0, scenarios:SC-150/alternate_flows/1, scenarios:SC-150/alternate_flows/1/steps/0, scenarios:SC-150/alternate_flows/2, scenarios:SC-150/alternate_flows/2/steps/0, scenarios:SC-150/main_flow/0, scenarios:SC-150/main_flow/1, scenarios:SC-150/main_flow/2, scenarios:SC-150/main_flow/3, scenarios:SC-150/main_flow/4, scenarios:SC-150/main_flow/5, scenarios:SC-150/postconditions/0, scenarios:SC-150/preconditions/0, scenarios:SC-151/alternate_flows/0, scenarios:SC-151/alternate_flows/0/steps/0, scenarios:SC-151/alternate_flows/1, scenarios:SC-151/alternate_flows/1/steps/0, scenarios:SC-151/alternate_flows/2, scenarios:SC-151/alternate_flows/2/steps/0, scenarios:SC-151/alternate_flows/3, scenarios:SC-151/alternate_flows/3/steps/0, scenarios:SC-151/main_flow/0, scenarios:SC-151/main_flow/1, scenarios:SC-151/main_flow/2, scenarios:SC-151/main_flow/3, scenarios:SC-151/main_flow/4, scenarios:SC-151/main_flow/5, scenarios:SC-151/postconditions/0, scenarios:SC-151/preconditions/0, scenarios:SC-155/alternate_flows/0, scenarios:SC-155/alternate_flows/0/steps/0, scenarios:SC-155/main_flow/0, scenarios:SC-155/main_flow/1, scenarios:SC-155/main_flow/2, scenarios:SC-155/postconditions/0, scenarios:SC-155/preconditions/0, scenarios:SC-160/alternate_flows/0, scenarios:SC-160/alternate_flows/0/steps/0, scenarios:SC-160/main_flow/0, scenarios:SC-160/main_flow/1, scenarios:SC-160/main_flow/2, scenarios:SC-160/postconditions/0, scenarios:SC-160/preconditions/0, scenarios:SC-163/alternate_flows/0, scenarios:SC-163/alternate_flows/0/steps/0, scenarios:SC-163/alternate_flows/1, scenarios:SC-163/alternate_flows/1/steps/0, scenarios:SC-163/alternate_flows/2, scenarios:SC-163/alternate_flows/2/steps/0, scenarios:SC-163/main_flow/0, scenarios:SC-163/main_flow/1, scenarios:SC-163/main_flow/2, scenarios:SC-163/main_flow/3, scenarios:SC-163/main_flow/4, scenarios:SC-163/postconditions/0, scenarios:SC-163/postconditions/1, scenarios:SC-163/preconditions/0, sections:SECTION-RULES, sequences:SEQ-010/messages/0, sequences:SEQ-010/messages/1, sequences:SEQ-010/messages/2, sequences:SEQ-010/messages/3, sequences:SEQ-010/messages/4, sequences:SEQ-010/messages/5, sequences:SEQ-021/messages/0, sequences:SEQ-021/messages/1, sequences:SEQ-021/messages/10, sequences:SEQ-021/messages/11, sequences:SEQ-021/messages/12, sequences:SEQ-021/messages/13, sequences:SEQ-021/messages/14, sequences:SEQ-021/messages/15, sequences:SEQ-021/messages/16, sequences:SEQ-021/messages/17, sequences:SEQ-021/messages/18, sequences:SEQ-021/messages/19, sequences:SEQ-021/messages/2, sequences:SEQ-021/messages/20, sequences:SEQ-021/messages/21, sequences:SEQ-021/messages/22, sequences:SEQ-021/messages/3, sequences:SEQ-021/messages/4, sequences:SEQ-021/messages/5, sequences:SEQ-021/messages/6, sequences:SEQ-021/messages/7, sequences:SEQ-021/messages/8, sequences:SEQ-021/messages/9, sequences:SEQ-023/messages/0, sequences:SEQ-023/messages/1, sequences:SEQ-023/messages/10, sequences:SEQ-023/messages/11, sequences:SEQ-023/messages/12, sequences:SEQ-023/messages/13, sequences:SEQ-023/messages/14, sequences:SEQ-023/messages/15, sequences:SEQ-023/messages/16, sequences:SEQ-023/messages/17, sequences:SEQ-023/messages/18, sequences:SEQ-023/messages/19, sequences:SEQ-023/messages/2, sequences:SEQ-023/messages/20, sequences:SEQ-023/messages/21, sequences:SEQ-023/messages/3, sequences:SEQ-023/messages/4, sequences:SEQ-023/messages/5, sequences:SEQ-023/messages/6, sequences:SEQ-023/messages/7, sequences:SEQ-023/messages/8, sequences:SEQ-023/messages/9, sequences:SEQ-033/messages/0, sequences:SEQ-033/messages/1, sequences:SEQ-033/messages/2, sequences:SEQ-033/messages/3, sequences:SEQ-033/messages/4, sequences:SEQ-033/messages/5, sequences:SEQ-076/messages/0, sequences:SEQ-076/messages/1, sequences:SEQ-076/messages/10, sequences:SEQ-076/messages/2, sequences:SEQ-076/messages/3, sequences:SEQ-076/messages/4, sequences:SEQ-076/messages/5, sequences:SEQ-076/messages/6, sequences:SEQ-076/messages/7, sequences:SEQ-076/messages/8, sequences:SEQ-076/messages/9, sequences:SEQ-098/messages/0, sequences:SEQ-098/messages/1, sequences:SEQ-098/messages/10, sequences:SEQ-098/messages/2, sequences:SEQ-098/messages/3, sequences:SEQ-098/messages/4, sequences:SEQ-098/messages/5, sequences:SEQ-098/messages/6, sequences:SEQ-098/messages/7, sequences:SEQ-098/messages/8, sequences:SEQ-098/messages/9, sequences:SEQ-150/messages/0, sequences:SEQ-150/messages/1, sequences:SEQ-150/messages/2, sequences:SEQ-150/messages/3, sequences:SEQ-150/messages/4, sequences:SEQ-150/messages/5, sequences:SEQ-150/messages/6, sequences:SEQ-150/messages/7, sequences:SEQ-150/messages/8, sequences:SEQ-151/messages/0, sequences:SEQ-151/messages/1, sequences:SEQ-151/messages/2, sequences:SEQ-151/messages/3, sequences:SEQ-151/messages/4, sequences:SEQ-151/messages/5, sequences:SEQ-151/messages/6, sequences:SEQ-151/messages/7, sequences:SEQ-151/messages/8, sequences:SEQ-151/messages/9, sequences:SEQ-155/messages/0, sequences:SEQ-155/messages/1, sequences:SEQ-155/messages/2, sequences:SEQ-155/messages/3, sequences:SEQ-155/messages/4, sequences:SEQ-160/messages/0, sequences:SEQ-160/messages/1, sequences:SEQ-160/messages/2, sequences:SEQ-160/messages/3, sequences:SEQ-160/messages/4, sequences:SEQ-163/messages/0, sequences:SEQ-163/messages/1, sequences:SEQ-163/messages/2, sequences:SEQ-163/messages/3, sequences:SEQ-163/messages/4, sequences:SEQ-163/messages/5, sequences:SEQ-163/messages/6, sequences:SEQ-163/messages/7, sequences:SEQ-163/messages/8, decisions:R21-HUMAN-FIELD-LINKAGE

验证：CHECK-AC-023-RULES

<a id="GR-QUEUE"></a>

### GR-QUEUE

五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。 坐席提交人工外呼、预外呼回访沿原轮字段快照复核共用填写联动。

来源条目：features:FUNC-015, decisions:CURRENT-RELEASE-CHANGE-035, decisions:CURRENT-RELEASE-CHANGE-036, decisions:CURRENT-RELEASE-CHANGE-037, decisions:CURRENT-RELEASE-CHANGE-038, decisions:CURRENT-RELEASE-CHANGE-039, decisions:CURRENT-RELEASE-CHANGE-040, decisions:CURRENT-RELEASE-CHANGE-041, decisions:CURRENT-RELEASE-CHANGE-042, decisions:CURRENT-RELEASE-CHANGE-046, decisions:CURRENT-RELEASE-CHANGE-047, decisions:CURRENT-RELEASE-CHANGE-050, decisions:CURRENT-RELEASE-CHANGE-055, decisions:CURRENT-RELEASE-CHANGE-062, decisions:CURRENT-RELEASE-CHANGE-065, interfaces:API-004, interfaces:API-005, interfaces:API-006, interfaces:API-007, interfaces:API-008, interfaces:API-009, interfaces:API-010, interfaces:API-011, interfaces:API-015, open_items:ISSUE-021, pages:PAGE-21005/source_specs/0/actions/0, pages:PAGE-21008/source_specs/0/actions/0, pages:PAGE-21008/source_specs/0/actions/1, pages:PAGE-2108/source_specs/0/actions/0, pages:PAGE-2202/source_specs/0/actions/0, pages:PAGE-2202/source_specs/0/actions/1, pages:PAGE-2202/source_specs/0/actions/10, pages:PAGE-2202/source_specs/0/actions/11, pages:PAGE-2202/source_specs/0/actions/12, pages:PAGE-2202/source_specs/0/actions/3, pages:PAGE-2202/source_specs/0/actions/4, pages:PAGE-2202/source_specs/0/actions/5, pages:PAGE-2202/source_specs/0/actions/6, pages:PAGE-2202/source_specs/0/actions/8, pages:PAGE-2202/source_specs/1/actions/0, pages:PAGE-2202/source_specs/1/actions/1, pages:PAGE-2208/source_specs/0/actions/0, pages:PAGE-2208/source_specs/1/actions/0, rules:BR-035, rules:BR-036, rules:BR-037, rules:BR-038, rules:BR-039, rules:BR-040, rules:BR-041, rules:BR-042, rules:BR-043, rules:BR-044, rules:BR-045, rules:BR-047, rules:BR-048, rules:BR-053, rules:BR-082, rules:BR-083, rules:BR-094, rules:BR-114, rules:BR-150, rules:BR-151, rules:BR-152, rules:BR-153, rules:BR-154, rules:BR-156, rules:BR-157, rules:BR-205, rules:BR-206, rules:BR-207, rules:BR-208, rules:BR-211, rules:BR-243, rules:BR-244, rules:BR-245, rules:BR-247, rules:BR-259, rules:BR-260, rules:BR-261, scenarios:SC-024/alternate_flows/0, scenarios:SC-024/alternate_flows/0/steps/0, scenarios:SC-024/main_flow/0, scenarios:SC-024/main_flow/1, scenarios:SC-024/main_flow/2, scenarios:SC-024/postconditions/0, scenarios:SC-024/preconditions/0, scenarios:SC-025/alternate_flows/0, scenarios:SC-025/alternate_flows/0/steps/0, scenarios:SC-025/alternate_flows/1, scenarios:SC-025/alternate_flows/1/steps/0, scenarios:SC-025/main_flow/0, scenarios:SC-025/main_flow/1, scenarios:SC-025/main_flow/2, scenarios:SC-025/postconditions/0, scenarios:SC-025/preconditions/0, scenarios:SC-026/alternate_flows/0, scenarios:SC-026/alternate_flows/0/steps/0, scenarios:SC-026/alternate_flows/1, scenarios:SC-026/alternate_flows/1/steps/0, scenarios:SC-026/main_flow/0, scenarios:SC-026/main_flow/1, scenarios:SC-026/main_flow/2, scenarios:SC-026/main_flow/3, scenarios:SC-026/postconditions/0, scenarios:SC-026/postconditions/1, scenarios:SC-026/preconditions/0, scenarios:SC-027/alternate_flows/0, scenarios:SC-027/alternate_flows/0/steps/0, scenarios:SC-027/alternate_flows/1, scenarios:SC-027/alternate_flows/1/steps/0, scenarios:SC-027/alternate_flows/2, scenarios:SC-027/alternate_flows/2/steps/0, scenarios:SC-027/main_flow/0, scenarios:SC-027/main_flow/1, scenarios:SC-027/main_flow/2, scenarios:SC-027/postconditions/0, scenarios:SC-027/preconditions/0, scenarios:SC-028/alternate_flows/0, scenarios:SC-028/alternate_flows/0/steps/0, scenarios:SC-028/main_flow/0, scenarios:SC-028/main_flow/1, scenarios:SC-028/main_flow/2, scenarios:SC-028/main_flow/3, scenarios:SC-028/postconditions/0, scenarios:SC-028/preconditions/0, scenarios:SC-029/alternate_flows/0, scenarios:SC-029/alternate_flows/0/steps/0, scenarios:SC-029/alternate_flows/1, scenarios:SC-029/alternate_flows/1/steps/0, scenarios:SC-029/alternate_flows/2, scenarios:SC-029/alternate_flows/2/steps/0, scenarios:SC-029/alternate_flows/3, scenarios:SC-029/alternate_flows/3/steps/0, scenarios:SC-029/main_flow/0, scenarios:SC-029/main_flow/1, scenarios:SC-029/main_flow/2, scenarios:SC-029/main_flow/3, scenarios:SC-029/postconditions/0, scenarios:SC-029/postconditions/1, scenarios:SC-029/postconditions/2, scenarios:SC-029/postconditions/3, scenarios:SC-029/postconditions/4, scenarios:SC-029/preconditions/0, scenarios:SC-030/alternate_flows/0, scenarios:SC-030/alternate_flows/0/steps/0, scenarios:SC-030/alternate_flows/1, scenarios:SC-030/alternate_flows/1/steps/0, scenarios:SC-030/alternate_flows/2, scenarios:SC-030/alternate_flows/2/steps/0, scenarios:SC-030/main_flow/0, scenarios:SC-030/main_flow/1, scenarios:SC-030/main_flow/2, scenarios:SC-030/postconditions/0, scenarios:SC-030/preconditions/0, scenarios:SC-031/alternate_flows/0, scenarios:SC-031/alternate_flows/0/steps/0, scenarios:SC-031/alternate_flows/1, scenarios:SC-031/alternate_flows/1/steps/0, scenarios:SC-031/alternate_flows/2, scenarios:SC-031/alternate_flows/2/steps/0, scenarios:SC-031/alternate_flows/3, scenarios:SC-031/alternate_flows/3/steps/0, scenarios:SC-031/main_flow/0, scenarios:SC-031/main_flow/1, scenarios:SC-031/main_flow/2, scenarios:SC-031/postconditions/0, scenarios:SC-031/preconditions/0, scenarios:SC-032/alternate_flows/0, scenarios:SC-032/alternate_flows/0/steps/0, scenarios:SC-032/main_flow/0, scenarios:SC-032/main_flow/1, scenarios:SC-032/main_flow/2, scenarios:SC-032/main_flow/3, scenarios:SC-032/postconditions/0, scenarios:SC-032/preconditions/0, scenarios:SC-034/alternate_flows/0, scenarios:SC-034/alternate_flows/0/steps/0, scenarios:SC-034/alternate_flows/1, scenarios:SC-034/alternate_flows/1/steps/0, scenarios:SC-034/alternate_flows/2, scenarios:SC-034/alternate_flows/2/steps/0, scenarios:SC-034/main_flow/0, scenarios:SC-034/main_flow/1, scenarios:SC-034/main_flow/2, scenarios:SC-034/postconditions/0, scenarios:SC-034/preconditions/0, scenarios:SC-039/alternate_flows/0, scenarios:SC-039/alternate_flows/0/steps/0, scenarios:SC-039/alternate_flows/1, scenarios:SC-039/alternate_flows/1/steps/0, scenarios:SC-039/main_flow/0, scenarios:SC-039/main_flow/1, scenarios:SC-039/main_flow/2, scenarios:SC-039/main_flow/3, scenarios:SC-039/postconditions/0, scenarios:SC-039/preconditions/0, scenarios:SC-062/alternate_flows/0, scenarios:SC-062/alternate_flows/0/steps/0, scenarios:SC-062/alternate_flows/1, scenarios:SC-062/alternate_flows/1/steps/0, scenarios:SC-062/alternate_flows/2, scenarios:SC-062/alternate_flows/2/steps/0, scenarios:SC-062/alternate_flows/3, scenarios:SC-062/alternate_flows/3/steps/0, scenarios:SC-062/alternate_flows/4, scenarios:SC-062/alternate_flows/4/steps/0, scenarios:SC-062/alternate_flows/5, scenarios:SC-062/alternate_flows/5/steps/0, scenarios:SC-062/alternate_flows/6, scenarios:SC-062/alternate_flows/6/steps/0, scenarios:SC-062/alternate_flows/7, scenarios:SC-062/alternate_flows/7/steps/0, scenarios:SC-062/alternate_flows/8, scenarios:SC-062/alternate_flows/8/steps/0, scenarios:SC-062/alternate_flows/9, scenarios:SC-062/alternate_flows/9/steps/0, scenarios:SC-062/main_flow/0, scenarios:SC-062/main_flow/1, scenarios:SC-062/main_flow/2, scenarios:SC-062/main_flow/3, scenarios:SC-062/main_flow/4, scenarios:SC-062/main_flow/5, scenarios:SC-062/main_flow/6, scenarios:SC-062/postconditions/0, scenarios:SC-062/preconditions/0, scenarios:SC-062/preconditions/1, scenarios:SC-072/alternate_flows/0, scenarios:SC-072/alternate_flows/0/steps/0, scenarios:SC-072/alternate_flows/1, scenarios:SC-072/alternate_flows/1/steps/0, scenarios:SC-072/main_flow/0, scenarios:SC-072/main_flow/1, scenarios:SC-072/main_flow/2, scenarios:SC-072/postconditions/0, scenarios:SC-072/preconditions/0, scenarios:SC-074/alternate_flows/0, scenarios:SC-074/alternate_flows/0/steps/0, scenarios:SC-074/alternate_flows/1, scenarios:SC-074/alternate_flows/1/steps/0, scenarios:SC-074/alternate_flows/2, scenarios:SC-074/alternate_flows/2/steps/0, scenarios:SC-074/alternate_flows/3, scenarios:SC-074/alternate_flows/3/steps/0, scenarios:SC-074/alternate_flows/4, scenarios:SC-074/alternate_flows/4/steps/0, scenarios:SC-074/alternate_flows/5, scenarios:SC-074/alternate_flows/5/steps/0, scenarios:SC-074/main_flow/0, scenarios:SC-074/main_flow/1, scenarios:SC-074/main_flow/2, scenarios:SC-074/main_flow/3, scenarios:SC-074/postconditions/0, scenarios:SC-074/preconditions/0, scenarios:SC-074/preconditions/1, scenarios:SC-106/alternate_flows/0, scenarios:SC-106/alternate_flows/0/steps/0, scenarios:SC-106/main_flow/0, scenarios:SC-106/main_flow/1, scenarios:SC-106/main_flow/2, scenarios:SC-106/main_flow/3, scenarios:SC-106/postconditions/0, scenarios:SC-106/preconditions/0, scenarios:SC-143/alternate_flows/0, scenarios:SC-143/alternate_flows/0/steps/0, scenarios:SC-143/main_flow/0, scenarios:SC-143/main_flow/1, scenarios:SC-143/main_flow/2, scenarios:SC-143/postconditions/0, scenarios:SC-143/preconditions/0, scenarios:SC-144/alternate_flows/0, scenarios:SC-144/alternate_flows/0/steps/0, scenarios:SC-144/main_flow/0, scenarios:SC-144/main_flow/1, scenarios:SC-144/main_flow/2, scenarios:SC-144/postconditions/0, scenarios:SC-144/preconditions/0, scenarios:SC-145/alternate_flows/0, scenarios:SC-145/alternate_flows/0/steps/0, scenarios:SC-145/main_flow/0, scenarios:SC-145/main_flow/1, scenarios:SC-145/main_flow/2, scenarios:SC-145/postconditions/0, scenarios:SC-145/preconditions/0, sections:SECTION-QUEUE, sequences:SEQ-024/messages/0, sequences:SEQ-024/messages/1, sequences:SEQ-024/messages/2, sequences:SEQ-024/messages/3, sequences:SEQ-025/messages/0, sequences:SEQ-025/messages/1, sequences:SEQ-025/messages/2, sequences:SEQ-025/messages/3, sequences:SEQ-025/messages/4, sequences:SEQ-025/messages/5, sequences:SEQ-025/messages/6, sequences:SEQ-026/messages/0, sequences:SEQ-026/messages/1, sequences:SEQ-026/messages/2, sequences:SEQ-026/messages/3, sequences:SEQ-026/messages/4, sequences:SEQ-026/messages/5, sequences:SEQ-026/messages/6, sequences:SEQ-027/messages/0, sequences:SEQ-027/messages/1, sequences:SEQ-027/messages/2, sequences:SEQ-027/messages/3, sequences:SEQ-027/messages/4, sequences:SEQ-027/messages/5, sequences:SEQ-028/messages/0, sequences:SEQ-028/messages/1, sequences:SEQ-028/messages/2, sequences:SEQ-028/messages/3, sequences:SEQ-028/messages/4, sequences:SEQ-028/messages/5, sequences:SEQ-028/messages/6, sequences:SEQ-028/messages/7, sequences:SEQ-028/messages/8, sequences:SEQ-028/messages/9, sequences:SEQ-029/messages/0, sequences:SEQ-029/messages/1, sequences:SEQ-029/messages/10, sequences:SEQ-029/messages/11, sequences:SEQ-029/messages/12, sequences:SEQ-029/messages/13, sequences:SEQ-029/messages/14, sequences:SEQ-029/messages/15, sequences:SEQ-029/messages/2, sequences:SEQ-029/messages/3, sequences:SEQ-029/messages/4, sequences:SEQ-029/messages/5, sequences:SEQ-029/messages/6, sequences:SEQ-029/messages/7, sequences:SEQ-029/messages/8, sequences:SEQ-029/messages/9, sequences:SEQ-030/messages/0, sequences:SEQ-030/messages/1, sequences:SEQ-030/messages/10, sequences:SEQ-030/messages/11, sequences:SEQ-030/messages/2, sequences:SEQ-030/messages/3, sequences:SEQ-030/messages/4, sequences:SEQ-030/messages/5, sequences:SEQ-030/messages/6, sequences:SEQ-030/messages/7, sequences:SEQ-030/messages/8, sequences:SEQ-030/messages/9, sequences:SEQ-031/messages/0, sequences:SEQ-031/messages/1, sequences:SEQ-031/messages/2, sequences:SEQ-031/messages/3, sequences:SEQ-031/messages/4, sequences:SEQ-031/messages/5, sequences:SEQ-031/messages/6, sequences:SEQ-031/messages/7, sequences:SEQ-031/messages/8, sequences:SEQ-031/messages/9, sequences:SEQ-032/messages/0, sequences:SEQ-032/messages/1, sequences:SEQ-032/messages/2, sequences:SEQ-032/messages/3, sequences:SEQ-032/messages/4, sequences:SEQ-032/messages/5, sequences:SEQ-032/messages/6, sequences:SEQ-032/messages/7, sequences:SEQ-034/messages/0, sequences:SEQ-034/messages/1, sequences:SEQ-034/messages/2, sequences:SEQ-034/messages/3, sequences:SEQ-034/messages/4, sequences:SEQ-034/messages/5, sequences:SEQ-034/messages/6, sequences:SEQ-034/messages/7, sequences:SEQ-039/messages/0, sequences:SEQ-039/messages/1, sequences:SEQ-039/messages/10, sequences:SEQ-039/messages/11, sequences:SEQ-039/messages/2, sequences:SEQ-039/messages/3, sequences:SEQ-039/messages/4, sequences:SEQ-039/messages/5, sequences:SEQ-039/messages/6, sequences:SEQ-039/messages/7, sequences:SEQ-039/messages/8, sequences:SEQ-039/messages/9, sequences:SEQ-062/messages/0, sequences:SEQ-062/messages/1, sequences:SEQ-062/messages/10, sequences:SEQ-062/messages/11, sequences:SEQ-062/messages/12, sequences:SEQ-062/messages/13, sequences:SEQ-062/messages/14, sequences:SEQ-062/messages/15, sequences:SEQ-062/messages/16, sequences:SEQ-062/messages/2, sequences:SEQ-062/messages/3, sequences:SEQ-062/messages/4, sequences:SEQ-062/messages/5, sequences:SEQ-062/messages/6, sequences:SEQ-062/messages/7, sequences:SEQ-062/messages/8, sequences:SEQ-062/messages/9, sequences:SEQ-072/messages/0, sequences:SEQ-072/messages/1, sequences:SEQ-072/messages/2, sequences:SEQ-072/messages/3, sequences:SEQ-072/messages/4, sequences:SEQ-074/messages/0, sequences:SEQ-074/messages/1, sequences:SEQ-074/messages/10, sequences:SEQ-074/messages/11, sequences:SEQ-074/messages/2, sequences:SEQ-074/messages/3, sequences:SEQ-074/messages/4, sequences:SEQ-074/messages/5, sequences:SEQ-074/messages/6, sequences:SEQ-074/messages/7, sequences:SEQ-074/messages/8, sequences:SEQ-074/messages/9, sequences:SEQ-106/messages/0, sequences:SEQ-106/messages/1, sequences:SEQ-106/messages/2, sequences:SEQ-106/messages/3, sequences:SEQ-106/messages/4, sequences:SEQ-143/messages/0, sequences:SEQ-143/messages/1, sequences:SEQ-143/messages/2, sequences:SEQ-143/messages/3, sequences:SEQ-144/messages/0, sequences:SEQ-144/messages/1, sequences:SEQ-144/messages/2, sequences:SEQ-144/messages/3, sequences:SEQ-145/messages/0, sequences:SEQ-145/messages/1, sequences:SEQ-145/messages/2, sequences:SEQ-145/messages/3

验证：CHECK-AC-104-QUEUE

<a id="GR-DELIVERY"></a>

### GR-DELIVERY

同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。 普通下发以模板明确保存的本轮结果或固定值方式执行。固定选项及 AI 来源按字段类型校验。 新增 AI 外呼意向、低质线索下发规则可选回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。已保存的「线索状态」条件显示「原配置」，按原绑定版本及同轮事实执行。

来源条目：features:FUNC-041, decisions:CURRENT-DELIVERY-VALUE-MODE, decisions:CURRENT-RELEASE-CHANGE-021, decisions:CURRENT-RELEASE-CHANGE-026, decisions:CURRENT-RELEASE-CHANGE-027, interfaces:API-016, pages:PAGE-21011/source_specs/0/actions/1, pages:PAGE-21012/source_specs/0/actions/1, pages:PAGE-21013/source_specs/0/actions/0, pages:PAGE-21013/source_specs/0/actions/6, pages:PAGE-21015/source_specs/0/actions/0, pages:PAGE-21015/source_specs/0/actions/1, pages:PAGE-21015/source_specs/0/actions/2, pages:PAGE-2202/source_specs/0/actions/7, pages:PAGE-2202/source_specs/0/actions/9, pages:PAGE-2227/source_specs/0/actions/0, pages:PAGE-2227/source_specs/0/actions/1, pages:PAGE-2227/source_specs/0/actions/2, pages:PAGE-2227/source_specs/0/actions/3, pages:PAGE-2227/source_specs/1/actions/0, pages:PAGE-2227/source_specs/1/actions/1, pages:PAGE-2227/source_specs/1/actions/2, rules:BR-081, rules:BR-085, rules:BR-086, rules:BR-087, rules:BR-088, rules:BR-101, rules:BR-102, rules:BR-103, rules:BR-104, rules:BR-121, rules:BR-122, rules:BR-123, rules:BR-124, rules:BR-125, rules:BR-126, rules:BR-224, rules:BR-246, rules:BR-251, rules:BR-254, rules:BR-255, rules:BR-256, rules:BR-257, rules:BR-258, scenarios:SC-061/alternate_flows/0, scenarios:SC-061/alternate_flows/0/steps/0, scenarios:SC-061/alternate_flows/1, scenarios:SC-061/alternate_flows/1/steps/0, scenarios:SC-061/alternate_flows/2, scenarios:SC-061/alternate_flows/2/steps/0, scenarios:SC-061/main_flow/0, scenarios:SC-061/main_flow/1, scenarios:SC-061/main_flow/2, scenarios:SC-061/postconditions/0, scenarios:SC-061/preconditions/0, scenarios:SC-063/alternate_flows/0, scenarios:SC-063/alternate_flows/0/steps/0, scenarios:SC-063/alternate_flows/1, scenarios:SC-063/alternate_flows/1/steps/0, scenarios:SC-063/alternate_flows/1/steps/1, scenarios:SC-063/alternate_flows/2, scenarios:SC-063/alternate_flows/2/steps/0, scenarios:SC-063/alternate_flows/3, scenarios:SC-063/alternate_flows/3/steps/0, scenarios:SC-063/alternate_flows/4, scenarios:SC-063/alternate_flows/4/steps/0, scenarios:SC-063/alternate_flows/5, scenarios:SC-063/alternate_flows/5/steps/0, scenarios:SC-063/main_flow/0, scenarios:SC-063/main_flow/1, scenarios:SC-063/main_flow/2, scenarios:SC-063/postconditions/0, scenarios:SC-063/preconditions/0, scenarios:SC-063/preconditions/1, scenarios:SC-064/alternate_flows/0, scenarios:SC-064/alternate_flows/0/steps/0, scenarios:SC-064/main_flow/0, scenarios:SC-064/main_flow/1, scenarios:SC-064/main_flow/2, scenarios:SC-064/main_flow/3, scenarios:SC-064/postconditions/0, scenarios:SC-064/preconditions/0, scenarios:SC-065/alternate_flows/0, scenarios:SC-065/alternate_flows/0/steps/0, scenarios:SC-065/alternate_flows/0/steps/1, scenarios:SC-065/alternate_flows/1, scenarios:SC-065/alternate_flows/1/steps/0, scenarios:SC-065/alternate_flows/2, scenarios:SC-065/alternate_flows/2/steps/0, scenarios:SC-065/alternate_flows/2/steps/1, scenarios:SC-065/alternate_flows/3, scenarios:SC-065/alternate_flows/3/steps/0, scenarios:SC-065/alternate_flows/4, scenarios:SC-065/alternate_flows/4/steps/0, scenarios:SC-065/alternate_flows/5, scenarios:SC-065/alternate_flows/5/steps/0, scenarios:SC-065/main_flow/0, scenarios:SC-065/main_flow/1, scenarios:SC-065/main_flow/2, scenarios:SC-065/main_flow/3, scenarios:SC-065/main_flow/4, scenarios:SC-065/postconditions/0, scenarios:SC-065/preconditions/0, scenarios:SC-066/alternate_flows/0, scenarios:SC-066/alternate_flows/0/steps/0, scenarios:SC-066/alternate_flows/0/steps/1, scenarios:SC-066/alternate_flows/1, scenarios:SC-066/alternate_flows/1/steps/0, scenarios:SC-066/main_flow/0, scenarios:SC-066/main_flow/1, scenarios:SC-066/main_flow/2, scenarios:SC-066/postconditions/0, scenarios:SC-066/preconditions/0, scenarios:SC-066/preconditions/1, scenarios:SC-067/alternate_flows/0, scenarios:SC-067/alternate_flows/0/steps/0, scenarios:SC-067/alternate_flows/1, scenarios:SC-067/alternate_flows/1/steps/0, scenarios:SC-067/main_flow/0, scenarios:SC-067/main_flow/1, scenarios:SC-067/main_flow/2, scenarios:SC-067/postconditions/0, scenarios:SC-067/preconditions/0, scenarios:SC-100/alternate_flows/0, scenarios:SC-100/alternate_flows/0/steps/0, scenarios:SC-100/alternate_flows/1, scenarios:SC-100/alternate_flows/1/steps/0, scenarios:SC-100/alternate_flows/2, scenarios:SC-100/alternate_flows/2/steps/0, scenarios:SC-100/alternate_flows/3, scenarios:SC-100/alternate_flows/3/steps/0, scenarios:SC-100/alternate_flows/4, scenarios:SC-100/alternate_flows/4/steps/0, scenarios:SC-100/main_flow/0, scenarios:SC-100/main_flow/1, scenarios:SC-100/main_flow/2, scenarios:SC-100/main_flow/3, scenarios:SC-100/postconditions/0, scenarios:SC-100/preconditions/0, scenarios:SC-101/alternate_flows/0, scenarios:SC-101/alternate_flows/0/steps/0, scenarios:SC-101/alternate_flows/1, scenarios:SC-101/alternate_flows/1/steps/0, scenarios:SC-101/main_flow/0, scenarios:SC-101/main_flow/1, scenarios:SC-101/main_flow/2, scenarios:SC-101/main_flow/3, scenarios:SC-101/postconditions/0, scenarios:SC-101/preconditions/0, scenarios:SC-152/alternate_flows/0, scenarios:SC-152/alternate_flows/0/steps/0, scenarios:SC-152/alternate_flows/1, scenarios:SC-152/alternate_flows/1/steps/0, scenarios:SC-152/alternate_flows/2, scenarios:SC-152/alternate_flows/2/steps/0, scenarios:SC-152/alternate_flows/3, scenarios:SC-152/alternate_flows/3/steps/0, scenarios:SC-152/main_flow/0, scenarios:SC-152/main_flow/1, scenarios:SC-152/main_flow/2, scenarios:SC-152/main_flow/3, scenarios:SC-152/main_flow/4, scenarios:SC-152/main_flow/5, scenarios:SC-152/postconditions/0, scenarios:SC-152/preconditions/0, sections:SECTION-DELIVERY, sequences:SEQ-061/messages/0, sequences:SEQ-061/messages/1, sequences:SEQ-061/messages/2, sequences:SEQ-061/messages/3, sequences:SEQ-061/messages/4, sequences:SEQ-061/messages/5, sequences:SEQ-063/messages/0, sequences:SEQ-063/messages/1, sequences:SEQ-063/messages/10, sequences:SEQ-063/messages/2, sequences:SEQ-063/messages/3, sequences:SEQ-063/messages/4, sequences:SEQ-063/messages/5, sequences:SEQ-063/messages/6, sequences:SEQ-063/messages/7, sequences:SEQ-063/messages/8, sequences:SEQ-063/messages/9, sequences:SEQ-064/messages/0, sequences:SEQ-064/messages/1, sequences:SEQ-064/messages/2, sequences:SEQ-064/messages/3, sequences:SEQ-064/messages/4, sequences:SEQ-064/messages/5, sequences:SEQ-065/messages/0, sequences:SEQ-065/messages/1, sequences:SEQ-065/messages/10, sequences:SEQ-065/messages/11, sequences:SEQ-065/messages/12, sequences:SEQ-065/messages/13, sequences:SEQ-065/messages/14, sequences:SEQ-065/messages/15, sequences:SEQ-065/messages/16, sequences:SEQ-065/messages/17, sequences:SEQ-065/messages/18, sequences:SEQ-065/messages/2, sequences:SEQ-065/messages/3, sequences:SEQ-065/messages/4, sequences:SEQ-065/messages/5, sequences:SEQ-065/messages/6, sequences:SEQ-065/messages/7, sequences:SEQ-065/messages/8, sequences:SEQ-065/messages/9, sequences:SEQ-066/messages/0, sequences:SEQ-066/messages/1, sequences:SEQ-066/messages/2, sequences:SEQ-066/messages/3, sequences:SEQ-066/messages/4, sequences:SEQ-067/messages/0, sequences:SEQ-067/messages/1, sequences:SEQ-067/messages/2, sequences:SEQ-067/messages/3, sequences:SEQ-067/messages/4, sequences:SEQ-067/messages/5, sequences:SEQ-100/messages/0, sequences:SEQ-100/messages/1, sequences:SEQ-100/messages/2, sequences:SEQ-100/messages/3, sequences:SEQ-100/messages/4, sequences:SEQ-100/messages/5, sequences:SEQ-100/messages/6, sequences:SEQ-100/messages/7, sequences:SEQ-100/messages/8, sequences:SEQ-101/messages/0, sequences:SEQ-101/messages/1, sequences:SEQ-101/messages/2, sequences:SEQ-101/messages/3, sequences:SEQ-101/messages/4, sequences:SEQ-101/messages/5, sequences:SEQ-152/messages/0, sequences:SEQ-152/messages/1, sequences:SEQ-152/messages/2, sequences:SEQ-152/messages/3, sequences:SEQ-152/messages/4, sequences:SEQ-152/messages/5, sequences:SEQ-152/messages/6, sequences:SEQ-152/messages/7, sequences:SEQ-152/messages/8, sequences:SEQ-152/messages/9, decisions:R20-FROZEN-BASELINE, decisions:R22-AI-DELIVERY-CONDITION

验证：CHECK-AC-201-DELIVERY

<a id="GR-FILL"></a>

### GR-FILL

智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

来源条目：features:FUNC-036, decisions:CURRENT-RELEASE-CHANGE-004, decisions:CURRENT-RELEASE-CHANGE-043, decisions:CURRENT-RELEASE-CHANGE-044, decisions:CURRENT-RELEASE-CHANGE-045, interfaces:API-013, interfaces:API-014, interfaces:API-018, interfaces:API-027, interfaces:API-029, open_items:ISSUE-010, open_items:ISSUE-025, pages:PAGE-21022/source_specs/0/actions/0, pages:PAGE-21022/source_specs/0/actions/1, pages:PAGE-21027/source_specs/0/actions/0, pages:PAGE-21027/source_specs/0/actions/1, pages:PAGE-21027/source_specs/0/actions/2, pages:PAGE-2202/source_specs/0/actions/13, pages:PAGE-2202/source_specs/0/actions/14, pages:PAGE-2202/source_specs/0/actions/2, rules:BR-049, rules:BR-050, rules:BR-051, rules:BR-109, rules:BR-155, rules:BR-160, rules:BR-162, rules:BR-200, rules:BR-201, rules:BR-202, rules:BR-203, rules:BR-204, rules:BR-209, rules:BR-232, rules:BR-248, scenarios:SC-035/alternate_flows/0, scenarios:SC-035/alternate_flows/0/steps/0, scenarios:SC-035/alternate_flows/1, scenarios:SC-035/alternate_flows/1/steps/0, scenarios:SC-035/main_flow/0, scenarios:SC-035/main_flow/1, scenarios:SC-035/main_flow/2, scenarios:SC-035/main_flow/3, scenarios:SC-035/postconditions/0, scenarios:SC-035/preconditions/0, scenarios:SC-036/alternate_flows/0, scenarios:SC-036/alternate_flows/0/steps/0, scenarios:SC-036/alternate_flows/1, scenarios:SC-036/alternate_flows/1/steps/0, scenarios:SC-036/alternate_flows/2, scenarios:SC-036/alternate_flows/2/steps/0, scenarios:SC-036/alternate_flows/3, scenarios:SC-036/alternate_flows/3/steps/0, scenarios:SC-036/main_flow/0, scenarios:SC-036/main_flow/1, scenarios:SC-036/main_flow/2, scenarios:SC-036/main_flow/3, scenarios:SC-036/main_flow/4, scenarios:SC-036/main_flow/5, scenarios:SC-036/main_flow/6, scenarios:SC-036/postconditions/0, scenarios:SC-036/preconditions/0, scenarios:SC-037/alternate_flows/0, scenarios:SC-037/alternate_flows/0/steps/0, scenarios:SC-037/alternate_flows/1, scenarios:SC-037/alternate_flows/1/steps/0, scenarios:SC-037/alternate_flows/2, scenarios:SC-037/alternate_flows/2/steps/0, scenarios:SC-037/main_flow/0, scenarios:SC-037/main_flow/1, scenarios:SC-037/main_flow/2, scenarios:SC-037/main_flow/3, scenarios:SC-037/main_flow/4, scenarios:SC-037/main_flow/5, scenarios:SC-037/postconditions/0, scenarios:SC-037/preconditions/0, scenarios:SC-140/alternate_flows/0, scenarios:SC-140/alternate_flows/0/steps/0, scenarios:SC-140/main_flow/0, scenarios:SC-140/main_flow/1, scenarios:SC-140/main_flow/2, scenarios:SC-140/postconditions/0, scenarios:SC-140/preconditions/0, scenarios:SC-141/alternate_flows/0, scenarios:SC-141/alternate_flows/0/steps/0, scenarios:SC-141/main_flow/0, scenarios:SC-141/main_flow/1, scenarios:SC-141/main_flow/2, scenarios:SC-141/main_flow/3, scenarios:SC-141/postconditions/0, scenarios:SC-141/preconditions/0, scenarios:SC-142/alternate_flows/0, scenarios:SC-142/alternate_flows/0/steps/0, scenarios:SC-142/main_flow/0, scenarios:SC-142/main_flow/1, scenarios:SC-142/main_flow/2, scenarios:SC-142/main_flow/3, scenarios:SC-142/postconditions/0, scenarios:SC-142/preconditions/0, scenarios:SC-146/alternate_flows/0, scenarios:SC-146/alternate_flows/0/steps/0, scenarios:SC-146/main_flow/0, scenarios:SC-146/main_flow/1, scenarios:SC-146/main_flow/2, scenarios:SC-146/main_flow/3, scenarios:SC-146/postconditions/0, scenarios:SC-146/preconditions/0, scenarios:SC-157/alternate_flows/0, scenarios:SC-157/alternate_flows/0/steps/0, scenarios:SC-157/main_flow/0, scenarios:SC-157/main_flow/1, scenarios:SC-157/main_flow/2, scenarios:SC-157/main_flow/3, scenarios:SC-157/postconditions/0, scenarios:SC-157/preconditions/0, scenarios:SC-162/main_flow/0, scenarios:SC-162/main_flow/1, scenarios:SC-162/main_flow/2, scenarios:SC-162/main_flow/3, scenarios:SC-162/postconditions/0, scenarios:SC-162/preconditions/0, sections:SECTION-FILL, sequences:SEQ-035/messages/0, sequences:SEQ-035/messages/1, sequences:SEQ-035/messages/2, sequences:SEQ-035/messages/3, sequences:SEQ-035/messages/4, sequences:SEQ-035/messages/5, sequences:SEQ-035/messages/6, sequences:SEQ-036/messages/0, sequences:SEQ-036/messages/1, sequences:SEQ-036/messages/10, sequences:SEQ-036/messages/11, sequences:SEQ-036/messages/2, sequences:SEQ-036/messages/3, sequences:SEQ-036/messages/4, sequences:SEQ-036/messages/5, sequences:SEQ-036/messages/6, sequences:SEQ-036/messages/7, sequences:SEQ-036/messages/8, sequences:SEQ-036/messages/9, sequences:SEQ-037/messages/0, sequences:SEQ-037/messages/1, sequences:SEQ-037/messages/2, sequences:SEQ-037/messages/3, sequences:SEQ-037/messages/4, sequences:SEQ-037/messages/5, sequences:SEQ-037/messages/6, sequences:SEQ-037/messages/7, sequences:SEQ-037/messages/8, sequences:SEQ-140/messages/0, sequences:SEQ-140/messages/1, sequences:SEQ-140/messages/2, sequences:SEQ-140/messages/3, sequences:SEQ-141/messages/0, sequences:SEQ-141/messages/1, sequences:SEQ-141/messages/2, sequences:SEQ-141/messages/3, sequences:SEQ-142/messages/0, sequences:SEQ-142/messages/1, sequences:SEQ-142/messages/2, sequences:SEQ-142/messages/3, sequences:SEQ-142/messages/4, sequences:SEQ-146/messages/0, sequences:SEQ-146/messages/1, sequences:SEQ-146/messages/2, sequences:SEQ-146/messages/3, sequences:SEQ-146/messages/4, sequences:SEQ-157/messages/0, sequences:SEQ-157/messages/1, sequences:SEQ-157/messages/2, sequences:SEQ-157/messages/3, sequences:SEQ-157/messages/4, sequences:SEQ-157/messages/5, sequences:SEQ-157/messages/6, sequences:SEQ-162/messages/0, sequences:SEQ-162/messages/1, sequences:SEQ-162/messages/2, sequences:SEQ-162/messages/3

验证：CHECK-AC-225-FILL

<a id="GR-AI"></a>

### GR-AI

AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。 本轮有效 AI 正式结果直接进入原轮培育和下发判断，实际取值执行独立于坐席表单。

来源条目：features:FUNC-020, decisions:CURRENT-RELEASE-CHANGE-052, decisions:CURRENT-RELEASE-CHANGE-053, decisions:CURRENT-RELEASE-CHANGE-054, decisions:CURRENT-RELEASE-CHANGE-057, decisions:CURRENT-RELEASE-CHANGE-066, pages:PAGE-2103/source_specs/0/actions/0, pages:PAGE-2103/source_specs/1/actions/0, pages:PAGE-2110/source_specs/0/actions/0, rules:BR-164, rules:BR-165, rules:BR-167, scenarios:SC-125/alternate_flows/0, scenarios:SC-125/alternate_flows/0/steps/0, scenarios:SC-125/alternate_flows/1, scenarios:SC-125/alternate_flows/1/steps/0, scenarios:SC-125/main_flow/0, scenarios:SC-125/main_flow/1, scenarios:SC-125/main_flow/2, scenarios:SC-125/main_flow/3, scenarios:SC-125/main_flow/4, scenarios:SC-125/postconditions/0, scenarios:SC-125/preconditions/0, scenarios:SC-126/alternate_flows/0, scenarios:SC-126/alternate_flows/0/steps/0, scenarios:SC-126/alternate_flows/1, scenarios:SC-126/alternate_flows/1/steps/0, scenarios:SC-126/main_flow/0, scenarios:SC-126/main_flow/1, scenarios:SC-126/main_flow/2, scenarios:SC-126/main_flow/3, scenarios:SC-126/postconditions/0, scenarios:SC-126/preconditions/0, sections:SECTION-AI, sequences:SEQ-125/messages/0, sequences:SEQ-125/messages/1, sequences:SEQ-125/messages/2, sequences:SEQ-125/messages/3, sequences:SEQ-125/messages/4, sequences:SEQ-125/messages/5, sequences:SEQ-125/messages/6, sequences:SEQ-125/messages/7, sequences:SEQ-126/messages/0, sequences:SEQ-126/messages/1, sequences:SEQ-126/messages/2, sequences:SEQ-126/messages/3, sequences:SEQ-126/messages/4, sequences:SEQ-126/messages/5, sequences:SEQ-126/messages/6, decisions:R21-HUMAN-FIELD-LINKAGE

验证：CHECK-AC-113-AI

<a id="GR-AIUSAGE"></a>

### GR-AIUSAGE

费用、用量及充值明细按租户及账期对齐；账期和真实计费合同保持待供应商核对。

来源条目：features:FUNC-CURRENT-013, decisions:CURRENT-RELEASE-CHANGE-056, sections:SECTION-AIUSAGE

验证：CHECK-AC-CURRENT-013-AIUSAGE

<a id="GR-TELEPHONY"></a>

### GR-TELEPHONY

呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

来源条目：features:FUNC-113, decisions:CURRENT-RELEASE-CHANGE-003, decisions:CURRENT-RELEASE-CHANGE-058, decisions:CURRENT-RELEASE-CHANGE-063, decisions:CURRENT-RELEASE-CHANGE-064, interfaces:API-026, interfaces:API-028, open_items:ISSUE-020, pages:PAGE-2205/source_specs/0/actions/0, pages:PAGE-2205/source_specs/0/actions/1, rules:BR-138, rules:BR-139, rules:BR-140, rules:BR-141, rules:BR-142, rules:BR-144, rules:BR-145, rules:BR-146, rules:BR-147, rules:BR-148, rules:BR-184, rules:BR-226, rules:BR-227, rules:BR-228, rules:BR-229, rules:BR-249, scenarios:SC-116/alternate_flows/0, scenarios:SC-116/alternate_flows/0/steps/0, scenarios:SC-116/alternate_flows/1, scenarios:SC-116/alternate_flows/1/steps/0, scenarios:SC-116/main_flow/0, scenarios:SC-116/main_flow/1, scenarios:SC-116/main_flow/2, scenarios:SC-116/main_flow/3, scenarios:SC-116/main_flow/4, scenarios:SC-116/main_flow/5, scenarios:SC-116/main_flow/6, scenarios:SC-116/main_flow/7, scenarios:SC-116/postconditions/0, scenarios:SC-116/preconditions/0, scenarios:SC-153/alternate_flows/0, scenarios:SC-153/alternate_flows/0/steps/0, scenarios:SC-153/alternate_flows/1, scenarios:SC-153/alternate_flows/1/steps/0, scenarios:SC-153/alternate_flows/2, scenarios:SC-153/alternate_flows/2/steps/0, scenarios:SC-153/alternate_flows/3, scenarios:SC-153/alternate_flows/3/steps/0, scenarios:SC-153/alternate_flows/4, scenarios:SC-153/alternate_flows/4/steps/0, scenarios:SC-153/main_flow/0, scenarios:SC-153/main_flow/1, scenarios:SC-153/main_flow/2, scenarios:SC-153/main_flow/3, scenarios:SC-153/main_flow/4, scenarios:SC-153/main_flow/5, scenarios:SC-153/main_flow/6, scenarios:SC-153/main_flow/7, scenarios:SC-153/postconditions/0, scenarios:SC-153/preconditions/0, scenarios:SC-154/alternate_flows/0, scenarios:SC-154/alternate_flows/0/steps/0, scenarios:SC-154/alternate_flows/1, scenarios:SC-154/alternate_flows/1/steps/0, scenarios:SC-154/alternate_flows/2, scenarios:SC-154/alternate_flows/2/steps/0, scenarios:SC-154/alternate_flows/3, scenarios:SC-154/alternate_flows/3/steps/0, scenarios:SC-154/alternate_flows/4, scenarios:SC-154/alternate_flows/4/steps/0, scenarios:SC-154/main_flow/0, scenarios:SC-154/main_flow/1, scenarios:SC-154/main_flow/2, scenarios:SC-154/main_flow/3, scenarios:SC-154/main_flow/4, scenarios:SC-154/main_flow/5, scenarios:SC-154/main_flow/6, scenarios:SC-154/main_flow/7, scenarios:SC-154/postconditions/0, scenarios:SC-154/preconditions/0, sections:SECTION-TELEPHONY, sequences:SEQ-116/messages/0, sequences:SEQ-116/messages/1, sequences:SEQ-116/messages/2, sequences:SEQ-116/messages/3, sequences:SEQ-116/messages/4, sequences:SEQ-116/messages/5, sequences:SEQ-116/messages/6, sequences:SEQ-116/messages/7, sequences:SEQ-116/messages/8, sequences:SEQ-116/messages/9, sequences:SEQ-153/messages/0, sequences:SEQ-153/messages/1, sequences:SEQ-153/messages/10, sequences:SEQ-153/messages/11, sequences:SEQ-153/messages/12, sequences:SEQ-153/messages/2, sequences:SEQ-153/messages/3, sequences:SEQ-153/messages/4, sequences:SEQ-153/messages/5, sequences:SEQ-153/messages/6, sequences:SEQ-153/messages/7, sequences:SEQ-153/messages/8, sequences:SEQ-153/messages/9, sequences:SEQ-154/messages/0, sequences:SEQ-154/messages/1, sequences:SEQ-154/messages/10, sequences:SEQ-154/messages/11, sequences:SEQ-154/messages/12, sequences:SEQ-154/messages/2, sequences:SEQ-154/messages/3, sequences:SEQ-154/messages/4, sequences:SEQ-154/messages/5, sequences:SEQ-154/messages/6, sequences:SEQ-154/messages/7, sequences:SEQ-154/messages/8, sequences:SEQ-154/messages/9

验证：CHECK-AC-354-TELEPHONY

<a id="GR-CALLS"></a>

### GR-CALLS

回访或话单先到均按原次关联，同号不同任务或不同轮不替代。同一执行记录原人工、预测与转 AI 的证据。

来源条目：features:FUNC-CURRENT-017, sections:SECTION-CALLS

验证：CHECK-AC-CURRENT-017-CALLS

<a id="GR-QA"></a>

### GR-QA

质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

来源条目：features:FUNC-100, decisions:CURRENT-RELEASE-CHANGE-059, decisions:CURRENT-RELEASE-CHANGE-060, decisions:CURRENT-RELEASE-CHANGE-067, open_items:ISSUE-017, open_items:ISSUE-019, pages:PAGE-21017/source_specs/0/actions/0, pages:PAGE-21017/source_specs/0/actions/1, pages:PAGE-21017/source_specs/0/actions/2, pages:PAGE-21017/source_specs/0/actions/3, pages:PAGE-21018/source_specs/0/actions/0, pages:PAGE-21018/source_specs/0/actions/1, pages:PAGE-21018/source_specs/0/actions/2, pages:PAGE-21018/source_specs/0/actions/3, pages:PAGE-21018/source_specs/0/actions/4, pages:PAGE-21018/source_specs/0/actions/5, pages:PAGE-21019/source_specs/0/actions/0, pages:PAGE-21019/source_specs/0/actions/1, pages:PAGE-21019/source_specs/0/actions/2, pages:PAGE-21019/source_specs/0/actions/3, pages:PAGE-21019/source_specs/0/actions/4, pages:PAGE-21023/source_specs/0/actions/0, pages:PAGE-21023/source_specs/0/actions/1, pages:PAGE-21023/source_specs/0/actions/2, pages:PAGE-21023/source_specs/0/actions/3, pages:PAGE-21024/source_specs/0/actions/0, pages:PAGE-21024/source_specs/0/actions/1, pages:PAGE-21024/source_specs/0/actions/2, pages:PAGE-21024/source_specs/0/actions/3, rules:BR-130, rules:BR-131, rules:BR-132, rules:BR-133, rules:BR-134, rules:BR-135, rules:BR-136, rules:BR-137, rules:BR-143, rules:BR-149, rules:BR-180, rules:BR-181, rules:BR-182, rules:BR-183, scenarios:SC-110/alternate_flows/0, scenarios:SC-110/alternate_flows/0/steps/0, scenarios:SC-110/alternate_flows/1, scenarios:SC-110/alternate_flows/1/steps/0, scenarios:SC-110/main_flow/0, scenarios:SC-110/main_flow/1, scenarios:SC-110/main_flow/2, scenarios:SC-110/main_flow/3, scenarios:SC-110/main_flow/4, scenarios:SC-110/postconditions/0, scenarios:SC-110/preconditions/0, scenarios:SC-111/alternate_flows/0, scenarios:SC-111/alternate_flows/0/steps/0, scenarios:SC-111/alternate_flows/1, scenarios:SC-111/alternate_flows/1/steps/0, scenarios:SC-111/main_flow/0, scenarios:SC-111/main_flow/1, scenarios:SC-111/main_flow/2, scenarios:SC-111/main_flow/3, scenarios:SC-111/main_flow/4, scenarios:SC-111/main_flow/5, scenarios:SC-111/main_flow/6, scenarios:SC-111/main_flow/7, scenarios:SC-111/postconditions/0, scenarios:SC-111/preconditions/0, scenarios:SC-112/alternate_flows/0, scenarios:SC-112/alternate_flows/0/steps/0, scenarios:SC-112/main_flow/0, scenarios:SC-112/main_flow/1, scenarios:SC-112/main_flow/2, scenarios:SC-112/main_flow/3, scenarios:SC-112/postconditions/0, scenarios:SC-112/preconditions/0, scenarios:SC-113/alternate_flows/0, scenarios:SC-113/alternate_flows/0/steps/0, scenarios:SC-113/main_flow/0, scenarios:SC-113/main_flow/1, scenarios:SC-113/main_flow/2, scenarios:SC-113/main_flow/3, scenarios:SC-113/main_flow/4, scenarios:SC-113/main_flow/5, scenarios:SC-113/postconditions/0, scenarios:SC-113/preconditions/0, scenarios:SC-127/alternate_flows/0, scenarios:SC-127/alternate_flows/0/steps/0, scenarios:SC-127/main_flow/0, scenarios:SC-127/main_flow/1, scenarios:SC-127/main_flow/2, scenarios:SC-127/main_flow/3, scenarios:SC-127/postconditions/0, scenarios:SC-127/preconditions/0, scenarios:SC-128/alternate_flows/0, scenarios:SC-128/alternate_flows/0/steps/0, scenarios:SC-128/main_flow/0, scenarios:SC-128/main_flow/1, scenarios:SC-128/main_flow/2, scenarios:SC-128/main_flow/3, scenarios:SC-128/postconditions/0, scenarios:SC-128/preconditions/0, scenarios:SC-129/alternate_flows/0, scenarios:SC-129/alternate_flows/0/steps/0, scenarios:SC-129/alternate_flows/0/steps/1, scenarios:SC-129/alternate_flows/1, scenarios:SC-129/alternate_flows/1/steps/0, scenarios:SC-129/alternate_flows/1/steps/1, scenarios:SC-129/alternate_flows/2, scenarios:SC-129/alternate_flows/2/steps/0, scenarios:SC-129/main_flow/0, scenarios:SC-129/main_flow/1, scenarios:SC-129/main_flow/2, scenarios:SC-129/main_flow/3, scenarios:SC-129/main_flow/4, scenarios:SC-129/postconditions/0, scenarios:SC-129/preconditions/0, scenarios:SC-130/alternate_flows/0, scenarios:SC-130/alternate_flows/0/steps/0, scenarios:SC-130/alternate_flows/0/steps/1, scenarios:SC-130/alternate_flows/1, scenarios:SC-130/alternate_flows/1/steps/0, scenarios:SC-130/alternate_flows/1/steps/1, scenarios:SC-130/alternate_flows/2, scenarios:SC-130/alternate_flows/2/steps/0, scenarios:SC-130/main_flow/0, scenarios:SC-130/main_flow/1, scenarios:SC-130/main_flow/2, scenarios:SC-130/main_flow/3, scenarios:SC-130/main_flow/4, scenarios:SC-130/postconditions/0, scenarios:SC-130/preconditions/0, scenarios:SC-131/alternate_flows/0, scenarios:SC-131/alternate_flows/0/steps/0, scenarios:SC-131/main_flow/0, scenarios:SC-131/main_flow/1, scenarios:SC-131/main_flow/2, scenarios:SC-131/main_flow/3, scenarios:SC-131/postconditions/0, scenarios:SC-131/preconditions/0, sections:SECTION-QA, sequences:SEQ-110/messages/0, sequences:SEQ-110/messages/1, sequences:SEQ-110/messages/2, sequences:SEQ-110/messages/3, sequences:SEQ-110/messages/4, sequences:SEQ-110/messages/5, sequences:SEQ-110/messages/6, sequences:SEQ-111/messages/0, sequences:SEQ-111/messages/1, sequences:SEQ-111/messages/2, sequences:SEQ-111/messages/3, sequences:SEQ-111/messages/4, sequences:SEQ-111/messages/5, sequences:SEQ-111/messages/6, sequences:SEQ-111/messages/7, sequences:SEQ-111/messages/8, sequences:SEQ-111/messages/9, sequences:SEQ-112/messages/0, sequences:SEQ-112/messages/1, sequences:SEQ-112/messages/2, sequences:SEQ-112/messages/3, sequences:SEQ-112/messages/4, sequences:SEQ-113/messages/0, sequences:SEQ-113/messages/1, sequences:SEQ-113/messages/2, sequences:SEQ-113/messages/3, sequences:SEQ-113/messages/4, sequences:SEQ-113/messages/5, sequences:SEQ-113/messages/6, sequences:SEQ-127/messages/0, sequences:SEQ-127/messages/1, sequences:SEQ-127/messages/2, sequences:SEQ-127/messages/3, sequences:SEQ-127/messages/4, sequences:SEQ-128/messages/0, sequences:SEQ-128/messages/1, sequences:SEQ-128/messages/2, sequences:SEQ-128/messages/3, sequences:SEQ-128/messages/4, sequences:SEQ-129/messages/0, sequences:SEQ-129/messages/1, sequences:SEQ-129/messages/2, sequences:SEQ-129/messages/3, sequences:SEQ-129/messages/4, sequences:SEQ-129/messages/5, sequences:SEQ-129/messages/6, sequences:SEQ-129/messages/7, sequences:SEQ-130/messages/0, sequences:SEQ-130/messages/1, sequences:SEQ-130/messages/2, sequences:SEQ-130/messages/3, sequences:SEQ-130/messages/4, sequences:SEQ-130/messages/5, sequences:SEQ-130/messages/6, sequences:SEQ-130/messages/7, sequences:SEQ-131/messages/0, sequences:SEQ-131/messages/1, sequences:SEQ-131/messages/2, sequences:SEQ-131/messages/3, sequences:SEQ-131/messages/4

验证：CHECK-AC-330-QA

<a id="GR-RESOURCES"></a>

### GR-RESOURCES

持久化资源引用同租户有效对象。禁用、删除或换绑须复核仍存在的依赖与正在进行的业务。

来源条目：features:FUNC-CURRENT-020, sections:SECTION-RESOURCES

验证：CHECK-AC-CURRENT-020-RESOURCES

<a id="GR-REPORTS"></a>

### GR-REPORTS

统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

来源条目：features:FUNC-055, interfaces:API-017, pages:PAGE-2105/source_specs/0/actions/0, pages:PAGE-2209/source_specs/0/actions/0, pages:PAGE-2209/source_specs/0/actions/1, rules:BR-089, rules:BR-250, scenarios:SC-068/alternate_flows/0, scenarios:SC-068/alternate_flows/0/steps/0, scenarios:SC-068/alternate_flows/1, scenarios:SC-068/alternate_flows/1/steps/0, scenarios:SC-068/alternate_flows/2, scenarios:SC-068/alternate_flows/2/steps/0, scenarios:SC-068/alternate_flows/3, scenarios:SC-068/alternate_flows/3/steps/0, scenarios:SC-068/main_flow/0, scenarios:SC-068/main_flow/1, scenarios:SC-068/main_flow/2, scenarios:SC-068/main_flow/3, scenarios:SC-068/postconditions/0, scenarios:SC-068/preconditions/0, sections:SECTION-REPORTS, sequences:SEQ-068/messages/0, sequences:SEQ-068/messages/1, sequences:SEQ-068/messages/2, sequences:SEQ-068/messages/3, sequences:SEQ-068/messages/4, sequences:SEQ-068/messages/5, sequences:SEQ-068/messages/6, sequences:SEQ-068/messages/7, sequences:SEQ-068/messages/8, sequences:SEQ-068/messages/9

验证：CHECK-AC-221-REPORTS

<a id="GR-INTEGRATIONS"></a>

### GR-INTEGRATIONS

真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

来源条目：features:FUNC-064, decisions:CURRENT-RELEASE-CHANGE-049, decisions:CURRENT-RELEASE-CHANGE-061, open_items:ISSUE-007, open_items:ISSUE-024, pages:PAGE-2220/source_specs/0/actions/0, pages:PAGE-2220/source_specs/0/actions/1, pages:PAGE-2220/source_specs/0/actions/2, pages:PAGE-2220/source_specs/0/actions/3, pages:PAGE-2220/source_specs/0/actions/4, pages:PAGE-2220/source_specs/0/actions/5, pages:PAGE-2220/source_specs/0/actions/6, rules:BR-054, rules:BR-108, rules:BR-161, rules:BR-163, scenarios:SC-041/alternate_flows/0, scenarios:SC-041/alternate_flows/0/steps/0, scenarios:SC-041/alternate_flows/1, scenarios:SC-041/alternate_flows/1/steps/0, scenarios:SC-041/main_flow/0, scenarios:SC-041/main_flow/1, scenarios:SC-041/main_flow/2, scenarios:SC-041/main_flow/3, scenarios:SC-041/postconditions/0, scenarios:SC-041/preconditions/0, scenarios:SC-094/alternate_flows/0, scenarios:SC-094/alternate_flows/0/steps/0, scenarios:SC-094/alternate_flows/1, scenarios:SC-094/alternate_flows/1/steps/0, scenarios:SC-094/main_flow/0, scenarios:SC-094/main_flow/1, scenarios:SC-094/main_flow/2, scenarios:SC-094/main_flow/3, scenarios:SC-094/postconditions/0, scenarios:SC-094/preconditions/0, scenarios:SC-120/alternate_flows/0, scenarios:SC-120/alternate_flows/0/steps/0, scenarios:SC-120/main_flow/0, scenarios:SC-120/main_flow/1, scenarios:SC-120/main_flow/2, scenarios:SC-120/main_flow/3, scenarios:SC-120/postconditions/0, scenarios:SC-120/preconditions/0, scenarios:SC-121/alternate_flows/0, scenarios:SC-121/alternate_flows/0/steps/0, scenarios:SC-121/main_flow/0, scenarios:SC-121/main_flow/1, scenarios:SC-121/main_flow/2, scenarios:SC-121/main_flow/3, scenarios:SC-121/postconditions/0, scenarios:SC-121/preconditions/0, scenarios:SC-122/alternate_flows/0, scenarios:SC-122/alternate_flows/0/steps/0, scenarios:SC-122/main_flow/0, scenarios:SC-122/main_flow/1, scenarios:SC-122/main_flow/2, scenarios:SC-122/postconditions/0, scenarios:SC-122/preconditions/0, scenarios:SC-123/alternate_flows/0, scenarios:SC-123/alternate_flows/0/steps/0, scenarios:SC-123/main_flow/0, scenarios:SC-123/main_flow/1, scenarios:SC-123/main_flow/2, scenarios:SC-123/postconditions/0, scenarios:SC-123/preconditions/0, scenarios:SC-124/alternate_flows/0, scenarios:SC-124/alternate_flows/0/steps/0, scenarios:SC-124/main_flow/0, scenarios:SC-124/main_flow/1, scenarios:SC-124/main_flow/2, scenarios:SC-124/postconditions/0, scenarios:SC-124/preconditions/0, sections:SECTION-INTEGRATIONS, sequences:SEQ-041/messages/0, sequences:SEQ-041/messages/1, sequences:SEQ-041/messages/2, sequences:SEQ-041/messages/3, sequences:SEQ-041/messages/4, sequences:SEQ-041/messages/5, sequences:SEQ-041/messages/6, sequences:SEQ-075/messages/0, sequences:SEQ-075/messages/1, sequences:SEQ-075/messages/2, sequences:SEQ-075/messages/3, sequences:SEQ-075/messages/4, sequences:SEQ-075/messages/5, sequences:SEQ-075/messages/6, sequences:SEQ-120/messages/0, sequences:SEQ-120/messages/1, sequences:SEQ-120/messages/2, sequences:SEQ-120/messages/3, sequences:SEQ-120/messages/4, sequences:SEQ-120/messages/5, sequences:SEQ-121/messages/0, sequences:SEQ-121/messages/1, sequences:SEQ-121/messages/2, sequences:SEQ-121/messages/3, sequences:SEQ-121/messages/4, sequences:SEQ-121/messages/5, sequences:SEQ-122/messages/0, sequences:SEQ-122/messages/1, sequences:SEQ-122/messages/2, sequences:SEQ-122/messages/3, sequences:SEQ-122/messages/4, sequences:SEQ-123/messages/0, sequences:SEQ-123/messages/1, sequences:SEQ-123/messages/2, sequences:SEQ-123/messages/3, sequences:SEQ-123/messages/4, sequences:SEQ-124/messages/0, sequences:SEQ-124/messages/1, sequences:SEQ-124/messages/2, sequences:SEQ-124/messages/3, sequences:SEQ-124/messages/4

验证：CHECK-AC-265-INTEGRATIONS

<a id="GR-REVIEW"></a>

### GR-REVIEW

评审页签与规则说明只读展示。它们与正式作业入口共用导航切换，不产生业务写入。

来源条目：features:FUNC-CURRENT-036, decisions:CURRENT-RELEASE-CHANGE-006, documents:blueprint~1api-index.json, documents:blueprint~1current-business-diagrams.json, documents:blueprint~1current-task-sequences.json, documents:docs~1functional-spec.json, documents:docs~1rules-appendix.json, documents:documentation~1README.md, documents:documentation~1input~1consolidated-reviewed-facts.json, documents:documentation~1input~1functions.json, documents:documentation~1input~1pages.json, sections:SECTION-REVIEW, documents:docs~1decisions.md

验证：CHECK-AC-CURRENT-036-REVIEW

## 端到端流程

<a id="FLOW-AUTH"></a>

### FLOW-AUTH 登录、品牌、账号和租户授权

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-AUTH-001 | 有权业务用户 | 进入智能培育系统并准备办理业务 | [LOCAL-001](local-logic/LOCAL-001.md) | AC-002 本版菜单及演示数据排除留资未满、三无忧。「坐席工作台 → 培育作业 → 分配审核」办理指派。下发审核开关在下发模板维护，开启后的待下发由负责坐席办理。 |

| FLOW-AUTH-002 | 有权业务用户 | 需要核对某条业务记录 | [LOCAL-003](local-logic/LOCAL-003.md) | AC-006 使用总部租户管理员身份尝试访问同品牌门店数据时，系统明确拒绝且维持原租户范围。门店管理员同样只可访问本人所属租户。 |

| FLOW-AUTH-003 | 有权业务用户 | 需要查看指定租户业务 | [LOCAL-004](local-logic/LOCAL-004.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AUTH-004 | 有权业务用户 | 设置作业账号能力或开设纯管理账号 | [LOCAL-005](local-logic/LOCAL-005.md) | AC-011 作业账号未选择任一种作业能力时，系统拒绝保存并提示至少开通一项。 |

| FLOW-AUTH-005 | 有权业务用户 | 账号管理中的成员行打开企微关联 | [LOCAL-007](local-logic/LOCAL-007.md) | 目录未授权、失败或无候选不开放手填；已有绑定保留 |

| FLOW-AUTH-006 | 有权业务用户 | 角色只控制可见性；AI 服务与充值归呼叫中心 → AI 外呼。 | [LOCAL-176](local-logic/LOCAL-176.md) | 不展示入口，不借菜单调整扩大权限。 |

| FLOW-AUTH-007 | 有权业务用户 | 进入「登录并打开角色入口」 | [LOCAL-CURRENT-001](local-logic/LOCAL-CURRENT-001.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AUTH-008 | 有权业务用户 | 进入「维护品牌档案」 | [LOCAL-CURRENT-002](local-logic/LOCAL-CURRENT-002.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AUTH-009 | 有权业务用户 | 进入「维护租户资料与启停」 | [LOCAL-CURRENT-003](local-logic/LOCAL-CURRENT-003.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AUTH-010 | 有权业务用户 | 进入「管理租户成员及账号状态」 | [LOCAL-CURRENT-004](local-logic/LOCAL-CURRENT-004.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-001, scenarios:SC-001, scenarios:SC-003, scenarios:SC-004, scenarios:SC-005, scenarios:SC-007, scenarios:SC-161, sequences:SEQ-001, sequences:SEQ-003, sequences:SEQ-004, sequences:SEQ-005, sequences:SEQ-007, sequences:SEQ-161

验证：CHECK-AC-001-AUTH

<a id="FLOW-SEAT"></a>

### FLOW-SEAT 坐席身份、排班、评分与接收量

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-SEAT-001 | 有权业务用户 | 需要在当前租户为坐席建立作业身份 | [LOCAL-006](local-logic/LOCAL-006.md) | AC-014 尝试把已经绑定其他坐席的内部账号再绑定到另一坐席时，提示重复并保留原绑定。 |

| FLOW-SEAT-002 | 有权业务用户 | 业务需要维护人工评分时 | [LOCAL-060](local-logic/LOCAL-060.md) | 分值超出 0–100 或维护权限不足时，提示具体原因并保留上次已保存评分。 |

| FLOW-SEAT-003 | 有权业务用户 | 进入「维护工作时间和月度排班」 | [LOCAL-CURRENT-005](local-logic/LOCAL-CURRENT-005.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-SEAT-004 | 有权业务用户 | 进入「配置或查看坐席接收量」 | [LOCAL-CURRENT-006](local-logic/LOCAL-CURRENT-006.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-SEAT-005 | 有权业务用户 | 进入「查询坐席配置变更记录」 | [LOCAL-CURRENT-023](local-logic/LOCAL-CURRENT-023.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-006, scenarios:SC-006, scenarios:SC-071, sequences:SEQ-006, sequences:SEQ-071

验证：CHECK-AC-013-SEAT

<a id="FLOW-INTAKE"></a>

### FLOW-INTAKE 分类接入、导入批次和原来件

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-INTAKE-001 | 有权业务用户 | 从导入批次打开某条已登记来件，核对其后续办理结果 | [LOCAL-002](local-logic/LOCAL-002.md) | AC-021 相同租户、来源应用和请求标识同时匹配原请求时，按原次返回处理中状态或已完成结果。同次来件记录及后续处理不会因重送新增一份。 |

| FLOW-INTAKE-002 | 有权业务用户 | 双方线下商定天网传入字段后，为当前接入设定适用业务分类 | [LOCAL-008](local-logic/LOCAL-008.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-INTAKE-003 | 有权业务用户 | 外部天网调用本系统提供的线索接收接口提交新来件或重送原次请求 | [LOCAL-010](local-logic/LOCAL-010.md) | AC-021 同租户、同来源应用、同请求标识的重送按原次返回处理中状态或完成结果，保留原请求的规则及版本。重送不会重新选规则或产生新的来件及下游任务。 |

| FLOW-INTAKE-004 | 有权业务用户 | 已接收的来件按其明确指定的分配规则及记录版本进入清洗。 | [LOCAL-012](local-logic/LOCAL-012.md) | AC-019 基础校验读取同一租户和二级分类的一套导入字段必填、格式和字典定义。各分配规则分别设置流入条件和处理去向。校验失败时保留原因。来件审核不进入本期。 |

| FLOW-INTAKE-005 | 有权业务用户 | 从导入批次打开同次来件的清洗及匹配轨迹 | [LOCAL-013](local-logic/LOCAL-013.md) | AC-019 核对共用字段的校验结果和失败原因，以及所选分配规则的流入去向。 |

| FLOW-INTAKE-006 | 云培育中心 | 外部系统完成智能预测并主动推送数据 | [LOCAL-059](local-logic/LOCAL-059.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-INTAKE-007 | 有权业务用户 | 有权的本租户管理员确认本批文件预览及所选规则 | [LOCAL-068](local-logic/LOCAL-068.md) | 文件行校验失败时按实际证据保留行号、原因及可用线索编码。有有效行时继续处理。全部失败时按原文件行登记失败流水。空批次不创建。 |

| FLOW-INTAKE-008 | 有权业务用户 | 导入、分配或下发达到明确失败结果 | [LOCAL-069](local-logic/LOCAL-069.md) | 全部文件行校验失败时可逐行登记，无有效导入则不建空批次。 |

| FLOW-INTAKE-009 | 有权业务用户 | 运营需要追溯明确失败 | [LOCAL-070](local-logic/LOCAL-070.md) | 越权查询被拒绝。缺少已核实的原业务标识时不拼造关联。 |

| FLOW-INTAKE-010 | 有权业务用户 | 按分类匹配表头并显示按文件行区分的有效和失败结果。 | [LOCAL-077](local-logic/LOCAL-077.md) | 表头未识别、字段格式无效时给出原因。 |

| FLOW-INTAKE-011 | 有权业务用户 | 管理员在明细下载 CSV 后确认删除。 | [LOCAL-180](local-logic/LOCAL-180.md) | 越权查询被拒绝。缺少已核实的原业务标识时不拼造关联。 |

来源条目：features:FUNC-002, scenarios:SC-002, scenarios:SC-008, scenarios:SC-009, scenarios:SC-011, scenarios:SC-022, scenarios:SC-040, scenarios:SC-042, scenarios:SC-096, scenarios:SC-097, scenarios:SC-099, scenarios:SC-158, sequences:SEQ-002, sequences:SEQ-008, sequences:SEQ-009, sequences:SEQ-011, sequences:SEQ-022, sequences:SEQ-040, sequences:SEQ-042, sequences:SEQ-077, sequences:SEQ-078, sequences:SEQ-099, sequences:SEQ-158

验证：CHECK-AC-003-INTAKE

<a id="FLOW-CUSTOMER"></a>

### FLOW-CUSTOMER 客户档案与历史关联

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-CUSTOMER-001 | 有权业务用户 | 从客户档案查看培育历程 | [LOCAL-157](local-logic/LOCAL-157.md) | AC-457 跨租户、无权任务与无可靠业务关系的记录均不展示；切换客户或租户重新授权。客户同号归集不改变坐席同线索身份校验，也不能作为其他工作台画像归属依据。 |

| FLOW-CUSTOMER-002 | 有权业务用户 | 进入「查询及查看客户档案」 | [LOCAL-CURRENT-009](local-logic/LOCAL-CURRENT-009.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-CUSTOMER-CURRENT-039 | 有权业务用户 | 按已保存回访绑定查阅末次摘要 | [LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md) | 同日只有日期精度且影响最近一次判断，或有部分来源不可核对时，摘要显示「待核对」，可展开任务核对原记录。 |

来源条目：features:FUNC-157, scenarios:SC-147, sequences:SEQ-147

验证：CHECK-AC-455-CUSTOMER

<a id="FLOW-FIELDS"></a>

### FLOW-FIELDS 业务分类、业务字段和品牌字典

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-FIELDS-001 | 有权业务用户 | 有权限的业务配置人员维护所选二级业务分类的导入字段 | [LOCAL-009](local-logic/LOCAL-009.md) | AC-019 接入校验读取该租户二级分类共用的必填、格式和字典定义，校验失败时保留原因。各分配规则的流入去向分别配置。 |

| FLOW-FIELDS-002 | 有权业务用户 | 需要维护该业务分类的回访填写字段 | [LOCAL-024](local-logic/LOCAL-024.md) | 缺失影响结论的事实时，原事项保留，以当前状态解释。 |

| FLOW-FIELDS-003 | 有权业务用户 | 有权人员在当前租户需要执行「查看基础数据字典类别及字典项」。 | [LOCAL-091](local-logic/LOCAL-091.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-004 | 有权业务用户 | 有权人员在当前租户需要执行「保存基础数据字典项」。 | [LOCAL-092](local-logic/LOCAL-092.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-005 | 有权业务用户 | 有权人员在当前租户需要执行「启停基础数据字典项」。 | [LOCAL-093](local-logic/LOCAL-093.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-006 | 有权业务用户 | 有权人员在当前租户需要执行「删除未被引用的基础字典项」。 | [LOCAL-094](local-logic/LOCAL-094.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-007 | 有权业务用户 | 有权人员在当前租户需要执行「确认导入有效基础字典项」。 | [LOCAL-095](local-logic/LOCAL-095.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-008 | 有权业务用户 | 有权人员在当前租户需要执行「导出所选基础字典项」。 | [LOCAL-096](local-logic/LOCAL-096.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-009 | 有权业务用户 | 有权人员在当前租户需要执行「从独立取数接口字典核对原引用」。 | [LOCAL-097](local-logic/LOCAL-097.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-FIELDS-010 | 有权业务用户 | 保存当前分类在对应场景下引用的应用及版本。 | [LOCAL-172](local-logic/LOCAL-172.md) | 不切换到别的应用，不伪造成功或新增下发；保留原次状态待核。 |

| FLOW-FIELDS-CURRENT-038 | 有权业务用户 | 设置分类的末次回访摘要字段 | [LOCAL-CURRENT-038](local-logic/LOCAL-CURRENT-038.md) | 已选择字段停用、移除或类型不适用时，在分类配置中提示重新选择。已有已保存回访沿其原绑定读取。 |

来源条目：features:FUNC-009, scenarios:SC-104, scenarios:SC-105, scenarios:SC-156, scenarios:SC-159, sequences:SEQ-104, sequences:SEQ-105, sequences:SEQ-156, sequences:SEQ-159

验证：CHECK-AC-018-FIELDS

<a id="FLOW-RULES"></a>

### FLOW-RULES 分配规则、树形培育、联动与赛马

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-RULES-001 | 有权业务用户 | 需要为一种业务配置清洗和匹配去向 | [LOCAL-011](local-logic/LOCAL-011.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RULES-002 | 有权业务用户 | 需要为匹配后进入培育的线索制定策略 | [LOCAL-014](local-logic/LOCAL-014.md) | AC-249 兜底重复、排在普通规则前、兜底或终止去向挂后续组时，提示具体问题并保留草稿。同组可不设兜底。 |

| FLOW-RULES-003 | 有权业务用户 | 任务接入，或绑定版本对应的原轮有效完成。企微必须获得可关联原轮的有效完成。 | [LOCAL-017](local-logic/LOCAL-017.md) | AC-109 高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。 |

| FLOW-RULES-004 | 有权业务用户 | 接入层或本轮完成后的决策命中转冷去向。 | [LOCAL-061](local-logic/LOCAL-061.md) | AC-242 目标规则不可用时保留原任务、原轮和待处理原因，恢复后沿原轮重试。 |

| FLOW-RULES-005 | 有权业务用户 | 返回当前及已保存历史版本的只读内容。 | [LOCAL-072](local-logic/LOCAL-072.md) | 跨租户、无权限或不存在时拒绝读取。 |

| FLOW-RULES-006 | 有权业务用户 | 确认后生成独立配置及 v1.0 并打开副本编辑。 | [LOCAL-073](local-logic/LOCAL-073.md) | 取消无副本；旧结构或无效引用的副本默认停用。 |

| FLOW-RULES-007 | 有权业务用户 | 验证分类、结构及引用后恢复作为新任务候选。 | [LOCAL-074](local-logic/LOCAL-074.md) | 旧型规则或引用不可用时保留原启停状态。 |

| FLOW-RULES-008 | 有权业务用户 | 停用后停止新增选用，已有绑定沿原版本。 | [LOCAL-075](local-logic/LOCAL-075.md) | 过期写入须刷新。 |

| FLOW-RULES-009 | 有权业务用户 | 确认且当前无引用时移除可用入口，保留已绑定版本。 | [LOCAL-076](local-logic/LOCAL-076.md) | 取消或发现有效引用时维持原配置。 |

| FLOW-RULES-010 | 有权业务用户 | 保存分配规则草稿 | [LOCAL-165](local-logic/LOCAL-165.md) | 权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。 |

| FLOW-RULES-011 | 有权业务用户 | 保存培育策略草稿 | [LOCAL-166](local-logic/LOCAL-166.md) | 权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。 |

| FLOW-RULES-012 | 有权业务用户 | 在既有人工选择中应用赛马评分排序，不改变候选、资格或提交。 | [LOCAL-175](local-logic/LOCAL-175.md) | 候选保持原序，不动选中值、数量、审核或内部下发。 |

| FLOW-RULES-013 | 有权业务用户 | 配置人员为实际分配规则维护人工回访表单的联动约束。 | [LOCAL-170](local-logic/LOCAL-170.md) | 不启用冲突配置；本轮无有效配置时不得套别的规则，无权或失效时提示复核。 |

| FLOW-RULES-014 | 有权业务用户 | 保存当前分配规则的独立赛马设置，固定从原导入意向门店取值。 | [LOCAL-174](local-logic/LOCAL-174.md) | 候选保持原序，不动选中值、数量、审核或内部下发。 |

| FLOW-RULES-015 | 有权业务用户 | 在规则列表的业务编码配置弹窗确认保存 | [LOCAL-181](local-logic/LOCAL-181.md) | 保存前核对当前租户、分类、配置权和原规则版本。同一规则内两个字段的实际读取编码不可相同（含留空的默认编码）；不同规则可重复使用同一编码。冲突、已变更版本及越权不保存，保留可继续编辑的输入。取消不保存。 |

来源条目：features:FUNC-011, scenarios:SC-010, scenarios:SC-021, scenarios:SC-023, scenarios:SC-033, scenarios:SC-095, scenarios:SC-098, scenarios:SC-150, scenarios:SC-151, scenarios:SC-155, scenarios:SC-160, scenarios:SC-163, sequences:SEQ-010, sequences:SEQ-021, sequences:SEQ-023, sequences:SEQ-033, sequences:SEQ-076, sequences:SEQ-098, sequences:SEQ-150, sequences:SEQ-151, sequences:SEQ-155, sequences:SEQ-160, sequences:SEQ-163

验证：CHECK-AC-023-RULES

<a id="FLOW-QUEUE"></a>

### FLOW-QUEUE 个人队列、人工分配和分配审核

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-QUEUE-001 | 有权业务用户 | 来件匹配培育模板且需要培育 | [LOCAL-015](local-logic/LOCAL-015.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-QUEUE-002 | 有权业务用户 | 通过基础校验后，在当前租户和品牌内唯一命中同一来源应用和线索编号的在途任务。 | [LOCAL-016](local-logic/LOCAL-016.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-QUEUE-003 | 有权业务用户 | 实际轮次完成后无有效下发或续培去向，命中培育结束，或下发、转冷取得可核对的结束依据。 | [LOCAL-018](local-logic/LOCAL-018.md) | 下发命中停止续培；零门店登记下发待确认。一笔人工待办、提交申请或发送记录不能替代该路径要求的收口凭据。 |

| FLOW-QUEUE-004 | 有权业务用户 | 从培育任务列表打开需要核对的任务轮次 | [LOCAL-019](local-logic/LOCAL-019.md) | AC-109 高优先级缺少影响结论的数据时保留原轮待处理，低优先级和兜底暂缓。已匹配目标暂不可用时保留原轮和原因。配置按实际上一轮对应执行方式取标签，不能向其他任务、轮次或渠道借用数据。 |

| FLOW-QUEUE-005 | 有权业务用户 | 本次预外呼已到达坐席，坐席实际接听时核对承接事实 | [LOCAL-021](local-logic/LOCAL-021.md) | AC-116 目标任务不可用或状态待核时，保留原轮待处理并显示原因，不切换到另一任务。派发失败或排队但未实际执行时记实际状态。尚未接听的预外呼不按已承接处理。 |

| FLOW-QUEUE-006 | 有权业务用户 | 人工外呼轮次进入选人 | [LOCAL-022](local-logic/LOCAL-022.md) | AC-120 时段外保留原轮待分配，不扣配额，不到点自动补派。 无合格候选时保留原轮待分配。分配审核分别显示非工作时间、当天暂无符合条件的坐席排班或工作时间／排班配置待核对。 上班后管理员可复核工作时间、当天排班及承接资格并指派。 |

| FLOW-QUEUE-007 | 有权业务用户 | 坐席从有权办理的人工外呼轮次发起拨打 | [LOCAL-023](local-logic/LOCAL-023.md) | AC-116 派发失败或排队但尚未实际执行时，记录该次执行状态。 |

| FLOW-QUEUE-008 | 有权业务用户 | 本轮发生可对应的实际人工或预外呼，坐席填写并提交本轮回访 | [LOCAL-025](local-logic/LOCAL-025.md) | AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。 |

| FLOW-QUEUE-009 | 有权业务用户 | 同一次外呼的回访或话单先到，或收到可补齐该轮关联的另一侧事实 | [LOCAL-027](local-logic/LOCAL-027.md) | AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。 |

| FLOW-QUEUE-010 | 有权业务用户 | 从本轮回访记录打开该次呼叫对应的话单 | [LOCAL-028](local-logic/LOCAL-028.md) | AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。 |

| FLOW-QUEUE-011 | 有权业务用户 | 进入企微培育轮次，需依据本任务紧邻上一轮及当前承接资格确定办理路径 | [LOCAL-029](local-logic/LOCAL-029.md) | AC-127 应承接坐席无有效企微账号或不可承接时，在「分配审核」登记企微待改派。由本租户管理员选择具备资格且已关联有效企微账号的本租户坐席，原需查询好友的分支按新承接坐席账号查询。 |

| FLOW-QUEUE-012 | 有权业务用户 | 当前轮需核验好友关系时，承接坐席在原轮办理区发起首次核验 | [LOCAL-030](local-logic/LOCAL-030.md) | AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。 |

| FLOW-QUEUE-013 | 有权业务用户 | 原轮首次核验失败或关系未知，当前承接坐席主动从原轮发起重新查询 | [LOCAL-031](local-logic/LOCAL-031.md) | AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。 |

| FLOW-QUEUE-014 | 有权业务用户 | 本轮承接坐席已确定且符合所处分支的推送前提，在培育工作台提交移交 | [LOCAL-032](local-logic/LOCAL-032.md) | AC-133 推送失败保留当前任务、轮次和企微回访编号，可重试。7 天计时从本轮首次推送成功时启动。 |

| FLOW-QUEUE-015 | 有权业务用户 | 明确非好友且已确认添加，或模拟推送明确失败，当前承接坐席从原轮主动重推 | [LOCAL-033](local-logic/LOCAL-033.md) | AC-129 只有明确非好友时提示添加，并提供「重新推送企微培育任务」入口。查询失败或结果未知时保留原轮和承接坐席，允许重新查询。 |

| FLOW-QUEUE-016 | 有权业务用户 | 已确认该轮推送成功，收到能核对原任务和企微回访编号的进展或完成回包 | [LOCAL-034](local-logic/LOCAL-034.md) | AC-136 进展回包只登记该轮跟进，当前轮保持进行中。缺少标识、标识相互不匹配或无法归入当前轮的回包不得推进。重复完成回包沿原办理结果核对，不重复归档或推进。 |

| FLOW-QUEUE-017 | 有权业务用户 | 本轮推送已确认成功且仍在进行。按首次成功时间或最近一次有效新进展的系统收到时间检查 | [LOCAL-035](local-logic/LOCAL-035.md) | AC-139 未成功推送前不计时。无效、无法归入本轮或重复的回包均不重算。连续超时的同一段只提醒一次，反复检查或打开工作台不重复登记。 |

| FLOW-QUEUE-018 | 有权业务用户 | 人工或企微原路径需指派，或模板开启审核且待下发任务缺负责坐席。 | [LOCAL-040](local-logic/LOCAL-040.md) | AC-127 应承接坐席无有效企微账号或不可承接时，在「分配审核」登记企微待改派。由本租户管理员选择具备资格且已关联有效企微账号的本租户坐席，原需查询好友的分支按新承接坐席账号查询。 |

| FLOW-QUEUE-019 | 有权业务用户 | 需要查找当前适用的人工外呼、企微或下发待办 | [LOCAL-071](local-logic/LOCAL-071.md) | 无权限的租户事项不显示。缺少已核对来件关联时保留当前待办及其已取得标识。 |

| FLOW-QUEUE-020 | 有权业务用户 | 有权人员在当前租户需要执行「继续本人已存在的原通话」。 | [LOCAL-090](local-logic/LOCAL-090.md) | 数据、权限或当前使用范围已变化时提示核对，保留已保存事实。 |

| FLOW-QUEUE-021 | 有权业务用户 | 在工作台打开线索详情 | [LOCAL-153](local-logic/LOCAL-153.md) | AC-440 展示前复核任务和线索归属及访问权限，身份或关联不足时显示缺省信息，不按手机号跨业务拼接。 |

| FLOW-QUEUE-022 | 有权业务用户 | 打开工作台回访记录 | [LOCAL-154](local-logic/LOCAL-154.md) | AC-444 坐席仅看本人获授权任务；管理人员跨承接人查看需同时具备现有查看及分配页读取授权。历史办理人可与现承接人不同，按任务权限过滤，不删除真实历史作者。 |

| FLOW-QUEUE-023 | 有权业务用户 | 打开工作台客户画像 | [LOCAL-155](local-logic/LOCAL-155.md) | AC-448 人工/预外呼标签、智能分析/评级/导入标签、静态画像建议、当前场景配置的标签定义不作为AI画像事实；tagCallMode/tagMethod标明非AI或来源不明的来源标签不纳入画像，已核实AI完成事实可保留无标签记录，不以手机号猜测AI平台全表归属。 |

| FLOW-QUEUE-024 | 有权业务用户 | 进入「查看本人坐席事件记录」 | [LOCAL-CURRENT-007](local-logic/LOCAL-CURRENT-007.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-QUEUE-025 | 有权业务用户 | 进入「按五队列查看本人的培育任务」 | [LOCAL-CURRENT-008](local-logic/LOCAL-CURRENT-008.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-015, scenarios:SC-024, scenarios:SC-025, scenarios:SC-026, scenarios:SC-027, scenarios:SC-028, scenarios:SC-029, scenarios:SC-030, scenarios:SC-031, scenarios:SC-032, scenarios:SC-034, scenarios:SC-039, scenarios:SC-062, scenarios:SC-072, scenarios:SC-074, scenarios:SC-106, scenarios:SC-143, scenarios:SC-144, scenarios:SC-145, sequences:SEQ-024, sequences:SEQ-025, sequences:SEQ-026, sequences:SEQ-027, sequences:SEQ-028, sequences:SEQ-029, sequences:SEQ-030, sequences:SEQ-031, sequences:SEQ-032, sequences:SEQ-034, sequences:SEQ-039, sequences:SEQ-062, sequences:SEQ-072, sequences:SEQ-074, sequences:SEQ-106, sequences:SEQ-143, sequences:SEQ-144, sequences:SEQ-145

验证：CHECK-AC-104-QUEUE

<a id="FLOW-DELIVERY"></a>

### FLOW-DELIVERY 下发模板、门店、提交、审核与回执

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-DELIVERY-001 | 有权业务用户 | 有权限的业务人员在下发配置页面或培育策略中保存或引用下发模板。 | [LOCAL-041](local-logic/LOCAL-041.md) | 条件、目标渠道、审核设置或外部接收应用无效时指出缺项，保留原有效配置；未完成的模板可保留草稿。 |

| FLOW-DELIVERY-002 | 有权业务用户 | 来件清洗通过，接入层匹配到配置了有效下发对象的直发策略。 | [LOCAL-042](local-logic/LOCAL-042.md) | 缺适用判定事实或有效目标时保留原来件和待处理原因。 |

| FLOW-DELIVERY-003 | 有权业务用户 | 当前培育轮次已有效完成，企微轮由原轮有效完成回包进入判定 | [LOCAL-043](local-logic/LOCAL-043.md) | AC-206 缺少影响当前规则命中结论的适用字段时，保留原轮待处理，补齐后按原轮数据继续判定。已命中规则、仅缺办理所需意向门店时，任务状态为「下发待确认」。 |

| FLOW-DELIVERY-004 | 有权业务用户 | 普通内部下发已经确认本轮门店和接收资格且可免审或已获批准，或接入直发已确定固定目标并满足原审核要求。 | [LOCAL-044](local-logic/LOCAL-044.md) | 全量预检出现未匹配、多义、停用、越权或原生归属无法核实且为交接所必需时，原事项待核。门店重复按稳定身份去重。 |

| FLOW-DELIVERY-005 | 有权业务用户 | 本租户收到指向本租户的独立内部移交，具备接收办理权限的人员发起确认。 | [LOCAL-045](local-logic/LOCAL-045.md) | AC-213 没有生成接收流水单号时不能认定接收成功，不能用发送方任务结束状态替代接收凭证。 |

| FLOW-DELIVERY-006 | 有权业务用户 | 有接收查看权限的人员从「导入批次 → 内部接收记录」打开对应记录。 | [LOCAL-046](local-logic/LOCAL-046.md) | AC-213 没有生成接收流水单号时不能认定接收成功，不能用发送方任务结束状态替代接收凭证。 |

| FLOW-DELIVERY-007 | 有权业务用户 | 本租户已取得接收流水，接收人选定适用的本租户分配规则和培育策略 | [LOCAL-047](local-logic/LOCAL-047.md) | 已用流水返回原任务。配置校验失败保留接收流水及原因。 |

| FLOW-DELIVERY-008 | 有权业务用户 | 普通外部下发的门店、应用和必要字段均可核实，且已满足原模板的审核条件；接入直发沿原策略与原来件目标。 | [LOCAL-048](local-logic/LOCAL-048.md) | 目标缺失、不可用或执行依据不足时保留原任务及原因。 |

| FLOW-DELIVERY-009 | 有权业务用户 | 收到可归入原请求的外部业务受理回执 | [LOCAL-049](local-logic/LOCAL-049.md) | AC-216 结果未知时先核对原请求，未确认失败时保持待核对；明确失败后沿原次请求重试，仍追溯同一下发记录。外部接口受理不替代本系统接收流水或门店实收。 |

| FLOW-DELIVERY-010 | 有权业务用户 | 从下发模板或培育任务上下文进入并打开对应下发记录核对凭据 | [LOCAL-050](local-logic/LOCAL-050.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-DELIVERY-011 | 有权业务用户 | 本笔已提交外部下发的结果未知，发起原次结果核对 | [LOCAL-051](local-logic/LOCAL-051.md) | AC-216 结果未知时先核对原请求，未确认失败时保持待核对；明确失败后沿原次请求重试，仍追溯同一下发记录。外部接口受理不替代本系统接收流水或门店实收。 |

| FLOW-DELIVERY-012 | 有权业务用户 | 原外部请求明确失败，且相应本方失败流水已登记，有权人员从原次记录发起重试。 | [LOCAL-052](local-logic/LOCAL-052.md) | 原次未知时走 FUNC-051 核对。已确认失败但流水未写入时保留失败凭据，补记成功后方可重试。 |

| FLOW-DELIVERY-013 | 有权业务用户 | 历史绑定的兼容配置明确要求生成交接包，且具备已核对的生成依据。 | [LOCAL-053](local-logic/LOCAL-053.md) | AC-218 包生成只记录其自身办理结果，不生成接收方任务，不计作接口受理或本系统接收成功。 |

| FLOW-DELIVERY-014 | 有权业务用户 | 有下载权限的业务人员需要取出已生成的交接包。 | [LOCAL-054](local-logic/LOCAL-054.md) | AC-220 包仅生成便只记生成事实；缺少下载授权时不能通过记录下载文件。 |

| FLOW-DELIVERY-015 | 有权业务用户 | 负责坐席打开本人本轮已获选的零门店待确认事项，或核对原集合中明确待核的门店。 | [LOCAL-063](local-logic/LOCAL-063.md) | 未确认、撤销或权限变化时原事项保留。含不可核实目标的集合须整组核对，不能先发送有效子集。 |

| FLOW-DELIVERY-016 | 有权业务用户 | 原事项要求审核且门店集合、接收目标与拟发送字段全量可核，负责坐席提交。 | [LOCAL-078](local-logic/LOCAL-078.md) | 重复、越权和失效目标拒绝；审批驳回后可重新提审。 |

| FLOW-DELIVERY-017 | 有权业务用户 | 可按权限查询本租户待审核、已通过与已驳回申请及原任务信息。 | [LOCAL-079](local-logic/LOCAL-079.md) | 无权身份或越租户不能查询。 |

| FLOW-DELIVERY-018 | 有权业务用户 | 本租户管理员打开已正式提审的原任务申请并选择通过。 | [LOCAL-080](local-logic/LOCAL-080.md) | 状态陈旧、目标变化、重复确认或保存失败时保留原办理事实。 |

| FLOW-DELIVERY-019 | 有权业务用户 | 填写驳回原因后退回负责坐席，维持原任务原轮及历史。 | [LOCAL-081](local-logic/LOCAL-081.md) | 驳回缺少理由或权限失效时不改变状态。 |

| FLOW-DELIVERY-020 | 有权业务用户 | 保存下发模板草稿 | [LOCAL-167](local-logic/LOCAL-167.md) | 权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。 |

| FLOW-DELIVERY-021 | 有权业务用户 | 打开下发配置的意向或低质线索规则并编辑下发字段。 | [LOCAL-CURRENT-037](local-logic/LOCAL-CURRENT-037.md) | 固定值为空、选项已停用或来源与字段不匹配时提示重选，并保留已保存版本。 |

来源条目：features:FUNC-041, scenarios:SC-061, scenarios:SC-063, scenarios:SC-064, scenarios:SC-065, scenarios:SC-066, scenarios:SC-067, scenarios:SC-100, scenarios:SC-101, scenarios:SC-152, sequences:SEQ-061, sequences:SEQ-063, sequences:SEQ-064, sequences:SEQ-065, sequences:SEQ-066, sequences:SEQ-067, sequences:SEQ-100, sequences:SEQ-101, sequences:SEQ-152

验证：CHECK-AC-201-DELIVERY

<a id="FLOW-FILL"></a>

### FLOW-FILL 智能填单、评级、智能体及审核

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-FILL-001 | 有权业务用户 | 提交所选内置或自定义智能体的应用配置 | [LOCAL-036](local-logic/LOCAL-036.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-FILL-002 | 有权业务用户 | 当前通话已接通，坐席点击回访表单的「智能填单」 | [LOCAL-037](local-logic/LOCAL-037.md) | 通话未接通时按钮无法发起调用。 |

| FLOW-FILL-003 | 有权业务用户 | 培育任务生成通话记录 | [LOCAL-038](local-logic/LOCAL-038.md) | 通话分析关联未配置时直接显示缺省值，人工可继续办理。 |

| FLOW-FILL-004 | 有权业务用户 | 接入根层或已明确未命中下发的直属续培中，当前适用规则需要预评级 | [LOCAL-067](local-logic/LOCAL-067.md) | 运行期应用未配置、配置失效或适用范围无法核对时，保留原任务、原轮和原因，本次办理不发预评分请求。 |

| FLOW-FILL-005 | 有权业务用户 | 在智能体关联的线索智能评级中配置规则 | [LOCAL-150](local-logic/LOCAL-150.md) | AC-432 保存前复核权限、租户品牌、字段与字典版本、规则版本、场景及默认值；启用还须存在当前范围可用的线索智能评级关联。共享只读配置不可修改；取消不保存，取消关联场景保留其编辑值但不执行。 |

| FLOW-FILL-006 | 有权业务用户 | 本轮人工或预外呼结束并正式保存回访 | [LOCAL-151](local-logic/LOCAL-151.md) | AC-437 重复返回、乱序或迟到结果不得重复结算、改写新轮或已结算结果、再次下发；提交后切换页面/任务不改变原次归属，规则改动不改变在途快照。原型的本地异步模拟不代表生产持久任务和调度已接通。 |

| FLOW-FILL-007 | 有权业务用户 | 收到原次AI评级结果、明确失败或本方超时事件 | [LOCAL-152](local-logic/LOCAL-152.md) | AC-436 人工未填写、AI空值/非法值/失败/超时均按本轮快照的场景默认值结算。默认值在目标任务适用字段中失效、原对象或绑定无法核对时保留异常待处理，不随意换成其他枚举。生产超时阈值和失败协议待接口核验。 |

| FLOW-FILL-008 | 有权业务用户 | 点击工作台预评级页签 | [LOCAL-156](local-logic/LOCAL-156.md) | AC-453 返回前后核对当前账号、租户、任务和原线索；切换对象的旧结果不回填新对象。应用引用/权限失效时不调用并说明原因，可继续原有获授权操作。 |

| FLOW-FILL-009 | 有权业务用户 | 按当前分类与应用返回话术、来源或空态。 | [LOCAL-173](local-logic/LOCAL-173.md) | 按原因展示空态或失败，不读其他分类或复用上次错误结果。 |

| FLOW-FILL-010 | 有权业务用户 | 有权管理员或超管办理当前租户的智能填单审核。 | [LOCAL-177](local-logic/LOCAL-177.md) | 无权身份或越租户不能查询。 |

| FLOW-FILL-011 | 有权业务用户 | 有权管理员或超管办理当前租户的智能填单审核。 | [LOCAL-178](local-logic/LOCAL-178.md) | 无权身份或越租户不能查询。 |

| FLOW-FILL-012 | 有权业务用户 | 有权管理员或超管办理当前租户的智能填单审核。 | [LOCAL-179](local-logic/LOCAL-179.md) | 无权身份或越租户不能查询。 |

来源条目：features:FUNC-036, scenarios:SC-035, scenarios:SC-036, scenarios:SC-037, scenarios:SC-140, scenarios:SC-141, scenarios:SC-142, scenarios:SC-146, scenarios:SC-157, scenarios:SC-162, sequences:SEQ-035, sequences:SEQ-036, sequences:SEQ-037, sequences:SEQ-140, sequences:SEQ-141, sequences:SEQ-142, sequences:SEQ-146, sequences:SEQ-157, sequences:SEQ-162

验证：CHECK-AC-225-FILL

<a id="FLOW-AI"></a>

### FLOW-AI AI 外呼、场景、标签与拦截

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-AI-001 | 有权业务用户 | 培育模板命中 AI 外呼动作且已定位本轮对应的 AI 外呼任务 | [LOCAL-020](local-logic/LOCAL-020.md) | AC-116 目标任务不可用或状态待核时，保留原轮待处理并显示原因，不切换到另一任务。派发失败或排队但未实际执行时记实际状态。尚未接听的预外呼不按已承接处理。 |

| FLOW-AI-002 | 有权业务用户 | 收到可关联原任务、本轮及当次 AI 外呼的已约定业务结果 | [LOCAL-026](local-logic/LOCAL-026.md) | AC-123 话单与回访任一先到均归到原轮，迟到后补齐同轮内容。重复回传按同次执行更新或核对，已执行动作沿原次核对。 |

| FLOW-AI-003 | 有权业务用户 | 提交创建或编辑场景 | [LOCAL-123](local-logic/LOCAL-123.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-AI-004 | 有权业务用户 | 进入查看外呼并切换结果页签 | [LOCAL-124](local-logic/LOCAL-124.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-AI-005 | 有权业务用户 | 进入「维护 AI 外呼任务及任务内名单」 | [LOCAL-CURRENT-010](local-logic/LOCAL-CURRENT-010.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AI-006 | 有权业务用户 | 进入「维护 AI 中台标签与供应商映射」 | [LOCAL-CURRENT-011](local-logic/LOCAL-CURRENT-011.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AI-007 | 有权业务用户 | 进入「查看与维护 AI 外呼黑名单」 | [LOCAL-CURRENT-012](local-logic/LOCAL-CURRENT-012.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-020, scenarios:SC-125, scenarios:SC-126, sequences:SEQ-125, sequences:SEQ-126

验证：CHECK-AC-113-AI

<a id="FLOW-AIUSAGE"></a>

### FLOW-AIUSAGE AI服务用量、充值与计费

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-AIUSAGE-001 | 有权业务用户 | 进入「查询 AI 服务及用量」 | [LOCAL-CURRENT-013](local-logic/LOCAL-CURRENT-013.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AIUSAGE-002 | 有权业务用户 | 进入「核对 AI 充值记录」 | [LOCAL-CURRENT-014](local-logic/LOCAL-CURRENT-014.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-AIUSAGE-003 | 有权业务用户 | 进入「查询 AI 计费统计」 | [LOCAL-CURRENT-015](local-logic/LOCAL-CURRENT-015.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-CURRENT-013

验证：CHECK-AC-CURRENT-013-AIUSAGE

<a id="FLOW-TELEPHONY"></a>

### FLOW-TELEPHONY 预外呼任务和执行资源

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-TELEPHONY-001 | 云培育中心 | 后台截止时点到达 | [LOCAL-113](local-logic/LOCAL-113.md) | 无可用Agent或原坐席归属不明时保留后台待处理；请求超时、空回包、错配或判分无效时记录失败原因，不形成有效评分。本轮不恢复模型维护或任务记录/人工重试UI；仅有本地模拟证据，生产周期、接口、媒体和补偿待核。 |

| FLOW-TELEPHONY-002 | 有权业务用户 | 新建任务时保存客户提示音 | [LOCAL-168](local-logic/LOCAL-168.md) | 权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。 |

| FLOW-TELEPHONY-003 | 有权业务用户 | 编辑任务时保存客户提示音 | [LOCAL-169](local-logic/LOCAL-169.md) | 权限或修订变化、校验失败及结果待核时保留原确认数据与可继续输入。 |

| FLOW-TELEPHONY-004 | 有权业务用户 | 进入「维护预外呼任务与名单」 | [LOCAL-CURRENT-016](local-logic/LOCAL-CURRENT-016.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-113, scenarios:SC-116, scenarios:SC-153, scenarios:SC-154, sequences:SEQ-116, sequences:SEQ-153, sequences:SEQ-154

验证：CHECK-AC-354-TELEPHONY

<a id="FLOW-CALLS"></a>

### FLOW-CALLS 电话话单、回访台账与通话核对

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-CALLS-001 | 有权业务用户 | 进入「查询 AI 原始通话记录」 | [LOCAL-CURRENT-017](local-logic/LOCAL-CURRENT-017.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-CALLS-002 | 有权业务用户 | 进入「查询云外呼话单」 | [LOCAL-CURRENT-018](local-logic/LOCAL-CURRENT-018.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-CALLS-003 | 有权业务用户 | 进入「查询 AI 线索回访记录」 | [LOCAL-CURRENT-019](local-logic/LOCAL-CURRENT-019.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-CALLS-004 | 有权业务用户 | 进入「核对外部事件及通话关联」 | [LOCAL-CURRENT-035](local-logic/LOCAL-CURRENT-035.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-CURRENT-017

验证：CHECK-AC-CURRENT-017-CALLS

<a id="FLOW-QA"></a>

### FLOW-QA 通话质检、申诉与规则素材

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-QA-001 | 有权业务用户 | 有权人员发起按当前条件查询质检看板 | [LOCAL-100](local-logic/LOCAL-100.md) | 当前租户或本人无符合条件记录时，显示空结果；越权范围不返回记录，且不进入统计分母。 |

| FLOW-QA-002 | 有权业务用户 | 有权人员发起导出质检诊断看板数据 | [LOCAL-101](local-logic/LOCAL-101.md) | 越权、账号或租户切换后不交付原越权范围的 Excel。暂无匹配或文件暂不可生成时提示当前状态。 |

| FLOW-QA-003 | 有权业务用户 | 有权人员发起查询质检通话明细 | [LOCAL-102](local-logic/LOCAL-102.md) | 无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。 |

| FLOW-QA-004 | 有权业务用户 | 有权人员发起查看原通话质检详情 | [LOCAL-103](local-logic/LOCAL-103.md) | 无需质检时保留原通话关联和原因，并且不以缺失得分替代正式质检结论。越权、无关联证据或无可播放音频时按可核对事实展示。 |

| FLOW-QA-005 | 有权业务用户 | 有权人员发起导出质检明细 | [LOCAL-104](local-logic/LOCAL-104.md) | 越权、账号或租户切换后不交付原越权范围的 Excel。暂无匹配或文件暂不可生成时提示当前状态。 |

| FLOW-QA-006 | 有权业务用户 | 有权人员发起提交对话标签检核 | [LOCAL-105](local-logic/LOCAL-105.md) | 超管和坐席按授权查看已有关联标签与检核结论，当前坐席不能替其他坐席写入，说明缺失或无可检核标签时保留原结论。 |

| FLOW-QA-007 | 有权业务用户 | 有权人员发起提交本人通话质检申诉 | [LOCAL-106](local-logic/LOCAL-106.md) | 缺少原因、未选细项、同一细项已申诉、归属不符或写入失败时，不新建申诉，不改变原评分。 |

| FLOW-QA-008 | 有权业务用户 | 有权人员发起查询质检申诉列表 | [LOCAL-107](local-logic/LOCAL-107.md) | 缺少当前有效审核回复、越权、账号租户变化、并发过期或保存失败时不改变生效结论和原评分；终态仅可通过显式重新提交审核形成新草稿，不以重复审批覆盖旧结果。 |

| FLOW-QA-009 | 有权业务用户 | 有权人员发起审批质检申诉 | [LOCAL-108](local-logic/LOCAL-108.md) | 缺少当前有效审核回复、越权、账号租户变化、并发过期或保存失败时不改变生效结论和原评分；终态仅可通过显式重新提交审核形成新草稿，不以重复审批覆盖旧结果。 |

| FLOW-QA-010 | 有权业务用户 | 收到原请求对应质检结果 | [LOCAL-114](local-logic/LOCAL-114.md) | 无可用Agent或原坐席归属不明时保留后台待处理；请求超时、空回包、错配或判分无效时记录失败原因，不形成有效评分。本轮不恢复模型维护或任务记录/人工重试UI；仅有本地模拟证据，生产周期、接口、媒体和补偿待核。 |

| FLOW-QA-011 | 有权业务用户 | 有权人员发起提交审核回复 | [LOCAL-135](local-logic/LOCAL-135.md) | 越权、账号租户变化或当前版本失效时不交付/写入错误范围的结果。 |

| FLOW-QA-012 | 有权业务用户 | 有权人员发起重新提交申诉审核 | [LOCAL-136](local-logic/LOCAL-136.md) | 越权、账号租户变化或当前版本失效时不交付/写入错误范围的结果。 |

| FLOW-QA-013 | 有权业务用户 | 有权人员发起查询敏感词资料 | [LOCAL-137](local-logic/LOCAL-137.md) | 敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。 |

| FLOW-QA-014 | 有权业务用户 | 有权人员发起新增敏感词条 | [LOCAL-138](local-logic/LOCAL-138.md) | 敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。 |

| FLOW-QA-015 | 有权业务用户 | 有权人员发起修改敏感词条 | [LOCAL-139](local-logic/LOCAL-139.md) | 敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。 |

| FLOW-QA-016 | 有权业务用户 | 有权人员发起删除敏感词条 | [LOCAL-140](local-logic/LOCAL-140.md) | 敏感词库查询和写入复核当前租户品牌及维护资格；缺必填、扣分或上限非法、并发变化和保存失败均不得部分修改。超管、坐席不因查看质检结果获得词库维护权。 |

| FLOW-QA-017 | 有权业务用户 | 有权人员发起查询客户问句 | [LOCAL-141](local-logic/LOCAL-141.md) | 客户问句维护复核当前品牌租户及管理员身份；缺必填、内容超长、编码重复、版本过期、账号租户切换或保存失败时保留原数据，不扩大超管或坐席写权限。 |

| FLOW-QA-018 | 有权业务用户 | 有权人员发起新增客户问句 | [LOCAL-142](local-logic/LOCAL-142.md) | 客户问句维护复核当前品牌租户及管理员身份；缺必填、内容超长、编码重复、版本过期、账号租户切换或保存失败时保留原数据，不扩大超管或坐席写权限。 |

| FLOW-QA-019 | 有权业务用户 | 有权人员发起修改客户问句 | [LOCAL-143](local-logic/LOCAL-143.md) | 客户问句维护复核当前品牌租户及管理员身份；缺必填、内容超长、编码重复、版本过期、账号租户切换或保存失败时保留原数据，不扩大超管或坐席写权限。 |

| FLOW-QA-020 | 有权业务用户 | 有权人员发起删除客户问句 | [LOCAL-144](local-logic/LOCAL-144.md) | 客户问句维护复核当前品牌租户及管理员身份；缺必填、内容超长、编码重复、版本过期、账号租户切换或保存失败时保留原数据，不扩大超管或坐席写权限。 |

| FLOW-QA-021 | 有权业务用户 | 有权人员发起查看质检申诉详情 | [LOCAL-145](local-logic/LOCAL-145.md) | 缺少当前有效审核回复、越权、账号租户变化、并发过期或保存失败时不改变生效结论和原评分；终态仅可通过显式重新提交审核形成新草稿，不以重复审批覆盖旧结果。 |

来源条目：features:FUNC-100, scenarios:SC-110, scenarios:SC-111, scenarios:SC-112, scenarios:SC-113, scenarios:SC-127, scenarios:SC-128, scenarios:SC-129, scenarios:SC-130, scenarios:SC-131, sequences:SEQ-110, sequences:SEQ-111, sequences:SEQ-112, sequences:SEQ-113, sequences:SEQ-127, sequences:SEQ-128, sequences:SEQ-129, sequences:SEQ-130, sequences:SEQ-131

验证：CHECK-AC-330-QA

<a id="FLOW-RESOURCES"></a>

### FLOW-RESOURCES 技能、外呼组、号码和队列资源

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-RESOURCES-001 | 有权业务用户 | 进入「维护技能和适用级别」 | [LOCAL-CURRENT-020](local-logic/LOCAL-CURRENT-020.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-002 | 有权业务用户 | 进入「维护外呼组及坐席成员」 | [LOCAL-CURRENT-021](local-logic/LOCAL-CURRENT-021.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-003 | 有权业务用户 | 进入「维护队列及等待策略」 | [LOCAL-CURRENT-022](local-logic/LOCAL-CURRENT-022.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-004 | 有权业务用户 | 进入「维护话务号码」 | [LOCAL-CURRENT-024](local-logic/LOCAL-CURRENT-024.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-005 | 有权业务用户 | 进入「维护号码池」 | [LOCAL-CURRENT-025](local-logic/LOCAL-CURRENT-025.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-006 | 有权业务用户 | 进入「维护坐席分机」 | [LOCAL-CURRENT-026](local-logic/LOCAL-CURRENT-026.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-RESOURCES-007 | 有权业务用户 | 进入「维护话务时间条件」 | [LOCAL-CURRENT-027](local-logic/LOCAL-CURRENT-027.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-CURRENT-020

验证：CHECK-AC-CURRENT-020-RESOURCES

<a id="FLOW-REPORTS"></a>

### FLOW-REPORTS 培育、AI通话及云呼叫报表

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-REPORTS-001 | 有权业务用户 | 有报表权限的租户人员需要核对某天网批次从导入到交接的数据。 | [LOCAL-055](local-logic/LOCAL-055.md) | AC-224 同一来源重送复用原事实，不增加漏斗计数；不能用其他租户的记录或用某种交接结果替代另外一种结果。 |

| FLOW-REPORTS-002 | 有权业务用户 | 从已生成的授权批次统计结果选择一项数据，核对原任务或下发凭据 | [LOCAL-056](local-logic/LOCAL-056.md) | AC-224 同一来源重送复用原事实，不增加漏斗计数；不能用其他租户的记录或用某种交接结果替代另外一种结果。 |

| FLOW-REPORTS-003 | 有权业务用户 | 从 AI 报表核对本租户天网相关的 AI 外呼统计 | [LOCAL-057](local-logic/LOCAL-057.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-REPORTS-004 | 有权业务用户 | 进入「查看培育任务报表及下发回执」 | [LOCAL-CURRENT-028](local-logic/LOCAL-CURRENT-028.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-REPORTS-005 | 有权业务用户 | 进入「查看坐席报表」 | [LOCAL-CURRENT-029](local-logic/LOCAL-CURRENT-029.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-REPORTS-006 | 有权业务用户 | 进入「查看业务报表及规则对比」 | [LOCAL-CURRENT-030](local-logic/LOCAL-CURRENT-030.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-REPORTS-007 | 有权业务用户 | 进入「查询 AI 通话统计」 | [LOCAL-CURRENT-031](local-logic/LOCAL-CURRENT-031.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-REPORTS-008 | 有权业务用户 | 进入「查询云呼叫报表」 | [LOCAL-CURRENT-032](local-logic/LOCAL-CURRENT-032.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-055, scenarios:SC-068, sequences:SEQ-068

验证：CHECK-AC-221-REPORTS

<a id="FLOW-INTEGRATIONS"></a>

### FLOW-INTEGRATIONS 应用接入、云呼叫账号和审计

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-INTEGRATIONS-001 | 有权业务用户 | 提交外部依赖表单 | [LOCAL-064](local-logic/LOCAL-064.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-002 | 有权业务用户 | 确认新应用登记 | [LOCAL-065](local-logic/LOCAL-065.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-003 | 有权业务用户 | 提交原应用配置或授权修改 | [LOCAL-066](local-logic/LOCAL-066.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-004 | 有权业务用户 | 提交查询或重置条件 | [LOCAL-120](local-logic/LOCAL-120.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-005 | 有权业务用户 | 从列表打开所选应用 | [LOCAL-121](local-logic/LOCAL-121.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-006 | 有权业务用户 | 确认删除所选应用 | [LOCAL-122](local-logic/LOCAL-122.md) | 越权、原对象版本变化或当前依赖不可用时，说明原因并保留原有效业务状态。 |

| FLOW-INTEGRATIONS-007 | 有权业务用户 | 保存具体应用的单选场景和适用范围。 | [LOCAL-171](local-logic/LOCAL-171.md) | 不切换到别的应用，不伪造成功或新增下发；保留原次状态待核。 |

| FLOW-INTEGRATIONS-008 | 有权业务用户 | 进入「维护云呼叫账号与授权租户」 | [LOCAL-CURRENT-033](local-logic/LOCAL-CURRENT-033.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

| FLOW-INTEGRATIONS-009 | 有权业务用户 | 进入「核对操作审计日志」 | [LOCAL-CURRENT-034](local-logic/LOCAL-CURRENT-034.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-064, scenarios:SC-041, scenarios:SC-094, scenarios:SC-120, scenarios:SC-121, scenarios:SC-122, scenarios:SC-123, scenarios:SC-124, sequences:SEQ-041, sequences:SEQ-075, sequences:SEQ-120, sequences:SEQ-121, sequences:SEQ-122, sequences:SEQ-123, sequences:SEQ-124

验证：CHECK-AC-265-INTEGRATIONS

<a id="FLOW-REVIEW"></a>

### FLOW-REVIEW 评审视图与规则说明

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| FLOW-REVIEW-001 | 有权业务用户 | 进入「浏览原型评审资料」 | [LOCAL-CURRENT-036](local-logic/LOCAL-CURRENT-036.md) | 出现越权或所依赖的数据缺失时，按当次授权和已知失败规则处理并保留可核查原因。 |

来源条目：features:FUNC-CURRENT-036

验证：CHECK-AC-CURRENT-036-REVIEW

## 共享状态规则

- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。
- 回访或话单先到均按原次关联，同号不同任务或不同轮不替代。同一执行记录原人工、预测与转 AI 的证据。

## 数据归属

- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

## 跨模块协作

工程模块划分与物理接口由开发补充；业务衔接以本页流程和局部说明为准。

## 局部说明索引

- [LOCAL-001](local-logic/LOCAL-001.md) 展示智能培育系统授权入口
- [LOCAL-002](local-logic/LOCAL-002.md) 追溯一条天网来件的办理结果
- [LOCAL-003](local-logic/LOCAL-003.md) 按当前授权读取租户业务记录
- [LOCAL-004](local-logic/LOCAL-004.md) 切换超管在智能培育系统中的租户视角
- [LOCAL-005](local-logic/LOCAL-005.md) 配置内部账号的作业能力
- [LOCAL-006](local-logic/LOCAL-006.md) 保存本租户坐席与内部账号绑定
- [LOCAL-007](local-logic/LOCAL-007.md) 从企微通讯录选择成员并保存账号关联
- [LOCAL-008](local-logic/LOCAL-008.md) 设置天网接入适用业务分类
- [LOCAL-009](local-logic/LOCAL-009.md) 保存二级分类的共用导入字段定义
- [LOCAL-010](local-logic/LOCAL-010.md) 接收外部来件并复用原次处理状态
- [LOCAL-011](local-logic/LOCAL-011.md) 按二级分类保存分配规则
- [LOCAL-012](local-logic/LOCAL-012.md) 按节点串行清洗并匹配来件
- [LOCAL-013](local-logic/LOCAL-013.md) 查看来件清洗与模板匹配轨迹
- [LOCAL-014](local-logic/LOCAL-014.md) 保存培育模板规则
- [LOCAL-015](local-logic/LOCAL-015.md) 创建并绑定培育任务
- [LOCAL-016](local-logic/LOCAL-016.md) 接续在途培育任务
- [LOCAL-017](local-logic/LOCAL-017.md) 按业务事件判定本轮后续动作
- [LOCAL-018](local-logic/LOCAL-018.md) 登记培育任务结束
- [LOCAL-019](local-logic/LOCAL-019.md) 查看本轮任务与办理事实
- [LOCAL-020](local-logic/LOCAL-020.md) 编排本轮 AI 外呼执行
- [LOCAL-021](local-logic/LOCAL-021.md) 接听并确认本轮预外呼承接
- [LOCAL-022](local-logic/LOCAL-022.md) 自动选择本轮人工外呼坐席
- [LOCAL-023](local-logic/LOCAL-023.md) 发起本轮人工外呼
- [LOCAL-024](local-logic/LOCAL-024.md) 保存分类的回访填写字段
- [LOCAL-025](local-logic/LOCAL-025.md) 提交本轮业务回访
- [LOCAL-026](local-logic/LOCAL-026.md) 登记本轮 AI 外呼回访结果
- [LOCAL-027](local-logic/LOCAL-027.md) 补齐本次回访与当次话单的关系
- [LOCAL-028](local-logic/LOCAL-028.md) 查看回访对应的当次话单
- [LOCAL-029](local-logic/LOCAL-029.md) 确定本轮企微承接路径
- [LOCAL-030](local-logic/LOCAL-030.md) 核验本轮企微好友关系
- [LOCAL-031](local-logic/LOCAL-031.md) 重新核验本轮企微好友关系
- [LOCAL-032](local-logic/LOCAL-032.md) 推送本轮企微移交包
- [LOCAL-033](local-logic/LOCAL-033.md) 重新推送当前轮企微任务
- [LOCAL-034](local-logic/LOCAL-034.md) 归档本轮企微回包
- [LOCAL-035](local-logic/LOCAL-035.md) 提醒本轮企微超期未跟进
- [LOCAL-036](local-logic/LOCAL-036.md) 保存智能体百炼应用配置
- [LOCAL-037](local-logic/LOCAL-037.md) 智能填充当前回访表单的空白字段
- [LOCAL-038](local-logic/LOCAL-038.md) 自动生成并保存当次通话分析结果
- [LOCAL-040](local-logic/LOCAL-040.md) 为本租户待办理任务指派坐席
- [LOCAL-041](local-logic/LOCAL-041.md) 配置下发模板
- [LOCAL-042](local-logic/LOCAL-042.md) 登记接入直发去向
- [LOCAL-043](local-logic/LOCAL-043.md) 判定本轮下发去向
- [LOCAL-044](local-logic/LOCAL-044.md) 发起同品牌本系统移交
- [LOCAL-045](local-logic/LOCAL-045.md) 确认本系统移交接收
- [LOCAL-046](local-logic/LOCAL-046.md) 查看本租户移交接收记录
- [LOCAL-047](local-logic/LOCAL-047.md) 建立接收租户的培育任务
- [LOCAL-048](local-logic/LOCAL-048.md) 提交外部系统下发
- [LOCAL-049](local-logic/LOCAL-049.md) 按受理回执更新外部交接结果
- [LOCAL-050](local-logic/LOCAL-050.md) 查看下发记录与交接凭据
- [LOCAL-051](local-logic/LOCAL-051.md) 核对结果未知的外部原请求
- [LOCAL-052](local-logic/LOCAL-052.md) 沿原次重试明确失败的外部下发
- [LOCAL-053](local-logic/LOCAL-053.md) 按下发模板生成交接包
- [LOCAL-054](local-logic/LOCAL-054.md) 从下发记录下载已生成的交接包
- [LOCAL-055](local-logic/LOCAL-055.md) 查询导入批次培育及交接统计
- [LOCAL-056](local-logic/LOCAL-056.md) 从批次统计下钻追溯办理凭据
- [LOCAL-057](local-logic/LOCAL-057.md) 核对天网场景对应的 AI 外呼统计
- [LOCAL-059](local-logic/LOCAL-059.md) 接收外部智能预测数据
- [LOCAL-060](local-logic/LOCAL-060.md) 保存或清空本租户坐席评分
- [LOCAL-061](local-logic/LOCAL-061.md) 转入冷线索分配规则
- [LOCAL-063](local-logic/LOCAL-063.md) 确认原下发事项的门店
- [LOCAL-064](local-logic/LOCAL-064.md) 保存外部依赖登记
- [LOCAL-065](local-logic/LOCAL-065.md) 登记外部接入应用身份
- [LOCAL-066](local-logic/LOCAL-066.md) 保存外部接入应用调整
- [LOCAL-067](local-logic/LOCAL-067.md) 查询适用的外部预评级
- [LOCAL-068](local-logic/LOCAL-068.md) 提交文件批次按选定规则办理
- [LOCAL-069](local-logic/LOCAL-069.md) 登记本次明确失败的流水
- [LOCAL-070](local-logic/LOCAL-070.md) 查询并核对本租户失败流水
- [LOCAL-071](local-logic/LOCAL-071.md) 按场景查询本租户分配待办
- [LOCAL-072](local-logic/LOCAL-072.md) 查看配置版本
- [LOCAL-073](local-logic/LOCAL-073.md) 复制配置
- [LOCAL-074](local-logic/LOCAL-074.md) 启用配置
- [LOCAL-075](local-logic/LOCAL-075.md) 停用配置
- [LOCAL-076](local-logic/LOCAL-076.md) 删除配置
- [LOCAL-077](local-logic/LOCAL-077.md) 预览分类文件导入校验
- [LOCAL-078](local-logic/LOCAL-078.md) 提交原轮下发审核
- [LOCAL-079](local-logic/LOCAL-079.md) 查询下发审核申请
- [LOCAL-080](local-logic/LOCAL-080.md) 通过下发审核并发起下发
- [LOCAL-081](local-logic/LOCAL-081.md) 驳回下发审核申请
- [LOCAL-090](local-logic/LOCAL-090.md) 继续本人已存在的原通话
- [LOCAL-091](local-logic/LOCAL-091.md) 查看基础数据字典类别及字典项
- [LOCAL-092](local-logic/LOCAL-092.md) 保存基础数据字典项
- [LOCAL-093](local-logic/LOCAL-093.md) 启停基础数据字典项
- [LOCAL-094](local-logic/LOCAL-094.md) 删除未被引用的基础字典项
- [LOCAL-095](local-logic/LOCAL-095.md) 确认导入有效基础字典项
- [LOCAL-096](local-logic/LOCAL-096.md) 导出所选基础字典项
- [LOCAL-097](local-logic/LOCAL-097.md) 从独立取数接口字典核对原引用
- [LOCAL-100](local-logic/LOCAL-100.md) 查询质检看板
- [LOCAL-101](local-logic/LOCAL-101.md) 导出质检诊断看板数据
- [LOCAL-102](local-logic/LOCAL-102.md) 筛选质检通话明细
- [LOCAL-103](local-logic/LOCAL-103.md) 查看原通话质检详情
- [LOCAL-104](local-logic/LOCAL-104.md) 导出质检明细
- [LOCAL-105](local-logic/LOCAL-105.md) 提交对话标签检核
- [LOCAL-106](local-logic/LOCAL-106.md) 提交本人通话质检申诉
- [LOCAL-107](local-logic/LOCAL-107.md) 查询质检申诉列表
- [LOCAL-108](local-logic/LOCAL-108.md) 审批已提交审核回复的质检申诉
- [LOCAL-113](local-logic/LOCAL-113.md) 后台按截止时点提交结束通话
- [LOCAL-114](local-logic/LOCAL-114.md) 处理智能质检返回结果
- [LOCAL-120](local-logic/LOCAL-120.md) 查询外部接入应用
- [LOCAL-121](local-logic/LOCAL-121.md) 查看外部接入应用详情
- [LOCAL-122](local-logic/LOCAL-122.md) 删除外部接入应用
- [LOCAL-123](local-logic/LOCAL-123.md) 保存AI业务场景及准确任务关联
- [LOCAL-124](local-logic/LOCAL-124.md) 查看外呼任务的三个页签
- [LOCAL-135](local-logic/LOCAL-135.md) 提交质检申诉审核回复
- [LOCAL-136](local-logic/LOCAL-136.md) 重新提交已完成申诉审核
- [LOCAL-137](local-logic/LOCAL-137.md) 查询外呼敏感词库
- [LOCAL-138](local-logic/LOCAL-138.md) 新增外呼敏感词
- [LOCAL-139](local-logic/LOCAL-139.md) 修改外呼敏感词
- [LOCAL-140](local-logic/LOCAL-140.md) 删除外呼敏感词
- [LOCAL-141](local-logic/LOCAL-141.md) 查询客户问句
- [LOCAL-142](local-logic/LOCAL-142.md) 新增客户问句
- [LOCAL-143](local-logic/LOCAL-143.md) 修改客户问句
- [LOCAL-144](local-logic/LOCAL-144.md) 删除客户问句
- [LOCAL-145](local-logic/LOCAL-145.md) 查看质检申诉详情
- [LOCAL-150](local-logic/LOCAL-150.md) 保存线索智能评级规则
- [LOCAL-151](local-logic/LOCAL-151.md) 发起回访后线索异步评级
- [LOCAL-152](local-logic/LOCAL-152.md) 结算并回填线索智能评级
- [LOCAL-153](local-logic/LOCAL-153.md) 查看线索导入字段
- [LOCAL-154](local-logic/LOCAL-154.md) 查询同线索任务回访历史
- [LOCAL-155](local-logic/LOCAL-155.md) 查询培育任务AI画像标签
- [LOCAL-156](local-logic/LOCAL-156.md) 查看当前线索实时预评级
- [LOCAL-157](local-logic/LOCAL-157.md) 查看客户档案培育历程
- [LOCAL-165](local-logic/LOCAL-165.md) 保存分配规则草稿
- [LOCAL-166](local-logic/LOCAL-166.md) 保存培育策略草稿
- [LOCAL-167](local-logic/LOCAL-167.md) 保存下发模板草稿
- [LOCAL-168](local-logic/LOCAL-168.md) 新建预外呼任务时保存客户提示音
- [LOCAL-169](local-logic/LOCAL-169.md) 编辑预外呼任务时保存客户提示音
- [LOCAL-176](local-logic/LOCAL-176.md) 查看固定归属的授权菜单
- [LOCAL-173](local-logic/LOCAL-173.md) 查询当前任务推荐话术
- [LOCAL-175](local-logic/LOCAL-175.md) 查询赛马排序后的外部门店候选
- [LOCAL-172](local-logic/LOCAL-172.md) 保存分类场景应用关联
- [LOCAL-171](local-logic/LOCAL-171.md) 登记外部依赖应用场景
- [LOCAL-170](local-logic/LOCAL-170.md) 保存填写联动规则
- [LOCAL-174](local-logic/LOCAL-174.md) 保存分配规则赛马配置
- [LOCAL-177](local-logic/LOCAL-177.md) 查看填单审核记录
- [LOCAL-178](local-logic/LOCAL-178.md) 通过填单审核
- [LOCAL-179](local-logic/LOCAL-179.md) 驳回填单审核
- [LOCAL-180](local-logic/LOCAL-180.md) 删除已下载的导入失败日志
- [LOCAL-181](local-logic/LOCAL-181.md) 保存分配规则业务编码
- [LOCAL-CURRENT-001](local-logic/LOCAL-CURRENT-001.md) 登录并打开角色入口
- [LOCAL-CURRENT-002](local-logic/LOCAL-CURRENT-002.md) 维护品牌档案
- [LOCAL-CURRENT-003](local-logic/LOCAL-CURRENT-003.md) 维护租户资料与启停
- [LOCAL-CURRENT-004](local-logic/LOCAL-CURRENT-004.md) 管理租户成员及账号状态
- [LOCAL-CURRENT-005](local-logic/LOCAL-CURRENT-005.md) 维护工作时间和月度排班
- [LOCAL-CURRENT-006](local-logic/LOCAL-CURRENT-006.md) 配置或查看坐席接收量
- [LOCAL-CURRENT-007](local-logic/LOCAL-CURRENT-007.md) 查看本人坐席事件记录
- [LOCAL-CURRENT-008](local-logic/LOCAL-CURRENT-008.md) 按五队列查看本人的培育任务
- [LOCAL-CURRENT-009](local-logic/LOCAL-CURRENT-009.md) 查询及查看客户档案
- [LOCAL-CURRENT-010](local-logic/LOCAL-CURRENT-010.md) 维护 AI 外呼任务及任务内名单
- [LOCAL-CURRENT-011](local-logic/LOCAL-CURRENT-011.md) 维护 AI 中台标签与供应商映射
- [LOCAL-CURRENT-012](local-logic/LOCAL-CURRENT-012.md) 查看与维护 AI 外呼黑名单
- [LOCAL-CURRENT-013](local-logic/LOCAL-CURRENT-013.md) 查询 AI 服务及用量
- [LOCAL-CURRENT-014](local-logic/LOCAL-CURRENT-014.md) 核对 AI 充值记录
- [LOCAL-CURRENT-015](local-logic/LOCAL-CURRENT-015.md) 查询 AI 计费统计
- [LOCAL-CURRENT-016](local-logic/LOCAL-CURRENT-016.md) 维护预外呼任务与名单
- [LOCAL-CURRENT-017](local-logic/LOCAL-CURRENT-017.md) 查询 AI 原始通话记录
- [LOCAL-CURRENT-018](local-logic/LOCAL-CURRENT-018.md) 查询云外呼话单
- [LOCAL-CURRENT-019](local-logic/LOCAL-CURRENT-019.md) 查询 AI 线索回访记录
- [LOCAL-CURRENT-020](local-logic/LOCAL-CURRENT-020.md) 维护技能和适用级别
- [LOCAL-CURRENT-021](local-logic/LOCAL-CURRENT-021.md) 维护外呼组及坐席成员
- [LOCAL-CURRENT-022](local-logic/LOCAL-CURRENT-022.md) 维护队列及等待策略
- [LOCAL-CURRENT-023](local-logic/LOCAL-CURRENT-023.md) 查询坐席配置变更记录
- [LOCAL-CURRENT-024](local-logic/LOCAL-CURRENT-024.md) 维护话务号码
- [LOCAL-CURRENT-025](local-logic/LOCAL-CURRENT-025.md) 维护号码池
- [LOCAL-CURRENT-026](local-logic/LOCAL-CURRENT-026.md) 维护坐席分机
- [LOCAL-CURRENT-027](local-logic/LOCAL-CURRENT-027.md) 维护话务时间条件
- [LOCAL-CURRENT-028](local-logic/LOCAL-CURRENT-028.md) 查看培育任务报表及下发回执
- [LOCAL-CURRENT-029](local-logic/LOCAL-CURRENT-029.md) 查看坐席报表
- [LOCAL-CURRENT-030](local-logic/LOCAL-CURRENT-030.md) 查看业务报表及规则对比
- [LOCAL-CURRENT-031](local-logic/LOCAL-CURRENT-031.md) 查询 AI 通话统计
- [LOCAL-CURRENT-032](local-logic/LOCAL-CURRENT-032.md) 查询云呼叫报表
- [LOCAL-CURRENT-033](local-logic/LOCAL-CURRENT-033.md) 维护云呼叫账号与授权租户
- [LOCAL-CURRENT-034](local-logic/LOCAL-CURRENT-034.md) 核对操作审计日志
- [LOCAL-CURRENT-035](local-logic/LOCAL-CURRENT-035.md) 核对外部事件及通话关联
- [LOCAL-CURRENT-036](local-logic/LOCAL-CURRENT-036.md) 浏览原型评审资料
- [LOCAL-CURRENT-037](local-logic/LOCAL-CURRENT-037.md) 按字段及渠道配置下发取值方式
- [LOCAL-CURRENT-038](local-logic/LOCAL-CURRENT-038.md) 设置分类的末次回访摘要字段
- [LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md) 按已保存回访绑定查阅末次摘要

## 字段与完整性

[字段定义](field-specs.md) · [逐项覆盖核对](completeness-matrix.md)
