# 2.0 基础版本身份规则参考

来源：/Users/huhaowen/Documents/038-云外呼平台/Demo_Protype_2/2.0.0/需求/核心需求确认摘要.md

原文件 SHA-256：bb898ba845fbbb846f4d26637aa24b73be6f3c2d90fe3681944a801ecd62c623

2.0 已整合 AI 生产账号的身份体系是 2.1.0 的基础，依据本轮澄清 SRC-21006 延续现有账号及历史归属。本文件保留此前规则摘录作为追溯依据，具体条款需与 2.0 当前事实对齐；不将“以云呼叫为主”解释为替换原身份基准，也不把旧摘要整体视为最新服务已核验结论。以下来源原文保持不变。

**CBR-007　存量身份基准**

以AI生产账号、租户及历史归属为存量身份基准，云呼叫映射接入。具体跨服务身份匹配和认证实现不在本次冻结中。

确认依据：[SRC-2007／## C15 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C16 ](分析工作区/inputs/user-confirmations.md)

**CBR-008　多租户登录**

先验证账号，再进入有权租户；单租户直接进入，多租户首次选择，之后恢复上次仍合法的租户，并允许从顶栏切换。

确认依据：[SRC-2037／## 名称与多租户](分析工作区/inputs/user-four-area-and-reuse-directions-20261017.md)

**CBR-009　模块独立开通**

AI外呼、云呼叫按租户独立开通，支持单独或同时使用，分别满足各自资源条件；已有AI生产开通与启停状态沿用。

确认依据：[SRC-2007／## C17 ](分析工作区/inputs/user-confirmations.md)

**CBR-010　超管与租户管理员分工**

租户模块开通归超管；具成员管理权限的租户管理员，在本租户已开通模块及允许的业务角色范围内为成员授权。

确认依据：[SRC-2007／## C19 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C20 ](分析工作区/inputs/user-confirmations.md)

**CBR-011　成员模块权限分开**

同一账号在同一租户的AI、云呼叫业务权限分别授予，可拥有不同角色；公共管理权限按对应管理规则控制。

确认依据：[SRC-2007／## C18 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C20 ](分析工作区/inputs/user-confirmations.md)

**CBR-012　全局与租户停用范围**

租户管理员停用本租户访问，超管停用整个登录账号；本租户停用不影响该账号其他租户授权，历史任务、通话和操作记录保留。

确认依据：[SRC-2007／## C30 ](分析工作区/inputs/user-confirmations.md)

**CBR-020　公共对象统一维护**

统一管理系统账号、租户基础资料、公共业务分类和本租户黑名单，避免两套独立维护；供应商账号、机器人、人工坐席和专业执行配置仍在原模块维护。

确认依据：[SRC-2007／## C02 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C03 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C04 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C05 ](分析工作区/inputs/user-confirmations.md)；[SRC-2038／## 原交互复用](分析工作区/inputs/user-four-area-and-reuse-directions-20261017.md)

**CBR-032　品牌与租户关系**

每租户至多关联一个品牌，每品牌至多一个总部并可关联多个独立门店；新建业务租户必选品牌，历史未关联租户保留原功能并逐步补齐。

确认依据：[SRC-2007／## C12 ](分析工作区/inputs/user-confirmations.md)；[SRC-2007／## C13 ](分析工作区/inputs/user-confirmations.md)；[SRC-2081／whole confirmation question and answer](分析工作区/inputs/user-v120-inheritance-20261021.json)；[SRC-2082／facts/memory/business-rules.json/content/business_rules[id=BR-11202]](分析工作区/inputs/v120-frozen-facts-20261021.json)；[SRC-2082／facts/memory/business-rules.json/content/business_rules[id=BR-11203]](分析工作区/inputs/v120-frozen-facts-20261021.json)

**CBR-033　品牌管理职责与关联列表**

品牌资料和品牌／总部／门店关联由具相应对象范围的超管维护，租户管理员只读本租户归属；提供有权关联租户基础资料列表，同品牌不自动授予跨租户业务或任务权限。

确认依据：[SRC-2081／whole confirmation question and answer](分析工作区/inputs/user-v120-inheritance-20261021.json)；[SRC-2082／facts/memory/business-rules.json/content/business_rules[id=BR-11201]](分析工作区/inputs/v120-frozen-facts-20261021.json)；[SRC-2043／whole confirmation question and answer](分析工作区/inputs/user-decision-brand-related-tenants-20261017.json)
