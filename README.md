# 云外呼平台版本资料

打开根目录的 [index.html](index.html)，选择要查看的版本。每版入口提供需求、原型和已有开发资料。

[2026-12-14 项目续作核对](分析输出/20261214-项目续作核对.md)汇总项目启动时的状态与 2.0.0 r22 待核事项。2.1.0 已确认 G2，见[G2 会话确认记录](2.1.0/需求/分析工作区/inputs/raw/G2-会话确认记录.md)。

| 版本 | 入口 | 资料状态 |
|---|---|---|
| 1.0.0 | [历史资料](1.0.0/index.html) | 冻结原型按原字节保留，需求和开发资料仍按历史记录展示 |
| 1.1.0 | [云呼叫中心](1.1.0/index.html) | 需求及开发讨论稿状态以本版原记录为准 |
| 1.1.1 | [字段接口专项](1.1.1/index.html) | 分类逻辑删除等设计保留，G2/G3仍待确认，开发交付包继续暂停 |
| 1.2.0 | [业务分类与模板流转](1.2.0/index.html) | 正式接入原型，19 项操作、6 页的需求基线已冻结 |
| 2.1.0 | [预外呼需求范围评审](2.1.0/index.html) | G1、G2 已确认，时序与页面规划已完成，进入 S7 功能与验收核对 |
| 2.0.0 | [版本资料](2.0.0/index.html) · [评审原型](2.0.0/评审原型/index.html) · [天网标准版 RTL 规划](2.0.0/需求输出/天网标准版-RTL/启动规划.md) | r22 需求已冻结，产品规格仍在评审 |
| 旧 2.0.0 | [历史归档位置记录](memory/archive-location.json) | 原上级归档目录当前不可达 |

`2.0.0/index.html` 是版本资料页，DCC 评审原型入口为 `2.0.0/评审原型/index.html`。

## 根目录中的辅助内容

- `prototype/`：只有一个返回总览的兼容页，供冻结1.0.0的既有返回链接使用。
- `memory/`：统一存放共享记录、导航数据、维护工具和历史证明。日常查看直接从上方版本入口进入即可。
  - `public/`：自动生成的共享版本展示清单。
  - `tools/`：导出和资料定位工具。
  - `migrations/20261020-link-repair/`：[历史资料阅读与迁移定位](memory/migrations/20261020-link-repair/index.html)。原件保持字节，派生阅读页提供当前可访问位置。
  - `migrations/20261020/README.before.md`：保留在原处的旧说明原件，供历史定位追溯。
  - `archive/20261021-root-finalize/`：[旧规划与一次性迁移证明](memory/archive/20261021-root-finalize/README.md)，只保留历史证据，不表示当前业务验收或批准。

`memory/project-versions.json`仍是唯一共享版本台账；`memory/public/版本清单.js/json`是它的只读展示。`memory/path-relocations.json`记录旧资料位置和辅助目录布局。审批、冻结原件和既有阶段状态不因目录整理改变。供应商归档仍在项目上一级`归档/`，[位置记录](memory/archive-location.json)保留。

## 维护命令

在本项目根目录执行；导出目标必须是项目外的新目录：

```sh
python3 memory/tools/export_version_view.py export . --version v1.1.1 --out /absolute/new-view-package
python3 memory/tools/export_version_view.py verify /absolute/new-view-package
python3 memory/tools/migration_links.py verify .
```

更新定位登记后，使用`python3 memory/tools/migration_links.py refresh .`重建同一套阅读页。独立包仅供查看，不包含可携带的Loop运行环境，也不授予开发开工权限。共享Loop按`support_layout`使用集中后的清单位置，不应再次生成根部工具或清单副本。

需要HTTP预览时，可运行`python3 -m http.server 18765 --bind 127.0.0.1`，再打开`http://127.0.0.1:18765/`。目录支持站点子路径前缀。实际`file://`浏览仍保留此前未验证限制。

本次只整理技术导航及历史资料位置，不改业务、审批或冻结内容；未提交、推送或发布。
