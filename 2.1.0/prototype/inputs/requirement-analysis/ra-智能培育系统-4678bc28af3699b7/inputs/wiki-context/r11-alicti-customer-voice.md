# AliCTI / 天润融通 v10 客户提示音：知识库原始文档核对
以本地知识库归档的供应商原始 Markdown 为准。路径以前缀 `raw/external/tianrun-api-official/v1/文档/html/wiki/API/` 开始：
- `预测式外呼/新增任务接口.md`，55/157/298 行：`task/create`，可选 `customerVoice`，值是语音资源的 path，支持公共和企业资源；客户接通后先播完，再呼转坐席，默认不播放。
- `预测式外呼/更新任务接口.md`，11/110/251 行：`task/update` 同字段；示例返回空字符串，不足以证明编辑时怎样清除一个已设置值。
- `预测式外呼/获取任务信息接口.md`，9/112 行：`task/get` 按任务查询；示例包含 `customerVoice`。配置回读不等于实际播放。
- `配置管理/企业管理/获取企业语音文件列表.md`：`enterpriseVoice/list` 按部门或呼叫中心鉴权，start/limit 分页，提供 path、voiceName、auditStatus；选用时存 path，不存临时试听链接。
- `配置管理/企业管理/获取企业语音地址.md`：`enterpriseVoice/getPresignedUrl` 接收 path，type=2 试听；文档地址有效 2 分钟。业务不新增上传、合成、删除、语音库管理。
- `customerMoh` 为呼叫坐席后的客户侧等待音，非本需求。
- 未找到独立公共语音列表或稳定默认目录；待核目标租户资源授权、已设值改为不播放的请求语义及真实通话联调。不可把目录示例当作项目租户资源。
