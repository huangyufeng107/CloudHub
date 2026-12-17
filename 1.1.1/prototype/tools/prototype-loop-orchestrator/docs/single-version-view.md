# 单版本查看导出

`scripts/export_version_view.py` 从明确采用版本包布局的业务项目导出本版资料查看副本：

```text
项目根/
  版本清单.json
  1.1.1/
    需求/
    prototype/
    开发交付包/       # 只复制已存在资料，不补造正式包
```

```sh
python3 scripts/export_version_view.py export /absolute/project --version v1.1.1 --out /absolute/new-view
python3 scripts/export_version_view.py verify /absolute/new-view
```

可用已登记的 `version_id` 或唯一版本 label 选择版本。输出必须是项目外的新目录，拒绝覆盖现有目录。来源版本内的符号链接会被拒绝，避免把未选中的资料或外部文件隐式复制进包。

导出包保留 `版本/prototype` 的深度，因此新模板引用的 `../../版本清单.js` 仍可工作。根清单只有本版，变化和快照状态沿用来源，跨版本、越界及不可用的公开链接会省略；本地默认选中本版不改变原项目全局当前版本，原当前版本登记在 `export-metadata.json`。

直接双击新包根 `index.html`，或使用普通静态 HTTP 服务访问。根入口提供本版原型和需求／交付资料索引；Markdown 阅读页按原文转义展示，同时保留原始文件。外部 Wiki、接口服务和历史来源坐标保留其原有性质，可能需要联网；历史证据中的原本机路径不会被伪装成新的可执行定位。

现行需求分析的 `分析工作区/outputs` HTML 继续作为已发布视图打开并核验其依赖。供应商抓取原件、旧评审运行片段等其他需求／交付 HTML 提供不执行脚本的文本阅读页和原件下载，避免将不完整的原官网运行资源或旧现场资源误当作本包的当前运行时。依赖核验覆盖配置视图、请求的可选说明文档、阅读入口及其可达 HTML/CSS；未配置旧 HTML 原件的数量和样例在 metadata 单列。可达的跨版本或缺失资源仍会阻止导出，未请求的说明文档不会被补造。

包根包含 `.nojekyll`，用于按静态文件原样托管；生成此文件不执行或授权发布。

`tools`、Git、Node 依赖、Python 缓存和浏览器测试缓存不会作为可携带运行时复制。资料内保留的历史脚本、配置或交接记录仍只是来源原文，不能据此宣称包离开共享台账后仍有开发执行权限。导出不修改原项目、不授予批准，不替代 04→02→05 正式快照或 DevPack。

确有需要携带的共享真实原件，必须逐文件显式指定：

```sh
python3 scripts/export_version_view.py export /absolute/project --version v1.1.0 --out /absolute/new-view \
  --shared-file '/absolute/vendor-original.zip=共享资料/vendor-original.zip'
```

该原件按原字节复制并记 SHA；不复制整个外部资料目录。目标不能越界、覆盖版本内容或生成文件。

冻结原型若含原标准只读快照配置，浅层 `版本/prototype` 原文保留；实际查看入口使用 `版本/历史只读视图/snapshots/<id>/prototype` 的逐字节副本。该五层位置使原快照的历史返回地址落在包内新建的 `prototype/index.html`，再返回本版总览。冻结原件树不插入包装文件，不改写历史相对路径。两份被冻结的文件集合都进入查看包完整性清单。

`view-manifest.json` 覆盖除自身外的全部导出文件，包括入口、阅读视图和投影。`verify` 检查全部文件集合、字节数和 SHA，拒绝变化、缺失、额外文件或符号链接。该清单不是数字签名，也不构成审批；维护环境负责保存可信导出批次及其外部备份。

若生成失败，新建的暂存目录保留供诊断，原项目和既有目标不被清理或覆盖。
