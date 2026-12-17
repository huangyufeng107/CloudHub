# 全局逻辑说明

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

全局规则只在此定义，局部说明和任务通过编号引用；调整全局规则后需重新检查所有引用与测试。

## 系统目标与边界

当前v1.1.1按SRC183/184及已验证原型交付产品规格：字段级单/多选、统一接口弹窗、多行手填映射、通用非自身上游、两处理结果、租户专用字典维护、待联系范围查询；保留本通版本和原门店文本。

平台负责字典/字段/分类、权限、通用参数传递、弹窗选择、同通快照、跟进保存及本人名单查询。Mapping真实部署/鉴权/编码覆盖、生产草稿与工程实现由研发落实；当前GitLab是文档及演示仓库，不作为正式业务系统代码仓库或上线验证。

## 参与角色

- 超级管理员
- 租户业务配置管理员
- 客服或有权查看人员
- 平台
- Mapping来源系统
- 坐席
- 超管或本租户专用条目管理员

## 全局不变规则

<a id="BR-023"></a>

### BR-023

超管保留统一取数接口字典及租户授权，租户管理员也可维护：仅维护本租户专用条目，共享条目由超管修改；不可修改其他租户专用条目或跨租户授权。 已引用条目保留稳定标识；编辑能力及删除继续按实际使用检查。

来源条目：rules:BR-023

验证：CHECK-105, CHECK-106, CHECK-156

<a id="BR-024"></a>

### BR-024

接口字段引用及新查询/选择受启停和当前租户授权实时约束，包括本次Mapping车系；通话配置版本隔离不绕过账号/接口授权。原门店文本不依赖接口授权。

来源条目：rules:BR-024

验证：CHECK-108, CHECK-122

<a id="BR-025"></a>

### BR-025

停用/撤权停止对应来源新查询选择，保留未提交显示但不作有效值；选填可清除、必填按本通固定配置，来源恢复重查人工确认。原门店文本不受车系来源变化影响。

来源条目：rules:BR-025

验证：CHECK-122, CHECK-123

<a id="BR-026"></a>

### BR-026

填写方式拆为接口取数（单选）和接口取数（多选），由字段决定；默认本次意向车系仍单选，管理员可按评审调整；分类仍只放一个意向车系字段。 本次Mapping车系默认接口取数，保留当前候选适配；原计划到店门店仍普通文本，本期不启用接口门店选择。

来源条目：rules:BR-026

验证：CHECK-109, CHECK-151

<a id="BR-027"></a>

### BR-027

本次接口车系与原门店文本分别沿通话开始固定的业务分类配置是否必填；车系必填需一个有效接口项，门店按原文本规则。未接通仍沿v1.1.0准确条件，不统一强制门店接口选择。

来源条目：rules:BR-027

验证：CHECK-120, CHECK-121, CHECK-UNCONNECTED

<a id="BR-028"></a>

### BR-028

原导入只读；客服明确确认后，按导入车系编码与当前接口官方ID的字符串code精确匹配并带入。未匹配/过期/取消不改当前值；不以同名或媒体ID猜测。导入编码实际口径待正式核对，导入门店不自动写入原文本。

来源条目：rules:BR-028

验证：CHECK-116, CHECK-117

<a id="BR-029"></a>

### BR-029

当前候选接口为GET /mapping/api/open/mapping-car-series/code，裸数组name、relation_id、car_state、media_car_series_id；code暂采用String(relation_id)、name展示，媒体ID与状态单独保留，不与DCC编码混用。默认media_id=10/car_state=1，不传brand_id/is_nev_car_type_flag；编码选择和范围为本轮实施假定，正式接入前核对，不补状态枚举。本期仅车系恢复接口，门店原文本不联动；外部DCC编码对应关系仅未来门店联动时再核。

来源条目：interfaces:API-015, interfaces:API-015/request_fields/2, interfaces:API-015/request_fields/3, interfaces:API-015/response_fields/0, interfaces:API-015/response_fields/1, interfaces:API-015/response_fields/2, interfaces:API-015/response_fields/3, rules:BR-029

验证：CHECK-112, CHECK-113

<a id="BR-030"></a>

### BR-030

