# 本地运行版工程契约 v2.1.1 / CHG-001

工程决定：Python 3.12+ 标准库 ThreadingHTTPServer + SQLite；无第三方运行依赖。原生 ES module 前端（中文管理台），同源 Cookie 会话。只监听 127.0.0.1。新工程、本地验证版，不是生产部署方案；无真实CTI/Mapping/DCC/AI服务接入。以下为前后端共同实现契约，不改变 v1.1.1 产品业务规则。

## JSON 约定

请求/响应 UTF-8 JSON。成功直接返回对象；集合 `{items:[],total:N}`；错误 HTTP 400/401/403/404/409/422/502/504，`{error:{code,message,details?}}`。POST创建201，其余200；删除返回 `{ok:true}`。标识字符串。对象带 `revision` 整数；更新/删除请求必传 revision，服务端事务内核对。时间 ISO8601，+08:00；查询使用本地 YYYY-MM-DDTHH:mm，结束含整分钟（:59.999）。日期仅精确到日的调用作为本地工程扩展包含全天，不替代分钟边界。字段JSON采用snake_case。

## 账号、平台、租户

- GET `/api/health` → `{version:'2.1.1',schema_version:1,mode:'local',integrations:{...}}`。
- GET `/api/session` → `{authenticated:false}` 或 `{authenticated:true,user:{id,name,role},platform:null|'cloud'|'ai',tenant:null|{id,name},tenants:[{id,name}],ai_url:null,active_call:null|call}`。
- POST `/api/login` `{username,password}`。本地测试账号 super / admin / agent / other；角色 SUPER/ADMIN/AGENT/AGENT；SUPER/admin可验证管理及本人本通，agent仅本人。other只属于t2。新库初始口令读取 CLOUD_DEMO_PASSWORD（8～256字符），未提供则随机生成且仅首次启动终端显示一次。存储带盐哈希，已有库重启不重置，不HTTP回传、不写源码/测试证据。服务端账号鉴权，不能客户端任意选role；本地账户体系不用于生产。
- POST `/api/context` `{platform:'cloud'|'ai',tenant_id:'t1'|'t2'}`（仅 platform 时选择平台并清空tenant；选tenant需成员资格；active_call存在时禁止离开当前上下文）。返回session。POST `/api/logout`。
- 所有业务API要求platform=cloud且tenant已选；SUPER也需显式选租户。GET `/api/bootstrap` → `{session,categories,fields,dictionaries,capabilities,tenants,stats}`。tenants为可见租户；capabilities是 `{id,name}`，最少 mapping_series / generic_options。

## 配置

- GET/POST `/api/dictionaries`；PUT/DELETE `/api/dictionaries/{id}`。
- 字典 `{id,name,capability,enabled,scope:'shared'|'private',owner_tenant_id:null|'t1',tenant_ids:['t1'],revision}`。POST允许scope；ADMIN只能private、owner=本租户且tenant_ids=[本租户]，SUPER可以shared/授权。PUT整对象更新（含enabled及tenant_ids）。名字trim后1..60、全局casefold唯一。使用引用锁定capability、阻止删除；权限实时服务端核验。返回完整对象。
- GET/POST `/api/fields`；PUT/DELETE `/api/fields/{id}`。
- 字段 `{id,label,kind:'text'|'textarea'|'number'|'select'|'interface',selection_mode:'single'|'multiple',dictionary_id:null|string,options:[string],enabled:true,semantic:null|'intention_series'|'planned_store',bindings:[{source_field_id,source_property,target_param,required:boolean}],revision}`。普通字段source_property只能value；安全名称为1～64个ASCII字符，以英文字母或下划线开头，其余仅英文字母、数字或下划线，拒绝__proto__/constructor/prototype等；禁止自身/跨租户/悬空/环，全部bindings只能引用同一个上游，允许同一上游多行取不同属性，target_param每字段内唯一。字段库kind和配置可改，本通不变。
- GET/POST `/api/categories`；PUT/DELETE `/api/categories/{id}`。
- 分类 `{id,name,code,refs:[{field_id,visible:true,required:false,order:1}],deleted:false,revision}`。必需映射上游须在分类内可见，interface字典当前可用；同分类最多一个semantic=intention_series。DELETE逻辑归档实际refs和依赖闭包，保留旧customer和call处理资格。
- DELETE均传JSON `{revision}`。配置操作失败保留客户端草稿；保存成功再关抽屉。

