# UI-PAGE-2105 AI通话统计

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [核对天网场景对应的 AI 外呼统计 · FUNC\-057](../features/FUNC-057.md)
- [查询 AI 通话统计 · FUNC\-CURRENT\-031](../features/FUNC-CURRENT-031.md)

## 产品与逻辑依据

源页面：PAGE-2105

功能：FUNC-057, FUNC-CURRENT-031

- [LOCAL-057](../local-logic/LOCAL-057.md)
- [LOCAL-CURRENT-031](../local-logic/LOCAL-CURRENT-031.md)

## 页面布局

- 报表中心 / AI 外呼报表 / AI通话统计
- 沿实际页面的列表、内容和授权操作展示。关联明细保留返回入口。

## 组件

- [UI-NAV](../ui-spec.md#UI-NAV)
- [UI-LIST](../ui-spec.md#UI-LIST)
- [UI-FORM](../ui-spec.md#UI-FORM)
- [UI-DETAIL](../ui-spec.md#UI-DETAIL)

## 页面状态

- normal：按视图显示统计、筛选、状态及可追溯明细。

- loading：统计处理中使用当前筛选与原查询上下文。

- empty：无有效事件时按当前视图显示空名单或定义的零值。

- error：来源不可读或事实来源欠缺时保留待核信息和核对路径。

- no_permission：限制报表、导出和下钻到同一真实授权范围。

## 交互与反馈

### UI-DO-2105-001

触发：从 AI 报表核对本租户天网相关的 AI 外呼统计

行为：在既有 AI 报表承载范围内核对天网相关 AI 外呼统计事实，通话指标依实际对应话单计算。

局部逻辑：LOCAL-057

测试：CHECK-AC-221-REPORTS

### UI-DO-2105-002

触发：有权人员发起「查询 AI 通话统计」

行为：按有效话单与有权对象汇总 AI 外呼、接通或相应指标。

局部逻辑：LOCAL-CURRENT-031

测试：CHECK-AC-CURRENT-031-REPORTS

## 字段呈现

### [FIELD-166](../field-specs.md#FIELD-166) — 租户及实际话单

组件：UI-DETAIL

辅助说明：依该信息组的原业务条件和字段定义。AI 外呼的通话统计以对应的已取得话单为依据。 租户及实际话单

显示条件：按本页当前入口、原业务状态和用户行动权限显示。

编辑条件：查询投影为只读。关联原字段在有权编辑入口和允许状态按原定义办理。

必填提示：输入控件的必填状态跟随业务字段配置；此视图依据已保存结果读取。

校验时机：读取时核对数据范围，变更由原操作提交时执行完整校验。

错误文案：缺少确定来源时显示当前缺省或待核，具体错误沿办理步骤提示。

展示格式：页面业务信息组的显示规格，原子字段另看对应字段和工程映射。

## 实施与验证

无

测试声明：CHECK-AC-221-REPORTS, CHECK-AC-CURRENT-031-REPORTS

来源：
- documentation/input/pages.json#PAGE-2105
