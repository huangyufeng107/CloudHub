# v1.1.1 产品规格交付·2026-10-23开发评审更新 — 完整检查报告

**READY_FOR_ENGINEERING_DESIGN — 产品可交接，工程设计需补齐**

[返回阅读入口](README.md) · [按功能阅读](features/README.md)

本次选择 `product` 阶段；下面先保留该阶段返回的完整诊断，再列出两阶段明细。两阶段门禁独立展示，工程缺口不自动否定产品交接。

检查错误：0 条；提醒：3 条。本报告为核对用明细，不要求从头顺序阅读。

## 检查类别

| 检查代码 | 条数 |
| --- | --- |

## 全部错误

无确定性检查阻塞。

## 全部提醒

- `evidence.semantic_review` plan：Source references establish provenance only; a reviewer must assess whether evidence supports each disposition and acceptance resolution.

- `logic.semantic_review` plan.logic：Inventory coverage and references do not prove prose correctness, runtime behavior, field semantics, or external API capabilities; review evidence and execute the specified tests during development.

- `ui.semantic_review` plan.ui：References do not prove visual consistency, accessibility, state completeness or usability. Review UI against product fields and logic; run UI tests during implementation.

<a id="product-gate"></a>

## 产品规格阶段

确定性检查：通过；错误 0 条；提醒 3 条。

语义复核：current

### 全部错误

本阶段无确定性检查阻塞。

### 全部提醒

- `evidence.semantic_review` plan：Source references establish provenance only; a reviewer must assess whether evidence supports each disposition and acceptance resolution.

- `logic.semantic_review` plan.logic：Inventory coverage and references do not prove prose correctness, runtime behavior, field semantics, or external API capabilities; review evidence and execute the specified tests during development.

- `ui.semantic_review` plan.ui：References do not prove visual consistency, accessibility, state completeness or usability. Review UI against product fields and logic; run UI tests during implementation.

<a id="development-gate"></a>

## 工程与实施阶段

确定性检查：未通过；错误 1258 条；提醒 3 条。

语义复核：尚未记录语义评审

### 全部错误

- `repository.root` repository.root：Provide an explicit target repository directory; a new project may use an existing empty directory.

- `required.text` engineering.architecture：Provide a concrete nonempty statement.

- `required` engineering.stack：At least one concrete entry is required.

- `required` engineering.coding_rules：At least one concrete entry is required.

- `required` engineering.test_strategy：At least one concrete entry is required.

- `required` engineering.constraints：At least one concrete entry is required.

- `required` engineering.modules：At least one entry is required.

- `required` plan.technical_design.modules：At least one entry is required.

- `coverage.design` plan.technical_design.modules：Features lack a design module: FUNC-023, FUNC-024, FUNC-025, FUNC-026, FUNC-027, FUNC-028, FUNC-029, FUNC-030, FUNC-031, FUNC-032, FUNC-033, FUNC-034

- `required` plan.technical_design.data_changes：At least one concrete entry is required.

- `required` plan.technical_design.permissions：At least one concrete entry is required.

- `required` plan.technical_design.failure_handling：At least one concrete entry is required.

- `required` plan.technical_design.nonfunctional：At least one concrete entry is required.

- `required` plan.tasks：At least one entry is required.

- `coverage.features` plan.tasks：Missing coverage: FUNC-023, FUNC-024, FUNC-025, FUNC-026, FUNC-027, FUNC-028, FUNC-029, FUNC-030, FUNC-031, FUNC-032, FUNC-033, FUNC-034

- `coverage.acceptance` plan.tasks：Missing coverage: AC-105, AC-106, AC-107, AC-108, AC-109, AC-110, AC-111, AC-112, AC-113, AC-114, AC-115, AC-116, AC-117, AC-118, AC-119, AC-120, AC-121, AC-122, AC-123, AC-124, AC-125, AC-126, AC-127, AC-128, AC-129, AC-130, AC-131, AC-132, AC-133, AC-134, AC-135, AC-136, AC-137, AC-138, AC-139, AC-140, AC-141, AC-142, AC-143, AC-144, AC-145, AC-146, AC-147, AC-148, AC-149, AC-150, AC-151, AC-152, AC-153, AC-154, AC-155, AC-156, AC-157, AC-158

- `coverage.tests` plan.tasks.tests：Missing coverage: AC-105, AC-106, AC-107, AC-108, AC-109, AC-110, AC-111, AC-112, AC-113, AC-114, AC-115, AC-116, AC-117, AC-118, AC-119, AC-120, AC-121, AC-122, AC-123, AC-124, AC-125, AC-126, AC-127, AC-128, AC-129, AC-130, AC-131, AC-132, AC-133, AC-134, AC-135, AC-136, AC-137, AC-138, AC-139, AC-140, AC-141, AC-142, AC-143, AC-144, AC-145, AC-146, AC-147, AC-148, AC-149, AC-150, AC-151, AC-152, AC-153, AC-154, AC-155, AC-156, AC-157, AC-158

- `question.blocking` plan.open_questions[0]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[1]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[2]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[3]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[4]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[5]：Resolve blocking questions owned by this stage before export.

- `question.blocking` plan.open_questions[6]：Resolve blocking questions owned by this stage before export.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-105]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-106]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-107]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-108]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-109]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-110]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-111]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-112]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-113]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-114]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-115]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-116]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-117]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-118]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-119]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-120]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-121]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-122]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-123]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-124]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-125]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-126]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-127]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-128]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-129]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-130]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-131]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-132]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-133]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-134]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-135]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-136]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-137]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-138]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-139]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-140]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-141]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-142]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-143]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-144]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-145]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-146]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-147]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-148]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-149]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-150]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-AUTH]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-CALL-VERSION]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-REFERENCE-RACE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-IMPLICIT-REFERENCE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-OPTIONAL-CHAIN]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-QUERY-RACE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-IMPORT-RACE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-EMPTY-CATALOG]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-HISTORY-ISOLATION]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-DRAFT-RESULT]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-UNCONNECTED]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-ARCHIVE-CLOSURE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-FIELD-LIFECYCLE]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-REFERENCE-EDIT]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-156]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-151]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-153]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-154]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-152]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-155]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-157]：Each product scenario needs a task test with the same ID.

- `acceptance_check.unimplemented` plan.acceptance_checks[CHECK-158]：Each product scenario needs a task test with the same ID.

- `logic.local.module` plan.logic.locals[LOCAL-DICT-CREATE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-DICT-EDIT].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-DICT-ENABLE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-DICT-DISABLE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-TENANT-GRANT].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-TENANT-REVOKE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-FIELD-SAVE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-CALL-FORM].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-SERIES-QUERY].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-GENERIC-QUERY].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-IMPORT-CONFIRM].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-READ-CALL].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-READ-CUSTOMER].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-DICT-DELETE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-FIELD-DELETE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-CATEGORY-RETIRE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-FIELD-ENABLE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-FIELD-DISABLE].module：Local logic must name an engineering module.

