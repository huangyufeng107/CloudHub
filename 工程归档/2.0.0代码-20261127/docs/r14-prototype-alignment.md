# Antigravity 代码与 2.0.0 r14 对齐增量｜2026-11-27

**目标项目：** `2.0.0（代码）`。  
**参考：** `2.0.0/评审原型` 当前工作版与冻结基线 `ra-智能培育系统-fbd507480bc05cf8`。  
**边界：** 单机合成演示；不宣称整版验收、生产联调或迁移完成。

## Pstack 核验轨迹

1. 以此前跨项目核验为失败基准。实际代码首页缺配置三字段、拒绝规范化导航字段；同一通无法驱动话单状态。Python 缺失 AI 时长会伪补 0，转冷会误记已完成。
2. 移入对应参考原型的智能体配置和预外呼状态投影，保留程序首页、运行方式和其他本地实现；端到端复验真实的本机 HTTP 入口，不以源码相同冒充功能验证。
3. 在兼容业务 API 内独立补入相关能力。正式凭据和供应商请求仍不涉及；Python 不保存 API Key 明文、也不保存可用密钥。前端以空值保护与本轮来源为准，Python 补相应门禁。
4. 转冷先保留原轮、记目标规则版本及到期时间。Python 兼容入口 `POST /api/platform/nurture/tasks/{id}/cold-transfer` 由有权管理员触发到期处理；新接续成功后才结束原任务。默认演示首页沿用参考原型的自有窗口触发逻辑，现阶段没有为兼容 API 加后台调度器。
5. 离线验证使用新建临时 SQLite，未修改早期交付、冻结文件和现有运行库。

## 复跑入口

- `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p 'test_*.py'`
- `node src/platform_static/tools/qa-scenario-intake.cjs` 和 `node src/platform_static/tools/qa-agent-bailian-binding.cjs`
- 以 `--db` 指向新建临时 SQLite 启动代码版服务后，针对回环地址执行 `node src/platform_static/tools/verify-predictive-handoff-browser.cjs http://127.0.0.1:<port>/`。需本机 Chrome/Playwright。

## 仍需验收的集成边界

默认首页仍用原型兼容存储与 SQLite 键值同步；历史结构化 API 使用独立的业务记录和会话/租户身份。此次未把这两套身份和业务表合并。不能把 API 中单独新建的对象解释成首页已可见；也不能把本次首批能力对齐当成 137 项功能全量通过。下一步应先确认租户映射和迁移范围，再按「页面操作 → 正式业务 API → 同一 SQLite 记录 → 刷新回显」逐条切换，并停止为该功能同时写两份状态。

## 本轮结果

最终代码通过 147 项 Python 回归、43 套前端 Node 回归。代码版实际 HTTP 首页上的预外呼同通回调、列表、打开的详情、刷新和管理员分流一致；智能体表单保存、重新打开、遮蔽密钥与解除关联通过。正式 API 的工作空间切换、回调先于话单、重复回调保留单次状态和到期转冷通过专项。
