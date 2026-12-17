# 系统时序接口核验矩阵

> 项目：云外呼平台 v1.2.0 接入品牌关联租户与同品牌线索流转  
> 生成时间：2026-10-21T15:35:13+08:00  
> 本文档由结构化事实源自动汇编。

S4 先按业务场景核验接口；S5 再回填实际时序引用。关联时序为空不代表不需要接口。

| ID | 接口/事件 | 提供方 | 来源场景 | 关联时序 | 核验状态 | 认证 | 超时 | 幂等 | 限流 | 来源 |
|---|---|---|---|---|---|---|---|---|---|---|
| API-11201 | 本方品牌资料与租户品牌归属保存 | 云外呼平台内部 | SC-11201、SC-11202 | — | not_required | — | — | — | — | inputs/source-index.json#SRC-189、inputs/source-index.json#SRC-191、inputs/source-index.json#SRC-192 |
| API-11202 | 本方归属切换、轮次保存及历史范围查询 | 云外呼平台内部 | SC-11203、SC-11204、SC-11205、SC-11206 | — | not_required | — | — | — | — | inputs/source-index.json#SRC-187、inputs/source-index.json#SRC-188、inputs/source-index.json#SRC-193、inputs/source-index.json#SRC-194、inputs/source-index.json#SRC-195 |
| API-11203 | AI当前执行段受理、结束及结果取得 | AI服务及实际机器人供应商 | SC-11203 | SEQ-11203 | partial | — | — | — | — | inputs/source-index.json#SRC-196、inputs/source-index.json#SRC-202 |
| API-11204 | 预外呼名单导入、执行事件与结果关联 | AliCti及本方预外呼适配 | SC-11203 | SEQ-11203 | partial | — | — | — | — | inputs/source-index.json#SRC-197 |
| API-11205 | 人工通话结束及话后结果保存确认 | AliCti坐席控制及本方话后服务 | SC-11203 | SEQ-11203 | partial | — | — | — | — | inputs/source-index.json#SRC-198、inputs/source-index.json#SRC-186 |
| API-11206 | 按线索精确结束执行并证明不再呼叫 | AI/预外呼/人工执行侧及本方统一执行状态 | SC-11203、SC-11204、SC-11205 | SEQ-11204、SEQ-11205 | missing | — | — | — | — | inputs/source-index.json#SRC-196、inputs/source-index.json#SRC-197、inputs/source-index.json#SRC-198 |
| API-11207 | 既有出站结果回传兼容契约（本期范围保持） | 本方既有回传服务／原业务系统接收方 | SC-11203、SC-11204、SC-11205、SC-11206 | — | missing | — | — | — | — | inputs/source-index.json#SRC-182、inputs/source-index.json#SRC-186、inputs/source-index.json#SRC-199、inputs/source-index.json#SRC-201 |
| API-11208 | 品牌线索编码与轮次/执行/结果的精确关联及幂等 | 本方执行适配及映射服务（结合各执行侧实际标识） | SC-11203、SC-11204、SC-11205、SC-11206 | — | missing | — | — | — | — | inputs/source-index.json#SRC-193、inputs/source-index.json#SRC-194、inputs/source-index.json#SRC-195、inputs/source-index.json#SRC-196、inputs/source-index.json#SRC-197、inputs/source-index.json#SRC-198、inputs/source-index.json#SRC-199、inputs/source-index.json#SRC-201、inputs/source-index.json#SRC-202 |
| API-11209 | 平台开放线索传入接口（本方提供） | 云外呼平台（接口提供方） | SC-11203 | SEQ-11203 | missing | — | — | — | — | inputs/source-index.json#SRC-182、inputs/source-index.json#SRC-185、inputs/source-index.json#SRC-194、inputs/source-index.json#SRC-195、inputs/source-index.json#SRC-201、inputs/source-index.json#SRC-202 |

## 待处理缺口

