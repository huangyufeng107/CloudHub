# 云外呼平台 2.2.0 · 完整平台规格（CHG-003）

- 需求修订：`v1.1.1-FULL-r2`；应用/代码 `2.2.0`；schema `2`；数据 `synthetic-platform-2`。
- 状态：用户已批准“完整补齐并另存新版（推荐）”，正在开发集成/最终验证准备；**人工验收 pending**，不是已验收产品基线。
- 只读输入：当前 `/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.1/`，不是归档旧2.0资料。输入身份见[来源清单](<source-manifest.json>)。
- 新版输出已明确为工作根下 `delivery-2.2.0/`；沿用本会话批准，无需重新询问。旧2.1.1固定快照、sealed delivery和旧运行库均保留，不覆盖。
- [原增量规格](<spec.md>)继续承载原FUNC-023～034 / AC-105～158 / BR-023～044追溯；本文件以独立 `FULL-*`、`NAV-*` 工程编号补全平台，**不冒充源资料编号**。

## 1. 范围、角色与证据门槛

完整范围是“当前v1.1.1可达业务导航及实际操作 + 现行增量规则”，不是只增加菜单。正常导航8组共30叶，另有独立坐席工作台1叶，跨授权角色union=31；不是任意单个账号都显示31叶。内部创建任务、任务中心、DCC处理、呼入规则、IVR、场景检查、字段/字典Tab不另算导航叶。

| 角色 | 归属与允许行为 | 不允许行为 |
|---|---|---|
| SUPER | 全局账号/租户及基础资源维护；仍须显式选择cloud和有效租户进入业务 | 绕过当前租户、在途引用或revision校验 |
| ADMIN | 当前租户账号成员、坐席/基础资源、业务配置、客户导入与分配、任务与报表 | 提权SUPER、改其他租户成员/全局凭据、维护全局AliCti/应用 |
| OPERATOR | 同租户运营、名单分配、正式任务控制/导入、报表；已发布任务tenantwide协同 | 基础资源/分类字段字典维护、通用客户CSV导入；其他creator未发布个人draft的写入 |
| AGENT | 本人关联坐席上下线、本人待办/电话/话后、本人客户及通次 | 运营任务管理、管理资源、查看/保存他人电话或越租户数据 |

入口由服务端bootstrap按有效成员/角色和坐席关联裁剪；所有动作再次服务端校验，不以隐藏按钮代替权限。账号/租户/成员启停实时生效，保护最后可用SUPER和在途/在线绑定。

### FULL-001 · 统一数据闭环（P0）

通用导入预览→明确提交→批次/名单→分配人工或IVR；新预外呼走独立DCC manual/api源导入→受理核对→显式本地模拟→真实本地通次/坐席电话；呼入按本地规则路由；话后正式保存→不可变record与客户业务结果；客户档案/运营看板/七类报表/CSV读取同一授权事实。配置维护生成本地模拟配置记录和脱敏操作审计。

**验收 FULL-AC-001**：真实HTTP请求改变SQLite，刷新/服务重启可回读；不能用localStorage或各页面独立演示数组充当权威。菜单打开、API成功、业务动作完成和人工验收分别记录。逐入口覆盖见[31叶矩阵](<../docs/platform-scope-matrix.md>)。

## 2. 隔离运行与安全

### FULL-002 · 新旧版隔离（P0）

- 新入口为[平台服务](<../src/platform_server.py>)，根[CLI](<../src/server.py>)默认转发2.2.0；默认loopback 8788、cookie `cloud_platform_v2`、独立库 `runtime/cloud-2.2.0.sqlite3`。
- 新库执行[001](<../db/migrations/001_initial.sql>)及[002](<../db/migrations/002_platform.sql>)；schema2仅打开自身新库/已有schema2库，明确拒绝旧schema1或未知库，不自动迁移/重置用户旧数据。
- 旧make_server fixture仍schema1；旧CLI必须显式 `--legacy`，默认8787、旧cookie `cloud_session`、旧库 `runtime/cloud.sqlite3`。程序回退不等于数据库回退。
- Python3.12+标准库、SQLite WAL、原生ES modules；无需npm/pnpm/install/CDN。Chrome/Playwright仅测试依赖。
- 五个合成账号super/admin/operator/agent/other；t1/t2合成租户。新库初始化可读取 `CLOUD_DEMO_PASSWORD`（8～256字符），否则随机口令仅首建终端显示一次；带盐PBKDF2入库，无固定口令，重启不补种/不重置。

