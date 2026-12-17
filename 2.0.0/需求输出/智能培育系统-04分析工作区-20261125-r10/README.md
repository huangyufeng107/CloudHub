# 智能培育系统 2.0.0 · r10 需求评审包

状态：评审版，尚未冻结。范围为原型自r9后全部已确认变更。r9冻结包保持只读；r10不沿用r9门禁批准，也不向原型写入新基线。

建议从 [修订说明](outputs/r10-revision-notes.md) 开始，再读 [需求正文](outputs/product-structure-and-business-process-baseline.md)、[功能与验收](outputs/feature-list.md)、[页面结构](outputs/page-structure-atlas.html)、[核对及未决项](outputs/r10-review-validation.md)。双击 [评审导航](index.html) 可浏览本包入口。

`memory/`、`scenarios/`、`sequences/`、`interfaces/`、`planning/`为本轮可评审事实；`outputs/`为其阅读视图。`runtime/retired-r9-items.json`保存退役原条目；`runtime/r9-*`和`runtime/parent-r9/`仅为父基线证据，不能当作r10验收。Loop状态如实保留，G1/G2/G3等待新确认。

本包是review-package，不提供正式prototype-handoff。真实百炼评级、AI画像映射、语音资源/播放及生产质检调度等仍待核验。请勿把本地演示样例作为生产接口、SLA或数据完整性的证明。
