# 云培育中心 · 可验证程序

这里是 `2.0.0（代码）`。业务运行和规则以代码及测试为准；需求定义、原型、验收口径只维护在 [2.0.0](../2.0.0/index.html)。

## 启动

需要 Python 3.12+、Chrome / Safari。Mac 双击 `start-ai.command` 打开 AI 外呼模拟版，或双击 `start.command` 打开普通本地版。保持终端开启，在**这台电脑的浏览器**打开终端显示的地址。默认入口端口被占用时，可以在代码目录运行 `sh start.sh --port 8791`。

AI 模拟版使用账号 `admin` 和本机模拟库的密码。独立数据保存在 `runtime/ai-simulation.sqlite3`，重启不清空；普通启动使用另一份库。不要把运行库一起发布。

在模拟版的「业务&客户 → 培育与下发 → 分配规则」中，上方「业务库分配规则」保存到本机 SQLite；下方原型演练区不写入同一批规则。客户档案读取已受理业务及留存回访、下发记录。

## 验证

在「呼叫中心 → AI 外呼 → AI外呼任务 → 查看 → 呼叫名单」创建模拟线索、派发并查询话单。页面与 API 共读写同一条 SQLite 记录。AI 外呼不连接供应商、不拨真实号码；其他页面并未全量迁移，以各自实现为准。本地验证不等于生产验收。

```sh
python3 -m unittest discover -s tests -p 'test_*.py'
node tests/r16_intake_codes.cjs
python3 tests/run_checks.py
```

AI 系统入口的浏览器用例是 `tests/ai_formal_system_browser.cjs`。在隔离用例运行时，用环境变量 `DEMO_AI_URL` 指定回环地址、`CLOUD_DEMO_PASSWORD` 指定测试口令；Playwright 可通过 `PLAYWRIGHT_MODULE` 指向已安装模块。不要在日常模拟库上运行这个会创建测试数据的用例。

## 追溯

- 需求来源：[2.0.0 r16 冻结基线](../2.0.0/%E9%9C%80%E6%B1%82%E8%BE%93%E5%87%BA/%E6%99%BA%E8%83%BD%E5%9F%B9%E8%82%B2%E7%B3%BB%E7%BB%9F-04%E5%88%86%E6%9E%90%E5%B7%A5%E4%BD%9C%E5%8C%BA-20261128-r16/index.html)。这是当前 2.0.0 对照基线，不代表全部需求已实现。
- 历史交接、契约副本、交付包、旧流程记录和测试附件见 [工程归档](../%E5%B7%A5%E7%A8%8B%E5%BD%92%E6%A1%A3/2.0.0%E4%BB%A3%E7%A0%81-20261127/%E5%BD%92%E6%A1%A3%E7%B4%A2%E5%BC%95.md)；新的本地测试证据按需生成到 `evidence/`，不进入运行包。
