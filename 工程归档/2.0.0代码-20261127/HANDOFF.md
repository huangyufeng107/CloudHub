# HANDOFF-CHG-003 · 2.2.0 完整平台开发交接

## 身份与状态

| 项 | 当前事实 |
|---|---|
| CHG / 范围 | CHG-003；已获用户明确批准全量补齐并另存新版，8组普通导航30叶 + 独立坐席工作台1叶，角色 union=31 |
| 需求 / 代码 / schema / 数据 | `v1.1.1-FULL-r2` / `2.2.0` / `2` / `synthetic-platform-2` |
| 工作根 | `/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.1.0（代码）` |
| 最终输出根 | 工作根下 `delivery-2.2.0/`，依据本会话用户明确批准；不是覆盖旧交付的授权 |
| 原型输入 | 只读 `../1.1.1/` 当前原型；原输入哈希保持不变，见[来源清单](<requirements/source-manifest.json>) |
| 阶段 | development / integration；最终同源测试、交付封包与人工验收 pending |
| 基线 / 源码身份 | 无本版已人工验收基线；本交接不生成冻结源码摘要或 seal hash，最终身份由主代理实际执行记录提供 |

## 本轮文档交接

核心入口为[README](<README.md>)、[项目元数据](<project.json>)、[macOS 启动入口](<start.command>)与[通用启动器](<start.sh>)。启动器支持自身旁 `src` 或 `source/src` 两种布局，前台执行完整平台入口，默认回环8788；不写口令、不后台、不杀端口、不操作旧库。**执行位由主代理设置**，随后再进行最终同源测试，避免执行位变化使测试身份失效。

[完整规格](<requirements/full-platform-spec.md>)、[31叶矩阵](<docs/platform-scope-matrix.md>)与[平台 HTTP 契约](<docs/platform-api-contract.md>)已由前文档代理落盘，本轮不重写这三份。原[核心电话/字段契约](<docs/api-contract.md>)保留继承语义，版本入口以新契约为准。[原增量规格](<requirements/spec.md>)只加新版顶注，不删除原 FUNC/AC/BR。其余简要状态见[工程说明](<docs/engineering.md>)、[验证说明](<docs/verification.md>)和[变更记录](<docs/changes.md>)。

## 不可破坏的运行与行为边界

- 默认 `python3 src/server.py --port 8788` 已转完整2.2；直入口 `python3 src/platform_server.py --port 8788`。旧 `python3 src/server.py --legacy --port 8787` 与旧 factory 行为保留回归。
- 新 cookie `cloud_platform_v2` / schema2 / `runtime/cloud-2.2.0.sqlite3` 与旧 cookie `cloud_session` / schema1 / `runtime/cloud.sqlite3` 隔离。拒旧库，不自动迁移、重置或补种；运行根与 CWD 无关。用户运行库不进交付。
- `CLOUD_DEMO_PASSWORD` 仅新库初始化接收8～256字符；否则随机首建口令仅用户 Terminal 显示一次，PBKDF2 保存。主代理不要为演示启动永久服务或收集真实首口令日志。
- 14类资源 typed CRUD、live 同租户引用/启停/在途保护不可弱化；本地号码停用暂停相关任务（含 direct caller），不挂在途，不因资源恢复/话后自动恢复。
- 通用 CSV（1MB/2000行）有/无头与6 optional 原值保留，unknown header拒绝；首条有效同号优先；partial须确认；预览30分钟、本人/租户/revision保护。通用导入仅SUPER/ADMIN，DCC任务导入独立授权。
- 任务 draft→ready→start，copy独立空draft；危险清理明确确认，原客户/历史不删，effective/completed/skipped/removed分列；计划只显式按服务器当前时刻核对，不后台定时真拨。
- 当前预外呼DCC独立manual/api源；精确file受理1/1/0才dial，unknown只原请求核对；shared额外2次、自动资格120000ms及supplier native retry各按规则，不猜秒挂、不盲重发。
- 原电话11核心语义、独立call_status、明确false未接通豁免、冻结字段/资源/任务、live字典授权、串行draft和call_id幂等保存须继续回归。
- 七报表源于授权结束通次/业务保存事实，0/false保留；线索首导入cohort、客户来源日期先筛后phone归档；计划到店不是actual。媒体仅合成WAV，AI未接，所有外部CTI/Mapping/DCC/callback明确本地模拟。

## 主代理接续顺序

1. 设置两个启动器执行位；确认收集包含两套源码及新入口，运行库/历史交付/历史证据不收集。[workflow](<workflow.json>)保留原CLI runs/latest_run身份，不手造新测试结果。
2. 保留开发期失败历史并核对主代理正在修复的引用保护、paused零通次专测预期；只在独立证据支持后调整，不能删失败或写成最终全绿。
3. 在**最后一次源码/文档/执行位变更后**执行完整 unittest、legacy 11项Chrome与扩展平台Chrome；测试脚本已有本地Playwright路径，不自动安装。精确命令/计数以实际脚本与新运行记录为准。
4. 四类隔离冷启动：含中文空格的移动副本+不同CWD、重启凭证与资源保持、指向旧schema库明确拒绝且不改库，以及交付source布局入口验证。检查端口冲突不杀其他服务。全部用临时隔离数据，不读写用户旧运行库。
5. 主代理完成最终证据、源码身份、包内引用/完整集/摘要/执行位/敏感信息/移动副本校验，再按已批准输出根组装。最终证据入口为交付包 `evidence/acceptance-summary.md` 和 `evidence/evidence-manifest.json`；当前尚未生成，不编造run/hash/总数。
6. 人工验收始终pending；无本版验收前不更新产品基线。保留旧2.1.1、所有历史版本、旧运行库及旧交付，不发布、不推送。

## 已知验证状态与限制

目前收到的测试结果仅是开发期报告，且存在source_changed；本轮文档代理没有运行应用测试或浏览器。开发过程曾有完整运行132 PASS / 2 FAIL，后续专项和修复结果须由主代理核实，不能被本文件替换为最终通过。Chrome扩展与最终整套回归仍以新记录为准。详细状态统一见[验证说明](<docs/verification.md>)。

本轮仅修改授权文档/元数据/启动器，不写源码、测试、evidence、runtime、baseline、versions或旧delivery；不freeze、不seal、不启动服务、不chmod。完成交接后停止写入。真实外部服务/生产安全容量、Windows/移动端和人工验收未完成，不能外推承诺。
