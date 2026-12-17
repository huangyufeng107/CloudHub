# 七类工程决定与实现落点 · CHG-001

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
