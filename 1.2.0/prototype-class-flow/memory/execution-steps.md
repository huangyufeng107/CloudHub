# v1.2.0正式冻结执行步骤

Baseline: `ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-c84782225797ba92`；全部步骤初态Planned。按冻结PAGE及页面结构入口确定承载；业务事实与版本ID保持，只做已授权接入/必要差异。

## 步骤 01：核对品牌租户、分类单模板及直接字段条件

### 需求来源
- FUNC: FUNC-11201 FUNC-11202 FUNC-11203 FUNC-11208 FUNC-11209 FUNC-11210 FUNC-11211 FUNC-11212 FUNC-11218 FUNC-11219 FUNC-11220
- PAGE/ACTION: PAGE-11201 PAGE-11202 PAGE-11205 PAGE-11206；ACTION-11201 ACTION-11202 ACTION-11203 ACTION-11209 ACTION-11210 ACTION-11211 ACTION-11220 ACTION-11212 ACTION-11213 ACTION-11221 ACTION-11222
- 场景/时序: SC-11201 SC-11202 SC-11207 SC-11208 SC-11215 SC-11216；SEQ-11201 SEQ-11202 SEQ-11207 SEQ-11208 SEQ-11215 SEQ-11216
- 字段事实: FLD-001 FLD-002 FLD-003 FLD-004 FLD-005 FLD-006 FLD-007 FLD-008 FLD-009 FLD-010 FLD-011 FLD-012 FLD-046 FLD-047 FLD-048 FLD-049 FLD-050 FLD-051 FLD-052 FLD-053 FLD-054 FLD-055 FLD-056 FLD-057 FLD-058 FLD-059 FLD-060 FLD-061 FLD-062 FLD-063 FLD-064 FLD-065（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11201 FLOW-11204

### 目标
当前实现符合新冻结的配置操作边界，无备用/标签来源指定；模板条件操作在原位置继续并保留草稿。

### 文件
- `js/components/brand-lead-store.js`
- `js/components/customer-business.js`
- `js/components/business-flow-store.js`
- `js/pages/brand-archives.js`
- `js/pages/business-categories.js`
- `js/pages/flow-configuration.js`
- `assets/css/flow-configuration.css`
- `mock/business-flow.js`

### 预期变更
- verify-only

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 依PAGE-11201/02/05/06及冻结页面结构，核超管登记/修改品牌的名称必填、稳定标识区分重名；租户创建同次品牌/总部或门店身份和可持续查询，门店编码保前导0、品牌内唯一；原品牌/身份绑定锁定与首次绑定规则不变。
- 按SEQ-11201/02/15先读有权上下文、确认后再重核版本与唯一总部；取消无写入、保存失败不留孤立记录；读取失败与真空态、明确成功与结果待核分开，不自动重提新办理。
- 按SEQ-11207/16，BASE基础及原字段/取数接口与ROUTE分开保存；分类未配模板可建，列表独立路由按钮仅关联一个精确版本并即时展示起点、职责、方式、实际后续路径/条件；BASE/ROUTE双版本冲突保草稿与旧引用。
- 按SEQ-11208核空白新建节点、显式起点、合法方向、可达结束、稳定edgeId与ALL/ANY；每rule.fieldId/optionIds直接来自该分类已显示启用多选字段，不猜首字段、不再提交tagFieldId。开启空条件或非法值不保存；关闭条件不增加执行门槛。
- 在1440/1920局部条件编辑核新增/删除、改变组合/类型/字段和关闭再开：抽屉、滚动容器、焦点、展开态和未改输入保留，仅不相容值按意图重置；失败仍可编辑，成功才形成版本。
- 独立模板详情只读完整精确版本、历史次级查看；删除核品牌资格/当前版本及分类当前与历史、实例/批次、待核引用，提交重核引用指纹；取消/失败不删除，未知只核同次。非线索跨租户现有限制不扩展。

### 验收
- 分类新建/编辑没有路由嵌合或标签指定；路由仅一个模板并显示所选精确版本节点说明；BASE变化破坏兼容时保引用、标需复核并阻止新输入。
- 空白节点、条件合法性、详情和受保护删除可观察；编辑不闪屏回顶，关闭/开启恢复mode/rules，未保存草稿不宣称已落地。

