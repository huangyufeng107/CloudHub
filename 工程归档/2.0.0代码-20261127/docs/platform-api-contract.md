# 2.2.0 完整平台 · 本地HTTP契约（CHG-003）

适用需求 `v1.1.1-FULL-r2`，开发集成状态；人工验收pending。用户已批准完整补齐并另存工作根 `delivery-2.2.0/`，不覆盖旧2.1.1快照或sealed delivery。本契约描述当前正式PlatformService/HTTP入口和明确限制，不以并行设计草案冒充最终验证记录。范围及验收见[完整规格](<../requirements/full-platform-spec.md>)、[31叶矩阵](<platform-scope-matrix.md>)。

## 1. 运行、版本、继承边界

| 项 | 2.2.0完整平台 | 旧2.1.1兼容 |
|---|---|---|
| CLI | `python3 src/server.py --port 8788`（默认转发full）或 `python3 src/platform_server.py --port 8788` | `python3 src/server.py --legacy --port 8787` |
| 默认库 / schema | `runtime/cloud-2.2.0.sqlite3` / 2 | `runtime/cloud.sqlite3` / 1 |
| Cookie / 静态根 | `cloud_platform_v2` / [platform_static](<../src/platform_static/index.html>) | `cloud_session` / [static](<../src/static/index.html>) |
| 引擎 | [PlatformService](<../src/platform_service.py>)组合Resource/DCC/TaskExecution/TaskSettings/Workflow/BusinessReport/Analytics/Field/Service | [Service](<../src/service.py>)和原make_server fixture行为保留 |

默认仅127.0.0.1；Python3.12+ stdlib/SQLite WAL/native ES modules，无npm/pnpm/CDN运行依赖。平台新库依次初始化[001](<../db/migrations/001_initial.sql>)+[002](<../db/migrations/002_platform.sql>)；现有schema1/未知库以只读检查先拒绝，不自动升级、重置或覆盖。schema2重启不补回删配置、旧缺metadata、停用状态或初始口令。

GET `/api/health` → `{version:'2.2.0',schema_version:2,data_version:'synthetic-platform-2',mode:'local',integrations,acceptance:'pending'}`。原[核心字段/电话契约](<api-contract.md>)保留为继承依据；其中版本、schema、启动命令属于旧兼容版，新平台按本页覆盖，不能照旧命令误连8787。

## 2. 协议、会话、权限

UTF-8 JSON，snake_case，字符串稳定ID，ISO8601；无offset本地时间按北京时间解释。成功直接对象；分页`{items,total,page,page_size}`，默认10、平台通用page_size上限200；创建201，通常200。错误`{error:{code,message,details?}}`；401未登录、403越权、404不可见/不存在、409revision/引用/状态冲突、422类型/字段/范围错误，核心Mapping合成异常可502/504。不能依赖HTTP200证明业务completed。

- `/api/session`、POST `/api/login {username,password}`、POST `/api/context {platform,tenant_id?}`、POST `/api/logout`继承；账号→平台→租户明确选择，SUPER也需有效cloud租户。活动电话/话后禁止离开。
- SUPER全局管理；ADMIN当前租户管理；OPERATOR当前租户运营/分配/正式任务/报表；AGENT本人坐席、名单、电话。通用CSV导入仅SUPER/ADMIN；DCC任务导入另按任务权限。未发布draft的OPERATOR写入限creator；已发布任务tenantwide，不误写为owner-only。
- 账号、成员、租户停用和live引用均服务端事务复核。不能靠改请求tenant_id/role/owner任意转移数据。Cookie HttpOnly/SameSite=Strict、同源Host/Origin/Fetch检查，静态路径根限制；无生产TLS/限流/HA承诺。
- 新库合成账号super/admin/operator/agent/other；`CLOUD_DEMO_PASSWORD`仅初始化生效，8～256字符，或随机首建口令仅终端显示一次。只存带盐PBKDF2，不HTTP回传口令，不把口令放启动器/源码/日志。
- 写入对象带正整数revision；更新/删除复核，冲突409不吞输入。request_id接口绑定操作者/内容，原请求重放不重复写，不允许同ID换payload。

## 3. Bootstrap与14类资源

所有以下`/P`为 `/api/platform`，业务均要求已选cloud+租户。

