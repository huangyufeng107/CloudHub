# UI-PAGE-2225 坐席事件记录

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [查看本人坐席事件记录 · FUNC\-CURRENT\-007](../features/FUNC-CURRENT-007.md)

## 产品与逻辑依据

源页面：PAGE-2225

功能：FUNC-CURRENT-007

- [LOCAL-CURRENT-007](../local-logic/LOCAL-CURRENT-007.md)

## 页面布局

- 坐席工作台 / 坐席事件记录
- 沿实际页面的列表、内容和授权操作展示。关联明细保留返回入口。

## 组件

- [UI-NAV](../ui-spec.md#UI-NAV)
- [UI-LIST](../ui-spec.md#UI-LIST)
- [UI-FORM](../ui-spec.md#UI-FORM)
- [UI-DETAIL](../ui-spec.md#UI-DETAIL)

## 页面状态

- normal：左侧显示本人五队列与计数，中间是原任务和当次办理，辅助信息沿本轮。

- loading：提交拨号、回访或指派时等待原操作结果，重算队列。

- empty：当前队列无记录时展示对应空态，模拟按钮按实际生效条件显示。

- error：拨号、保存、回包或指派失败保留原状态及原因，成功事件才推进。

- no_permission：无工作台权限或无关联身份时隐藏业务动作和相应数据。

## 交互与反馈

### UI-DO-2225-001

触发：有权人员发起「查看本人坐席事件记录」

行为：从坐席作业关联入口查看本人在授权范围内的坐席事件。

局部逻辑：LOCAL-CURRENT-007

测试：CHECK-AC-CURRENT-007-QUEUE

## 字段呈现

## 实施与验证

无

测试声明：CHECK-AC-CURRENT-007-QUEUE

来源：
- documentation/input/pages.json#PAGE-2225
