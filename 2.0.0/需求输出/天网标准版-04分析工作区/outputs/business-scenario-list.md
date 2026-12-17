# 业务场景清单

> 项目：智能培育系统  
> 生成时间：2026-11-18T13:56:18+08:00  
> 本文档由结构化事实源自动汇编。

## 本轮范围调整

- 智能培育系统的首个接入场景是外部天网线索。智能培育系统提供来件接收接口，并按清洗节点主动查询外部历史。
- SC-035 至 SC-037 分别承载智能体关联、坐席发起智能填单和通话记录生成后的自动分析。
- SC-038 租户管理员审核退出本期，SC-039 坐席指派保留。SC-091、SC-092 与 SC-093 沿用原排除范围。
- SC-041 新增超管企微接入配置，维护应用名称、AppID、AppSecret、应用描述、可用品牌和租户。
- SC-042 新增接收外部系统推送的智能预测数据，由智能培育系统后台接收。

| ID | 业务场景 | 优先级 | 范围 | 状态 | 用户故事 | UI 承载 |
|---|---|---|---|---|---|---|
| SC-001 | 进入智能培育系统并定位业务入口 | P1 | in_scope | review_ready | US-001 | required |
| SC-002 | 从天网来件追溯办理结果 | P0 | in_scope | review_ready | US-002 | required |
| SC-003 | 在本租户访问业务数据 | P0 | in_scope | review_ready | US-003 | required |
| SC-004 | 切换至目标租户核对数据 | P1 | in_scope | review_ready | US-004 | required |
| SC-005 | 配置内部账号的有效作业能力 | P0 | in_scope | review_ready | US-005 | required |
| SC-006 | 建立内部账号和坐席的有效绑定 | P0 | in_scope | review_ready | US-006 | required |
| SC-007 | 维护坐席选填的关联企微账号 | P0 | in_scope | review_ready | US-007 | required |
| SC-008 | 为天网接入配置分类和导入字段 | P0 | in_scope | review_ready | US-008 | required |
| SC-009 | 接收天网来件并复用同次处理状态 | P0 | in_scope | review_ready | US-009 | not_required |
| SC-010 | 编排天网来件的清洗与关联节点 | P0 | in_scope | review_ready | US-010 | required |
| SC-011 | 核对天网来件的串行清洗及培育模板匹配 | P0 | in_scope | review_ready | US-011、US-012 | required |
| SC-021 | 配置培育模板及承接动作 | P0 | in_scope | review_ready | US-031 | required |
| SC-022 | 创建培育任务或接续在途任务 | P0 | in_scope | review_ready | US-032 | not_required |
| SC-023 | 按事件判定并推进本次培育 | P0 | in_scope | review_ready | US-033 | not_required |
| SC-024 | 显式结束当前培育任务 | P0 | in_scope | review_ready | US-034 | not_required |
| SC-025 | 执行 AI 外呼轮次 | P0 | in_scope | review_ready | US-035 | not_required |
| SC-026 | 接听并承接预外呼轮次 | P0 | in_scope | review_ready | US-035 | required |
| SC-027 | 为人工外呼自动选择承接坐席 | P0 | in_scope | review_ready | US-036 | not_required |
| SC-028 | 执行人工外呼轮次 | P0 | in_scope | review_ready | US-035 | required |
| SC-029 | 提交或核对本次回访与对应话单 | P0 | in_scope | review_ready | US-037 | required |
| SC-030 | 确定企微培育本轮的承接路径 | P0 | in_scope | review_ready | US-038 | not_required |
| SC-031 | 核对企微好友关系并处理查询异常 | P0 | in_scope | review_ready | US-039 | required |
| SC-032 | 整理并推送企微移交包 | P0 | in_scope | review_ready | US-040 | not_required |
| SC-033 | 接收企微回包并按完成结果推进 | P0 | in_scope | review_ready | US-041 | not_required |
| SC-034 | 接收超七天企微跟进异常提醒 | P1 | in_scope | review_ready | US-042 | required |
| SC-035 | 按能力配置智能体关联 | P1 | in_scope | review_ready | US-069 | required |
| SC-036 | 通话接通后在培育任务办理智能填单 | P1 | in_scope | review_ready | US-070 | required |
| SC-037 | 培育任务生成通话记录后自动分析 | P1 | in_scope | review_ready | US-071 | required |
| SC-038 | 审核本租户的待审核事项 | — | out_of_scope | review_ready | US-072 | not_required |
| SC-039 | 为本租户待分配轮次指定坐席 | P0 | in_scope | review_ready | US-038、US-073 | required |
| SC-040 | 在未开展培育时发起直接下发 | P0 | in_scope | review_ready | US-034、US-063、US-065、US-066 | not_required |
| SC-041 | 在应用接入配置企微应用 | P0 | in_scope | review_ready | US-074 | required |
| SC-042 | 接收外部系统推送的智能预测数据 | P1 | in_scope | review_ready | US-075 | not_required |
| SC-061 | 配置并引用下发模板 | P0 | in_scope | review_ready | US-061 | required |
| SC-062 | 按结束轮事实判定培育后下发 | P0 | in_scope | review_ready | US-062 | not_required |
| SC-063 | 向同品牌租户发起本系统移交 | P0 | in_scope | review_ready | US-063 | not_required |
| SC-064 | 接收本系统移交并建立本租户任务 | P0 | in_scope | review_ready | US-064 | required |
| SC-065 | 交接至外部系统并核对受理结果 | P0 | in_scope | review_ready | US-065 | required |
| SC-066 | 按下发模板生成交接包 | P0 | in_scope | review_ready | US-066 | not_required |
| SC-067 | 从下发记录下载已生成交接包 | P0 | in_scope | review_ready | US-067 | required |
| SC-068 | 按授权租户和批次核对培育交接统计 | P1 | in_scope | review_ready | US-068 | required |
| SC-091 | 办理旧 DCC 留资未满专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-092 | 办理旧 DCC 三无忧专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-093 | 管理 e3splus 和企微独立登录账号 | — | out_of_scope | review_ready | US-007 | not_required |

## 汇总

- 场景总数：44
- 本期场景：40
- 非本期场景：4
