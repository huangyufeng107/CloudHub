# 文档交付契约

入口与操作以 [doc-generator 技能](../skill-library/doc-generator/SKILL.md) 为准。

唯一功能说明正文为 `docs/interaction.html`。`feature-doc.html` 保留为兼容跳转；文档中心只做索引，无 iframe；功能清单只承担台账与正文定位职责。标注按控件给出摘要及事实引用，不另复制整篇正文。

`python3 tools/build_docs.py .` 渲染目录、兼容跳转与功能清单三个文件；`--check` 只读核对，开关未请求返回 3，输入或链接无效返回 2，视图漂移返回 4。正文由 S9 owner 写入并由 final 检查；索引校验不能替代页面验收。