GET `/P/bootstrap` → `{version,schema_version,data_version,session,navigation,forms,lookups,task_form}`。navigation按角色/坐席裁剪，union31叶，不承诺单个账号31叶。forms为typed字段注册；lookups为当前可选安全摘要，不含哈希/会话ID/可用口令/真实厂商密钥。task_form含高级字段、默认值及number_statuses。

- GET `/P/resources/{kind}?q=&enabled=&page=1&page_size=10`；GET单对象。
- POST集合创建；PUT/DELETE `/P/resources/{kind}/{id}`，带revision，返回平铺对象或`{ok:true}`。公共字段id/tenant_id/name/enabled/revision/created_at/updated_at；未知业务字段/伪造归属被拒绝。tenants不提供物理删除。
- forms字段type为text/textarea/number/checkbox/select/reference/multireference/json/password，带options/resource/min/max/max_length等；JSON字段也是明确结构化业务值，不是任意脚本或全库覆盖。

| kind | 主要typed输入 | 关键关联/限制 |
|---|---|---|
| accounts | username/name/role/tenant_ids/memberships/password/mobile/avatar/reuse_existing | memberships为tenant_id+ADMIN/OPERATOR/AGENT+enabled；GET `/P/resources/accounts/lookup?mobile=`先查重；明确复用仅加入授权成员，保原密码/身份/其他成员；管理员不能SUPER提权 |
| tenants | name/code/type(brand/dealer/service)/description/alicti_account_id/enabled | AliCti排他绑定，code/身份保护；无危险级联删除 |
| agents | name/user_id/extension_id/skill_ids/skill_levels/cno/area_code/accept_new_tasks/asr_enabled/quality_check_enabled | 等级1..10，只能填关联技能；cno前导零保留，在线/在途绑定保护；ASR等只模拟配置 |
| skills | name/code/enabled | 同租户唯一/引用保护 |
| outbound-groups | name/gno/comment/agent_ids | 成员移动受运行任务/在途保护，历史不改写 |
| queues | name/skill_ids/agent_ids/strategy/priority/max_wait_seconds/timeout_action | strategy round_robin/longest_idle；timeout_action hangup/voicemail；同租户引用 |
| numbers | name/phone/purpose/provider_enabled/alicti_account_id/local_outbound_enabled | purpose outbound/inbound/both；本地停新外呼不挂在途、不停呼入；恢复资源不自动恢复任务 |
| number-pools | name/number_ids/is_default/mode/trunk_group/comment | mode number_group/trunk_group；唯一启用默认池；号码范围/用途校验 |
| extensions | name/extension_number/area_code/call_permission/recording_enabled/call_scope/direct_outbound/inbound_recording/outbound_recording/codec/jitter_buffer/denoise | both/outbound/inbound；scope all/domestic/local/internal；仅内部和禁止直接外呼独立校验 |
| time-conditions | name/mode/weekdays/date_start/date_end/time_start/time_end/priority/time_type | weekly/date；ISO weekday1..7；continuous/interval；实际时间、结构和范围校验 |
| alicti-accounts | name/code/tenant_ids/enterprise_id/brand_customer_name/credential_configured/caller_navigations/remark | 仅SUPER，本地unverified；caller_navigations为name+customer_clids_group；不输入真实密钥 |
| applications | name/allowed_tenant_ids/callback_url | 仅SUPER，demo app_id，不请求外部回调 |
| inbound-rules | name/number_id/priority/time_condition_id/prefix/destination_type及对应queue_id/ivr_flow_id/extension_id/destination_phone | 同租户queue/ivr/phone/extension目的路由 |
| ivr-flows | name/script/steps | 最多50受限节点play/menu/queue/extension/phone/hangup，节点引用/next/choices验证，禁止代码 |

POST `/P/resources/applications/{id}/rotate-demo-credential {revision}` → `{application,demo_credential,simulation:true,one_time:true,message}`；只本次展示非生产演示凭据，存摘要、审计脱敏，不构成生产鉴权。普通GET不返明文。

GET `/P/config-records?status=&q=&page=`；POST `/{id}/recheck {revision,scenario:success|error|pending}` → 更新的本地模拟记录/history；M当前租户，未向供应商发请求。GET `/P/audit?q=&action=&page=&page_size=`、`/{id}`为M授权租户脱敏只读。

## 4. 业务分类与核心电话

原 `/api/categories`、`/api/fields`、`/api/dictionaries` 及电话接口继续有效，具体映射/授权/query/selection语义见[继承契约](<api-contract.md>)与[增量规格](<../requirements/spec.md>)，本平台差异：

