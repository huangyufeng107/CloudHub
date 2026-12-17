---
name: doc-generator
description: "S9 按需生成说明文档索引和功能清单。复用唯一功能说明正文，检查文件与链接，不重复编写说明、不生成标注。"
---

# 说明文档生成器

仅在 `currentIteration.requestedDeliverables.interactionDoc=true` 时使用。只消费已确认项目记忆；不推断业务事实、不修改 memory 或推进阶段。

## 内容分工

- `docs/interaction.html` 是唯一功能说明正文，由 S9 的 annotation-generator 按既有五段结构编写。名称统一为“功能说明”，不再另建“完整交互说明”版本。
- `docs/doc-center.html` 只做目录与范围摘要，不放功能正文，不嵌套 iframe，不再叠加第二组页签。
- `docs/feature-doc.html` 仅兼容旧链接，转到 interaction.html，不生成另一份七维正文。
- `docs/feature-list.html` 是功能台账，说明列只放简述；详细规则链接到唯一正文。

页面操作与字段解释归入唯一功能说明正文，不再生成独立页面交互图或文档内版本日志。顶部“版本与变更”、版本台账和内部 memory/change-log.md 保留既有职责。

同一业务事实在清单、流程、标注里可以按用途摘要，但完整说明只维护一处。新增交付先判断用户需要的阅读方式，不能以“文件齐全”为由重复堆叠。

## 输入与执行

1. S8 全局验证已通过，读取开关与当前记忆：`feature-list.md`、`field-map.md`、`acceptance-map.md`、`business-rules.md`、`change-log.md` 和 `config/nav.json`。
2. 先由 S9 owner 完成 interaction.html；缺正文时脚本拒绝生成指向不存在文件的目录。字段使用 memory-generator 的真实表头（兼容 Page / Area、API / Data Field 及旧写法）。不得靠功能编号出现在 Used In 才认为字段存在；关系不明确时报告缺口，不能推测归属。
3. 执行 `python3 tools/build_docs.py .`，生成目录、兼容入口和功能清单。
4. 执行 `python3 tools/build_docs.py . --check`。该命令只读；关闭开关或失败也不得顺带生成 handoff、版本投影或其他文件。
5. 通过实际服务地址检查文档中心、唯一正文、功能清单与原型往返。每条本地 href/src 要能定位到文件；查询串和片段不计入文件路径。检查无正文重复、无 iframe 套导航、无 404；不能只检查 HTTP 200。
6. 返回产物路径、FUNC/FLD 数量、缺口与验证证据给总控，由总控运行 final。

同样输入的索引视图须逐字节一致。正文结构门禁仍由 final 验证；索引一致不代表业务正确。

## 旧项目更新

从团队仓运行 `skill-library/loop-project-scaffolder/scripts/create_project.py <项目> --sync-runtime` 同步工具。该操作更新生成的运行资产，覆盖前将旧版本备份到 `tools/runtime-backups/`；业务内容页保持不变。检查同步摘要，若旧资产有项目定制，从备份按当前路由和开关合并后重新验证。不要直接覆盖业务页或另写项目专属生成器绕开团队工具。

旧项目重新生成时，已停用的两个 HTML 将保留原内容并迁移到 `tools/retired-documents/`，从交付目录移出；不自动删除手写业务规则或内部历史。`--check` 只读报告残留旧页，不迁移文件。更新正文与目录中的旧链接后再生成。
