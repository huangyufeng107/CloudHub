# 系统时序接口核验矩阵

> 项目：云外呼平台 v1.1.2 接入品牌关联租户与同品牌线索流转  
> 生成时间：2026-10-21T14:20:46+08:00  
> 本文档由结构化事实源自动汇编。

S4 先按业务场景核验接口；S5 再回填实际时序引用。关联时序为空不代表不需要接口。

| ID | 接口/事件 | 提供方 | 来源场景 | 关联时序 | 核验状态 | 认证 | 超时 | 幂等 | 限流 | 来源 |
|---|---|---|---|---|---|---|---|---|---|---|
| API-11201 | 本方品牌资料与租户品牌归属保存 | 云外呼平台内部 | SC-11201、SC-11202 | — | not_required | — | — | — | — | inputs/source-index.json#SRC-189、inputs/source-index.json#SRC-191、inputs/source-index.json#SRC-192 |
| API-11202 | 本方归属切换、轮次保存及历史范围查询 | 云外呼平台内部 | SC-11203、SC-11204、SC-11205、SC-11206 | — | not_required | — | — | — | — | inputs/source-index.json#SRC-187、inputs/source-index.json#SRC-188、inputs/source-index.json#SRC-193、inputs/source-index.json#SRC-194、inputs/source-index.json#SRC-195 |
| API-11203 | AI当前执行段受理、结束及结果取得 | AI服务及实际机器人供应商 | SC-11203 | — | partial | — | — | — | — | inputs/source-index.json#SRC-196 |
| API-11204 | 预外呼名单导入、执行事件与结果关联 | AliCti及本方预外呼适配 | SC-11203 | — | partial | — | — | — | — | inputs/source-index.json#SRC-197 |
| API-11205 | 人工通话结束及话后结果保存确认 | AliCti坐席控制及本方话后服务 | SC-11203 | — | partial | — | — | — | — | inputs/source-index.json#SRC-198、inputs/source-index.json#SRC-186 |
| API-11206 | 按线索精确结束执行并证明不再呼叫 | AI/预外呼/人工执行侧及本方统一执行状态 | SC-11203、SC-11204、SC-11205 | — | missing | — | — | — | — | inputs/source-index.json#SRC-196、inputs/source-index.json#SRC-197、inputs/source-index.json#SRC-198 |
| API-11207 | 原来源应用身份及既有结果回传兼容契约 | 来源应用与本方接入/回传服务 | SC-11203、SC-11204、SC-11205、SC-11206 | — | missing | — | — | — | — | inputs/source-index.json#SRC-182、inputs/source-index.json#SRC-186、inputs/source-index.json#SRC-199 |
| API-11208 | 品牌线索编码与轮次/执行/结果的精确关联及幂等 | 本方适配层及各执行系统 | SC-11203、SC-11204、SC-11205、SC-11206 | — | missing | — | — | — | — | inputs/source-index.json#SRC-193、inputs/source-index.json#SRC-194、inputs/source-index.json#SRC-195、inputs/source-index.json#SRC-196、inputs/source-index.json#SRC-197、inputs/source-index.json#SRC-198、inputs/source-index.json#SRC-199 |

## 待处理缺口

- **API-11203 · AI当前执行段受理、结束及结果取得**：partial；局部文档有名单ID、sceneId/execStatus/commitDate、callPhoneListId/sessionId及结果时间等候选定义，未证明本期真实部署/授权与结束判据。、systemCallback列batchNumber、phone及意向/门店字段，所见材料未列线索编码，不能据手机号归并本期线索。、需要品牌线索编码—本轮—执行段—远端名单/通话精确映射；实际字段、错误、幂等、时限及供应商差异未核验。
- **API-11204 · 预外呼名单导入、执行事件与结果关联**：partial；局部定义包含task/create、task/importTaskTel及导入/呼叫失败等事件，任务/批次/号码字段可作核对线索。、提交任务不等于该条导入、执行或结果保存已完成；需精确绑定本期品牌线索编码及执行段。、当前企业实例、参数/事件完整字段、乱序重复、重呼缓存、超时重查与幂等未完成本期核验。
- **API-11205 · 人工通话结束及话后结果保存确认**：partial；局部定义有agent/unlink的uniqueId和坐席状态/事件；requestUniqueId仅webcall生效且须开通。、挂机成功、整理状态或旧状态事件不等于本段结果已保存；必须映射本品牌线索编码及执行段。、缺真实开通/ID/事件时序及本方保存成功契约，不能把一个HTTP成功当作允许下一方式或转交。
- **API-11206 · 按线索精确结束执行并证明不再呼叫**：missing；缺少满足本期完整条件的正式契约：先结束该条执行安排，确认该条不会再呼叫，且不能误处理同任务其他客户或同手机号其他线索。、已有AI名单删除和AliCti号码删除仅为局部原语；task/pause/stop为整任务能力，不能替代本期单条条件。、AliCti deleteTaskTel可能部分成功并返回skippedCallingTels；AI删除未证明远端队列撤回、起呼竞态及不再重呼。、未知或仅已发停止请求时不满足转交条件；实现证明须研发/供应商核对，不改变业务准入规则。
- **API-11207 · 原来源应用身份及既有结果回传兼容契约**：missing；现有材料只有前序规则和原型观察，没有本期可核对的正式原应用身份/回传契约。、应用—租户授权不等于品牌关联；来源、当前负责租户与原回传目标应区分。、是否新增跨租户后各轮结果回传、仍回最初来源或沿原范围，尚待业务范围确认；本行不自动增加新回传功能。、字段、鉴权、事件ID、幂等重试、失败补送及撤权行为待核。
- **API-11208 · 品牌线索编码与轮次/执行/结果的精确关联及幂等**：missing；业务身份已确认：同品牌编码统一唯一，不按手机号；同条线索再入新增轮次，原历轮保留。、缺真实持久化和消息映射：品牌/线索编码、当前租户、轮次、执行段、远端名单/通话、原始来源事件如何双向关联。、AI回传所见字段无编码，预外呼删除selector按号码，人工以uniqueId定位通话；需要明确映射和冲突处置，不能从名称相似或同手机号猜测。、同次请求重试与一次新的归属承接必须区分；重复/乱序/迟到回传和失败待核不应串到他租户或错误轮次。

## 本轮核验结论与G2待确认

- 共8类能力：2类本方内部操作无需外部供方协议，3类有局部定义但不完整，3类端到端契约缺失。没有生产端到端能力标为verified。
- 关键缺口：品牌线索编码与远端名单/通话/轮次的精确关联；该条执行结束且不再呼叫的证明；原来源应用及既有结果回传的正式契约与本期范围。
- AI回传所见材料未列线索编码；不能按手机号拼接线索。AliCti号码删除可能部分成功，整任务停止不能替代单条条件。
- 业务规则保持：同品牌编码唯一、同线索顺序执行、前段结束并保存后由人启动下一方式、转交前确认不再呼叫、成功即切换、转出方仅看转出前历史。
- API-11207的跨租户后各轮外部回传范围仍待业务确认；本表不自动新增媒体/门店系统改造。
- 尚未批准G2。继续后续设计须明确缺口处置及回传边界；保留partial/missing，不将分析或模拟等同真实接通。