### 验证
- 先比对qa/single-template-working-verification.json、qa/direct-condition-fields-working-verification.json、qa/condition-scroll-working-verification.json及qa/formal-closeout-review.json所记源摘要/函数与当前实现，只有源和断言语义仍匹配部分可复用。
- 由prototype-verifier补本轮必要差异观察与1440/1920配置/异常入口，核DOM、可编辑状态、局部更新、console与资源；专项总数不代替每条正式映射。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- None

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

## 步骤 02：核对导入分配、人工办理与门店历史主旅程

### 需求来源
- FUNC: FUNC-11204 FUNC-11205 FUNC-11206 FUNC-11207 FUNC-11213 FUNC-11214 FUNC-11215 FUNC-11217
- PAGE/ACTION: PAGE-11203 PAGE-11204；ACTION-11218 ACTION-11204 ACTION-11214 ACTION-11215 ACTION-11205 ACTION-11206 ACTION-11207 ACTION-11208 ACTION-11219 ACTION-11216
- 场景/时序: SC-11203 SC-11204 SC-11205 SC-11206 SC-11209 SC-11210 SC-11211 SC-11213 SC-11214；SEQ-11203 SEQ-11204 SEQ-11205 SEQ-11206 SEQ-11209 SEQ-11210 SEQ-11211 SEQ-11213 SEQ-11214
- 字段事实: FLD-013 FLD-014 FLD-015 FLD-016 FLD-017 FLD-018 FLD-019 FLD-020 FLD-021 FLD-022 FLD-023 FLD-024 FLD-025 FLD-026 FLD-027 FLD-028 FLD-029 FLD-030 FLD-031 FLD-032 FLD-033 FLD-034 FLD-035 FLD-036 FLD-037 FLD-038 FLD-039 FLD-040 FLD-041 FLD-042 FLD-043 FLD-044 FLD-045（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11202 FLOW-11203 FLOW-11205 FLOW-11207

### 目标
统一工作区保导入/分配及批次详情到业务数据路径；当前办理、精确原段归档与历史裁剪符合冻结时序。

### 文件
- `js/components/business-flow-store.js`
- `js/components/customer-business.js`
- `js/pages/customer-tasks.js`
- `js/pages/business-flow.js`
- `mock/business-flow.js`
- `mock/data.js`

### 预期变更
- verify-only

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 按SEQ-11209/10/13/14先建立有权范围再读同一台账。线索及另一分类导入按品牌+分类+编码唯一，跨分类可同码；逐行成功/重复/失败/待核明确，重复不覆盖，存量仅原查询/处理。新记录固定BASE/逐字段定义、ROUTE、单模板精确版本与起点。
- 批次查询、导入、导入详情→业务数据→独立详情可持续定位；租户内分配仅合法坐席/任务不变owner，不因加入运行任务自动呼叫；无权/资源变化/过期提交无写入。
- 按SEQ-11203/11区分处理启动受理、执行结束、结果保存与节点推进：PROCESS启动不套出口条件；整条记录前段真实结束且已保存，换租户/新轮不豁免；仅整条无段才首段。每次一个段，人员主动启动AI/预外呼/人工，不并行、不自动接续。
- 执行异步event按真实远端唯一标识/稳定记录ID、原分类/模板节点、轮次及段归档；重复幂等、迟到不重归位。已结束未保存原人工段由原有权人补录，不改变新owner，不读取接收方后续字段。受理/挂机或整理态不冒充已保存；映射/结束/保存待核不启动下一段。
- 逐providedFieldIds独立保存：省略不变，显式[]仅清该字段，旧段/旧轮迟到不覆盖较新值。出口按当前owner本轮latestEndedCall和各rule.fieldId当前有效已保存值、独立版本/原段来源求三态；ALL/ANY遵守冻结三值逻辑，明确缺值不匹配、可靠性未知待核；多条MATCHED必须人选，不默认首条或历史任意命中。
- 按SEQ-11204/05/11提交重核所选edge/固定版本、record revision、owner/round/nodeRun与逐字段/call来源版本、原资格和执行结束且不再呼叫；实际转交不额外全局要求前段结果已保存，只有所引用条件须有可核值。过期/不符/待核留原节点与归属。
- 总部下发有意向按brand+intentionStoreCode唯一有效STORE只读锚定；原code/name均空则同记录总部待指派，仅当前HQ ADMIN同次选店转交；有名无可靠码/冲突/跨品牌/停用均待核不可任选。门店只能上交唯一有效HQ，再分发重核当前意向，不默认原店；成功原子切归属及新增轮次，保原意向和INTENTION/MANUAL来源，不自动起呼。
- 按SEQ-11206/13/14详情再次鉴权；当前接收方基本资料与历轮，转出方按事件与截止裁剪、不泄露下游当前字段/目标；再次收回按当前身份。超管监管不代处理，配置品牌共用不增加数据/录音/私有字典权限。未知响应先核同次，不自动重试或增轮。