**验收 FULL-AC-002**：旧库拒绝路径不改变其schema；新旧端口/cookie/运行库互不混用。可从含空格/中文的异地目录冷启动；[启动器](<../start.sh>)只前台启动，不写明文口令、不杀占用端口、不操作旧库。启动器实际冷启动与移动副本结果由主代理最终填写，本文不提前宣称通过。

## 3. 基础对象与引用保护

### FULL-003 · 14类typed资源（P0）

维护accounts、tenants、agents、skills、outbound-groups、queues、numbers、number-pools、extensions、time-conditions、alicti-accounts、applications、inbound-rules、ivr-flows。各类有白名单字段、类型/枚举/长度/唯一校验、revision乐观锁、服务端同租户引用和启停/删除保护，不是任意JSON写库接口。

- 账号手机号查重，复用须明确确认；只增加有权成员关系，保留原账号密码/身份/其他租户成员。租户与AliCti账号排他绑定；不接收真实厂商密钥。
- 坐席账号/分机/技能等级、外呼组成员、队列技能/坐席和策略真实关联；在线/在途对象不能直接破坏绑定，任务使用及历史来源按规则保留。
- 号码厂商启用、用途、本地允许新外呼分别建模；本地外呼开关停用只影响未来新拨，不关闭呼入、不挂在途。相关任务暂停后恢复必须明确操作，资源重新启用不自动复活任务。
- 默认号码池唯一；分机外呼权限与仅内部范围独立校验。时间条件、IVR节点和呼入规则同租户校验，不允许可执行脚本。
- AliCti账号/应用仅SUPER维护；演示凭据仅轮换时一次展示，历史/审计不留明文，不代表生产鉴权或供应商同步成功。

**验收 FULL-AC-003**：14类真实HTTP CRUD/列表/筛选/启停/revision冲突、非法类型/跨租户/引用删除均可观察；租户不提供危险级联物理删除。配置记录recheck仅可控本地success/error/pending。

## 4. 分类、字段与继承电话协议

### FULL-004 · 分类和13项新增预置模型（P0）

在原字段引擎上支持普通text/textarea/number/select/multiselect/date/datetime及interface字段；保留原核心字段。新增预置库为12项普通业务字段 + 1项Mapping车系共13项（不是全库只允许13字段），分类LEAD/AFTERSALES/ACTIVITY。普通计划门店始终文本，导入门店不自动写入本次业务填写。

分类 `code_label`、`prefix`、`enabled` 为typed metadata，内部 `code` 创建后不可改；旧缺meta分类不在启动时回填。停用限制新任务/新导入，不改已接受任务、本通和已存历史；分类归档仍保留原refs及依赖闭包。字段/字典的原授权、映射、删除和引用规则见[增量规格](<spec.md>)。

### FULL-005 · 原11项核心电话能力语义不退化（P0）

1. 明确账号→平台→租户，单租户也不跳过；活动电话/话后/脏配置离开保护。
2. 本人本租户待联系组合筛选、0有效、先筛后分页、非法范围保留输入和原结果。
3. 当前坐席上线空闲、分机/号码池/号码/资源实时可用才允许人工新拨，DCC/活动任务名单禁止旧人工抢拨。
4. 通话开始冻结完整分类字段/映射/资源/任务配置，不以live改名重新解释旧通。
5. 阶段、接通状态、业务处理结果分别建模；话后才可正式保存。
6. SQLite草稿、query/确认/取消/并发草稿与阶段转换由原revision单写队列串行，不能回包覆盖新输入。
7. 所有接口字段统一弹窗；取消不写值，明确确认才选入；单/多选按冻结定义。
8. Mapping官方code无损、前导零/0/false保留；导入精确code核对及人工确认，不能猜码。
9. live字典enabled+授权实时校验；条件/来源变动传递失效，恢复后重新查选，不绕过来源。
10. ended_at存在、呼出manual/predictive且answered严格false时才豁免**空业务字段**必填；未知/呼入/仅坐席未接不豁免，非空值仍校验，未接通状态独立填写；备注选填最长1000。
11. call_id幂等保存独立continue/completed；未保存不计业务次数，completed才改客户业务完成并登记适用本地DCC结果；记录/值/导入快照不可变。

**验收 FULL-AC-004/005**：新普通日期/多选、metadata权限/不可变code/不回填、live停用与历史保护以及原38项HTTP和11项Chrome回归分别验证，不能用新UI导航检查替代。

