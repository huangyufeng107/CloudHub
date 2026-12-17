# UI-PAGE-2222 操作审计

**DRAFT — 供讨论与补充，尚未完成本阶段交接**

[返回阅读入口](../README.md) · [功能目录](../features/README.md) · [全局 UI 规范](../ui-spec.md)

- [核对操作审计日志 · FUNC\-CURRENT\-034](../features/FUNC-CURRENT-034.md)

## 产品与逻辑依据

源页面：PAGE-2222

功能：FUNC-CURRENT-034

- [LOCAL-CURRENT-034](../local-logic/LOCAL-CURRENT-034.md)

## 页面布局

- 系统管理 / 审计与核对 / 操作审计
- 沿实际页面的列表、内容和授权操作展示。关联明细保留返回入口。

## 组件

- [UI-NAV](../ui-spec.md#UI-NAV)
- [UI-LIST](../ui-spec.md#UI-LIST)
- [UI-FORM](../ui-spec.md#UI-FORM)
- [UI-DETAIL](../ui-spec.md#UI-DETAIL)

## 页面状态

- normal：在当前授权范围查看操作审计，按适用角色提供配置、查询或办理。

- loading：读取或提交操作审计时保持当前查询和选中项。同步本地场景直接返回。

- empty：筛选无结果或尚未配置时显示相应空态，并按有权操作提供下一步。

- error：查询、验证或写入失败时展示原路径的失败原因，保留已保存资料。

- no_permission：按角色、租户、品牌及模块权限控制入口和实际动作。

## 交互与反馈

### UI-DO-2222-001

触发：有权人员发起「核对操作审计日志」

行为：按当前角色可见范围查询已发生的操作审计，沿对象查看可公开的变更。

局部逻辑：LOCAL-CURRENT-034

测试：CHECK-AC-CURRENT-034-INTEGRATIONS

## 字段呈现

## 实施与验证

无

测试声明：CHECK-AC-CURRENT-034-INTEGRATIONS

来源：
- documentation/input/pages.json#PAGE-2222