### 验收
- 两类导入、批次定位、租户内分配/处理与媒体→HQ→店→HQ→店主旅程符合冻结分支，无记录复制、自动呼叫或门店互转。
- 处理/结果/推进分别反馈，目标/条件/执行或权限不满足则保原状态；原段补录和多字段保存不污染接收方，历史按截止裁剪。

### 验证
- 复用现有条件/意向/原段/批次/继承专项中精确同源、断言仍适用结果，逐映射标注证据；只补冻结差异、必要角色和跨页面主旅程，不重跑已证实未变范围。
- 由prototype-verifier观察导入与分配→详情、HQ/门店/监管权限、异常待指派及待核、条件三态、同次幂等与原段结果保存；仅Local Mock，不真实外呼或调用未证接口。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- step-01

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

## 步骤 03：核对既有导航、继承能力与桌面交付壳

### 需求来源
- FUNC: FUNC-11201 FUNC-11202 FUNC-11203 FUNC-11204 FUNC-11205 FUNC-11206 FUNC-11207 FUNC-11208 FUNC-11209 FUNC-11210 FUNC-11211 FUNC-11212 FUNC-11213 FUNC-11214 FUNC-11215 FUNC-11217 FUNC-11218 FUNC-11219 FUNC-11220
- PAGE/ACTION: PAGE-11201 PAGE-11202 PAGE-11203 PAGE-11204 PAGE-11205 PAGE-11206；ACTION-11201 ACTION-11202 ACTION-11203 ACTION-11209 ACTION-11218 ACTION-11204 ACTION-11214 ACTION-11215 ACTION-11205 ACTION-11206 ACTION-11207 ACTION-11208 ACTION-11219 ACTION-11216 ACTION-11210 ACTION-11211 ACTION-11220 ACTION-11212 ACTION-11213 ACTION-11221 ACTION-11222
- 场景/时序: SC-11201 SC-11202 SC-11203 SC-11204 SC-11205 SC-11206 SC-11207 SC-11208 SC-11209 SC-11210 SC-11211 SC-11213 SC-11214 SC-11215 SC-11216；SEQ-11201 SEQ-11202 SEQ-11203 SEQ-11204 SEQ-11205 SEQ-11206 SEQ-11207 SEQ-11208 SEQ-11209 SEQ-11210 SEQ-11211 SEQ-11213 SEQ-11214 SEQ-11215 SEQ-11216
- 字段事实: FLD-013 FLD-021 FLD-023 FLD-027 FLD-048 FLD-053 FLD-057（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11201 FLOW-11202 FLOW-11203 FLOW-11204 FLOW-11205 FLOW-11207

### 目标
保留统一业务管理导航、既有平台继承和桌面宽屏壳，以新基线查看标识正确展示当前正式接入。

### 文件
- `index.html`
- `config/nav.json`
- `js/nav.js`
- `js/review-view-cache.js`
- `js/delivery-nav.js`
- `mock/data.js`

### 预期变更
- verify-only；仅新基线查看标识与资源摘要需要时update

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 确认业务管理唯一一级菜单下保导入与分配、业务分类、流转模板；原分类元数据归东风日产，原字段和取数接口在分类内可达；不同角色菜单、直接访问、列表及详情资格一致，home/分类/模板不再落入初始化或无权错误。
- 按源内容和断言边界复用v1.1.1继承647项证据及实际UI，保一源多参数、0/false/数组与快照、单多选接口字段、本人字典权限、DCC既有结果和待联系筛选；这只是已授权本地Mock继承，不启DCC第二阶段，不升级前序正式基底状态。
- 1440/1920确认四交付视图同宿主切换、统一导航与主区高度变量；不重建壳、不引入页面滚动/横向溢出，不清用户Storage。必要时仅更新js/review-view-cache.js新查看标识及index资源摘要。

