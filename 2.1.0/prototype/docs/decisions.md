# 项目决策记录

## D-001 静态原型架构

使用 HTML、CSS 和原生 JavaScript，不引入构建工具，除非后续需求明确要求。

## 冻结需求分析基线作为原型事实源

- Marker: `analysis-baseline:6ab3ba488267f02f67da23da22fb17cb8423927935f2f6c5499346f4474aea06`
- Baseline: `ra-云培育中心-de8f3f6e742d1404`
- Fingerprint: `de8f3f6e742d1404997b2c6587a43169300325e3502140bd1befab3a5e2c98a0`
- Decision: 业务范围、规则、功能清单、接口结论、页面规划和图集均只读复用；原型 Loop 只新增展示与交互实现决策。
- Change rule: 任何业务事实变化都返回需求分析 Loop，并以新的 G3 冻结包开启新的原型迭代。
