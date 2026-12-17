# 业务场景清单

> 项目：智能培育系统  
> 生成时间：2026-12-09T15:47:02+08:00  
> 本文档由结构化事实源自动汇编。

| ID | 业务场景 | 优先级 | 范围 | 状态 | 用户故事 | UI 承载 |
|---|---|---|---|---|---|---|
| SC-001 | 进入智能培育系统并定位业务入口 | P1 | in_scope | review_ready | US-001 | required |
| SC-002 | 从天网来件追溯办理结果 | P0 | in_scope | review_ready | US-002 | required |
| SC-003 | 在本租户访问业务数据 | P0 | in_scope | review_ready | US-003 | required |
| SC-004 | 切换至目标租户核对数据 | P1 | in_scope | review_ready | US-004 | required |
| SC-005 | 配置内部账号的有效作业能力 | P0 | in_scope | review_ready | US-005 | required |
| SC-006 | 建立内部账号和坐席的有效绑定 | P0 | in_scope | review_ready | US-006 | required |
| SC-007 | 从企微通讯录选人关联平台账号 | P0 | in_scope | review_ready | US-007 | required |
| SC-008 | 配置当前有权二级分类的导入与填写字段 | P0 | in_scope | review_ready | US-008 | required |
| SC-009 | 接收外部来件并按指定分配规则转换字段 | P0 | in_scope | review_ready | US-009 | not_required |
| SC-010 | 按二级分类配置来件清洗与培育策略 | P0 | in_scope | review_ready | US-010 | required |
| SC-011 | 按在途与固定窗口清洗外部来件 | P0 | in_scope | review_ready | US-011、US-012、US-009 | required |
| SC-021 | 配置树形培育模板和各级兜底 | P0 | in_scope | review_ready | US-031、US-111、US-112、US-113 | required |
| SC-022 | 创建培育任务或接续在途任务 | P0 | in_scope | review_ready | US-032 | not_required |
| SC-023 | 按当前策略的直属后续组推进任务 | P0 | in_scope | review_ready | US-033、US-111、US-112、US-113 | not_required |
| SC-024 | 记录培育任务的结束原因 | P0 | in_scope | review_ready | US-034 | not_required |
| SC-025 | 执行 AI 外呼轮次 | P0 | in_scope | review_ready | US-035、US-111、US-112、US-113 | not_required |
| SC-026 | 接听并承接预外呼轮次 | P0 | in_scope | review_ready | US-035 | required |
| SC-027 | 为人工外呼自动选择承接坐席 | P0 | in_scope | review_ready | US-036 | not_required |
| SC-028 | 执行人工外呼轮次 | P0 | in_scope | review_ready | US-035 | required |
| SC-029 | 提交或核对本次回访与对应话单 | P0 | in_scope | review_ready | US-037 | required |
| SC-030 | 确定企微培育本轮的承接路径 | P0 | in_scope | review_ready | US-038 | not_required |
| SC-031 | 核对企微好友关系并处理查询异常 | P0 | in_scope | review_ready | US-039 | required |
| SC-032 | 整理并推送企微移交包 | P0 | in_scope | review_ready | US-040 | not_required |
| SC-033 | 接收企微回包并按完成结果推进 | P0 | in_scope | review_ready | US-041 | not_required |
| SC-034 | 接收超七天企微跟进异常提醒 | P1 | in_scope | review_ready | US-042 | required |
| SC-035 | 直接配置百炼应用并保存智能体关联 | P1 | in_scope | review_ready | US-069、US-080 | required |
| SC-036 | 通话接通后在培育任务办理智能填单 | P1 | in_scope | review_ready | US-070 | required |
| SC-037 | 培育任务生成通话记录后自动分析 | P1 | in_scope | review_ready | US-071 | required |
| SC-038 | 审核本租户的待审核事项 | — | out_of_scope | review_ready | US-072、US-062 | not_required |
| SC-039 | 为本租户待分配轮次指定坐席 | P0 | in_scope | review_ready | US-038、US-073 | required |
| SC-040 | 接入直发按策略对象和意向门店办理 | P0 | in_scope | review_ready | US-034、US-063、US-065、US-066 | not_required |
| SC-041 | 在外部依赖保存企微配置 | P0 | in_scope | review_ready | US-074、US-080 | required |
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
| SC-074 | 办理下发待确认及其他需人工核对事项 | P0 | in_scope | review_ready | US-079、US-061、US-063、US-034 | required |
| SC-091 | 办理旧 DCC 留资未满专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-092 | 办理旧 DCC 三无忧专项 | — | out_of_scope | review_ready | US-001 | not_required |
| SC-093 | 管理 e3splus 和企微独立登录账号 | — | out_of_scope | review_ready | US-007 | not_required |
| SC-094 | 保存外部依赖登记 | P1 | in_scope | review_ready | US-080 | required |
| SC-095 | 配置并查询外部预评级以判断培育策略 | P1 | in_scope | review_ready | US-081 | required |
| SC-096 | 文件导入批次按选定规则进入培育模板 | P0 | in_scope | review_ready | US-082、US-009 | required |
| SC-097 | 在导入批次按流水核对明确的失败事件 | P1 | in_scope | review_ready | US-002 | required |
| SC-098 | 按三态生命周期维护培育业务配置 | P0 | in_scope | review_ready | US-090、US-118 | required |
| SC-099 | 自动识别文件表头并预览 | P0 | in_scope | review_ready | US-091 | required |
| SC-100 | 由负责坐席提交下发审批 | P0 | in_scope | review_ready | US-093 | required |
| SC-101 | 本租户管理员审核下发申请 | P0 | in_scope | review_ready | US-094 | required |
| SC-104 | 查询与维护本品牌基础数据字典 | P1 | in_scope | review_ready | US-084 | required |
| SC-105 | 从独立入口查看并引用原取数接口字典 | P1 | in_scope | review_ready | US-085 | required |
| SC-106 | 查看本人执行队列并衔接原会话 | P1 | in_scope | review_ready | US-083 | required |
| SC-110 | 查询当前筛选的质检看板与排行并导出 | P1 | in_scope | review_ready | US-100、US-102 | required |
| SC-111 | 按原通话查看质检维度、导出并检核标签 | P1 | in_scope | review_ready | US-101、US-102、US-103、US-108 | required |
| SC-112 | 提交本人原通话的质检申诉 | P1 | in_scope | review_ready | US-104 | required |
| SC-113 | 查询申诉并审批已提交的审核回复 | P1 | in_scope | review_ready | US-105 | required |
| SC-116 | 后台定时提交结束通话并校验归档质检结果 | P1 | in_scope | review_ready | US-108、US-101 | not_required |
| SC-120 | 登记外部接入应用身份 | P1 | in_scope | review_ready | US-080 | required |
| SC-121 | 保存外部接入应用调整 | P1 | in_scope | review_ready | US-080 | required |
| SC-122 | 查询外部接入应用 | P1 | in_scope | review_ready | US-110 | required |
| SC-123 | 查看外部接入应用详情 | P1 | in_scope | review_ready | US-110 | required |
| SC-124 | 删除外部接入应用 | P1 | in_scope | review_ready | US-080 | required |
| SC-125 | 保存AI业务场景并同步已保存目录 | P1 | in_scope | review_ready | US-111、US-112 | required |
| SC-126 | 在查看外呼核对任务三个页签 | P1 | in_scope | review_ready | US-113、US-111 | required |
| SC-127 | 先提交申诉审核回复形成未生效草稿 | P1 | in_scope | review_ready | US-116 | required |
| SC-128 | 显式重新提交已完成质检申诉审核 | P1 | in_scope | review_ready | US-116 | required |
| SC-129 | 查询与维护本租户外呼敏感词 | P1 | in_scope | review_ready | US-114 | required |
| SC-130 | 查询与维护本租户客户问句 | P1 | in_scope | review_ready | US-115 | required |
| SC-131 | 查看准确质检申诉的当前与历史详情 | P1 | in_scope | review_ready | US-105 | required |
| SC-140 | 保存固定场景线索评级规则 | P1 | in_scope | review_ready | US-120 | required |
| SC-141 | 提交符合场景的回访异步评级 | P1 | in_scope | review_ready | US-121 | not_required |
| SC-142 | 结算线索评级并精确回填 | P1 | in_scope | review_ready | US-121 | not_required |
| SC-143 | 查看线索详情的导入字段 | P1 | in_scope | review_ready | US-122 | required |
| SC-144 | 按任务倒序查询同线索回访 | P1 | in_scope | review_ready | US-123 | required |
| SC-145 | 查询任务AI画像标签历史 | P1 | in_scope | review_ready | US-124 | required |
| SC-146 | 从预评级页签查询当前线索 | P1 | in_scope | review_ready | US-125 | required |
| SC-147 | 查看客户档案培育历程 | P1 | in_scope | review_ready | US-126 | required |
| SC-150 | 保存分配规则草稿 | P1 | in_scope | review_ready | US-118 | required |
| SC-151 | 保存培育策略草稿 | P1 | in_scope | review_ready | US-118、US-031 | required |
| SC-152 | 保存下发模板草稿 | P1 | in_scope | review_ready | US-118、US-061 | required |
| SC-153 | 新建预外呼任务时保存客户侧提示音 | P1 | in_scope | review_ready | US-119 | required |
| SC-154 | 编辑预外呼任务时保存客户侧提示音 | P1 | in_scope | review_ready | US-119 | required |
| SC-155 | 按分配规则与呼叫方式维护填写联动 | P1 | in_scope | review_ready | US-127 | required |
| SC-156 | 登记场景应用并按分类配置关联 | P1 | in_scope | review_ready | US-128 | required |
| SC-157 | 查看当前分类的推荐话术 | P1 | in_scope | review_ready | US-129 | required |
| SC-158 | 从来件追溯业务名单并由分配规则承接外呼 | P1 | in_scope | review_ready | US-130 | required |
| SC-159 | 维护赛马门店基础来源与引用 | P1 | in_scope | review_ready | US-131 | required |
| SC-160 | 按原导入意向门店应用赛马排序 | P1 | in_scope | review_ready | US-132 | required |
| SC-161 | 固定不同账号的菜单归属 | P1 | in_scope | review_ready | US-133 | required |
| SC-162 | 查看并审核智能填单记录 | P1 | in_scope | review_ready | US-070 | required |
| SC-163 | 从分配规则列表配置业务编码 | P0 | in_scope | review_ready | US-134 | required |

## 汇总

- 场景总数：98
- 本期场景：93
- 非本期场景：5