## 5. 通用客户导入与分配

### FULL-006 · 原customer-tasks流程真实化（P0）

- 仅SUPER/ADMIN通用导入；OPERATOR可在有权正式DCC任务按另一接口导入。
- UTF-8 CSV/粘贴，BOM可用，最大1MB、2000非空数据行。支持中文/英文字段头及当前分类动态code_label，不静默丢未知头/重复业务列。
- 可无表头：姓名、号码、联系备注、业务编码，再按顺序6个optional：意向门店编码/名称、意向车系编码/名称、Smartcode、留资时间。optional按原字符串保存，001、0、false不丢。原型六optional与当前额外注册头兼容，不把导入值当本次确认值。
- name必填≤40，note≤500，code≤100；国内手机号或带区号固话；有code_label的新类业务码必填；旧缺meta保兼容。号码去空白/连字符；同批第一条**有效**同号优先，错误首行不能占号。
- 预览30分钟，仅本人本租户、revision及分类revision匹配可提交；错误行默认拒绝整批，明确allow_partial:true才选择性提交有效行；重复提交返回同批次，不重复入库。
- 分配必须显式选择customer_ids、batch revision和人工坐席/任务；空集合不是全选。在途、已完成及活动任务关联不能重分配；DCC任务不能挪用旧批次记录。

**验收 FULL-AC-006**：1MB/2000界限、无头/动态头/unknown头、引号备注、有效优先、错误partial、租户/本人、幂等、真实人工分配后电话保存与报表闭环。

## 6. 任务设置与执行

### FULL-007 · 草稿、正式任务与高级策略（P0）

真实保存 `save_as_draft:true` 个人draft，发布为ready才可start；copy产生新draft，零客户/通次/ledger。OPERATOR正式任务同租户可协同，只有未发布个人draft写入限creator；任务删除仅SUPER/ADMIN且无执行事实。

持久化并校验：预外呼/IVR、分类/组或指定席、直接分配或IVR导航、外显池或指定号码/导航、minAvailable 1..10默认10、坐席分配策略、接听率/并发/拨号系数/超时/话后整理/预热、计划起止、允许/禁止时间、名单完成策略、当天清理、顺序/优先级、IVR重复范围、简易重呼及结构化高级rounds（天/时/分、first/last、官方状态码）。

### FULL-008 · 显式执行而非后台调度（P0）

TaskExecution接入save/start/simulate/dispatch。running/paused可按规则编辑，在途切团队被挡；跨日清理、IVR去重和force_end危险配置须显式 `confirm_cleanup:true`。清理只移除任务关联/跳过记录，不删客户原资料或历史、不伪造业务completed。pending/inflight/wrapup/unknown/DCC待核均受保护，skipped/removed与effective/completed分开。

计划核对只有用户点“核对计划”（带confirmed）或明确simulate请求按服务端当前时刻执行；不接收未来时钟代替真实计划判断，不启动后台scheduler/定时器或真实电话。到截止日期停新拨，不挂断在途；暂停恢复必须明确操作。最小可用坐席默认10，合成环境只有1席时正常会暂停，不得将0通次说成电话闭环已通过。

**验收 FULL-AC-007/008**：草稿/发布/copy/权限、revision、危险取消与确认、实际日期/时段、并发/分配策略、跨日保护、结束不挂在途及显式resume有独立HTTP/Chrome覆盖，最终同源执行待填。

## 7. 当前版DCC（不沿用旧RepeatPredictive）

### FULL-009 · 独立源与精确受理（P0）

当前v1.1.1独立manual/api源；创建后锁source。导入可clone既有来源但不改变旧raw/history；必须明确external_document_id、lead_code、phone、priority（0有效），可选原R值保留0/false。source clone只为本次任务生成独立记录，不把旧批次直接挪进新任务。

只有本次提交精确单file_id、import_total/success_total/invalid_total=1/1/0且task/file身份吻合才可dial；pending/unknown阻拨，unknown只能核对原提交，禁止盲重发。accepted/rejected消耗共享额；unknown预留额。同tenant/task/lead_code/phone共享首轮之外extra2；人工8类失败必须明确确认，自动仅运营商禁呼/限呼/外呼黑名单，至少120000ms，呼叫过频归供应商原生retry，不触平台补偿。

### FULL-010 · 重呼、电话结果、删除与回调（P0）

