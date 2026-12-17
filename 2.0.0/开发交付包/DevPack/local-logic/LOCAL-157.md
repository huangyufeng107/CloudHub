# LOCAL-157 查看客户档案培育历程

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [查看客户档案培育历程 · FUNC\-157](../features/FUNC-157.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-157

触发：从客户档案查看培育历程

## 前置条件

- 有权业务人员
- 在本系统授权内只读查询已保存记录；不对外请求，不替代真实供应商验收。

## 必须遵守的全局规则

- [GR-CUSTOMER](../global-logic.md#GR-CUSTOMER)

## 输入与输出

输入：

输出：[FIELD-201](../field-specs.md#FIELD-201)、[FIELD-202](../field-specs.md#FIELD-202)、[FIELD-203](../field-specs.md#FIELD-203)、[FIELD-204](../field-specs.md#FIELD-204)、[FIELD-205](../field-specs.md#FIELD-205)

## 处理步骤

### LOCAL-157-R20-S01

客户档案按授权租户、企业账号及规范化完整手机号归集；同号多条正式受理业务或培育任务仍为一份档案，任务各自展示，不因共享号码跨租户合并。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S02

每个培育任务独立展示任务编号、创建时间、状态、已保存回访轮次／记录数及下发状态；展开查询本任务每条已保存回访的轮次、方式、时间、办理人和当时填写字段。任务按创建时间倒序，回访按实际保存时间倒序。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S03

跨租户、无权任务与无可靠业务关系的记录均不展示；切换客户或租户重新授权。客户同号归集不改变坐席同线索身份校验，也不能作为其他工作台画像归属依据。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S04

有可靠客户资料或本系统正式受理业务方可建档；孤立话单及旧演示历史不生成客户档案，不增加旧历史入口，不因此删除原通话模块或现有业务记录。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S05

在当前客户全部有权培育任务的正式保存回访中，按实际保存时间选唯一末次。回访摘要展示来源分类、任务 ID 及轮次。人工／预外呼回访的四项为原回访时间、意向、意向车系及意向门店。AI 外呼摘要按同次 AI 通话资料展示。只有日期的历史记录按北京时间自然日范围与其他记录比较。并列、时间区间重叠、时间不可用或有权资料部分缺失且无法唯一确认时显示待核对。没有正式回访显示尚未回访；唯一回访未保存时间时仍可显示其已保存字段和时间未记录。 末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。按授权租户、原任务、原轮次和该次 AI 通话标识或可核对的等价关联键，唯一定位已保存的 AI 结果和话单。预外呼转 AI 时使用已确认关联的 AI 通话。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。单项缺值显示未记录，关联冲突或无法唯一核对时显示待核对。末次选择沿正式回访保存时间。查档案读取已保存的小结，关联键、状态值域和正式字段映射由生产联调核验。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S06

按原任务、原轮次及回访身份识别保存记录；同一轮中多次有效记录算一轮，逐条可读；缺轮次时提示未记录，不猜造轮次。草稿、通话及未发生回访不计已保存回访。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S07

每个培育任务显示绑定的分配规则和版本，展开显示当次保存的回访字段。摘要字段读取本次回访保存的分类、字段 ID／保存键及当时填值。意向等级复用字典选项快照；车系读取原分类绑定的值；门店优先读取同任务同轮同字段的回访门店快照，多选显示每家。该分类没有摘要来源显示该分类未配置；本次字段无值显示未记录；字段绑定不可核对显示待核对。旧回访按可核对的意向快照和既有稳定字段兼容。分类后来改绑只用于新表单，旧回访保留当时的来源。后续下发确认门店在下发记录展示。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S08

在同任务下展示原轮实际选店或后续补充确认、绑定模板版本、实际提交及证据粒度。仅有应用级受理时展示该应用受理。多个原生线索的门店归属依据不足时单列待核，不借用他人或前轮的记录。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S09

在当前客户全部有权培育任务的正式保存回访中，按实际保存时间选唯一末次。回访摘要展示来源分类、任务 ID 及轮次。人工／预外呼回访的四项为原回访时间、意向、意向车系及意向门店。AI 外呼摘要按同次 AI 通话资料展示。只有日期的历史记录按北京时间自然日范围与其他记录比较。并列、时间区间重叠、时间不可用或有权资料部分缺失且无法唯一确认时显示待核对。没有正式回访显示尚未回访；唯一回访未保存时间时仍可显示其已保存字段和时间未记录。 末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。按授权租户、原任务、原轮次和该次 AI 通话标识或可核对的等价关联键，唯一定位已保存的 AI 结果和话单。预外呼转 AI 时使用已确认关联的 AI 通话。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。单项缺值显示未记录，关联冲突或无法唯一核对时显示待核对。末次选择沿正式回访保存时间。查档案读取已保存的小结，关联键、状态值域和正式字段映射由生产联调核验。 摘要字段读取本次回访保存的分类、字段 ID／保存键及当时填值。意向等级复用字典选项快照；车系读取原分类绑定的值；门店优先读取同任务同轮同字段的回访门店快照，多选显示每家。该分类没有摘要来源显示该分类未配置；本次字段无值显示未记录；字段绑定不可核对显示待核对。旧回访按可核对的意向快照和既有稳定字段兼容。分类后来改绑只用于新表单，旧回访保留当时的来源。后续下发确认门店在下发记录展示。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

### LOCAL-157-R20-S10

末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。按授权租户、原任务、原轮次和该次 AI 通话标识或可核对的等价关联键，唯一定位已保存的 AI 结果和话单。预外呼转 AI 时使用已确认关联的 AI 通话。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。单项缺值显示未记录，关联冲突或无法唯一核对时显示待核对。末次选择沿正式回访保存时间。查档案读取已保存的小结，关联键、状态值域和正式字段映射由生产联调核验。

读取：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205；写入：无

规则：GR-CUSTOMER

## 分支与异常

### LOCAL-157-R20-B01

条件：该业务操作出现以下边界情形。

结果：AC-457 跨租户、无权任务与无可靠业务关系的记录均不展示；切换客户或租户重新授权。客户同号归集不改变坐席同线索身份校验，也不能作为其他工作台画像归属依据。

涉及字段：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205

验证：CHECK-AC-455-CUSTOMER, CHECK-AC-456-CUSTOMER, CHECK-AC-457-CUSTOMER, CHECK-AC-554-CUSTOMER, CHECK-AC-555-CUSTOMER, CHECK-AC-556-CUSTOMER, CHECK-AC-557-CUSTOMER, CHECK-AC-558-CUSTOMER

### LOCAL-157-R20-B02

条件：该业务操作出现以下边界情形。

结果：AC-554 有可靠客户资料或本系统正式受理业务方可建档；孤立话单及旧演示历史不生成客户档案，不增加旧历史入口，不因此删除原通话模块或现有业务记录。

涉及字段：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205

验证：CHECK-AC-455-CUSTOMER, CHECK-AC-456-CUSTOMER, CHECK-AC-457-CUSTOMER, CHECK-AC-554-CUSTOMER, CHECK-AC-555-CUSTOMER, CHECK-AC-556-CUSTOMER, CHECK-AC-557-CUSTOMER, CHECK-AC-558-CUSTOMER

### LOCAL-157-R20-B03

条件：该业务操作出现以下边界情形。

结果：AC-555 在当前客户全部有权培育任务的正式保存回访中，按实际保存时间选唯一末次。时间、意向、意向车系、意向门店均从此条回访读取并展示来源分类、任务 ID 及轮次。只有日期的历史记录按北京时间自然日范围与其他记录比较。并列、时间区间重叠、时间不可用或有权资料部分缺失且无法唯一确认时显示待核对。没有正式回访显示尚未回访；唯一回访未保存时间时仍可显示其已保存字段和时间未记录。

涉及字段：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205

验证：CHECK-AC-455-CUSTOMER, CHECK-AC-456-CUSTOMER, CHECK-AC-457-CUSTOMER, CHECK-AC-554-CUSTOMER, CHECK-AC-555-CUSTOMER, CHECK-AC-556-CUSTOMER, CHECK-AC-557-CUSTOMER, CHECK-AC-558-CUSTOMER

### LOCAL-157-R20-B04

条件：该业务操作出现以下边界情形。

结果：AC-556 按原任务、原轮次及回访身份识别保存记录；同一轮中多次有效记录算一轮，逐条可读；缺轮次时提示未记录，不猜造轮次。草稿、通话及未发生回访不计已保存回访。

涉及字段：FIELD-201, FIELD-202, FIELD-203, FIELD-204, FIELD-205

验证：CHECK-AC-455-CUSTOMER, CHECK-AC-456-CUSTOMER, CHECK-AC-457-CUSTOMER, CHECK-AC-554-CUSTOMER, CHECK-AC-555-CUSTOMER, CHECK-AC-556-CUSTOMER, CHECK-AC-557-CUSTOMER, CHECK-AC-558-CUSTOMER

## 完成后的状态

- 按授权查询客户各原任务的培育历程，按同轮回访和原提交证据显示门店、办理及回执状态。
- 按授权查询客户各原任务的培育历程，按同轮回访和原提交证据显示门店、办理及回执状态。 在当前客户全部有权培育任务的正式保存回访中，按实际保存时间选唯一末次。时间、意向、意向车系、意向门店均从此条回访读取并展示来源分类、任务 ID 及轮次。只有日期的历史记录按北京时间自然日范围与其他记录比较。并列、时间区间重叠、时间不可用或有权资料部分缺失且无法唯一确认时显示待核对。没有正式回访显示尚未回访；唯一回访未保存时间时仍可显示其已保存字段和时间未记录。 摘要字段读取本次回访保存的分类、字段 ID／保存键及当时填值。意向等级复用字典选项快照；车系读取原分类绑定的值；门店优先读取同任务同轮同字段的回访门店快照，多选显示每家。该分类没有摘要来源显示该分类未配置；本次字段无值显示未记录；字段绑定不可核对显示待核对。旧回访按可核对的意向快照和既有稳定字段兼容。分类后来改绑只用于新表单，旧回访保留当时的来源。后续下发确认门店在下发记录展示。 末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。

## 字段定义

- [FIELD-201](../field-specs.md#FIELD-201)
- [FIELD-202](../field-specs.md#FIELD-202)
- [FIELD-203](../field-specs.md#FIELD-203)
- [FIELD-204](../field-specs.md#FIELD-204)
- [FIELD-205](../field-specs.md#FIELD-205)

## 来源与验证

来源条目：acceptance:AC-455, acceptance:AC-456, acceptance:AC-457, acceptance:AC-554, acceptance:AC-555, acceptance:AC-556, acceptance:AC-557, acceptance:AC-558, features:FUNC-157, features:FUNC-157/boundary/business_rules/0, features:FUNC-157/boundary/business_rules/1, features:FUNC-157/boundary/business_rules/2, features:FUNC-157/boundary/exception_paths/0, features:FUNC-157/boundary/exception_paths/1, features:FUNC-157/boundary/exception_paths/2, features:FUNC-157/boundary/exception_paths/3, pages:PAGE-2203, pages:PAGE-2203/fields/0, pages:PAGE-2203/fields/1, pages:PAGE-2203/fields/2, pages:PAGE-2203/fields/3, pages:PAGE-2203/fields/4, pages:PAGE-2203/source_specs/0/actions/0, scenarios:SC-147/alternate_flows/0, scenarios:SC-147/alternate_flows/0/steps/0, scenarios:SC-147/main_flow/0, scenarios:SC-147/main_flow/1, scenarios:SC-147/main_flow/2, scenarios:SC-147/main_flow/3, scenarios:SC-147/postconditions/0, scenarios:SC-147/preconditions/0, sequences:SEQ-147/messages/0, sequences:SEQ-147/messages/1, sequences:SEQ-147/messages/2, sequences:SEQ-147/messages/3, sequences:SEQ-147/messages/4, sequences:SEQ-147/messages/5, sequences:SEQ-147/messages/6, sequences:SEQ-147/messages/7, sequences:SEQ-147/messages/8, features:FUNC-157/boundary/business_rules/3, features:FUNC-157/boundary/business_rules/4

验证：CHECK-AC-455-CUSTOMER, CHECK-AC-456-CUSTOMER, CHECK-AC-457-CUSTOMER, CHECK-AC-554-CUSTOMER, CHECK-AC-555-CUSTOMER, CHECK-AC-556-CUSTOMER, CHECK-AC-557-CUSTOMER, CHECK-AC-558-CUSTOMER

## 实施任务

未声明；请结合范围说明核对。