## 坐席 / 名单 / 历史

- GET `/api/customers?status=pending|all&name=&from=&to=&min_count=&max_count=&page=1&page_size=10` → `{items:[{id,name,phone,category_id,category_name,status:'pending'|'completed',followup_count,last_followup_at,imported:{series_code,series_name,planned_store},...}],total,page,page_size}`。pending名单所有角色均仅本人本租户；status=all管理角色可查看本租户、坐席仅本人。已保存callId去重，纯拨号不计，先筛后分页，0有效；错误422不返回新结果。
- GET `/api/customers/{id}` → `{customer,records:[record]}`。GET `/api/records` → `{items:[record],total}`，坐席仅本人。
- POST `/api/calls` `{customer_id}` → call。call `{id,customer_id,customer_name,phone,category_name,phase:'dialing'|'connected'|'wrapup'|'saved',connected:false,answered:null|boolean,direction:'outbound',call_type:'manual',ended_at:null|ISO时间,snapshot:{category,fields:[完整字段含refs对应required/visible/order]},values:{fieldId:value},draft:{values:{},handling_result:'continue'|'completed',note:''},revision}`。同坐席最多一通未完成；开始即冻结整版。GET `/api/calls/{id}`。
- POST `/api/calls/{id}/transition` `{revision,action:'connect'|'hangup'}` → call。dialing→connected→wrapup 或 dialing→wrapup（未接通）。模拟电话明确标示，不真实拨号。
- PUT `/api/calls/{id}/draft` `{revision,values:{},handling_result:'continue'|'completed',note:''}` → call；整个values替换，服务端存草稿。上游改变保留显示但让其所有传递下游selection失效，generation递增，待重查确认。
- POST `/api/calls/{id}/query` `{field_id,values:{},name:'',code:'',scenario:'success'|'empty'|'error'|'timeout'|'conflict'}` → `{query_id,items:[{code,name,relation_id,media_car_series_id,car_state,...}],params:{media_id:10,car_state:1,...},selection_mode}`。使用本通snapshot，实时资格；全量候选先检查冲突再名称/编码模糊筛选。多选上游映射逐项数组，0/false保留，optional只省空参数，无效已选不允许绕过。generation及条件摘要绑定query，不允许旧响应确认。
- POST `/api/calls/{id}/selection` `{revision,field_id,query_id,codes:[string]}` → call；仅明确确认才写值，单选object/多选array；空codes可清除，清除不依赖成功query或来源可用（停用/撤权后亦可显式清除）。非空查选均服务端验证来源授权版本；确认后更新draft.values。取消弹窗无需调用此接口。导入带入必须精确匹配code，再使用此确认。查询失败/超时不作废同条件同授权版本下既有有效确认；只有条件/来源变化或完整查询证实失配才失效。
- POST `/api/calls/{id}/save` `{revision,handling_result:'continue'|'completed',note:'',values:{...}}` → `{call,record}`。仅wrapup允许；按snapshot验证可见必填；仅 ended_at明确、direction=outbound、call_type=manual或predictive、answered严格false 时豁免空值必填，仍校验全部非空业务值（0/false不算空）。未接通必须独立填写 agent_call_status，不能以handling_result替代；枚举继承原型 AliCtiNumberStatus.rows。已填接口即使选填仍验证最新授权、query条件/已确认有效性，不允许伪造。note选填、最长1000；draft/save可额外携带agent_call_status:{code,description}，服务端校验合法枚举。幂等以callId唯一，重试同通返回已保存record不新增。保存事务内记录固定定义/值/模式/导入快照，清理draft，更新customer.status，仅completed登记DCC模拟完成事件（非真实回传）。

## 启动/测试

`python3 src/server.py --port 8787 [--db runtime/cloud.sqlite3]`。DB默认相对工程根、自动执行 db/migrations/001_initial.sql + 合成种子。静态资源 src/static/。测试 `python3 -m unittest discover -s tests -v`，临时DB隔离，HTTP真实请求。无构建步骤；node --check 验证JS；浏览器使用独立Playwright开发测试工具（不作为运行依赖）。错误与日志不打印口令/cookie。
