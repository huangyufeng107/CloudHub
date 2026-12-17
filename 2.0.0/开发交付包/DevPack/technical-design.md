# 技术方案

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

本次交付为产品说明。开发人员应先阅读 [开发补充清单](developer-supplement.md)，补齐当前范围的工程方案，再通过开发开工门禁。允许先进行脚手架搭建和技术验证。

## 方案说明

未填写

## 工程约束

目标类型：None

技术栈：
- 未填写

未填写

编码规则：
- 未填写

测试策略：
- 未填写

其他约束：
- 未填写

## 模块与复用

## 接口与能力依据

## 数据变更

- 未填写

## 权限

- 未填写

## 异常与一致性

- 未填写

## 非功能要求

- 未填写

## 迁移与回退

需要迁移：None

未填写

## 未决项处置

- ISSUE-001 / resolved：用户确认智能填单和智能分析均纳入，系统设置新增智能体关联。SRC-037 更新工作台入口为坐席指派，并在「应用接入」增加企微接入配置。 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-001
- ISSUE-002 / deferred：用户确认仅在智能培育系统 2.0.0 演示原型基线保留模拟。真实接口合同和联调继续待核，按原待核事项及下一步处理。 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-002
- ISSUE-003 / deferred：按 r21 冻结需求核对生产 AI 回包、同次话单关联及重复或乱序回包。AI 正式结果办理独立于坐席填写联动。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-003
- ISSUE-004 / deferred：用户确认仅在智能培育系统 2.0.0 演示原型基线保留模拟。真实接口合同和联调继续待核，按原待核事项及下一步处理。 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-004
- ISSUE-005 / deferred：用户确认仅在智能培育系统 2.0.0 演示原型基线保留模拟。真实接口合同和联调继续待核，按原待核事项及下一步处理。 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-005
- ISSUE-006 / resolved：主管即租户管理员，在本租户范围指派坐席。人工待分配和企微指定／改派的办理角色已统一。 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-006
- ISSUE-007 / deferred：智能培育系统原型交付入口与历史运行证据 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-007
- ISSUE-008 / resolved：智能填单、通话分析分别配置独立智能体 ID，由租户管理员或超管按租户权限维护。培育任务生成通话记录后自动分析，输入包括当前培育任务的通话记录，以及按客户手机号在任务所属租户匹配到的历史通话标签、小结和填单信息。 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-008
- ISSUE-009 / resolved：用户确认租户管理员只需指派，审核退出本期。按原人工外呼和企微培育分支直接指派合格坐席。另确认新增企微接入配置，接入细节归 ISSUE-004。 本期企微待指定、待改派在管理员工作台「培育分配」办理，按原轮和原分支续办。 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-009
- ISSUE-010 / deferred：用户确认仅在智能培育系统 2.0.0 演示原型基线保留模拟。真实接口合同和联调继续待核，按原待核事项及下一步处理。 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-010
- ISSUE-011 / deferred：用户确认仅在智能培育系统 2.0.0 演示原型基线保留模拟。真实接口合同和联调继续待核，按原待核事项及下一步处理。 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-011
- ISSUE-012 / deferred：门店目录、编码与实际接收范围核验 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-012
- ISSUE-013 / deferred：本租户外呼任务目录、归属和可用性证据 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-013
- ISSUE-014 / deferred：自动下发的执行参数与历史兼容 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-014
- ISSUE-015 / deferred：外部预评分实际查询合同和评级口径 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-015
- ISSUE-016 / deferred：外部下发系统从接入应用读取目标目录 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-016
- ISSUE-017 / deferred：智能质检 Agent 合同与生产定时调度 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-017
- ISSUE-019 / deferred：r10质检后台评分依据、生产合同及词库写权限差异复核 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-019
- ISSUE-020 / deferred：客户提示音：清空与目标租户实测转开发验收 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-020
- ISSUE-021 / deferred：智能评级沿用存量能力，不新增返回合同 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-021
- ISSUE-022 / deferred：AI 画像沿用现有标签来源与归属 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-022
- ISSUE-023 / resolved：总部常规内部下发按本轮已确认的意向门店编码唯一匹配同品牌可接收门店租户。单发锁定匹配目标；多发保留匹配目标并按原授权、数量和去重规则选额外接收方。未匹配、不唯一或不可用时，先补录或核对，不发送；补录保留原回访及评级。门店仍只可单发同品牌总部。 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-023
- ISSUE-024 / deferred：运行台账任务结论待取得 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-024
- ISSUE-025 / deferred：优秀话术复用现有智能体 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-025
- ISSUE-026 / deferred：品牌门店复用已实现查询 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-026
- ISSUE-027 / deferred：现有企微应用通讯录能力待联调 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-027
- ISSUE-028 / deferred：同一外部应用接收多个门店编码的传输和回执粒度 继续保留真实接口或正式验收缺口，按原问题证据核验。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-028
- ISSUE-029 / resolved：门店租户回总部方向与多选门店的兼容 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-029
- ISSUE-030 / resolved：同号多条原生线索与本轮多家实选门店的归属 沿用 r19 已记录的产品处置。；依据 documentation/input/consolidated-reviewed-facts.json#ISSUE-030

## 开放问题

- **Q-EXTERNAL-PRODUCT-EVIDENCE**（阻塞）：真实外呼、AI 结果和接收凭据沿 r21 冻结议题核对正式字段、原轮关联键、受理粒度及异常回包。

## 评审说明

- 按当前 2.0.0 原型与 r22 冻结需求整理全量产品规格。
- 本次调整 AI 外呼新增意向及低质下发规则的可选条件。已绑定历史模板按保存的原版本和同轮事实办理。
- AI 回传事实及接收方的生产合同按 r22 接口核验边界和相关待核事项追溯。