### 验收
- 新正式入口可打开当前配置及业务路径，旧菜单/租户资格和继承功能仍可达，桌面壳无裁切与重复导航。
- 无阻塞console或本地404；查看标识更新不改变实际业务或浏览器数据。

### 验证
- 复用qa/formal-closeout-review.json及reviews/upstream-sync-20261023中仍同源的继承/导航证据；必要路由与桌面屏幕补观察。
- 执行python3 scripts/sync_asset_versions.py --check并检查新标识/资源；若摘要更新则只同步资产版本后复核，不重造历史证据。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- step-01 step-02

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

## 步骤 04：发布新冻结业务流程与泳道图集

### 需求来源
- FUNC: FUNC-11201 FUNC-11202 FUNC-11203 FUNC-11204 FUNC-11205 FUNC-11206 FUNC-11207 FUNC-11208 FUNC-11209 FUNC-11210 FUNC-11211 FUNC-11212 FUNC-11213 FUNC-11214 FUNC-11215 FUNC-11217 FUNC-11218 FUNC-11219 FUNC-11220
- PAGE/ACTION: PAGE-11201 PAGE-11202 PAGE-11203 PAGE-11204 PAGE-11205 PAGE-11206；ACTION-11201 ACTION-11202 ACTION-11203 ACTION-11209 ACTION-11218 ACTION-11204 ACTION-11214 ACTION-11215 ACTION-11205 ACTION-11206 ACTION-11207 ACTION-11208 ACTION-11219 ACTION-11216 ACTION-11210 ACTION-11211 ACTION-11220 ACTION-11212 ACTION-11213 ACTION-11221 ACTION-11222
- 场景/时序: SC-11201 SC-11202 SC-11203 SC-11204 SC-11205 SC-11206 SC-11207 SC-11208 SC-11209 SC-11210 SC-11211 SC-11213 SC-11214 SC-11215 SC-11216；SEQ-11201 SEQ-11202 SEQ-11203 SEQ-11204 SEQ-11205 SEQ-11206 SEQ-11207 SEQ-11208 SEQ-11209 SEQ-11210 SEQ-11211 SEQ-11213 SEQ-11214 SEQ-11215 SEQ-11216
- 字段事实: FLD-011 FLD-018 FLD-026 FLD-033 FLD-039 FLD-047 FLD-053 FLD-054 FLD-064 FLD-065（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11201 FLOW-11202 FLOW-11203 FLOW-11204 FLOW-11205 FLOW-11207

### 目标
业务流程交付页只读呈现新c84782的6条FLOW与15个SC语义和完整分支。

### 文件
- `flowcharts/business-process.html`

### 预期变更
- update

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 执行python3 tools/import_analysis.py publish-diagrams .，只采用新只读entrypoints.business_scenario_atlas；发布命令也适配时序，时序结果由独立step-05承接验收，不手改上游几何。
- 核来源meta指向c84782、单模板/直接字段与滚动草稿事实以及全部活跃SC/FLOW；退役备用场景不出现在活跃目录。逐条比SC/冻结FLOW的角色、目标、人工确认、分支、异常/回流和权限，不以图存在当覆盖。
- 按FLOW-11201核品牌接入；FLOW-11202/03核意向锚定/同记录待指派/匹配异常、结束且不再呼叫及门店回总部；FLOW-11204核BASE与ROUTE分离、空白节点、单模板节点说明与逐字段兼容；FLOW-11205核导入/分配/三态/人工办理；FLOW-11207核统一查询/监管/历史截止。
- 保上游全宽阅读壳、折叠目录、宽图滚动、等比缩放和全屏，统一导航集成；不增加移动适配，不重新生成泳道/SVG布局。

### 验收
- 正式业务图入口来源新冻结且6FLOW/15SC全部可定位；节点、判断、异常/回流及角色与冻结语义一致。
- 宽屏阅读、目录/缩放/全屏和回原型导航正常，不残留活动备用流程或标签指定。

