PredictiveCallCdr数据类型定义：

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| id | String | 通话记录主键标识； |
| uniqueId | String | 电话唯一标识 |
| numberTrunk | String | 中继号码 |
| customerNumber | String | 客户号码 <br>国内固话或手机，区号 + 7或8位的固话号码，区号与固话号码之间无'-'；<br>或11位长度的手机号码。<br>如 01041005968或&lt;REDACTED\_PHONE&gt; <br> 或虚拟号-分机号场景格式，如 &lt;REDACTED\_PHONE&gt;-7538 |
| customerProvince | String | 客户号码归属省份，如 北京 |
| customerCity | String | 客户号码归属城市,北京 |
| qno | String | 队列号，如1000 |
| cno | String | 座席工号，如2000 |
| gno | String | 外呼组号：座席所属外呼组编号，如2000 |
| agentName | String | 座席姓名, 如'张三1010' |
| calleeNumber | String | 座席电话 <br>区号 +7或8位的固话号码，区号与固话号码之间无'-'；或11位长度的手机号码。<br>0104100596 |
| startTime | Long | 电话进入系统时间，时间戳，精确到s，如1480904471 |
| answerTime | Long | 系统接听时间，时间戳，精确到s，如1480904471 |
| endTime | Long | 电话结束时间，时间戳，精确到s，如1480904471 |
| bridgeTime | Long | 座席接听时间，时间戳，精确到s，如1480904471 |
| calleeRingingTime | Long | 客户响铃时间，时间戳，精确到s，如1480904471 |
| detailRingingTime | Long | 话机后话机响铃时间，时间戳，精确到s；无或未转接时可能为 0；如1480904471 |
| bridgeDuration | Int | 服务处理时长秒数，单位是s |
| totalDuration | Int | 总通话时长秒数，单位是s |
| waitDuration | Int | 客户等待时长秒数，单位是s |
| ivrName | String | IVR名称，默认自定义 |
| callType | String | 呼叫类型 webcall |
| status | String | 外呼结果， 如客户接听 |
| statusCode | String | 外呼结果状态码：40 客户未接听；41 客户接听；42 已呼叫；43 双方接听；详见接口文档请求参数中 status 说明 |
| endReason | Int | 结束原因,接听之后的挂机原因 1000:主通道挂机 1001:非主通道挂机 1002:被强拆 |
| recordFile | [RecordFile](https://wiki.alicti.cn/html/wiki/API/dataType/RecordFile.html) | 通话记录录音数组，json格式 |
| userField | [UserField](https://wiki.alicti.cn/html/wiki/API/dataType/UserField.html) | 通话记录自定义字段，json格式 |
| requestUniqueId | String | 用户自定义通话标识字段 |
| taskId | Int | 任务id |
| taskFileId | Int | 任务文件id |
| sipCause | Int | 号码状态识别编码，详见[号码状态识别编码](https://wiki.alicti.cn/html/wiki/API/%E5%AD%97%E6%AE%B5%E5%AE%9A%E4%B9%89/%E6%8E%A5%E5%8F%A3%E9%83%A8%E5%88%86/%E5%8F%B7%E7%A0%81%E7%8A%B6%E6%80%81%E8%AF%86%E5%88%AB%E7%BC%96%E7%A0%81.html) |
| sipCauseStr | String | 呼叫结果 |
| trunkGroupKey | String | 中继群组代号 |
| taskName | String | 任务名称 |
| xNumber | String | 虚拟号 |
| callId | String | 通话唯一标识 |
| vadIn | String | 通话质量百分比，0–100，in/out 方向说话占用百分比 |
| vadOut | String | 通话质量百分比，0–100，in/out 方向说话占用百分比 |
| clid | String | 外显号码 |
| calleeClid | String | 第二侧外显号码 |
| displayNumber | String | 客户侧真实外显号码，当使用AXB场景进行外呼时，客户侧的真实外显号码为虚拟号 |
| calleeDisplayNumber | String | 第二侧真实外显号码 |
| downGrade | String | 是否呼叫降级, 0-否, 1-是 |
| downGradeCounts | Int | 降级次数 |
| realAnswerTime | Long | 真人接听时间，时间戳，精确到s，如1480904471 |
| isRealAnswer | String | 是否真人接听：1 - 是、0 - 否、空值 |
