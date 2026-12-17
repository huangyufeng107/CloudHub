# UI-PAGE-007 业务分类与字段配置

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [保存接口车系及通用取数字段配置 · FUNC\-029](../features/FUNC-029.md)
- [删除自定义字段并保留通话快照 · FUNC\-032](../features/FUNC-032.md)
- [逻辑删除业务分类 · FUNC\-033](../features/FUNC-033.md)

## 产品与逻辑依据

源页面：PAGE-007

功能：FUNC-029, FUNC-032, FUNC-033

- [LOCAL-FIELD-SAVE](../local-logic/LOCAL-FIELD-SAVE.md)
- [LOCAL-CLASS-FIELDS-SAVE](../local-logic/LOCAL-CLASS-FIELDS-SAVE.md)
- [LOCAL-FIELD-DELETE](../local-logic/LOCAL-FIELD-DELETE.md)
- [LOCAL-CATEGORY-RETIRE](../local-logic/LOCAL-CATEGORY-RETIRE.md)
- [LOCAL-FIELD-ENABLE](../local-logic/LOCAL-FIELD-ENABLE.md)
- [LOCAL-FIELD-DISABLE](../local-logic/LOCAL-FIELD-DISABLE.md)

## 页面布局

- 业务分类、自定义字段、取数接口字典使用同款Tab，字典可见性与维护范围按超管/ADMIN分支。
- 保留原列表与右侧抽屉；字段先独立保存入库，业务分类再引用并另存。
- 字段“填写方式”包含接口单选/多选，映射区一个上游加多行两端手填及必需性；规则摘要、待完成项和错误位置连续可见。
- 字段列表统一状态和启停；分类/字段无独立查看引用，删除受阻才列当前引用和去修改入口。

## 组件