接口字典不维护入参/出参元数据；映射两端均手填上游取值字段名、下游入参字段名，可多行；保留安全名称、唯一入参、逐行必需/可选和无环检查，不强制已声明属性/类型/值域。实际参数由联调核对。 条件来源列出当前租户自定义字段并排除当前字段。普通字段用value读取当前值，接口字段从已选记录读取手填属性；多选来源逐项取同一属性形成数组，不能擅取第一项。任一必需则分类显示上游，全部可选不强制。 同一个上游的多个属性通过多行映射一次传给下游。缺必需属性停止，可选空值仅不传该参数，0和false保留；已选但无效的上游不当空绕过。

来源条目：rules:BR-030

验证：CHECK-110, CHECK-124, CHECK-153, CHECK-154

<a id="BR-031"></a>

### BR-031

实际启用通用接口链的上游变化立即作废传递下游旧请求和旧条件确认，保留显示；完整新结果逐项重判，原有效且仍匹配可保留，失配待重选，待重选或来源恢复须确认，无效项不静默过滤。原plannedStoreName无车系依赖，不因车系选择/清空而失效。

来源条目：rules:BR-031

验证：CHECK-118, CHECK-119

<a id="BR-032"></a>

### BR-032

进行中通话及话后处理固定开始时整版分类、字段、必填、选项、依赖与接口绑定配置，保存使用同一版，新配置从下一通生效，不因新增必填/隐藏/删字段/改类型/选项/依赖而丢值或卡住收尾。账号权限及接口启停/租户授权实时校验。保存按原通话条件、本通模式下有效车系选择、原门店文本及其他字段校验；无初始存量兼容，生产草稿承诺不扩大。 本通固定版包含完整参数映射列表；管理员增删/改任一映射只对新通话生效。上游任一被映射属性或完整请求条件变化须使旧查询失效，不只比较第一参数。

来源条目：documents:blueprint~1api-index.json, documents:blueprint~1current-business-diagrams.json, documents:blueprint~1current-task-sequences.json, documents:docs~1field-alignment.json, documents:docs~1functional-spec.json, documents:docs~1remaining-confirmations.json, documents:docs~1rules-appendix.json, documents:documentation~1README.md, documents:documentation~1input~1consolidated-reviewed-facts.json, documents:documentation~1input~1functions.json, documents:documentation~1input~1pages.json, interfaces:API-018, project_facts:CURRENT-FIELD-CATALOG, rules:BR-032

验证：CHECK-133, CHECK-151, CHECK-CALL-VERSION

<a id="BR-033"></a>

### BR-033

车系接口尚无环境主机及真实响应，原型按净化契约使用合成数据展示加载/成功/空集/异常；不冒称线上接通。查询异常保留输入重试，成功空结果与异常分开，旧响应不得覆盖当前通话/租户/配置/编辑版本。门店接口继续暂缓，不作为本期车系接入阻断。完整有效候选才新选，不将异常/不完整当空，不无声删参扩大范围。

来源条目：interfaces:API-015, interfaces:API-015/request_fields/2, interfaces:API-015/request_fields/3, interfaces:API-015/response_fields/0, interfaces:API-015/response_fields/1, interfaces:API-015/response_fields/2, interfaces:API-015/response_fields/3, rules:BR-033

验证：CHECK-115, CHECK-135, CHECK-QUERY-RACE

<a id="BR-034"></a>

### BR-034

超管仅配置自定义名称、预置取数能力、可用租户、启用状态；条目内部标识由系统自动生成，字段按标识引用，改名不使已有引用失效。研发预置地址、请求方式、鉴权、参数和返回映射；新增尚未接入的能力需先完成研发接入。 已被业务字段引用的条目固定绑定取数能力；需要换能力时新增条目，再调整字段引用，原条目及历史保留。名称、启停和租户范围仍可按各自操作调整。 接口名称必填，去掉首尾空格后最多60字，全局不重名且英文不区分大小写；同一预置取数能力允许多个不同名称的条目，各自维护租户授权及启停。当前无字段、归档、业务记录或未完成通话来源引用时允许更换取数能力；已有引用或无法完整核对时固定。保存时重查引用，失败保留输入和原配置。

来源条目：rules:BR-034

验证：CHECK-105, CHECK-128, CHECK-131

<a id="BR-035"></a>

### BR-035

条件来源列出当前租户自定义字段并排除当前字段。普通字段用value读取当前值，接口字段从已选记录读取手填属性；多选来源逐项取同一属性形成数组，不能擅取第一项。任一必需则分类显示上游，全部可选不强制。 上游来源不得自身/悬空/成环；普通字段仅可填写value；接口实际属性及类型在运行/联调核对，字典无声明不阻止配置。