- categories新增typed `code_label`（≤40）、`prefix`（≤20，空默认BIZ）、`enabled:boolean`；code不可变。新建默认metadata，旧缺meta不自动回填；停用/归档限制新业务但不改已接受任务、本通及历史。
- fields.kind扩展multiselect/date/datetime，另有`business_key`稳定业务语义；12普通预置+Mapping车系共13新增业务字段，分类LEAD/AFTERSALES/ACTIVITY，不覆盖原字段库。
- GET `/api/customers?status=pending|all&name=&from=&to=&min_count=&max_count=&page=&page_size=`保留原本人待办语义；0有效，先筛后分页；pending排除活动任务名单，不允许旧manual抢拨DCC名单。
- POST `/api/calls {customer_id}`要求本人有效坐席online/ready、分机直接对外权限、唯一可用默认号码池及live号码/provider/navigation；冻结完整分类字段/资源snapshot。
- GET call；POST `/{id}/transition {revision,action:connect|hangup,hangup_party?}`；PUT draft；POST query/selection/save。query/确认/取消/阶段/并发draft由原前端revision队列串行；取消不写，live字典enabled+auth不能绕过。
- save只wrapup，独立handling_result continue/completed、note≤1000选填；call_id幂等。明确ended_at+outbound+manual/predictive+answered严格false才豁免空业务必填，非空0/false仍验证，未知/呼入不豁免。原独立agent_call_status仍适用。
- definitions/values/imported/resource_snapshot/task_snapshot不可变；live改名/删字段不重解释旧通，未保存不增加业务次数。真实本地电话结果向DCC canonical call_id稳定同步，不冒充外部回调。

## 5. 通用CSV、批次和客户投影

POST `/P/import/preview {filename,csv_text,category_id}` → `{id,revision,total,valid_count,error_count,rows,errors,columns,...}`。

- 仅M，UTF-8最多1MB、2000非空数据行；BOM/引号CSV/无头均支持。含头按已注册中文英文别名及动态category.code_label；未知/重复头不静默丢数据。
- 无头次序name/phone/note/lead_code/store_code/store_name/series_code/series_name/smart_code/lead_created_at。原6optional保持原字符串及前导零、0/false；也支持已注册brand_code/planned_store等有头字段。
- name1..40、note≤500、code≤100；国内手机号或带区号固定电话；新有code_label分类码必填，legacy缺meta保兼容。同号第一条有效记录优先，错误首条不占号。
- 预览本人本租户有效30分钟；返回逐行错误，未提交不生成客户/批次。

POST `/P/import/{id}/commit {revision,allow_partial:false}` → `{batch,imported_count,duplicate}`；有错误需明确true，分类revision改变须重预览；重放返回原批次。GET `/P/batches?q=&status=&page=&page_size=`；GET `/{id}` → `{batch,items,total}`。POST `/{id}/assign {revision,customer_ids,mode:manual|predictive|ivr,agent_id?,task_id?}` → `{batch,assigned_count}`。显式非空集合，不隐式全选；活动/完成名单、跨租户、运行任务关联禁止重分配。新DCC任务不接受旧批次assign，须独立导入。

GET `/P/customers?q=&source=&status=&from=&to=&page=&page_size=`为授权租户号码聚合档案；GET `/{id}` → `{customer,items,calls,batches}`；A仅本人。与`/api/customers`待办、`/P/reports/customers`来源日期统计各有明确语义，不能互换。

## 6. 任务设置、草稿、控制与执行核对

GET/POST `/P/tasks`；GET/PUT/DELETE `/{id}`；列表items分页，详情`{task,customers,calls,config_records}`。type predictive/ivr；status draft/ready/running/paused/completed/terminated/error；revision乐观锁。新predictive为当前独立DCC任务，不是旧RepeatPredictive。

基础字段：type/name/category_id/group_id/queue_id/number_pool_id/time_condition_id/ivr_flow_id/schedule_at/retry_count/retry_interval_seconds。新增设置按bootstrap.task_form：description/business_tags/import_source(manual|api)、assignment_mode(group|agents)/agent_ids、min_available_agents(1..10默认10)、call_strategy(random/sequential/last_call/longest_idle)、route_strategy(direct|ivr)/voice_flow_id、caller_mode(pool|number)/caller_number_id/caller_navigation_group、customer_timeout、stop_at/force_end/auto_complete/concurrency、retry_today/retry_first/retry_order/first_order、IVR duplicate_policy(keep/task/import/batch)、time_mode/allowed_time_ids/forbidden_time_ids、retry_policy、dial_coefficient/agent_timeout/wrapup_seconds/max_idle_seconds/predict_adjust/answer_rate/warmup_seconds/rewarm。