- [UI-TABS](../ui-spec.md#UI-TABS)
- [UI-TABLE](../ui-spec.md#UI-TABLE)
- [UI-INPUT](../ui-spec.md#UI-INPUT)
- [UI-SELECT](../ui-spec.md#UI-SELECT)
- [UI-CHECK](../ui-spec.md#UI-CHECK)
- [UI-DRAWER](../ui-spec.md#UI-DRAWER)
- [UI-CONFIRM](../ui-spec.md#UI-CONFIRM)
- [UI-FEEDBACK](../ui-spec.md#UI-FEEDBACK)
- [UI-DEPENDENCY](../ui-spec.md#UI-DEPENDENCY)
- [UI-READONLY](../ui-spec.md#UI-READONLY)
- [UI-FIELD-STATUS](../ui-spec.md#UI-FIELD-STATUS)

## 页面状态

- normal：按本租户维护分类/字段；接口字段方式明确单/多选，可选一个其他自定义字段并增删多行手填映射，普通来源提示填写value；分类另行设置顺序/显示/客服必填。

- loading：读取、授权源、引用核对或提交时局部进度，保留父子草稿、焦点和滚动；核对未完成不替换/删除。

- empty：空字段库/分类显示有权新增入口；明确空分类引用集合保留，不补默认；无可选来源提示先新建其他字段。

- error：行内定位第几行名称/重复入参/缺来源/成环；缺字典schema不算配置错误。保存失败保留父子草稿；删除受阻仅当前配置和去修改入口，不混历史编号。

- no_permission：仅本租户业务配置权限范围；失去资格停止提交，其他租户字段/分类不展示，来源授权仍实时。

## 交互与反馈

### UI-PAGE-007-ACTION-1

触发：有权管理员在自定义字段编辑器保存字段

行为：填写方式选择接口单选或多选，选可用条目；开启条件后从本租户其他自定义字段选一个来源，手填多行属性→参数及必需性。校验安全名称、唯一入参、无环及普通value，不要求字典schema；字段独立保存，分类另存，本通不变。

局部逻辑：LOCAL-FIELD-SAVE

测试：CHECK-109, CHECK-110, CHECK-124, CHECK-125, CHECK-133, CHECK-151, CHECK-153, CHECK-154, CHECK-156

### UI-PAGE-007-ACTION-2

触发：管理员在业务分类配置添加/移除、排序和保存字段引用

行为：添加/移除字段并分别设置顺序、显示及客服必填。任一查询映射必需时来源须加入并显示；全部可选不强补。分类最多一个意向车系字段，显式空引用可保存；新配置下一通使用。

局部逻辑：LOCAL-CLASS-FIELDS-SAVE

测试：CHECK-111, CHECK-120, CHECK-121, CHECK-133, CHECK-146, CHECK-151, CHECK-153, CHECK-154

### UI-PAGE-007-ACTION-3

触发：有本租户业务配置权限的人员删除字段定义

行为：点击删除；历史及完整快照不阻挡。当前配置引用阻挡时仅显示具体分类/字段，提供去修改入口，先核对上下文及引用；修改仍另行保存，不自动解除引用。

局部逻辑：LOCAL-FIELD-DELETE

测试：CHECK-143, CHECK-144, CHECK-145, CHECK-146, CHECK-REFERENCE-EDIT

### UI-PAGE-007-ACTION-4

触发：本租户有权管理员确认业务分类删除

行为：逻辑删除分类并保留旧业务：按对应局部步骤和分支反馈，原值及当前输入在取消/核对不通过时按规则保留。

局部逻辑：LOCAL-CATEGORY-RETIRE

测试：CHECK-147, CHECK-148, CHECK-149, CHECK-150, CHECK-ARCHIVE-CLOSURE

### UI-PAGE-007-FIELD-ENABLE

触发：有权管理员在字段列表点击已停用字段的启用

行为：按该局部完成启用当前字段定义；状态与按钮同步，类型/选项、接口授权及本通快照按各自规则。

局部逻辑：LOCAL-FIELD-ENABLE

测试：CHECK-FIELD-LIFECYCLE, CHECK-133, CHECK-AUTH

### UI-PAGE-007-FIELD-DISABLE

触发：有权管理员在字段列表点击已启用字段的停用

行为：按该局部完成停用当前字段定义；状态与按钮同步，类型/选项、接口授权及本通快照按各自规则。

局部逻辑：LOCAL-FIELD-DISABLE

测试：CHECK-FIELD-LIFECYCLE, CHECK-133, CHECK-AUTH

## 字段呈现

### [FIELD-CATEGORY-DEFINITION](../field-specs.md#FIELD-CATEGORY-DEFINITION) — 业务分类名称及导入业务编码名称

组件：UI-INPUT

辅助说明：维护已有分类名称与导入时业务编码名称，客服填写字段另行引用。

显示条件：业务分类新增/编辑抽屉。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：按既有分类表单两项必填。

校验时机：保存分类时核对名称/编码及当前目标版本；不影响当前通话开始版。

错误文案：请补齐有效业务分类名称及导入业务编码名称。

展示格式：沿原两个独立文本输入，不把整份分类定义做成JSON输入。

### [FIELD-DEFINITION-LABEL](../field-specs.md#FIELD-DEFINITION-LABEL) — 字段名称

组件：UI-INPUT

辅助说明：沿原字段名称约束，字段ID与名称分离。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：必填。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请填写有效字段名称。

展示格式：原名称控件；改名不改写历史。

### [FIELD-DEFINITION-TYPE](../field-specs.md#FIELD-DEFINITION-TYPE) — 填写方式

组件：UI-SELECT

辅助说明：包含接口取数（单选）和接口取数（多选）；同一选项决定接口模式。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：必选；接口必须明确single或multiple。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请选择有效填写方式。

展示格式：不另加重复模式控件；默认车系单选，管理员可改接口模式。

### [FIELD-DICTIONARY-REF](../field-specs.md#FIELD-DICTIONARY-REF) — 取数接口

组件：UI-SELECT

辅助说明：选已授权且启用的接口；共享可使用不表示可维护。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：接口方式必选。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请选择当前租户可用接口。

展示格式：显示业务名称，不显示内部地址/鉴权。

### [FIELD-USE-UPSTREAM](../field-specs.md#FIELD-USE-UPSTREAM) — 是否需要其他字段作为条件

组件：UI-SELECT

辅助说明：否不配置依赖；是选择一个其他字段并填写至少一行映射。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：明确是或否。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请明确是否使用其他字段。

展示格式：是/否标签，不由能力缺schema隐藏开关。

### [FIELD-UPSTREAM-ID](../field-specs.md#FIELD-UPSTREAM-ID) — 从哪个字段取条件

组件：UI-SELECT

辅助说明：列出本租户其他自定义字段，排除当前字段；普通和接口都可作为来源。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。停用来源不可新选。

必填提示：条件开启必选一个。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请选择有效的其他字段，不能自身或成环。

展示格式：显示字段名称及填写方式；不出现跨租户字段。

### [FIELD-PARAMETER-BINDINGS](../field-specs.md#FIELD-PARAMETER-BINDINGS) — 参数映射

组件：UI-DEPENDENCY

辅助说明：一个来源可添加多行；每行手填上游属性和下游参数，再设置必需/可选。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：开启至少一行完整映射。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请补齐对应行，上下游名须安全且入参不重复。

展示格式：有行序号、新增/移除操作；摘要说明条件含义及下一步，不合并为一个逗号字符串。

### [FIELD-UPSTREAM-PROPERTY](../field-specs.md#FIELD-UPSTREAM-PROPERTY) — 上游取值字段名

组件：UI-INPUT

辅助说明：接口记录按约定手填属性，如code；普通字段填写value表示当前值，多选逐项组成数组。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每个生效映射行必填。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请填写安全属性名；普通字段只能填写value。

展示格式：手动输入，1至64位安全标识；无属性下拉，不要求字典声明。

### [FIELD-DOWNSTREAM-PARAM](../field-specs.md#FIELD-DOWNSTREAM-PARAM) — 下游入参字段名

组件：UI-INPUT

辅助说明：填写下游实际接收的参数名；可与上游属性不同，每行入参名唯一。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每行必填。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请填写安全且不重复的入参名。

展示格式：手动输入，不与上游字段名合并，不强制字典入参声明。

### [FIELD-QUERY-REQUIRED](../field-specs.md#FIELD-QUERY-REQUIRED) — 此参数是否必需

组件：UI-SELECT

辅助说明：必需缺值不查询，可选空仅省此参；与分类客服必填独立。

显示条件：对应字段编辑抽屉；接口设置仅接口方式显示，条件来源及映射仅开启条件时显示。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每行明确必需/可选；新行默认可选。

校验时机：编辑时同步摘要，保存时重核权限/授权、完整配置、唯一入参和无环；错误定位具体行且保留父子草稿。

错误文案：请明确该参数是否必需。

展示格式：清晰两项选择，不按能力声明强制。

### [FIELD-DEPENDENCY-SUMMARY](../field-specs.md#FIELD-DEPENDENCY-SUMMARY) — 上游依赖

组件：UI-READONLY

辅助说明：只读显示无、必需/可选、来源名称和映射行数。

显示条件：字段列表及编辑规则摘要。

编辑条件：只读，从完整当前定义计算。

必填提示：无输入必填。

校验时机：任何配置变化后同步；保存校验失败仍保留摘要。

错误文案：条件不完整时列待完成项。

展示格式：不以摘要文字代替字段ID，多个映射不只展示第一行。

### [FIELD-DEFINITION-ENABLED](../field-specs.md#FIELD-DEFINITION-ENABLED) — 使用状态

组件：UI-FIELD-STATUS

辅助说明：全部字段统一启用/停用行操作；不等同分类显示或接口授权。

显示条件：字段列表及预览。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：状态明确。

校验时机：状态提交时重核当前配置，成功才更新。

错误文案：请先调整当前分类显示或必要依赖再停用。

展示格式：显示状态与相反操作；历史不阻止字段库删除。

### [FIELD-CLASS-FIELD-REFS](../field-specs.md#FIELD-CLASS-FIELD-REFS) — 客服填写字段

组件：UI-TABLE

辅助说明：从已保存字段库引用，移除预置也允许；另存分类才生效。

显示条件：分类编辑及预览。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：允许明确空集合。

校验时机：提交分类时校验必需来源显示及最多一个意向车系字段。

错误文案：请补齐当前分类中的必需来源字段。

展示格式：按实际引用顺序显示，不自动补回默认字段。

### [FIELD-CLASS-ORDER](../field-specs.md#FIELD-CLASS-ORDER) — 字段顺序

组件：UI-TABLE

辅助说明：按原上移/下移调整填写顺序。

显示条件：分类字段引用列表。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每引用有确定顺序。

校验时机：保存分类生效，失败保留顺序草稿。

错误文案：顺序未保存，请重试。

展示格式：沿原上移/下移；不新增输入物理序号。

### [FIELD-CLASS-VISIBLE](../field-specs.md#FIELD-CLASS-VISIBLE) — 显示此字段

组件：UI-CHECK

辅助说明：关闭后本分类不显示；任一必需查询依赖的来源需显示。

显示条件：分类每项引用。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每引用明确勾选。

校验时机：保存分类时校验依赖。

错误文案：必需来源须在分类显示。

展示格式：与客服必填分开，不因为隐藏选填来源自动添加。

### [FIELD-CLASS-REQUIRED](../field-specs.md#FIELD-CLASS-REQUIRED) — 客服必须填写

组件：UI-CHECK

辅助说明：按各字段单独设，接口单/多选都按当前模式至少一项有效。

显示条件：分类每项引用。

编辑条件：有本租户维护权时可编辑；当前通话不随本次配置提交改变。

必填提示：每引用明确勾选；选填允许空。

校验时机：按本通开始版在原保存时机校验。

错误文案：请补齐该字段有效值。

展示格式：查询条件必需不自动勾选此项。

### [FIELD-INTERFACE-SELECTION-MODE](../field-specs.md#FIELD-INTERFACE-SELECTION-MODE) — 填写方式中的单选/多选

组件：UI-SELECT

辅助说明：沿用同一字段规格，不另设重复输入。

显示条件：接口取数时并入填写方式的两个选项，不另建第二个模式控件

编辑条件：字段定义可编辑且当前身份有权时，随填写方式选择保存

必填提示：本呈现不增加业务必填，按原字段或本通定义。

校验时机：沿对应定义/查询/保存时点核对，读取历史不按新定义重验。

错误文案：非法输入沿定义定位并保留草稿；只读字段不提供编辑提交。

展示格式：显示接口取数（单选）或接口取数（多选），对应type=interface和selectionMode。

## 实施与验证

无

测试声明：CHECK-109, CHECK-110, CHECK-124, CHECK-125, CHECK-133, CHECK-108, CHECK-111, CHECK-134, CHECK-120, CHECK-121, CHECK-146, CHECK-143, CHECK-144, CHECK-145, CHECK-147, CHECK-148, CHECK-149, CHECK-150, CHECK-ARCHIVE-CLOSURE, CHECK-FIELD-LIFECYCLE, CHECK-REFERENCE-EDIT, CHECK-151, CHECK-153, CHECK-154, CHECK-156

来源：
- documentation/input/pages.json#PAGE-007
- docs/rules-appendix.json
