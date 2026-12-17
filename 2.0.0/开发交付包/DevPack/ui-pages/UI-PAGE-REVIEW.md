# UI-PAGE-REVIEW 评审页签与工作台规则说明

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [浏览原型评审资料 · FUNC\-CURRENT\-036](../features/FUNC-CURRENT-036.md)

## 产品与逻辑依据

源页面：PAGE-REVIEW

功能：FUNC-CURRENT-036

- [LOCAL-CURRENT-036](../local-logic/LOCAL-CURRENT-036.md)

## 页面布局

- 顶部视图 / 评审页签与工作台规则说明
- 沿实际页面的列表、内容和授权操作展示。关联明细保留返回入口。

## 组件

- [UI-NAV](../ui-spec.md#UI-NAV)
- [UI-REVIEW](../ui-spec.md#UI-REVIEW)

## 页面状态

- normal：显示原型和四个说明视图，规则说明列出五个队列。

- loading：本地 HTML 说明为静态，视图即时切换。

- empty：规则说明由当前文件提供完整静态内容。

- error：资料读取错误时保留主入口，按构建清单核对对应 HTML。

- no_permission：资料是原型评审说明，不根据该页取得任何业务操作权限。

## 交互与反馈

### UI-DO-REVIEW-001

触发：有权人员发起「浏览原型评审资料」

行为：评审头部提供原型、变更对比、模块归属、流程图和规则说明五个视图，规则说明包含五个队列。

局部逻辑：LOCAL-CURRENT-036

测试：CHECK-AC-CURRENT-036-REVIEW

## 字段呈现

## 实施与验证

无

测试声明：CHECK-AC-CURRENT-036-REVIEW

来源：
- documentation/input/pages.json#PAGE-REVIEW