### 验证
- 官方publish-diagrams产物来源/语义属性与冻结HTML适配结果核对；以浏览器观察目录及业务节点/异常分支，不仅查标题或文件存在。
- 补必要桌面图集交互与console/资源检查；几何不得人工改造。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- step-03

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

## 步骤 05：独立核验并发布新冻结时序交互图集

### 需求来源
- FUNC: FUNC-11201 FUNC-11202 FUNC-11203 FUNC-11204 FUNC-11205 FUNC-11206 FUNC-11207 FUNC-11208 FUNC-11209 FUNC-11210 FUNC-11211 FUNC-11212 FUNC-11213 FUNC-11214 FUNC-11215 FUNC-11217 FUNC-11218 FUNC-11219 FUNC-11220
- PAGE/ACTION: PAGE-11201 PAGE-11202 PAGE-11203 PAGE-11204 PAGE-11205 PAGE-11206；ACTION-11201 ACTION-11202 ACTION-11203 ACTION-11209 ACTION-11218 ACTION-11204 ACTION-11214 ACTION-11215 ACTION-11205 ACTION-11206 ACTION-11207 ACTION-11208 ACTION-11219 ACTION-11216 ACTION-11210 ACTION-11211 ACTION-11220 ACTION-11212 ACTION-11213 ACTION-11221 ACTION-11222
- 场景/时序: SC-11201 SC-11202 SC-11203 SC-11204 SC-11205 SC-11206 SC-11207 SC-11208 SC-11209 SC-11210 SC-11211 SC-11213 SC-11214 SC-11215 SC-11216；SEQ-11201 SEQ-11202 SEQ-11203 SEQ-11204 SEQ-11205 SEQ-11206 SEQ-11207 SEQ-11208 SEQ-11209 SEQ-11210 SEQ-11211 SEQ-11213 SEQ-11214 SEQ-11215 SEQ-11216
- 字段事实: FLD-011 FLD-012 FLD-028 FLD-033 FLD-036 FLD-039 FLD-040 FLD-043 FLD-047 FLD-050 FLD-051 FLD-054 FLD-064 FLD-065（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11201 FLOW-11202 FLOW-11203 FLOW-11204 FLOW-11205 FLOW-11207

### 目标
时序交付页完整展现15个SEQ的参与者、消息顺序、同步/异步/回调及失败待核语义，与当前业务交互一致。

### 文件
- `flowcharts/sequence-interaction.html`

### 预期变更
- update；复用step-04同次官方发布结果

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 从新entrypoints.interaction_sequence_atlas核官方publish-diagrams同次结果；如缺失仅复用同一官方命令修复，不额外复制输入/打包，不手写时序SVG。核来源meta、15条活跃SEQ与对应SC。
- 配置SEQ-11201/02/07/08/15/16按先读上下文→人工确认→版本/权限重核→同次保存→明确结果与未知核对，各取消分支互斥；SEQ-11208另含局部编辑保滚动/草稿、只读详情及引用保护删除，不把所有消息视为一次必经。
- 办理SEQ-11203/11区分同步受理与异步event/回调、原段关联与结果保存；SEQ-11204/05转交先核目标和资格、再取得执行结束且不再呼叫证明，成功才同次归属/轮次；不发送未授权停止命令，不把受理或挂机当完成。
- 查询SEQ-11206/13/14区分列表与详情再次授权、当前/历史截止、真空/失败/待核；导入分配SEQ-11209/10不自动起呼，条件求值来源、重核与三态分支落实在对应页面观察。
- 本方内部api_id=null不虚构外部调用；API-11203/04/05保持partial，API-11206/07/08/09保持missing，超时/未知仅核同次实际状态，不假造自动重试/恢复/新回传。保宽屏阅读壳及导航。

### 验收
- 15SEQ可独立查看且参与方、消息顺序/条件及异步归档和未知分支与冻结一致；实际原型观察有相关约束映射。
- 时序来源新冻结、旧备用时序不列活动，图集只读适配、宽屏导航/目录/缩放/全屏正常。

### 验证
- 比较官方适配产物与冻结时序meta、语义data及目录15项；通过可视图与节点消息抽检上述取消、失败、待核、回调和重核分支。
- 现有API缺证与Mock边界逐项核对，不为通过图页验收升级接口状态；资源和console无阻塞。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- step-04

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

## 步骤 06：同步关联系统边界及页面结构入口

