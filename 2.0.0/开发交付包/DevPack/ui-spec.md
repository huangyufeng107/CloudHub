# UI 规范说明

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

UI 呈现引用业务字段和局部逻辑，不重新定义业务规则；本说明没有执行视觉或交互测试。

## UI 范围

模式：specified

覆盖当前原型全部菜单和授权上下文页面及评审资料。

依据：
- documentation/input/pages.json
- documentation/README.md

## 设计依据

- 当前 2.0.0 评审原型、现行运行时菜单及原型规则说明。

## 全局布局

- 顶部角色和租户选择、左侧模块导航、内容区承担业务操作。
- 列表按页筛选和查询，宽表在自身容器横向滚动，动作依角色可用。

## 文字规范

- 沿现有中文后台的系统字体，标题、列表和注释清楚分级。

## 颜色规范

- 蓝色主操作和当前视图，状态色辅助原状态文字，权限或失败仍明确显示。

## 间距规范

- 工具区、列表与弹窗沿现行组件等距；表头文字在单元格内垂直居中。

## 可访问性

- 按钮与字段有标签，键盘可到达可用控制，弹层关闭恢复到关联入口。

## 响应式行为

- 主页面保持侧栏和内容关系。窄屏优先让表格和说明容器独立滚动。

## 组件规范

<a id="UI-NAV"></a>

### UI-NAV 导航和页签

变体：
- 模块、菜单、页签、弹窗返回

状态：
- 当前、可切换、无权限

交互：
- 菜单依授权加载；页签有焦点与键盘切换。

<a id="UI-LIST"></a>

### UI-LIST 列表和卡片队列

变体：
- 表格、队列卡片、计数与分页

状态：
- 有数据、空态、加载、失败

交互：
- 查询、重置、只在有实际记录时提供对应下钻。

<a id="UI-FORM"></a>

### UI-FORM 业务表单

变体：
- 弹层表单、规则配置、多值选项

状态：
- 编辑、只读、保存中、校验失败

交互：
- 保留已确认资料，提交失败可读原因。

<a id="UI-DETAIL"></a>

### UI-DETAIL 业务详情

变体：
- 抽屉、详情、原次证据

状态：
- 可读、受限、资料待核

交互：
- 保留原任务和原轮关联，显示缺失状态。

<a id="UI-REVIEW"></a>

### UI-REVIEW 评审与说明

变体：
- 流程图、规则文档、对比视图

状态：
- 选中、隐藏

交互：
- 在页签内阅读，窄屏表格横向滚动。

## 页面规范

