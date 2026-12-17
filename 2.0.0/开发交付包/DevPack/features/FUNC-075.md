# 停用配置 · FUNC\-075

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回功能目录](README.md) · [返回开发包入口](../README.md)

## 本功能做什么

显式停用当前配置并退出新业务候选；停用普通保存不启用，原任务及原来件继续读取原绑定版本。

来源业务域：业务&amp;客户；来源业务模块：业务配置。

本页是同一份规划的功能阅读视图，仅整理已声明的关联，不增加业务规则，也不代表本功能已通过完整性核验。

## 推荐阅读顺序

1. 看下面的相关页面，确认用户从哪里进入。
2. 阅读局部逻辑，再按需打开字段定义。
3. 对照本功能验收，查看实施任务及其前置依赖。

[全局逻辑](../global-logic.md)和[通用 UI 规范](../ui-spec.md)供核对共同规则；无需每次从头通读。

## 相关页面

- [分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md) — 共用页面，另有 9 个功能

- [培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md) — 共用页面，另有 7 个功能

- [下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md) — 共用页面，另有 7 个功能

## 局部逻辑

- [停用配置 · LOCAL\-075](../local-logic/LOCAL-075.md)

本局部说明只声明关联当前功能，以下内容直接取自同一份规划。

### 触发与前置条件

触发：停用后停止新增选用，已有绑定沿原版本。

- 本租户管理员
- 在授权的智能培育系统租户内办理并保存可追溯结果。

### 处理步骤

1. **LOCAL\-075\-STEP\-01**：停用后停止新增选用，已有绑定沿原版本。

2. **LOCAL\-075\-STEP\-02**：当前候选状态与原任务历史绑定隔离。

### 分支与异常

- **LOCAL\-075\-BRANCH\-01**：当出现本项所述的异常、权限或判定问题，过期写入须刷新。。

### 完成后的状态

- 显式停用当前配置并退出新业务候选；停用普通保存不启用，原任务及原来件继续读取原绑定版本。

## 本功能明确关联的字段

尚无单功能页面／局部说明明确声明字段，不能从共用模块推定。

## 共用说明中的字段上下文

以下字段来自共用页面、局部说明或任务，用于定位上下文；不等于本功能都需要实现。