### 需求来源
- FUNC: FUNC-11201 FUNC-11202 FUNC-11203 FUNC-11204 FUNC-11205 FUNC-11206 FUNC-11207 FUNC-11208 FUNC-11209 FUNC-11210 FUNC-11211 FUNC-11212 FUNC-11213 FUNC-11214 FUNC-11215 FUNC-11217 FUNC-11218 FUNC-11219 FUNC-11220
- PAGE/ACTION: PAGE-11201 PAGE-11202 PAGE-11203 PAGE-11204 PAGE-11205 PAGE-11206；ACTION-11201 ACTION-11202 ACTION-11203 ACTION-11209 ACTION-11218 ACTION-11204 ACTION-11214 ACTION-11215 ACTION-11205 ACTION-11206 ACTION-11207 ACTION-11208 ACTION-11219 ACTION-11216 ACTION-11210 ACTION-11211 ACTION-11220 ACTION-11212 ACTION-11213 ACTION-11221 ACTION-11222
- 场景/时序: SC-11201 SC-11202 SC-11203 SC-11204 SC-11205 SC-11206 SC-11207 SC-11208 SC-11209 SC-11210 SC-11211 SC-11213 SC-11214 SC-11215 SC-11216；SEQ-11201 SEQ-11202 SEQ-11203 SEQ-11204 SEQ-11205 SEQ-11206 SEQ-11207 SEQ-11208 SEQ-11209 SEQ-11210 SEQ-11211 SEQ-11213 SEQ-11214 SEQ-11215 SEQ-11216
- 字段事实: FLD-033 FLD-047 FLD-053 FLD-054 FLD-064（memory/field-map.md；按各字段中文名、格式、枚举与空值规则核对，不补造远端合同）
- 流程: FLOW-11201 FLOW-11202 FLOW-11203 FLOW-11204 FLOW-11205 FLOW-11207

### 目标
关联系统页与新冻结单模板/逐字段条件事实一致，并可直接阅读新冻结页面结构规划。

### 文件
- `related-systems/index.html`

### 预期变更
- update

### 输入
- memory/project-startup-plan.md、memory/project.md、memory/business-rules.md、memory/feature-list.md、memory/source-materials.md、memory/field-map.md、memory/open-items.md、memory/project-structure.md、docs/decisions.md。
- memory/requirement-analysis-baseline.json定位新只读entrypoints，按本步SC/SEQ/PAGE/FUNC读取冻结明细及页面结构，不使用旧包事实覆盖新包。

### 工作
- 只修当前三处陈旧措辞：外部回传不再写切备用；云呼叫标签条件改按每条rule.fieldId直接引用分类已有已显示启用多选字段的独立当前保存值；API-11212不再称主动备用切换。保原系统职责和回传范围。
- 增加指向新只读page_structure_atlas的正确相对入口，解释其6页/21ACTION为冻结规划，仅阅读，不复制第二套结构图或从结构图反推功能。
- 核外部业务入站由本方提供，AI/云呼叫仅既有执行；API-11201/02/10/11/12仍内部not_required，3partial/4missing及已接受研发联调/发布前验证安排保持；本地Mock不代表生产验证。统一导航可返原型/业务/时序。

### 验收
- 三处旧措辞清理且没有备用/标签指定活动含义；单模板及直接字段条件边界与当前原型一致。
- 页面结构入口直达新冻结c84782内容，旧输入历史不改；12接口责任/状态不升格，不新增功能或真实调用。

### 验证
- DOM检查旧措辞、新结构入口相对URL、系统职责与12接口状态，点击结构图核6页/21ACTION与新来源；检查统一导航、资源与console。
- 由prototype-verifier据当前内容独立给结论；复用旧状态来源，不把工具维护测试纳入业务功能或本步骤验收。
- Browser Evidence Tool: `playwright-cli when needed`；Support Skill: `verification-before-completion`；失败定位用 `systematic-debugging`。

### 验证技能
- prototype-verifier

### 依赖
- step-05

### 失败处理
- 先标明未通过与具体源/状态，保现有数据和证据。展示/适配问题仅在本步已列业务文件纠正后补必要验证；业务事实/字段/接口契约缺口回需求分析Loop，不静默扩范围或假定生产能力。不推进阶段、不修改控制工具或工作流状态。

