# 工程说明 · 2.2.0 / CHG-003

## 完整平台当前架构

本版需求 `v1.1.1-FULL-r2` 已获全量补齐授权，处于development/integration，最终同源自测、封包校验与人工验收pending。不是生产外呼系统；范围不是原12项增量，而是8组普通导航30叶加独立坐席工作台1叶。逐入口见[31叶矩阵](<platform-scope-matrix.md>)，当前HTTP见[平台契约](<platform-api-contract.md>)。

| 层 | 当前实现与约束 |
|---|---|
| 入口/前端 | [默认CLI](<../src/server.py>)转发[完整平台服务](<../src/platform_server.py>)；[平台页面](<../src/platform_static/index.html>)使用原生ES modules。Python3.12+标准库、SQLite WAL，无npm/pnpm/CDN运行依赖 |
| 服务组合 | [PlatformService](<../src/platform_service.py>)整合typed资源、导入分配、任务设置/显式执行、独立DCC、字段电话、业务报表与Analytics；服务端事务内复核角色/当前租户/revision/live引用，浏览器不是权威数据源 |
| 持久化 | 新库按[001](<../db/migrations/001_initial.sql>)+[002](<../db/migrations/002_platform.sql>)初始化schema2 / synthetic-platform-2；默认 `runtime/cloud-2.2.0.sqlite3`，路径以源码根而非CWD解析；旧schema1/未知库先拒绝，不自动迁移或重置 |
| 会话/凭据 | 默认回环8788、cookie cloud_platform_v2；新库环境口令8～256字符或随机仅首次Terminal显示，PBKDF2入库。重启不重印/重置/补种，不把口令写入源码、脚本或HTTP |
| 历史与保护 | 完整字段定义/原raw/字典语义/资源/任务按本通冻结，独立call_status和call_id幂等；14类资源引用含任务指定席、语音流程、直接号码和允许/禁止时间。停新外呼暂停相关任务，不挂在途、不自动resume |
| 执行与报表 | draft→ready→start；危险清理明确确认；只显式按服务器当前时刻核对/本地模拟，无后台timer真拨。七报表同授权事实/日期范围/行穿透/CSV，0/false不丢，未知归属不猜测 |
| 外部边界 | CTI/电话、Mapping、DCC、供应商响应与callback只本地模拟，不访问外网；媒体仅显著标注合成WAV（鉴权/Range），AI未配置，不承诺支付、真实录音/转写或生产外呼 |

### 新旧同包、运行隔离

默认 `python3 src/server.py --port 8788` 或 `python3 src/platform_server.py --port 8788`；兼容回归使用 `python3 src/server.py --legacy --port 8787`，旧factory/schema1/cookie cloud_session/旧运行库保持不变。源收集保留两套src与两次迁移，不收集runtime、历史交付、历史版本或过程evidence。[启动器](<../start.sh>)前台自动发现旁边src或source/src，支持中文空格及不同CWD，不杀端口，不改旧库；[macOS入口](<../start.command>)让用户在自己的Terminal读取首次口令。

运行库不交付；程序回退不回退数据。真实数据备份须另行授权并采用SQLite一致备份API，恢复仅到独立新库后验证，不能复制活跃WAL主文件冒充备份。最终执行位、移动副本冷启动和完整包校验由主代理完成，详见[HANDOFF](<../HANDOFF.md>)和[验证说明](<verification.md>)。旧[字段/电话契约](<api-contract.md>)继续保留核心协议，旧命令/版本信息不覆盖本版入口。

---

## 历史：七类工程决定与实现落点 · CHG-001 / 2.1.1

以下保留2.1.1历史设计；其中schema1、旧入口和限制不代表2.2.0当前状态，冲突处以上述本版说明和平台契约为准。

适用范围：2.1.1 本地验证程序（2.1.0的封包兼容性修订，业务规则不变）。与生产平台仓库、部署或外部联调无等价关系；输入包的旧工程门禁报告只读保留，本文件不冒充其检查器通过记录。

