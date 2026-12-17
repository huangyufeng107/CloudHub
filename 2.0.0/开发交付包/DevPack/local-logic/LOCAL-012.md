# LOCAL-012 按节点串行清洗并匹配来件

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局逻辑](../global-logic.md)

- [按节点串行清洗并匹配来件 · FUNC\-012](../features/FUNC-012.md)

## 职责与触发

所属工程模块：开发接手后确定

功能：FUNC-012

触发：已接收的来件按其明确指定的分配规则及记录版本进入清洗。

## 前置条件

- 智能培育系统
- 智能培育系统执行节点并按需调用已接入的外部历史 API-002。外部服务提供查询结果，未接入由智能培育系统判断。

## 必须遵守的全局规则

- [GR-INTAKE](../global-logic.md#GR-INTAKE)

## 输入与输出

输入：

输出：

## 处理步骤

### LOCAL-012-STEP-01

基础校验通过后唯一命中同源在途则接续原任务，与异源开关无关。流入拟过滤前也先查同源；多笔同源命中待处理。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-012-STEP-02

没有同源且流入明确放行时，按本规则开关处理异源同号在途。开启时按同租户同品牌跨规则过滤，待下发仍在途。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-012-STEP-03

流入缺少影响结论的数据保留待处理。有足够数据得出明确结论时走配置去向。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-012-STEP-04

放行后按稳定规则 ID 查同号固定窗口。配置首条建任务时，窗口内后续来件记录到首笔任务，采用各自传入编码作为本地编码，无额外培育任务。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-012-STEP-05

窗口外按新窗口判断。评审原型中，首笔任务已下发之后落入原窗口的新增来件转待处理。

读取：无；写入：无

规则：GR-INTAKE

### LOCAL-012-STEP-06

保留的外部历史节点有已接入来源及适用查询值时按原接口查询。未接入由本地记录。未接入或查询失败时，保存动作为继续的进入后续清洗，其余按已配置去向办理并保留结果。

读取：无；写入：无

规则：GR-INTAKE

## 分支与异常

### LOCAL-012-BRANCH-01

条件：出现本项所述的异常、权限或判定问题

结果：AC-019 基础校验读取同一租户和二级分类的一套导入字段必填、格式和字典定义。各分配规则分别设置流入条件和处理去向。校验失败时保留原因。来件审核不进入本期。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

### LOCAL-012-BRANCH-02

条件：出现本项所述的异常、权限或判定问题

结果：AC-025 按租户和品牌先查同一来源应用及来源线索编号的在途任务并接续，与开关无关。在途过滤开关按入参指定规则独立配置，初始开启。开启时异源同号命中跨规则在途任务则仅记录并过滤；待下发也属于在途。关闭时异源同号继续当前规则的同号判断。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

### LOCAL-012-BRANCH-03

条件：出现本项所述的异常、权限或判定问题

结果：AC-026 进入同号判断时，仅使用同租户、品牌及当前分配规则稳定 ID 的窗口锚点。同一规则不同版本沿同一窗口身份，起点为该规则下首笔实际建任务的来件留资时间。支持 5、10、15、30、60、90、120 分钟及 1、3 天。窗口内按配置仅记录或允许独立来件建任务，达到边界按新窗口。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

### LOCAL-012-BRANCH-04

条件：出现本项所述的异常、权限或判定问题

结果：AC-027 流入不通过或被过滤的来件保留状态和原因。缺少影响判定的数据留待处理。无可用模板或节点未形成去向的来件保留清洗明细，按适用配置处理。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

### LOCAL-012-BRANCH-05

条件：出现本项所述的异常、权限或判定问题

结果：AC-029 本系统历史的命中、未命中、无历史和影响判定的数据缺失各按配置执行，轨迹记录所用证据和结果。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

### LOCAL-012-BRANCH-06

条件：出现本项所述的异常、权限或判定问题

结果：AC-030 分配节点需要外部历史且外部系统已接入时，由本系统主动调用外部接口读取。节点轨迹区分查到记录、查无记录、未接入和查询失败，各按对应配置处理。原型验收可模拟这四种结果。

涉及字段：无

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

## 完成后的状态

- 按来件指定规则的记录版本串行校验，判定流入及在途去向，并按规则独立固定同号窗口建立任务关联或返回处理结果。

## 字段定义

未声明；请结合范围说明核对。

## 来源与验证

来源条目：acceptance:AC-019, acceptance:AC-025, acceptance:AC-026, acceptance:AC-027, acceptance:AC-028, acceptance:AC-029, acceptance:AC-030, features:FUNC-012, features:FUNC-012/boundary/business_rules/0, features:FUNC-012/boundary/business_rules/1, features:FUNC-012/boundary/business_rules/2, features:FUNC-012/boundary/business_rules/3, features:FUNC-012/boundary/business_rules/4, features:FUNC-012/boundary/business_rules/5, features:FUNC-012/boundary/business_rules/6, features:FUNC-012/boundary/business_rules/7, features:FUNC-012/boundary/exception_paths/0, features:FUNC-012/boundary/exception_paths/1, features:FUNC-012/boundary/exception_paths/2, features:FUNC-012/boundary/exception_paths/3, features:FUNC-012/boundary/exception_paths/4, features:FUNC-012/boundary/exception_paths/5, scenarios:SC-011/alternate_flows/0, scenarios:SC-011/alternate_flows/0/steps/0, scenarios:SC-011/alternate_flows/1, scenarios:SC-011/alternate_flows/1/steps/0, scenarios:SC-011/alternate_flows/1/steps/1, scenarios:SC-011/alternate_flows/1/steps/2, scenarios:SC-011/alternate_flows/10, scenarios:SC-011/alternate_flows/10/steps/0, scenarios:SC-011/alternate_flows/11, scenarios:SC-011/alternate_flows/11/steps/0, scenarios:SC-011/alternate_flows/12, scenarios:SC-011/alternate_flows/12/steps/0, scenarios:SC-011/alternate_flows/13, scenarios:SC-011/alternate_flows/13/steps/0, scenarios:SC-011/alternate_flows/2, scenarios:SC-011/alternate_flows/2/steps/0, scenarios:SC-011/alternate_flows/3, scenarios:SC-011/alternate_flows/3/steps/0, scenarios:SC-011/alternate_flows/4, scenarios:SC-011/alternate_flows/4/steps/0, scenarios:SC-011/alternate_flows/5, scenarios:SC-011/alternate_flows/5/steps/0, scenarios:SC-011/alternate_flows/6, scenarios:SC-011/alternate_flows/6/steps/0, scenarios:SC-011/alternate_flows/7, scenarios:SC-011/alternate_flows/7/steps/0, scenarios:SC-011/alternate_flows/8, scenarios:SC-011/alternate_flows/8/steps/0, scenarios:SC-011/alternate_flows/9, scenarios:SC-011/alternate_flows/9/steps/0, scenarios:SC-011/main_flow/0, scenarios:SC-011/main_flow/1, scenarios:SC-011/main_flow/2, scenarios:SC-011/main_flow/3, scenarios:SC-011/main_flow/4, scenarios:SC-011/main_flow/5, scenarios:SC-011/postconditions/0, scenarios:SC-011/preconditions/0, sequences:SEQ-011/messages/0, sequences:SEQ-011/messages/1, sequences:SEQ-011/messages/10, sequences:SEQ-011/messages/11, sequences:SEQ-011/messages/12, sequences:SEQ-011/messages/13, sequences:SEQ-011/messages/14, sequences:SEQ-011/messages/15, sequences:SEQ-011/messages/16, sequences:SEQ-011/messages/17, sequences:SEQ-011/messages/18, sequences:SEQ-011/messages/19, sequences:SEQ-011/messages/2, sequences:SEQ-011/messages/20, sequences:SEQ-011/messages/21, sequences:SEQ-011/messages/22, sequences:SEQ-011/messages/23, sequences:SEQ-011/messages/24, sequences:SEQ-011/messages/3, sequences:SEQ-011/messages/4, sequences:SEQ-011/messages/5, sequences:SEQ-011/messages/6, sequences:SEQ-011/messages/7, sequences:SEQ-011/messages/8, sequences:SEQ-011/messages/9

验证：CHECK-AC-019-INTAKE, CHECK-AC-025-INTAKE, CHECK-AC-026-INTAKE, CHECK-AC-027-INTAKE, CHECK-AC-028-INTAKE, CHECK-AC-029-INTAKE, CHECK-AC-030-INTAKE

## 实施任务

未声明；请结合范围说明核对。
