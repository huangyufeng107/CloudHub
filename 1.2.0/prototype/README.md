# 云外呼平台 v1.2.0 原型

已从正式 G3 冻结包完成接入，实现7项功能、4个增量页面，保留1.1.1底座的既有平台页面。本轮原型实现与全局技术验证已通过，最终完成状态见下方Loop状态和完成快照。

- [打开本地原型](http://127.0.0.1:65230/1.2.0/prototype/)
- [版本入口](../index.html)
- [本版需求与冻结包](../需求/README.md)

- [原型启动计划](memory/project-startup-plan.md)
- [冻结基线导入摘要](memory/requirement-analysis-import.md)
- [当前阶段](memory/loop-status.md)
- [完成快照](memory/final-snapshot.json)
- [验收映射](memory/acceptance-map.md)
- [实际验证记录](memory/verification-log.md)
- [规则与权限](memory/business-rules.md)
- [字段映射](memory/field-map.md)
- [风险与待补证事项](memory/open-items.md)

实现包含品牌档案登记与修改、租户品牌关联、按品牌及线索编码查询、AI／预外呼／人工逐次培育与结果归档、总部与门店双向转交及回流、历轮结果和转出截止权限。业务流程图、时序交互图与关联系统蓝图通过同一交付导航查看，冻结页面结构图从蓝图页本地链接打开。

最终稳定源码已重跑全部9步；33项验收映射、49项P0专项及S8全局113项检查通过，覆盖1440／1920桌面、实际角色权限、完整流转旅程、异常与待核、旧菜单、通话草稿和字段快照保护。本次2026-10-22修复：新建业务租户必选品牌与总部／门店身份，同次保存关联；租户与品牌统一持久化，刷新、独立标签页及关闭Chrome重开均可恢复。合法旧会话兼容迁入，已知陈旧提交拒绝覆盖，旧孤立关联编号保留并避让。

复核命令在本目录运行：

```sh
python3 tools/import_analysis.py verify .
python3 tools/import_analysis.py verify-derived . --stage s8
python3 tools/loop_run.py check . --preflight-stage final
```

本项目为本地静态Mock。正式接口、真实执行关联及结束／不再呼叫证明等保留研发联调补证安排，原接受风险与前序基底待核限制不变；技术验收不代表产品业务审批或生产上线。功能说明文档及人工标注均未请求，不生成额外产物。业务变化仍回需求分析Loop。
