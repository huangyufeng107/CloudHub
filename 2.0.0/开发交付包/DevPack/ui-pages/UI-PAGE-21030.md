# UI-PAGE-21030 业务报表

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [查看业务报表及规则对比 · FUNC\-CURRENT\-030](../features/FUNC-CURRENT-030.md)

## 产品与逻辑依据

源页面：PAGE-21030

功能：FUNC-CURRENT-030

- [LOCAL-CURRENT-030](../local-logic/LOCAL-CURRENT-030.md)

## 页面布局

- 报表中心 / 培育报表 / 业务报表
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

### UI-DO-21030-001

触发：有权人员发起「查看业务报表及规则对比」

行为：按入培周期及二级分类查看业务成效，对比分配规则并下钻同窗口、同来源批次的任务。

局部逻辑：LOCAL-CURRENT-030

测试：CHECK-AC-CURRENT-030-REPORTS

## 字段呈现

## 实施与验证

无

测试声明：CHECK-AC-CURRENT-030-REPORTS

来源：
- documentation/input/pages.json#PAGE-21030
