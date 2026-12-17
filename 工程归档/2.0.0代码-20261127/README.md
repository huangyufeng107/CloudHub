# 云外呼平台 · 2.2.0 完整平台本地版

基于当前 v1.1.1 原型补齐的独立程序：Python 3.12+ 标准库、SQLite WAL、原生 ES modules，无 npm/pnpm/CDN 运行依赖。**开发集成中、最终自测与人工验收 pending，不是生产外呼系统。** 电话/CTI、Mapping、DCC、媒体和 callback 均为本地合成模拟，不访问真实外部服务；AI 未配置，不承诺支付、供应商联调或真实媒体转写。

## 快速启动

要求 Python 3.12+、现代 Chrome / Edge。macOS 为当前开发环境；Windows 尚未实机验证。

- macOS：双击 [start.command](<start.command>)，在自己的 Terminal 查看启动信息及首次口令；保持该终端打开，Ctrl+C 停止。
- 命令行：`sh start.sh`，或直接运行：

```sh
python3 src/server.py --port 8788
# 等价的完整平台直入口
python3 src/platform_server.py --port 8788
```

浏览器打开 **http://127.0.0.1:8788**。启动器只前台运行；自动识别自身目录下的 `src` 或 `source/src`，支持中文/空格路径和从其他 CWD 调用，不后台运行、不杀占用端口、不读写旧库。若端口占用，请先自行处理，或直接用 CLI 的 `--port` 指定其他本地端口。

首次新库初始化使用[迁移001](<db/migrations/001_initial.sql>)及[平台迁移002](<db/migrations/002_platform.sql>)。新库配置为 `runtime/cloud-2.2.0.sqlite3`，schema `2`、数据 `synthetic-platform-2`、cookie `cloud_platform_v2`；运行目录以源码根定位，与启动时 CWD 无关。运行库不随源码或交付包交付。

### AI 外呼联调演示（可选）

macOS 可双击 `start-ai.command`（自动选择空闲端口、使用独立模拟库，终端会显示实际网址及首次口令）。[独立 AI 外呼验证页的启动与验证说明](docs/ai-outbound-local-integration.md)：启动后是云培育中心正常登录和菜单。进入「呼叫中心 → AI 外呼 → AI外呼任务」即可查任务、派发、取最终话单并归回原轮。不连接中台、不拨号，普通启动不启用此模式。

### 初始口令和合成身份

新库可从环境变量 `CLOUD_DEMO_PASSWORD` 接收 **8～256字符**的初始口令；不提供则随机生成，**仅首次在服务终端显示一次**。口令只以带盐 PBKDF2 保存；源码、文档和启动脚本均不含固定口令。重启沿用原身份/配置，不重印口令、不重置密码、不补回停用或删除项。请自行保管首次口令，不分享终端截图或日志。

| 合成账号 | 角色 | 初始归属 |
|---|---|---|
| `super` | SUPER | 可选择授权租户 |
| `admin` | ADMIN | 一店（t1） |
| `operator` | OPERATOR | 一店（t1） |
| `agent` | AGENT | 一店（t1） |
| `other` | AGENT | 二店（t2） |

先登录，再明确选择“云外呼”和租户；只有一个租户也不跳过。账号和租户均为合成数据，不是生产身份体系。忘记体验库口令时，可使用 CLI `--db` 指向**另一不存在的新库**；不要删除、覆盖或重置原库。

## 完整范围与推荐体验

本版是 **8组普通导航30叶 + 独立坐席工作台1叶 = 跨授权角色 union 31叶**，不是只做原12项增量 FUNC，也不承诺每个账号都看到31叶。逐入口动作/权限见[31叶矩阵](<docs/platform-scope-matrix.md>)，验收目标见[完整平台规格](<requirements/full-platform-spec.md>)。

