# 项目结构摘要

## 可编辑业务文件清单

| 路径 | 类型 | 责任 | 可编辑原因 |
| --- | --- | --- | --- |
| index.html | config | 接入 2.1.0 演示组件和数据 | 入口加载本轮实现 |
| js/predictive-review.js | component | 现有页面内演示状态和交互 | 维护四个演示区域 |
| mock/predictive-review.js | mock | 脱敏任务和通话样例 | 演示数据与业务组件分离 |
| base/js/modules/cloud.bundle.js | component | 任务编辑与班长监控及坐席工作台 | 在原页面接入局部演示组件 |
| js/skynet-config-pages.js | page | 业务分配规则 | 在原页核对评分策略运行结果 |

## 页面与入口

- 入口 index.html。导航继续使用 base/js/nav.js 和 js/menu-layout.js。
- PAGE-2205 预外呼任务沿云呼叫模块入口。PAGE-2202 坐席工作台沿云呼叫模块的外呼坐席与班长监控标签。
- PAGE-21011 分配规则沿 js/skynet-config-pages.js，使用现有二级导航。

## 公共组件与复用边界

- 复用已有列表、折叠区域、表单、按钮、提示样式。演示组件按租户隔离并运行于内存。
- AliCTI 配置在本页只回读模拟结果。实际供应商配置、联调和生产启用留到开发。

## 数据与配置来源

- 本地样例集中在 mock/predictive-review.js。业务约束来自已导入的冻结包。导航沿 config/nav.json 和现有页面注册。

## 可选交付与流程图位置

- 本轮未请求标注、原型说明文档或新增业务图集。保留冻结页面结构图入口与 related-systems/index.html。

## 不纳入实现/交付的目录

- tools/prototype-loop-orchestrator/ 为流程工具。inputs/requirement-analysis/ 为只读基线。