- supplier native retry独立按当前epoch/file/code/round和first/last真实间隔判断，不耗DCC补偿额；平台补偿重建supplier epoch，不能沿用旧轮次时间。
- 仅trusted numeric bridge_duration≤2、customer_answered=true且客户挂断才标“秒挂”；未知不误判，不因此平台补偿。
- 实际本地坐席电话update以canonical call_id向DCC稳定更新一次result；不挪给另一行、不靠重复save增记。
- 精确file_id+batch_id+phone删除；unknown删除也只能reconcile原请求，不盲重发，不删除原名单/历史。
- submit/reconcile/result/retry/delete/callback均明确simulation/external_sent:false，不调用真实外网。120000ms规则只有显式dcc-evaluate资格核对，不是后台自动任务。

**验收 FULL-AC-009/010**：pending/unknown/拒绝不dial、重复/冲突幂等、共享extra2、120秒边界、supplier独立轮次、trusted秒挂、真实本地电话稳定result、精确删除核对、脱敏与重启。真实供应商和外部回调可用性未执行。

## 8. 事实、录音与七类报表

### FULL-011 · 通次与媒体诚实呈现（P0）

列表/详情包括未保存的结束通次，不只跟进record；保留方向/类型/号码/资源/任务快照/坐席/排队/时长/错误轨迹，业务保存单独标识。录音仅显著标注的合成WAV样例，鉴权及Range206；无录音、尚未取得与合成样例区分，不假装真实客户录音、AI转写或实际媒体接入。

### FULL-012 · 七报表同源口径（P0）

七类overview/leads/customers/outbound/agents/inbound/skills只读authorized scope，服务端筛选→指标→分页→穿透→全scope CSV同源，不用客户端固定指标。

- leads按租户/明确品牌范围+精确lead_code建cohort，日期依据全部可见来源首导入时间；重复导入不是新线索，缺码逐条保留，不拿phone或external_document_id冒充lead_code。
- customers先按每条来源导入时间/来源筛选再规范化phone聚合；不是按更新时间过滤全档案。
- 业务处理仅已保存记录；六业务字段依本通冻结business_key/type/原选项逐字段latest非空，0/false非空；改名/选项变更/分类归档不改历史。不可信或歧义关联给reasons，不猜测。
- 11个extra filters：线索等级/意向等级/到店意向/试驾意向/计划门店、计划到店起止、品牌范围/来源/处理状态/分类；metric0准确0条；稳定report_row_id行穿透返回该行exact calls；distributions及其drill与同scope导出对应。
- 到店/试驾意向不等于实际到店/试驾，planned visit不叫actual；completed业务完成不等于成交。
- 另外五报表的date/basis/row/指标drill最终同源整改与新增回归正在进行；此规格列验收目标，不提前写最终计数/结论。

**验收 FULL-AC-011/012**：真实HTTP媒体鉴权/Range，无媒体不得伪造；七报表源有据聚合、非法日期/零值/同scope指标与CSV/分页和权限。BusinessReport当前12项HTTP通过为开发期记录，全部最终结果仍须绑定最终源复跑。

## 9. 导出、异常、审计及最终验收

### FULL-013 · 导出/异常/审计（P0）

服务端导出当前筛选全部合法对象，而非仅当前页；CSV公式转义、脱敏审计。通话数据异常及配置recheck为可控本地success/error/pending核对，不能更改客户业务结果或触发重拨。审计含租户/操作者/对象/动作/脱敏差异，不保存口令、cookie、厂商密钥；不是生产防篡改审计服务。

### FULL-014 · 交接和不可外推项（P0）

工程、API、矩阵和验证定义参见[工程说明](<../docs/engineering.md>)、[HTTP契约](<../docs/platform-api-contract.md>)、[覆盖矩阵](<../docs/platform-scope-matrix.md>)及[验证说明](<../docs/verification.md>)。文档准备不执行seal/freeze，不写运行数据/证据或旧快照。最终全套HTTP+legacy Chrome+新增Chrome+冷启动/移动副本/整包校验由主代理执行并填真实运行号、源码身份及输出包引用；当前source_changed的开发结果不能作为最终冻结身份。

人类验收始终pending；无realCTI/Mapping/供应商/媒体/AI/Billing外部可用性、生产安全/容量、Windows或移动端完整兼容承诺。AI入口明确未配置。完整功能范围已授权，不等于自动测试全部通过或人工已接受。
