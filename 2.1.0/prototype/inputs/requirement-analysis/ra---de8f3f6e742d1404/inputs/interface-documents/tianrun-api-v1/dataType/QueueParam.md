QueueParam数据类型定义：<br> 说明：QueueParam的统计只对呼入有效

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| max | Int | 最大等待座席数 |
| memberCount | Int | 座席总数(包含离线座席\) |
| availableCount | Int | 可用座席数 |
| idleCount | Int | 空闲座席数 |
| completed | Int | 接通电话数 |
| timeout | Int | 超时电话数 |
| abandoned | Int | 放弃电话数 |
| calls | Int | 等待电话数 |
| holdTime | Long | 平均等待时长 |
| maxHoldTime | Long | 最大等待时长 |
| talkTime | Long | 平均通话时长 |
| wrapupTime | Long | 平均整理时长 |
| serviceLevel | Int | 服务水平描述 |
| serviceLevelPerf | String | 服务水平 |
| joinOk | Int |  |
| joinFull | Int |  |
| joinEmpty | Int |  |
| weight | Int | 队列优先级 |
| strategy | String | 策略 |
| completeCount | Int | 呼转座席接听数 |
| joinCount | Int | 总排队请求数 |
| queueAnswer | Float | 队列来电接听率：呼转座席接听数/总排队请求数 |
| queueEntryCount | Int | 排队人数 |
