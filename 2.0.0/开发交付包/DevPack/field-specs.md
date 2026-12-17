# 字段级逻辑说明

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

本文件供按字段查询；先在功能页选择相关字段，再跳到这里阅读完整规则。本包的定义由同一份规划生成。

## 字段范围

模式：field_level

覆盖原型页面呈现、接口证据字段和常用稳定业务核心字段。

范围依据：
- documentation/input/pages.json
- blueprint/api-index.json
- documentation/README.md

## 字段索引

- [FIELD-001](field-specs.md#FIELD-001) API-006.reference-1 — 无业务 SDK 参数的软电话接听方法（历史文档）
- [FIELD-002](field-specs.md#FIELD-002) API-006.reference-2 — enterpriseId
- [FIELD-003](field-specs.md#FIELD-003) API-006.reference-3 — cno
- [FIELD-004](field-specs.md#FIELD-004) API-006.reference-4 — taskId
- [FIELD-005](field-specs.md#FIELD-005) API-006.reference-5 — fileId
- [FIELD-006](field-specs.md#FIELD-006) API-006.reference-6 — tel
- [FIELD-007](field-specs.md#FIELD-007) API-006.reference-7 — uniqueId（事件文档）
- [FIELD-008](field-specs.md#FIELD-008) API-007.reference-8 — tel（必填）
- [FIELD-009](field-specs.md#FIELD-009) API-007.reference-9 — requestUniqueId（可选）
- [FIELD-010](field-specs.md#FIELD-010) API-007.reference-10 — timeout（可选）
- [FIELD-011](field-specs.md#FIELD-011) API-007.reference-11 — dialTelTimeout（可选）
- [FIELD-012](field-specs.md#FIELD-012) API-007.reference-12 — type
- [FIELD-013](field-specs.md#FIELD-013) API-007.reference-13 — reqType
- [FIELD-014](field-specs.md#FIELD-014) API-007.reference-14 — code
- [FIELD-015](field-specs.md#FIELD-015) API-007.reference-15 — msg
- [FIELD-016](field-specs.md#FIELD-016) API-007.reference-16 — requestUniqueId
- [FIELD-017](field-specs.md#FIELD-017) API-007.reference-17 — errorCode（失败时，历史 SDK）
- [FIELD-018](field-specs.md#FIELD-018) API-008.reference-18 — mainUniqueId
- [FIELD-019](field-specs.md#FIELD-019) API-008.reference-19 — requestUniqueId
- [FIELD-020](field-specs.md#FIELD-020) API-008.reference-20 — 查询时段
- [FIELD-021](field-specs.md#FIELD-021) API-008.reference-21 — mainUniqueId
- [FIELD-022](field-specs.md#FIELD-022) API-008.reference-22 — requestUniqueId
- [FIELD-023](field-specs.md#FIELD-023) API-008.reference-23 — 呼叫结果及通话时间字段
- [FIELD-024](field-specs.md#FIELD-024) API-009.reference-24 — mainUniqueId
- [FIELD-025](field-specs.md#FIELD-025) API-009.reference-25 — requestUniqueId
- [FIELD-026](field-specs.md#FIELD-026) API-009.reference-26 — taskIds（任务筛选）
- [FIELD-027](field-specs.md#FIELD-027) API-009.reference-27 — 查询时段
- [FIELD-028](field-specs.md#FIELD-028) API-009.reference-28 — mainUniqueId
- [FIELD-029](field-specs.md#FIELD-029) API-009.reference-29 — requestUniqueId
- [FIELD-030](field-specs.md#FIELD-030) API-009.reference-30 — 任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）
- [FIELD-031](field-specs.md#FIELD-031) API-009.reference-31 — ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）
- [FIELD-032](field-specs.md#FIELD-032) API-010.reference-32 — ExternalUserId（候选外部联系人标识）
- [FIELD-033](field-specs.md#FIELD-033) API-010.reference-33 — Cursor（候选续页游标）
- [FIELD-034](field-specs.md#FIELD-034) API-010.reference-34 — FollowUser（候选跟进成员）
- [FIELD-035](field-specs.md#FIELD-035) API-010.reference-35 — NextCursor（候选后续页标记）
- [FIELD-036](field-specs.md#FIELD-036) API-010.reference-36 — RequestId（候选请求定位标识）
- [FIELD-037](field-specs.md#FIELD-037) API-013.reference-37 — APP ID（百炼候选）
- [FIELD-038](field-specs.md#FIELD-038) API-013.reference-38 — Workspace ID（部分业务空间／地域条件）
- [FIELD-039](field-specs.md#FIELD-039) API-013.reference-39 — 通用输入（具体参数随选型）
- [FIELD-040](field-specs.md#FIELD-040) API-013.reference-40 — 通用应用输出／请求标识（具体参数随选型）
- [FIELD-041](field-specs.md#FIELD-041) API-014.reference-41 — APP ID（百炼候选）
- [FIELD-042](field-specs.md#FIELD-042) API-014.reference-42 — Workspace ID（部分业务空间／地域条件）
- [FIELD-043](field-specs.md#FIELD-043) API-014.reference-43 — 通用输入（具体参数随选型）
- [FIELD-044](field-specs.md#FIELD-044) API-014.reference-44 — 通用应用输出／请求标识（具体参数随选型）
- [FIELD-045](field-specs.md#FIELD-045) API-018.reference-45 — 能力类型或自定义智能体 ID
- [FIELD-046](field-specs.md#FIELD-046) API-018.reference-46 — 租户、名称、适用品牌及租户、备注
- [FIELD-047](field-specs.md#FIELD-047) API-018.reference-47 — 应用 ID、首次或换应用时的 API Key、可选业务空间 ID
- [FIELD-048](field-specs.md#FIELD-048) API-018.reference-48 — 配置版本
- [FIELD-049](field-specs.md#FIELD-049) API-018.reference-49 — 保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）
- [FIELD-050](field-specs.md#FIELD-050) API-028.reference-50 — enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。
- [FIELD-051](field-specs.md#FIELD-051) API-028.reference-51 — enterpriseVoice/getPresignedUrl：path，type=2 用于试听。
- [FIELD-052](field-specs.md#FIELD-052) API-028.reference-52 — task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。
- [FIELD-053](field-specs.md#FIELD-053) API-028.reference-53 — 企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。
- [FIELD-054](field-specs.md#FIELD-054) API-031.reference-54 — 目标企业及授权应用身份，实际部门或分页参数待核。
- [FIELD-055](field-specs.md#FIELD-055) API-031.reference-55 — 候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。
- [FIELD-056](field-specs.md#FIELD-056) PAGE-2003.reference-56 — 内部账号与所属租户
- [FIELD-057](field-specs.md#FIELD-057) PAGE-2003.reference-57 — 账号用途
- [FIELD-058](field-specs.md#FIELD-058) PAGE-2003.reference-58 — 作业能力
- [FIELD-059](field-specs.md#FIELD-059) PAGE-2003.reference-59 — AliCTI 接入有效性
- [FIELD-060](field-specs.md#FIELD-060) PAGE-2003.reference-60 — 管理角色授权
- [FIELD-061](field-specs.md#FIELD-061) PAGE-2003.reference-61 — 当前企微关联
- [FIELD-062](field-specs.md#FIELD-062) PAGE-2003.reference-62 — 通讯录候选
- [FIELD-063](field-specs.md#FIELD-063) PAGE-2003.reference-63 — 企微绑定身份
- [FIELD-064](field-specs.md#FIELD-064) PAGE-2006.reference-64 — 业务分类
- [FIELD-065](field-specs.md#FIELD-065) PAGE-2006.reference-65 — 导入和填写字段
- [FIELD-066](field-specs.md#FIELD-066) PAGE-2006.reference-66 — 保存分类场景应用关联
- [FIELD-067](field-specs.md#FIELD-067) PAGE-21005.reference-67 — 原会话编号
- [FIELD-068](field-specs.md#FIELD-068) PAGE-21005.reference-68 — 原草稿
- [FIELD-069](field-specs.md#FIELD-069) PAGE-21007.reference-69 — 字典类别
- [FIELD-070](field-specs.md#FIELD-070) PAGE-21007.reference-70 — 字典项
- [FIELD-071](field-specs.md#FIELD-071) PAGE-21007.reference-71 — 适用类导入
- [FIELD-072](field-specs.md#FIELD-072) PAGE-21007.reference-72 — 选择门店来源并保存门店
- [FIELD-073](field-specs.md#FIELD-073) PAGE-21008.reference-73 — 待指派原任务及轮次
- [FIELD-074](field-specs.md#FIELD-074) PAGE-21008.reference-74 — 拟指派坐席与承接资格
- [FIELD-075](field-specs.md#FIELD-075) PAGE-21008.reference-75 — 指派结果
- [FIELD-076](field-specs.md#FIELD-076) PAGE-21008.reference-76 — 下发事项待指派
- [FIELD-077](field-specs.md#FIELD-077) PAGE-21008.reference-77 — 批次、线索、任务与场景页签
- [FIELD-078](field-specs.md#FIELD-078) PAGE-21011.reference-78 — 目标培育模板
- [FIELD-079](field-specs.md#FIELD-079) PAGE-21011.reference-79 — 业务二级分类
- [FIELD-080](field-specs.md#FIELD-080) PAGE-21011.reference-80 — 草稿分类与名称
- [FIELD-081](field-specs.md#FIELD-081) PAGE-21011.reference-81 — 预评级比较方式
- [FIELD-082](field-specs.md#FIELD-082) PAGE-21011.reference-82 — 下发本轮意向等级集合
- [FIELD-083](field-specs.md#FIELD-083) PAGE-21011.reference-83 — 规则业务编码
- [FIELD-084](field-specs.md#FIELD-084) PAGE-21011.reference-84 — 流入条件与去向
- [FIELD-085](field-specs.md#FIELD-085) PAGE-21011.reference-85 — 在途任务过滤
- [FIELD-086](field-specs.md#FIELD-086) PAGE-21011.reference-86 — 同号固定窗口
- [FIELD-087](field-specs.md#FIELD-087) PAGE-21011.reference-87 — 分配规则 ID
- [FIELD-088](field-specs.md#FIELD-088) PAGE-21011.reference-88 — 第二步共用的树形编辑区
- [FIELD-089](field-specs.md#FIELD-089) PAGE-21011.reference-89 — 下发模板引用
- [FIELD-090](field-specs.md#FIELD-090) PAGE-21011.reference-90 — 处理方式、适用任务与上一轮条件
- [FIELD-091](field-specs.md#FIELD-091) PAGE-21011.reference-91 — 配置状态与筛选
- [FIELD-092](field-specs.md#FIELD-092) PAGE-21012.reference-92 — 一级分类 → 二级分类
- [FIELD-093](field-specs.md#FIELD-093) PAGE-21012.reference-93 — 业务二级分类、模板版本和下发引用
- [FIELD-094](field-specs.md#FIELD-094) PAGE-21012.reference-94 — 接入直发对象与意向门店
- [FIELD-095](field-specs.md#FIELD-095) PAGE-21012.reference-95 — 处理方式、适用任务与上一轮条件
- [FIELD-096](field-specs.md#FIELD-096) PAGE-21012.reference-96 — 配置状态与筛选
- [FIELD-097](field-specs.md#FIELD-097) PAGE-21012.reference-97 — 草稿分类与名称
- [FIELD-098](field-specs.md#FIELD-098) PAGE-21012.reference-98 — 预评级比较方式
- [FIELD-099](field-specs.md#FIELD-099) PAGE-21012.reference-99 — 下发本轮意向等级集合
- [FIELD-100](field-specs.md#FIELD-100) PAGE-21012.reference-100 — AI场景/任务候选与配置入口
- [FIELD-101](field-specs.md#FIELD-101) PAGE-21012.reference-101 — 接入策略与当前父策略的后续组
- [FIELD-102](field-specs.md#FIELD-102) PAGE-21012.reference-102 — 同组优先级和末位兜底
- [FIELD-103](field-specs.md#FIELD-103) PAGE-21012.reference-103 — 普通策略条件及「不限」
- [FIELD-104](field-specs.md#FIELD-104) PAGE-21012.reference-104 — 策略动作与下一步
- [FIELD-105](field-specs.md#FIELD-105) PAGE-21012.reference-105 — 外呼、转冷及人工分配目标
- [FIELD-106](field-specs.md#FIELD-106) PAGE-21012.reference-106 — 旧平铺模板的转换与版本
- [FIELD-107](field-specs.md#FIELD-107) PAGE-21012.reference-107 — 上一轮通话标签
- [FIELD-108](field-specs.md#FIELD-108) PAGE-21012.reference-108 — 预评级条件与应用接入提示
- [FIELD-109](field-specs.md#FIELD-109) PAGE-21013.reference-109 — 一级分类 → 二级分类
- [FIELD-110](field-specs.md#FIELD-110) PAGE-21013.reference-110 — 对应培育模板及下发模板版本
- [FIELD-111](field-specs.md#FIELD-111) PAGE-21013.reference-111 — 每类下发办理设置
- [FIELD-112](field-specs.md#FIELD-112) PAGE-21013.reference-112 — 配置状态与筛选
- [FIELD-113](field-specs.md#FIELD-113) PAGE-21013.reference-113 — 草稿分类与名称
- [FIELD-114](field-specs.md#FIELD-114) PAGE-21013.reference-114 — 下发本轮意向等级集合
- [FIELD-115](field-specs.md#FIELD-115) PAGE-21013.reference-115 — AI 外呼判定字段与来源
- [FIELD-116](field-specs.md#FIELD-116) PAGE-21013.reference-116 — 下发字段取值方式
- [FIELD-117](field-specs.md#FIELD-117) PAGE-21013.reference-117 — 绑定版本与字段映射
- [FIELD-118](field-specs.md#FIELD-118) PAGE-21013.reference-118 — 下发类型及有序规则
- [FIELD-119](field-specs.md#FIELD-119) PAGE-21013.reference-119 — 条件字段及组合
- [FIELD-120](field-specs.md#FIELD-120) PAGE-21013.reference-120 — 规则新增和编辑
- [FIELD-121](field-specs.md#FIELD-121) PAGE-21013.reference-121 — 是否开启下发审核
- [FIELD-122](field-specs.md#FIELD-122) PAGE-21013.reference-122 — 下发目标类型
- [FIELD-123](field-specs.md#FIELD-123) PAGE-21013.reference-123 — 下发至外部系统
- [FIELD-124](field-specs.md#FIELD-124) PAGE-21013.reference-124 — 下发给内部租户
- [FIELD-125](field-specs.md#FIELD-125) PAGE-21014.reference-125 — 坐席
- [FIELD-126](field-specs.md#FIELD-126) PAGE-21014.reference-126 — 人工评分
- [FIELD-127](field-specs.md#FIELD-127) PAGE-21014.reference-127 — 评分来源与更新时间
- [FIELD-128](field-specs.md#FIELD-128) PAGE-21015.reference-128 — 原申请门店集合与接收目标
- [FIELD-129](field-specs.md#FIELD-129) PAGE-21015.reference-129 — 审核状态与原因
- [FIELD-130](field-specs.md#FIELD-130) PAGE-21016.reference-130 — 接口编号与授权
- [FIELD-131](field-specs.md#FIELD-131) PAGE-21016.reference-131 — 接口取数单选／多选
- [FIELD-132](field-specs.md#FIELD-132) PAGE-21017.reference-132 — 当前筛选
- [FIELD-133](field-specs.md#FIELD-133) PAGE-21017.reference-133 — 统计及诊断
- [FIELD-134](field-specs.md#FIELD-134) PAGE-21017.reference-134 — 排行
- [FIELD-135](field-specs.md#FIELD-135) PAGE-21018.reference-135 — 原申诉资料
- [FIELD-136](field-specs.md#FIELD-136) PAGE-21018.reference-136 — 回复与审批
- [FIELD-137](field-specs.md#FIELD-137) PAGE-21018.reference-137 — 生效与历史
- [FIELD-138](field-specs.md#FIELD-138) PAGE-21019.reference-138 — 查询和列
- [FIELD-139](field-specs.md#FIELD-139) PAGE-21019.reference-139 — 通话与评分
- [FIELD-140](field-specs.md#FIELD-140) PAGE-21019.reference-140 — 后台追溯
- [FIELD-141](field-specs.md#FIELD-141) PAGE-21022.reference-141 — 智能体名称
- [FIELD-142](field-specs.md#FIELD-142) PAGE-21022.reference-142 — 阿里百炼接口
- [FIELD-143](field-specs.md#FIELD-143) PAGE-21022.reference-143 — 适用范围
- [FIELD-144](field-specs.md#FIELD-144) PAGE-21022.reference-144 — 备注
- [FIELD-145](field-specs.md#FIELD-145) PAGE-21022.reference-145 — 关联状态
- [FIELD-146](field-specs.md#FIELD-146) PAGE-21022.reference-146 — 关联场景
- [FIELD-147](field-specs.md#FIELD-147) PAGE-21022.reference-147 — 人工填写值/AI输出参照值/未命中默认值
- [FIELD-148](field-specs.md#FIELD-148) PAGE-21023.reference-148 — 词条信息
- [FIELD-149](field-specs.md#FIELD-149) PAGE-21023.reference-149 — 扣分
- [FIELD-150](field-specs.md#FIELD-150) PAGE-21023.reference-150 — 范围和版本
- [FIELD-151](field-specs.md#FIELD-151) PAGE-21024.reference-151 — 问句资料
- [FIELD-152](field-specs.md#FIELD-152) PAGE-21024.reference-152 — 范围和版本
- [FIELD-153](field-specs.md#FIELD-153) PAGE-21025.reference-153 — 适用范围
- [FIELD-154](field-specs.md#FIELD-154) PAGE-21026.reference-154 — 保存分配规则赛马配置
- [FIELD-155](field-specs.md#FIELD-155) PAGE-21027.reference-155 — 原任务与轮次
- [FIELD-156](field-specs.md#FIELD-156) PAGE-21027.reference-156 — 智能填单原建议
- [FIELD-157](field-specs.md#FIELD-157) PAGE-21027.reference-157 — 最终填写值
- [FIELD-158](field-specs.md#FIELD-158) PAGE-21027.reference-158 — 审核结论
- [FIELD-159](field-specs.md#FIELD-159) PAGE-21027.reference-159 — 审核意见
- [FIELD-160](field-specs.md#FIELD-160) PAGE-2103.reference-160 — 准确任务关联
- [FIELD-161](field-specs.md#FIELD-161) PAGE-2103.reference-161 — 数据概览
- [FIELD-162](field-specs.md#FIELD-162) PAGE-2103.reference-162 — 呼叫名单
- [FIELD-163](field-specs.md#FIELD-163) PAGE-2103.reference-163 — 任务详情
- [FIELD-164](field-specs.md#FIELD-164) PAGE-2103.reference-164 — 稳定任务归属
- [FIELD-165](field-specs.md#FIELD-165) PAGE-2103.reference-165 — 关联状态
- [FIELD-166](field-specs.md#FIELD-166) PAGE-2105.reference-166 — 租户及实际话单
- [FIELD-167](field-specs.md#FIELD-167) PAGE-2108.reference-167 — 本次话单
- [FIELD-168](field-specs.md#FIELD-168) PAGE-2108.reference-168 — 来源关联
- [FIELD-169](field-specs.md#FIELD-169) PAGE-2110.reference-169 — 可用租户
- [FIELD-170](field-specs.md#FIELD-170) PAGE-2110.reference-170 — 场景归属
- [FIELD-171](field-specs.md#FIELD-171) PAGE-2110.reference-171 — 平台任务关联
- [FIELD-172](field-specs.md#FIELD-172) PAGE-2202.reference-172 — 原培育任务和当前轮次
- [FIELD-173](field-specs.md#FIELD-173) PAGE-2202.reference-173 — 当前承接坐席与绑定模板版本
- [FIELD-174](field-specs.md#FIELD-174) PAGE-2202.reference-174 — 转冷线索去向
- [FIELD-175](field-specs.md#FIELD-175) PAGE-2202.reference-175 — 外呼目标任务和状态
- [FIELD-176](field-specs.md#FIELD-176) PAGE-2202.reference-176 — 下发类型与逐条线索
- [FIELD-177](field-specs.md#FIELD-177) PAGE-2202.reference-177 — 下发事项及接收目标
- [FIELD-178](field-specs.md#FIELD-178) PAGE-2202.reference-178 — 预评级与待处理原因
- [FIELD-179](field-specs.md#FIELD-179) PAGE-2202.reference-179 — 原始导入字段
- [FIELD-180](field-specs.md#FIELD-180) PAGE-2202.reference-180 — 按任务分组的回访记录
- [FIELD-181](field-specs.md#FIELD-181) PAGE-2202.reference-181 — 客户画像标签
- [FIELD-182](field-specs.md#FIELD-182) PAGE-2202.reference-182 — 实时预评级
- [FIELD-183](field-specs.md#FIELD-183) PAGE-2202.reference-183 — 本轮智能评级结果
- [FIELD-184](field-specs.md#FIELD-184) PAGE-2202.reference-184 — 当前执行策略和策略路径
- [FIELD-185](field-specs.md#FIELD-185) PAGE-2202.reference-185 — 接触状态
- [FIELD-186](field-specs.md#FIELD-186) PAGE-2202.reference-186 — 查询推荐话术
- [FIELD-187](field-specs.md#FIELD-187) PAGE-2202.reference-187 — 按赛马顺序查看外部门店
- [FIELD-188](field-specs.md#FIELD-188) PAGE-2202.reference-188 — 原任务与轮次
- [FIELD-189](field-specs.md#FIELD-189) PAGE-2202.reference-189 — 本次呼叫或预外呼任务关联
- [FIELD-190](field-specs.md#FIELD-190) PAGE-2202.reference-190 — 拨打及接听状态
- [FIELD-191](field-specs.md#FIELD-191) PAGE-2202.reference-191 — 预外呼任务与接听依据
- [FIELD-192](field-specs.md#FIELD-192) PAGE-2202.reference-192 — 关联通话记录
- [FIELD-193](field-specs.md#FIELD-193) PAGE-2202.reference-193 — 自动通话分析结果
- [FIELD-194](field-specs.md#FIELD-194) PAGE-2202.reference-194 — 本轮回访与当次话单
- [FIELD-195](field-specs.md#FIELD-195) PAGE-2202.reference-195 — 企微回访记录 ID 与好友核验结果
- [FIELD-196](field-specs.md#FIELD-196) PAGE-2202.reference-196 — 企微跟进事实与提醒
- [FIELD-197](field-specs.md#FIELD-197) PAGE-2202.reference-197 — 当前通话接通状态
- [FIELD-198](field-specs.md#FIELD-198) PAGE-2202.reference-198 — 回访表单字段及填单反馈
- [FIELD-199](field-specs.md#FIELD-199) PAGE-2202.reference-199 — 本轮培育事实
- [FIELD-200](field-specs.md#FIELD-200) PAGE-2202.reference-200 — 普通下发的本轮意向门店
- [FIELD-201](field-specs.md#FIELD-201) PAGE-2203.reference-201 — 客户基础资料
- [FIELD-202](field-specs.md#FIELD-202) PAGE-2203.reference-202 — 最后一次回访
- [FIELD-203](field-specs.md#FIELD-203) PAGE-2203.reference-203 — 培育任务
- [FIELD-204](field-specs.md#FIELD-204) PAGE-2203.reference-204 — 逐次回访填写
- [FIELD-205](field-specs.md#FIELD-205) PAGE-2203.reference-205 — 逐目标实际下发
- [FIELD-206](field-specs.md#FIELD-206) PAGE-2204.reference-206 — 接入所用业务分类
- [FIELD-207](field-specs.md#FIELD-207) PAGE-2204.reference-207 — 来件标识
- [FIELD-208](field-specs.md#FIELD-208) PAGE-2204.reference-208 — 失败流水及类型
- [FIELD-209](field-specs.md#FIELD-209) PAGE-2204.reference-209 — 失败原因及原业务关联
- [FIELD-210](field-specs.md#FIELD-210) PAGE-2204.reference-210 — 筛选、搜索和分页
- [FIELD-211](field-specs.md#FIELD-211) PAGE-2204.reference-211 — 办理去向
- [FIELD-212](field-specs.md#FIELD-212) PAGE-2204.reference-212 — 在途任务过滤结果
- [FIELD-213](field-specs.md#FIELD-213) PAGE-2204.reference-213 — 同号窗口
- [FIELD-214](field-specs.md#FIELD-214) PAGE-2204.reference-214 — 分配规则 ID 及版本
- [FIELD-215](field-specs.md#FIELD-215) PAGE-2204.reference-215 — 下发及同步结果
- [FIELD-216](field-specs.md#FIELD-216) PAGE-2204.reference-216 — 文件名单、业务分类及分配规则
- [FIELD-217](field-specs.md#FIELD-217) PAGE-2204.reference-217 — 批次列表与二级名单
- [FIELD-218](field-specs.md#FIELD-218) PAGE-2204.reference-218 — 导入失败数量
- [FIELD-219](field-specs.md#FIELD-219) PAGE-2205.reference-219 — 原任务及租户企业
- [FIELD-220](field-specs.md#FIELD-220) PAGE-2205.reference-220 — 企业语音
- [FIELD-221](field-specs.md#FIELD-221) PAGE-2205.reference-221 — 客户侧提示音
- [FIELD-222](field-specs.md#FIELD-222) PAGE-2205.reference-222 — 原保存提示音
- [FIELD-223](field-specs.md#FIELD-223) PAGE-2208.reference-223 — 本次话单
- [FIELD-224](field-specs.md#FIELD-224) PAGE-2208.reference-224 — 来源关联
- [FIELD-225](field-specs.md#FIELD-225) PAGE-2208.reference-225 — 本次话单
- [FIELD-226](field-specs.md#FIELD-226) PAGE-2208.reference-226 — 来源关联
- [FIELD-227](field-specs.md#FIELD-227) PAGE-2209.reference-227 — 授权租户与批次
- [FIELD-228](field-specs.md#FIELD-228) PAGE-2209.reference-228 — 阶段统计
- [FIELD-229](field-specs.md#FIELD-229) PAGE-2209.reference-229 — 交接计数及凭证
- [FIELD-230](field-specs.md#FIELD-230) PAGE-2210.reference-230 — 坐席与所属租户
- [FIELD-231](field-specs.md#FIELD-231) PAGE-2210.reference-231 — 绑定的内部账号
- [FIELD-232](field-specs.md#FIELD-232) PAGE-2220.reference-232 — 外部依赖
- [FIELD-233](field-specs.md#FIELD-233) PAGE-2220.reference-233 — 适用品牌和租户
- [FIELD-234](field-specs.md#FIELD-234) PAGE-2220.reference-234 — 外部接入
- [FIELD-235](field-specs.md#FIELD-235) PAGE-2220.reference-235 — 企微应用
- [FIELD-236](field-specs.md#FIELD-236) PAGE-2220.reference-236 — 登记应用场景
- [FIELD-237](field-specs.md#FIELD-237) PAGE-2223.reference-237 — 业务分类
- [FIELD-238](field-specs.md#FIELD-238) PAGE-2223.reference-238 — 本方字段定义
- [FIELD-239](field-specs.md#FIELD-239) PAGE-2223.reference-239 — 字段类型、字典与必填项
- [FIELD-240](field-specs.md#FIELD-240) PAGE-2223.reference-240 — R 渠道
- [FIELD-241](field-specs.md#FIELD-241) PAGE-2223.reference-241 — 线索状态
- [FIELD-242](field-specs.md#FIELD-242) PAGE-2223.reference-242 — 填写字段
- [FIELD-243](field-specs.md#FIELD-243) PAGE-2223.reference-243 — 回访表单字段来源
- [FIELD-244](field-specs.md#FIELD-244) PAGE-2226.reference-244 — 联查来件与业务
- [FIELD-245](field-specs.md#FIELD-245) PAGE-2227.reference-245 — 来件或任务关联
- [FIELD-246](field-specs.md#FIELD-246) PAGE-2227.reference-246 — 外部请求证据
- [FIELD-247](field-specs.md#FIELD-247) PAGE-2227.reference-247 — 本租户规则、培育策略和新任务 ID
- [FIELD-248](field-specs.md#FIELD-248) PAGE-2227.reference-248 — 同品牌本系统移交
- [FIELD-249](field-specs.md#FIELD-249) PAGE-2227.reference-249 — 下载包证据
- [FIELD-250](field-specs.md#FIELD-250) PAGE-2227.reference-250 — 下发办理记录
- [FIELD-251](field-specs.md#FIELD-251) PAGE-2227.reference-251 — 逐条原生及派生线索明细
- [FIELD-252](field-specs.md#FIELD-252) PAGE-2227.reference-252 — 目标类型与可核对凭据
- [FIELD-253](field-specs.md#FIELD-253) PAGE-2227.reference-253 — 本方下发失败流水
- [FIELD-254](field-specs.md#FIELD-254) PAGE-2227.reference-254 — 接收租户与上游任务 ID
- [FIELD-255](field-specs.md#FIELD-255) PAGE-2227.reference-255 — 本租户接收流水单号
- [FIELD-256](field-specs.md#FIELD-256) PAGE-WORKSPACE.reference-256 — 业务导航
- [FIELD-257](field-specs.md#FIELD-257) PAGE-WORKSPACE.reference-257 — 当前租户
- [FIELD-258](field-specs.md#FIELD-258) PAGE-WORKSPACE.reference-258 — 接入配置与质检入口
- [FIELD-259](field-specs.md#FIELD-259) PAGE-WORKSPACE.reference-259 — 按权限查看固定菜单
- [FIELD-CORE-01](field-specs.md#FIELD-CORE-01) intake.tenant_id — 租户标识
- [FIELD-CORE-02](field-specs.md#FIELD-CORE-02) intake.source_request_id — 来源请求标识
- [FIELD-CORE-03](field-specs.md#FIELD-CORE-03) intake.batch_id — 导入批次编号
- [FIELD-CORE-04](field-specs.md#FIELD-CORE-04) intake.row_number — 实际导入文件行
- [FIELD-CORE-05](field-specs.md#FIELD-CORE-05) fields.category_id — 二级分类标识
- [FIELD-CORE-06](field-specs.md#FIELD-CORE-06) fields.field_definition_id — 业务字段 ID
- [FIELD-CORE-07](field-specs.md#FIELD-CORE-07) rules.rule_version — 已绑定分配规则版本
- [FIELD-CORE-08](field-specs.md#FIELD-CORE-08) rules.nurture_template_version — 已绑定培育模板版本
- [FIELD-CORE-09](field-specs.md#FIELD-CORE-09) seat.work_hours — 人工分配工作时间
- [FIELD-CORE-10](field-specs.md#FIELD-CORE-10) seat.schedule_date — 当天日期和有效班次引用
- [FIELD-CORE-11](field-specs.md#FIELD-CORE-11) queue.task_id — 任务编号
- [FIELD-CORE-12](field-specs.md#FIELD-CORE-12) queue.round_id — 轮次编号
- [FIELD-CORE-13](field-specs.md#FIELD-CORE-13) queue.owner_seat_id — 负责坐席
- [FIELD-CORE-14](field-specs.md#FIELD-CORE-14) queue.task_status — 培育任务状态
- [FIELD-CORE-15](field-specs.md#FIELD-CORE-15) queue.call_state — 当前电话办理状态
- [FIELD-CORE-16](field-specs.md#FIELD-CORE-16) queue.next_contact_at — 下次跟进时间
- [FIELD-CORE-17](field-specs.md#FIELD-CORE-17) queue.queue_code — 五队列结果
- [FIELD-CORE-18](field-specs.md#FIELD-CORE-18) ai.ai_call_status — 本轮 AI 通话状态
- [FIELD-CORE-19](field-specs.md#FIELD-CORE-19) ai.ai_duration_seconds — 本轮 AI 通话时长
- [FIELD-CORE-20](field-specs.md#FIELD-CORE-20) ai.ai_intent_level — AI 结果意向等级
- [FIELD-CORE-21](field-specs.md#FIELD-CORE-21) ai.ai_lead_status — AI 结果线索状态
- [FIELD-CORE-22](field-specs.md#FIELD-CORE-22) delivery.delivery_state — 下发事项状态
- [FIELD-CORE-23](field-specs.md#FIELD-CORE-23) delivery.intent_store_set — 本轮实际意向门店
- [FIELD-CORE-24](field-specs.md#FIELD-CORE-24) delivery.dispatch_request_id — 实际发送请求编号
- [FIELD-CORE-25](field-specs.md#FIELD-CORE-25) delivery.review_fingerprint — 提审内容身份
- [FIELD-CORE-26](field-specs.md#FIELD-CORE-26) calls.call_id — 通话事实标识
- [FIELD-CORE-27](field-specs.md#FIELD-CORE-27) auth.member_enabled — 成员状态
- [FIELD-CORE-28](field-specs.md#FIELD-CORE-28) customer.canonical_phone — 归一客户号码
- [FIELD-CORE-29](field-specs.md#FIELD-CORE-29) reports.report_period — 报表期间
- [FIELD-CORE-30](field-specs.md#FIELD-CORE-30) reports.receiver_evidence — 接收事实
- [FIELD-CURRENT-038](field-specs.md#FIELD-CURRENT-038) 二级业务分类.last_visit_summary_binding — 末次回访摘要字段绑定
- [FIELD-CURRENT-039](field-specs.md#FIELD-CURRENT-039) 客户档案.last_visit_summary — 末次回访来源与摘要
- [FIELD-R20-DELIVERY-VALUE-MODE](field-specs.md#FIELD-R20-DELIVERY-VALUE-MODE) 普通下发字段.value_mode — 下发字段取值方式
- [FIELD-R20-CATEGORY-SUMMARY](field-specs.md#FIELD-R20-CATEGORY-SUMMARY) 二级分类.profile_summary_fields — 二级分类末次摘要来源
- [FIELD-R20-SUMMARY-FIELD-REF](field-specs.md#FIELD-R20-SUMMARY-FIELD-REF) 分类填写字段.summary_field_reference — 摘要所用填写字段
- [FIELD-R20-VISIT-SNAPSHOT](field-specs.md#FIELD-R20-VISIT-SNAPSHOT) 正式回访.profile_summary_binding — 回访保存时的摘要绑定
- [FIELD-R20-AI-INTENT](field-specs.md#FIELD-R20-AI-INTENT) 客户档案 AI 摘要.ai_intent_level — 意向等级
- [FIELD-R20-AI-START](field-specs.md#FIELD-R20-AI-START) 客户档案 AI 摘要.ai_call_started_at — 通话时间
- [FIELD-R20-AI-STATUS](field-specs.md#FIELD-R20-AI-STATUS) 客户档案 AI 摘要.ai_call_status — 通话状态
- [FIELD-R20-AI-SUMMARY](field-specs.md#FIELD-R20-AI-SUMMARY) 客户档案 AI 摘要.ai_call_summary — 通话小结
- [FIELD-R21-LINKAGE-CONDITION](field-specs.md#FIELD-R21-LINKAGE-CONDITION) 填写联动规则.upstream_conditions_and_rules — 上游条件与联动结果
- [FIELD-R21-LINKAGE-HISTORY](field-specs.md#FIELD-R21-LINKAGE-HISTORY) 填写联动规则.historical_applicability — 历史规则

<a id="FIELD-001"></a>

## FIELD-001 无业务 SDK 参数的软电话接听方法（历史文档）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-1`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。无业务 SDK 参数的软电话接听方法（历史文档）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 无业务 SDK 参数的软电话接听方法（历史文档）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：无业务 SDK 参数的软电话接听方法（历史文档）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 无业务 SDK 参数的软电话接听方法（历史文档）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/request_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-002"></a>

## FIELD-002 enterpriseId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-2`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。enterpriseId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- enterpriseId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：enterpriseId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- enterpriseId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-003"></a>

## FIELD-003 cno

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-3`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。cno

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- cno
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：cno

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- cno可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-004"></a>

## FIELD-004 taskId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-4`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。taskId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- taskId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：taskId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- taskId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-005"></a>

## FIELD-005 fileId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-5`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。fileId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- fileId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：fileId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- fileId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/3

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-006"></a>

## FIELD-006 tel

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-6`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。tel

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- tel
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：tel

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- tel可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/4

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-007"></a>

## FIELD-007 uniqueId（事件文档）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-006`

字段：`reference-7`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。uniqueId（事件文档）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- uniqueId（事件文档）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：uniqueId（事件文档）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- uniqueId（事件文档）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-006
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-006/response_fields/5

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-008"></a>

## FIELD-008 tel（必填）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-8`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。tel（必填）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- tel（必填）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：tel（必填）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- tel（必填）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/request_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-009"></a>

## FIELD-009 requestUniqueId（可选）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-9`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId（可选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId（可选）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId（可选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId（可选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/request_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-010"></a>

## FIELD-010 timeout（可选）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-10`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。timeout（可选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- timeout（可选）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：timeout（可选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- timeout（可选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/request_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-011"></a>

## FIELD-011 dialTelTimeout（可选）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-11`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。dialTelTimeout（可选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- dialTelTimeout（可选）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：dialTelTimeout（可选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- dialTelTimeout（可选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/request_fields/3

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-012"></a>

## FIELD-012 type

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-12`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。type

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- type
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：type

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- type可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-013"></a>

## FIELD-013 reqType

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-13`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。reqType

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- reqType
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：reqType

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- reqType可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-014"></a>

## FIELD-014 code

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-14`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。code

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- code
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：code

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- code可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-015"></a>

## FIELD-015 msg

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-15`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。msg

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- msg
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：msg

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- msg可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/3

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-016"></a>

## FIELD-016 requestUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-16`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/4

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-017"></a>

## FIELD-017 errorCode（失败时，历史 SDK）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-007`

字段：`reference-17`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。errorCode（失败时，历史 SDK）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- errorCode（失败时，历史 SDK）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：errorCode（失败时，历史 SDK）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- errorCode（失败时，历史 SDK）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-007
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-007/response_fields/5

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-018"></a>

## FIELD-018 mainUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-18`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。mainUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- mainUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：mainUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- mainUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/request_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-019"></a>

## FIELD-019 requestUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-19`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/request_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-020"></a>

## FIELD-020 查询时段

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-20`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。查询时段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 查询时段
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：查询时段

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 查询时段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/request_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-021"></a>

## FIELD-021 mainUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-21`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。mainUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- mainUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：mainUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- mainUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/response_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-022"></a>

## FIELD-022 requestUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-22`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/response_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-023"></a>

## FIELD-023 呼叫结果及通话时间字段

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-008`

字段：`reference-23`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。呼叫结果及通话时间字段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 呼叫结果及通话时间字段
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：呼叫结果及通话时间字段

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 呼叫结果及通话时间字段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-008
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-008/response_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-024"></a>

## FIELD-024 mainUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-24`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。mainUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- mainUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：mainUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- mainUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/request_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-025"></a>

## FIELD-025 requestUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-25`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/request_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-026"></a>

## FIELD-026 taskIds（任务筛选）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-26`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。taskIds（任务筛选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- taskIds（任务筛选）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：taskIds（任务筛选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- taskIds（任务筛选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/request_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-027"></a>

## FIELD-027 查询时段

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-27`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。查询时段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 查询时段
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：查询时段

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 查询时段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/request_fields/3

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-028"></a>

## FIELD-028 mainUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-28`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。mainUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- mainUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：mainUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- mainUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/response_fields/0

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-029"></a>

## FIELD-029 requestUniqueId

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-29`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。requestUniqueId

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- requestUniqueId
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：requestUniqueId

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requestUniqueId可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/response_fields/1

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-030"></a>

## FIELD-030 任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-30`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 任务与状态字段（历史文档状态 43 双方接听，42 坐席未接）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/response_fields/2

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-031"></a>

## FIELD-031 ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

业务对象：`API-009`

字段：`reference-31`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- ivrId、ivrName（独立话单查询返回；不作为转 AI 回调依据）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-009
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-009/response_fields/3

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-032"></a>

## FIELD-032 ExternalUserId（候选外部联系人标识）

单功能页面／局部明确关联：

- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)

业务对象：`API-010`

字段：`reference-32`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。ExternalUserId（候选外部联系人标识）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- ExternalUserId（候选外部联系人标识）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：ExternalUserId（候选外部联系人标识）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- ExternalUserId（候选外部联系人标识）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-010
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-010/request_fields/0

局部说明：[LOCAL-030](local-logic/LOCAL-030.md)

任务：

测试：CHECK-AC-128-QUEUE

<a id="FIELD-033"></a>

## FIELD-033 Cursor（候选续页游标）

单功能页面／局部明确关联：

- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)

业务对象：`API-010`

字段：`reference-33`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。Cursor（候选续页游标）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- Cursor（候选续页游标）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：Cursor（候选续页游标）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- Cursor（候选续页游标）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-010
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-010/request_fields/1

局部说明：[LOCAL-030](local-logic/LOCAL-030.md)

任务：

测试：CHECK-AC-128-QUEUE

<a id="FIELD-034"></a>

## FIELD-034 FollowUser（候选跟进成员）

单功能页面／局部明确关联：

- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)

业务对象：`API-010`

字段：`reference-34`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。FollowUser（候选跟进成员）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- FollowUser（候选跟进成员）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：FollowUser（候选跟进成员）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- FollowUser（候选跟进成员）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-010
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-010/response_fields/0

局部说明：[LOCAL-030](local-logic/LOCAL-030.md)

任务：

测试：CHECK-AC-128-QUEUE

<a id="FIELD-035"></a>

## FIELD-035 NextCursor（候选后续页标记）

单功能页面／局部明确关联：

- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)

业务对象：`API-010`

字段：`reference-35`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。NextCursor（候选后续页标记）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- NextCursor（候选后续页标记）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：NextCursor（候选后续页标记）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- NextCursor（候选后续页标记）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-010
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-010/response_fields/1

局部说明：[LOCAL-030](local-logic/LOCAL-030.md)

任务：

测试：CHECK-AC-128-QUEUE

<a id="FIELD-036"></a>

## FIELD-036 RequestId（候选请求定位标识）

单功能页面／局部明确关联：

- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)

业务对象：`API-010`

字段：`reference-36`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。RequestId（候选请求定位标识）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- RequestId（候选请求定位标识）
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：RequestId（候选请求定位标识）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- RequestId（候选请求定位标识）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-010
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-010/response_fields/2

局部说明：[LOCAL-030](local-logic/LOCAL-030.md)

任务：

测试：CHECK-AC-128-QUEUE

<a id="FIELD-037"></a>

## FIELD-037 APP ID（百炼候选）

单功能页面／局部明确关联：

- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)

业务对象：`API-013`

字段：`reference-37`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。APP ID（百炼候选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- APP ID（百炼候选）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：APP ID（百炼候选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- APP ID（百炼候选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-013
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-013/request_fields/0

局部说明：[LOCAL-037](local-logic/LOCAL-037.md)

任务：

测试：CHECK-AC-227-FILL

<a id="FIELD-038"></a>

## FIELD-038 Workspace ID（部分业务空间／地域条件）

单功能页面／局部明确关联：

- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)

业务对象：`API-013`

字段：`reference-38`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。Workspace ID（部分业务空间／地域条件）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- Workspace ID（部分业务空间／地域条件）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：Workspace ID（部分业务空间／地域条件）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- Workspace ID（部分业务空间／地域条件）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-013
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-013/request_fields/1

局部说明：[LOCAL-037](local-logic/LOCAL-037.md)

任务：

测试：CHECK-AC-227-FILL

<a id="FIELD-039"></a>

## FIELD-039 通用输入（具体参数随选型）

单功能页面／局部明确关联：

- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)

业务对象：`API-013`

字段：`reference-39`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通用输入（具体参数随选型）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通用输入（具体参数随选型）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通用输入（具体参数随选型）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通用输入（具体参数随选型）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-013
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-013/request_fields/2

局部说明：[LOCAL-037](local-logic/LOCAL-037.md)

任务：

测试：CHECK-AC-227-FILL

<a id="FIELD-040"></a>

## FIELD-040 通用应用输出／请求标识（具体参数随选型）

单功能页面／局部明确关联：

- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)

业务对象：`API-013`

字段：`reference-40`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通用应用输出／请求标识（具体参数随选型）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通用应用输出／请求标识（具体参数随选型）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通用应用输出／请求标识（具体参数随选型）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通用应用输出／请求标识（具体参数随选型）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-013
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-013/response_fields/0

局部说明：[LOCAL-037](local-logic/LOCAL-037.md)

任务：

测试：CHECK-AC-227-FILL

<a id="FIELD-041"></a>

## FIELD-041 APP ID（百炼候选）

单功能页面／局部明确关联：

- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)

业务对象：`API-014`

字段：`reference-41`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。APP ID（百炼候选）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- APP ID（百炼候选）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：APP ID（百炼候选）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- APP ID（百炼候选）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-014
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-014/request_fields/0

局部说明：[LOCAL-038](local-logic/LOCAL-038.md)

任务：

测试：CHECK-AC-228-FILL

<a id="FIELD-042"></a>

## FIELD-042 Workspace ID（部分业务空间／地域条件）

单功能页面／局部明确关联：

- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)

业务对象：`API-014`

字段：`reference-42`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。Workspace ID（部分业务空间／地域条件）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- Workspace ID（部分业务空间／地域条件）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：Workspace ID（部分业务空间／地域条件）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- Workspace ID（部分业务空间／地域条件）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-014
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-014/request_fields/1

局部说明：[LOCAL-038](local-logic/LOCAL-038.md)

任务：

测试：CHECK-AC-228-FILL

<a id="FIELD-043"></a>

## FIELD-043 通用输入（具体参数随选型）

单功能页面／局部明确关联：

- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)

业务对象：`API-014`

字段：`reference-43`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通用输入（具体参数随选型）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通用输入（具体参数随选型）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通用输入（具体参数随选型）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通用输入（具体参数随选型）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-014
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-014/request_fields/2

局部说明：[LOCAL-038](local-logic/LOCAL-038.md)

任务：

测试：CHECK-AC-228-FILL

<a id="FIELD-044"></a>

## FIELD-044 通用应用输出／请求标识（具体参数随选型）

单功能页面／局部明确关联：

- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)

业务对象：`API-014`

字段：`reference-44`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通用应用输出／请求标识（具体参数随选型）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通用应用输出／请求标识（具体参数随选型）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通用应用输出／请求标识（具体参数随选型）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通用应用输出／请求标识（具体参数随选型）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-014
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-014/response_fields/0

局部说明：[LOCAL-038](local-logic/LOCAL-038.md)

任务：

测试：CHECK-AC-228-FILL

<a id="FIELD-045"></a>

## FIELD-045 能力类型或自定义智能体 ID

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

业务对象：`API-018`

字段：`reference-45`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。能力类型或自定义智能体 ID

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 能力类型或自定义智能体 ID
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：能力类型或自定义智能体 ID

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 能力类型或自定义智能体 ID可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-018
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-018/request_fields/0

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-046"></a>

## FIELD-046 租户、名称、适用品牌及租户、备注

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

业务对象：`API-018`

字段：`reference-46`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。租户、名称、适用品牌及租户、备注

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 租户、名称、适用品牌及租户、备注
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：租户、名称、适用品牌及租户、备注

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 租户、名称、适用品牌及租户、备注可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-018
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-018/request_fields/1

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-047"></a>

## FIELD-047 应用 ID、首次或换应用时的 API Key、可选业务空间 ID

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

业务对象：`API-018`

字段：`reference-47`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。应用 ID、首次或换应用时的 API Key、可选业务空间 ID

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 应用 ID、首次或换应用时的 API Key、可选业务空间 ID
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：应用 ID、首次或换应用时的 API Key、可选业务空间 ID

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 应用 ID、首次或换应用时的 API Key、可选业务空间 ID可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-018
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-018/request_fields/2

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-048"></a>

## FIELD-048 配置版本

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

业务对象：`API-018`

字段：`reference-48`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。配置版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 配置版本
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：配置版本

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 配置版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-018
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-018/request_fields/3

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-049"></a>

## FIELD-049 保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

业务对象：`API-018`

字段：`reference-49`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 保存结果、应用 ID、业务空间 ID、密钥已配置状态及只读或失败原因（不返回密钥）可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-018
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-018/response_fields/0

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-050"></a>

## FIELD-050 enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

业务对象：`API-028`

字段：`reference-50`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- enterpriseVoice/list：validateType、departmentId 或 enterpriseId、timestamp、sign；start/limit 分页。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-028
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-028/request_fields/0

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-051"></a>

## FIELD-051 enterpriseVoice/getPresignedUrl：path，type=2 用于试听。

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

业务对象：`API-028`

字段：`reference-51`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。enterpriseVoice/getPresignedUrl：path，type=2 用于试听。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- enterpriseVoice/getPresignedUrl：path，type=2 用于试听。
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：enterpriseVoice/getPresignedUrl：path，type=2 用于试听。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- enterpriseVoice/getPresignedUrl：path，type=2 用于试听。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-028
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-028/request_fields/1

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-052"></a>

## FIELD-052 task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

业务对象：`API-028`

字段：`reference-52`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- task/create、task/update：可选 String customerVoice，取资源 path；task/get 按 taskId 回查。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-028
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-028/request_fields/2

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-053"></a>

## FIELD-053 企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

业务对象：`API-028`

字段：`reference-53`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企业资源：path、voiceName、auditStatus；试听返回短期 URL；任务详情返回 customerVoice。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-028
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-028/response_fields/0

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-054"></a>

## FIELD-054 目标企业及授权应用身份，实际部门或分页参数待核。

单功能页面／局部明确关联：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)

业务对象：`API-031`

字段：`reference-54`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。目标企业及授权应用身份，实际部门或分页参数待核。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 目标企业及授权应用身份，实际部门或分页参数待核。
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：目标企业及授权应用身份，实际部门或分页参数待核。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 目标企业及授权应用身份，实际部门或分页参数待核。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-031
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-031/request_fields/0

局部说明：[LOCAL-007](local-logic/LOCAL-007.md)

任务：

测试：CHECK-AC-016-AUTH

<a id="FIELD-055"></a>

## FIELD-055 候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。

单功能页面／局部明确关联：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)

业务对象：`API-031`

字段：`reference-55`

类型：接口证据字段

格式/枚举/单位/精度：业务接口证据条目。原值、单位、是否必填与真实供应商合同逐项核对。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。

### 来源与计算

来源类型：external

规则：在取得当前接口版本的有效数据时，按原业务对象与上下文使用该值。

依赖字段：无

### 保存与更新

方式：external

物理映射：由开发补充

业务保存或更新时机：按原业务操作提交或接收。当前字段清单本身不形成持久化记录。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 候选成员 UserID 及姓名、部门的展示能力；项目真实字段与格式待核。可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- blueprint/api-index.json#API-031
- documentation/README.md#取证与基线

来源条目：
- interfaces:API-031/response_fields/0

局部说明：[LOCAL-007](local-logic/LOCAL-007.md)

任务：

测试：CHECK-AC-016-AUTH

<a id="FIELD-056"></a>

## FIELD-056 内部账号与所属租户

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-56`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。操作对象为当前有权租户内的内部账号。 内部账号与所属租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 操作对象为当前有权租户内的内部账号。 内部账号与所属租户
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：操作对象为当前有权租户内的内部账号。 内部账号与所属租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 内部账号与所属租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/0

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-057"></a>

## FIELD-057 账号用途

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-57`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。区分业务作业账号和纯管理账号，用于适用不同权限校验。 账号用途

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 区分业务作业账号和纯管理账号，用于适用不同权限校验。 账号用途
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：区分业务作业账号和纯管理账号，用于适用不同权限校验。 账号用途

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 账号用途可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/1

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-058"></a>

## FIELD-058 作业能力

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-58`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。作业账号至少选择 AI 外呼或云呼叫其中一项，也可双开。 作业能力

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 作业账号至少选择 AI 外呼或云呼叫其中一项，也可双开。 作业能力
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：作业账号至少选择 AI 外呼或云呼叫其中一项，也可双开。 作业能力

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 作业能力可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/2

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-059"></a>

## FIELD-059 AliCTI 接入有效性

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-59`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。启用云呼叫时核验账号所属租户的有效接入事实。应用接入中的云外呼账号登记由 PAGE-056 承载；有效性的正式取证方式由 ISSUE-003 核验。 AliCTI 接入有效性

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 启用云呼叫时核验账号所属租户的有效接入事实。应用接入中的云外呼账号登记由 PAGE-056 承载；有效性的正式取证方式由 ISSUE-003 核验。 AliCTI 接入有效性
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：启用云呼叫时核验账号所属租户的有效接入事实。应用接入中的云外呼账号登记由 PAGE-056 承载；有效性的正式取证方式由 ISSUE-003 核验。 AliCTI 接入有效性

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- AliCTI 接入有效性可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/3

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-060"></a>

## FIELD-060 管理角色授权

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-60`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。纯管理账号的管理入口按角色权限办理。 管理角色授权

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 纯管理账号的管理入口按角色权限办理。 管理角色授权
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：纯管理账号的管理入口按角色权限办理。 管理角色授权

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 管理角色授权可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/4

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-061"></a>

## FIELD-061 当前企微关联

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-61`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。回显当前企微成员；旧记录缺企业 ID 时保留原成员 ID，仍可显式换绑或清空。 当前企微关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 回显当前企微成员；旧记录缺企业 ID 时保留原成员 ID，仍可显式换绑或清空。 当前企微关联
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：回显当前企微成员；旧记录缺企业 ID 时保留原成员 ID，仍可显式换绑或清空。 当前企微关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前企微关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/5

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-062"></a>

## FIELD-062 通讯录候选

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-62`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示姓名、企微账号和部门；按姓名或账号搜索，只能单选有效授权成员。 通讯录候选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示姓名、企微账号和部门；按姓名或账号搜索，只能单选有效授权成员。 通讯录候选
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示姓名、企微账号和部门；按姓名或账号搜索，只能单选有效授权成员。 通讯录候选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通讯录候选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/6

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-063"></a>

## FIELD-063 企微绑定身份

单功能页面／局部明确关联：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)
- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

业务对象：`PAGE-2003`

字段：`reference-63`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。新绑或换绑按 CorpID + UserID 保存，不提交姓名匹配；不影响其他账号配置。 企微绑定身份

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新绑或换绑按 CorpID + UserID 保存，不提交姓名匹配；不影响其他账号配置。 企微绑定身份
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新绑或换绑按 CorpID + UserID 保存，不提交姓名匹配；不影响其他账号配置。 企微绑定身份

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企微绑定身份可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2003
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2003/fields/7

局部说明：[LOCAL-005](local-logic/LOCAL-005.md)

任务：

测试：CHECK-AC-009-AUTH

<a id="FIELD-064"></a>

## FIELD-064 业务分类

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)
- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

业务对象：`PAGE-2006`

字段：`reference-64`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。同一租户和二级分类的各套分配规则、来件来源共用本分类导入字段。 业务分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 同一租户和二级分类的各套分配规则、来件来源共用本分类导入字段。 业务分类
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：同一租户和二级分类的各套分配规则、来件来源共用本分类导入字段。 业务分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 业务分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2006
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2006/fields/0

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-065"></a>

## FIELD-065 导入和填写字段

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)
- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

业务对象：`PAGE-2006`

字段：`reference-65`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。分别关联适用字段，来件映射从字段配置读取，回访按填写字段使用。 导入和填写字段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 分别关联适用字段，来件映射从字段配置读取，回访按填写字段使用。 导入和填写字段
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：分别关联适用字段，来件映射从字段配置读取，回访按填写字段使用。 导入和填写字段

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 导入和填写字段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2006
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2006/fields/1

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-066"></a>

## FIELD-066 保存分类场景应用关联

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)
- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

业务对象：`PAGE-2006`

字段：`reference-66`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 保存分类场景应用关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 保存分类场景应用关联
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 保存分类场景应用关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 保存分类场景应用关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2006
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2006/fields/2

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-067"></a>

## FIELD-067 原会话编号

单功能页面／局部明确关联：

- [继续本人已存在的原通话 · FUNC\-090](features/FUNC-090.md)

业务对象：`PAGE-21005`

字段：`reference-67`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。继续原始通话前须与当前账号及租户一致。 原会话编号

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 继续原始通话前须与当前账号及租户一致。 原会话编号
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：继续原始通话前须与当前账号及租户一致。 原会话编号

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原会话编号可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21005
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21005/fields/0

局部说明：[LOCAL-090](local-logic/LOCAL-090.md)

任务：

测试：CHECK-AC-290-QUEUE

<a id="FIELD-068"></a>

## FIELD-068 原草稿

单功能页面／局部明确关联：

- [继续本人已存在的原通话 · FUNC\-090](features/FUNC-090.md)

业务对象：`PAGE-21005`

字段：`reference-68`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。有权情况下沿原会话显示未提交内容。 原草稿

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 有权情况下沿原会话显示未提交内容。 原草稿
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：有权情况下沿原会话显示未提交内容。 原草稿

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原草稿可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21005
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21005/fields/1

局部说明：[LOCAL-090](local-logic/LOCAL-090.md)

任务：

测试：CHECK-AC-290-QUEUE

<a id="FIELD-069"></a>

## FIELD-069 字典类别

单功能页面／局部明确关联：

- [查看基础数据字典类别及字典项 · FUNC\-091](features/FUNC-091.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存基础数据字典项 · FUNC\-092](features/FUNC-092.md)
- [启停基础数据字典项 · FUNC\-093](features/FUNC-093.md)
- [删除未被引用的基础字典项 · FUNC\-094](features/FUNC-094.md)
- [确认导入有效基础字典项 · FUNC\-095](features/FUNC-095.md)
- [导出所选基础字典项 · FUNC\-096](features/FUNC-096.md)

业务对象：`PAGE-21007`

字段：`reference-69`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。现行十类为接触状态、回访结果、意向车系、预外呼通话状态、通话状态、异常原因、意向等级、线索状态、赛马门店及赛马小组。 字典类别

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 现行十类为接触状态、回访结果、意向车系、预外呼通话状态、通话状态、异常原因、意向等级、线索状态、赛马门店及赛马小组。 字典类别
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：现行十类为接触状态、回访结果、意向车系、预外呼通话状态、通话状态、异常原因、意向等级、线索状态、赛马门店及赛马小组。 字典类别

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 字典类别可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21007
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21007/fields/0

局部说明：[LOCAL-091](local-logic/LOCAL-091.md)

任务：

测试：CHECK-AC-291-FIELDS

<a id="FIELD-070"></a>

## FIELD-070 字典项

单功能页面／局部明确关联：

- [查看基础数据字典类别及字典项 · FUNC\-091](features/FUNC-091.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存基础数据字典项 · FUNC\-092](features/FUNC-092.md)
- [启停基础数据字典项 · FUNC\-093](features/FUNC-093.md)
- [删除未被引用的基础字典项 · FUNC\-094](features/FUNC-094.md)
- [确认导入有效基础字典项 · FUNC\-095](features/FUNC-095.md)
- [导出所选基础字典项 · FUNC\-096](features/FUNC-096.md)

业务对象：`PAGE-21007`

字段：`reference-70`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。固定编码、显示名称、权重外的排序、启停、说明和引用；关联字段按类别提供。 字典项

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 固定编码、显示名称、权重外的排序、启停、说明和引用；关联字段按类别提供。 字典项
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：固定编码、显示名称、权重外的排序、启停、说明和引用；关联字段按类别提供。 字典项

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 字典项可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21007
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21007/fields/1

局部说明：[LOCAL-091](local-logic/LOCAL-091.md)

任务：

测试：CHECK-AC-291-FIELDS

<a id="FIELD-071"></a>

## FIELD-071 适用类导入

单功能页面／局部明确关联：

- [查看基础数据字典类别及字典项 · FUNC\-091](features/FUNC-091.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存基础数据字典项 · FUNC\-092](features/FUNC-092.md)
- [启停基础数据字典项 · FUNC\-093](features/FUNC-093.md)
- [删除未被引用的基础字典项 · FUNC\-094](features/FUNC-094.md)
- [确认导入有效基础字典项 · FUNC\-095](features/FUNC-095.md)
- [导出所选基础字典项 · FUNC\-096](features/FUNC-096.md)

业务对象：`PAGE-21007`

字段：`reference-71`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。文件格式、模式、逐行校验与实际保存结果。 适用类导入

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 文件格式、模式、逐行校验与实际保存结果。 适用类导入
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：文件格式、模式、逐行校验与实际保存结果。 适用类导入

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 适用类导入可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21007
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21007/fields/2

局部说明：[LOCAL-091](local-logic/LOCAL-091.md)

任务：

测试：CHECK-AC-291-FIELDS

<a id="FIELD-072"></a>

## FIELD-072 选择门店来源并保存门店

单功能页面／局部明确关联：

- [查看基础数据字典类别及字典项 · FUNC\-091](features/FUNC-091.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存基础数据字典项 · FUNC\-092](features/FUNC-092.md)
- [启停基础数据字典项 · FUNC\-093](features/FUNC-093.md)
- [删除未被引用的基础字典项 · FUNC\-094](features/FUNC-094.md)
- [确认导入有效基础字典项 · FUNC\-095](features/FUNC-095.md)
- [导出所选基础字典项 · FUNC\-096](features/FUNC-096.md)

业务对象：`PAGE-21007`

字段：`reference-72`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-517 从本品牌启用的门店查询接口选择真实候选，文本编码保留前导零；不按门店名称推断，地址缺失不补造，旧编码和有效配置不被重建。 AC-518 新增/重关联及导入复核同次有效查询，保存来源和门店快照；已用来源受引用保护。原型适配器不是生产接口证据。 选择门店来源并保存门店

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-517 从本品牌启用的门店查询接口选择真实候选，文本编码保留前导零；不按门店名称推断，地址缺失不补造，旧编码和有效配置不被重建。 AC-518 新增/重关联及导入复核同次有效查询，保存来源和门店快照；已用来源受引用保护。原型适配器不是生产接口证据。 选择门店来源并保存门店
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-517 从本品牌启用的门店查询接口选择真实候选，文本编码保留前导零；不按门店名称推断，地址缺失不补造，旧编码和有效配置不被重建。 AC-518 新增/重关联及导入复核同次有效查询，保存来源和门店快照；已用来源受引用保护。原型适配器不是生产接口证据。 选择门店来源并保存门店

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 选择门店来源并保存门店可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21007
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21007/fields/3

局部说明：[LOCAL-091](local-logic/LOCAL-091.md)

任务：

测试：CHECK-AC-291-FIELDS

<a id="FIELD-073"></a>

## FIELD-073 待指派原任务及轮次

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`PAGE-21008`

字段：`reference-73`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。核对本租户原培育任务、当前轮次、承接方式、已有坐席及待指派原因。按实际场景区分企微待指定和待改派。 待指派原任务及轮次

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 核对本租户原培育任务、当前轮次、承接方式、已有坐席及待指派原因。按实际场景区分企微待指定和待改派。 待指派原任务及轮次
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：核对本租户原培育任务、当前轮次、承接方式、已有坐席及待指派原因。按实际场景区分企微待指定和待改派。 待指派原任务及轮次

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 待指派原任务及轮次可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21008
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21008/fields/0

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-074"></a>

## FIELD-074 拟指派坐席与承接资格

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`PAGE-21008`

字段：`reference-74`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 提交时核对当前租户、品牌和原轮资格。企微坐席须启用、绑定有效内部账号、具备培育工作台权限并关联有效企微账号。待下发按该轮资格提供候选。 拟指派坐席与承接资格

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 提交时核对当前租户、品牌和原轮资格。企微坐席须启用、绑定有效内部账号、具备培育工作台权限并关联有效企微账号。待下发按该轮资格提供候选。 拟指派坐席与承接资格
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：人工外呼先核对租户工作时段，再核对当天有效排班和本轮承接资格。 提交时核对当前租户、品牌和原轮资格。企微坐席须启用、绑定有效内部账号、具备培育工作台权限并关联有效企微账号。待下发按该轮资格提供候选。 拟指派坐席与承接资格

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 拟指派坐席与承接资格可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21008
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21008/fields/1

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-075"></a>

## FIELD-075 指派结果

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`PAGE-21008`

字段：`reference-75`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。有效提交保存原任务、当前轮、绑定版本和原分支关联，企微轮保留原企微回访 ID。结果交承接坐席在培育工作台办理。资格失效或越权时，原待办及承接关系继续可核对。 指派结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 有效提交保存原任务、当前轮、绑定版本和原分支关联，企微轮保留原企微回访 ID。结果交承接坐席在培育工作台办理。资格失效或越权时，原待办及承接关系继续可核对。 指派结果
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：有效提交保存原任务、当前轮、绑定版本和原分支关联，企微轮保留原企微回访 ID。结果交承接坐席在培育工作台办理。资格失效或越权时，原待办及承接关系继续可核对。 指派结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 指派结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21008
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21008/fields/2

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-076"></a>

## FIELD-076 下发事项待指派

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`PAGE-21008`

字段：`reference-76`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原任务同轮已产生下发待确认、待核或提审事项且缺负责人时，按权限指派合格坐席。原门店选择、已确认范围和待办原因保留。 下发事项待指派

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原任务同轮已产生下发待确认、待核或提审事项且缺负责人时，按权限指派合格坐席。原门店选择、已确认范围和待办原因保留。 下发事项待指派
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原任务同轮已产生下发待确认、待核或提审事项且缺负责人时，按权限指派合格坐席。原门店选择、已确认范围和待办原因保留。 下发事项待指派

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发事项待指派可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21008
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21008/fields/3

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-077"></a>

## FIELD-077 批次、线索、任务与场景页签

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`PAGE-21008`

字段：`reference-77`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。「待分配」合并人工外呼待分配和下发坐席待指派，按办理类型区分；企微待指定、企微待改派和待管理员判断各有独立页签。 按导入批次、本地线索编码、任务 ID、客户或电话搜索。查询、计数、导出、关联来件、详情和指派按实际分组；保留原任务、轮次、业务状态和各自资格。 批次、线索、任务与场景页签

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 「待分配」合并人工外呼待分配和下发坐席待指派，按办理类型区分；企微待指定、企微待改派和待管理员判断各有独立页签。 按导入批次、本地线索编码、任务 ID、客户或电话搜索。查询、计数、导出、关联来件、详情和指派按实际分组；保留原任务、轮次、业务状态和各自资格。 批次、线索、任务与场景页签
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：「待分配」合并人工外呼待分配和下发坐席待指派，按办理类型区分；企微待指定、企微待改派和待管理员判断各有独立页签。 按导入批次、本地线索编码、任务 ID、客户或电话搜索。查询、计数、导出、关联来件、详情和指派按实际分组；保留原任务、轮次、业务状态和各自资格。 批次、线索、任务与场景页签

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 批次、线索、任务与场景页签可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21008
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21008/fields/4

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-078"></a>

## FIELD-078 目标培育模板

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-78`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通过清洗后引用同二级分类的可用培育模板状态和版本。第二步可直接创建或引用模板，并在共用编辑器中维护策略树。 目标培育模板

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通过清洗后引用同二级分类的可用培育模板状态和版本。第二步可直接创建或引用模板，并在共用编辑器中维护策略树。 目标培育模板
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通过清洗后引用同二级分类的可用培育模板状态和版本。第二步可直接创建或引用模板，并在共用编辑器中维护策略树。 目标培育模板

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 目标培育模板可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/0

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-079"></a>

## FIELD-079 业务二级分类

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-79`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。新建采用一级和二级业务分类目录级联。同一二级分类可保存多套分配规则，各套用于明确引用。 业务二级分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新建采用一级和二级业务分类目录级联。同一二级分类可保存多套分配规则，各套用于明确引用。 业务二级分类
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新建采用一级和二级业务分类目录级联。同一二级分类可保存多套分配规则，各套用于明确引用。 业务二级分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 业务二级分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/1

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-080"></a>

## FIELD-080 草稿分类与名称

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-80`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 草稿分类与名称可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/10

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-081"></a>

## FIELD-081 预评级比较方式

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-81`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 预评级比较方式可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/11

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-082"></a>

## FIELD-082 下发本轮意向等级集合

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-82`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发本轮意向等级集合可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/12

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-083"></a>

## FIELD-083 规则业务编码

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-83`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按当前规则、二级分类及版本回显导入字段和外部业务编码。生成字段 ID 不在此改写，留空按现有默认名。 规则业务编码

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按当前规则、二级分类及版本回显导入字段和外部业务编码。生成字段 ID 不在此改写，留空按现有默认名。 规则业务编码
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按当前规则、二级分类及版本回显导入字段和外部业务编码。生成字段 ID 不在此改写，留空按现有默认名。 规则业务编码

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 规则业务编码可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/13

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-084"></a>

## FIELD-084 流入条件与去向

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-84`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按来件字典、R 渠道和线索状态等字段配置，支持一组条件组合及字典标准值多选。 流入条件与去向

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按来件字典、R 渠道和线索状态等字段配置，支持一组条件组合及字典标准值多选。 流入条件与去向
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按来件字典、R 渠道和线索状态等字段配置，支持一组条件组合及字典标准值多选。 流入条件与去向

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 流入条件与去向可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/2

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-085"></a>

## FIELD-085 在途任务过滤

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-85`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。在区块标题旁提供作用域提示，说明在本租户、同品牌内可跨二级分类和分配规则查询在途任务，待下发也算在途。开关初始开启，只控制异源同号过滤。同一来源应用及来源线索编号唯一命中时仍接续原任务。 在途任务过滤

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 在区块标题旁提供作用域提示，说明在本租户、同品牌内可跨二级分类和分配规则查询在途任务，待下发也算在途。开关初始开启，只控制异源同号过滤。同一来源应用及来源线索编号唯一命中时仍接续原任务。 在途任务过滤
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：在区块标题旁提供作用域提示，说明在本租户、同品牌内可跨二级分类和分配规则查询在途任务，待下发也算在途。开关初始开启，只控制异源同号过滤。同一来源应用及来源线索编号唯一命中时仍接续原任务。 在途任务过滤

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 在途任务过滤可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/3

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-086"></a>

## FIELD-086 同号固定窗口

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-86`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。在区块标题旁提供作用域提示，说明通过在途检查后，按本租户、同品牌、同二级分类及同一分配规则稳定 ID 判断同号，规则升级沿用原 ID。窗口从首笔实际建任务来件的留资时间起算，可选 5、10、15、30、60、90、120 分钟及 1、3 天。首条建任务方式下，窗口内其余放行来件关联首条任务。 同号固定窗口

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 在区块标题旁提供作用域提示，说明通过在途检查后，按本租户、同品牌、同二级分类及同一分配规则稳定 ID 判断同号，规则升级沿用原 ID。窗口从首笔实际建任务来件的留资时间起算，可选 5、10、15、30、60、90、120 分钟及 1、3 天。首条建任务方式下，窗口内其余放行来件关联首条任务。 同号固定窗口
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：在区块标题旁提供作用域提示，说明通过在途检查后，按本租户、同品牌、同二级分类及同一分配规则稳定 ID 判断同号，规则升级沿用原 ID。窗口从首笔实际建任务来件的留资时间起算，可选 5、10、15、30、60、90、120 分钟及 1、3 天。首条建任务方式下，窗口内其余放行来件关联首条任务。 同号固定窗口

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同号固定窗口可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/4

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-087"></a>

## FIELD-087 分配规则 ID

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-87`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。规则保存后可查看和引用其稳定 ID，同一规则跨版本沿用。 分配规则 ID

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 规则保存后可查看和引用其稳定 ID，同一规则跨版本沿用。 分配规则 ID
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：规则保存后可查看和引用其稳定 ID，同一规则跨版本沿用。 分配规则 ID

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 分配规则 ID可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/5

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-088"></a>

## FIELD-088 第二步共用的树形编辑区

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-88`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展现接入组、各父策略直属后续组和可手工选配的末位兜底。普通策略支持不限。各新增入口使用标明规则类型和父策略的配置弹窗。 第二步共用的树形编辑区

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展现接入组、各父策略直属后续组和可手工选配的末位兜底。普通策略支持不限。各新增入口使用标明规则类型和父策略的配置弹窗。 第二步共用的树形编辑区
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展现接入组、各父策略直属后续组和可手工选配的末位兜底。普通策略支持不限。各新增入口使用标明规则类型和父策略的配置弹窗。 第二步共用的树形编辑区

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 第二步共用的树形编辑区可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/6

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-089"></a>

## FIELD-089 下发模板引用

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-89`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。第二步采用策略上下文弹窗集中引用或新建下发模板，页面仅提供简洁入口及当前引用状态。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 下发模板引用

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 第二步采用策略上下文弹窗集中引用或新建下发模板，页面仅提供简洁入口及当前引用状态。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 下发模板引用
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：第二步采用策略上下文弹窗集中引用或新建下发模板，页面仅提供简洁入口及当前引用状态。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 下发模板引用

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发模板引用可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/7

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-090"></a>

## FIELD-090 处理方式、适用任务与上一轮条件

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-90`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。第二步先选当前动作。人工紧接人工分配规则，AI 和预外呼分别紧接本租户可用任务。进入直属后续策略时，再按已绑定父动作查其条件字典和适用事实；接入组使用原来件。父动作变更时刷新相关选项，保留草稿并提示重选失效值。 处理方式、适用任务与上一轮条件

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 第二步先选当前动作。人工紧接人工分配规则，AI 和预外呼分别紧接本租户可用任务。进入直属后续策略时，再按已绑定父动作查其条件字典和适用事实；接入组使用原来件。父动作变更时刷新相关选项，保留草稿并提示重选失效值。 处理方式、适用任务与上一轮条件
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：第二步先选当前动作。人工紧接人工分配规则，AI 和预外呼分别紧接本租户可用任务。进入直属后续策略时，再按已绑定父动作查其条件字典和适用事实；接入组使用原来件。父动作变更时刷新相关选项，保留草稿并提示重选失效值。 处理方式、适用任务与上一轮条件

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 处理方式、适用任务与上一轮条件可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/8

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-091"></a>

## FIELD-091 配置状态与筛选

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`PAGE-21011`

字段：`reference-91`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 配置状态与筛选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21011
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21011/fields/9

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-092"></a>

## FIELD-092 一级分类 → 二级分类

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-92`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。培育策略新建入口及列表展示当前品牌可见的全部一级分类，包括暂无可用二级的一级。选中一级只展示它下的可用二级，切换一级清空之前的二级；保存仍绑定原来的二级，不擅自改已有模板或历史版本。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 培育策略新建入口及列表展示当前品牌可见的全部一级分类，包括暂无可用二级的一级。选中一级只展示它下的可用二级，切换一级清空之前的二级；保存仍绑定原来的二级，不擅自改已有模板或历史版本。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：培育策略新建入口及列表展示当前品牌可见的全部一级分类，包括暂无可用二级的一级。选中一级只展示它下的可用二级，切换一级清空之前的二级；保存仍绑定原来的二级，不擅自改已有模板或历史版本。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 一级分类 → 二级分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/0

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-093"></a>

## FIELD-093 业务二级分类、模板版本和下发引用

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-93`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。从当前租户选择二级业务分类及培育模板版本。下发模板从策略上下文弹窗引用、新建或编辑，并随培育配置保存。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 业务二级分类、模板版本和下发引用

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 从当前租户选择二级业务分类及培育模板版本。下发模板从策略上下文弹窗引用、新建或编辑，并随培育配置保存。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 业务二级分类、模板版本和下发引用
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：从当前租户选择二级业务分类及培育模板版本。下发模板从策略上下文弹窗引用、新建或编辑，并随培育配置保存。 目标渠道、接收系统、条件、字段与审核设置共用下发模板编辑表单，新版本启用时使用相同校验。 业务二级分类、模板版本和下发引用

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 业务二级分类、模板版本和下发引用可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/1

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-094"></a>

## FIELD-094 接入直发对象与意向门店

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-94`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。接入直发配置内部门店租户或外部系统两类对象，外部系统需选具体模拟目标。门店取清洗后的来件意向门店。内部按意向门店匹配唯一有效且有权接收的同品牌门店租户。按绑定模板审核开关办理。 接入直发对象与意向门店

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 接入直发配置内部门店租户或外部系统两类对象，外部系统需选具体模拟目标。门店取清洗后的来件意向门店。内部按意向门店匹配唯一有效且有权接收的同品牌门店租户。按绑定模板审核开关办理。 接入直发对象与意向门店
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：接入直发配置内部门店租户或外部系统两类对象，外部系统需选具体模拟目标。门店取清洗后的来件意向门店。内部按意向门店匹配唯一有效且有权接收的同品牌门店租户。按绑定模板审核开关办理。 接入直发对象与意向门店

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接入直发对象与意向门店可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/10

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-095"></a>

## FIELD-095 处理方式、适用任务与上一轮条件

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-95`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。处理方式和该动作的目标在条件前配置。直属后续条件字典来自绑定父策略的对应任务及既有适用业务配置。父来源变化后刷新相关选项，提示重选已失效值；目录部分可读时展示可核对项并保留草稿。 处理方式、适用任务与上一轮条件

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 处理方式和该动作的目标在条件前配置。直属后续条件字典来自绑定父策略的对应任务及既有适用业务配置。父来源变化后刷新相关选项，提示重选已失效值；目录部分可读时展示可核对项并保留草稿。 处理方式、适用任务与上一轮条件
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：处理方式和该动作的目标在条件前配置。直属后续条件字典来自绑定父策略的对应任务及既有适用业务配置。父来源变化后刷新相关选项，提示重选已失效值；目录部分可读时展示可核对项并保留草稿。 处理方式、适用任务与上一轮条件

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 处理方式、适用任务与上一轮条件可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/11

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-096"></a>

## FIELD-096 配置状态与筛选

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-96`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 配置状态与筛选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/12

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-097"></a>

## FIELD-097 草稿分类与名称

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-97`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 草稿分类与名称可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/13

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-098"></a>

## FIELD-098 预评级比较方式

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-98`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新条件大于、小于、等于，历史不等于保留原版，完整保存或启用复核已配置系统及范围，草稿可暂缺。 预评级比较方式

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 预评级比较方式可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/14

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-099"></a>

## FIELD-099 下发本轮意向等级集合

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-99`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发本轮意向等级集合可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/15

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-100"></a>

## FIELD-100 AI场景/任务候选与配置入口

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-100`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按当前租户品牌及授权目录选择稳定ID；新增配置AI场景在新标签页打开，保留当前草稿，返回显式刷新，不自动保存或替换。 AI场景/任务候选与配置入口

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按当前租户品牌及授权目录选择稳定ID；新增配置AI场景在新标签页打开，保留当前草稿，返回显式刷新，不自动保存或替换。 AI场景/任务候选与配置入口
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按当前租户品牌及授权目录选择稳定ID；新增配置AI场景在新标签页打开，保留当前草稿，返回显式刷新，不自动保存或替换。 AI场景/任务候选与配置入口

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- AI场景/任务候选与配置入口可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/16

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-101"></a>

## FIELD-101 接入策略与当前父策略的后续组

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-101`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。接入的来件条件读取本次来件。明确未命中下发后，直属后续组读取同一任务已完成父轮的通话状态、回访结果、线索状态、意向及适用标签，沿父策略的绑定来源核对可选项。两组适用预评级时，运行以本次有效查询结果为准。 接入策略与当前父策略的后续组

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 接入的来件条件读取本次来件。明确未命中下发后，直属后续组读取同一任务已完成父轮的通话状态、回访结果、线索状态、意向及适用标签，沿父策略的绑定来源核对可选项。两组适用预评级时，运行以本次有效查询结果为准。 接入策略与当前父策略的后续组
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：接入的来件条件读取本次来件。明确未命中下发后，直属后续组读取同一任务已完成父轮的通话状态、回访结果、线索状态、意向及适用标签，沿父策略的绑定来源核对可选项。两组适用预评级时，运行以本次有效查询结果为准。 接入策略与当前父策略的后续组

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接入策略与当前父策略的后续组可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/2

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-102"></a>

## FIELD-102 同组优先级和末位兜底

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-102`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。同父普通策略可上移、下移，与其他组独立。接入和各后续组可以手动添加或移除一个末位兜底。兜底无条件及直属后续组。 同组优先级和末位兜底

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 同父普通策略可上移、下移，与其他组独立。接入和各后续组可以手动添加或移除一个末位兜底。兜底无条件及直属后续组。 同组优先级和末位兜底
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：同父普通策略可上移、下移，与其他组独立。接入和各后续组可以手动添加或移除一个末位兜底。兜底无条件及直属后续组。 同组优先级和末位兜底

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同组优先级和末位兜底可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/3

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-103"></a>

## FIELD-103 普通策略条件及「不限」

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-103`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。可用具体字段配置与、或、非组合。选择「不限」时省略比较方式和比较值，混合条件略过该行。只有「不限」时沿普通策略优先级匹配。 普通策略条件及「不限」

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 可用具体字段配置与、或、非组合。选择「不限」时省略比较方式和比较值，混合条件略过该行。只有「不限」时沿普通策略优先级匹配。 普通策略条件及「不限」
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：可用具体字段配置与、或、非组合。选择「不限」时省略比较方式和比较值，混合条件略过该行。只有「不限」时沿普通策略优先级匹配。 普通策略条件及「不限」

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 普通策略条件及「不限」可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/4

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-104"></a>

## FIELD-104 策略动作与下一步

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-104`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。接入支持按可用培育方式继续、转冷、下发与转待处理。兜底可人工、预外呼、AI、企微或培育结束，接入兜底可用接入终止去向。各轮完成先按下发模板判定，未命中或无配置时继续判断后续组。 策略动作与下一步

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 接入支持按可用培育方式继续、转冷、下发与转待处理。兜底可人工、预外呼、AI、企微或培育结束，接入兜底可用接入终止去向。各轮完成先按下发模板判定，未命中或无配置时继续判断后续组。 策略动作与下一步
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：接入支持按可用培育方式继续、转冷、下发与转待处理。兜底可人工、预外呼、AI、企微或培育结束，接入兜底可用接入终止去向。各轮完成先按下发模板判定，未命中或无配置时继续判断后续组。 策略动作与下一步

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 策略动作与下一步可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/5

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-105"></a>

## FIELD-105 外呼、转冷及人工分配目标

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-105`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。先选当前处理方式。人工紧接人工分配规则并按固定在线前置逐级筛选；AI 和预外呼分别紧接本租户及品牌当前可用的对应任务；转冷紧接本租户冷线索分类的可用分配规则。 外呼、转冷及人工分配目标

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 先选当前处理方式。人工紧接人工分配规则并按固定在线前置逐级筛选；AI 和预外呼分别紧接本租户及品牌当前可用的对应任务；转冷紧接本租户冷线索分类的可用分配规则。 外呼、转冷及人工分配目标
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：先选当前处理方式。人工紧接人工分配规则并按固定在线前置逐级筛选；AI 和预外呼分别紧接本租户及品牌当前可用的对应任务；转冷紧接本租户冷线索分类的可用分配规则。 外呼、转冷及人工分配目标

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 外呼、转冷及人工分配目标可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/6

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-106"></a>

## FIELD-106 旧平铺模板的转换与版本

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-106`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。查看旧模板后由配置人员主动操作「改用树形配置」。可适用的接入规则带入编辑草稿，原全局续轮规则在历史版本中可查，按父策略完成配置后保存新版本。 旧平铺模板的转换与版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 查看旧模板后由配置人员主动操作「改用树形配置」。可适用的接入规则带入编辑草稿，原全局续轮规则在历史版本中可查，按父策略完成配置后保存新版本。 旧平铺模板的转换与版本
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：查看旧模板后由配置人员主动操作「改用树形配置」。可适用的接入规则带入编辑草稿，原全局续轮规则在历史版本中可查，按父策略完成配置后保存新版本。 旧平铺模板的转换与版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 旧平铺模板的转换与版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/7

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-107"></a>

## FIELD-107 上一轮通话标签

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-107`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。直属后续组按已绑定父动作取父轮适用标签。AI、人工和预外呼分别使用同原任务同父轮的对应话单或回访信息。企微分支显示其适用回包字段。 上一轮通话标签

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 直属后续组按已绑定父动作取父轮适用标签。AI、人工和预外呼分别使用同原任务同父轮的对应话单或回访信息。企微分支显示其适用回包字段。 上一轮通话标签
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：直属后续组按已绑定父动作取父轮适用标签。AI、人工和预外呼分别使用同原任务同父轮的对应话单或回访信息。企微分支显示其适用回包字段。 上一轮通话标签

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 上一轮通话标签可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/8

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-108"></a>

## FIELD-108 预评级条件与应用接入提示

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)

业务对象：`PAGE-21012`

字段：`reference-108`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。选择条件时显示模板所属租户的预评分应用状态，保存前再次核对本租户已配置且当前范围可用。新比较方式限大于、小于、等于，历史不等于按原版兼容。配置缺失或范围不可核对时阻止完整保存及启用，保留输入或明确保存草稿并提示前往应用接入。 预评级条件与应用接入提示

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 选择条件时显示模板所属租户的预评分应用状态，保存前再次核对本租户已配置且当前范围可用。新比较方式限大于、小于、等于，历史不等于按原版兼容。配置缺失或范围不可核对时阻止完整保存及启用，保留输入或明确保存草稿并提示前往应用接入。 预评级条件与应用接入提示
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：选择条件时显示模板所属租户的预评分应用状态，保存前再次核对本租户已配置且当前范围可用。新比较方式限大于、小于、等于，历史不等于按原版兼容。配置缺失或范围不可核对时阻止完整保存及启用，保留输入或明确保存草稿并提示前往应用接入。 预评级条件与应用接入提示

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 预评级条件与应用接入提示可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21012
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21012/fields/9

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-109"></a>

## FIELD-109 一级分类 → 二级分类

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-109`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。下发配置新建入口及列表展示当前品牌可见的全部一级分类，按一级联动适用二级。没有可用二级时明确提示；既有模板回显所绑定的一级和二级，不重绑分类、模板或已在途任务。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 下发配置新建入口及列表展示当前品牌可见的全部一级分类，按一级联动适用二级。没有可用二级时明确提示；既有模板回显所绑定的一级和二级，不重绑分类、模板或已在途任务。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：下发配置新建入口及列表展示当前品牌可见的全部一级分类，按一级联动适用二级。没有可用二级时明确提示；既有模板回显所绑定的一级和二级，不重绑分类、模板或已在途任务。 无可用二级时提示空态，不从其它一级借用选项。 一级分类 → 二级分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 一级分类 → 二级分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/0

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-110"></a>

## FIELD-110 对应培育模板及下发模板版本

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-110`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存下发配置及培育模板对其唯一引用；建任务时绑定配置版本。 对应培育模板及下发模板版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存下发配置及培育模板对其唯一引用；建任务时绑定配置版本。 对应培育模板及下发模板版本
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存下发配置及培育模板对其唯一引用；建任务时绑定配置版本。 对应培育模板及下发模板版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 对应培育模板及下发模板版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/1

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-111"></a>

## FIELD-111 每类下发办理设置

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-111`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。每组分别维护审核开关、目标渠道与适用的外部接收系统，实选门店数由任务办理记录提供。 每类下发办理设置

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 每组分别维护审核开关、目标渠道与适用的外部接收系统，实选门店数由任务办理记录提供。 每类下发办理设置
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：每组分别维护审核开关、目标渠道与适用的外部接收系统，实选门店数由任务办理记录提供。 每类下发办理设置

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 每类下发办理设置可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/10

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-112"></a>

## FIELD-112 配置状态与筛选

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-112`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：启用、停用、草稿；草稿和停用不入新业务候选，原任务绑定不变。 配置状态与筛选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 配置状态与筛选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/11

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-113"></a>

## FIELD-113 草稿分类与名称

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-113`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存草稿只需当前可用二级分类及有效不重名名称，未完成条件、目标、引用可保留。 草稿分类与名称

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 草稿分类与名称可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/12

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-114"></a>

## FIELD-114 下发本轮意向等级集合

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-114`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：两类下发本轮意向等级多选，任一值命中满足该字段，其余条件与顺位不变，历史单值兼容。 下发本轮意向等级集合

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发本轮意向等级集合可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/13

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-115"></a>

## FIELD-115 AI 外呼判定字段与来源

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-115`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：新增 AI 外呼意向下发、低质线索下发规则时，条件字段可选择回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。「线索状态」退出新增条件选项。 已保存的 AI 外呼「线索状态」条件显示「原配置」，按原绑定版本、保存值和同轮 AI 事实执行。保留或移除该历史条件以实际模板配置为准。 回访结果与非负整数秒呼叫时长取本轮可核对的 AI 话单；意向等级取本轮 AI 结果，并按原模板保存时的品牌字典识别编码或名称。 中台标签仍可独立配置，按当前租户类型、供应商、二级分类和启用的标签映射核对。历史规则继续按原绑定版本执行。 须依赖该项才能判定且缺失、无法唯一关联或无法识别时，保留原轮待处理。未知值不得作为未命中，也不得以 0、其他轮次、其他租户或人工数据补齐。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新增 AI 外呼意向下发、低质线索下发规则时，条件字段可选择回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。「线索状态」退出新增条件选项。 已保存的 AI 外呼「线索状态」条件显示「原配置」，按原绑定版本、保存值和同轮 AI 事实执行。保留或移除该历史条件以实际模板配置为准。 回访结果与非负整数秒呼叫时长取本轮可核对的 AI 话单；意向等级取本轮 AI 结果，并按原模板保存时的品牌字典识别编码或名称。 中台标签仍可独立配置，按当前租户类型、供应商、二级分类和启用的标签映射核对。历史规则继续按原绑定版本执行。 须依赖该项才能判定且缺失、无法唯一关联或无法识别时，保留原轮待处理。未知值不得作为未命中，也不得以 0、其他轮次、其他租户或人工数据补齐。
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新增 AI 外呼意向下发、低质线索下发规则时，条件字段可选择回访结果（通话状态）、意向等级、呼叫时长（秒）和中台标签。「线索状态」退出新增条件选项。 已保存的 AI 外呼「线索状态」条件显示「原配置」，按原绑定版本、保存值和同轮 AI 事实执行。保留或移除该历史条件以实际模板配置为准。 回访结果与非负整数秒呼叫时长取本轮可核对的 AI 话单；意向等级取本轮 AI 结果，并按原模板保存时的品牌字典识别编码或名称。 中台标签仍可独立配置，按当前租户类型、供应商、二级分类和启用的标签映射核对。历史规则继续按原绑定版本执行。 须依赖该项才能判定且缺失、无法唯一关联或无法识别时，保留原轮待处理。未知值不得作为未命中，也不得以 0、其他轮次、其他租户或人工数据补齐。

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- AI 外呼判定字段与来源可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/14

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-116"></a>

## FIELD-116 下发字段取值方式

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-116`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。固定值读取当前启用的字段类型与选项。本轮回访或 AI 结果按对应渠道与原轮读取。界面仅显示当前取值方式的控件。 下发字段取值方式

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 固定值读取当前启用的字段类型与选项。本轮回访或 AI 结果按对应渠道与原轮读取。界面仅显示当前取值方式的控件。 下发字段取值方式
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：固定值读取当前启用的字段类型与选项。本轮回访或 AI 结果按对应渠道与原轮读取。界面仅显示当前取值方式的控件。 下发字段取值方式

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发字段取值方式可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/15

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-117"></a>

## FIELD-117 绑定版本与字段映射

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-117`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。任务创建时关联下发版本。模板按实际字段定义保存映射，适用直发字段从清洗后的来件取值。 绑定版本与字段映射

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 任务创建时关联下发版本。模板按实际字段定义保存映射，适用直发字段从清洗后的来件取值。 绑定版本与字段映射
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：任务创建时关联下发版本。模板按实际字段定义保存映射，适用直发字段从清洗后的来件取值。 绑定版本与字段映射

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 绑定版本与字段映射可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/2

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-118"></a>

## FIELD-118 下发类型及有序规则

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-118`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。意向下发及低质线索下发每组可配多条规则，按顺序取首条适用结果。评审中两类同时命中时优先意向下发。 下发类型及有序规则

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 意向下发及低质线索下发每组可配多条规则，按顺序取首条适用结果。评审中两类同时命中时优先意向下发。 下发类型及有序规则
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：意向下发及低质线索下发每组可配多条规则，按顺序取首条适用结果。评审中两类同时命中时优先意向下发。 下发类型及有序规则

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发类型及有序规则可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/3

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-119"></a>

## FIELD-119 条件字段及组合

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-119`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。规则使用本轮意向等级、通话状态、回访结果，每个字段在同一规则内只能使用一次。支持与、或、非。非取反整组与的结果，旧规则缺省为与。 条件字段及组合

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 规则使用本轮意向等级、通话状态、回访结果，每个字段在同一规则内只能使用一次。支持与、或、非。非取反整组与的结果，旧规则缺省为与。 条件字段及组合
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：规则使用本轮意向等级、通话状态、回访结果，每个字段在同一规则内只能使用一次。支持与、或、非。非取反整组与的结果，旧规则缺省为与。 条件字段及组合

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 条件字段及组合可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/4

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-120"></a>

## FIELD-120 规则新增和编辑

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-120`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。新增下发规则打开对应意向或低质线索下发弹窗，标题带类型与序号，确认加到当前草稿。 规则新增和编辑

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 新增下发规则打开对应意向或低质线索下发弹窗，标题带类型与序号，确认加到当前草稿。 规则新增和编辑
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：新增下发规则打开对应意向或低质线索下发弹窗，标题带类型与序号，确认加到当前草稿。 规则新增和编辑

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 规则新增和编辑可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/5

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-121"></a>

## FIELD-121 是否开启下发审核

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-121`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。每种业务类型独立保存。规则命中时普通下发登记原任务本轮事项；目标和必需字段齐全后，免审由系统自动发起，开审由负责坐席提审。零门店先进入下发待确认。接入直发沿原审核设置办理。 是否开启下发审核

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 每种业务类型独立保存。规则命中时普通下发登记原任务本轮事项；目标和必需字段齐全后，免审由系统自动发起，开审由负责坐席提审。零门店先进入下发待确认。接入直发沿原审核设置办理。 是否开启下发审核
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：每种业务类型独立保存。规则命中时普通下发登记原任务本轮事项；目标和必需字段齐全后，免审由系统自动发起，开审由负责坐席提审。零门店先进入下发待确认。接入直发沿原审核设置办理。 是否开启下发审核

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 是否开启下发审核可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/6

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-122"></a>

## FIELD-122 下发目标类型

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-122`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。选择内部租户或外部系统。常规内部保留类型，外部保留已选演示系统。接入直发在培育策略配置对象，由系统按清洗后意向门店解析固定门店。 下发目标类型

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 选择内部租户或外部系统。常规内部保留类型，外部保留已选演示系统。接入直发在培育策略配置对象，由系统按清洗后意向门店解析固定门店。 下发目标类型
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：选择内部租户或外部系统。常规内部保留类型，外部保留已选演示系统。接入直发在培育策略配置对象，由系统按清洗后意向门店解析固定门店。 下发目标类型

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发目标类型可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/7

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-123"></a>

## FIELD-123 下发至外部系统

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-123`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。从当前可用演示系统选择并保存具体对象。应用接入中的真实目录和实际交接合同待对接。 下发至外部系统

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 从当前可用演示系统选择并保存具体对象。应用接入中的真实目录和实际交接合同待对接。 下发至外部系统
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：从当前可用演示系统选择并保存具体对象。应用接入中的真实目录和实际交接合同待对接。 下发至外部系统

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发至外部系统可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/8

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-124"></a>

## FIELD-124 下发给内部租户

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`PAGE-21013`

字段：`reference-124`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存内部渠道。常规下发按本轮确认的门店编码逐店核对授权与接收资格。门店回同品牌总部时，一笔总部交接保留本轮多门店明细。 下发给内部租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存内部渠道。常规下发按本轮确认的门店编码逐店核对授权与接收资格。门店回同品牌总部时，一笔总部交接保留本轮多门店明细。 下发给内部租户
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存内部渠道。常规下发按本轮确认的门店编码逐店核对授权与接收资格。门店回同品牌总部时，一笔总部交接保留本轮多门店明细。 下发给内部租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发给内部租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/9

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY

<a id="FIELD-125"></a>

## FIELD-125 坐席

单功能页面／局部明确关联：

- [保存或清空本租户坐席评分 · FUNC\-060](features/FUNC-060.md)

业务对象：`PAGE-21014`

字段：`reference-125`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前有权租户内的坐席及姓名、编号。 坐席

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前有权租户内的坐席及姓名、编号。 坐席
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前有权租户内的坐席及姓名、编号。 坐席

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 坐席可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21014
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21014/fields/0

局部说明：[LOCAL-060](local-logic/LOCAL-060.md)

任务：

测试：CHECK-AC-239-SEAT

<a id="FIELD-126"></a>

## FIELD-126 人工评分

单功能页面／局部明确关联：

- [保存或清空本租户坐席评分 · FUNC\-060](features/FUNC-060.md)

业务对象：`PAGE-21014`

字段：`reference-126`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。录入 0–100 分的整数或小数，也可清空当前评分。分值超限时显示原因并保留已保存评分。 人工评分

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 录入 0–100 分的整数或小数，也可清空当前评分。分值超限时显示原因并保留已保存评分。 人工评分
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：录入 0–100 分的整数或小数，也可清空当前评分。分值超限时显示原因并保留已保存评分。 人工评分

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 人工评分可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21014
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21014/fields/1

局部说明：[LOCAL-060](local-logic/LOCAL-060.md)

任务：

测试：CHECK-AC-239-SEAT

<a id="FIELD-127"></a>

## FIELD-127 评分来源与更新时间

单功能页面／局部明确关联：

- [保存或清空本租户坐席评分 · FUNC\-060](features/FUNC-060.md)

业务对象：`PAGE-21014`

字段：`reference-127`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。由维护结果记录，当前原型来源为人工维护。 评分来源与更新时间

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 由维护结果记录，当前原型来源为人工维护。 评分来源与更新时间
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：由维护结果记录，当前原型来源为人工维护。 评分来源与更新时间

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 评分来源与更新时间可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21014
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21014/fields/2

局部说明：[LOCAL-060](local-logic/LOCAL-060.md)

任务：

测试：CHECK-AC-239-SEAT

<a id="FIELD-128"></a>

## FIELD-128 原申请门店集合与接收目标

单功能页面／局部明确关联：

- [查询下发审核申请 · FUNC\-079](features/FUNC-079.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过下发审核并发起下发 · FUNC\-080](features/FUNC-080.md)
- [驳回下发审核申请 · FUNC\-081](features/FUNC-081.md)

业务对象：`PAGE-21015`

字段：`reference-128`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。核对原任务、本轮、绑定版本、命中业务类型、拟发送门店明细、原渠道、接收目标和提交人。 原申请门店集合与接收目标

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 核对原任务、本轮、绑定版本、命中业务类型、拟发送门店明细、原渠道、接收目标和提交人。 原申请门店集合与接收目标
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：核对原任务、本轮、绑定版本、命中业务类型、拟发送门店明细、原渠道、接收目标和提交人。 原申请门店集合与接收目标

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原申请门店集合与接收目标可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21015
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21015/fields/0

局部说明：[LOCAL-079](local-logic/LOCAL-079.md)

任务：

测试：CHECK-AC-313-DELIVERY

<a id="FIELD-129"></a>

## FIELD-129 审核状态与原因

单功能页面／局部明确关联：

- [查询下发审核申请 · FUNC\-079](features/FUNC-079.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过下发审核并发起下发 · FUNC\-080](features/FUNC-080.md)
- [驳回下发审核申请 · FUNC\-081](features/FUNC-081.md)

业务对象：`PAGE-21015`

字段：`reference-129`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。审核人、时间、通过或驳回；驳回原因须填。 审核状态与原因

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 审核人、时间、通过或驳回；驳回原因须填。 审核状态与原因
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：审核人、时间、通过或驳回；驳回原因须填。 审核状态与原因

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 审核状态与原因可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21015
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21015/fields/1

局部说明：[LOCAL-079](local-logic/LOCAL-079.md)

任务：

测试：CHECK-AC-313-DELIVERY

<a id="FIELD-130"></a>

## FIELD-130 接口编号与授权

单功能页面／局部明确关联：

- [从独立取数接口字典核对原引用 · FUNC\-097](features/FUNC-097.md)

业务对象：`PAGE-21016`

字段：`reference-130`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。沿用原配置和稳定接口编号。 接口编号与授权

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 沿用原配置和稳定接口编号。 接口编号与授权
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：沿用原配置和稳定接口编号。 接口编号与授权

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接口编号与授权可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21016
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21016/fields/0

局部说明：[LOCAL-097](local-logic/LOCAL-097.md)

任务：

测试：CHECK-AC-296-FIELDS

<a id="FIELD-131"></a>

## FIELD-131 接口取数单选／多选

单功能页面／局部明确关联：

- [从独立取数接口字典核对原引用 · FUNC\-097](features/FUNC-097.md)

业务对象：`PAGE-21016`

字段：`reference-131`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。从业务字段按原授权选择同一接口 ID。 接口取数单选／多选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 从业务字段按原授权选择同一接口 ID。 接口取数单选／多选
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：从业务字段按原授权选择同一接口 ID。 接口取数单选／多选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接口取数单选／多选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21016
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21016/fields/1

局部说明：[LOCAL-097](local-logic/LOCAL-097.md)

任务：

测试：CHECK-AC-296-FIELDS

<a id="FIELD-132"></a>

## FIELD-132 当前筛选

单功能页面／局部明确关联：

- [查询质检看板 · FUNC\-100](features/FUNC-100.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [导出质检诊断看板数据 · FUNC\-101](features/FUNC-101.md)
- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)

业务对象：`PAGE-21017`

字段：`reference-132`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。日期、坐席范围、车型、员工指标、线索扩展筛选及趋势粒度 当前筛选

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 日期、坐席范围、车型、员工指标、线索扩展筛选及趋势粒度 当前筛选
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：日期、坐席范围、车型、员工指标、线索扩展筛选及趋势粒度 当前筛选

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前筛选可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21017
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21017/fields/0

局部说明：[LOCAL-100](local-logic/LOCAL-100.md)

任务：

测试：CHECK-AC-330-QA

<a id="FIELD-133"></a>

## FIELD-133 统计及诊断

单功能页面／局部明确关联：

- [查询质检看板 · FUNC\-100](features/FUNC-100.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [导出质检诊断看板数据 · FUNC\-101](features/FUNC-101.md)
- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)

业务对象：`PAGE-21017`

字段：`reference-133`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。质检总览、合规红线扣分、维度及细项、日周月趋势、员工与线索诊断 统计及诊断

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 质检总览、合规红线扣分、维度及细项、日周月趋势、员工与线索诊断 统计及诊断
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：质检总览、合规红线扣分、维度及细项、日周月趋势、员工与线索诊断 统计及诊断

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 统计及诊断可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21017
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21017/fields/1

局部说明：[LOCAL-100](local-logic/LOCAL-100.md)

任务：

测试：CHECK-AC-330-QA

<a id="FIELD-134"></a>

## FIELD-134 排行

单功能页面／局部明确关联：

- [查询质检看板 · FUNC\-100](features/FUNC-100.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [导出质检诊断看板数据 · FUNC\-101](features/FUNC-101.md)
- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)

业务对象：`PAGE-21017`

字段：`reference-134`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。违规、客户高频提问及竞品车型，查看全部保持当前授权筛选 排行

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 违规、客户高频提问及竞品车型，查看全部保持当前授权筛选 排行
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：违规、客户高频提问及竞品车型，查看全部保持当前授权筛选 排行

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 排行可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21017
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21017/fields/2

局部说明：[LOCAL-100](local-logic/LOCAL-100.md)

任务：

测试：CHECK-AC-330-QA

<a id="FIELD-135"></a>

## FIELD-135 原申诉资料

单功能页面／局部明确关联：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询质检申诉列表 · FUNC\-107](features/FUNC-107.md)
- [审批已提交审核回复的质检申诉 · FUNC\-108](features/FUNC-108.md)
- [提交质检申诉审核回复 · FUNC\-135](features/FUNC-135.md)
- [重新提交已完成申诉审核 · FUNC\-136](features/FUNC-136.md)
- [查看质检申诉详情 · FUNC\-145](features/FUNC-145.md)

业务对象：`PAGE-21018`

字段：`reference-135`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原通话、任务轮次、坐席、细项、原分和申诉提交信息 原申诉资料

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原通话、任务轮次、坐席、细项、原分和申诉提交信息 原申诉资料
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原通话、任务轮次、坐席、细项、原分和申诉提交信息 原申诉资料

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原申诉资料可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21018
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21018/fields/0

局部说明：[LOCAL-103](local-logic/LOCAL-103.md)

任务：

测试：CHECK-AC-334-QA

<a id="FIELD-136"></a>

## FIELD-136 回复与审批

单功能页面／局部明确关联：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询质检申诉列表 · FUNC\-107](features/FUNC-107.md)
- [审批已提交审核回复的质检申诉 · FUNC\-108](features/FUNC-108.md)
- [提交质检申诉审核回复 · FUNC\-135](features/FUNC-135.md)
- [重新提交已完成申诉审核 · FUNC\-136](features/FUNC-136.md)
- [查看质检申诉详情 · FUNC\-145](features/FUNC-145.md)

业务对象：`PAGE-21018`

字段：`reference-136`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。逐项意见、必填回复、审核中草稿及版本、独立审批通过/不通过 回复与审批

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 逐项意见、必填回复、审核中草稿及版本、独立审批通过/不通过 回复与审批
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：逐项意见、必填回复、审核中草稿及版本、独立审批通过/不通过 回复与审批

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 回复与审批可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21018
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21018/fields/1

局部说明：[LOCAL-103](local-logic/LOCAL-103.md)

任务：

测试：CHECK-AC-334-QA

<a id="FIELD-137"></a>

## FIELD-137 生效与历史

单功能页面／局部明确关联：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询质检申诉列表 · FUNC\-107](features/FUNC-107.md)
- [审批已提交审核回复的质检申诉 · FUNC\-108](features/FUNC-108.md)
- [提交质检申诉审核回复 · FUNC\-135](features/FUNC-135.md)
- [重新提交已完成申诉审核 · FUNC\-136](features/FUNC-136.md)
- [查看质检申诉详情 · FUNC\-145](features/FUNC-145.md)

业务对象：`PAGE-21018`

字段：`reference-137`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前有效结论和分数，前次回复、逐项结论、审批人员和时间 生效与历史

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前有效结论和分数，前次回复、逐项结论、审批人员和时间 生效与历史
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前有效结论和分数，前次回复、逐项结论、审批人员和时间 生效与历史

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 生效与历史可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21018
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21018/fields/2

局部说明：[LOCAL-103](local-logic/LOCAL-103.md)

任务：

测试：CHECK-AC-334-QA

<a id="FIELD-138"></a>

## FIELD-138 查询和列

单功能页面／局部明确关联：

- [筛选质检通话明细 · FUNC\-102](features/FUNC-102.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [导出质检明细 · FUNC\-104](features/FUNC-104.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)
- [提交本人通话质检申诉 · FUNC\-106](features/FUNC-106.md)
- [处理智能质检返回结果 · FUNC\-114](features/FUNC-114.md)

业务对象：`PAGE-21019`

字段：`reference-138`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。日期、时长、完整性、评分状态及所选评分项目动态列 查询和列

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 日期、时长、完整性、评分状态及所选评分项目动态列 查询和列
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：日期、时长、完整性、评分状态及所选评分项目动态列 查询和列

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 查询和列可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21019
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21019/fields/0

局部说明：[LOCAL-102](local-logic/LOCAL-102.md)

任务：

测试：CHECK-AC-333-QA

<a id="FIELD-139"></a>

## FIELD-139 通话与评分

单功能页面／局部明确关联：

- [筛选质检通话明细 · FUNC\-102](features/FUNC-102.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [导出质检明细 · FUNC\-104](features/FUNC-104.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)
- [提交本人通话质检申诉 · FUNC\-106](features/FUNC-106.md)
- [处理智能质检返回结果 · FUNC\-114](features/FUNC-114.md)

业务对象：`PAGE-21019`

字段：`reference-139`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原任务轮次、AI/员工质检/标签维度、合规红线、可用转写及准确得分 通话与评分

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原任务轮次、AI/员工质检/标签维度、合规红线、可用转写及准确得分 通话与评分
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原任务轮次、AI/员工质检/标签维度、合规红线、可用转写及准确得分 通话与评分

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通话与评分可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21019
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21019/fields/1

局部说明：[LOCAL-102](local-logic/LOCAL-102.md)

任务：

测试：CHECK-AC-333-QA

<a id="FIELD-140"></a>

## FIELD-140 后台追溯

单功能页面／局部明确关联：

- [筛选质检通话明细 · FUNC\-102](features/FUNC-102.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看原通话质检详情 · FUNC\-103](features/FUNC-103.md)
- [导出质检明细 · FUNC\-104](features/FUNC-104.md)
- [提交对话标签检核 · FUNC\-105](features/FUNC-105.md)
- [提交本人通话质检申诉 · FUNC\-106](features/FUNC-106.md)
- [处理智能质检返回结果 · FUNC\-114](features/FUNC-114.md)

业务对象：`PAGE-21019`

字段：`reference-140`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原请求、智能质检关联及只读评分依据版本，无任务操作入口 后台追溯

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原请求、智能质检关联及只读评分依据版本，无任务操作入口 后台追溯
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原请求、智能质检关联及只读评分依据版本，无任务操作入口 后台追溯

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 后台追溯可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21019
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21019/fields/2

局部说明：[LOCAL-102](local-logic/LOCAL-102.md)

任务：

测试：CHECK-AC-333-QA

<a id="FIELD-141"></a>

## FIELD-141 智能体名称

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-141`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。五类能力逐行展示，名称必填。 智能体名称

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 五类能力逐行展示，名称必填。 智能体名称
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：五类能力逐行展示，名称必填。 智能体名称

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 智能体名称可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/0

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-142"></a>

## FIELD-142 阿里百炼接口

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-142`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。从真实已登记目录按稳定key选择，显示接口名与应用名；不手填appid。 阿里百炼接口

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 从真实已登记目录按稳定key选择，显示接口名与应用名；不手填appid。 阿里百炼接口
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：从真实已登记目录按稳定key选择，显示接口名与应用名；不手填appid。 阿里百炼接口

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 阿里百炼接口可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/1

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-143"></a>

## FIELD-143 适用范围

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-143`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。默认收起、按品牌分组多选、整组选中、已选租户标签和×取消。 适用范围

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 默认收起、按品牌分组多选、整组选中、已选租户标签和×取消。 适用范围
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：默认收起、按品牌分组多选、整组选中、已选租户标签和×取消。 适用范围

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 适用范围可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/2

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-144"></a>

## FIELD-144 备注

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-144`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存关联说明。 备注

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存关联说明。 备注
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存关联说明。 备注

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 备注可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/3

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-145"></a>

## FIELD-145 关联状态

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-145`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。区分有效引用、旧appid未选择接口、失效接口和共享只读。 关联状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 区分有效引用、旧appid未选择接口、失效接口和共享只读。 关联状态
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：区分有效引用、旧appid未选择接口、失效接口和共享只读。 关联状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 关联状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/4

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-146"></a>

## FIELD-146 关联场景

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-146`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。关联场景从“高意向线索下发”“战败线索”固定项中至少选一项。每个条目配置人工填写值多选、AI输出参照值多选和未命中默认值单选，所有选项复用当前租户业务分类已关联的有效单选意向等级字段和字典，不另建评级枚举。 关联场景

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 关联场景从“高意向线索下发”“战败线索”固定项中至少选一项。每个条目配置人工填写值多选、AI输出参照值多选和未命中默认值单选，所有选项复用当前租户业务分类已关联的有效单选意向等级字段和字典，不另建评级枚举。 关联场景
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：关联场景从“高意向线索下发”“战败线索”固定项中至少选一项。每个条目配置人工填写值多选、AI输出参照值多选和未命中默认值单选，所有选项复用当前租户业务分类已关联的有效单选意向等级字段和字典，不另建评级枚举。 关联场景

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 关联场景可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/5

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-147"></a>

## FIELD-147 人工填写值/AI输出参照值/未命中默认值

单功能页面／局部明确关联：

- [保存智能体百炼应用配置 · FUNC\-036](features/FUNC-036.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存线索智能评级规则 · FUNC\-150](features/FUNC-150.md)

业务对象：`PAGE-21022`

字段：`reference-147`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 人工填写值/AI输出参照值/未命中默认值

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 人工填写值/AI输出参照值/未命中默认值
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 人工填写值/AI输出参照值/未命中默认值

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 人工填写值/AI输出参照值/未命中默认值可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21022
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21022/fields/6

局部说明：[LOCAL-036](local-logic/LOCAL-036.md)

任务：

测试：CHECK-AC-225-FILL

<a id="FIELD-148"></a>

## FIELD-148 词条信息

单功能页面／局部明确关联：

- [查询外呼敏感词库 · FUNC\-137](features/FUNC-137.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [新增外呼敏感词 · FUNC\-138](features/FUNC-138.md)
- [修改外呼敏感词 · FUNC\-139](features/FUNC-139.md)
- [删除外呼敏感词 · FUNC\-140](features/FUNC-140.md)

业务对象：`PAGE-21023`

字段：`reference-148`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。类别编码、类别名称、关键词或句式 词条信息

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 类别编码、类别名称、关键词或句式 词条信息
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：类别编码、类别名称、关键词或句式 词条信息

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 词条信息可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21023
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21023/fields/0

局部说明：[LOCAL-137](local-logic/LOCAL-137.md)

任务：

测试：CHECK-AC-410-QA

<a id="FIELD-149"></a>

## FIELD-149 扣分

单功能页面／局部明确关联：

- [查询外呼敏感词库 · FUNC\-137](features/FUNC-137.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [新增外呼敏感词 · FUNC\-138](features/FUNC-138.md)
- [修改外呼敏感词 · FUNC\-139](features/FUNC-139.md)
- [删除外呼敏感词 · FUNC\-140](features/FUNC-140.md)

业务对象：`PAGE-21023`

字段：`reference-149`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。1至100整数扣分及可选最高扣分限制 扣分

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 1至100整数扣分及可选最高扣分限制 扣分
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：1至100整数扣分及可选最高扣分限制 扣分

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 扣分可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21023
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21023/fields/1

局部说明：[LOCAL-137](local-logic/LOCAL-137.md)

任务：

测试：CHECK-AC-410-QA

<a id="FIELD-150"></a>

## FIELD-150 范围和版本

单功能页面／局部明确关联：

- [查询外呼敏感词库 · FUNC\-137](features/FUNC-137.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [新增外呼敏感词 · FUNC\-138](features/FUNC-138.md)
- [修改外呼敏感词 · FUNC\-139](features/FUNC-139.md)
- [删除外呼敏感词 · FUNC\-140](features/FUNC-140.md)

业务对象：`PAGE-21023`

字段：`reference-150`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前租户品牌、准确词条ID及保存版本 范围和版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前租户品牌、准确词条ID及保存版本 范围和版本
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前租户品牌、准确词条ID及保存版本 范围和版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 范围和版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21023
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21023/fields/2

局部说明：[LOCAL-137](local-logic/LOCAL-137.md)

任务：

测试：CHECK-AC-410-QA

<a id="FIELD-151"></a>

## FIELD-151 问句资料

单功能页面／局部明确关联：

- [查询客户问句 · FUNC\-141](features/FUNC-141.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [新增客户问句 · FUNC\-142](features/FUNC-142.md)
- [修改客户问句 · FUNC\-143](features/FUNC-143.md)
- [删除客户问句 · FUNC\-144](features/FUNC-144.md)

业务对象：`PAGE-21024`

字段：`reference-151`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。1至20字唯一编码、1至100字内容及录入日期 问句资料

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 1至20字唯一编码、1至100字内容及录入日期 问句资料
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：1至20字唯一编码、1至100字内容及录入日期 问句资料

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 问句资料可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21024
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21024/fields/0

局部说明：[LOCAL-141](local-logic/LOCAL-141.md)

任务：

测试：CHECK-AC-415-QA

<a id="FIELD-152"></a>

## FIELD-152 范围和版本

单功能页面／局部明确关联：

- [查询客户问句 · FUNC\-141](features/FUNC-141.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [新增客户问句 · FUNC\-142](features/FUNC-142.md)
- [修改客户问句 · FUNC\-143](features/FUNC-143.md)
- [删除客户问句 · FUNC\-144](features/FUNC-144.md)

业务对象：`PAGE-21024`

字段：`reference-152`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前租户品牌、准确问句ID及保存版本 范围和版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前租户品牌、准确问句ID及保存版本 范围和版本
- 质检评分与原话单、模型、评分依据版本关联。标签核对、个人申诉和管理员审核分别授权。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前租户品牌、准确问句ID及保存版本 范围和版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 范围和版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21024
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21024/fields/1

局部说明：[LOCAL-141](local-logic/LOCAL-141.md)

任务：

测试：CHECK-AC-415-QA

<a id="FIELD-153"></a>

## FIELD-153 适用范围

单功能页面／局部明确关联：

- [保存填写联动规则 · FUNC\-170](features/FUNC-170.md)

业务对象：`PAGE-21025`

字段：`reference-153`

类型：页面信息组

格式/枚举/单位/精度：人工外呼及预外呼共用，AI 外呼不应用坐席填写联动

允许 null：True

必填条件：填写联动仅用于人工外呼和预外呼的坐席回访，两种方式共用规则。AI 外呼使用原轮保存的正式结果，联动的限制、固定值、预填与条件必填均不参与。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 填写联动仅用于人工外呼和预外呼的坐席回访，两种方式共用规则。AI 外呼使用原轮保存的正式结果，联动的限制、固定值、预填与条件必填均不参与。
- 按分配规则关联的二级分类及启用字段生效。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 配置、预览与保存时：填写联动仅用于人工外呼和预外呼的坐席回访，两种方式共用规则。AI 外呼使用原轮保存的正式结果，联动的限制、固定值、预填与条件必填均不参与。

### 来源与计算

来源类型：calculated

规则：填写联动仅用于人工外呼和预外呼的坐席回访，两种方式共用规则。AI 外呼使用原轮保存的正式结果，联动的限制、固定值、预填与条件必填均不参与。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：提交有权分类的填写联动配置时保存人工与预外呼共用规则。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 保存填写联动规则可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21025
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21025/fields/0

局部说明：[LOCAL-170](local-logic/LOCAL-170.md)

任务：

测试：CHECK-AC-509-RULES

<a id="FIELD-154"></a>

## FIELD-154 保存分配规则赛马配置

单功能页面／局部明确关联：

- [保存分配规则赛马配置 · FUNC\-174](features/FUNC-174.md)

业务对象：`PAGE-21026`

字段：`reference-154`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 保存分配规则赛马配置

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 保存分配规则赛马配置
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 保存分配规则赛马配置

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 保存分配规则赛马配置可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21026
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21026/fields/0

局部说明：[LOCAL-174](local-logic/LOCAL-174.md)

任务：

测试：CHECK-AC-519-RULES

<a id="FIELD-155"></a>

## FIELD-155 原任务与轮次

单功能页面／局部明确关联：

- [查看填单审核记录 · FUNC\-177](features/FUNC-177.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过填单审核 · FUNC\-178](features/FUNC-178.md)
- [驳回填单审核 · FUNC\-179](features/FUNC-179.md)

业务对象：`PAGE-21027`

字段：`reference-155`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示当前租户本轮记录。 原任务与轮次

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示当前租户本轮记录。 原任务与轮次
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示当前租户本轮记录。 原任务与轮次

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原任务与轮次可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21027
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21027/fields/0

局部说明：[LOCAL-177](local-logic/LOCAL-177.md)

任务：

测试：CHECK-AC-538-FILL

<a id="FIELD-156"></a>

## FIELD-156 智能填单原建议

单功能页面／局部明确关联：

- [查看填单审核记录 · FUNC\-177](features/FUNC-177.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过填单审核 · FUNC\-178](features/FUNC-178.md)
- [驳回填单审核 · FUNC\-179](features/FUNC-179.md)

业务对象：`PAGE-21027`

字段：`reference-156`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示当前租户本轮记录。 智能填单原建议

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示当前租户本轮记录。 智能填单原建议
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示当前租户本轮记录。 智能填单原建议

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 智能填单原建议可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21027
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21027/fields/1

局部说明：[LOCAL-177](local-logic/LOCAL-177.md)

任务：

测试：CHECK-AC-538-FILL

<a id="FIELD-157"></a>

## FIELD-157 最终填写值

单功能页面／局部明确关联：

- [查看填单审核记录 · FUNC\-177](features/FUNC-177.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过填单审核 · FUNC\-178](features/FUNC-178.md)
- [驳回填单审核 · FUNC\-179](features/FUNC-179.md)

业务对象：`PAGE-21027`

字段：`reference-157`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示当前租户本轮记录。 最终填写值

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示当前租户本轮记录。 最终填写值
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示当前租户本轮记录。 最终填写值

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 最终填写值可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21027
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21027/fields/2

局部说明：[LOCAL-177](local-logic/LOCAL-177.md)

任务：

测试：CHECK-AC-538-FILL

<a id="FIELD-158"></a>

## FIELD-158 审核结论

单功能页面／局部明确关联：

- [查看填单审核记录 · FUNC\-177](features/FUNC-177.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过填单审核 · FUNC\-178](features/FUNC-178.md)
- [驳回填单审核 · FUNC\-179](features/FUNC-179.md)

业务对象：`PAGE-21027`

字段：`reference-158`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示当前租户本轮记录。 审核结论

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示当前租户本轮记录。 审核结论
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示当前租户本轮记录。 审核结论

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 审核结论可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21027
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21027/fields/3

局部说明：[LOCAL-177](local-logic/LOCAL-177.md)

任务：

测试：CHECK-AC-538-FILL

<a id="FIELD-159"></a>

## FIELD-159 审核意见

单功能页面／局部明确关联：

- [查看填单审核记录 · FUNC\-177](features/FUNC-177.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [通过填单审核 · FUNC\-178](features/FUNC-178.md)
- [驳回填单审核 · FUNC\-179](features/FUNC-179.md)

业务对象：`PAGE-21027`

字段：`reference-159`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示当前租户本轮记录。 审核意见

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示当前租户本轮记录。 审核意见
- 智能建议、坐席正式提交值、评级与审核分别有来源。锁定值与有意清空受保护，跨轮晚回包留原记录。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示当前租户本轮记录。 审核意见

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 审核意见可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21027
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21027/fields/4

局部说明：[LOCAL-177](local-logic/LOCAL-177.md)

任务：

测试：CHECK-AC-538-FILL

<a id="FIELD-160"></a>

## FIELD-160 准确任务关联

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-160`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示任务/场景名称、稳定任务或平台关联ID及归属租户。 准确任务关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示任务/场景名称、稳定任务或平台关联ID及归属租户。 准确任务关联
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示任务/场景名称、稳定任务或平台关联ID及归属租户。 准确任务关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 准确任务关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/0

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-161"></a>

## FIELD-161 数据概览

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-161`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。只展示已取得的统计；无平台返回用未取得/待核，不填造0。 数据概览

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 只展示已取得的统计；无平台返回用未取得/待核，不填造0。 数据概览
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：只展示已取得的统计；无平台返回用未取得/待核，不填造0。 数据概览

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 数据概览可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/1

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-162"></a>

## FIELD-162 呼叫名单

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-162`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。沿真实任务名单显示；未取得保留列结构及明确空态。 呼叫名单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 沿真实任务名单显示；未取得保留列结构及明确空态。 呼叫名单
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：沿真实任务名单显示；未取得保留列结构及明确空态。 呼叫名单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 呼叫名单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/2

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-163"></a>

## FIELD-163 任务详情

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-163`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示准确的本地关联或已取得平台详情，清楚区分状态。 任务详情

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示准确的本地关联或已取得平台详情，清楚区分状态。 任务详情
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示准确的本地关联或已取得平台详情，清楚区分状态。 任务详情

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 任务详情可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/3

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-164"></a>

## FIELD-164 稳定任务归属

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-164`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前有权租户、品牌、本地标识及平台任务/场景关联；名称仅展示。 稳定任务归属

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前有权租户、品牌、本地标识及平台任务/场景关联；名称仅展示。 稳定任务归属
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前有权租户、品牌、本地标识及平台任务/场景关联；名称仅展示。 稳定任务归属

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 稳定任务归属可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/4

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-165"></a>

## FIELD-165 关联状态

单功能页面／局部明确关联：

- [查看外呼任务的三个页签 · FUNC\-124](features/FUNC-124.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)
- [维护 AI 外呼任务及任务内名单 · FUNC\-CURRENT\-010](features/FUNC-CURRENT-010.md)

业务对象：`PAGE-2103`

字段：`reference-165`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。已保存场景与此列表联动；本地已关联不虚构平台运行状态或统计。 关联状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 已保存场景与此列表联动；本地已关联不虚构平台运行状态或统计。 关联状态
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：已保存场景与此列表联动；本地已关联不虚构平台运行状态或统计。 关联状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 关联状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2103
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2103/fields/5

局部说明：[LOCAL-124](local-logic/LOCAL-124.md)

任务：

测试：CHECK-AC-392-AI

<a id="FIELD-166"></a>

## FIELD-166 租户及实际话单

单功能页面／局部明确关联：

- [核对天网场景对应的 AI 外呼统计 · FUNC\-057](features/FUNC-057.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询 AI 通话统计 · FUNC\-CURRENT\-031](features/FUNC-CURRENT-031.md)

业务对象：`PAGE-2105`

字段：`reference-166`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AI 外呼的通话统计以对应的已取得话单为依据。 租户及实际话单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AI 外呼的通话统计以对应的已取得话单为依据。 租户及实际话单
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AI 外呼的通话统计以对应的已取得话单为依据。 租户及实际话单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 租户及实际话单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2105
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2105/fields/0

局部说明：[LOCAL-057](local-logic/LOCAL-057.md)

任务：

测试：CHECK-AC-221-REPORTS

<a id="FIELD-167"></a>

## FIELD-167 本次话单

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询 AI 原始通话记录 · FUNC\-CURRENT\-017](features/FUNC-CURRENT-017.md)

业务对象：`PAGE-2108`

字段：`reference-167`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AI 外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AI 外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AI 外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本次话单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2108
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2108/fields/0

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-168"></a>

## FIELD-168 来源关联

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询 AI 原始通话记录 · FUNC\-CURRENT\-017](features/FUNC-CURRENT-017.md)

业务对象：`PAGE-2108`

字段：`reference-168`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 来源关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2108
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2108/fields/1

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-169"></a>

## FIELD-169 可用租户

单功能页面／局部明确关联：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)

业务对象：`PAGE-2110`

字段：`reference-169`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。统一租户管理ID及名称，按创建账号/超管授权读取；不可用原因清楚。 可用租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 统一租户管理ID及名称，按创建账号/超管授权读取；不可用原因清楚。 可用租户
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：统一租户管理ID及名称，按创建账号/超管授权读取；不可用原因清楚。 可用租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 可用租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2110
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2110/fields/0

局部说明：[LOCAL-123](local-logic/LOCAL-123.md)

任务：

测试：CHECK-AC-385-AI

<a id="FIELD-170"></a>

## FIELD-170 场景归属

单功能页面／局部明确关联：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)

业务对象：`PAGE-2110`

字段：`reference-170`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。稳定场景ID、当前归属租户及品牌，不靠名称猜测。 场景归属

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 稳定场景ID、当前归属租户及品牌，不靠名称猜测。 场景归属
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：稳定场景ID、当前归属租户及品牌，不靠名称猜测。 场景归属

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 场景归属可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2110
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2110/fields/1

局部说明：[LOCAL-123](local-logic/LOCAL-123.md)

任务：

测试：CHECK-AC-385-AI

<a id="FIELD-171"></a>

## FIELD-171 平台任务关联

单功能页面／局部明确关联：

- [保存AI业务场景及准确任务关联 · FUNC\-123](features/FUNC-123.md)

业务对象：`PAGE-2110`

字段：`reference-171`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保存平台与外部任务/场景标识的准确关联；与本地ID分别展示。 平台任务关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保存平台与外部任务/场景标识的准确关联；与本地ID分别展示。 平台任务关联
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保存平台与外部任务/场景标识的准确关联；与本地ID分别展示。 平台任务关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 平台任务关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2110
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2110/fields/2

局部说明：[LOCAL-123](local-logic/LOCAL-123.md)

任务：

测试：CHECK-AC-385-AI

<a id="FIELD-172"></a>

## FIELD-172 原培育任务和当前轮次

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-172`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示任务 ID、来件、当前轮与承接方式。原任务贯穿外呼、企微回包、下发判定与续培。 原培育任务和当前轮次

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示任务 ID、来件、当前轮与承接方式。原任务贯穿外呼、企微回包、下发判定与续培。 原培育任务和当前轮次
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示任务 ID、来件、当前轮与承接方式。原任务贯穿外呼、企微回包、下发判定与续培。 原培育任务和当前轮次

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原培育任务和当前轮次可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/0

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-173"></a>

## FIELD-173 当前承接坐席与绑定模板版本

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-173`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。可核对实际分配或承接、培育模板及下发模板版本、结束轮及原因；后台判断不变成前端按钮。 当前承接坐席与绑定模板版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 可核对实际分配或承接、培育模板及下发模板版本、结束轮及原因；后台判断不变成前端按钮。 当前承接坐席与绑定模板版本
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：可核对实际分配或承接、培育模板及下发模板版本、结束轮及原因；后台判断不变成前端按钮。 当前承接坐席与绑定模板版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前承接坐席与绑定模板版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/1

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-174"></a>

## FIELD-174 转冷线索去向

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-174`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示所选冷线索规则及上下游任务关联。目标办理成功后显示原任务结案原因，目标不可用或保存失败时显示原轮待处理及原因。 转冷线索去向

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示所选冷线索规则及上下游任务关联。目标办理成功后显示原任务结案原因，目标不可用或保存失败时显示原轮待处理及原因。 转冷线索去向
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示所选冷线索规则及上下游任务关联。目标办理成功后显示原任务结案原因，目标不可用或保存失败时显示原轮待处理及原因。 转冷线索去向

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 转冷线索去向可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/10

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-175"></a>

## FIELD-175 外呼目标任务和状态

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-175`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AI 与预外呼显示本轮实际绑定的外呼任务 ID、名称与状态。人工显示本轮承接及排队状态，在线是系统固定的人工分配前置条件。获选外呼目标不可用或待核时保留原轮及原因。 外呼目标任务和状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AI 与预外呼显示本轮实际绑定的外呼任务 ID、名称与状态。人工显示本轮承接及排队状态，在线是系统固定的人工分配前置条件。获选外呼目标不可用或待核时保留原轮及原因。 外呼目标任务和状态
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AI 与预外呼显示本轮实际绑定的外呼任务 ID、名称与状态。人工显示本轮承接及排队状态，在线是系统固定的人工分配前置条件。获选外呼目标不可用或待核时保留原轮及原因。 外呼目标任务和状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 外呼目标任务和状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/11

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-176"></a>

## FIELD-176 下发类型与逐条线索

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-176`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示意向或低质下发以及原生、派生线索与目标的已核实关系。原生线索保留传入编码，派生线索使用本地编码。交接所需归属不唯一时沿原事项待核；保留本轮选择与原来件关系。 下发类型与逐条线索

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示意向或低质下发以及原生、派生线索与目标的已核实关系。原生线索保留传入编码，派生线索使用本地编码。交接所需归属不唯一时沿原事项待核；保留本轮选择与原来件关系。 下发类型与逐条线索
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示意向或低质下发以及原生、派生线索与目标的已核实关系。原生线索保留传入编码，派生线索使用本地编码。交接所需归属不唯一时沿原事项待核；保留本轮选择与原来件关系。 下发类型与逐条线索

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发类型与逐条线索可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/12

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-177"></a>

## FIELD-177 下发事项及接收目标

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-177`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示原任务、本轮、模板版本、下发业务类型、渠道、本轮门店明细和待办原因。未选门店时显示「下发待确认」，提交及成功均为零。补充确认后在原事项显示本次确认人、时间和目标；开审则提审，免审且整组校验通过则提交。 下发事项及接收目标

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示原任务、本轮、模板版本、下发业务类型、渠道、本轮门店明细和待办原因。未选门店时显示「下发待确认」，提交及成功均为零。补充确认后在原事项显示本次确认人、时间和目标；开审则提审，免审且整组校验通过则提交。 下发事项及接收目标
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示原任务、本轮、模板版本、下发业务类型、渠道、本轮门店明细和待办原因。未选门店时显示「下发待确认」，提交及成功均为零。补充确认后在原事项显示本次确认人、时间和目标；开审则提审，免审且整组校验通过则提交。 下发事项及接收目标

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发事项及接收目标可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/13

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-178"></a>

## FIELD-178 预评级与待处理原因

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-178`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。适用策略先核对本租户预评分应用状态。未配置或引用待核、调用超时、缺值或结果归属待核均显示相应原因。保持原任务、原轮和比较顺序。 预评级与待处理原因

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 适用策略先核对本租户预评分应用状态。未配置或引用待核、调用超时、缺值或结果归属待核均显示相应原因。保持原任务、原轮和比较顺序。 预评级与待处理原因
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：适用策略先核对本租户预评分应用状态。未配置或引用待核、调用超时、缺值或结果归属待核均显示相应原因。保持原任务、原轮和比较顺序。 预评级与待处理原因

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 预评级与待处理原因可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/14

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-179"></a>

## FIELD-179 原始导入字段

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-179`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。线索详情展示当前分类关联的导入字段名称和值，按原始导入快照及当时字段含义读取；空值明确显示“未提供”，不被回访字段、AI输出或其他同号线索数据替代。 原始导入字段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 线索详情展示当前分类关联的导入字段名称和值，按原始导入快照及当时字段含义读取；空值明确显示“未提供”，不被回访字段、AI输出或其他同号线索数据替代。 原始导入字段
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：线索详情展示当前分类关联的导入字段名称和值，按原始导入快照及当时字段含义读取；空值明确显示“未提供”，不被回访字段、AI输出或其他同号线索数据替代。 原始导入字段

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原始导入字段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/15

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-180"></a>

## FIELD-180 按任务分组的回访记录

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-180`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按同线索强身份（租户、品牌、业务分类、来源应用、原线索编码）归组任务，显示每个已完成培育任务ID及逐条正式回访；不以手机号合并不同业务线索。 任务组按实际最近回访时间倒序，组内每次回访按实际回访时间倒序；缺失时间排最后。展示任务ID、轮次、实际外呼方式、时间、办理人、接触状态、回访结果、线索状态、意向等级及备注和当时自定义字段。 按任务分组的回访记录

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按同线索强身份（租户、品牌、业务分类、来源应用、原线索编码）归组任务，显示每个已完成培育任务ID及逐条正式回访；不以手机号合并不同业务线索。 任务组按实际最近回访时间倒序，组内每次回访按实际回访时间倒序；缺失时间排最后。展示任务ID、轮次、实际外呼方式、时间、办理人、接触状态、回访结果、线索状态、意向等级及备注和当时自定义字段。 按任务分组的回访记录
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按同线索强身份（租户、品牌、业务分类、来源应用、原线索编码）归组任务，显示每个已完成培育任务ID及逐条正式回访；不以手机号合并不同业务线索。 任务组按实际最近回访时间倒序，组内每次回访按实际回访时间倒序；缺失时间排最后。展示任务ID、轮次、实际外呼方式、时间、办理人、接触状态、回访结果、线索状态、意向等级及备注和当时自定义字段。 按任务分组的回访记录

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 按任务分组的回访记录可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/16

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-181"></a>

## FIELD-181 客户画像标签

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-181`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。客户画像按同线索有权任务归组，逐任务、轮次和实际AI呼叫显示标签及来源、生成时间；只读准确关联且已完成的AI话单、正式AI回访或显式AI已完成轮次标签。 同一实际呼叫来源优先级为话单、正式回访、轮次；可核对同一执行身份时去重，不合并不同呼叫的标签历史。任务及记录按实际时间倒序。 客户画像标签

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 客户画像按同线索有权任务归组，逐任务、轮次和实际AI呼叫显示标签及来源、生成时间；只读准确关联且已完成的AI话单、正式AI回访或显式AI已完成轮次标签。 同一实际呼叫来源优先级为话单、正式回访、轮次；可核对同一执行身份时去重，不合并不同呼叫的标签历史。任务及记录按实际时间倒序。 客户画像标签
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：客户画像按同线索有权任务归组，逐任务、轮次和实际AI呼叫显示标签及来源、生成时间；只读准确关联且已完成的AI话单、正式AI回访或显式AI已完成轮次标签。 同一实际呼叫来源优先级为话单、正式回访、轮次；可核对同一执行身份时去重，不合并不同呼叫的标签历史。任务及记录按实际时间倒序。 客户画像标签

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 客户画像标签可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/17

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-182"></a>

## FIELD-182 实时预评级

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-182`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。工作台保留线索详情、回访记录、客户画像、预评级四个页签；进入预评级时查询当前租户已配置且范围可用的预评级应用，不将预评级与通话完成后的线索智能评级混用。 显示查询中、成功的原始评级/评分及更新时间、未配置、无结果和失败等状态。45/68/87等数字仅是原型示例，不作为正式枚举或评分阈值。 实时预评级

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 工作台保留线索详情、回访记录、客户画像、预评级四个页签；进入预评级时查询当前租户已配置且范围可用的预评级应用，不将预评级与通话完成后的线索智能评级混用。 显示查询中、成功的原始评级/评分及更新时间、未配置、无结果和失败等状态。45/68/87等数字仅是原型示例，不作为正式枚举或评分阈值。 实时预评级
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：工作台保留线索详情、回访记录、客户画像、预评级四个页签；进入预评级时查询当前租户已配置且范围可用的预评级应用，不将预评级与通话完成后的线索智能评级混用。 显示查询中、成功的原始评级/评分及更新时间、未配置、无结果和失败等状态。45/68/87等数字仅是原型示例，不作为正式枚举或评分阈值。 实时预评级

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 实时预评级可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/18

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-183"></a>

## FIELD-183 本轮智能评级结果

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-183`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 最终结果只回填准确recordId对应任务记录和该次回访的既有意向等级字段，保留人工原值、AI原值、命中原因和最终值；不改导入快照，不猜测原生/派生编码或另写原生表。回填与恢复原轮办理在同一业务保存中提交，任一步保存失败整体回滚，不留下成功回填标记，不重复下发；成功后先判下发、未命中再续培。 本轮智能评级结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 最终结果只回填准确recordId对应任务记录和该次回访的既有意向等级字段，保留人工原值、AI原值、命中原因和最终值；不改导入快照，不猜测原生/派生编码或另写原生表。回填与恢复原轮办理在同一业务保存中提交，任一步保存失败整体回滚，不留下成功回填标记，不重复下发；成功后先判下发、未命中再续培。 本轮智能评级结果
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：返回结果先核对原次请求、租户品牌、任务轮次回访、原线索及配置引用；人工实际值命中该场景人工集合且AI原始值命中该场景AI集合，输出本次智能体实际返回评级；任一未命中输出该场景默认值。只采用当前送评实际返回评级，不取集合内其他值。 最终结果只回填准确recordId对应任务记录和该次回访的既有意向等级字段，保留人工原值、AI原值、命中原因和最终值；不改导入快照，不猜测原生/派生编码或另写原生表。回填与恢复原轮办理在同一业务保存中提交，任一步保存失败整体回滚，不留下成功回填标记，不重复下发；成功后先判下发、未命中再续培。 本轮智能评级结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本轮智能评级结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/19

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-184"></a>

## FIELD-184 当前执行策略和策略路径

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-184`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。详情显示实际策略路径、兜底标记、原任务、当前轮、已绑定版本及待处理原因。高优先级规则缺少决定性事实时保留原轮与顺序；获取可用事实后回原轮重判。 当前执行策略和策略路径

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 详情显示实际策略路径、兜底标记、原任务、当前轮、已绑定版本及待处理原因。高优先级规则缺少决定性事实时保留原轮与顺序；获取可用事实后回原轮重判。 当前执行策略和策略路径
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：详情显示实际策略路径、兜底标记、原任务、当前轮、已绑定版本及待处理原因。高优先级规则缺少决定性事实时保留原轮与顺序；获取可用事实后回原轮重判。 当前执行策略和策略路径

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前执行策略和策略路径可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/2

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-185"></a>

## FIELD-185 接触状态

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-185`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。 接触状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。 接触状态
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：接触状态由坐席手动选择，同轮挂断/暂存/继续办理保留所选值；进入新轮留空，不按呼叫状态自动匹配。 接触状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接触状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/20

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-186"></a>

## FIELD-186 查询推荐话术

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-186`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-514 按当前租户和任务分类查询已关联优秀话术应用，展示结果、来源、未配置、空结果和查询失败；不冒用其他分类返回。 查询推荐话术

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-514 按当前租户和任务分类查询已关联优秀话术应用，展示结果、来源、未配置、空结果和查询失败；不冒用其他分类返回。 查询推荐话术
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-514 按当前租户和任务分类查询已关联优秀话术应用，展示结果、来源、未配置、空结果和查询失败；不冒用其他分类返回。 查询推荐话术

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 查询推荐话术可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/21

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-187"></a>

## FIELD-187 按赛马顺序查看外部门店

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-187`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 按赛马顺序查看外部门店

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 按赛马顺序查看外部门店
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-519 每分配规则一条，可启停，分类自动带出；固定读取线索原导入意向门店，不要求自定义导入字段、不用回访门店。 AC-520 命中多组去重后按分数降序，同分稳定、0分有效，组外保原序；取不到可靠原值时保持原序。只用于外部门店人工选择，不改下发目标数量、已选项、审核、内部接收或接入直发。 按赛马顺序查看外部门店

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 按赛马顺序查看外部门店可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/22

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-188"></a>

## FIELD-188 原任务与轮次

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-188`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。工具条沿坐席作业的原任务和当前轮工作。人工外呼提交前复核当前承接坐席仍在本租户、在线且处于人工外呼模式。 原任务与轮次

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 工具条沿坐席作业的原任务和当前轮工作。人工外呼提交前复核当前承接坐席仍在本租户、在线且处于人工外呼模式。 原任务与轮次
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：工具条沿坐席作业的原任务和当前轮工作。人工外呼提交前复核当前承接坐席仍在本租户、在线且处于人工外呼模式。 原任务与轮次

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原任务与轮次可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/23

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-189"></a>

## FIELD-189 本次呼叫或预外呼任务关联

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-189`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。有实际接受、接听或通话凭据后再展示对应状态。 本次呼叫或预外呼任务关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 有实际接受、接听或通话凭据后再展示对应状态。 本次呼叫或预外呼任务关联
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：有实际接受、接听或通话凭据后再展示对应状态。 本次呼叫或预外呼任务关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本次呼叫或预外呼任务关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/24

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-190"></a>

## FIELD-190 拨打及接听状态

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-190`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。分别区分排队、派发失败、待接听和实际承接，不根据请求响应先认定已执行。 拨打及接听状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 分别区分排队、派发失败、待接听和实际承接，不根据请求响应先认定已执行。 拨打及接听状态
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：分别区分排队、派发失败、待接听和实际承接，不根据请求响应先认定已执行。 拨打及接听状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 拨打及接听状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/25

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-191"></a>

## FIELD-191 预外呼任务与接听依据

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-191`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。对应已绑定预外呼任务 ID 和原轮次。目标不可用或状态待核时保留原轮，取得实际接听事实后确认承接。 预外呼任务与接听依据

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 对应已绑定预外呼任务 ID 和原轮次。目标不可用或状态待核时保留原轮，取得实际接听事实后确认承接。 预外呼任务与接听依据
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：对应已绑定预外呼任务 ID 和原轮次。目标不可用或状态待核时保留原轮，取得实际接听事实后确认承接。 预外呼任务与接听依据

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 预外呼任务与接听依据可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/26

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-192"></a>

## FIELD-192 关联通话记录

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-192`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。在当前培育任务和所属租户的查看权限内，随对应通话记录呈现分析结果。 关联通话记录

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 在当前培育任务和所属租户的查看权限内，随对应通话记录呈现分析结果。 关联通话记录
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：在当前培育任务和所属租户的查看权限内，随对应通话记录呈现分析结果。 关联通话记录

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 关联通话记录可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/27

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-193"></a>

## FIELD-193 自动通话分析结果

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-193`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。通话记录生成后自动触发分析。结果可用时展示系统已保存的结果；未配置通话分析智能体、调用超时或结果不可用时显示缺省值，人工办理可继续。 自动通话分析结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 通话记录生成后自动触发分析。结果可用时展示系统已保存的结果；未配置通话分析智能体、调用超时或结果不可用时显示缺省值，人工办理可继续。 自动通话分析结果
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：通话记录生成后自动触发分析。结果可用时展示系统已保存的结果；未配置通话分析智能体、调用超时或结果不可用时显示缺省值，人工办理可继续。 自动通话分析结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 自动通话分析结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/28

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-194"></a>

## FIELD-194 本轮回访与当次话单

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-194`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：AI 回访结果按约定回传，人工和预外呼由承接坐席提交回访。详情以任务及轮次关联当次话单与回访，分别展示当前可用及待补状态。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AI 回访结果按约定回传，人工和预外呼由承接坐席提交回访。详情以任务及轮次关联当次话单与回访，分别展示当前可用及待补状态。
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AI 回访结果按约定回传，人工和预外呼由承接坐席提交回访。详情以任务及轮次关联当次话单与回访，分别展示当前可用及待补状态。 本轮回访与当次话单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本轮回访与当次话单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/3

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-195"></a>

## FIELD-195 企微回访记录 ID 与好友核验结果

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-195`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。企微详情显示原任务 ID、当前轮和企微回访编号。待指定或待改派由管理员指派后沿原轮继续。承接坐席核验好友、办理移交及查看回包均使用该轮关联。 企微回访记录 ID 与好友核验结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 企微详情显示原任务 ID、当前轮和企微回访编号。待指定或待改派由管理员指派后沿原轮继续。承接坐席核验好友、办理移交及查看回包均使用该轮关联。 企微回访记录 ID 与好友核验结果
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：企微详情显示原任务 ID、当前轮和企微回访编号。待指定或待改派由管理员指派后沿原轮继续。承接坐席核验好友、办理移交及查看回包均使用该轮关联。 企微回访记录 ID 与好友核验结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企微回访记录 ID 与好友核验结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/4

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-196"></a>

## FIELD-196 企微跟进事实与提醒

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-196`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。在企微办理区核对首次推送成功时间、最近一次有效进展及系统收到时间和本段计时起点。进行中连续超过 7 天时向当前承接坐席提示「企微跟进异常」，同一连续超时段先核对已有提醒再登记。有效进展清除本段异常。 企微跟进事实与提醒

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 在企微办理区核对首次推送成功时间、最近一次有效进展及系统收到时间和本段计时起点。进行中连续超过 7 天时向当前承接坐席提示「企微跟进异常」，同一连续超时段先核对已有提醒再登记。有效进展清除本段异常。 企微跟进事实与提醒
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：在企微办理区核对首次推送成功时间、最近一次有效进展及系统收到时间和本段计时起点。进行中连续超过 7 天时向当前承接坐席提示「企微跟进异常」，同一连续超时段先核对已有提醒再登记。有效进展清除本段异常。 企微跟进事实与提醒

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企微跟进事实与提醒可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/5

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-197"></a>

## FIELD-197 当前通话接通状态

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-197`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。智能填单以当前表单有效接触状态选项实时联动；仅旧无该字段表单回退电话接通状态。 当前通话接通状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 智能填单以当前表单有效接触状态选项实时联动；仅旧无该字段表单回退电话接通状态。 当前通话接通状态
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：智能填单以当前表单有效接触状态选项实时联动；仅旧无该字段表单回退电话接通状态。 当前通话接通状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前通话接通状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/6

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-198"></a>

## FIELD-198 回访表单字段及填单反馈

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-198`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。使用当次通话记录取得可用字段值，返回时只回填仍为空的字段。保留已有值，坐席按原流程核对和提交。 回访表单字段及填单反馈

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 使用当次通话记录取得可用字段值，返回时只回填仍为空的字段。保留已有值，坐席按原流程核对和提交。 回访表单字段及填单反馈
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：使用当次通话记录取得可用字段值，返回时只回填仍为空的字段。保留已有值，坐席按原流程核对和提交。 回访表单字段及填单反馈

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 回访表单字段及填单反馈可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/7

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-199"></a>

## FIELD-199 本轮培育事实

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-199`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。外呼使用本轮适用的回访及话单。企微进展更新原任务原轮进展，有效完成归档原轮适用字段。完成后先判绑定下发模板；明确未命中才用本轮结果判断直属后续策略。 本轮培育事实

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 外呼使用本轮适用的回访及话单。企微进展更新原任务原轮进展，有效完成归档原轮适用字段。完成后先判绑定下发模板；明确未命中才用本轮结果判断直属后续策略。 本轮培育事实
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：外呼使用本轮适用的回访及话单。企微进展更新原任务原轮进展，有效完成归档原轮适用字段。完成后先判绑定下发模板；明确未命中才用本轮结果判断直属后续策略。 本轮培育事实

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本轮培育事实可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/8

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-200"></a>

## FIELD-200 普通下发的本轮意向门店

单功能页面／局部明确关联：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`PAGE-2202`

字段：`reference-200`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按当前二级分类的填写字段单选或多选，正式回访保留原任务、轮次、字段与选项身份。零个选值允许提交回访。规则命中后，空集登记一笔下发待确认，已有明确门店则按稳定身份去重并核对全部目标。 普通下发的本轮意向门店

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按当前二级分类的填写字段单选或多选，正式回访保留原任务、轮次、字段与选项身份。零个选值允许提交回访。规则命中后，空集登记一笔下发待确认，已有明确门店则按稳定身份去重并核对全部目标。 普通下发的本轮意向门店
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按当前二级分类的填写字段单选或多选，正式回访保留原任务、轮次、字段与选项身份。零个选值允许提交回访。规则命中后，空集登记一笔下发待确认，已有明确门店则按稳定身份去重并核对全部目标。 普通下发的本轮意向门店

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 普通下发的本轮意向门店可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2202
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2202/fields/9

局部说明：[LOCAL-015](local-logic/LOCAL-015.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-201"></a>

## FIELD-201 客户基础资料

单功能页面／局部明确关联：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`PAGE-2203`

字段：`reference-201`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。姓名、手机号及档案归属，按授权租户、企业和归一完整手机号归集。 客户基础资料

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 姓名、手机号及档案归属，按授权租户、企业和归一完整手机号归集。 客户基础资料
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：姓名、手机号及档案归属，按授权租户、企业和归一完整手机号归集。 客户基础资料

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 客户基础资料可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/0

局部说明：[LOCAL-157](local-logic/LOCAL-157.md)

任务：

测试：CHECK-AC-455-CUSTOMER

<a id="FIELD-202"></a>

## FIELD-202 最后一次回访

单功能页面／局部明确关联：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`PAGE-2203`

字段：`reference-202`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：先从有权任务中选唯一末次正式回访并显示来源任务、轮次。末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。 人工、预外呼仍从同一正式回访显示时间、意向、意向车系及意向门店。

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 先从有权任务中选唯一末次正式回访并显示来源任务、轮次。末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。 人工、预外呼仍从同一正式回访显示时间、意向、意向车系及意向门店。
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：先从有权任务中选唯一末次正式回访并显示来源任务、轮次。末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。 人工、预外呼仍从同一正式回访显示时间、意向、意向车系及意向门店。

### 来源与计算

来源类型：calculated

规则：先从有权任务中选唯一末次正式回访并显示来源任务、轮次。末次正式回访对应实际 AI 外呼时，摘要展示该次 AI 意向等级、通话时间、通话状态和通话小结。意向等级取同次正式保存的 AI 意向结果，按业务字典显示；通话时间显示话单的实际通话开始时间；通话状态取该次话单的规范化状态；通话小结展示同一次 AI 通话已保存的小结或外呼总结。 人工、预外呼仍从同一正式回访显示时间、意向、意向车系及意向门店。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 最后一次回访可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/1

局部说明：[LOCAL-157](local-logic/LOCAL-157.md)

任务：

测试：CHECK-AC-455-CUSTOMER

<a id="FIELD-203"></a>

## FIELD-203 培育任务

单功能页面／局部明确关联：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`PAGE-2203`

字段：`reference-203`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。任务编号、创建时间、状态、绑定分配规则版本、回访轮次／记录数和下发状态；逐任务展开。 培育任务

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 任务编号、创建时间、状态、绑定分配规则版本、回访轮次／记录数和下发状态；逐任务展开。 培育任务
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：任务编号、创建时间、状态、绑定分配规则版本、回访轮次／记录数和下发状态；逐任务展开。 培育任务

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 培育任务可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/2

局部说明：[LOCAL-157](local-logic/LOCAL-157.md)

任务：

测试：CHECK-AC-455-CUSTOMER

<a id="FIELD-204"></a>

## FIELD-204 逐次回访填写

单功能页面／局部明确关联：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`PAGE-2203`

字段：`reference-204`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示原任务原轮的方式、时间、办理人、保存时的字段与值。不从新模板或通话推测。 逐次回访填写

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示原任务原轮的方式、时间、办理人、保存时的字段与值。不从新模板或通话推测。 逐次回访填写
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示原任务原轮的方式、时间、办理人、保存时的字段与值。不从新模板或通话推测。 逐次回访填写

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 逐次回访填写可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/3

局部说明：[LOCAL-157](local-logic/LOCAL-157.md)

任务：

测试：CHECK-AC-455-CUSTOMER

<a id="FIELD-205"></a>

## FIELD-205 逐目标实际下发

单功能页面／局部明确关联：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`PAGE-2203`

字段：`reference-205`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按原任务、轮次、实际接收方显示原提交时间、模板版本、正式下发字段及已确认回执。原生、派生线索与门店仅展示有证据的归属，应用级受理和各门店实收分别展示。 逐目标实际下发

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按原任务、轮次、实际接收方显示原提交时间、模板版本、正式下发字段及已确认回执。原生、派生线索与门店仅展示有证据的归属，应用级受理和各门店实收分别展示。 逐目标实际下发
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按原任务、轮次、实际接收方显示原提交时间、模板版本、正式下发字段及已确认回执。原生、派生线索与门店仅展示有证据的归属，应用级受理和各门店实收分别展示。 逐目标实际下发

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 逐目标实际下发可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/4

局部说明：[LOCAL-157](local-logic/LOCAL-157.md)

任务：

测试：CHECK-AC-455-CUSTOMER

<a id="FIELD-206"></a>

## FIELD-206 接入所用业务分类

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-206`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。每项天网接入配置关联一个已有分类；可查看适用字段规则。 接入所用业务分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 每项天网接入配置关联一个已有分类；可查看适用字段规则。 接入所用业务分类
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：每项天网接入配置关联一个已有分类；可查看适用字段规则。 接入所用业务分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接入所用业务分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/0

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-207"></a>

## FIELD-207 来件标识

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-207`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。租户、品牌、来源应用、请求标识、传入编码、本地编码、实际来件字段和批次。有效的原生来件两类编码相同。 来件标识

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 租户、品牌、来源应用、请求标识、传入编码、本地编码、实际来件字段和批次。有效的原生来件两类编码相同。 来件标识
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：租户、品牌、来源应用、请求标识、传入编码、本地编码、实际来件字段和批次。有效的原生来件两类编码相同。 来件标识

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 来件标识可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/1

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-208"></a>

## FIELD-208 失败流水及类型

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-208`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示独立失败流水及对应分类。分类包含导入失败、分配失败、下发失败。同一失败事件始终使用原流水。同一下发请求重试后再次明确失败时，可按请求看到新旧两条流水。 失败流水及类型

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示独立失败流水及对应分类。分类包含导入失败、分配失败、下发失败。同一失败事件始终使用原流水。同一下发请求重试后再次明确失败时，可按请求看到新旧两条流水。 失败流水及类型
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示独立失败流水及对应分类。分类包含导入失败、分配失败、下发失败。同一失败事件始终使用原流水。同一下发请求重试后再次明确失败时，可按请求看到新旧两条流水。 失败流水及类型

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 失败流水及类型可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/10

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-209"></a>

## FIELD-209 失败原因及原业务关联

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-209`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。展示时间、原因、原批次、本地线索编码、任务 ID、原请求和原文件行号，未取得的业务关联留空。 失败原因及原业务关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 展示时间、原因、原批次、本地线索编码、任务 ID、原请求和原文件行号，未取得的业务关联留空。 失败原因及原业务关联
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：展示时间、原因、原批次、本地线索编码、任务 ID、原请求和原文件行号，未取得的业务关联留空。 失败原因及原业务关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 失败原因及原业务关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/11

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-210"></a>

## FIELD-210 筛选、搜索和分页

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-210`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按失败类型、流水号、批次、本地线索编码、任务 ID 或请求查询本租户授权范围，分页查看并打开详情。 筛选、搜索和分页

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按失败类型、流水号、批次、本地线索编码、任务 ID 或请求查询本租户授权范围，分页查看并打开详情。 筛选、搜索和分页
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按失败类型、流水号、批次、本地线索编码、任务 ID 或请求查询本租户授权范围，分页查看并打开详情。 筛选、搜索和分页

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 筛选、搜索和分页可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/12

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-211"></a>

## FIELD-211 办理去向

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-211`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。可核对落到的目标模板、原来件、承接方式及其已有任务。已接续的任务沿原轮与绑定版本，完整的多轮路径从 PAGE-021 任务详情核对。 办理去向

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 可核对落到的目标模板、原来件、承接方式及其已有任务。已接续的任务沿原轮与绑定版本，完整的多轮路径从 PAGE-021 任务详情核对。 办理去向
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：可核对落到的目标模板、原来件、承接方式及其已有任务。已接续的任务沿原轮与绑定版本，完整的多轮路径从 PAGE-021 任务详情核对。 办理去向

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 办理去向可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/2

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-212"></a>

## FIELD-212 在途任务过滤结果

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-212`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示同源唯一命中接续、多笔命中待处理、异源开关及对应结果。流入指向过滤时，基础校验通过的同源在途仍可接续。 在途任务过滤结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示同源唯一命中接续、多笔命中待处理、异源开关及对应结果。流入指向过滤时，基础校验通过的同源在途仍可接续。 在途任务过滤结果
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示同源唯一命中接续、多笔命中待处理、异源开关及对应结果。流入指向过滤时，基础校验通过的同源在途仍可接续。 在途任务过滤结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 在途任务过滤结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/3

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-213"></a>

## FIELD-213 同号窗口

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-213`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示规则稳定 ID、首笔任务及其留资时间、窗口内续件关联、新窗口来件和评审原型已下发后新增来件的待处理原因。 同号窗口

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示规则稳定 ID、首笔任务及其留资时间、窗口内续件关联、新窗口来件和评审原型已下发后新增来件的待处理原因。 同号窗口
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示规则稳定 ID、首笔任务及其留资时间、窗口内续件关联、新窗口来件和评审原型已下发后新增来件的待处理原因。 同号窗口

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同号窗口可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/4

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-214"></a>

## FIELD-214 分配规则 ID 及版本

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-214`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。模拟来件按来源应用、二级业务分类和具体规则选择并提交。受理时固定规则 ID 与版本，批次详情显示本次指定规则，同源接续可同时核对原任务绑定的规则。 分配规则 ID 及版本

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 模拟来件按来源应用、二级业务分类和具体规则选择并提交。受理时固定规则 ID 与版本，批次详情显示本次指定规则，同源接续可同时核对原任务绑定的规则。 分配规则 ID 及版本
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：模拟来件按来源应用、二级业务分类和具体规则选择并提交。受理时固定规则 ID 与版本，批次详情显示本次指定规则，同源接续可同时核对原任务绑定的规则。 分配规则 ID 及版本

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 分配规则 ID 及版本可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/5

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-215"></a>

## FIELD-215 下发及同步结果

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-215`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。已关联原任务并参与本次下发的原生来件可查看同步回访结果、意向等级及实际下发门店。 下发及同步结果

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 已关联原任务并参与本次下发的原生来件可查看同步回访结果、意向等级及实际下发门店。 下发及同步结果
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：已关联原任务并参与本次下发的原生来件可查看同步回访结果、意向等级及实际下发门店。 下发及同步结果

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发及同步结果可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/6

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-216"></a>

## FIELD-216 文件名单、业务分类及分配规则

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-216`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按分类字段名、编码及支持的别名自动识别表头。预览有效和失败行后确认本批规则。保存实际有效名单与原批次，并按原文件行追溯关联来件、实际任务和办理去向。 文件名单、业务分类及分配规则

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按分类字段名、编码及支持的别名自动识别表头。预览有效和失败行后确认本批规则。保存实际有效名单与原批次，并按原文件行追溯关联来件、实际任务和办理去向。 文件名单、业务分类及分配规则
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按分类字段名、编码及支持的别名自动识别表头。预览有效和失败行后确认本批规则。保存实际有效名单与原批次，并按原文件行追溯关联来件、实际任务和办理去向。 文件名单、业务分类及分配规则

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 文件名单、业务分类及分配规则可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/7

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-217"></a>

## FIELD-217 批次列表与二级名单

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-217`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 天网来件明细显示原始字段、处理原因与去向，下方不展开清洗轨迹。清洗、过滤和匹配证据保留在处理记录中。 批次列表与二级名单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 天网来件明细显示原始字段、处理原因与去向，下方不展开清洗轨迹。清洗、过滤和匹配证据保留在处理记录中。 批次列表与二级名单
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 天网来件明细显示原始字段、处理原因与去向，下方不展开清洗轨迹。清洗、过滤和匹配证据保留在处理记录中。 批次列表与二级名单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 批次列表与二级名单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/8

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-218"></a>

## FIELD-218 导入失败数量

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`PAGE-2204`

字段：`reference-218`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。批次「导入失败」列有失败时可点击数量，按当前批次打开失败名单，零条不提供跳转。 导入失败数量

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 批次「导入失败」列有失败时可点击数量，按当前批次打开失败名单，零条不提供跳转。 导入失败数量
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：批次「导入失败」列有失败时可点击数量，按当前批次打开失败名单，零条不提供跳转。 导入失败数量

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 导入失败数量可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2204
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2204/fields/9

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-219"></a>

## FIELD-219 原任务及租户企业

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑预外呼任务时保存客户提示音 · FUNC\-169](features/FUNC-169.md)
- [维护预外呼任务与名单 · FUNC\-CURRENT\-016](features/FUNC-CURRENT-016.md)

业务对象：`PAGE-2205`

字段：`reference-219`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。沿原任务创建编辑归属读取，企业资源核对当前权限。 原任务及租户企业

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 沿原任务创建编辑归属读取，企业资源核对当前权限。 原任务及租户企业
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：沿原任务创建编辑归属读取，企业资源核对当前权限。 原任务及租户企业

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原任务及租户企业可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2205
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2205/fields/0

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-220"></a>

## FIELD-220 企业语音

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑预外呼任务时保存客户提示音 · FUNC\-169](features/FUNC-169.md)
- [维护预外呼任务与名单 · FUNC\-CURRENT\-016](features/FUNC-CURRENT-016.md)

业务对象：`PAGE-2205`

字段：`reference-220`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。当前示例列表；不提供公共语音，真实目录由开发接入。 企业语音

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 当前示例列表；不提供公共语音，真实目录由开发接入。 企业语音
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：当前示例列表；不提供公共语音，真实目录由开发接入。 企业语音

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企业语音可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2205
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2205/fields/1

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-221"></a>

## FIELD-221 客户侧提示音

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑预外呼任务时保存客户提示音 · FUNC\-169](features/FUNC-169.md)
- [维护预外呼任务与名单 · FUNC\-CURRENT\-016](features/FUNC-CURRENT-016.md)

业务对象：`PAGE-2205`

字段：`reference-221`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。选择有权资源或不播放；客户接听后呼转坐席前，与忙时等待等设置独立。 客户侧提示音

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 选择有权资源或不播放；客户接听后呼转坐席前，与忙时等待等设置独立。 客户侧提示音
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：选择有权资源或不播放；客户接听后呼转坐席前，与忙时等待等设置独立。 客户侧提示音

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 客户侧提示音可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2205
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2205/fields/2

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-222"></a>

## FIELD-222 原保存提示音

单功能页面／局部明确关联：

- [新建预外呼任务时保存客户提示音 · FUNC\-168](features/FUNC-168.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [编辑预外呼任务时保存客户提示音 · FUNC\-169](features/FUNC-169.md)
- [维护预外呼任务与名单 · FUNC\-CURRENT\-016](features/FUNC-CURRENT-016.md)

业务对象：`PAGE-2205`

字段：`reference-222`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。编辑回显原引用，目录暂缺不静默替换，未记录值显示不播放。 原保存提示音

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 编辑回显原引用，目录暂缺不静默替换，未记录值显示不播放。 原保存提示音
- 呼叫请求、实际拨出、接通、挂断和未接听均用同一执行原次串联。预外呼仅实际接听建立承接。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：编辑回显原引用，目录暂缺不静默替换，未记录值显示不播放。 原保存提示音

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原保存提示音可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2205
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2205/fields/3

局部说明：[LOCAL-168](local-logic/LOCAL-168.md)

任务：

测试：CHECK-AC-497-TELEPHONY

<a id="FIELD-223"></a>

## FIELD-223 本次话单

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询云外呼话单 · FUNC\-CURRENT\-018](features/FUNC-CURRENT-018.md)

业务对象：`PAGE-2208`

字段：`reference-223`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。预外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 预外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：预外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本次话单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2208
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2208/fields/0

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-224"></a>

## FIELD-224 来源关联

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询云外呼话单 · FUNC\-CURRENT\-018](features/FUNC-CURRENT-018.md)

业务对象：`PAGE-2208`

字段：`reference-224`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 来源关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2208
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2208/fields/1

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-225"></a>

## FIELD-225 本次话单

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询云外呼话单 · FUNC\-CURRENT\-018](features/FUNC-CURRENT-018.md)

业务对象：`PAGE-2208`

字段：`reference-225`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。人工外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 人工外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：人工外呼对应的通话记录，按实际取得的事实与本轮回访一致。 本次话单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本次话单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2208
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2208/fields/2

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-226"></a>

## FIELD-226 来源关联

单功能页面／局部明确关联：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查询云外呼话单 · FUNC\-CURRENT\-018](features/FUNC-CURRENT-018.md)

业务对象：`PAGE-2208`

字段：`reference-226`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原培育任务、当前轮、当次呼叫与本次话单。当前证据不足时如实展示待补。 来源关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 来源关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2208
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2208/fields/3

局部说明：[LOCAL-028](local-logic/LOCAL-028.md)

任务：

测试：CHECK-AC-122-QUEUE

<a id="FIELD-227"></a>

## FIELD-227 授权租户与批次

单功能页面／局部明确关联：

- [查询导入批次培育及交接统计 · FUNC\-055](features/FUNC-055.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从批次统计下钻追溯办理凭据 · FUNC\-056](features/FUNC-056.md)
- [查询云呼叫报表 · FUNC\-CURRENT\-032](features/FUNC-CURRENT-032.md)

业务对象：`PAGE-2209`

字段：`reference-227`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。查询与下钻均按所选租户和批次授权。 授权租户与批次

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 查询与下钻均按所选租户和批次授权。 授权租户与批次
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：查询与下钻均按所选租户和批次授权。 授权租户与批次

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 授权租户与批次可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2209
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2209/fields/0

局部说明：[LOCAL-055](local-logic/LOCAL-055.md)

任务：

测试：CHECK-AC-221-REPORTS

<a id="FIELD-228"></a>

## FIELD-228 阶段统计

单功能页面／局部明确关联：

- [查询导入批次培育及交接统计 · FUNC\-055](features/FUNC-055.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从批次统计下钻追溯办理凭据 · FUNC\-056](features/FUNC-056.md)
- [查询云呼叫报表 · FUNC\-CURRENT\-032](features/FUNC-CURRENT-032.md)

业务对象：`PAGE-2209`

字段：`reference-228`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。导入、建任务、触达、回访及交接；通话读取实际话单，同次来源重送不重复计数。 阶段统计

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 导入、建任务、触达、回访及交接；通话读取实际话单，同次来源重送不重复计数。 阶段统计
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：导入、建任务、触达、回访及交接；通话读取实际话单，同次来源重送不重复计数。 阶段统计

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 阶段统计可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2209
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2209/fields/1

局部说明：[LOCAL-055](local-logic/LOCAL-055.md)

任务：

测试：CHECK-AC-221-REPORTS

<a id="FIELD-229"></a>

## FIELD-229 交接计数及凭证

单功能页面／局部明确关联：

- [查询导入批次培育及交接统计 · FUNC\-055](features/FUNC-055.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [从批次统计下钻追溯办理凭据 · FUNC\-056](features/FUNC-056.md)
- [查询云呼叫报表 · FUNC\-CURRENT\-032](features/FUNC-CURRENT-032.md)

业务对象：`PAGE-2209`

字段：`reference-229`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。零门店已命中的待确认事项可追溯，此时实际提交和成功回执均为零。一个外部应用受理一次即记一笔应用受理；独立接收流水、门店实收及逐线索归属分别依实际证据统计。 交接计数及凭证

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 零门店已命中的待确认事项可追溯，此时实际提交和成功回执均为零。一个外部应用受理一次即记一笔应用受理；独立接收流水、门店实收及逐线索归属分别依实际证据统计。 交接计数及凭证
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：零门店已命中的待确认事项可追溯，此时实际提交和成功回执均为零。一个外部应用受理一次即记一笔应用受理；独立接收流水、门店实收及逐线索归属分别依实际证据统计。 交接计数及凭证

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 交接计数及凭证可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2209
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2209/fields/2

局部说明：[LOCAL-055](local-logic/LOCAL-055.md)

任务：

测试：CHECK-AC-221-REPORTS

<a id="FIELD-230"></a>

## FIELD-230 坐席与所属租户

单功能页面／局部明确关联：

- [保存本租户坐席与内部账号绑定 · FUNC\-006](features/FUNC-006.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置或查看坐席接收量 · FUNC\-CURRENT\-006](features/FUNC-CURRENT-006.md)

业务对象：`PAGE-2210`

字段：`reference-230`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。选择授权范围内的有效坐席。 坐席与所属租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 选择授权范围内的有效坐席。 坐席与所属租户
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：选择授权范围内的有效坐席。 坐席与所属租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 坐席与所属租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2210
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2210/fields/0

局部说明：[LOCAL-006](local-logic/LOCAL-006.md)

任务：

测试：CHECK-AC-013-SEAT

<a id="FIELD-231"></a>

## FIELD-231 绑定的内部账号

单功能页面／局部明确关联：

- [保存本租户坐席与内部账号绑定 · FUNC\-006](features/FUNC-006.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置或查看坐席接收量 · FUNC\-CURRENT\-006](features/FUNC-CURRENT-006.md)

业务对象：`PAGE-2210`

字段：`reference-231`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。候选为本租户有效账号。保存时核对双向一对一与原有效绑定。 绑定的内部账号

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 候选为本租户有效账号。保存时核对双向一对一与原有效绑定。 绑定的内部账号
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：候选为本租户有效账号。保存时核对双向一对一与原有效绑定。 绑定的内部账号

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 绑定的内部账号可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2210
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2210/fields/1

局部说明：[LOCAL-006](local-logic/LOCAL-006.md)

任务：

测试：CHECK-AC-013-SEAT

<a id="FIELD-232"></a>

## FIELD-232 外部依赖

单功能页面／局部明确关联：

- [保存外部依赖登记 · FUNC\-064](features/FUNC-064.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记外部接入应用身份 · FUNC\-065](features/FUNC-065.md)
- [保存外部接入应用调整 · FUNC\-066](features/FUNC-066.md)
- [查询外部接入应用 · FUNC\-120](features/FUNC-120.md)
- [查看外部接入应用详情 · FUNC\-121](features/FUNC-121.md)
- [删除外部接入应用 · FUNC\-122](features/FUNC-122.md)
- [登记外部依赖应用场景 · FUNC\-171](features/FUNC-171.md)

业务对象：`PAGE-2220`

字段：`reference-232`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。应用名称必填，其余接口名/地址、appid/appsecret、备注按登记维护；无启停。 外部依赖

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 应用名称必填，其余接口名/地址、appid/appsecret、备注按登记维护；无启停。 外部依赖
- 真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：应用名称必填，其余接口名/地址、appid/appsecret、备注按登记维护；无启停。 外部依赖

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 外部依赖可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2220
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2220/fields/0

局部说明：[LOCAL-064](local-logic/LOCAL-064.md)

任务：

测试：CHECK-AC-265-INTEGRATIONS

<a id="FIELD-233"></a>

## FIELD-233 适用品牌和租户

单功能页面／局部明确关联：

- [保存外部依赖登记 · FUNC\-064](features/FUNC-064.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记外部接入应用身份 · FUNC\-065](features/FUNC-065.md)
- [保存外部接入应用调整 · FUNC\-066](features/FUNC-066.md)
- [查询外部接入应用 · FUNC\-120](features/FUNC-120.md)
- [查看外部接入应用详情 · FUNC\-121](features/FUNC-121.md)
- [删除外部接入应用 · FUNC\-122](features/FUNC-122.md)
- [登记外部依赖应用场景 · FUNC\-171](features/FUNC-171.md)

业务对象：`PAGE-2220`

字段：`reference-233`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。目录统一、品牌分组下拉多选与租户标签，按交集和权限生效。 适用品牌和租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 目录统一、品牌分组下拉多选与租户标签，按交集和权限生效。 适用品牌和租户
- 真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：目录统一、品牌分组下拉多选与租户标签，按交集和权限生效。 适用品牌和租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 适用品牌和租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2220
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2220/fields/1

局部说明：[LOCAL-064](local-logic/LOCAL-064.md)

任务：

测试：CHECK-AC-265-INTEGRATIONS

<a id="FIELD-234"></a>

## FIELD-234 外部接入

单功能页面／局部明确关联：

- [保存外部依赖登记 · FUNC\-064](features/FUNC-064.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记外部接入应用身份 · FUNC\-065](features/FUNC-065.md)
- [保存外部接入应用调整 · FUNC\-066](features/FUNC-066.md)
- [查询外部接入应用 · FUNC\-120](features/FUNC-120.md)
- [查看外部接入应用详情 · FUNC\-121](features/FUNC-121.md)
- [删除外部接入应用 · FUNC\-122](features/FUNC-122.md)
- [登记外部依赖应用场景 · FUNC\-171](features/FUNC-171.md)

业务对象：`PAGE-2220`

字段：`reference-234`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。沿1.1.0查询、详情、新增、修改、删除的既有身份管理结构。 外部接入

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 沿1.1.0查询、详情、新增、修改、删除的既有身份管理结构。 外部接入
- 真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：沿1.1.0查询、详情、新增、修改、删除的既有身份管理结构。 外部接入

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 外部接入可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2220
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2220/fields/2

局部说明：[LOCAL-064](local-logic/LOCAL-064.md)

任务：

测试：CHECK-AC-265-INTEGRATIONS

<a id="FIELD-235"></a>

## FIELD-235 企微应用

单功能页面／局部明确关联：

- [保存外部依赖登记 · FUNC\-064](features/FUNC-064.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记外部接入应用身份 · FUNC\-065](features/FUNC-065.md)
- [保存外部接入应用调整 · FUNC\-066](features/FUNC-066.md)
- [查询外部接入应用 · FUNC\-120](features/FUNC-120.md)
- [查看外部接入应用详情 · FUNC\-121](features/FUNC-121.md)
- [删除外部接入应用 · FUNC\-122](features/FUNC-122.md)
- [登记外部依赖应用场景 · FUNC\-171](features/FUNC-171.md)

业务对象：`PAGE-2220`

字段：`reference-235`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。在外部依赖同一表单维护，继承原有效配置，凭据不回显。 企微应用

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 在外部依赖同一表单维护，继承原有效配置，凭据不回显。 企微应用
- 真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：在外部依赖同一表单维护，继承原有效配置，凭据不回显。 企微应用

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 企微应用可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2220
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2220/fields/3

局部说明：[LOCAL-064](local-logic/LOCAL-064.md)

任务：

测试：CHECK-AC-265-INTEGRATIONS

<a id="FIELD-236"></a>

## FIELD-236 登记应用场景

单功能页面／局部明确关联：

- [保存外部依赖登记 · FUNC\-064](features/FUNC-064.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记外部接入应用身份 · FUNC\-065](features/FUNC-065.md)
- [保存外部接入应用调整 · FUNC\-066](features/FUNC-066.md)
- [查询外部接入应用 · FUNC\-120](features/FUNC-120.md)
- [查看外部接入应用详情 · FUNC\-121](features/FUNC-121.md)
- [删除外部接入应用 · FUNC\-122](features/FUNC-122.md)
- [登记外部依赖应用场景 · FUNC\-171](features/FUNC-171.md)

业务对象：`PAGE-2220`

字段：`reference-236`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 登记应用场景

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 登记应用场景
- 真实接口合同与模拟通道分别标识；授权失败、回调重复、来源不明或状态未知保留真实处置凭据。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-512 登记应用场景单选：下发、预评分、转企微跟进、优秀话术。分类场景应用关联从业务分类办理，分类维护权不授予外部应用编辑权。 AC-513 节点使用登记应用及原版本/身份快照，失效或无权拒绝；重要变更核对引用，已引用应用不得误删。原请求重试保留调用信息及运行留痕。真实接口合同待核。 登记应用场景

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 登记应用场景可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2220
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2220/fields/4

局部说明：[LOCAL-064](local-logic/LOCAL-064.md)

任务：

测试：CHECK-AC-265-INTEGRATIONS

<a id="FIELD-237"></a>

## FIELD-237 业务分类

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-237`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。已有分类及其关联的导入字段。 业务分类

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 已有分类及其关联的导入字段。 业务分类
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：已有分类及其关联的导入字段。 业务分类

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 业务分类可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/0

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-238"></a>

## FIELD-238 本方字段定义

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-238`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。系统生成字段 ID；选择或维护名称、类型、必填及字典。本页不输入外部报文名。 本方字段定义

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 系统生成字段 ID；选择或维护名称、类型、必填及字典。本页不输入外部报文名。 本方字段定义
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：系统生成字段 ID；选择或维护名称、类型、必填及字典。本页不输入外部报文名。 本方字段定义

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本方字段定义可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/1

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-239"></a>

## FIELD-239 字段类型、字典与必填项

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-239`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按实际分类维护，示例配置只作为对应分类的样本。 字段类型、字典与必填项

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按实际分类维护，示例配置只作为对应分类的样本。 字段类型、字典与必填项
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按实际分类维护，示例配置只作为对应分类的样本。 字段类型、字典与必填项

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 字段类型、字典与必填项可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/2

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-240"></a>

## FIELD-240 R 渠道

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-240`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按天网导入映射配置的可选标准值 R1–R12，可作为流入规则条件。 R 渠道

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按天网导入映射配置的可选标准值 R1–R12，可作为流入规则条件。 R 渠道
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按天网导入映射配置的可选标准值 R1–R12，可作为流入规则条件。 R 渠道

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- R 渠道可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/3

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-241"></a>

## FIELD-241 线索状态

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-241`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按业务分类使用现有线索状态字典，区分首次导入和本轮更新值。 线索状态

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按业务分类使用现有线索状态字典，区分首次导入和本轮更新值。 线索状态
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按业务分类使用现有线索状态字典，区分首次导入和本轮更新值。 线索状态

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 线索状态可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/4

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-242"></a>

## FIELD-242 填写字段

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-242`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按业务分类维护本次回访表单使用的字段。在培育任务中，智能填单返回时仅补齐仍为空的字段。 填写字段

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按业务分类维护本次回访表单使用的字段。在培育任务中，智能填单返回时仅补齐仍为空的字段。 填写字段
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按业务分类维护本次回访表单使用的字段。在培育任务中，智能填单返回时仅补齐仍为空的字段。 填写字段

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 填写字段可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/5

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-243"></a>

## FIELD-243 回访表单字段来源

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

业务对象：`PAGE-2223`

字段：`reference-243`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。原任务关联业务分类及本轮适用字段。 回访表单字段来源

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 原任务关联业务分类及本轮适用字段。 回访表单字段来源
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：原任务关联业务分类及本轮适用字段。 回访表单字段来源

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 回访表单字段来源可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/6

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-244"></a>

## FIELD-244 联查来件与业务

单功能页面／局部明确关联：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)

业务对象：`PAGE-2226`

字段：`reference-244`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-515 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 清洗过滤未建业务时保留原因，不编造任务。 联查来件与业务

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-515 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 清洗过滤未建业务时保留原因，不编造任务。 联查来件与业务
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-515 从导入批次行的「查看名单」打开当前批次的二级业务名单弹窗，各行末尾保留「查看来件」，可核对原来件字段及实际办理结果；关闭后回到原批次。 批次表按导入批次、一级分类、二级分类、导入成功、导入失败、导入来源、导入时间展示。来源为手工导入或已记录的来源应用名称。 清洗过滤未建业务时保留原因，不编造任务。 联查来件与业务

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 联查来件与业务可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2226
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2226/fields/0

局部说明：[LOCAL-002](local-logic/LOCAL-002.md)

任务：

测试：CHECK-AC-003-INTAKE

<a id="FIELD-245"></a>

## FIELD-245 来件或任务关联

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-245`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。核对原来件、原任务、原轮次、实际绑定版本与交接方式。接入直发使用清洗后原来件和固定意向门店。策略路径从原任务详情核对。 来件或任务关联

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 核对原来件、原任务、原轮次、实际绑定版本与交接方式。接入直发使用清洗后原来件和固定意向门店。策略路径从原任务详情核对。 来件或任务关联
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：核对原来件、原任务、原轮次、实际绑定版本与交接方式。接入直发使用清洗后原来件和固定意向门店。策略路径从原任务详情核对。 来件或任务关联

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 来件或任务关联可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/0

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-246"></a>

## FIELD-246 外部请求证据

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-246`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示绑定的单个接收应用、门店编码集合、原请求、实际尝试及状态。应用返回一条受理单时记录一次该应用受理。各门店实收须有对应证据，未知结果沿原请求查询。 外部请求证据

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示绑定的单个接收应用、门店编码集合、原请求、实际尝试及状态。应用返回一条受理单时记录一次该应用受理。各门店实收须有对应证据，未知结果沿原请求查询。 外部请求证据
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示绑定的单个接收应用、门店编码集合、原请求、实际尝试及状态。应用返回一条受理单时记录一次该应用受理。各门店实收须有对应证据，未知结果沿原请求查询。 外部请求证据

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 外部请求证据可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/1

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-247"></a>

## FIELD-247 本租户规则、培育策略和新任务 ID

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-247`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按本租户已确认接收流水选择本租户可用分配规则与同二级分类的培育策略，回显绑定版本、接收方任务编号与首轮。 本租户规则、培育策略和新任务 ID

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按本租户已确认接收流水选择本租户可用分配规则与同二级分类的培育策略，回显绑定版本、接收方任务编号与首轮。 本租户规则、培育策略和新任务 ID
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按本租户已确认接收流水选择本租户可用分配规则与同二级分类的培育策略，回显绑定版本、接收方任务编号与首轮。 本租户规则、培育策略和新任务 ID

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本租户规则、培育策略和新任务 ID可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/10

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-248"></a>

## FIELD-248 同品牌本系统移交

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-248`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按实际接收租户展示原请求与独立接收流水。多门店回同一授权总部时，展示一笔总部交接及其完整门店明细。 同品牌本系统移交

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按实际接收租户展示原请求与独立接收流水。多门店回同一授权总部时，展示一笔总部交接及其完整门店明细。 同品牌本系统移交
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按实际接收租户展示原请求与独立接收流水。多门店回同一授权总部时，展示一笔总部交接及其完整门店明细。 同品牌本系统移交

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同品牌本系统移交可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/2

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-249"></a>

## FIELD-249 下载包证据

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-249`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。已生成文件及实际导出事实分别保留。 下载包证据

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 已生成文件及实际导出事实分别保留。 下载包证据
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：已生成文件及实际导出事实分别保留。 下载包证据

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下载包证据可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/3

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-250"></a>

## FIELD-250 下发办理记录

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-250`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。保留原任务、轮次、绑定版本、方式、触发主体、原请求及实际目标。接入直发回显策略对象和清洗后固定意向门店。已绑定的历史版本按原记录展示。 下发办理记录

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 保留原任务、轮次、绑定版本、方式、触发主体、原请求及实际目标。接入直发回显策略对象和清洗后固定意向门店。已绑定的历史版本按原记录展示。 下发办理记录
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：保留原任务、轮次、绑定版本、方式、触发主体、原请求及实际目标。接入直发回显策略对象和清洗后固定意向门店。已绑定的历史版本按原记录展示。 下发办理记录

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发办理记录可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/4

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-251"></a>

## FIELD-251 逐条原生及派生线索明细

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-251`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按能核对的证据展示原生或派生线索、门店编码与实际目标。必须确定归属才可发送的记录若无法唯一对应，显示原事项待核。 逐条原生及派生线索明细

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按能核对的证据展示原生或派生线索、门店编码与实际目标。必须确定归属才可发送的记录若无法唯一对应，显示原事项待核。 逐条原生及派生线索明细
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按能核对的证据展示原生或派生线索、门店编码与实际目标。必须确定归属才可发送的记录若无法唯一对应，显示原事项待核。 逐条原生及派生线索明细

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 逐条原生及派生线索明细可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/5

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-252"></a>

## FIELD-252 目标类型与可核对凭据

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-252`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示目标类型、具体目标及原次证据。外部受理、内部接收流水、门店实收及模拟凭据各按原记录和相应授权查询。 目标类型与可核对凭据

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示目标类型、具体目标及原次证据。外部受理、内部接收流水、门店实收及模拟凭据各按原记录和相应授权查询。 目标类型与可核对凭据
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示目标类型、具体目标及原次证据。外部受理、内部接收流水、门店实收及模拟凭据各按原记录和相应授权查询。 目标类型与可核对凭据

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 目标类型与可核对凭据可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/6

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-253"></a>

## FIELD-253 本方下发失败流水

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-253`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。已有明确失败时，以原请求、目标和本次尝试核对对应流水。重复失败回执复用同一流水，再次尝试明确失败时另记一笔。失败明细从本租户导入批次的失败日志按权限核对。 本方下发失败流水

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 已有明确失败时，以原请求、目标和本次尝试核对对应流水。重复失败回执复用同一流水，再次尝试明确失败时另记一笔。失败明细从本租户导入批次的失败日志按权限核对。 本方下发失败流水
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：已有明确失败时，以原请求、目标和本次尝试核对对应流水。重复失败回执复用同一流水，再次尝试明确失败时另记一笔。失败明细从本租户导入批次的失败日志按权限核对。 本方下发失败流水

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本方下发失败流水可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/7

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-254"></a>

## FIELD-254 接收租户与上游任务 ID

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-254`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。核对上游任务、原轮、实际接收租户和原请求。多家门店回同一有权总部的业务明细在同一笔总部交接下展示。 接收租户与上游任务 ID

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 核对上游任务、原轮、实际接收租户和原请求。多家门店回同一有权总部的业务明细在同一笔总部交接下展示。 接收租户与上游任务 ID
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：核对上游任务、原轮、实际接收租户和原请求。多家门店回同一有权总部的业务明细在同一笔总部交接下展示。 接收租户与上游任务 ID

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接收租户与上游任务 ID可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/8

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-255"></a>

## FIELD-255 本租户接收流水单号

单功能页面／局部明确关联：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`PAGE-2227`

字段：`reference-255`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。确认接收后生成本目标独立流水。重复确认复用原流水，发送方按实际目标核对接收证据。 本租户接收流水单号

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 确认接收后生成本目标独立流水。重复确认复用原流水，发送方按实际目标核对接收证据。 本租户接收流水单号
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：确认接收后生成本目标独立流水。重复确认复用原流水，发送方按实际目标核对接收证据。 本租户接收流水单号

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 本租户接收流水单号可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2227
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2227/fields/9

局部说明：[LOCAL-042](local-logic/LOCAL-042.md)

任务：

测试：CHECK-AC-111-DELIVERY

<a id="FIELD-256"></a>

## FIELD-256 业务导航

单功能页面／局部明确关联：

- [展示智能培育系统授权入口 · FUNC\-001](features/FUNC-001.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [按当前授权读取租户业务记录 · FUNC\-003](features/FUNC-003.md)
- [切换超管在智能培育系统中的租户视角 · FUNC\-004](features/FUNC-004.md)
- [查看固定归属的授权菜单 · FUNC\-176](features/FUNC-176.md)
- [登录并打开角色入口 · FUNC\-CURRENT\-001](features/FUNC-CURRENT-001.md)

业务对象：`PAGE-WORKSPACE`

字段：`reference-256`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。按当前租户和角色展示入口。坐席从「坐席工作台 → 培育作业 → 坐席作业」进入培育工作台，租户管理员从「坐席工作台 → 培育作业 → 分配审核」办理指派，超管和获授权租管可进入「系统管理 → 接入配置 → 应用接入」。 业务导航

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 按当前租户和角色展示入口。坐席从「坐席工作台 → 培育作业 → 坐席作业」进入培育工作台，租户管理员从「坐席工作台 → 培育作业 → 分配审核」办理指派，超管和获授权租管可进入「系统管理 → 接入配置 → 应用接入」。 业务导航
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：按当前租户和角色展示入口。坐席从「坐席工作台 → 培育作业 → 坐席作业」进入培育工作台，租户管理员从「坐席工作台 → 培育作业 → 分配审核」办理指派，超管和获授权租管可进入「系统管理 → 接入配置 → 应用接入」。 业务导航

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 业务导航可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-WORKSPACE
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-WORKSPACE/fields/0

局部说明：[LOCAL-001](local-logic/LOCAL-001.md)

任务：

测试：CHECK-AC-001-AUTH

<a id="FIELD-257"></a>

## FIELD-257 当前租户

单功能页面／局部明确关联：

- [展示智能培育系统授权入口 · FUNC\-001](features/FUNC-001.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [按当前授权读取租户业务记录 · FUNC\-003](features/FUNC-003.md)
- [切换超管在智能培育系统中的租户视角 · FUNC\-004](features/FUNC-004.md)
- [查看固定归属的授权菜单 · FUNC\-176](features/FUNC-176.md)
- [登录并打开角色入口 · FUNC\-CURRENT\-001](features/FUNC-CURRENT-001.md)

业务对象：`PAGE-WORKSPACE`

字段：`reference-257`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。显示当前数据对应的租户。超管可从有权范围内选择目标租户。 当前租户

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 显示当前数据对应的租户。超管可从有权范围内选择目标租户。 当前租户
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：显示当前数据对应的租户。超管可从有权范围内选择目标租户。 当前租户

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前租户可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-WORKSPACE
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-WORKSPACE/fields/1

局部说明：[LOCAL-001](local-logic/LOCAL-001.md)

任务：

测试：CHECK-AC-001-AUTH

<a id="FIELD-258"></a>

## FIELD-258 接入配置与质检入口

单功能页面／局部明确关联：

- [展示智能培育系统授权入口 · FUNC\-001](features/FUNC-001.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [按当前授权读取租户业务记录 · FUNC\-003](features/FUNC-003.md)
- [切换超管在智能培育系统中的租户视角 · FUNC\-004](features/FUNC-004.md)
- [查看固定归属的授权菜单 · FUNC\-176](features/FUNC-176.md)
- [登录并打开角色入口 · FUNC\-CURRENT\-001](features/FUNC-CURRENT-001.md)

业务对象：`PAGE-WORKSPACE`

字段：`reference-258`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。系统管理的接入配置二级菜单为应用接入、智能体关联、云呼叫账号。应用接入包含外部依赖和外部接入两个页签；云呼叫账号沿用现有功能，不因菜单重组复制账号维护。 质检保留看板/明细/申诉与敏感词库/客户问句；模型配置和任务记录入口撤除。AI服务与AI计费按原授权保留唯一入口。 接入配置与质检入口

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- 系统管理的接入配置二级菜单为应用接入、智能体关联、云呼叫账号。应用接入包含外部依赖和外部接入两个页签；云呼叫账号沿用现有功能，不因菜单重组复制账号维护。 质检保留看板/明细/申诉与敏感词库/客户问句；模型配置和任务记录入口撤除。AI服务与AI计费按原授权保留唯一入口。 接入配置与质检入口
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：系统管理的接入配置二级菜单为应用接入、智能体关联、云呼叫账号。应用接入包含外部依赖和外部接入两个页签；云呼叫账号沿用现有功能，不因菜单重组复制账号维护。 质检保留看板/明细/申诉与敏感词库/客户问句；模型配置和任务记录入口撤除。AI服务与AI计费按原授权保留唯一入口。 接入配置与质检入口

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 接入配置与质检入口可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-WORKSPACE
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-WORKSPACE/fields/2

局部说明：[LOCAL-001](local-logic/LOCAL-001.md)

任务：

测试：CHECK-AC-001-AUTH

<a id="FIELD-259"></a>

## FIELD-259 按权限查看固定菜单

单功能页面／局部明确关联：

- [展示智能培育系统授权入口 · FUNC\-001](features/FUNC-001.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [按当前授权读取租户业务记录 · FUNC\-003](features/FUNC-003.md)
- [切换超管在智能培育系统中的租户视角 · FUNC\-004](features/FUNC-004.md)
- [查看固定归属的授权菜单 · FUNC\-176](features/FUNC-176.md)
- [登录并打开角色入口 · FUNC\-CURRENT\-001](features/FUNC-CURRENT-001.md)

业务对象：`PAGE-WORKSPACE`

字段：`reference-259`

类型：页面信息组

格式/枚举/单位/精度：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

允许 null：True

必填条件：依该信息组的原业务条件和字段定义。AC-521 有权账号的 AI 服务与用量、AI 充值管理归「呼叫中心 → AI 外呼」，各页面跨栏目入口唯一；只过滤无权页面和空分组，不扩大权限。 按权限查看固定菜单

### 默认与初始化

模式：none；值：`null`

缺少可核事实时显示空值或等待核对，由原业务条件决定去向。

### 校验与关联约束

- AC-521 有权账号的 AI 服务与用量、AI 充值管理归「呼叫中心 → AI 外呼」，各页面跨栏目入口唯一；只过滤无权页面和空分组，不扩大权限。 按权限查看固定菜单
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的授权业务人员或对应坐席

可写：
- 对应业务操作的授权主体，读取本信息组不产生额外写入。

### 各状态行为

- 执行相应原业务操作：AC-521 有权账号的 AI 服务与用量、AI 充值管理归「呼叫中心 → AI 外呼」，各页面跨栏目入口唯一；只过滤无权页面和空分组，不扩大权限。 按权限查看固定菜单

### 来源与计算

来源类型：calculated

规则：由当前页面对有权记录的读取结果及原任务状态计算该信息组。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：页面刷新时取当前有权记录。此信息组由业务数据投影，保存由对应局部业务动作处理。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 按权限查看固定菜单可按原关联查得

非法/拒绝：
- 跨本轮或无权范围的取值被拒绝或留待核对

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-WORKSPACE
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-WORKSPACE/fields/3

局部说明：[LOCAL-001](local-logic/LOCAL-001.md)

任务：

测试：CHECK-AC-001-AUTH

<a id="FIELD-CORE-01"></a>

## FIELD-CORE-01 租户标识

单功能页面／局部明确关联：

- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)
- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`intake`

字段：`tenant_id`

类型：string

格式/枚举/单位/精度：非空稳定标识

允许 null：False

必填条件：受理、查询和下游处理始终按授权租户核对

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。受理、查询和下游处理始终按授权租户核对

### 校验与关联约束

- 非空稳定标识
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：受理、查询和下游处理始终按授权租户核对

### 来源与计算

来源类型：system

规则：受理、查询和下游处理始终按授权租户核对

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：受理、查询和下游处理始终按授权租户核对

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 非空稳定标识

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-010

来源条目：
- features:FUNC-010

局部说明：[LOCAL-010](local-logic/LOCAL-010.md)

任务：

测试：CHECK-AC-020-INTAKE

<a id="FIELD-CORE-02"></a>

## FIELD-CORE-02 来源请求标识

单功能页面／局部明确关联：

- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)
- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`intake`

字段：`source_request_id`

类型：string

格式/枚举/单位/精度：文本，来源应用范围内稳定

允许 null：True

必填条件：保存受理请求时按租户、来源应用、原请求共同查重

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。保存受理请求时按租户、来源应用、原请求共同查重

### 校验与关联约束

- 文本，来源应用范围内稳定
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：保存受理请求时按租户、来源应用、原请求共同查重

### 来源与计算

来源类型：system

规则：保存受理请求时按租户、来源应用、原请求共同查重

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：保存受理请求时按租户、来源应用、原请求共同查重

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 文本，来源应用范围内稳定

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-010

来源条目：
- features:FUNC-010

局部说明：[LOCAL-010](local-logic/LOCAL-010.md)

任务：

测试：CHECK-AC-020-INTAKE

<a id="FIELD-CORE-03"></a>

## FIELD-CORE-03 导入批次编号

单功能页面／局部明确关联：

- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)
- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`intake`

字段：`batch_id`

类型：string

格式/枚举/单位/精度：原批次稳定标识

允许 null：True

必填条件：落库后保留失败与成功数量及按行关联。按行定位原来件和失败原因

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。落库后保留失败与成功数量及按行关联。按行定位原来件和失败原因

### 校验与关联约束

- 原批次稳定标识
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：落库后保留失败与成功数量及按行关联。按行定位原来件和失败原因

### 来源与计算

来源类型：system

规则：落库后保留失败与成功数量及按行关联。按行定位原来件和失败原因

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：落库后保留失败与成功数量及按行关联。按行定位原来件和失败原因

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原批次稳定标识

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-068

来源条目：
- features:FUNC-068

局部说明：[LOCAL-068](local-logic/LOCAL-068.md)

任务：

测试：CHECK-AC-276-INTAKE

<a id="FIELD-CORE-04"></a>

## FIELD-CORE-04 实际导入文件行

单功能页面／局部明确关联：

- [提交文件批次按选定规则办理 · FUNC\-068](features/FUNC-068.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [追溯一条天网来件的办理结果 · FUNC\-002](features/FUNC-002.md)
- [设置天网接入适用业务分类 · FUNC\-008](features/FUNC-008.md)
- [接收外部来件并复用原次处理状态 · FUNC\-010](features/FUNC-010.md)
- [按节点串行清洗并匹配来件 · FUNC\-012](features/FUNC-012.md)
- [查看来件清洗与模板匹配轨迹 · FUNC\-013](features/FUNC-013.md)
- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [登记本次明确失败的流水 · FUNC\-069](features/FUNC-069.md)
- [查询并核对本租户失败流水 · FUNC\-070](features/FUNC-070.md)
- [预览分类文件导入校验 · FUNC\-077](features/FUNC-077.md)
- [删除已下载的导入失败日志 · FUNC\-180](features/FUNC-180.md)

业务对象：`intake`

字段：`row_number`

类型：integer

格式/枚举/单位/精度：整数，按原文件顺序

允许 null：True

必填条件：解析文件后写入有效或失败行关联。保留原文件编号

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。解析文件后写入有效或失败行关联。保留原文件编号

### 校验与关联约束

- 整数，按原文件顺序
- 保存批次、逐行回执、原事件和唯一任务关联；文件全部失败仍留可追溯的批次及原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：解析文件后写入有效或失败行关联。保留原文件编号

### 来源与计算

来源类型：system

规则：解析文件后写入有效或失败行关联。保留原文件编号

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：解析文件后写入有效或失败行关联。保留原文件编号

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 整数，按原文件顺序

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-068

来源条目：
- features:FUNC-068

局部说明：[LOCAL-068](local-logic/LOCAL-068.md)

任务：

测试：CHECK-AC-276-INTAKE

<a id="FIELD-CORE-05"></a>

## FIELD-CORE-05 二级分类标识

单功能页面／局部明确关联：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)
- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

业务对象：`fields`

字段：`category_id`

类型：string

格式/枚举/单位/精度：非空稳定标识

允许 null：False

必填条件：提交时校验品牌、归属、启用及规则的有效版本

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。提交时校验品牌、归属、启用及规则的有效版本

### 校验与关联约束

- 非空稳定标识
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：提交时校验品牌、归属、启用及规则的有效版本

### 来源与计算

来源类型：system

规则：提交时校验品牌、归属、启用及规则的有效版本

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：提交时校验品牌、归属、启用及规则的有效版本

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 非空稳定标识

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-009

来源条目：
- features:FUNC-009

局部说明：[LOCAL-009](local-logic/LOCAL-009.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-CORE-06"></a>

## FIELD-CORE-06 业务字段 ID

单功能页面／局部明确关联：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)
- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

业务对象：`fields`

字段：`field_definition_id`

类型：string

格式/枚举/单位/精度：稳定文本

允许 null：True

必填条件：保存字段定义时生成。旧导入与回访按原身份追溯

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。保存字段定义时生成。旧导入与回访按原身份追溯

### 校验与关联约束

- 稳定文本
- 保存字段定义后保留已有配置及原轮绑定；字典的品牌范围、启用状态与外部命名空间在引用时再次核对。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：保存字段定义时生成。旧导入与回访按原身份追溯

### 来源与计算

来源类型：system

规则：保存字段定义时生成。旧导入与回访按原身份追溯

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：保存字段定义时生成。旧导入与回访按原身份追溯

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 稳定文本

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-024

来源条目：
- features:FUNC-024

局部说明：[LOCAL-024](local-logic/LOCAL-024.md)

任务：

测试：CHECK-AC-018-FIELDS

<a id="FIELD-CORE-07"></a>

## FIELD-CORE-07 已绑定分配规则版本

单功能页面／局部明确关联：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`rules`

字段：`rule_version`

类型：string

格式/枚举/单位/精度：版本字符串

允许 null：True

必填条件：受理时绑定。未结业务按保存版本运行

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。受理时绑定。未结业务按保存版本运行

### 校验与关联约束

- 版本字符串
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：受理时绑定。未结业务按保存版本运行

### 来源与计算

来源类型：system

规则：受理时绑定。未结业务按保存版本运行

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：受理时绑定。未结业务按保存版本运行

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 版本字符串

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-011

来源条目：
- features:FUNC-011

局部说明：[LOCAL-011](local-logic/LOCAL-011.md)

任务：

测试：CHECK-AC-023-RULES

<a id="FIELD-CORE-08"></a>

## FIELD-CORE-08 已绑定培育模板版本

单功能页面／局部明确关联：

- [保存培育模板规则 · FUNC\-014](features/FUNC-014.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [按二级分类保存分配规则 · FUNC\-011](features/FUNC-011.md)
- [配置下发模板 · FUNC\-041](features/FUNC-041.md)
- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存分配规则草稿 · FUNC\-165](features/FUNC-165.md)
- [保存培育策略草稿 · FUNC\-166](features/FUNC-166.md)
- [保存分配规则业务编码 · FUNC\-181](features/FUNC-181.md)

业务对象：`rules`

字段：`nurture_template_version`

类型：string

格式/枚举/单位/精度：版本字符串

允许 null：True

必填条件：绑定后保留原版本，条件组沿原轮和当前父策略评估

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。绑定后保留原版本，条件组沿原轮和当前父策略评估

### 校验与关联约束

- 版本字符串
- 启用前检验分类、目标、条件和引用。原任务始终按绑定版本；缺少决定性事实的分支保留待核。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：绑定后保留原版本，条件组沿原轮和当前父策略评估

### 来源与计算

来源类型：system

规则：绑定后保留原版本，条件组沿原轮和当前父策略评估

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：绑定后保留原版本，条件组沿原轮和当前父策略评估

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 版本字符串

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-014

来源条目：
- features:FUNC-014

局部说明：[LOCAL-014](local-logic/LOCAL-014.md)

任务：

测试：CHECK-AC-101-RULES

<a id="FIELD-CORE-09"></a>

## FIELD-CORE-09 人工分配工作时间

单功能页面／局部明确关联：

- [维护工作时间和月度排班 · FUNC\-CURRENT\-005](features/FUNC-CURRENT-005.md)

业务对象：`seat`

字段：`work_hours`

类型：string

格式/枚举/单位/精度：北京时间 HH:mm，起止区间含截止分钟

允许 null：True

必填条件：租户配置保存后供自动和人工指派核对，默认 09:00–20:55

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。租户配置保存后供自动和人工指派核对，默认 09:00–20:55

### 校验与关联约束

- 北京时间 HH:mm，起止区间含截止分钟
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：租户配置保存后供自动和人工指派核对，默认 09:00–20:55

### 来源与计算

来源类型：system

规则：租户配置保存后供自动和人工指派核对，默认 09:00–20:55

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：租户配置保存后供自动和人工指派核对，默认 09:00–20:55

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 北京时间 HH:mm，起止区间含截止分钟

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-005

来源条目：
- features:FUNC-CURRENT-005

局部说明：[LOCAL-CURRENT-005](local-logic/LOCAL-CURRENT-005.md)

任务：

测试：CHECK-AC-CURRENT-005-SEAT

<a id="FIELD-CORE-10"></a>

## FIELD-CORE-10 当天日期和有效班次引用

单功能页面／局部明确关联：

- [维护工作时间和月度排班 · FUNC\-CURRENT\-005](features/FUNC-CURRENT-005.md)

业务对象：`seat`

字段：`schedule_date`

类型：string

格式/枚举/单位/精度：北京时间自然日＋班次 ID

允许 null：True

必填条件：排班保存后按租户和坐席匹配当天。未排班、休息或班次无效不可人工派发

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。排班保存后按租户和坐席匹配当天。未排班、休息或班次无效不可人工派发

### 校验与关联约束

- 北京时间自然日＋班次 ID
- 人工派发先判北京时间租户工作时段，再判当天有效班次；当天排班与电话登录独立。接收量按实际承接及持续办理记账。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：排班保存后按租户和坐席匹配当天。未排班、休息或班次无效不可人工派发

### 来源与计算

来源类型：system

规则：排班保存后按租户和坐席匹配当天。未排班、休息或班次无效不可人工派发

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：排班保存后按租户和坐席匹配当天。未排班、休息或班次无效不可人工派发

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 北京时间自然日＋班次 ID

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-005

来源条目：
- features:FUNC-CURRENT-005

局部说明：[LOCAL-CURRENT-005](local-logic/LOCAL-CURRENT-005.md)

任务：

测试：CHECK-AC-CURRENT-005-SEAT

<a id="FIELD-CORE-11"></a>

## FIELD-CORE-11 任务编号

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`queue`

字段：`task_id`

类型：string

格式/枚举/单位/精度：稳定文本

允许 null：False

必填条件：创建任务时生成并保持，多个回访与发送共用原任务

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。创建任务时生成并保持，多个回访与发送共用原任务

### 校验与关联约束

- 稳定文本
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：创建任务时生成并保持，多个回访与发送共用原任务

### 来源与计算

来源类型：system

规则：创建任务时生成并保持，多个回访与发送共用原任务

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：创建任务时生成并保持，多个回访与发送共用原任务

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 稳定文本

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-019

来源条目：
- features:FUNC-019

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-CORE-12"></a>

## FIELD-CORE-12 轮次编号

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`queue`

字段：`round_id`

类型：string

格式/枚举/单位/精度：稳定文本，与同一任务组合

允许 null：False

必填条件：开启新轮时更新当前值，历史话单和下发沿原轮

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。开启新轮时更新当前值，历史话单和下发沿原轮

### 校验与关联约束

- 稳定文本，与同一任务组合
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：开启新轮时更新当前值，历史话单和下发沿原轮

### 来源与计算

来源类型：system

规则：开启新轮时更新当前值，历史话单和下发沿原轮

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：开启新轮时更新当前值，历史话单和下发沿原轮

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 稳定文本，与同一任务组合

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-019

来源条目：
- features:FUNC-019

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-CORE-13"></a>

## FIELD-CORE-13 负责坐席

单功能页面／局部明确关联：

- [为本租户待办理任务指派坐席 · FUNC\-040](features/FUNC-040.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [自动选择本轮人工外呼坐席 · FUNC\-022](features/FUNC-022.md)
- [确定本轮企微承接路径 · FUNC\-029](features/FUNC-029.md)
- [按场景查询本租户分配待办 · FUNC\-071](features/FUNC-071.md)

业务对象：`queue`

字段：`owner_seat_id`

类型：string

格式/枚举/单位/精度：授权范围内的有效坐席标识

允许 null：True

必填条件：成功分配、确认接听或管理指派时保存，回访历史保持实际办理人

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。成功分配、确认接听或管理指派时保存，回访历史保持实际办理人

### 校验与关联约束

- 授权范围内的有效坐席标识
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：成功分配、确认接听或管理指派时保存，回访历史保持实际办理人

### 来源与计算

来源类型：system

规则：成功分配、确认接听或管理指派时保存，回访历史保持实际办理人

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：成功分配、确认接听或管理指派时保存，回访历史保持实际办理人

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 授权范围内的有效坐席标识

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-040

来源条目：
- features:FUNC-040

局部说明：[LOCAL-040](local-logic/LOCAL-040.md)

任务：

测试：CHECK-AC-124-QUEUE

<a id="FIELD-CORE-14"></a>

## FIELD-CORE-14 培育任务状态

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`queue`

字段：`task_status`

类型：string

格式/枚举/单位/精度：状态枚举，保留中文业务含义

允许 null：True

必填条件：分配、同轮通话、回访、下发及结束时更新原任务状态

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。分配、同轮通话、回访、下发及结束时更新原任务状态

### 校验与关联约束

- 状态枚举，保留中文业务含义
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：分配、同轮通话、回访、下发及结束时更新原任务状态

### 来源与计算

来源类型：system

规则：分配、同轮通话、回访、下发及结束时更新原任务状态

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：分配、同轮通话、回访、下发及结束时更新原任务状态

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 状态枚举，保留中文业务含义

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-019

来源条目：
- features:FUNC-019

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-CORE-15"></a>

## FIELD-CORE-15 当前电话办理状态

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`queue`

字段：`call_state`

类型：string

格式/枚举/单位/精度：requested、active、aftercall 或无当前通话

允许 null：True

必填条件：跟随同轮真实拨出、接听或话后事件更新；保存回访完成后清理会话状态

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。跟随同轮真实拨出、接听或话后事件更新；保存回访完成后清理会话状态

### 校验与关联约束

- requested、active、aftercall 或无当前通话
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：跟随同轮真实拨出、接听或话后事件更新；保存回访完成后清理会话状态

### 来源与计算

来源类型：system

规则：跟随同轮真实拨出、接听或话后事件更新；保存回访完成后清理会话状态

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：跟随同轮真实拨出、接听或话后事件更新；保存回访完成后清理会话状态

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- requested、active、aftercall 或无当前通话

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-019

来源条目：
- features:FUNC-019

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-CORE-16"></a>

## FIELD-CORE-16 下次跟进时间

单功能页面／局部明确关联：

- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`queue`

字段：`next_contact_at`

类型：date-time

格式/枚举/单位/精度：北京时间显示到分钟

允许 null：True

必填条件：回访明确预约时保存，新轮重新计算。无预约为空

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。回访明确预约时保存，新轮重新计算。无预约为空

### 校验与关联约束

- 北京时间显示到分钟
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：回访明确预约时保存，新轮重新计算。无预约为空

### 来源与计算

来源类型：system

规则：回访明确预约时保存，新轮重新计算。无预约为空

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：回访明确预约时保存，新轮重新计算。无预约为空

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 北京时间显示到分钟

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-019

来源条目：
- features:FUNC-019

局部说明：[LOCAL-019](local-logic/LOCAL-019.md)

任务：

测试：CHECK-AC-104-QUEUE

<a id="FIELD-CORE-17"></a>

## FIELD-CORE-17 五队列结果

单功能页面／局部明确关联：

- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)

业务对象：`queue`

字段：`queue_code`

类型：string

格式/枚举/单位/精度：待跟进、跟进中、已跟进、待下发、已下发

允许 null：False

必填条件：按已下发优先、通话状态、审核和业务状态顺序计算

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。按已下发优先、通话状态、审核和业务状态顺序计算

### 校验与关联约束

- 待跟进、跟进中、已跟进、待下发、已下发
- 五队列由原任务状态实时判定，不独立写队列。持有本轮的坐席与来电接听、回访和归队事实一致。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 由当前查询条件与有权数据投影

### 各状态行为

- 触发原业务操作：按已下发优先、通话状态、审核和业务状态顺序计算

### 来源与计算

来源类型：calculated

规则：按已下发优先、通话状态、审核和业务状态顺序计算

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：按已下发优先、通话状态、审核和业务状态顺序计算

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 待跟进、跟进中、已跟进、待下发、已下发

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-008

来源条目：
- features:FUNC-CURRENT-008

局部说明：[LOCAL-CURRENT-008](local-logic/LOCAL-CURRENT-008.md)

任务：

测试：CHECK-AC-CURRENT-008-QUEUE

<a id="FIELD-CORE-18"></a>

## FIELD-CORE-18 本轮 AI 通话状态

单功能页面／局部明确关联：

- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`ai`

字段：`ai_call_status`

类型：string

格式/枚举/单位/精度：通话状态枚举

允许 null：True

必填条件：按已核对的话单取值。未知状态不能补用人工回访

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。按已核对的话单取值。未知状态不能补用人工回访

### 校验与关联约束

- 通话状态枚举
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：按已核对的话单取值。未知状态不能补用人工回访

### 来源与计算

来源类型：system

规则：按已核对的话单取值。未知状态不能补用人工回访

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：按已核对的话单取值。未知状态不能补用人工回访

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 通话状态枚举

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-026

来源条目：
- features:FUNC-026

局部说明：[LOCAL-026](local-logic/LOCAL-026.md)

任务：

测试：CHECK-AC-121-AI

<a id="FIELD-CORE-19"></a>

## FIELD-CORE-19 本轮 AI 通话时长

单功能页面／局部明确关联：

- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`ai`

字段：`ai_duration_seconds`

类型：integer

格式/枚举/单位/精度：非负整数秒，0 有效，缺失为未知

允许 null：True

必填条件：同任务同轮按话单保存；校验缺失及不可识别时保留待核结果

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。同任务同轮按话单保存；校验缺失及不可识别时保留待核结果

### 校验与关联约束

- 非负整数秒，0 有效，缺失为未知
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：同任务同轮按话单保存；校验缺失及不可识别时保留待核结果

### 来源与计算

来源类型：system

规则：同任务同轮按话单保存；校验缺失及不可识别时保留待核结果

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：同任务同轮按话单保存；校验缺失及不可识别时保留待核结果

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 非负整数秒，0 有效，缺失为未知

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-026

来源条目：
- features:FUNC-026

局部说明：[LOCAL-026](local-logic/LOCAL-026.md)

任务：

测试：CHECK-AC-121-AI

<a id="FIELD-CORE-20"></a>

## FIELD-CORE-20 AI 结果意向等级

单功能页面／局部明确关联：

- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`ai`

字段：`ai_intent_level`

类型：string

格式/枚举/单位/精度：当前绑定品牌字典的稳定值

允许 null：True

必填条件：按原模板保存的字典识别名称或编码，未知值不跨轮套用

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。按原模板保存的字典识别名称或编码，未知值不跨轮套用

### 校验与关联约束

- 当前绑定品牌字典的稳定值
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：按原模板保存的字典识别名称或编码，未知值不跨轮套用

### 来源与计算

来源类型：system

规则：按原模板保存的字典识别名称或编码，未知值不跨轮套用

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：按原模板保存的字典识别名称或编码，未知值不跨轮套用

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前绑定品牌字典的稳定值

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-026

来源条目：
- features:FUNC-026

局部说明：[LOCAL-026](local-logic/LOCAL-026.md)

任务：

测试：CHECK-AC-121-AI

<a id="FIELD-CORE-21"></a>

## FIELD-CORE-21 AI 结果线索状态

单功能页面／局部明确关联：

- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`ai`

字段：`ai_lead_status`

类型：string

格式/枚举/单位/精度：当前绑定品牌字典的稳定值

允许 null：True

必填条件：按原模板保存的线索状态字典识别，缺值是否阻断按当前条件组判断

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。按原模板保存的线索状态字典识别，缺值是否阻断按当前条件组判断

### 校验与关联约束

- 当前绑定品牌字典的稳定值
- AI 回包核对原任务、轮次、实际通话与标签供应商。呼叫时长零与缺失分开，异常保留原因。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：按原模板保存的线索状态字典识别，缺值是否阻断按当前条件组判断

### 来源与计算

来源类型：system

规则：按原模板保存的线索状态字典识别，缺值是否阻断按当前条件组判断

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：按原模板保存的线索状态字典识别，缺值是否阻断按当前条件组判断

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 当前绑定品牌字典的稳定值

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-026

来源条目：
- features:FUNC-026

局部说明：[LOCAL-026](local-logic/LOCAL-026.md)

任务：

测试：CHECK-AC-121-AI

<a id="FIELD-CORE-22"></a>

## FIELD-CORE-22 下发事项状态

单功能页面／局部明确关联：

- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`delivery`

字段：`delivery_state`

类型：string

格式/枚举/单位/精度：下发待确认、下发待核对、待下发、待下发审核、已下发

允许 null：True

必填条件：从原任务原轮办理决定，从空门店确认经审核或免审提交后更新

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。从原任务原轮办理决定，从空门店确认经审核或免审提交后更新

### 校验与关联约束

- 下发待确认、下发待核对、待下发、待下发审核、已下发
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：从原任务原轮办理决定，从空门店确认经审核或免审提交后更新

### 来源与计算

来源类型：system

规则：从原任务原轮办理决定，从空门店确认经审核或免审提交后更新

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：从原任务原轮办理决定，从空门店确认经审核或免审提交后更新

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 下发待确认、下发待核对、待下发、待下发审核、已下发

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-043

来源条目：
- features:FUNC-043

局部说明：[LOCAL-043](local-logic/LOCAL-043.md)

任务：

测试：CHECK-AC-204-DELIVERY

<a id="FIELD-CORE-23"></a>

## FIELD-CORE-23 本轮实际意向门店

单功能页面／局部明确关联：

- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`delivery`

字段：`intent_store_set`

类型：array

格式/枚举/单位/精度：按有效来源和稳定文本编码去重的集合，空集可保存

允许 null：True

必填条件：保留当时门店来源和原始选择。零门店进待确认，后续确认写原事项

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。保留当时门店来源和原始选择。零门店进待确认，后续确认写原事项

### 校验与关联约束

- 按有效来源和稳定文本编码去重的集合，空集可保存
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：保留当时门店来源和原始选择。零门店进待确认，后续确认写原事项

### 来源与计算

来源类型：system

规则：保留当时门店来源和原始选择。零门店进待确认，后续确认写原事项

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：保留当时门店来源和原始选择。零门店进待确认，后续确认写原事项

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 按有效来源和稳定文本编码去重的集合，空集可保存

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-063

来源条目：
- features:FUNC-063

局部说明：[LOCAL-063](local-logic/LOCAL-063.md)

任务：

测试：CHECK-AC-245-DELIVERY

<a id="FIELD-CORE-24"></a>

## FIELD-CORE-24 实际发送请求编号

单功能页面／局部明确关联：

- [提交外部系统下发 · FUNC\-048](features/FUNC-048.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [登记接入直发去向 · FUNC\-042](features/FUNC-042.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [发起同品牌本系统移交 · FUNC\-044](features/FUNC-044.md)
- [确认本系统移交接收 · FUNC\-045](features/FUNC-045.md)
- [查看本租户移交接收记录 · FUNC\-046](features/FUNC-046.md)
- [建立接收租户的培育任务 · FUNC\-047](features/FUNC-047.md)
- [按受理回执更新外部交接结果 · FUNC\-049](features/FUNC-049.md)
- [查看下发记录与交接凭据 · FUNC\-050](features/FUNC-050.md)
- [核对结果未知的外部原请求 · FUNC\-051](features/FUNC-051.md)
- [沿原次重试明确失败的外部下发 · FUNC\-052](features/FUNC-052.md)
- [按下发模板生成交接包 · FUNC\-053](features/FUNC-053.md)
- [从下发记录下载已生成的交接包 · FUNC\-054](features/FUNC-054.md)

业务对象：`delivery`

字段：`dispatch_request_id`

类型：string

格式/枚举/单位/精度：原提交及重试可追踪标识

允许 null：True

必填条件：正式提交时在原事项落库；核对外部受理或接收使用该原请求

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。正式提交时在原事项落库；核对外部受理或接收使用该原请求

### 校验与关联约束

- 原提交及重试可追踪标识
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：正式提交时在原事项落库；核对外部受理或接收使用该原请求

### 来源与计算

来源类型：system

规则：正式提交时在原事项落库；核对外部受理或接收使用该原请求

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：正式提交时在原事项落库；核对外部受理或接收使用该原请求

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原提交及重试可追踪标识

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-048

来源条目：
- features:FUNC-048

局部说明：[LOCAL-048](local-logic/LOCAL-048.md)

任务：

测试：CHECK-AC-112-DELIVERY

<a id="FIELD-CORE-25"></a>

## FIELD-CORE-25 提审内容身份

单功能页面／局部明确关联：

- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`delivery`

字段：`review_fingerprint`

类型：string

格式/枚举/单位/精度：原任务、轮次、模板、门店、目标和发送字段的内容指纹

允许 null：True

必填条件：提审时冻结。审批比对当前事实，内容变化时回原事项核对

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。提审时冻结。审批比对当前事实，内容变化时回原事项核对

### 校验与关联约束

- 原任务、轮次、模板、门店、目标和发送字段的内容指纹
- 同原任务、原轮、模板版本持有唯一已知事项。审核申请冻结提交内容，外部回执按原请求和目标去重。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：提审时冻结。审批比对当前事实，内容变化时回原事项核对

### 来源与计算

来源类型：system

规则：提审时冻结。审批比对当前事实，内容变化时回原事项核对

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：提审时冻结。审批比对当前事实，内容变化时回原事项核对

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 原任务、轮次、模板、门店、目标和发送字段的内容指纹

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-078

来源条目：
- features:FUNC-078

局部说明：[LOCAL-078](local-logic/LOCAL-078.md)

任务：

测试：CHECK-AC-310-DELIVERY

<a id="FIELD-CORE-26"></a>

## FIELD-CORE-26 通话事实标识

单功能页面／局部明确关联：

- [查询 AI 原始通话记录 · FUNC\-CURRENT\-017](features/FUNC-CURRENT-017.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)

业务对象：`calls`

字段：`call_id`

类型：string

格式/枚举/单位/精度：稳定文本，关联原次记录

允许 null：False

必填条件：记录真实发起或回包后沿同一请求核对，共享号码不能替代

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。记录真实发起或回包后沿同一请求核对，共享号码不能替代

### 校验与关联约束

- 稳定文本，关联原次记录
- 回访或话单先到均按原次关联，同号不同任务或不同轮不替代。同一执行记录原人工、预测与转 AI 的证据。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：记录真实发起或回包后沿同一请求核对，共享号码不能替代

### 来源与计算

来源类型：system

规则：记录真实发起或回包后沿同一请求核对，共享号码不能替代

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：记录真实发起或回包后沿同一请求核对，共享号码不能替代

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 稳定文本，关联原次记录

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-017

来源条目：
- features:FUNC-CURRENT-017

局部说明：[LOCAL-CURRENT-017](local-logic/LOCAL-CURRENT-017.md)

任务：

测试：CHECK-AC-CURRENT-017-CALLS

<a id="FIELD-CORE-27"></a>

## FIELD-CORE-27 成员状态

单功能页面／局部明确关联：

- [管理租户成员及账号状态 · FUNC\-CURRENT\-004](features/FUNC-CURRENT-004.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [配置内部账号的作业能力 · FUNC\-005](features/FUNC-005.md)
- [从企微通讯录选择成员并保存账号关联 · FUNC\-007](features/FUNC-007.md)

业务对象：`auth`

字段：`member_enabled`

类型：boolean

格式/枚举/单位/精度：布尔值，按租户成员生效

允许 null：False

必填条件：按租户保存成员启停及角色，影响授权读取和写入

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。按租户保存成员启停及角色，影响授权读取和写入

### 校验与关联约束

- 布尔值，按租户成员生效
- 同账号的登录状态与某租户成员状态分别保存。停用成员影响该租户权限，保留原审计。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：按租户保存成员启停及角色，影响授权读取和写入

### 来源与计算

来源类型：system

规则：按租户保存成员启停及角色，影响授权读取和写入

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：按租户保存成员启停及角色，影响授权读取和写入

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 布尔值，按租户成员生效

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-004

来源条目：
- features:FUNC-CURRENT-004

局部说明：[LOCAL-CURRENT-004](local-logic/LOCAL-CURRENT-004.md)

任务：

测试：CHECK-AC-CURRENT-004-AUTH

<a id="FIELD-CORE-28"></a>

## FIELD-CORE-28 归一客户号码

单功能页面／局部明确关联：

- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

业务对象：`customer`

字段：`canonical_phone`

类型：string

格式/枚举/单位/精度：完整手机号，显示和访问依当前权限

允许 null：True

必填条件：档案关联阶段按同租户、企业和可核对号码归集

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。档案关联阶段按同租户、企业和可核对号码归集

### 校验与关联约束

- 完整手机号，显示和访问依当前权限
- 使用租户、企业和归一完整号码作为档案汇总边界，任务、回访及下发按原轮身份附属。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 由当前查询条件与有权数据投影

### 各状态行为

- 触发原业务操作：档案关联阶段按同租户、企业和可核对号码归集

### 来源与计算

来源类型：calculated

规则：档案关联阶段按同租户、企业和可核对号码归集

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：档案关联阶段按同租户、企业和可核对号码归集

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 完整手机号，显示和访问依当前权限

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-009

来源条目：
- features:FUNC-CURRENT-009

局部说明：[LOCAL-CURRENT-009](local-logic/LOCAL-CURRENT-009.md)

任务：

测试：CHECK-AC-CURRENT-009-CUSTOMER

<a id="FIELD-CORE-29"></a>

## FIELD-CORE-29 报表期间

单功能页面／局部明确关联：

- [查看培育任务报表及下发回执 · FUNC\-CURRENT\-028](features/FUNC-CURRENT-028.md)

业务对象：`reports`

字段：`report_period`

类型：string

格式/枚举/单位/精度：北京时间自然日、日期区间

允许 null：True

必填条件：查询阶段选择，不写入业务事件。按所选视图的事件日期筛选

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。查询阶段选择，不写入业务事件。按所选视图的事件日期筛选

### 校验与关联约束

- 北京时间自然日、日期区间
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 由当前查询条件与有权数据投影

### 各状态行为

- 触发原业务操作：查询阶段选择，不写入业务事件。按所选视图的事件日期筛选

### 来源与计算

来源类型：calculated

规则：查询阶段选择，不写入业务事件。按所选视图的事件日期筛选

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：查询阶段选择，不写入业务事件。按所选视图的事件日期筛选

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 北京时间自然日、日期区间

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-028

来源条目：
- features:FUNC-CURRENT-028

局部说明：[LOCAL-CURRENT-028](local-logic/LOCAL-CURRENT-028.md)

任务：

测试：CHECK-AC-CURRENT-028-REPORTS

<a id="FIELD-CORE-30"></a>

## FIELD-CORE-30 接收事实

单功能页面／局部明确关联：

- [查看培育任务报表及下发回执 · FUNC\-CURRENT\-028](features/FUNC-CURRENT-028.md)

业务对象：`reports`

字段：`receiver_evidence`

类型：string

格式/枚举/单位/精度：请求号、接收目标及真实回执状态的组合

允许 null：True

必填条件：实际回执写原请求和目标。模拟收件、缺失、待核按实保留

### 默认与初始化

模式：none；值：`null`

按原业务来源、历史值和配置核对。实际回执写原请求和目标。模拟收件、缺失、待核按实保留

### 校验与关联约束

- 请求号、接收目标及真实回执状态的组合
- 统计依运营定义的日期、可核查事实和去重键。当前待办和历史办理按各自归属得出结果。

### 读写权限

可读：
- 当前租户的有权角色

可写：
- 有权业务操作或经授权的系统事件

### 各状态行为

- 触发原业务操作：实际回执写原请求和目标。模拟收件、缺失、待核按实保留

### 来源与计算

来源类型：system

规则：实际回执写原请求和目标。模拟收件、缺失、待核按实保留

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：实际回执写原请求和目标。模拟收件、缺失、待核按实保留

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 请求号、接收目标及真实回执状态的组合

非法/拒绝：
- 无权的租户、任务或轮次值

### 依据、使用位置与验证

来源：
- documentation/input/functions.json#FUNC-CURRENT-028

来源条目：
- features:FUNC-CURRENT-028

局部说明：[LOCAL-CURRENT-028](local-logic/LOCAL-CURRENT-028.md)

任务：

测试：CHECK-AC-CURRENT-028-REPORTS

<a id="FIELD-CURRENT-038"></a>

## FIELD-CURRENT-038 末次回访摘要字段绑定

单功能页面／局部明确关联：

- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)
- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)

业务对象：`二级业务分类`

字段：`last_visit_summary_binding`

类型：当前分类字段引用

格式/枚举/单位/精度：意向、车系、门店三个当前分类的填写字段引用

允许 null：True

必填条件：记录当前二级分类三个摘要项与可用填写字段的对应关系，保存分类时更新，正式回访时保留当时绑定。

### 默认与初始化

模式：none；值：`null`

未记录或不可核对时显示当前事实对应的空值提示。

### 校验与关联约束

- 已选择字段停用、移除或类型不适用时，在分类配置中提示重新选择。已有已保存回访沿其原绑定读取。
- 按当前分类权限和原一条正式回访的历史保存证据核对。

### 读写权限

可读：
- 本租户有权查看人员

可写：
- 有权分类配置人员

### 各状态行为

- 有权读取或回访保存：记录当前二级分类三个摘要项与可用填写字段的对应关系，保存分类时更新，正式回访时保留当时绑定。

### 来源与计算

来源类型：input

规则：记录当前二级分类三个摘要项与可用填写字段的对应关系，保存分类时更新，正式回访时保留当时绑定。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：记录当前二级分类三个摘要项与可用填写字段的对应关系，保存分类时更新，正式回访时保留当时绑定。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同分类已启用字段与已保存原回访绑定

非法/拒绝：
- 其他分类字段、跨任务错配或时间无法唯一识别

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2006

来源条目：
- pages:PAGE-2006/fields/3

局部说明：[LOCAL-CURRENT-038](local-logic/LOCAL-CURRENT-038.md)

任务：

测试：CHECK-AC-CURRENT-039-FIELDS

<a id="FIELD-CURRENT-039"></a>

## FIELD-CURRENT-039 末次回访来源与摘要

单功能页面／局部明确关联：

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

业务对象：`客户档案`

字段：`last_visit_summary`

类型：只读复合摘要

格式/枚举/单位/精度：最近一条正式回访的来源和摘要

允许 null：True

必填条件：在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

### 默认与初始化

模式：none；值：`null`

未记录或不可核对时显示当前事实对应的空值提示。

### 校验与关联约束

- 在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。
- 按当前分类权限和原一条正式回访的历史保存证据核对。

### 读写权限

可读：
- 本租户有权查看人员

可写：
- 随正式回访取数，摘要展示为只读。

### 各状态行为

- 有权读取或回访保存：在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

### 来源与计算

来源类型：calculated

规则：在同一客户档案的全部有权任务中，按正式回访保存时间选唯一末次。非 AI 摘要读取原回访时间、意向、车系和门店。AI 摘要读取同任务、同轮、同次 AI 的意向等级、实际开始时间、通话状态及已保存通话小结，显示来源任务与轮次。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：由档案有权任务最近一条可唯一识别的已保存回访计算。只读显示时间、意向等级、车系、门店和来源任务轮次。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同分类已启用字段与已保存原回访绑定

非法/拒绝：
- 其他分类字段、跨任务错配或时间无法唯一识别

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203

来源条目：
- pages:PAGE-2203/fields/5

局部说明：[LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md)

任务：

测试：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

<a id="FIELD-R20-DELIVERY-VALUE-MODE"></a>

## FIELD-R20-DELIVERY-VALUE-MODE 下发字段取值方式

单功能页面／局部明确关联：

- [配置下发模板 · FUNC\-041](features/FUNC-041.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看配置版本 · FUNC\-072](features/FUNC-072.md)
- [复制配置 · FUNC\-073](features/FUNC-073.md)
- [启用配置 · FUNC\-074](features/FUNC-074.md)
- [停用配置 · FUNC\-075](features/FUNC-075.md)
- [删除配置 · FUNC\-076](features/FUNC-076.md)
- [保存下发模板草稿 · FUNC\-167](features/FUNC-167.md)
- [按字段及渠道配置下发取值方式 · FUNC\-CURRENT\-037](features/FUNC-CURRENT-037.md)

业务对象：`普通下发字段`

字段：`value_mode`

类型：枚举

格式/枚举/单位/精度：使用本轮回访填写、使用本轮 AI 结果、每次使用固定值

允许 null：True

必填条件：每行保存当前有效取值方式。选择固定值时保存已验证的控件值和选项标识。切换字段清除原取值及来源。历史执行按原绑定版本。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 每行保存当前有效取值方式。选择固定值时保存已验证的控件值和选项标识。切换字段清除原取值及来源。历史执行按原绑定版本。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 按业务操作权限保存。

### 各状态行为

- 对应配置、正式回访或摘要查询：每行保存当前有效取值方式。选择固定值时保存已验证的控件值和选项标识。切换字段清除原取值及来源。历史执行按原绑定版本。

### 来源与计算

来源类型：input

规则：每行保存当前有效取值方式。选择固定值时保存已验证的控件值和选项标识。切换字段清除原取值及来源。历史执行按原绑定版本。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：每行保存当前有效取值方式。选择固定值时保存已验证的控件值和选项标识。切换字段清除原取值及来源。历史执行按原绑定版本。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21013
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-21013/fields/16

局部说明：[LOCAL-041](local-logic/LOCAL-041.md)

任务：

测试：CHECK-AC-201-DELIVERY, CHECK-AC-202-DELIVERY, CHECK-AC-203-DELIVERY, CHECK-AC-251-DELIVERY, CHECK-AC-254-DELIVERY, CHECK-AC-257-DELIVERY, CHECK-AC-308-DELIVERY, CHECK-AC-309-DELIVERY, CHECK-AC-485-DELIVERY, CHECK-AC-486-DELIVERY, CHECK-AC-490-DELIVERY, CHECK-AC-491-DELIVERY, CHECK-AC-492-DELIVERY, CHECK-AC-531-DELIVERY, CHECK-AC-536-DELIVERY, CHECK-AC-542-DELIVERY, CHECK-AC-543-DELIVERY, CHECK-AC-545-DELIVERY, CHECK-AC-560-DELIVERY

<a id="FIELD-R20-CATEGORY-SUMMARY"></a>

## FIELD-R20-CATEGORY-SUMMARY 二级分类末次摘要来源

单功能页面／局部明确关联：

- [设置分类的末次回访摘要字段 · FUNC\-CURRENT\-038](features/FUNC-CURRENT-038.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)
- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)
- [保存分类场景应用关联 · FUNC\-172](features/FUNC-172.md)

业务对象：`二级分类`

字段：`profile_summary_fields`

类型：字段绑定集合

格式/枚举/单位/精度：当前启用的意向等级、车系、门店字段标识

允许 null：True

必填条件：唯一标准字段自动识别，多个候选应指定。归属当前分类，保存时校验适用字段，改绑不改历史回访。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 唯一标准字段自动识别，多个候选应指定。归属当前分类，保存时校验适用字段，改绑不改历史回访。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 按业务操作权限保存。

### 各状态行为

- 对应配置、正式回访或摘要查询：唯一标准字段自动识别，多个候选应指定。归属当前分类，保存时校验适用字段，改绑不改历史回访。

### 来源与计算

来源类型：input

规则：唯一标准字段自动识别，多个候选应指定。归属当前分类，保存时校验适用字段，改绑不改历史回访。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：唯一标准字段自动识别，多个候选应指定。归属当前分类，保存时校验适用字段，改绑不改历史回访。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2006
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2006/fields/4

局部说明：[LOCAL-CURRENT-038](local-logic/LOCAL-CURRENT-038.md)

任务：

测试：CHECK-AC-CURRENT-039-FIELDS

<a id="FIELD-R20-SUMMARY-FIELD-REF"></a>

## FIELD-R20-SUMMARY-FIELD-REF 摘要所用填写字段

单功能页面／局部明确关联：

- [保存分类的回访填写字段 · FUNC\-024](features/FUNC-024.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [保存二级分类的共用导入字段定义 · FUNC\-009](features/FUNC-009.md)

业务对象：`分类填写字段`

字段：`summary_field_reference`

类型：稳定字段标识

格式/枚举/单位/精度：对应摘要项当前可核对的字段身份

允许 null：True

必填条件：同一分类的启用填写字段可作为摘要来源。按字段身份引用，用正式回访的保存快照计算摘要。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 同一分类的启用填写字段可作为摘要来源。按字段身份引用，用正式回访的保存快照计算摘要。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 读取原保存结果，摘要只读。

### 各状态行为

- 对应配置、正式回访或摘要查询：同一分类的启用填写字段可作为摘要来源。按字段身份引用，用正式回访的保存快照计算摘要。

### 来源与计算

来源类型：calculated

规则：同一分类的启用填写字段可作为摘要来源。按字段身份引用，用正式回访的保存快照计算摘要。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：同一分类的启用填写字段可作为摘要来源。按字段身份引用，用正式回访的保存快照计算摘要。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2223
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2223/fields/7

局部说明：[LOCAL-024](local-logic/LOCAL-024.md)

任务：

测试：CHECK-AC-018-FIELDS, CHECK-AC-121-FIELDS, CHECK-AC-285-FIELDS, CHECK-AC-523-FIELDS

<a id="FIELD-R20-VISIT-SNAPSHOT"></a>

## FIELD-R20-VISIT-SNAPSHOT 回访保存时的摘要绑定

单功能页面／局部明确关联：

- [提交本轮业务回访 · FUNC\-025](features/FUNC-025.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [创建并绑定培育任务 · FUNC\-015](features/FUNC-015.md)
- [接续在途培育任务 · FUNC\-016](features/FUNC-016.md)
- [按业务事件判定本轮后续动作 · FUNC\-017](features/FUNC-017.md)
- [登记培育任务结束 · FUNC\-018](features/FUNC-018.md)
- [查看本轮任务与办理事实 · FUNC\-019](features/FUNC-019.md)
- [编排本轮 AI 外呼执行 · FUNC\-020](features/FUNC-020.md)
- [接听并确认本轮预外呼承接 · FUNC\-021](features/FUNC-021.md)
- [发起本轮人工外呼 · FUNC\-023](features/FUNC-023.md)
- [登记本轮 AI 外呼回访结果 · FUNC\-026](features/FUNC-026.md)
- [补齐本次回访与当次话单的关系 · FUNC\-027](features/FUNC-027.md)
- [查看回访对应的当次话单 · FUNC\-028](features/FUNC-028.md)
- [核验本轮企微好友关系 · FUNC\-030](features/FUNC-030.md)
- [重新核验本轮企微好友关系 · FUNC\-031](features/FUNC-031.md)
- [推送本轮企微移交包 · FUNC\-032](features/FUNC-032.md)
- [重新推送当前轮企微任务 · FUNC\-033](features/FUNC-033.md)
- [归档本轮企微回包 · FUNC\-034](features/FUNC-034.md)
- [提醒本轮企微超期未跟进 · FUNC\-035](features/FUNC-035.md)
- [智能填充当前回访表单的空白字段 · FUNC\-037](features/FUNC-037.md)
- [自动生成并保存当次通话分析结果 · FUNC\-038](features/FUNC-038.md)
- [判定本轮下发去向 · FUNC\-043](features/FUNC-043.md)
- [转入冷线索分配规则 · FUNC\-061](features/FUNC-061.md)
- [确认原下发事项的门店 · FUNC\-063](features/FUNC-063.md)
- [查询适用的外部预评级 · FUNC\-067](features/FUNC-067.md)
- [提交原轮下发审核 · FUNC\-078](features/FUNC-078.md)
- [发起回访后线索异步评级 · FUNC\-151](features/FUNC-151.md)
- [结算并回填线索智能评级 · FUNC\-152](features/FUNC-152.md)
- [查看线索导入字段 · FUNC\-153](features/FUNC-153.md)
- [查询同线索任务回访历史 · FUNC\-154](features/FUNC-154.md)
- [查询培育任务AI画像标签 · FUNC\-155](features/FUNC-155.md)
- [查看当前线索实时预评级 · FUNC\-156](features/FUNC-156.md)
- [查询当前任务推荐话术 · FUNC\-173](features/FUNC-173.md)
- [查询赛马排序后的外部门店候选 · FUNC\-175](features/FUNC-175.md)
- [按五队列查看本人的培育任务 · FUNC\-CURRENT\-008](features/FUNC-CURRENT-008.md)

业务对象：`正式回访`

字段：`profile_summary_binding`

类型：历史绑定快照

格式/枚举/单位/精度：原任务、原轮、分类、分类版本、摘要来源字段和保存键

允许 null：True

必填条件：提交正式回访时保存当时的分类与字段绑定。草稿、话单及仅供判定的回包不参与末次正式回访选择。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 提交正式回访时保存当时的分类与字段绑定。草稿、话单及仅供判定的回包不参与末次正式回访选择。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 按业务操作权限保存。

### 各状态行为

- 对应配置、正式回访或摘要查询：提交正式回访时保存当时的分类与字段绑定。草稿、话单及仅供判定的回包不参与末次正式回访选择。

### 来源与计算

来源类型：input

规则：提交正式回访时保存当时的分类与字段绑定。草稿、话单及仅供判定的回包不参与末次正式回访选择。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：提交正式回访时保存当时的分类与字段绑定。草稿、话单及仅供判定的回包不参与末次正式回访选择。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- docs/functional-spec.json#AC-121

来源条目：
- acceptance:AC-121

局部说明：[LOCAL-025](local-logic/LOCAL-025.md)

任务：

测试：CHECK-AC-121-QUEUE, CHECK-AC-123-QUEUE, CHECK-AC-285-QUEUE, CHECK-AC-286-QUEUE, CHECK-AC-458-QUEUE, CHECK-AC-570-QUEUE

<a id="FIELD-R20-AI-INTENT"></a>

## FIELD-R20-AI-INTENT 意向等级

单功能页面／局部明确关联：

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

业务对象：`客户档案 AI 摘要`

字段：`ai_intent_level`

类型：只读摘要值

格式/枚举/单位/精度：字典选项名称

允许 null：True

必填条件：同次 AI 正式保存的意向结果，能按业务字典核对时显示对应名称。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 同次 AI 正式保存的意向结果，能按业务字典核对时显示对应名称。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 读取原保存结果，摘要只读。

### 各状态行为

- 对应配置、正式回访或摘要查询：同次 AI 正式保存的意向结果，能按业务字典核对时显示对应名称。

### 来源与计算

来源类型：calculated

规则：同次 AI 正式保存的意向结果，能按业务字典核对时显示对应名称。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：同次 AI 正式保存的意向结果，能按业务字典核对时显示对应名称。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/1

局部说明：[LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md)

任务：

测试：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

<a id="FIELD-R20-AI-START"></a>

## FIELD-R20-AI-START 通话时间

单功能页面／局部明确关联：

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

业务对象：`客户档案 AI 摘要`

字段：`ai_call_started_at`

类型：只读摘要值

格式/枚举/单位/精度：实际通话开始时间，北京时间展示

允许 null：True

必填条件：取当前关联的同次 AI 话单开始时间。末次回访仍由正式回访实际保存时间决定。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 取当前关联的同次 AI 话单开始时间。末次回访仍由正式回访实际保存时间决定。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 读取原保存结果，摘要只读。

### 各状态行为

- 对应配置、正式回访或摘要查询：取当前关联的同次 AI 话单开始时间。末次回访仍由正式回访实际保存时间决定。

### 来源与计算

来源类型：calculated

规则：取当前关联的同次 AI 话单开始时间。末次回访仍由正式回访实际保存时间决定。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：取当前关联的同次 AI 话单开始时间。末次回访仍由正式回访实际保存时间决定。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/1

局部说明：[LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md)

任务：

测试：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

<a id="FIELD-R20-AI-STATUS"></a>

## FIELD-R20-AI-STATUS 通话状态

单功能页面／局部明确关联：

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

业务对象：`客户档案 AI 摘要`

字段：`ai_call_status`

类型：只读摘要值

格式/枚举/单位/精度：同次 AI 话单归一状态

允许 null：True

必填条件：按同次 AI 话单的规范化状态展示。发生预外呼转 AI 后核对实际 AI 话单。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 按同次 AI 话单的规范化状态展示。发生预外呼转 AI 后核对实际 AI 话单。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 读取原保存结果，摘要只读。

### 各状态行为

- 对应配置、正式回访或摘要查询：按同次 AI 话单的规范化状态展示。发生预外呼转 AI 后核对实际 AI 话单。

### 来源与计算

来源类型：calculated

规则：按同次 AI 话单的规范化状态展示。发生预外呼转 AI 后核对实际 AI 话单。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：按同次 AI 话单的规范化状态展示。发生预外呼转 AI 后核对实际 AI 话单。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/1

局部说明：[LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md)

任务：

测试：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

<a id="FIELD-R20-AI-SUMMARY"></a>

## FIELD-R20-AI-SUMMARY 通话小结

单功能页面／局部明确关联：

- [按已保存回访绑定查阅末次摘要 · FUNC\-CURRENT\-039](features/FUNC-CURRENT-039.md)

共享页面／局部／任务上下文（不等于字段专属归属）：

- [查看客户档案培育历程 · FUNC\-157](features/FUNC-157.md)
- [查询及查看客户档案 · FUNC\-CURRENT\-009](features/FUNC-CURRENT-009.md)

业务对象：`客户档案 AI 摘要`

字段：`ai_call_summary`

类型：只读摘要值

格式/枚举/单位/精度：已保存的同次通话小结文本

允许 null：True

必填条件：读取该次已保存的小结或外呼总结。单项缺失显示未记录，证据冲突显示待核对。

### 默认与初始化

模式：none；值：`null`

按适用渠道、历史版本及已保存事实决定。

### 校验与关联约束

- 读取该次已保存的小结或外呼总结。单项缺失显示未记录，证据冲突显示待核对。

### 读写权限

可读：
- 当前有权的本租户用户

可写：
- 读取原保存结果，摘要只读。

### 各状态行为

- 对应配置、正式回访或摘要查询：读取该次已保存的小结或外呼总结。单项缺失显示未记录，证据冲突显示待核对。

### 来源与计算

来源类型：calculated

规则：读取该次已保存的小结或外呼总结。单项缺失显示未记录，证据冲突显示待核对。

依赖字段：无

### 保存与更新

方式：transient

物理映射：由开发补充

业务保存或更新时机：读取该次已保存的小结或外呼总结。单项缺失显示未记录，证据冲突显示待核对。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 依据当前配置或能核对的同一记录得到的对应值。

非法/拒绝：
- 已停用取值、其他租户记录或原轮和原通话无法核对。

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-2203
- documentation/README.md#当前入口

来源条目：
- pages:PAGE-2203/fields/1

局部说明：[LOCAL-CURRENT-039](local-logic/LOCAL-CURRENT-039.md)

任务：

测试：CHECK-AC-CURRENT-040-CUSTOMER, CHECK-AC-CURRENT-041-CUSTOMER, CHECK-AC-CURRENT-042-CUSTOMER, CHECK-AC-CURRENT-043-CUSTOMER

<a id="FIELD-R21-LINKAGE-CONDITION"></a>

## FIELD-R21-LINKAGE-CONDITION 上游条件与联动结果

单功能页面／局部明确关联：

- [保存填写联动规则 · FUNC\-170](features/FUNC-170.md)

业务对象：`填写联动规则`

字段：`upstream_conditions_and_rules`

类型：规则配置及历史约束

格式/枚举/单位/精度：布尔条件组及配置效果

允许 null：True

必填条件：同一规则多字段 AND，同条件多值 OR。人工渠道命中后限制选项、锁定固定值、提示必填或预填空白文本。

### 默认与初始化

模式：none；值：`null`

仅按本次有权业务配置与原历史记录解释。

### 校验与关联约束

- 同一规则多字段 AND，同条件多值 OR。人工渠道命中后限制选项、锁定固定值、提示必填或预填空白文本。
- 按本租户、二级分类、分配规则及版本定位有效值。

### 读写权限

可读：
- 本租户有权用户

可写：
- 具有填写联动配置权限的人员

### 各状态行为

- 配置、预览及提交：同一规则多字段 AND，同条件多值 OR。人工渠道命中后限制选项、锁定固定值、提示必填或预填空白文本。

### 来源与计算

来源类型：input

规则：同一规则多字段 AND，同条件多值 OR。人工渠道命中后限制选项、锁定固定值、提示必填或预填空白文本。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：启用新的本租户人工渠道规则或按审计读取原冻结规则时保留对应版本。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同租户启用分类字段的有效取值

非法/拒绝：
- 跨租户、失效字段或不适用渠道

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21025

来源条目：
- pages:PAGE-21025/fields/1

局部说明：[LOCAL-170](local-logic/LOCAL-170.md)

任务：

测试：CHECK-AC-509-RULES, CHECK-AC-510-RULES, CHECK-AC-511-RULES, CHECK-AC-525-RULES

<a id="FIELD-R21-LINKAGE-HISTORY"></a>

## FIELD-R21-LINKAGE-HISTORY 历史规则

单功能页面／局部明确关联：

- [保存填写联动规则 · FUNC\-170](features/FUNC-170.md)

业务对象：`填写联动规则`

字段：`historical_applicability`

类型：规则配置及历史约束

格式/枚举/单位/精度：历史状态与规则范围

允许 null：True

必填条件：纯 AI 规则在现行列表隐藏。混合规则仅用于人工与预外呼，原回访和引用快照仍可追溯。

### 默认与初始化

模式：none；值：`null`

仅按本次有权业务配置与原历史记录解释。

### 校验与关联约束

- 纯 AI 规则在现行列表隐藏。混合规则仅用于人工与预外呼，原回访和引用快照仍可追溯。
- 按本租户、二级分类、分配规则及版本定位有效值。

### 读写权限

可读：
- 本租户有权用户

可写：
- 具有填写联动配置权限的人员

### 各状态行为

- 配置、预览及提交：纯 AI 规则在现行列表隐藏。混合规则仅用于人工与预外呼，原回访和引用快照仍可追溯。

### 来源与计算

来源类型：input

规则：纯 AI 规则在现行列表隐藏。混合规则仅用于人工与预外呼，原回访和引用快照仍可追溯。

依赖字段：无

### 保存与更新

方式：stored

物理映射：由开发补充

业务保存或更新时机：启用新的本租户人工渠道规则或按审计读取原冻结规则时保留对应版本。

### 接口映射

由开发依据本字段业务规则补充接口映射，见[开发补充清单](developer-supplement.md)。



### 边界示例

合法：
- 同租户启用分类字段的有效取值

非法/拒绝：
- 跨租户、失效字段或不适用渠道

### 依据、使用位置与验证

来源：
- documentation/input/pages.json#PAGE-21025

来源条目：
- pages:PAGE-21025/fields/2

局部说明：[LOCAL-170](local-logic/LOCAL-170.md)

任务：

测试：CHECK-AC-509-RULES, CHECK-AC-510-RULES, CHECK-AC-511-RULES, CHECK-AC-525-RULES
