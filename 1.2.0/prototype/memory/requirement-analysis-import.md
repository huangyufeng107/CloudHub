# 需求分析基线导入

- Baseline ID: `ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-564ca68ff7b5d6c7`
- Baseline fingerprint: `564ca68ff7b5d6c7b9845d5fd5f771eb4581dc8d08c2fb681ae282fd2571133a`
- Manifest SHA-256: `65983c3a228bc41dd47300da1a2a13b7fda7e62ef5700fb0306f0646aae6802e`
- Contract: `requirement-analysis-to-prototype@1.0`
- Project: 云外呼平台 v1.2.0 接入品牌关联租户与同品牌线索流转
- Version: 1.2.0
- Frozen at: 2026-10-21T15:40:54+08:00
- Imported at: 2026-10-21T16:07:12+08:00
- Fact policy: 业务范围、功能清单、规则、接口结论和页面规划按冻结事实只读消费；展示决策可在原型 Loop 内补充。
- Wiki policy: LLM Wiki 只在需求分析 Loop 消费；原型不查询知识库、不读取 query/loop-context 正文。来源元数据只作追溯，原始证据只供脚本核验完整性。

## Upstream Gates

| Gate | Status | Approved By | Approved At | Note |
| --- | --- | --- | --- | --- |
| G1 | approved | 用户（SRC-192实际答复） | 2026-10-21T13:42:17+08:00 | 用户原话“确认这6项，进入业务流程细化”；范围为SC11201至11206，在途/重复/执行衔接/权限继续S3细化。真实证据inputs/raw/user-g1-confirmation-SRC-192.json；不是G2/G3批准。 |
| G2 | approved | 用户（复用SRC-203真实批准，接口指纹相同） | 2026-10-21T15:15:32+08:00 | SRC206仅细化内部首次关联规则；runtime/s4-recheck-SRC-206.json证明接口事实与SRC203批准完全相同。沿用继续产品设计/执行侧研发联调原授权，非新批准或扩风险。 |
| G3 | approved | 用户（实际答复 call_78681ed6c5f94692bddb2f265dfa6f9d） | 2026-10-21T15:40:04+08:00 | 用户明确答复：确认冻结 1.2.0 需求基线。冻结当前7项功能、4页产品需求，保留SRC203/209研发补证安排及ISSUE11214前序正式基底待核限制；实际问答及已审指纹见runtime/g3-user-confirmation-120.json。本批准不表示原型实施或生产发布批准。 |

## Accepted Risks

- `ISSUE-11206` 品牌线索编码的执行映射、幂等及单条完成证明；关联：SRC-183, API-11206, API-11208
- `ISSUE-11207` 既有回传兼容及关联变更的工程边界；关联：SRC-182, API-11202, API-11207, API-11208
- `ISSUE-11211` 串行衔接的真实结束及保存判据；关联：SRC-185, SRC-186, API-11202, API-11203, API-11204, API-11205, API-11206
- `ISSUE-11212` AI与云呼叫的线索及结果接续能力；关联：SRC-185, SRC-186, API-11203, API-11206, API-11208
- `ISSUE-11215` 本方线索传入正式契约待定义确认；关联：SRC-201, SRC-202, API-11209
