# 字段映射

> 将 API 文档、参考项目、截图和口述需求中的字段事实整理为 `FLD-*`。执行步骤、验收和验证应引用这些字段编号；只有本轮明确请求标注时，标注产物才引用这些编号。

## 使用规则

- 每个字段使用稳定编号：`FLD-001`、`FLD-002`。
- `Source ID` 必须引用 `memory/source-materials.md` 中的 `SRC-*`。
- 如果没有 API 或字段级资料，必须写明 `No field-level source` 和原因。
- 涉及页面展示、筛选、表单、详情、状态、枚举、空值和异常展示的字段，都必须记录。
- Business Definition 必须解释字段在业务中的含义，不能只重复字段中文名。
- Value Logic 必须解释字段如何取得、计算、映射或组合；直接透传时也要写明来源字段。

## Fields

| Field ID | Source ID | Page / Area | API / Data Field | Display Name | Business Definition | Value Logic | Display Format | Enum / Mapping | Empty / Error Rule | Annotation Point | Used In |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FLD-001 | SRC-001 | 待补充 | fieldName | 待补充 | 待补充 | 待补充 | 待补充 | none | 待补充 | 待补充 | FUNC-001 |

> 上表是**格式示例**：`FLD-001` 必须与 `memory/source-materials.md` 的来源编号对应；若本轮确实没有字段级来源，改为单行声明 `No field-level source: <原因>` 并删除本表。

## Open Field Questions

- None