retry_policy为`{version:1,mode:'unset'|'advanced',time_type:'first'|'last',codes:[官方整数码],rounds:[{days,hours,minutes}]}`，有边界/正等待/first递增校验；高级覆盖简易次数间隔，不代表后台重呼。import_source、assignment_mode创建后不可变；running/paused可编辑允许项，但在途切团队阻止。

- POST/PUT可显式`save_as_draft:true`保存draft；发布（false并配置完整）成为ready后才start。布尔严格，不接受字符串冒充。未发布draft的OPERATOR写限creator，正式任务同租户运营协同；DELETE仅M且未开始/无facts或DCC ledger。
- POST `/{id}/actions {revision,action:start|pause|resume|terminate|copy,confirm_cleanup?}`；copy新draft零客户/通次/ledger。暂停/终止不挂在途，终止不可重开。
- POST `/{id}/simulate {revision,request_id,outcome:connected|unanswered|failed,count}` → 实际本地facts/坐席call或明确blocked/paused；request_id幂等。执行重新校验资源、时段、并发、最小席与DCC受理，默认min10而单合成席会暂停，不捏造通次。
- GET `/{id}/execution-summary` → `{task_id,task_revision,status,summary,skipped_customer_ids,removed_customer_ids,items,total,page,page_size,simulation,external_sent}`；纯读不触发清理。
- POST `/{id}/evaluate-schedule {revision,request_id,confirmed:true}` → `{changed,stopped,reason,excluded_customer_ids,blocked_customers,summary,server_now,task,task_revision,...}`。只按服务器当前时刻，拒绝任意未来时钟；不dial。计划资格也在simulate前明确核对，不启动后台scheduler。
- 跨日清理、IVR去重、force_end配置需要显式confirm_cleanup:true，移除仅任务关联，保原客户/历史。pending/inflight/wrapup/unknown/DCC待核不清理成完成；effective/completed与skipped/removed分列。截止停止新拨，不挂在途，资源恢复或时窗恢复不自动resume。

## 7. 独立DCC正式HTTP

所有路径在 `/P/tasks/{task_id}`，任务/租户/角色/revision由后端复核；GET可见范围不等于可操作。明确simulation/external_sent:false，所有supplier响应只是本地可控仿真，无外网调用。

| 方法/后缀 | 输入/输出与不变量 |
|---|---|
| POST import-manual / import-api | 当前source必须吻合；revision/request_id、rows及明确业务字段；external_document_id/lead_code/phone/priority(0有效)，可选R原值保0/false；manual source clone不改旧raw/history；新记录独立 |
| POST dcc-settings | revision/request_id/confirmed:true/native_retry_excluded:true/navigation_ready；明确排除11失败被原生覆盖，不当作真实供应商设置已完成 |
| GET dcc-records / `/{record_id}` | 分页/详情含source、import_state、results/retry_plans、allowed_actions、file/batch、脱敏ledger；q/failure_reason/view=all|failures/source/import_state/batch_id/call_state可筛 |
| POST dcc-records/{id}/submit | revision/request_id/scenario；pending/unknown不能盲重发 |
| POST .../reconcile | 原submission_id与scenario或受限response；精确task/file及1/1/0才accepted且可dial，unknown只核对原提交 |
| POST .../result | revision/request_id/result；稳定call身份和可信时长/接通/挂断方，不能把任意结果当真实电话 |
| POST .../retry | revision/request_id/scenario/confirmed/plan_id；人工8类明确确认；共享extra2，unknown占额，accepted/rejected耗额 |
| POST dcc-evaluate | revision/request_id/simulated_now?/scenario/confirmed；显式仿真核对自动3类至少120000ms，非后台schedule；与evaluate-schedule服务器当前时钟契约区分 |
| POST .../delete / reconcile-delete | delete精确file_id/batch_id/phone；unknown deletion只核对，不盲重发，不删原名单历史 |
| POST .../callback | revision/request_id/scenario/delivery_id；仅本地合成delivery账本，不实际请求callback_url |

