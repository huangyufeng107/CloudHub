# 结构检查（structure_lint）

补 `loop_preflight` 的一个缺口：preflight 只查“文件在不在、内容是不是占位”，
不查“工程结构脏不脏”。结构检查在 S8/S9/final 阶段额外跑一遍，发现重复 id、
跨文件重名全局函数、样式强制覆盖、设计 token 未落地等结构性负债。

## 一、检查项

| 规则 | 级别 | 判定 |
| --- | --- | --- |
| `duplicate-id` | error | 同一 HTML 文档内 `id` 出现 > 1 次（`getElementById` 只会命中第一个） |
| `duplicate-global-function` | error | 同一全局函数名被定义多次（后加载静默覆盖前加载） |
| `important-density` | error / warn | 全站 `!important` 超总量上限为 error；单文件超阈值为 warn |
| `css-var-adoption` | warn | `var(--)` 使用次数 /（使用次数 + 硬编码色值）低于阈值 |
| `breakpoint-sprawl` | warn | `@media` 中 max/min-width 取值种类超过阈值 |
| `oversized-file` | warn | 单文件行数超过阈值 |
| `global-symbols` | warn | 全局作用域符号总数超过阈值 |
| `inline-handlers` | warn | HTML 内联 `onclick=` 一类事件属性过多 |

`window.x = x;` 这类“导出别名”不算重复定义；`:root` 里 `--x: #fff` 的 token 定义
不计入硬编码色值。

## 二、接入方式

`orchestrator/gates.yaml` 的 `structure_lint` 段控制开关、阶段与阈值：

```json
"structure_lint": {
  "enabled": true,
  "mode": "warn",
  "stages": ["s8", "s9", "final"],
  "limits": { "duplicate_id": 0, "important_total_error": 400 }
}
```

- `mode: "warn"`（默认）：问题写进 preflight 的 `warnings`，**不阻断阶段**。用于先观察两轮。
- `mode: "block"`：`severity=error` 的问题进入 `errors`，随阶段门禁一起阻断。
- `stages` 控制在哪几个阶段执行；S8 是全局验证，通常从这里开始就够。

生成项目里由 `create_project.py` 复制为 `tools/structure_lint.py`，与
`tools/loop_preflight.py` 同目录；`--sync-runtime` 可把旧项目补齐。

## 三、单独运行

```bash
python3 tools/structure_lint.py .                    # 人读报告
python3 tools/structure_lint.py . --json             # 机器读报告
python3 tools/structure_lint.py . --mode warn        # 只报告，退出码恒为 0
python3 tools/structure_lint.py . --limit important_total_error=800
```

退出码：`0` 通过或 warn 模式；`1` block 模式存在 error；`2` 目标目录无效。

## 四、与视觉铁律的关系

`docs/multi-terminal-prototype.md` 第四节规定的是“长什么样”（图标、双顶栏、
Toast 避让、标签不断行）；本检查管的是“修起来有多贵”（重复实现、强制覆盖、
token 未落地）。两者互补：前者防一次做错，后者防越改越乱。

## 五、阈值为什么是这些数

阈值不是标准答案，是先按“一个健康原型工程”的常见量级给的初值：

- `!important` 400 总量：超过这个量，说明样式层在靠强制覆盖打架。
- CSS 变量采用率 25%：参考脚手架自身是 28.2%，30% 会把团队自己的基线判成问题；25% 才是“明显没在用 token”的信号。
- 断点 8 种：正常设计体系 3–5 档，超过 8 档说明是逐页补丁。
- 单文件 3000 行：单文件到这个量级，编辑、评审、合并都开始失真。

按项目实际情况用 `limits` 调整，不要为了通过而调高——先看它报什么，再决定是修还是改阈值。
