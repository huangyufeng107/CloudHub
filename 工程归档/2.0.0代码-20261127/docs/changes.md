# 变更记录

## CHG-001 · 从 v1.1.1 产品规格创建 2.1.0 本地程序

- 原因：用户要求调用四Loop指引，以 v1.1.1 需求作为输入开始创建程序。
- 输入：SRC183/SRC184，FUNC-023～034、AC-105～158、BR-023～044。无已有运行工程、无已验收新基线。
- 旧值→新值：静态产品原型/规格 → 真实HTTP、SQLite与原生浏览器UI；CTI/Mapping/DCC仍为明确合成模拟，不改写原资料。
- 影响：新增后端/前端、schema1初始化、合成种子1、真实HTTP与浏览器测试、固定源码和运行说明；不迁移或覆盖生产数据。
- 工程选择、路径指定和残留文案的采用依据见 [决策](decisions.md)；规则对应见 [需求](../requirements/spec.md)。

### 执行阻挡与整改保留

1. 工具首次执行因必需README尚未创建而在源收集阶段退出2，测试未执行；补运行说明后继续。不计为产品测试失败或通过。
2. 工具源检查检出测试中硬编码的合成口令（即使公开演示凭据也禁止归档）；保留整改前副本于工作证据区，改为环境配置或新库随机初始口令。测试使用临时随机凭据，前端不存口令；没有改动扫描器或隐藏秘密字符串绕过检查。
3. 前端名为token的请求序号与表单值引用触发保守扫描假阳性；经只读复核，分别语义改名requestId、直接展开FormData。原件保留，当前源复核通过；这不证明任何生产凭据体系已合格。

### BUG-001 · 阶段请求回包覆盖新输入

- 关联：FUNC-030，AC-133/150，CHECK-DRAFT-RESULT。
- 首轮浏览器真实复现：点击模拟接通后立即填写门店/备注，再确认车系；接通响应无条件adopt导致门店新输入被旧草稿覆盖。
- 原始失败保留：工作证据 `browser-first/result.json` 与截图；未降低断言或用等待掩盖。
- 修复：阶段转换与写草稿/选择/保存采用单revision写队列；阶段响应不重置本地新输入，确认只合并目标字段；读回有效性需同call/revision/draftSeq。挂断不依赖无效业务草稿通过。
- 结论：修后browser-third的延迟响应回归通过，B01～B11全部通过；最终同源冻结运行以交付证据清单为准，详见 [验证说明](verification.md)。

### BUG-002 · 空可选上游来源阻断无关下游

- 关联：FUNC-029/030，BR-030/035，AC-121/125/153/154。
- 独立只读复核复现：隐藏且始终空的可选接口上游，其来源停用导致仍可用的必填下游查选/保存失败，无法完成话后。
- 修复：条件资格和epoch只沿实际非空上游递归；目标来源始终复核，已填无效上游仍不可降级；完整映射与传递失效规则不变。
- 回归：新增 `test_BUG_002_empty_optional_upstream_unavailable_does_not_block`，另有他租户撤权隔离与防无参绕过测试；增量与38项真实HTTP全量已通过，最终源码一致性以同源联合运行记录为准。

### 浏览器测试修正与工程小修

- browser-second在B01～B08通过后因刷新默认Tab变化而找不到字段编辑按钮；修正测试为显式选择字段Tab，随后完整B01～B11通过，未改产品行为来迎合错误断言。
- 初始服务不可达的“重新连接”按钮从inline onclick改为现有委托事件，兼容当前script-src self的CSP策略。

## CHG-002 · 2.1.1 封包兼容性修订

