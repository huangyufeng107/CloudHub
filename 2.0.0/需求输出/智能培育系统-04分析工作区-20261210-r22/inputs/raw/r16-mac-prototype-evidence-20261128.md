# r16 Mac 本地评审原型核验证据｜2026-11-28

- 对应 2.0.0／评审原型，原本在云端通过离线包复验后定向合入 Mac，未发布 GitHub/GitLab，未修改程序代码版或 r15 冻结包。
- Node 验证稳定字段 ID、两规则各自取值、错别名缺字段并过滤、旧规则默认名兼容、规则内重复、旧版本及请求重送、手工路径和权限隔离。Mac 合入后运行 29 项来件回归。
- Chrome 针对原型操作验证了配置入口、同规则重复编码拦截、保存后回显；早先在云端解压包执行两个模拟来源，并回查来件。Mac 最终弹窗在 1440px 与 390px 检查表头、输入、行高、横向范围和底部操作。都是模拟验证，不等于生产联调。
- 下列摘要绑定当前 Mac 文件（只读采集）：

- `index.html`：658b4f85e6d1004f15b35fef91326ccbe6dcbb09997a6734dc8ce49c5224dd7d
- `assets/skynet-config.css`：01fbd607735a1afe238f0841a398b764f3e88e4444696a48e77894a9ea14916f
- `js/skynet-config-pages.js`：71eae842f97766ee5d06046e9ab3a5a92dddf808823b7ce23aace761aff29b63
- `js/skynet-config.js`：fe060130dc3f2c0e20e2c8a4939814bddb74036458e922401eeb96c5a844d2a2
- `js/skynet-intake.js`：bdfe8015ee4536c853771fa8d98bb6ea556c8de0c27b49a31e45640bc863351e
- `js/inline-intake.js`：6bfece76d4e9c2914810451cf339a57e253c11946093b195ee110376923c1714
- `js/foundation-dictionary-fields.js`：ab38c404d5748d87c5113158ff12326013e96d76655491d6ba47e1567b92153d
- `base/js/modules/cloud.bundle.js`：445f0bc756e7af163a1dcc7cc9dacad56ca178ffb4332ef5bc13b4ab1f8499b4