- **API-11203 · AI当前执行段受理、结束及结果取得**：partial；局部文档有名单ID、sceneId/execStatus/commitDate、callPhoneListId/sessionId及结果时间等候选定义，未证明本期真实部署/授权与结束判据。、systemCallback所见材料没有业务线索编码。本方可设计保存编码与远端ID映射，不要求供方必然直接传本方编码；仍须核对实际可唯一反查的标识，不能仅按手机号归并。、需要品牌线索编码—本轮—执行段—远端名单/通话精确映射；实际字段、错误、幂等、时限及供应商差异未核验。
- **API-11204 · 预外呼名单导入、执行事件与结果关联**：partial；局部定义包含task/create、task/importTaskTel及导入/呼叫失败等事件，任务/批次/号码字段可作核对线索。、提交任务不等于该条导入、执行或结果保存已完成；需精确绑定本期品牌线索编码及执行段。、当前企业实例、参数/事件完整字段、乱序重复、重呼缓存、超时重查与幂等未完成本期核验。
- **API-11205 · 人工通话结束及话后结果保存确认**：partial；局部定义有agent/unlink的uniqueId和坐席状态/事件；requestUniqueId仅webcall生效且须开通。、挂机成功、整理状态或旧状态事件不等于本段结果已保存；必须映射本品牌线索编码及执行段。、缺真实开通/ID/事件时序及本方保存成功契约，不能把一个HTTP成功当作允许下一方式或转交。
- **API-11206 · 按线索精确结束执行并证明不再呼叫**：missing；缺少满足本期完整条件的正式契约：先结束该条执行安排，确认该条不会再呼叫，且不能误处理同任务其他客户或同手机号其他线索。、已有AI名单删除和AliCti号码删除仅为局部原语；task/pause/stop为整任务能力，不能替代本期单条条件。、AliCti deleteTaskTel可能部分成功并返回skippedCallingTels；AI删除未证明远端队列撤回、起呼竞态及不再重呼。、未知或仅已发停止请求时不满足转交条件；实现证明须研发/供应商核对，不改变业务准入规则。
- **API-11207 · 既有出站结果回传兼容契约（本期范围保持）**：missing；用户已确认保持既有回传范围，本期不新增各轮回传触发、目标或载荷改造。、本ID只核对既有出站回传兼容；线索传入方向另见API11209。、既有服务的真实字段、鉴权、目标/触发与幂等补送材料仍未获得，missing针对这些合同证据，不是等待外部提供线索入站API。、不能仅因归属转交而自行改换原有回传目标或新增回传轮次。
- **API-11208 · 品牌线索编码与轮次/执行/结果的精确关联及幂等**：missing；业务身份已确认：同品牌编码统一唯一，不按手机号；同条线索再次承接新增轮次并保留历轮。、本方负责设计并保存线索编码、轮次、执行段与真实远端任务/名单/通话标识的映射；由本方提供入站接口并不要求外部业务系统掌握这些执行细节。、可用实际远端唯一标识反查，不要求各执行方直接返回本方线索编码；但所见AI回传只有批次/手机号等时，能否唯一关联仍待真实合同核验。、missing指尚无可核对的正式映射、持久化、幂等及乱序/迟到结果契约；SRC202是本方方案草案，不把方案升为已实现或已联调。
- **API-11209 · 平台开放线索传入接口（本方提供）**：missing；用户已确认由本方提供线索传入接口，外部系统主动调用；不把对接方提供一个供本方拉取的API作为前置。、这仍是对外开放接口，不能标not_required。missing指本方正式技术合同未确认，而非责任未知或外部文档不足。、SRC202已给本方最小入站要素/受理异常/内部映射设计草案，建议字段名与约束不是已运行协议。、正式鉴权与应用—租户授权、线索编码、接收租户、字段/响应、重复与请求幂等、超时限流由本方继续设计核对；入站受理成功不等于后续执行或转交成功。、回传保持既有范围见API11207；执行状态及不再呼叫的证明见API11203至11206，三类职责分别核验。


## G2责任边界与后续细化

用户SRC203已确认“继续产品设计，执行侧核验交研发联调”。本记录只沿用该真实授权；不降低转交与串行执行的业务准入，不表示生产接通或批准发布。G2后接口完整事实指纹保持不变，只回填SEQ使用关系。

- 线索传入由本方提供开放接口，外部调用；API11209为待定义正式合同，草案字段不是已部署契约。不新增本方拉取媒体的接口。
- AI／云呼叫真实远端ID与品牌线索编码、轮次及执行段的映射、执行结束、结果保存和该条不再呼叫证明由研发补证。排队/待重呼/通话中或证据未知时阻止转交；整任务暂停、停止请求或名单删除受理不等价于证明。
- 既有外部回传范围保持，本期没有逐轮回传改造；API11207仍待旧契约兼容核对。
- API11201的notes保留G2核验时点待细化描述；其业务资料来源、首次绑定及最小字段已在SRC204/205/206/207和PAGE01/02细化。该行not_required仅指不需要外部供方协议，不是内部合同或生产验证。
- 源方截止历史按实际发生及归属事件核定，当前方查看基本及历轮结果。历史旧线索不初始化、继续原查询。产品字段不直接替代正式接口字段。

剩余风险及责任以 `runtime/open-items.json` 为准：3项高风险及2项中等合同缺口仅接受设计阶段继续，分别据SRC203/209交研发补证；前序正式基底保留1项中等未决。


## 版本重标

SRC210按用户要求将本期标识由1.1.2改为1.2.0，原始证据及稳定业务ID保留。7项功能、4页、业务规则与风险处置范围不变；本次改名不是G3冻结批准。
