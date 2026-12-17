# D联络云 2.0.0 评审原型协作规则

@memory/project.md
@memory/business-rules.md
@memory/feature-list.md
@memory/source-materials.md
@memory/open-items.md

- 使用 `index.html` 的现有应用壳和 `base/` 静态底座。业务扩展沿 `js/`、`assets/` 的现有组织方式。角色和数据范围沿 `js/session-store.js` 与当前租户上下文核定。
- `inputs/requirement-analysis/` 保留业务资料供历史追溯。实际展示决策见 `docs/decisions.md`。
- 验证时从工作区根目录起本地 HTTP 服务，打开评审原型的 `index.html`，核对上层版本导航、静态资源、业务状态变化及角色权限。修改 JavaScript 后用 `node --check` 校验受影响文件。