- 2.1.0联合验证、内部快照已通过；delivery_package seal退出2，原因是工具Markdown引用解析将契约内联正则中的相邻方括号当作引用链接。程序测试不受影响，未修改校验器或绕过检查。
- 将安全名称正则在契约中改为等价文字说明，并将应用/健康检查/UI/测试断言版本一致标为2.1.1；无业务行为、schema或数据定义变化。
- 原2.1.0快照不覆盖；未封成功的中间包移动保留至工作证据区，不混入最终交付。最终delivery重新生成2.1.1，仍为用户指定同一输出地址。
- 重新执行38项HTTP、11项浏览器、语法和冷启动后，冻结新版本，再封包/独立移动校验。实际结果以最终交付清单为准，不能借用旧版运行号。

### 版本与验收

初始应用2.1.0、最终修订2.1.1；需求v1.1.1-SRC184-r1、schema1、synthetic-seed-1不变；未创建Git提交/标签，使用工具源摘要和内部冻结快照追溯。不从测试成功推断人工验收，基线仍未验收。工作完整证据与最终精简交付证据分区，固定交付仅在用户指定delivery目录组装。

## CHG-003 · 完整平台范围纠偏与2.2.0独立新版

- 原因：用户指出平台功能大量缺失；此前把FUNC-023～034的12项增量误当成独立新建整个平台的全部范围。范围审计见[复核记录](<../requirements/full-platform-scope-review.md>)，不追认2.1.1为完整平台。
- 批准/输出：本会话用户已明确批准“完整补齐并另存新版”，本工程 `delivery-2.2.0/`；无需再次等待授权。旧2.1.1交付、历史versions及旧运行库不覆盖，原型 `../1.1.1/` 始终只读。
- 旧值→新值：12项增量/四入口 → 当前原型既有行为+现行增量，8组普通导航30叶+独立坐席工作台1叶，跨授权角色union31。补全编号FULL-001～014、FULL-AC-001～014及NAV-001～031是本工程追溯编号，不冒充输入原编号；原FUNC/AC/BR保留。
- 版本：代码2.2.0、需求v1.1.1-FULL-r2、schema2、synthetic-platform-2，尚无本版已验收基线。[来源清单](<../requirements/source-manifest.json>)保留全部原输入路径/哈希/长度，只补r2范围说明。
- 实现影响：14类typed资源与live引用/在途保护、通用CSV与分配、结构化TaskSettings/draft发布和显式TaskExecution、当前DCC独立manual/api源与重试核对、字段metadata/类型与冻结电话、合成媒体、七类同源报表/CSV/审计。详见[完整规格](<../requirements/full-platform-spec.md>)、[31叶矩阵](<platform-scope-matrix.md>)及[平台HTTP契约](<platform-api-contract.md>)。
- 数据隔离：默认CLI已转完整平台8788 / cloud_platform_v2 / 新库schema2；旧 `--legacy` 8787 / cloud_session / schema1及factory保留回归。新库拒绝旧schema，不自动迁移、重置或复活资源/任务；程序回退不回退数据。无生产迁移/备份执行，用户运行库不交付。
- 安全/模拟：新库env8～256字符或随机首口令仅用户Terminal首次显示，PBKDF2；无固定口令。CTI/Mapping/DCC/供应商/媒体/callback均本地模拟无外网，AI未配置，不承诺真实外呼/支付/转写。
- 本轮文档影响：[README](<../README.md>)、[HANDOFF](<../HANDOFF.md>)、[项目元数据](<../project.json>)与[workflow](<../workflow.json>)同步；新增[macOS入口](<../start.command>)和[启动器](<../start.sh>)只前台发现src/source/src。原[增量规格](<../requirements/spec.md>)仅加顶注；旧[核心电话/字段契约](<api-contract.md>)保留。源清单纳入两套src和启动器，不纳入runtime/evidence/versions/delivery或mutable workflow。
- 回归结论：开发期专项与Chrome有PASS报告，但较晚完整运行仍有132 PASS/2 FAIL待主代理核对，source_changed不作为最终证据。最终全体unittest、legacy与扩展平台Chrome、隔离冷启动、封包与人工验收均pending，见[验证说明](<verification.md>)。本轮不freeze/seal、不写运行库或证据，不填最终run/hash/总数；基线不更新。