- `logic.local.module` plan.logic.locals[LOCAL-PENDING-QUERY].module：Local logic must name an engineering module.

- `logic.required.text` plan.logic.fields[FIELD-DICT-ID].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DICT-ID].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DICT-ID].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DICT-NAME].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DICT-NAME].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DICT-NAME].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CAPABILITY].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CAPABILITY].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CAPABILITY].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-TENANT-GRANTS].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-TENANT-GRANTS].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-TENANT-GRANTS].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DICT-ENABLED].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DICT-ENABLED].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DICT-ENABLED].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-ID].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-ID].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEFINITION-ID].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-LABEL].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-LABEL].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEFINITION-LABEL].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-TYPE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-TYPE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEFINITION-TYPE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DICTIONARY-REF].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DICTIONARY-REF].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DICTIONARY-REF].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-USE-UPSTREAM].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-USE-UPSTREAM].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-USE-UPSTREAM].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-UPSTREAM-ID].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-UPSTREAM-ID].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-UPSTREAM-ID].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-UPSTREAM-PROPERTY].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-UPSTREAM-PROPERTY].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-UPSTREAM-PROPERTY].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DOWNSTREAM-PARAM].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DOWNSTREAM-PARAM].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DOWNSTREAM-PARAM].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-QUERY-REQUIRED].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-QUERY-REQUIRED].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-QUERY-REQUIRED].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEPENDENCY-SUMMARY].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEPENDENCY-SUMMARY].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEPENDENCY-SUMMARY].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEFINITION].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-REQUIRED].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-REQUIRED].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CLASS-REQUIRED].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-VISIBLE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-VISIBLE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CLASS-VISIBLE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-ORDER].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-ORDER].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CLASS-ORDER].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-FIELD-REFS].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CLASS-FIELD-REFS].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CLASS-FIELD-REFS].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CATEGORY-DEFINITION].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CATEGORY-DEFINITION].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CATEGORY-DEFINITION].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CATEGORY-ARCHIVE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CATEGORY-ARCHIVE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CATEGORY-ARCHIVE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CALL-CONTEXT].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CALL-CONTEXT].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CALL-CONTEXT].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-CALL-VERSION].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-CALL-VERSION].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-CALL-VERSION].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-OFFICIAL-SERIES-ID].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-OFFICIAL-SERIES-ID].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-OFFICIAL-SERIES-ID].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-CODE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-CODE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SERIES-CODE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-NAME].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-NAME].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SERIES-NAME].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-MEDIA-ID].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-MEDIA-ID].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SERIES-MEDIA-ID].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-SOURCE-STATE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-SOURCE-STATE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SERIES-SOURCE-STATE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-SELECTION].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SERIES-SELECTION].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SERIES-SELECTION].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-MAPPING-MEDIA-FILTER].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-MAPPING-MEDIA-FILTER].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-MAPPING-MEDIA-FILTER].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-MAPPING-STATE-FILTER].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-MAPPING-STATE-FILTER].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-MAPPING-STATE-FILTER].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PLANNED-STORE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PLANNED-STORE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PLANNED-STORE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-IMPORTED-INTENTION].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-IMPORTED-INTENTION].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-IMPORTED-INTENTION].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-OTHER-BUSINESS-VALUES].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-OTHER-BUSINESS-VALUES].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-OTHER-BUSINESS-VALUES].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-SAVED-BUSINESS-SNAPSHOT].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-SAVED-BUSINESS-SNAPSHOT].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-SAVED-BUSINESS-SNAPSHOT].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-ENABLED].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-DEFINITION-ENABLED].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-DEFINITION-ENABLED].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-INTERFACE-SELECTION-MODE].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-INTERFACE-SELECTION-MODE].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-INTERFACE-SELECTION-MODE].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PARAMETER-BINDINGS].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PARAMETER-BINDINGS].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PARAMETER-BINDINGS].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-HANDLING-RESULT].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-HANDLING-RESULT].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-HANDLING-RESULT].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-CUSTOMER-NAME].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-CUSTOMER-NAME].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-CUSTOMER-NAME].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-FROM].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-FROM].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-FOLLOWUP-FROM].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-TO].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-TO].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-FOLLOWUP-TO].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MIN].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MIN].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MIN].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MAX].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MAX].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-FOLLOWUP-MAX].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-COUNT].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-FOLLOWUP-COUNT].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-FOLLOWUP-COUNT].interfaces：Expected an array of objects.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-LAST-FOLLOWUP-AT].interface_note：Provide an explicit nonempty statement.

- `logic.required.text` plan.logic.fields[FIELD-PENDING-LAST-FOLLOWUP-AT].persistence.mapping：Provide an explicit nonempty statement.

- `logic.type.array` plan.logic.fields[FIELD-PENDING-LAST-FOLLOWUP-AT].interfaces：Expected an array of objects.

- `logic.unit.unowned` plan.logic.units[BR-023].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-023].test_refs：Unknown task test: CHECK-106

- `logic.test.unknown` plan.logic.units[BR-023].test_refs：Unknown task test: CHECK-105

- `logic.test.unknown` plan.logic.units[BR-023].test_refs：Unknown task test: CHECK-156

- `logic.unit.unowned` plan.logic.units[BR-024].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-024].test_refs：Unknown task test: CHECK-122

- `logic.test.unknown` plan.logic.units[BR-024].test_refs：Unknown task test: CHECK-108

- `logic.unit.unowned` plan.logic.units[BR-025].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-025].test_refs：Unknown task test: CHECK-122

- `logic.test.unknown` plan.logic.units[BR-025].test_refs：Unknown task test: CHECK-123

- `logic.unit.unowned` plan.logic.units[BR-026].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-026].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[BR-026].test_refs：Unknown task test: CHECK-151

- `logic.unit.unowned` plan.logic.units[BR-027].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-027].test_refs：Unknown task test: CHECK-UNCONNECTED

- `logic.test.unknown` plan.logic.units[BR-027].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[BR-027].test_refs：Unknown task test: CHECK-120

- `logic.unit.unowned` plan.logic.units[BR-028].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-028].test_refs：Unknown task test: CHECK-117

- `logic.test.unknown` plan.logic.units[BR-028].test_refs：Unknown task test: CHECK-116

- `logic.unit.unowned` plan.logic.units[BR-029].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-029].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[BR-029].test_refs：Unknown task test: CHECK-112

