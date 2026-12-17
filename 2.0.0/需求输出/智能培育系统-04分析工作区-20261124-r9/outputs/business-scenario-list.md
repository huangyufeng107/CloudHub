# 业务场景清单

> 项目：智能培育系统  
> 生成时间：2026-11-24T07:12:32+08:00  
> 本文档由结构化事实源自动汇编。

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
| SC-010 | 按二级分类配置来件清洗与培育策略 | P0 | in_scope | review_ready | US-010 | required |
| SC-011 | 按在途与固定窗口清洗天网来件 | P0 | in_scope | review_ready | US-011、US-012 | required |
| SC-021 | 配置树形培育模板和各级兜底 | P0 | in_scope | review_ready | US-031 | required |
| SC-022 | 创建培育任务或接续在途任务 | P0 | in_scope | review_ready | US-032 | not_required |
| SC-023 | 按当前策略的直属后续组推进任务 | P0 | in_scope | review_ready | US-033 | not_required |
| SC-024 | 记录培育任务的结束原因 | P0 | in_scope | review_ready | US-034 | not_required |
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
| SC-040 | 接入直发按策略对象和意向门店办理 | P0 | in_scope | review_ready | US-034、US-063、US-065、US-066 | not_required |
| SC-041 | 在应用接入配置企微应用 | P0 | in_scope | review_ready | US-074 | required |
| SC-042 | 接收外部系统推送的智能预测数据 | P1 | in_scope | review_ready | US-075 | not_required |
| SC-061 | 配置并引用下发模板 | P0 | in_scope | review_ready | US-061、US-092 | required |
| SC-062 | 每轮先判下发并按审核开关办理 | P0 | in_scope | review_ready | US-062、US-061 | not_required |
| SC-063 | 向同品牌租户逐目标移交 | P0 | in_scope | review_ready | US-063、US-064 | not_required |
| SC-064 | 接收本系统移交并建立本租户任务 | P0 | in_scope | review_ready | US-064 | required |
| SC-065 | 交接至外部系统并核对受理结果 | P0 | in_scope | review_ready | US-065、US-061、US-034 | required |
| SC-066 | 按下发模板生成交接包 | P0 | in_scope | review_ready | US-066 | not_required |
| SC-067 | 从下发记录下载已生成交接包 | P0 | in_scope | review_ready | US-067 | required |
| SC-068 | 按授权租户和批次核对培育交接统计 | P1 | in_scope | review_ready | US-068 | required |
| SC-071 | 手动维护独立坐席评分 | P0 | in_scope | review_ready | US-076 | required |
| SC-072 | 按指定分配规则办理转冷线索 | P0 | in_scope | review_ready | US-077 | required |
| SC-073 | 选择接入层或父策略试跑并核对去向 | — | out_of_scope | review_ready | US-078 | not_required |
| SC-074 | 由负责坐席确认符合条件的下发 | P0 | in_scope | review_ready | US-079、US-061、US-063、US-034 | required |
| SC-091 | 办理旧 DCC 留资未满专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-092 | 办理旧 DCC 三无忧专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-093 | 管理 e3splus 和企微独立登录账号 | — | out_of_scope | review_ready | US-007 | not_required |
| SC-094 | 按类别配置应用接入及外部身份 | P1 | in_scope | review_ready | US-080 | required |
| SC-095 | 配置并查询外部预评级以判断培育策略 | P1 | in_scope | review_ready | US-081 | required |
| SC-096 | 文件导入批次按选定规则进入培育模板 | P0 | in_scope | review_ready | US-082 | required |
| SC-097 | 在导入批次按流水核对明确的失败事件 | P1 | in_scope | review_ready | US-002 | required |
| SC-098 | 按生命周期维护培育业务配置 | P0 | in_scope | review_ready | US-090 | required |
| SC-099 | 自动识别文件表头并预览 | P0 | in_scope | review_ready | US-091 | required |
| SC-100 | 由负责坐席提交下发审批 | P0 | in_scope | review_ready | US-093 | required |
| SC-101 | 本租户管理员审核下发申请 | P0 | in_scope | review_ready | US-094 | required |
| SC-104 | 查询与维护本品牌基础数据字典 | P1 | in_scope | review_ready | US-084 | required |
| SC-105 | 从独立入口查看并引用原取数接口字典 | P1 | in_scope | review_ready | US-085 | required |
| SC-106 | 查看本人执行队列并衔接原会话 | P1 | in_scope | review_ready | US-083 | required |
| SC-110 | 按当前租户和本人授权查看并导出质检看板 | P1 | in_scope | review_ready | US-100、US-102 | required |
| SC-111 | 查询通话质检明细并检核标签 | P1 | in_scope | review_ready | US-101、US-103 | required |
| SC-112 | 坐席对本人通话质检扣分项提交申诉 | P1 | in_scope | review_ready | US-104 | required |
| SC-113 | 本租户管理员逐项审核坐席申诉 | P1 | in_scope | review_ready | US-105 | required |
| SC-114 | 查询并新建或编辑三级质检模型 | P1 | in_scope | review_ready | US-106 | required |
| SC-115 | 确认替换当前租户的启用质检模型 | P1 | in_scope | review_ready | US-107 | required |
| SC-116 | 定时批量提交有归属的结束通话并归档质检回包 | P1 | in_scope | review_ready | US-108 | required |
| SC-117 | 查询质检执行批次并重试失败通话 | P1 | in_scope | review_ready | US-109 | required |

## 汇总

- 场景总数：67
- 本期场景：62
- 非本期场景：5