来源条目：rules:BR-035

验证：CHECK-110, CHECK-121, CHECK-124, CHECK-153, CHECK-154

<a id="BR-036"></a>

### BR-036

所有启用接口包括Mapping车系在来源恢复后，旧未提交项重查匹配并由客服确认；失败/不完整不恢复，历史不受影响。

来源条目：rules:BR-036

验证：CHECK-123, CHECK-137

<a id="BR-037"></a>

### BR-037

保存每个已选车系code和当时name及必要来源属性快照，单选保存对象、多选保存数组；历史按当时模式和值展示，来源改名不回写。原门店文本/导入原始值分开保留。

来源条目：interfaces:API-018, rules:BR-037

验证：CHECK-138, CHECK-151

<a id="BR-038"></a>

### BR-038

文档未保证唯一性。完全相同的返回记录可合并；同一官方relation_id出现不同name或media_car_series_id时提示数据冲突，保留输入且不按返回顺序任取；正式供方去重/唯一性规则待核。

来源条目：interfaces:API-015, interfaces:API-015/request_fields/2, interfaces:API-015/request_fields/3, interfaces:API-015/response_fields/0, interfaces:API-015/response_fields/1, interfaces:API-015/response_fields/2, interfaces:API-015/response_fields/3, rules:BR-038

验证：CHECK-113

<a id="BR-039"></a>

### BR-039

接口物理删除和能力替换继续核对当前配置、归档及业务/未完通话的数据来源保留；字段删除只由当前分类和当前其他字段直接依赖阻挡。历史已保存值、完整本通及归档定义各自依快照保留，不锁住字段库。未定类型库存不算实际填写；合法旧任务和归档范围不扩大。

来源条目：rules:BR-039

验证：CHECK-140, CHECK-145

<a id="BR-040"></a>

### BR-040

自定义字段删除只核对当前业务分类引用（含隐藏/停用）及其他当前字段的直接依赖；历史已保存字段值、独立归档定义和完整本通/话后字段快照只作保留影响，不阻止删除字段库定义。删除不改写快照、业务数据或草稿；本通继续按开始版保存，后续通话按新配置。权限/目标版本、当前引用或必要快照无法可靠核对、提交失败仍保留原对象，不自动补默认。取数接口的实时资格与来源保留规则不变。 分类仍逻辑删除，可靠归档原分类/全部refs及必要定义后退出新业务；接口仍只有确认为未使用才物理删除。

来源条目：rules:BR-040

验证：CHECK-141, CHECK-142, CHECK-145, CHECK-146

<a id="BR-041"></a>

### BR-041

超管保留统一取数接口字典及租户授权，租户管理员也可维护：仅维护本租户专用条目，共享条目由超管修改；不可修改其他租户专用条目或跨租户授权。 三Tab仍为业务分类、自定义字段、取数接口字典。超管独享租户授权；租户管理员对共享条目只读，有scope/身份/配置并发复核。

来源条目：rules:BR-041

验证：CHECK-106, CHECK-139, CHECK-156

<a id="BR-042"></a>

### BR-042

分类删除只停止新配置/新业务选用，不抹去旧引用。归档保当时分类名称/编码、fields定义/选项与refs及必要依赖；历史按当时结果展示，删除前已有名单/任务沿原分类继续处理，当前通话及话后固定原版。新建/新导入禁止deleted分类，不凭任意旧ID获得归档处理资格。归档保留独立字段定义，不阻止删除当前字段库定义；归档所需取数接口继续按来源引用规则保护。本期没有恢复、清理或迁移UI。 归档只复制目标分类实际全部refs及其依赖闭包所需defs，不将整租户无关字段库存纳为永久引用。

来源条目：rules:BR-042

验证：CHECK-147, CHECK-148, CHECK-149, CHECK-150

<a id="BR-043"></a>

### BR-043

通话中的所有接口字段统一弹窗选择，车系列表包含序号、车系名称、车系编码、勾选按钮；支持名称和编码分别模糊查询，单选/多选沿字段模式，确认才带回，取消不改原值。 通话处理结果仅待继续跟进和已完成。待继续保留后续联系；已完成才触发完成语义和DCC完成回传。呼叫接通状态和未接通独立必填规则保持。