自动补偿仅运营商禁呼/限呼/外呼黑名单；呼叫过频只供方原生retry，不触平台补偿。共享键tenant/task/lead_code/phone，首轮之外extra2。supplier native retry按当前epoch/file/code/轮次/firstlast真实间隔独立，不耗DCC额。可信数字customer_bridge_duration≤2且客户已接+客户挂断才秒挂，未知不误判、不平台补偿。实际本地电话update canonical call_id只产生稳定本次result。

## 8. 坐席、呼入、通次与媒体

- GET `/P/seats` → `{items,total}`；A仅本人。POST `/{id}/presence {revision,action:online|offline|ready|busy|mute|unmute}`，本人/有权管理；上线需有效账号/坐席/分机，在途/话后不能下线或乱改；静音为本地模拟。
- POST `/P/inbound/simulate {number_id,phone,name?,outcome:connected|timeout|abandoned,request_id}` → 实际本地call/fact；按live优先级/前缀/时段/去向路由，无席或无规则显式结果，request_id幂等，不拨真实电话。
- GET `/P/call-records?q=&type=&result=&from=&to=&agent_id=&task_id=&recording=&page=&page_size=`；GET `/{id}` → 归一事实详情，含core snapshot/values/imported（已保存/未保存分开）、direction/type、task/agent/资源、排队/时长/媒体/错误轨迹。
- GET/HEAD `/{id}/recording`同源鉴权后只返回显著合成WAV样例，`Accept-Ranges: bytes`、单段合法Range返回206/Content-Range，无效416；`X-Audio-Provenance: synthetic-local-tone-not-customer-recording`。普通电话未取得录音则404，不伪造真实录音/AI转写。

## 9. 七报表、导出、异常

GET `/P/reports/{view}`，view=overview/leads/customers/outbound/agents/inbound/skills；O。返回`{summary,columns,items,total,page,page_size,filters,view,drill,definition,...}`；summary值为`{label,value}`。基本过滤q/from/to/period/agent_id/task_id/batch_id/skill_id/type，实际可用字段以该视图服务端声明为准，不可忽略未注册字段冒充支持。

leads/customers额外合同：

- period today/7d/month/custom/all；custom起止必须齐全，范围≤366天，非法日期/时区明确422；all不能夹带from/to。
- 11个extra_filters：lead_level、intention_level、visit_intention、test_drive_intention、planned_store（包含）、planned_visit_from/to、brand_code/source/status/category_id；UI渲染后真实作为请求条件。
- leads按authorized tenant+brand+精确lead_code，首可见来源import cohort；缺码逐条保留，不用external_document_id/phone冒充。customers先来源import日期过滤再phone聚合。
- 只取business_saved及合法冻结定义/原选项，逐字段latest非空（0/false保留）；返回reasons/excluded_count揭示歧义/无可信时间；planned visit不是actual。
- 指标drill精确对应同scope集合，0就是0行；稳定report_row_id+drill=calls返回该行exactcalls；distributions条目带真实value/label/count/drill（含零值选项），CSV使用完全相同过滤/穿透。
- overview/outbound/agents/inbound/skills正在独立补齐date/row/basis/精确drill的同源回归；最终字段与新增测试名由主代理集成后核对，不提前声明最终计数或全部语义通过。

GET `/P/overview`是运营看板，不等同七报表的overview。GET `/P/issues?q=&status=&page=` / `/{id}`；POST `/{id}/recheck {revision,scenario:success|error|pending}`，O核对本地合成供方结束/时长/结果，保history，不改客户业务结果、不重拨。

POST `/P/export {dataset,filters}` → `{filename,csv_text,count}`，dataset为允许的资源kind、tasks/batches/customers/call-records/audit或`report:VIEW`，按实际注册范围校验。服务端取全部合法过滤集合、转义CSV公式、写脱敏审计；前端下载真实CSV，不只当前页。drill/row/distribution导出沿用同scope。

## 10. 验证与承诺边界

真实HTTP/SQLite、Chrome、原核心回归、冷启动/中文空格路径、交付副本验证分别记录。开发期计数不能代替最终源码身份；source_changed=true运行不得当作冻结最终。主代理最终填写位置见[验证说明](<verification.md>)与[HANDOFF](<../HANDOFF.md>)。本阶段只准备文档/元数据/启动器，不seal/freeze、不创建交付证据路径，不运行持久服务。

CTI/Mapping/DCC/供应商/媒体/AI/Billing均无真实外部可用性保证；AI未配置，不提供假入口或身份透传。程序仅本地单机合成验证，不是生产部署或已验收平台。