- `logic.unit.unowned` plan.logic.units[BR-030].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-030].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[BR-030].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[BR-030].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[BR-030].test_refs：Unknown task test: CHECK-153

- `logic.unit.unowned` plan.logic.units[BR-031].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-031].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[BR-031].test_refs：Unknown task test: CHECK-118

- `logic.unit.unowned` plan.logic.units[BR-032].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-032].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[BR-032].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.units[BR-032].test_refs：Unknown task test: CHECK-151

- `logic.unit.unowned` plan.logic.units[BR-033].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-033].test_refs：Unknown task test: CHECK-QUERY-RACE

- `logic.test.unknown` plan.logic.units[BR-033].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[BR-033].test_refs：Unknown task test: CHECK-135

- `logic.unit.unowned` plan.logic.units[BR-034].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-034].test_refs：Unknown task test: CHECK-128

- `logic.test.unknown` plan.logic.units[BR-034].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[BR-034].test_refs：Unknown task test: CHECK-105

- `logic.unit.unowned` plan.logic.units[BR-035].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-035].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[BR-035].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[BR-035].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[BR-035].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[BR-035].test_refs：Unknown task test: CHECK-110

- `logic.unit.unowned` plan.logic.units[BR-036].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-036].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[BR-036].test_refs：Unknown task test: CHECK-123

- `logic.unit.unowned` plan.logic.units[BR-037].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-037].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[BR-037].test_refs：Unknown task test: CHECK-151

- `logic.unit.unowned` plan.logic.units[BR-038].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-038].test_refs：Unknown task test: CHECK-113

- `logic.unit.unowned` plan.logic.units[BR-039].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-039].test_refs：Unknown task test: CHECK-145

- `logic.test.unknown` plan.logic.units[BR-039].test_refs：Unknown task test: CHECK-140

- `logic.unit.unowned` plan.logic.units[BR-040].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-040].test_refs：Unknown task test: CHECK-145

- `logic.test.unknown` plan.logic.units[BR-040].test_refs：Unknown task test: CHECK-146

- `logic.test.unknown` plan.logic.units[BR-040].test_refs：Unknown task test: CHECK-141

- `logic.test.unknown` plan.logic.units[BR-040].test_refs：Unknown task test: CHECK-142

- `logic.unit.unowned` plan.logic.units[BR-041].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-041].test_refs：Unknown task test: CHECK-106

- `logic.test.unknown` plan.logic.units[BR-041].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[BR-041].test_refs：Unknown task test: CHECK-139

- `logic.unit.unowned` plan.logic.units[BR-042].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-042].test_refs：Unknown task test: CHECK-147

- `logic.test.unknown` plan.logic.units[BR-042].test_refs：Unknown task test: CHECK-149

- `logic.test.unknown` plan.logic.units[BR-042].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[BR-042].test_refs：Unknown task test: CHECK-150

- `logic.unit.unowned` plan.logic.units[BR-043].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-043].test_refs：Unknown task test: CHECK-152

- `logic.test.unknown` plan.logic.units[BR-043].test_refs：Unknown task test: CHECK-155

- `logic.unit.unowned` plan.logic.units[BR-044].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[BR-044].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[BR-044].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-128

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-129

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-123

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-130

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-146

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-122

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-IMPLICIT-REFERENCE

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-108

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-107

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-105

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-106

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-127

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-CONFIG].test_refs：Unknown task test: CHECK-REFERENCE-RACE

- `logic.unit.unowned` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-132

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-136

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-126

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-135

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-IMPORT-RACE

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-118

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-117

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-HISTORY-ISOLATION

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-OPTIONAL-CHAIN

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-FOLLOWUP].test_refs：Unknown task test: CHECK-112

- `logic.unit.unowned` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-147

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-143

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-146

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-142

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-144

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-ARCHIVE-CLOSURE

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-149

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-139

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-141

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-145

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-DELETE].test_refs：Unknown task test: CHECK-140

- `logic.unit.unowned` plan.logic.units[PLAN-FLOW-PENDING].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-PENDING].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[PLAN-FLOW-PENDING].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Unknown task test: CHECK-106

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Unknown task test: CHECK-127

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-CREATE].test_refs：Unknown task test: CHECK-105

- `logic.unit.unowned` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Unknown task test: CHECK-IMPLICIT-REFERENCE

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Unknown task test: CHECK-REFERENCE-RACE

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-EDIT].test_refs：Unknown task test: CHECK-128

- `logic.unit.unowned` plan.logic.units[LOCAL-DICT-ENABLE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-ENABLE].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-ENABLE].test_refs：Unknown task test: CHECK-129

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-ENABLE].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-ENABLE].test_refs：Unknown task test: CHECK-131

- `logic.unit.unowned` plan.logic.units[LOCAL-DICT-DISABLE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DISABLE].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DISABLE].test_refs：Unknown task test: CHECK-130

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DISABLE].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DISABLE].test_refs：Unknown task test: CHECK-123

- `logic.unit.unowned` plan.logic.units[LOCAL-TENANT-GRANT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-GRANT].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-GRANT].test_refs：Unknown task test: CHECK-107

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-GRANT].test_refs：Unknown task test: CHECK-108

- `logic.unit.unowned` plan.logic.units[LOCAL-TENANT-REVOKE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-REVOKE].test_refs：Unknown task test: CHECK-122

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-REVOKE].test_refs：Unknown task test: CHECK-107

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-REVOKE].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[LOCAL-TENANT-REVOKE].test_refs：Unknown task test: CHECK-123

- `logic.unit.unowned` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-108

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-SAVE].test_refs：Unknown task test: CHECK-134

- `logic.unit.unowned` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-134

- `logic.test.unknown` plan.logic.units[LOCAL-CLASS-FIELDS-SAVE].test_refs：Unknown task test: CHECK-146

- `logic.unit.unowned` plan.logic.units[LOCAL-CALL-FORM].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-CALL-FORM].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[LOCAL-CALL-FORM].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.units[LOCAL-CALL-FORM].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-CALL-FORM].test_refs：Unknown task test: CHECK-150

- `logic.unit.unowned` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-132

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-152

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-135

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-123

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[LOCAL-SERIES-QUERY].test_refs：Unknown task test: CHECK-112

- `logic.unit.unowned` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-135

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-136

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-OPTIONAL-CHAIN

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-118

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-134

- `logic.test.unknown` plan.logic.units[LOCAL-GENERIC-QUERY].test_refs：Unknown task test: CHECK-126

- `logic.unit.unowned` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Unknown task test: CHECK-IMPORT-RACE

- `logic.test.unknown` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Unknown task test: CHECK-117