1. **管理员配置**：14类 typed 资源真实 CRUD、revision 和同租户引用保护；分类/字段/字典有授权及历史冻结保护。人工外呼依赖启用默认号码池、有效号码/厂商/导航、本地允许标志与分机权限，不能绕开资源。
2. **客户闭环**：通用 CSV 预览→明确确认错误行处理→提交批次→显式分配→本人工作台电话→话后保存→客户档案/报表。通用导入仅 SUPER/ADMIN；任务 DCC 导入另按权限。
3. **任务闭环**：保存个人 draft→发布 ready→start。高级参数结构化；默认最小可用坐席10，单席合成环境需在允许范围内明确调整。只有点击计划核对/本地模拟才执行，不存在后台定时真拨。危险清理须确认；暂停不挂在途，资源恢复不自动 resume。
4. **预外呼 DCC**：manual/api 独立源，不挪用旧批次；精确受理后才能本地模拟。pending/unknown 不拨，unknown 只核对原请求；补偿额度、供应商原生重试、删除及 callback 都是本地模拟账本。
5. **坐席电话**：本人上线/空闲→联系→模拟接通/挂断→独立通话状态和业务结果→正式保存。接口查选须明确确认，取消不改值；字段/字典语义、原导入值和资源/任务快照按本通冻结，`call_id` 幂等保存。
6. **通次与七报表**：同一授权事实供查询、指标、穿透和全筛选 CSV；0/false 不丢。线索首导入 cohort、客户先来源日期再按电话归档；计划到店不是实际到店。媒体仅鉴权的合成 WAV 样例，不是假装真实客户录音。

## 新旧隔离与数据安全

| 配置项 | 2.2.0 完整平台 | 2.1.1 兼容入口 |
|---|---|---|
| 命令 | `python3 src/server.py --port 8788` | `python3 src/server.py --legacy --port 8787` |
| 默认库 | `runtime/cloud-2.2.0.sqlite3` | `runtime/cloud.sqlite3` |
| schema / cookie | `2` / `cloud_platform_v2` | `1` / `cloud_session` |

同包保留两套源码供回归，默认 CLI 已转完整平台。新版明确拒绝旧 schema1/未知库，不自动迁移、重置或覆盖；旧运行库、历史版本和旧交付保持不动。**程序回退不等于数据回退**。如需备份应使用 SQLite 一致备份 API 并另行验证恢复，不直接复制活跃 WAL 主文件。

## 验证与交接

```sh
python3 -m unittest discover -s tests -p 'test_*.py' -v
```

测试使用临时库/本地 HTTP，不应接触用户运行数据。浏览器验证使用已有本地 Playwright/Chrome，不自动安装；最终完整 unittest、legacy 与平台 Chrome、隔离冷启动、封包校验和人工验收均以实际记录为准。开发期 PASS 或旧源码结果不能冒充最终2.2.0验收。

- [验证说明](<docs/verification.md>)：开发结果、最终执行要求和未执行项；交付后以包内 `evidence/acceptance-summary.md` 与 `evidence/evidence-manifest.json` 为最终证据入口（当前待生成，不代表已验收）。
- [工程说明](<docs/engineering.md>)、[平台 HTTP 契约](<docs/platform-api-contract.md>)：新版架构与运行边界；[原核心电话/字段契约](<docs/api-contract.md>)继续作为继承依据。
- [原增量需求](<requirements/spec.md>)和[来源清单](<requirements/source-manifest.json>)：保留原 FUNC/AC/BR 与输入身份；新版完整规格覆盖本版范围。
- [变更记录](<docs/changes.md>)、[HANDOFF](<HANDOFF.md>)和[项目元数据](<project.json>)：CHG-003、版本、输出地址及下一步。

用户已明确批准全量补齐并另存本工程下 `delivery-2.2.0/`，旧交付不覆盖。本工作区仍是开发源；**最终证据、封包校验和人工验收 pending**。仅回环 HTTP，无生产 TLS/限流/HA/集中审计或真实外呼运营承诺；不得暴露到公网。未推送、未发布，未更新已验收产品基线。