- [目标培育模板 · FIELD\-078](../field-specs.md#FIELD-078)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [业务二级分类 · FIELD\-079](../field-specs.md#FIELD-079)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [草稿分类与名称 · FIELD\-080](../field-specs.md#FIELD-080)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [预评级比较方式 · FIELD\-081](../field-specs.md#FIELD-081)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [下发本轮意向等级集合 · FIELD\-082](../field-specs.md#FIELD-082)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [规则业务编码 · FIELD\-083](../field-specs.md#FIELD-083)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [流入条件与去向 · FIELD\-084](../field-specs.md#FIELD-084)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [在途任务过滤 · FIELD\-085](../field-specs.md#FIELD-085)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [同号固定窗口 · FIELD\-086](../field-specs.md#FIELD-086)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [分配规则 ID · FIELD\-087](../field-specs.md#FIELD-087)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [第二步共用的树形编辑区 · FIELD\-088](../field-specs.md#FIELD-088)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [下发模板引用 · FIELD\-089](../field-specs.md#FIELD-089)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [处理方式、适用任务与上一轮条件 · FIELD\-090](../field-specs.md#FIELD-090)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [配置状态与筛选 · FIELD\-091](../field-specs.md#FIELD-091)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [已绑定分配规则版本 · FIELD\-CORE\-07](../field-specs.md#FIELD-CORE-07)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)

- [已绑定培育模板版本 · FIELD\-CORE\-08](../field-specs.md#FIELD-CORE-08)；依据：[分配规则 · UI\-PAGE\-21011](../ui-pages/UI-PAGE-21011.md)、[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [一级分类 → 二级分类 · FIELD\-092](../field-specs.md#FIELD-092)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [业务二级分类、模板版本和下发引用 · FIELD\-093](../field-specs.md#FIELD-093)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [接入直发对象与意向门店 · FIELD\-094](../field-specs.md#FIELD-094)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [处理方式、适用任务与上一轮条件 · FIELD\-095](../field-specs.md#FIELD-095)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [配置状态与筛选 · FIELD\-096](../field-specs.md#FIELD-096)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [草稿分类与名称 · FIELD\-097](../field-specs.md#FIELD-097)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [预评级比较方式 · FIELD\-098](../field-specs.md#FIELD-098)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [下发本轮意向等级集合 · FIELD\-099](../field-specs.md#FIELD-099)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [AI场景/任务候选与配置入口 · FIELD\-100](../field-specs.md#FIELD-100)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [接入策略与当前父策略的后续组 · FIELD\-101](../field-specs.md#FIELD-101)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [同组优先级和末位兜底 · FIELD\-102](../field-specs.md#FIELD-102)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [普通策略条件及「不限」 · FIELD\-103](../field-specs.md#FIELD-103)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [策略动作与下一步 · FIELD\-104](../field-specs.md#FIELD-104)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [外呼、转冷及人工分配目标 · FIELD\-105](../field-specs.md#FIELD-105)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [旧平铺模板的转换与版本 · FIELD\-106](../field-specs.md#FIELD-106)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [上一轮通话标签 · FIELD\-107](../field-specs.md#FIELD-107)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [预评级条件与应用接入提示 · FIELD\-108](../field-specs.md#FIELD-108)；依据：[培育策略 · UI\-PAGE\-21012](../ui-pages/UI-PAGE-21012.md)

- [一级分类 → 二级分类 · FIELD\-109](../field-specs.md#FIELD-109)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [对应培育模板及下发模板版本 · FIELD\-110](../field-specs.md#FIELD-110)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [每类下发办理设置 · FIELD\-111](../field-specs.md#FIELD-111)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [配置状态与筛选 · FIELD\-112](../field-specs.md#FIELD-112)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [草稿分类与名称 · FIELD\-113](../field-specs.md#FIELD-113)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发本轮意向等级集合 · FIELD\-114](../field-specs.md#FIELD-114)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [AI 外呼判定字段与来源 · FIELD\-115](../field-specs.md#FIELD-115)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发字段取值方式 · FIELD\-116](../field-specs.md#FIELD-116)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [绑定版本与字段映射 · FIELD\-117](../field-specs.md#FIELD-117)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发类型及有序规则 · FIELD\-118](../field-specs.md#FIELD-118)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [条件字段及组合 · FIELD\-119](../field-specs.md#FIELD-119)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [规则新增和编辑 · FIELD\-120](../field-specs.md#FIELD-120)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [是否开启下发审核 · FIELD\-121](../field-specs.md#FIELD-121)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发目标类型 · FIELD\-122](../field-specs.md#FIELD-122)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发至外部系统 · FIELD\-123](../field-specs.md#FIELD-123)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发给内部租户 · FIELD\-124](../field-specs.md#FIELD-124)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

- [下发字段取值方式 · FIELD\-R20\-DELIVERY\-VALUE\-MODE](../field-specs.md#FIELD-R20-DELIVERY-VALUE-MODE)；依据：[下发配置 · UI\-PAGE\-21013](../ui-pages/UI-PAGE-21013.md)

## 本功能验收

- **AC\-303**：停用项和草稿退出新任务候选，停用配置普通保存仍停用，原任务及原来件继续读取其绑定版本。

- **AC\-484**：草稿、停用项退出新来件、导入分配、内部接收和新配置关联的可用候选，不能被当作启用版本用于新业务。

- **AC\-486**：停用配置普通保存后仍为停用，只有明确保存并启用或启用操作才进入启用，不因编辑保存自动开启。

- **AC\-487**：保存草稿将本次保存对象当前状态设为草稿，历史已启用版本仍保留供原任务、原来件和在途轮次按绑定读取，不重绑、不因当前草稿而中止旧任务。

## 实施任务

本产品阶段阅读版不展示实施任务。开发接手后需核对工程方案与任务拆分，具体见[开发补充清单](../developer-supplement.md)。

## 来源与范围边界

本页仅整理本次范围内的 FUNC\-075。产品：来源快照 / 2\.0\.0。

来源类型：current；来源指纹：5e9b3cff03be72a6384ed5a6dcc100c3867eb5ab15b8b52512df5f5f5e0260cd。

- documentation/input/functions\.json\#FUNC\-075

涉及来源变化、规则冲突或缺失时，回到产品事实和规划修订；[覆盖核对](../completeness-matrix.md)保留逐项追踪依据。