- `logic.test.unknown` plan.logic.units[LOCAL-IMPORT-CONFIRM].test_refs：Unknown task test: CHECK-116

- `logic.unit.unowned` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-132

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-135

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-123

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-116

- `logic.test.unknown` plan.logic.units[LOCAL-FOLLOWUP-SAVE].test_refs：Unknown task test: CHECK-155

- `logic.unit.unowned` plan.logic.units[LOCAL-READ-CALL].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CALL].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CALL].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CALL].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CALL].test_refs：Unknown task test: CHECK-116

- `logic.unit.unowned` plan.logic.units[LOCAL-READ-CUSTOMER].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CUSTOMER].test_refs：Unknown task test: CHECK-HISTORY-ISOLATION

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CUSTOMER].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CUSTOMER].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[LOCAL-READ-CUSTOMER].test_refs：Unknown task test: CHECK-150

- `logic.unit.unowned` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Unknown task test: CHECK-142

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Unknown task test: CHECK-139

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Unknown task test: CHECK-141

- `logic.test.unknown` plan.logic.units[LOCAL-DICT-DELETE].test_refs：Unknown task test: CHECK-140

- `logic.unit.unowned` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Unknown task test: CHECK-143

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Unknown task test: CHECK-144

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Unknown task test: CHECK-REFERENCE-EDIT

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Unknown task test: CHECK-145

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DELETE].test_refs：Unknown task test: CHECK-146

- `logic.unit.unowned` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Unknown task test: CHECK-147

- `logic.test.unknown` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Unknown task test: CHECK-ARCHIVE-CLOSURE

- `logic.test.unknown` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Unknown task test: CHECK-149

- `logic.test.unknown` plan.logic.units[LOCAL-CATEGORY-RETIRE].test_refs：Unknown task test: CHECK-148

- `logic.unit.unowned` plan.logic.units[LOCAL-FIELD-ENABLE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-ENABLE].test_refs：Unknown task test: CHECK-AUTH

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-ENABLE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-ENABLE].test_refs：Unknown task test: CHECK-FIELD-LIFECYCLE

- `logic.unit.unowned` plan.logic.units[LOCAL-FIELD-DISABLE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DISABLE].test_refs：Unknown task test: CHECK-AUTH

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DISABLE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[LOCAL-FIELD-DISABLE].test_refs：Unknown task test: CHECK-FIELD-LIFECYCLE

- `logic.unit.unowned` plan.logic.units[LOCAL-PENDING-QUERY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[LOCAL-PENDING-QUERY].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[LOCAL-PENDING-QUERY].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-DICT-ID].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ID].test_refs：Unknown task test: CHECK-127

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ID].test_refs：Unknown task test: CHECK-128

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ID].test_refs：Unknown task test: CHECK-105

- `logic.unit.unowned` plan.logic.units[FIELD-DICT-NAME].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DICT-NAME].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[FIELD-DICT-NAME].test_refs：Unknown task test: CHECK-127

- `logic.test.unknown` plan.logic.units[FIELD-DICT-NAME].test_refs：Unknown task test: CHECK-AUTH

- `logic.test.unknown` plan.logic.units[FIELD-DICT-NAME].test_refs：Unknown task test: CHECK-128

- `logic.test.unknown` plan.logic.units[FIELD-DICT-NAME].test_refs：Unknown task test: CHECK-105

- `logic.unit.unowned` plan.logic.units[FIELD-CAPABILITY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CAPABILITY].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[FIELD-CAPABILITY].test_refs：Unknown task test: CHECK-IMPLICIT-REFERENCE

- `logic.test.unknown` plan.logic.units[FIELD-CAPABILITY].test_refs：Unknown task test: CHECK-REFERENCE-RACE

- `logic.test.unknown` plan.logic.units[FIELD-CAPABILITY].test_refs：Unknown task test: CHECK-128

- `logic.test.unknown` plan.logic.units[FIELD-CAPABILITY].test_refs：Unknown task test: CHECK-105

- `logic.unit.unowned` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Unknown task test: CHECK-123

- `logic.test.unknown` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Unknown task test: CHECK-122

- `logic.test.unknown` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Unknown task test: CHECK-108

- `logic.test.unknown` plan.logic.units[FIELD-TENANT-GRANTS].test_refs：Unknown task test: CHECK-107

- `logic.unit.unowned` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Unknown task test: CHECK-131

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Unknown task test: CHECK-130

- `logic.test.unknown` plan.logic.units[FIELD-DICT-ENABLED].test_refs：Unknown task test: CHECK-129

- `logic.unit.unowned` plan.logic.units[FIELD-DEFINITION-ID].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ID].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ID].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ID].test_refs：Unknown task test: CHECK-146

- `logic.unit.unowned` plan.logic.units[FIELD-DEFINITION-LABEL].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-LABEL].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-LABEL].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-LABEL].test_refs：Unknown task test: CHECK-133

- `logic.unit.unowned` plan.logic.units[FIELD-DEFINITION-TYPE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-TYPE].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-TYPE].test_refs：Unknown task test: CHECK-146

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-TYPE].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-TYPE].test_refs：Unknown task test: CHECK-112

- `logic.unit.unowned` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-123

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-156

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-108

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-DICTIONARY-REF].test_refs：Unknown task test: CHECK-109

- `logic.unit.unowned` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-USE-UPSTREAM].test_refs：Unknown task test: CHECK-110

- `logic.unit.unowned` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-ID].test_refs：Unknown task test: CHECK-134

- `logic.unit.unowned` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-UPSTREAM-PROPERTY].test_refs：Unknown task test: CHECK-134

- `logic.unit.unowned` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-DOWNSTREAM-PARAM].test_refs：Unknown task test: CHECK-134

- `logic.unit.unowned` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-QUERY-REQUIRED].test_refs：Unknown task test: CHECK-134

- `logic.unit.unowned` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Unknown task test: CHECK-124

- `logic.test.unknown` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-DEPENDENCY-SUMMARY].test_refs：Unknown task test: CHECK-110

- `logic.unit.unowned` plan.logic.units[FIELD-DEFINITION].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-154

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-110

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION].test_refs：Unknown task test: CHECK-146

- `logic.unit.unowned` plan.logic.units[FIELD-CLASS-REQUIRED].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-REQUIRED].test_refs：Unknown task test: CHECK-132

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-REQUIRED].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-REQUIRED].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-REQUIRED].test_refs：Unknown task test: CHECK-120

- `logic.unit.unowned` plan.logic.units[FIELD-CLASS-VISIBLE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-VISIBLE].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-VISIBLE].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-VISIBLE].test_refs：Unknown task test: CHECK-120