| 工程类别 | 本次决定 | 可定位实现与验证 |
|---|---|---|
| 脚手架 / 代码入口 | 当前空工作根新建；无原应用迁移，复用产品视觉和业务规则而不复制客户端mock | [入口](../src/server.py)、[页面](../src/static/index.html)、[运行说明](../README.md) |
| 技术栈与版本 | Python3.12+标准库、SQLite3、浏览器原生ES modules；无第三方运行依赖/前端编译 | [数据库](../src/database.py)、[前端API模块](../src/static/api.js)；node --check仅开发检查 |
| 服务端框架与边界 | ThreadingHTTPServer回环监听，同源静态/API；service权威执行业务，UI不决定角色/租户 | [HTTP服务](../src/server.py)、[业务服务](../src/service.py) |
| 数据约定 | 稳定字符串ID，revision乐观锁；JSON业务值；SQLite真实存储；+08:00 ISO时间；schema1新库 | [迁移](../db/migrations/001_initial.sql)、[契约](api-contract.md)；测试临时库及完整性检查 |
| API约定 | 同源Cookie、业务需显式平台+租户，事务中权限/revision复核；HTTP明确错误；callId唯一幂等 | [契约](api-contract.md)、[真实HTTP测试](../tests/test_http.py) |
| 编码与协作 | 后端/前端分模块；命名snake_case业务JSON，客户端仅草稿；无全局Storage改写，无CDN；不推送/发布 | [变更](changes.md)、[决策](decisions.md) |
| 测试与运行 | unittest真实HTTP/SQLite、Node语法、Chrome/Playwright端到端、独立复制冷启动；测试环境随机凭据不记录 | [验证定义](../tests/test_http.py)、[浏览器入口](../tests/browser_runner.py)、[验证说明](verification.md) |

## 实际数据表与一致性

schema_migrations / tenants / users / sessions / dictionaries / fields / categories / customers / calls / interface_queries / records / simulated_events。字段值、配置与整版快照保存在受服务端校验的JSON列中。references语义由同一BEGIN IMMEDIATE事务下的服务校验负责，稳定主键及关系外键、同坐席唯一活动call、records.call_id唯一和simulated_events.call_id唯一作为数据库约束。

- 配置保存核对revision，当前权限在写事务中重查；失败不写半套实体。
- 字典名称casefold唯一；scope按授权集合派生；租户资格epoch只影响对应租户。启停影响各授权资格，不影响其他独立条目。
- 通话开始冻结目标分类refs及必要依赖定义，含字段名、类型、模式、选项、完整映射和当时字典名；管理员live改动下一通生效。
- 接口query绑定call/field/完整条件/generation/来源epoch，selection由服务器完整候选确认，不能用前端对象伪造来源。失败不等于空集，不清空相同条件的旧有效确认。
- SQLite内草稿与配置快照同属本地运行库；同坐席完成前不能切上下文。页面用单一revision写队列避免本地新输入被异步响应覆盖。
- records保存不可变定义和值/导入/结果；本次正式保存后才改客户状态并清草稿，DCC只新增本地模拟事件，不发送网络请求。

## 会话与凭据

新库口令来自环境配置或随机生成，只保存PBKDF2带盐哈希；随机初始口令仅终端首次打印一次，不在HTTP返回、不写源文件。Cookie HttpOnly / SameSite=Strict，过期会话重新登录；Host / Origin / Sec-Fetch-Site检查，静态路径规范化与根限制，JSON请求体限额、安全响应头。此仍缺乏生产账户生命周期、密码恢复、TLS及速率控制，不能对公网提供。

## 迁移、备份与回退

仅有初始化迁移001；自动检查user_version，未知版本拒绝启动，不自动猜测生产旧表。seed仅在新库首次初始化，不在刷新/重启补回删除对象、空refs或false状态。代码回退不修改数据库。没有生产库存输入，所以“旧生产版本升级/回滚”未执行。运行库/备份不进入源码或交付；如需真实备份恢复另行授权，采用SQLite一致备份API并隔离新库恢复验证。

## 明确的未完成/未执行

真实CTI、Mapping和DCC、生产AI入口、外部名单导入API、生产多节点并发和性能、安全运营体系、旧生产库存迁移、Windows实机、跨设备草稿及移动端完整验收均未执行/未接入。timeout是合成替身即时504，不冒称真实网络超时。Python侧组合筛选适合演示量级，不提供生产容量承诺。分类归档不提供恢复或清理UI，符合本轮无此请求的边界。
