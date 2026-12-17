# 项目结构摘要

当前业务入口是 `index.html`。它在同一应用壳内切换「原型」和「变更记录」，先加载 `base/` 的既有静态应用，再按顺序加载 `js/` 中的 2.0.0 业务增量。`config/nav.json` 记录评审入口及实际导航脚本的位置。工作台侧栏由 `base/js/nav.js` 与已加载的导航扩展共同生成，权限由 `js/session-store.js` 及现有权限矩阵处理。

## 可编辑业务文件清单

| 路径 | 类型 | 实际职责及本轮边界 |
| --- | --- | --- |
| `index.html` | 入口 | 既有评审页签和静态资源加载。 |
| `base/js/nav.js` | 导航 | 原路由登记。保持原坐席作业路由。 |
| `base/js/app.js` | 应用壳 | 选择租户、导航和页面渲染入口。优先使用已有本地 `Pages` 和打开页面能力。 |
| `js/session-store.js`、`base/js/components/role-permissions.js` | 授权 | 当前品牌、租户、角色、坐席及资源权限。 |
| `js/inline-workbench.js`、`js/workbench.js` | 坐席作业 | 在原云呼叫页面承载待联络客户、待办、通话和回访。本人待办及提交入口复用现有工作台。 |
| `js/integrate.js`、`js/operations.js`、`js/schedule-management.js` | 租户作业状态 | 读取租户当前排班及接收量，供有权管理员核验人工指派资格。 |
| `js/inline-handoff.js`、`base/js/components/module-host.js` | 原业务衔接 | 回访结果与原工单的挂接位置，使用现有打开页面和对象核权方式。 |
| `base/mock/data.js`、`js/sample-data.js`、`js/foundation-dictionary-fields.js` | 数据 | 租户及演示身份、工作台样例和基础字典引用。使用现有东风日产品牌及租户上下文。 |
| `assets/integrated.css`、`assets/operations.css`、`base/assets/css/cloud-ui.css` | 样式参考 | 现有工作台、列表、详情及按钮样式。专项新增样式限自身区域。 |
| `js/release-changes-data.js`、`js/release-changes.js` | 变更记录 ||

## 页面与入口

## 公共组件与复用边界

保留原租户选择、页面权限、工作台作业模式、日期与时段表单、对话框、消息提示及通用表格样式。

## 数据与配置来源

## 可选交付与流程图位置

## 排除目录

`tools/prototype-loop-orchestrator/`、`.loop-history/`、`inputs/requirement-analysis/`、其他版本目录和已冻结快照均在业务编辑边界之外。框架补齐的根级模板 `js/app.js`、`js/common.js`、`js/nav.js` 和 `mock/data.js` 不承载当前原型业务入口。

> S5 阶段读取真实文件结构后填写本文件。S6 拆分以此为可编辑边界，不得把总控工具包（tools/prototype-loop-orchestrator）纳入业务实现范围。