- [UI-PAGE-2202](ui-pages/UI-PAGE-2202.md) 坐席作业
- [UI-PAGE-21008](ui-pages/UI-PAGE-21008.md) 分配审核
- [UI-PAGE-21015](ui-pages/UI-PAGE-21015.md) 下发审核
- [UI-PAGE-21027](ui-pages/UI-PAGE-21027.md) 填单审核
- [UI-PAGE-21005](ui-pages/UI-PAGE-21005.md) 通话成效
- [UI-PAGE-2204](ui-pages/UI-PAGE-2204.md) 导入批次
- [UI-PAGE-2203](ui-pages/UI-PAGE-2203.md) 客户档案
- [UI-PAGE-21011](ui-pages/UI-PAGE-21011.md) 分配规则
- [UI-PAGE-21012](ui-pages/UI-PAGE-21012.md) 培育策略
- [UI-PAGE-21013](ui-pages/UI-PAGE-21013.md) 下发配置
- [UI-PAGE-2006](ui-pages/UI-PAGE-2006.md) 业务分类
- [UI-PAGE-2223](ui-pages/UI-PAGE-2223.md) 业务字段
- [UI-PAGE-21025](ui-pages/UI-PAGE-21025.md) 填写联动规则
- [UI-PAGE-21026](ui-pages/UI-PAGE-21026.md) 赛马门店配置
- [UI-PAGE-2103](ui-pages/UI-PAGE-2103.md) AI外呼任务
- [UI-PAGE-2110](ui-pages/UI-PAGE-2110.md) AI业务场景
- [UI-PAGE-2111](ui-pages/UI-PAGE-2111.md) AI标签配置
- [UI-PAGE-2007](ui-pages/UI-PAGE-2007.md) AI 外呼黑名单
- [UI-PAGE-2102](ui-pages/UI-PAGE-2102.md) AI服务与用量
- [UI-PAGE-2112](ui-pages/UI-PAGE-2112.md) AI充值管理
- [UI-PAGE-2205](ui-pages/UI-PAGE-2205.md) 预外呼任务
- [UI-PAGE-2108](ui-pages/UI-PAGE-2108.md) AI 通话记录
- [UI-PAGE-2208](ui-pages/UI-PAGE-2208.md) 云外呼呼叫记录
- [UI-PAGE-2109](ui-pages/UI-PAGE-2109.md) AI 线索回访记录
- [UI-PAGE-21017](ui-pages/UI-PAGE-21017.md) 质检看板
- [UI-PAGE-21018](ui-pages/UI-PAGE-21018.md) 质检申诉
- [UI-PAGE-21019](ui-pages/UI-PAGE-21019.md) 质检明细
- [UI-PAGE-21023](ui-pages/UI-PAGE-21023.md) 外呼敏感词库
- [UI-PAGE-21024](ui-pages/UI-PAGE-21024.md) 客户问句
- [UI-PAGE-2210](ui-pages/UI-PAGE-2210.md) 坐席管理
- [UI-PAGE-21001](ui-pages/UI-PAGE-21001.md) 排班管理
- [UI-PAGE-21014](ui-pages/UI-PAGE-21014.md) 坐席评分
- [UI-PAGE-2211](ui-pages/UI-PAGE-2211.md) 技能管理
- [UI-PAGE-2212](ui-pages/UI-PAGE-2212.md) 外呼组管理
- [UI-PAGE-2213](ui-pages/UI-PAGE-2213.md) 队列管理
- [UI-PAGE-2214](ui-pages/UI-PAGE-2214.md) 坐席配置记录
- [UI-PAGE-2215](ui-pages/UI-PAGE-2215.md) 号码管理
- [UI-PAGE-2216](ui-pages/UI-PAGE-2216.md) 号码池管理
- [UI-PAGE-2217](ui-pages/UI-PAGE-2217.md) 分机管理
- [UI-PAGE-2218](ui-pages/UI-PAGE-2218.md) 时间条件
- [UI-PAGE-21028](ui-pages/UI-PAGE-21028.md) 任务报表
- [UI-PAGE-21029](ui-pages/UI-PAGE-21029.md) 坐席报表
- [UI-PAGE-21030](ui-pages/UI-PAGE-21030.md) 业务报表
- [UI-PAGE-2105](ui-pages/UI-PAGE-2105.md) AI通话统计
- [UI-PAGE-2106](ui-pages/UI-PAGE-2106.md) AI计费统计
- [UI-PAGE-2209](ui-pages/UI-PAGE-2209.md) 云呼叫报表
- [UI-PAGE-2003](ui-pages/UI-PAGE-2003.md) 账号管理
- [UI-PAGE-2004](ui-pages/UI-PAGE-2004.md) 租户管理
- [UI-PAGE-2005](ui-pages/UI-PAGE-2005.md) 品牌管理
- [UI-PAGE-21007](ui-pages/UI-PAGE-21007.md) 基础数据字典
- [UI-PAGE-21016](ui-pages/UI-PAGE-21016.md) 取数接口字典
- [UI-PAGE-2220](ui-pages/UI-PAGE-2220.md) 应用接入
- [UI-PAGE-21022](ui-pages/UI-PAGE-21022.md) 智能体关联
- [UI-PAGE-2219](ui-pages/UI-PAGE-2219.md) 云呼叫账号
- [UI-PAGE-2222](ui-pages/UI-PAGE-2222.md) 操作审计
- [UI-PAGE-2221](ui-pages/UI-PAGE-2221.md) 通话记录核对
- [UI-PAGE-2225](ui-pages/UI-PAGE-2225.md) 坐席事件记录
- [UI-PAGE-2226](ui-pages/UI-PAGE-2226.md) 业务名单
- [UI-PAGE-2227](ui-pages/UI-PAGE-2227.md) 业务记录详情
- [UI-PAGE-WORKSPACE](ui-pages/UI-PAGE-WORKSPACE.md) 产品入口与租户会话
- [UI-PAGE-REVIEW](ui-pages/UI-PAGE-REVIEW.md) 评审页签与工作台规则说明
