# DCC 合并续篇接口核对参考

本文件摘录可查本地原文。原型接口缺口与厂商候选事件按各自适用范围引用。

2.0 历史接口索引：/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.0.0/需求/分析工作区/interfaces/interface-index.json
SHA-256：5d1420382b58cb87f0be88acdebd3831d582f22dbab094e951c6415851cbffbc

| 旧 ID | 名称 | 旧核验状态 |
| API-2010 | 云呼叫既有电话控制、事件与坐席离线确认 | partial |
| API-2011 | 既有预外呼任务、号码导入、结果与失败事件承接 | partial |
| API-2016 | 云呼叫原业务应用接入、线索接收及结果回传承接 | missing |
| API-2020 | 预外呼名单导入、执行事件与结果关联 | partial |
| API-2021 | 人工通话结束及话后结果保存确认 | partial |
| API-2023 | 既有出站结果回传兼容契约（本期范围保持） | missing |
| API-2025 | 平台开放线索传入接口（本方提供） | missing |

旧条目用于定位合并前的电话事实、接入及回传缺口。两类线索的新来源合同及项目启用方式仍待核对。

来源：/Users/huhaowen/Documents/00_automatic_prototype/01_WIKI_LLM/raw/external/tianrun-api-official/v1/文档/html/wiki/工具条/事件.md:29
SHA-256：3c728ee923fd4704d16d620b08524a16b3e021fc8409f06ce3d816d28e482523

```text
###### 2 预览外呼开始呼叫客户

CTILink.event("previewOutcallStart", callback\);

返回给callback方法的参数：

| 参数 | 类型 | 可选 | 描述 |
| type | String | 必选 | type=event |
| name | String | 必选 | name=previewOutcallStart |
| enterpriseId | Int | 必选 | 呼叫中心编号 |
| cno | String | 必选 | 座席工号 |
| callType | Int | 必选 | 通话类型 |
| customerNumber | String | 必选 | 客户号码 |
| customerNumberType | Int | 必选 | 客户号码类型，1：固话 2：手机 |
| customerAreaCode | String | 必选 | 客户号码区号 |
| mainUniqueId | String | 必选 | 主通道通话唯一标识 |
| requestUniqueId | String | 必选 | 请求唯一标识 |
```

来源：/Users/huhaowen/Documents/00_automatic_prototype/01_WIKI_LLM/raw/external/tianrun-api-official/v1/文档/html/wiki/API/字段定义/推送变量和值/预测外呼双方接听推送变量.md:9
SHA-256：85040b26abafc24a67ac2a9448cf746500d4977e59c35034a16b955096e6427c

```text
| enterpriseId | 企业ID | &lt;EXAMPLE\_VALUE&gt; |
| cno | 座席号 | &lt;EXAMPLE\_VALUE&gt; |
| taskId | 任务Id | 1 |
| fileId | 批次Id | 1 |
| tel | 客户号码 | &lt;EXAMPLE\_VALUE&gt; |
| uniqueId | 通话标识 | &lt;EXAMPLE\_VALUE&gt; |
```

来源：/Users/huhaowen/Documents/00_automatic_prototype/01_WIKI_LLM/raw/external/tianrun-api-official/v1/文档/html/wiki/API/dataType/DbPredictiveCallCdr.md:17
SHA-256：ade4899c864e370494b51d3d81fd0ac114b1f86c754d38bc2d21589dfae0221b

```text
| callee\_cno | String | 座席工号，如2000 |
| callee\_exten | String | 如果呼叫的分机，分机号 |
| start\_time | Long | 电话进入系统时间，时间戳，精确到s，如1480904471 |
| answer\_time | Long | 系统接听时间，时间戳，精确到s，如1480904471 |
| join\_queue\_time | Long | 进入队列时间，时间戳，精确到s，如1480904471 |
| qno | String | 队列号，如1000 |
| bridge\_time | Long | 座席接听时间，时间戳，精确到s，如1480904471 |
| end\_time | Long | 电话结束时间，时间戳，精确到s，如1480904471 |
| callee\_ringing\_time | Long | 客户响铃时间，时间戳，精确到s，如1480904471 |
| bridge\_duration | Int | 服务处理时长秒数，单位是s |
| total\_duration | Int | 总通话时长秒数，单位是s |
| ivr\_id | Int | IVR资源id |
| ivr\_name | String | IVR资源名称，默认自定义 |
| ivr\_flow | String | IVR流程格式为 ivrId1｜path1｜action1｜start\_time1｜end\_time1,ivrId2｜path2｜action2｜start\_time2｜end\_time2 |
| call\_type | String | 呼叫类型 2: webcall 5:预测外呼 |
| status | String | 20:webcall, TTS合成失败 21:webcall, 客户未接 22:webcall, 客户接听 23: webcall, 已呼叫 24: webcall, 双方接听 40:预测外呼, 客户未接听 41:预测外呼, 客户接听 42: 预测外呼, 座席未接听 43: 预测外呼, 双方接听 |
```

预览事件只能作为适用预览方式的候选开始依据。预测双方接听通知和 bridge_time 可供核对坐席实际接听。需明确实际启用通道、事件时点、可信来源、租户坐席、业务事项和重放去重。
