##### enterprise\_setting取值说明

| name | value | property | 说明 |
| --- | --- | --- | --- |
| tel\_restrict\_type | 0关闭 1仅黑名单呼入 2仅黑名单外呼 3黑名单呼入呼出 4仅白名单呼入 5仅白名单外呼 6白名单呼入呼出 | 无实际含义，默认空字符串 | 黑白名单设置 |
| is\_ib\_remember\_call | 0、关闭 1、开启 | 是否设置了呼入主叫记忆功能 |  |
| is\_ob\_remember\_call | 0、关闭 1、开启 | 是否设置了外呼主叫记忆功能 |  |
| logout\_with\_tel | 0、关闭 1、开启 |  | 座席下线是否解除绑定电话 |
| broadcast\_agent\_status | 0、关闭 1、开启 | 是否开启广播座席状态 |  |
| cdr\_user\_field | JSON格式, {"userField1":"321","userField2":"${cdr\_call\_type}"} |  | Cdr自定义字段配置 |
| webcall\_default\_ivr | ivrId |  | webcall默认IVR配置 |
| webcall\_default\_params | 自定义参数配置 |  | webcall自定义参数配置 |
| ringing\_popup\_user\_field | 字段名 | 字段属性 | 弹屏事件自定义字段 |
| asr\_duration | 0、关闭 1、开启 | 通话时长范围，描述，取值如：30,180，<br>表示转写 30秒&lt;通话时长&lt;180秒 的录音 | ASR语音转写时间设置 |
| is\_tel\_verify | 0、关闭 1、开启 | 按次数： 1小时n次 n的最大值10次，最小3次 ；<br>按时长： x分钟3次 x最大值为60分钟，最小20分钟 | 绑定电话是否进行验证 |
| customer\_number\_prefix\_clid\_rule | 0、关闭 1、开启 | property格式：'\[{prefix:, clids:},{prefix:, clids:}\]' | 根据客户号码前缀匹配外显号码 |
| auto\_match\_bind\_type | 0、关闭 1、开启 |  | 座席登录, 自适应绑定类型 |
| hidden\_tel\_number | 0、关闭 1、开启 | 隐藏的位数 | 数据中心是否隐藏客户号码配置 |
| hidden\_file\_customer\_number | 0、关闭 1、开启 |  | 隐藏录音文件中的客户号码 |
| dynamic\_clid\_area\_code\_rule | 1、按座席所属区号匹配 2、按客户号码区号匹配 |  | 动态外显号码显示规则 |
| webrtc\_gateway\_url\_type | 0、关闭 1、开启 | 1、公网域名；2、专线域名；<br>3、公网IP；4、专线IP | webrtc软电话返回地址 |
| webrtc\_gateway\_server | json格式:'\[{"gatewayId":"","ipAddr":"",<br>"externalIpAddr":"","url":"","internalUrl":""},{}\]' |  |  |
| agent\_logout\_mode | 0、关闭 1、开启 |  | 座席工具条登录，关闭浏览器是否自动下线 |
| tts\_config | 0、关闭 1、开启 | json格式：'\[{"vid":"","keyType":"",<br>"speed":"","volume":""}\]' | TTS配置，property参数说明：<br> vid-语种配置；<br> keyType-自定义配置，2 开启，1 关闭；<br> speed-语速配置，建议配置范围-50到50；<br> volume-音量配置，建议配置范围-20到20 |
| auto\_clid\_trunk\_group\_weight | 可空 | property示例: \[{"trunkGroupKey":"10010","weight":9},{"trunkGroupKey":"1000","weight":80},{"trunkGroupKey":"10007","weight":6}\] | 线路外显比例配置，<br> value为空可不传递，<br> property 为 JSONArray 格式，**且需要URLEncode之后再传递**，其中 property 字段解释：<br> trunkGroupKey: 外显线路key <br> weight: 权重，介于1-100之间 |
| permit\_ob\_predictive\_time | 0、关闭 1、开启 | 时间段格式：HH:mm,HH:mm<br>例如：09:00,18:00 | 预测外呼时间段限制，开启后仅在指定时间段内允许预测外呼 |
| predictive\_call\_max\_realtime\_harass\_rate | 0-100的整数，默认50 |  | 预测外呼任务允许的最大实时骚扰率，<br>若实时骚扰率高于设置的最大骚扰率，预测外呼任务将自动暂停 |
| predictive\_call\_min\_answer\_rate | 0-100的整数，默认10 |  | 预测外呼任务要求的最小接通率，<br>若客户接通率低于设置的最小接通率，预测外呼任务将自动暂停 |
| predictive\_call\_max\_bridge\_delay | 整数（&gt;=0），单位：秒，默认30 |  | 座席最大接通时延配置，<br>客户接听后等待座席接起的最长时间，<br>若座席的平均接听时延高于设置的最大接听时延，预测外呼任务将自动暂停 |
| no\_ringing\_count\_hangup\_in\_time | 0、关闭 1、开启 |  | 拦截判断，开启后，若呼叫客户2s内挂断，则判断此通话被拦截 |
| custom\_agent\_bridge\_in\_time | 2-5的整数，默认3，单位：秒 |  | 预测外呼座席及时接起时间配置，<br>客户接听后座席在该时间内接起视为及时接起，<br>会影响预测外呼座席报表的及时接通率 |