- `logic.unit.unowned` plan.logic.units[FIELD-CLASS-ORDER].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-ORDER].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-ORDER].test_refs：Unknown task test: CHECK-120

- `logic.unit.unowned` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-111

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-109

- `logic.test.unknown` plan.logic.units[FIELD-CLASS-FIELD-REFS].test_refs：Unknown task test: CHECK-146

- `logic.unit.unowned` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-147

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-149

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-120

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-DEFINITION].test_refs：Unknown task test: CHECK-148

- `logic.unit.unowned` plan.logic.units[FIELD-CATEGORY-ARCHIVE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-ARCHIVE].test_refs：Unknown task test: CHECK-ARCHIVE-CLOSURE

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-ARCHIVE].test_refs：Unknown task test: CHECK-149

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-ARCHIVE].test_refs：Unknown task test: CHECK-148

- `logic.test.unknown` plan.logic.units[FIELD-CATEGORY-ARCHIVE].test_refs：Unknown task test: CHECK-150

- `logic.unit.unowned` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Unknown task test: CHECK-AUTH

- `logic.test.unknown` plan.logic.units[FIELD-CALL-CONTEXT].test_refs：Unknown task test: CHECK-148

- `logic.unit.unowned` plan.logic.units[FIELD-CALL-VERSION].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-CALL-VERSION].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-CALL-VERSION].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[FIELD-CALL-VERSION].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-CALL-VERSION].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-CALL-VERSION].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.unit.unowned` plan.logic.units[FIELD-OFFICIAL-SERIES-ID].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-OFFICIAL-SERIES-ID].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-OFFICIAL-SERIES-ID].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[FIELD-OFFICIAL-SERIES-ID].test_refs：Unknown task test: CHECK-117

- `logic.unit.unowned` plan.logic.units[FIELD-SERIES-CODE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-CODE].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-CODE].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-CODE].test_refs：Unknown task test: CHECK-117

- `logic.unit.unowned` plan.logic.units[FIELD-SERIES-NAME].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-NAME].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-NAME].test_refs：Unknown task test: CHECK-117

- `logic.unit.unowned` plan.logic.units[FIELD-SERIES-MEDIA-ID].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-MEDIA-ID].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-MEDIA-ID].test_refs：Unknown task test: CHECK-113

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-MEDIA-ID].test_refs：Unknown task test: CHECK-117

- `logic.unit.unowned` plan.logic.units[FIELD-SERIES-SOURCE-STATE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SOURCE-STATE].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SOURCE-STATE].test_refs：Unknown task test: CHECK-113

- `logic.unit.unowned` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-132

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-152

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-135

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-137

- `logic.test.unknown` plan.logic.units[FIELD-SERIES-SELECTION].test_refs：Unknown task test: CHECK-112

- `logic.unit.unowned` plan.logic.units[FIELD-MAPPING-MEDIA-FILTER].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-MAPPING-MEDIA-FILTER].test_refs：Unknown task test: CHECK-113

- `logic.unit.unowned` plan.logic.units[FIELD-MAPPING-STATE-FILTER].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-MAPPING-STATE-FILTER].test_refs：Unknown task test: CHECK-115

- `logic.test.unknown` plan.logic.units[FIELD-MAPPING-STATE-FILTER].test_refs：Unknown task test: CHECK-113

- `logic.unit.unowned` plan.logic.units[FIELD-PLANNED-STORE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PLANNED-STORE].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-PLANNED-STORE].test_refs：Unknown task test: CHECK-121

- `logic.test.unknown` plan.logic.units[FIELD-PLANNED-STORE].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[FIELD-PLANNED-STORE].test_refs：Unknown task test: CHECK-120

- `logic.unit.unowned` plan.logic.units[FIELD-IMPORTED-INTENTION].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-IMPORTED-INTENTION].test_refs：Unknown task test: CHECK-116

- `logic.test.unknown` plan.logic.units[FIELD-IMPORTED-INTENTION].test_refs：Unknown task test: CHECK-IMPORT-RACE

- `logic.test.unknown` plan.logic.units[FIELD-IMPORTED-INTENTION].test_refs：Unknown task test: CHECK-114

- `logic.test.unknown` plan.logic.units[FIELD-IMPORTED-INTENTION].test_refs：Unknown task test: CHECK-117

- `logic.unit.unowned` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Unknown task test: CHECK-119

- `logic.test.unknown` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Unknown task test: CHECK-UNCONNECTED

- `logic.test.unknown` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Unknown task test: CHECK-125

- `logic.test.unknown` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-OTHER-BUSINESS-VALUES].test_refs：Unknown task test: CHECK-138

- `logic.unit.unowned` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-152

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-150

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-138

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-HISTORY-ISOLATION

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-155

- `logic.test.unknown` plan.logic.units[FIELD-SAVED-BUSINESS-SNAPSHOT].test_refs：Unknown task test: CHECK-148

- `logic.unit.unowned` plan.logic.units[FIELD-DEFINITION-ENABLED].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ENABLED].test_refs：Unknown task test: CHECK-133

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ENABLED].test_refs：Unknown task test: CHECK-151

- `logic.test.unknown` plan.logic.units[FIELD-DEFINITION-ENABLED].test_refs：Unknown task test: CHECK-FIELD-LIFECYCLE

- `logic.unit.unowned` plan.logic.units[FIELD-INTERFACE-SELECTION-MODE].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-INTERFACE-SELECTION-MODE].test_refs：Unknown task test: CHECK-152

- `logic.test.unknown` plan.logic.units[FIELD-INTERFACE-SELECTION-MODE].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.units[FIELD-INTERFACE-SELECTION-MODE].test_refs：Unknown task test: CHECK-151

- `logic.unit.unowned` plan.logic.units[FIELD-PARAMETER-BINDINGS].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PARAMETER-BINDINGS].test_refs：Unknown task test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.units[FIELD-PARAMETER-BINDINGS].test_refs：Unknown task test: CHECK-153

- `logic.test.unknown` plan.logic.units[FIELD-PARAMETER-BINDINGS].test_refs：Unknown task test: CHECK-154

- `logic.unit.unowned` plan.logic.units[FIELD-HANDLING-RESULT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-HANDLING-RESULT].test_refs：Unknown task test: CHECK-155

- `logic.test.unknown` plan.logic.units[FIELD-HANDLING-RESULT].test_refs：Unknown task test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.units[FIELD-HANDLING-RESULT].test_refs：Unknown task test: CHECK-UNCONNECTED

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-CUSTOMER-NAME].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-CUSTOMER-NAME].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-CUSTOMER-NAME].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-FOLLOWUP-FROM].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-FROM].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-FROM].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-FOLLOWUP-TO].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-TO].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-TO].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-FOLLOWUP-MIN].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-MIN].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-MIN].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-FOLLOWUP-MAX].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-MAX].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-MAX].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-FOLLOWUP-COUNT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-COUNT].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-FOLLOWUP-COUNT].test_refs：Unknown task test: CHECK-158

- `logic.unit.unowned` plan.logic.units[FIELD-PENDING-LAST-FOLLOWUP-AT].test_refs：Each logic unit and field must be referenced by an implementation task.

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-LAST-FOLLOWUP-AT].test_refs：Unknown task test: CHECK-157

- `logic.test.unknown` plan.logic.units[FIELD-PENDING-LAST-FOLLOWUP-AT].test_refs：Unknown task test: CHECK-158

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-BRANCH-1]：Unknown branch test: CHECK-127

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-BRANCH-1]：Unknown branch test: CHECK-105

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-BRANCH-2]：Unknown branch test: CHECK-127

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-BRANCH-2]：Unknown branch test: CHECK-105

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-BRANCH-3]：Unknown branch test: CHECK-127

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-CREATE].branches[LOCAL-DICT-CREATE-ROLE-BRANCH]：Unknown branch test: CHECK-156

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-BRANCH-1]：Unknown branch test: CHECK-IMPLICIT-REFERENCE

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-BRANCH-1]：Unknown branch test: CHECK-128

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-BRANCH-2]：Unknown branch test: CHECK-128

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-BRANCH-2]：Unknown branch test: CHECK-131

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-BRANCH-3]：Unknown branch test: CHECK-REFERENCE-RACE

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-EDIT].branches[LOCAL-DICT-EDIT-ROLE-BRANCH]：Unknown branch test: CHECK-156

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-ENABLE].branches[LOCAL-DICT-ENABLE-BRANCH-1]：Unknown branch test: CHECK-129

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-ENABLE].branches[LOCAL-DICT-ENABLE-BRANCH-2]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-ENABLE].branches[LOCAL-DICT-ENABLE-ROLE-BRANCH]：Unknown branch test: CHECK-156

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DISABLE].branches[LOCAL-DICT-DISABLE-BRANCH-1]：Unknown branch test: CHECK-130

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DISABLE].branches[LOCAL-DICT-DISABLE-BRANCH-1]：Unknown branch test: CHECK-131

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DISABLE].branches[LOCAL-DICT-DISABLE-BRANCH-2]：Unknown branch test: CHECK-130

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DISABLE].branches[LOCAL-DICT-DISABLE-ROLE-BRANCH]：Unknown branch test: CHECK-156

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-GRANT].branches[LOCAL-TENANT-GRANT-BRANCH-1]：Unknown branch test: CHECK-107

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-GRANT].branches[LOCAL-TENANT-GRANT-BRANCH-1]：Unknown branch test: CHECK-108

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-GRANT].branches[LOCAL-TENANT-GRANT-BRANCH-2]：Unknown branch test: CHECK-107

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-GRANT].branches[LOCAL-TENANT-GRANT-BRANCH-2]：Unknown branch test: CHECK-AUTH

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-REVOKE].branches[LOCAL-TENANT-REVOKE-BRANCH-1]：Unknown branch test: CHECK-122

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-REVOKE].branches[LOCAL-TENANT-REVOKE-BRANCH-1]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-TENANT-REVOKE].branches[LOCAL-TENANT-REVOKE-BRANCH-2]：Unknown branch test: CHECK-122

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-108

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-110

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-109

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-1]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-108

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-110

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-109

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-2]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-108

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-110

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-109

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-3]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-108

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-110

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-109

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-SAVE].branches[LOCAL-FIELD-SAVE-BRANCH-4]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-1]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-1]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-1]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-2]：Unknown branch test: CHECK-111

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-2]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-2]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-2]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-3]：Unknown branch test: CHECK-EMPTY-CATALOG

- `logic.test.unknown` plan.logic.locals[LOCAL-CLASS-FIELDS-SAVE].branches[LOCAL-CLASS-FIELDS-SAVE-BRANCH-3]：Unknown branch test: CHECK-146

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-1]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-1]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-1]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-2]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-2]：Unknown branch test: CHECK-CALL-VERSION

- `logic.test.unknown` plan.logic.locals[LOCAL-CALL-FORM].branches[LOCAL-CALL-FORM-BRANCH-3]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-152

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-113

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-1]：Unknown branch test: CHECK-112

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-152

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-113

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-2]：Unknown branch test: CHECK-112

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-152

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-113

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-SERIES-QUERY].branches[LOCAL-SERIES-QUERY-BRANCH-3]：Unknown branch test: CHECK-112

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-136

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-OPTIONAL-CHAIN

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-118

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-1]：Unknown branch test: CHECK-126

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-136

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-OPTIONAL-CHAIN

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-118

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-2]：Unknown branch test: CHECK-126

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-125

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-124

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-137

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-153

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-136

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-OPTIONAL-CHAIN

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-118

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-154

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-134

- `logic.test.unknown` plan.logic.locals[LOCAL-GENERIC-QUERY].branches[LOCAL-GENERIC-QUERY-BRANCH-3]：Unknown branch test: CHECK-126

- `logic.test.unknown` plan.logic.locals[LOCAL-IMPORT-CONFIRM].branches[LOCAL-IMPORT-CONFIRM-BRANCH-1]：Unknown branch test: CHECK-117

- `logic.test.unknown` plan.logic.locals[LOCAL-IMPORT-CONFIRM].branches[LOCAL-IMPORT-CONFIRM-BRANCH-2]：Unknown branch test: CHECK-115

- `logic.test.unknown` plan.logic.locals[LOCAL-IMPORT-CONFIRM].branches[LOCAL-IMPORT-CONFIRM-BRANCH-2]：Unknown branch test: CHECK-IMPORT-RACE

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-120

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-116

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-1]：Unknown branch test: CHECK-155

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-120

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-116

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-2]：Unknown branch test: CHECK-155

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-119

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-132

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-DRAFT-RESULT

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-135

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-123

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-151

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-121

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-114

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-120

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-116

- `logic.test.unknown` plan.logic.locals[LOCAL-FOLLOWUP-SAVE].branches[LOCAL-FOLLOWUP-SAVE-BRANCH-3]：Unknown branch test: CHECK-155

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CALL].branches[LOCAL-READ-CALL-BRANCH-1]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CALL].branches[LOCAL-READ-CALL-BRANCH-2]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CALL].branches[LOCAL-READ-CALL-BRANCH-2]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CUSTOMER].branches[LOCAL-READ-CUSTOMER-BRANCH-1]：Unknown branch test: CHECK-138

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CUSTOMER].branches[LOCAL-READ-CUSTOMER-BRANCH-1]：Unknown branch test: CHECK-HISTORY-ISOLATION

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CUSTOMER].branches[LOCAL-READ-CUSTOMER-BRANCH-2]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-READ-CUSTOMER].branches[LOCAL-READ-CUSTOMER-BRANCH-2]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-BRANCH-1]：Unknown branch test: CHECK-140

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-BRANCH-2]：Unknown branch test: CHECK-REFERENCE-RACE

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-BRANCH-2]：Unknown branch test: CHECK-141

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-BRANCH-3]：Unknown branch test: CHECK-EMPTY-CATALOG

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-BRANCH-3]：Unknown branch test: CHECK-142

- `logic.test.unknown` plan.logic.locals[LOCAL-DICT-DELETE].branches[LOCAL-DICT-DELETE-ROLE-BRANCH]：Unknown branch test: CHECK-156

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DELETE].branches[LOCAL-FIELD-DELETE-BRANCH-1]：Unknown branch test: CHECK-REFERENCE-EDIT

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DELETE].branches[LOCAL-FIELD-DELETE-BRANCH-1]：Unknown branch test: CHECK-144

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DELETE].branches[LOCAL-FIELD-DELETE-BRANCH-2]：Unknown branch test: CHECK-143

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DELETE].branches[LOCAL-FIELD-DELETE-BRANCH-2]：Unknown branch test: CHECK-146

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DELETE].branches[LOCAL-FIELD-DELETE-BRANCH-3]：Unknown branch test: CHECK-145

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-1]：Unknown branch test: CHECK-147

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-1]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-1]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-2]：Unknown branch test: CHECK-149

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-3]：Unknown branch test: CHECK-148

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-4]：Unknown branch test: CHECK-ARCHIVE-CLOSURE

- `logic.test.unknown` plan.logic.locals[LOCAL-CATEGORY-RETIRE].branches[LOCAL-CATEGORY-RETIRE-BRANCH-4]：Unknown branch test: CHECK-150

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-ENABLE].branches[LOCAL-FIELD-ENABLE-BRANCH-1]：Unknown branch test: CHECK-AUTH

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-ENABLE].branches[LOCAL-FIELD-ENABLE-BRANCH-1]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-ENABLE].branches[LOCAL-FIELD-ENABLE-BRANCH-1]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-ENABLE].branches[LOCAL-FIELD-ENABLE-BRANCH-2]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-ENABLE].branches[LOCAL-FIELD-ENABLE-BRANCH-2]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-1]：Unknown branch test: CHECK-AUTH

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-1]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-1]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-2]：Unknown branch test: CHECK-133

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-2]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-FIELD-DISABLE].branches[LOCAL-FIELD-DISABLE-BRANCH-3]：Unknown branch test: CHECK-FIELD-LIFECYCLE

- `logic.test.unknown` plan.logic.locals[LOCAL-PENDING-QUERY].branches[LOCAL-PENDING-QUERY-BRANCH-1]：Unknown branch test: CHECK-157

- `logic.test.unknown` plan.logic.locals[LOCAL-PENDING-QUERY].branches[LOCAL-PENDING-QUERY-BRANCH-1]：Unknown branch test: CHECK-158

- `logic.test.unknown` plan.logic.locals[LOCAL-PENDING-QUERY].branches[LOCAL-PENDING-QUERY-BRANCH-2]：Unknown branch test: CHECK-157

- `logic.test.unknown` plan.logic.locals[LOCAL-PENDING-QUERY].branches[LOCAL-PENDING-QUERY-BRANCH-2]：Unknown branch test: CHECK-158

- `ui.task.owner` plan.ui.pages[UI-PAGE-006]：Each UI page needs an implementation task with ui_page_ids.

- `ui.task.locals` plan.ui.pages[UI-PAGE-006]：All page local logic must be implemented by tasks referencing this page.

- `ui.task.fields` plan.ui.pages[UI-PAGE-006]：UI fields must be implemented by tasks referencing this page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-139 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-128 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-129 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-140 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-123 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-142 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-131 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-130 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-122 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-IMPLICIT-REFERENCE must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-137 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-108 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-107 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-105 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-106 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-156 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-127 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-REFERENCE-RACE must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].test_refs：UI test CHECK-141 must belong to a task referencing the page.

- `ui.task.owner` plan.ui.pages[UI-PAGE-007]：Each UI page needs an implementation task with ui_page_ids.

- `ui.task.locals` plan.ui.pages[UI-PAGE-007]：All page local logic must be implemented by tasks referencing this page.

- `ui.task.fields` plan.ui.pages[UI-PAGE-007]：UI fields must be implemented by tasks referencing this page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-143 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-124 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-149 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-121 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-153 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-145 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-147 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-133 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-150 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-151 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-144 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-120 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-FIELD-LIFECYCLE must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-154 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-146 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-125 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-ARCHIVE-CLOSURE must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-108 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-110 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-109 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-111 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-156 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-REFERENCE-EDIT must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-148 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].test_refs：UI test CHECK-134 must belong to a task referencing the page.

- `ui.task.owner` plan.ui.pages[UI-PAGE-008]：Each UI page needs an implementation task with ui_page_ids.

- `ui.task.locals` plan.ui.pages[UI-PAGE-008]：All page local logic must be implemented by tasks referencing this page.

- `ui.task.fields` plan.ui.pages[UI-PAGE-008]：UI fields must be implemented by tasks referencing this page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-132 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-158 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-124 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-121 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-153 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-136 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-126 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-152 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-133 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-150 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-135 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-123 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-IMPORT-RACE must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-151 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-114 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-120 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-154 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-155 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-DRAFT-RESULT must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-125 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-138 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-113 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-137 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-118 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-119 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-157 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-156 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-115 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-117 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-OPTIONAL-CHAIN must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-116 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-148 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-CALL-VERSION must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-134 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].test_refs：UI test CHECK-112 must belong to a task referencing the page.

- `ui.task.owner` plan.ui.pages[UI-PAGE-009]：Each UI page needs an implementation task with ui_page_ids.

- `ui.task.locals` plan.ui.pages[UI-PAGE-009]：All page local logic must be implemented by tasks referencing this page.

- `ui.task.fields` plan.ui.pages[UI-PAGE-009]：UI fields must be implemented by tasks referencing this page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-150 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-151 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-138 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-116 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-155 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].test_refs：UI test CHECK-148 must belong to a task referencing the page.

- `ui.task.owner` plan.ui.pages[UI-PAGE-010]：Each UI page needs an implementation task with ui_page_ids.

- `ui.task.locals` plan.ui.pages[UI-PAGE-010]：All page local logic must be implemented by tasks referencing this page.

- `ui.task.fields` plan.ui.pages[UI-PAGE-010]：UI fields must be implemented by tasks referencing this page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-150 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-151 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-138 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-HISTORY-ISOLATION must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-155 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].test_refs：UI test CHECK-148 must belong to a task referencing the page.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-1].test_refs：Interaction test CHECK-106 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-1].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-1].test_refs：Interaction test CHECK-127 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-1].test_refs：Interaction test CHECK-131 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-1].test_refs：Interaction test CHECK-105 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-2].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-2].test_refs：Interaction test CHECK-IMPLICIT-REFERENCE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-2].test_refs：Interaction test CHECK-REFERENCE-RACE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-2].test_refs：Interaction test CHECK-131 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-2].test_refs：Interaction test CHECK-128 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-3].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-3].test_refs：Interaction test CHECK-129 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-3].test_refs：Interaction test CHECK-137 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-3].test_refs：Interaction test CHECK-131 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-4].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-4].test_refs：Interaction test CHECK-130 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-4].test_refs：Interaction test CHECK-131 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-4].test_refs：Interaction test CHECK-123 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-5].test_refs：Interaction test CHECK-137 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-5].test_refs：Interaction test CHECK-107 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-5].test_refs：Interaction test CHECK-108 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-6].test_refs：Interaction test CHECK-122 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-6].test_refs：Interaction test CHECK-107 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-6].test_refs：Interaction test CHECK-137 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-6].test_refs：Interaction test CHECK-123 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-7].test_refs：Interaction test CHECK-142 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-7].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-7].test_refs：Interaction test CHECK-139 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-7].test_refs：Interaction test CHECK-141 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-006].interactions[UI-PAGE-006-ACTION-7].test_refs：Interaction test CHECK-140 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-125 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-151 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-156 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-124 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-153 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-154 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-110 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-1].test_refs：Interaction test CHECK-109 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-111 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-151 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-121 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-120 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-153 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-154 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-2].test_refs：Interaction test CHECK-146 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-3].test_refs：Interaction test CHECK-143 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-3].test_refs：Interaction test CHECK-144 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-3].test_refs：Interaction test CHECK-REFERENCE-EDIT must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-3].test_refs：Interaction test CHECK-145 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-3].test_refs：Interaction test CHECK-146 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-4].test_refs：Interaction test CHECK-147 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-4].test_refs：Interaction test CHECK-150 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-4].test_refs：Interaction test CHECK-ARCHIVE-CLOSURE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-4].test_refs：Interaction test CHECK-149 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-ACTION-4].test_refs：Interaction test CHECK-148 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-ENABLE].test_refs：Interaction test CHECK-AUTH must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-ENABLE].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-ENABLE].test_refs：Interaction test CHECK-FIELD-LIFECYCLE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-DISABLE].test_refs：Interaction test CHECK-AUTH must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-DISABLE].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-007].interactions[UI-PAGE-007-FIELD-DISABLE].test_refs：Interaction test CHECK-FIELD-LIFECYCLE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-1].test_refs：Interaction test CHECK-148 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-1].test_refs：Interaction test CHECK-CALL-VERSION must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-1].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-1].test_refs：Interaction test CHECK-150 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-132 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-152 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-135 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-151 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-115 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-113 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-138 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-137 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-2].test_refs：Interaction test CHECK-112 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-119 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-152 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-125 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-124 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-137 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-153 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-136 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-154 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-118 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-3].test_refs：Interaction test CHECK-126 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-4].test_refs：Interaction test CHECK-IMPORT-RACE must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-4].test_refs：Interaction test CHECK-115 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-4].test_refs：Interaction test CHECK-114 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-4].test_refs：Interaction test CHECK-117 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-4].test_refs：Interaction test CHECK-116 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-119 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-132 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-DRAFT-RESULT must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-133 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-135 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-150 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-151 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-UNCONNECTED must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-121 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-120 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-ACTION-5].test_refs：Interaction test CHECK-155 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-PENDING-QUERY].test_refs：Interaction test CHECK-157 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-008].interactions[UI-PAGE-008-PENDING-QUERY].test_refs：Interaction test CHECK-158 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].interactions[UI-PAGE-009-ACTION-1].test_refs：Interaction test CHECK-138 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].interactions[UI-PAGE-009-ACTION-1].test_refs：Interaction test CHECK-148 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].interactions[UI-PAGE-009-ACTION-1].test_refs：Interaction test CHECK-150 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-009].interactions[UI-PAGE-009-ACTION-1].test_refs：Interaction test CHECK-116 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].interactions[UI-PAGE-010-ACTION-1].test_refs：Interaction test CHECK-HISTORY-ISOLATION must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].interactions[UI-PAGE-010-ACTION-1].test_refs：Interaction test CHECK-138 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].interactions[UI-PAGE-010-ACTION-1].test_refs：Interaction test CHECK-148 must be owned by a task implementing this page interaction.

- `ui.test.owner` plan.ui.pages[UI-PAGE-010].interactions[UI-PAGE-010-ACTION-1].test_refs：Interaction test CHECK-150 must be owned by a task implementing this page interaction.

- `readiness.pending` engineering.readiness.scaffold.status：脚手架与代码库入口尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.stack.status：技术栈与版本尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.backend.status：后端框架与服务边界尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.data.status：数据约定与字段映射尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.api.status：接口约定尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.coding.status：编码与协作规范尚未补齐，由开发方完成后再检查开工门禁。

- `readiness.pending` engineering.readiness.verification.status：测试与运行约定尚未补齐，由开发方完成后再检查开工门禁。

### 全部提醒

- `evidence.semantic_review` plan：Source references establish provenance only; a reviewer must assess whether evidence supports each disposition and acceptance resolution.

- `logic.semantic_review` plan.logic：Inventory coverage and references do not prove prose correctness, runtime behavior, field semantics, or external API capabilities; review evidence and execute the specified tests during development.

- `ui.semantic_review` plan.ui：References do not prove visual consistency, accessibility, state completeness or usability. Review UI against product fields and logic; run UI tests during implementation.

## 待确认问题

无记录中的开放问题。

<a id="sources"></a>

## 来源与版本

- 产品来源：`/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/1.1.1/开发交付包/来源快照`
- 来源类型：`current`
- 来源指纹：`e92ac5831959a331f7db5d432dcd49ac46d246c967109932b18da0f5c682e0e6`
- 目标代码库：`None`
- 代码快照：`4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945`
- 规划输入指纹：`58a844ad15546c0eb724cd4645d2c73da7a0f7b819eca9e88a7899fef3f70c9d`

包不复制完整产品原文或代码库。跨电脑交接时应提供对应版本资料，更新定位后重新核验。
