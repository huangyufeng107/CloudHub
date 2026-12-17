QueueEntry数据类型定义：

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| customerNumber | String | 排队客户主叫号码 |
| areaCode | String | 排队客户主叫号码所属区号 |
| province | String | 排队客户主叫号码归属省份 |
| city | String | 排队客户主叫号码归属城市 |
| startTime | String | 排队客户来电时间，格式: yyyy-MM-dd HH:mm:ss |
| joinTime | String | 排队客户进入时间，格式: yyyy-MM-dd HH:mm:ss |
| waitTime | Long | 排队客户等待时间 |
| priority | Int | 排队客户VIP级别 |
| uniqueId | String | 通话唯一标识 |
| overflow | Int | 溢出次数 |
| position | Int | 排队位置 |