来源条目：rules:BR-043

验证：CHECK-152, CHECK-155

<a id="BR-044"></a>

### BR-044

坐席工作台待联系客户增加名称模糊、上次跟进时间起止、跟进次数最小最大范围，条件组合先筛后分页；每条业务名单按已保存沟通记录callId去重计数/取最近保存时间，纯拨号/分配/导入不计。0有效，范围包含端点；空边界不限制，非法范围保留输入和原结果。

来源条目：rules:BR-044

验证：CHECK-157, CHECK-158

## 端到端流程

<a id="PLAN-FLOW-CONFIG"></a>

### PLAN-FLOW-CONFIG 取数来源与字段配置维护：各管理动作按需独立触发

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| PLAN-FLOW-CONFIG-STEP-1 | 超管或本租户专用条目管理员 | 按对应触发条件执行“新增取数接口条目”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-2 | 超管或本租户专用条目管理员 | 按对应触发条件执行“编辑名称及未引用能力”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-DICT-EDIT](local-logic/LOCAL-DICT-EDIT.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-3 | 超管或本租户专用条目管理员 | 按对应触发条件执行“启用接口条目”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-DICT-ENABLE](local-logic/LOCAL-DICT-ENABLE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-4 | 超管或本租户专用条目管理员 | 按对应触发条件执行“停用接口条目”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-DICT-DISABLE](local-logic/LOCAL-DICT-DISABLE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-5 | 超级管理员 | 按对应触发条件执行“开放租户使用范围”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-TENANT-GRANT](local-logic/LOCAL-TENANT-GRANT.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-6 | 超级管理员 | 按对应触发条件执行“撤销租户使用授权”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-TENANT-REVOKE](local-logic/LOCAL-TENANT-REVOKE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-7 | 租户业务配置管理员 | 按对应触发条件执行“独立保存字段及通用条件”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-8 | 租户业务配置管理员 | 按对应触发条件执行“保存分类引用、显示顺序与必填”；未触发的管理动作直接跳过，不要求新增后依次编辑/启停/授权。 | [LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-CONFIG-STEP-9 | 租户业务配置管理员 | 仅在该行操作被触发时执行“启用当前字段定义”；不是新增字段后必须依次启停。 | [LOCAL-FIELD-ENABLE](local-logic/LOCAL-FIELD-ENABLE.md) | 保留原定义及状态，按当前配置/权限问题提示。 |

| PLAN-FLOW-CONFIG-STEP-10 | 租户业务配置管理员 | 仅在该行操作被触发时执行“停用当前字段定义”；不是新增字段后必须依次启停。 | [LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md) | 保留原定义及状态，按当前配置/权限问题提示。 |

来源条目：features:FUNC-023, features:FUNC-024, features:FUNC-025, features:FUNC-026, features:FUNC-027, features:FUNC-028, features:FUNC-029

验证：CHECK-105, CHECK-106, CHECK-127, CHECK-131, CHECK-128, CHECK-REFERENCE-RACE, CHECK-IMPLICIT-REFERENCE, CHECK-129, CHECK-137, CHECK-130, CHECK-123, CHECK-107, CHECK-108, CHECK-122, CHECK-109, CHECK-110, CHECK-124, CHECK-125, CHECK-133, CHECK-111, CHECK-120, CHECK-121, CHECK-146, CHECK-FIELD-LIFECYCLE

<a id="PLAN-FLOW-FOLLOWUP"></a>

### PLAN-FLOW-FOLLOWUP 本通配置、查选、导入核对、保存与读取

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| PLAN-FLOW-FOLLOWUP-STEP-1 | 平台 | 按本通阶段执行“固定本通表单和合法原业务上下文”；查询/导入按需，读取不表示再保存。 | [LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-2 | 客服或有权查看人员 | 按本通模式在统一弹窗查询并勾选车系，取消不改，确认才带回。 | [LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-3 | 客服或有权查看人员 | 按本通阶段执行“执行普通接口的通用单上游查询”；查询/导入按需，读取不表示再保存。 | [LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-4 | 客服或有权查看人员 | 按本通阶段执行“只读导入核对并明确带入车系”；查询/导入按需，读取不表示再保存。 | [LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-5 | 客服或有权查看人员 | 按本通阶段执行“按本通整版校验并保存结果”；查询/导入按需，读取不表示再保存。 | [LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-6 | 客服或有权查看人员 | 按本通阶段执行“按具体通次读取当时业务快照”；查询/导入按需，读取不表示再保存。 | [LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-FOLLOWUP-STEP-7 | 客服或有权查看人员 | 按本通阶段执行“沿原规则展示档案业务汇总及来源”；查询/导入按需，读取不表示再保存。 | [LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

来源条目：features:FUNC-030

验证：CHECK-133, CHECK-148, CHECK-150, CHECK-CALL-VERSION, CHECK-112, CHECK-113, CHECK-115, CHECK-132, CHECK-135, CHECK-137, CHECK-138, CHECK-118, CHECK-119, CHECK-124, CHECK-125, CHECK-126, CHECK-136, CHECK-OPTIONAL-CHAIN, CHECK-114, CHECK-117, CHECK-IMPORT-RACE, CHECK-120, CHECK-121, CHECK-DRAFT-RESULT, CHECK-HISTORY-ISOLATION

<a id="PLAN-FLOW-DELETE"></a>

### PLAN-FLOW-DELETE 三种删除入口分别完成各自结果，不要求串行执行

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| PLAN-FLOW-DELETE-STEP-1 | 超管或本租户专用条目管理员 | 按本对象的独立删除触发执行“确认删除未使用接口条目”，不是三个对象依次级联删除。 | [LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-DELETE-STEP-2 | 租户业务配置管理员 | 按本对象的独立删除触发执行“删除当前字段库定义并保留通话快照”，不是三个对象依次级联删除。 | [LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

| PLAN-FLOW-DELETE-STEP-3 | 租户业务配置管理员 | 按本对象的独立删除触发执行“逻辑删除分类并保留旧业务”，不是三个对象依次级联删除。 | [LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md) | 返回该局部声明的具体异常分支，保留原对象及输入；不得继续宣称本动作成功。 |

来源条目：features:FUNC-031, features:FUNC-032, features:FUNC-033

验证：CHECK-139, CHECK-140, CHECK-141, CHECK-142, CHECK-143, CHECK-144, CHECK-145, CHECK-146, CHECK-147, CHECK-148, CHECK-149, CHECK-150, CHECK-ARCHIVE-CLOSURE

<a id="PLAN-FLOW-PENDING"></a>

### PLAN-FLOW-PENDING 本人待联系名单查询

| 步骤 | 执行方 | 动作 | 局部说明 | 失败处理 |
| --- | --- | --- | --- | --- |

| PLAN-FLOW-PENDING-STEP-1 | 坐席 | 组合查询、浏览或重置本人待联系客户名单，再沿原联系流程操作。 | [LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md) | 非法条件保留输入和原结果，无权则拒绝；没有匹配时显示空态。 |

来源条目：features:FUNC-034

验证：CHECK-157, CHECK-158

## 共享状态规则

- 各管理操作独立触发、独立成功结果，不要求新增后依次编辑、启停和授权；仅同次保存内部的核对/提交为一个动作。
- 通话开始整版固定到话后完成，后台新配置从下一通生效；账号、对象与接口启停/授权实时校验。
- 查询完整成功/成功空集/异常/来源不可用不同；旧响应按通话/租户/绑定/条件/编辑版本隔离，异常不等于失配。
- 重复提交不得产生重复业务结果或重复归档；目标/引用版本变化需重新核对，不覆盖外部新写。
- 分类逻辑删除与字段/接口物理删除不同：保留旧业务及依赖闭包，原有引用不能被逻辑删分类悄悄释放。
- 字段库启停、分类引用的显示、取数接口启停是不同状态：字段/分类配置从后续通话使用，当前通话保开始版；接口启停与租户授权实时校验。可选查询条件只允许缺值时省参，不表示删除了配置依赖。
- 基线交互继承：沿v1.1.0的“账号登录→选择平台→选择租户”。账号验证后呈现AI外呼/云外呼；两平台均由用户明确选择租户，单租户和超管上次租户不跳过选择。选AI租户后整页进入指定AI页面，选云租户后才激活本地云工作台。
- 登录后顶部显示“切换 AI 外呼”。切换先检查全局未保存编辑、分类/字段/取数接口抽屉及嵌套父层草稿，再检查通话、振铃、话后、电话登录/操作/连接状态核对；有未完成内容时提示先处理并留在原处，不结束电话、不清输入、不提前释放坐席。空闲且无草稿时才沿原离开流程跳转。
- 平台/租户待选择阶段不激活云业务上下文；重新选择平台保留账号认证并清除本次平台选择。可恢复的选择阶段刷新后保持当前步骤，已有有效云会话仍沿云上下文恢复。无可用租户呈现空态并允许返回选择平台或账号，不能绕过成员和租户可用性检查。

## 数据归属

- 统一接口字典由超管全量维护及授权；ADMIN可维护本租户专用条目，不能修改共享/其他租户条目或跨租户授权。租户分类和字段仍由本租户有权人员维护，坐席仅选择和保存自己有权的本通业务结果。
- 原导入归既有导入流程，只读保留；本次填写经明确选择/确认产生新值，正式保存形成当通快照。
- 车系官方/媒体/状态由Mapping来源解释；当前编码与过滤仅已接受实施假定，研发联调核实，技术元数据不另让客服维护。
- 当前健康通话使用固定定义；历史使用当时快照或合法原业务归档，live改名/删分类不改原记录。

## 跨模块协作

工程模块划分与物理接口由开发补充；业务衔接以本页流程和局部说明为准。

## 局部说明索引

- [LOCAL-DICT-CREATE](local-logic/LOCAL-DICT-CREATE.md) 新增取数接口条目
- [LOCAL-DICT-EDIT](local-logic/LOCAL-DICT-EDIT.md) 编辑名称及未引用能力
- [LOCAL-DICT-ENABLE](local-logic/LOCAL-DICT-ENABLE.md) 启用接口条目
- [LOCAL-DICT-DISABLE](local-logic/LOCAL-DICT-DISABLE.md) 停用接口条目
- [LOCAL-TENANT-GRANT](local-logic/LOCAL-TENANT-GRANT.md) 开放租户使用范围
- [LOCAL-TENANT-REVOKE](local-logic/LOCAL-TENANT-REVOKE.md) 撤销租户使用授权
- [LOCAL-FIELD-SAVE](local-logic/LOCAL-FIELD-SAVE.md) 保存字段模式及多行手工映射
- [LOCAL-CLASS-FIELDS-SAVE](local-logic/LOCAL-CLASS-FIELDS-SAVE.md) 保存分类引用、显示顺序与必填
- [LOCAL-CALL-FORM](local-logic/LOCAL-CALL-FORM.md) 固定本通表单和合法原业务上下文
- [LOCAL-SERIES-QUERY](local-logic/LOCAL-SERIES-QUERY.md) 在弹窗查询并按字段模式选择车系
- [LOCAL-GENERIC-QUERY](local-logic/LOCAL-GENERIC-QUERY.md) 按完整手工映射查询下游接口
- [LOCAL-IMPORT-CONFIRM](local-logic/LOCAL-IMPORT-CONFIRM.md) 只读导入核对并明确带入车系
- [LOCAL-FOLLOWUP-SAVE](local-logic/LOCAL-FOLLOWUP-SAVE.md) 按本通模式保存跟进及两项处理结果
- [LOCAL-READ-CALL](local-logic/LOCAL-READ-CALL.md) 按具体通次读取当时业务快照
- [LOCAL-READ-CUSTOMER](local-logic/LOCAL-READ-CUSTOMER.md) 沿原规则展示档案业务汇总及来源
- [LOCAL-DICT-DELETE](local-logic/LOCAL-DICT-DELETE.md) 确认删除未使用接口条目
- [LOCAL-FIELD-DELETE](local-logic/LOCAL-FIELD-DELETE.md) 删除当前字段库定义并保留通话快照
- [LOCAL-CATEGORY-RETIRE](local-logic/LOCAL-CATEGORY-RETIRE.md) 逻辑删除分类并保留旧业务
- [LOCAL-FIELD-ENABLE](local-logic/LOCAL-FIELD-ENABLE.md) 启用当前字段定义
- [LOCAL-FIELD-DISABLE](local-logic/LOCAL-FIELD-DISABLE.md) 停用当前字段定义
- [LOCAL-PENDING-QUERY](local-logic/LOCAL-PENDING-QUERY.md) 按名称时间次数查询待联系客户

## 字段与完整性

[字段定义](field-specs.md) · [逐项覆盖核对](completeness-matrix.md)
