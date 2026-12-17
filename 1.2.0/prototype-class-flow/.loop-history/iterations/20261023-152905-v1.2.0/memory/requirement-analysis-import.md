# 需求分析基线导入

- Baseline ID: `ra-云外呼平台-v1.2.0-接入品牌关联租户与同品牌线索流转-b56ec011a4f0eb64`
- Baseline fingerprint: `b56ec011a4f0eb64b40686739906813ebd21b62477a00bf80340215ce5029e2a`
- Manifest SHA-256: `bd2c26fb7d151a9cc35f2a0ba42771ccb659c2da4f5bde55ad4f0e5e5b49cfec`
- Contract: `requirement-analysis-to-prototype@1.0`
- Project: 云外呼平台 v1.2.0 接入品牌关联租户与同品牌线索流转
- Version: 1.2.0
- Frozen at: 2026-10-23T09:02:47+08:00
- Imported at: 2026-10-23T09:12:17+08:00
- Fact policy: 业务范围、功能清单、规则、接口结论和页面规划按冻结事实只读消费；展示决策可在原型 Loop 内补充。
- Wiki policy: LLM Wiki 只在需求分析 Loop 消费；原型不查询知识库、不读取 query/loop-context 正文。来源元数据只作追溯，原始证据只供脚本核验完整性。

## Upstream Gates

| Gate | Status | Approved By | Approved At | Note |
| --- | --- | --- | --- | --- |
| G1 | approved | 用户（call_7cd4598affa94f47ad964d9692a0e792实际答复） | 2026-10-22T17:40:44+08:00 | 用户明确答复“确认范围，进入业务流程细化”；确认8项新增/扩展场景及7项既有/P0承接，共15场景。实际问答及范围摘要见inputs/raw/user-g1-scope-SRC-218.json、runtime/g1-scope-confirmation-20261022.json。接续节点、编码唯一范围、存量接管及权限细则继续S3细化；不是G2/G3或原型实施批准。 |
| G2 | approved | 用户（call_eef9a0ee1eef4516885ebec24e62146a实际答复） | 2026-10-23T08:27:41+08:00 | SRC-221确认主模板必填、备用可选及新记录版本固定，按预配接续点切备用；节点与权限按已展示方案继续。接受新增分类/模板/节点执行关联契约交研发定义联调，保留partial/missing及业务准入、发布前验证。S4接口事实未变，旧风险保留原范围。本次非G3冻结或上线批准。 |
| G3 | approved | 用户（call_31dbbbb543c84e1082059dc8bb6021ed实际答复） | 2026-10-23T09:02:44+08:00 | 用户实际答复“冻结并且删除原来的方案备份”，确认冻结本轮1.2.0的17业务操作/6页、13US/40AC、15场景时序及7流程。已确认的主备/接续、研发补证和前序基底待核安排保留；不是上线批准。实际证据runtime/g3-user-confirmation-revised-120-20261023.json。新包验证后按明确授权删除本版旧需求备份，保留在用原型输入。 |

## Accepted Risks

- `ISSUE-11206` 品牌线索编码的执行映射、幂等及单条完成证明；关联：SRC-183, API-11206, API-11208
- `ISSUE-11207` 既有回传兼容及关联变更的工程边界；关联：SRC-182, API-11202, API-11207, API-11208
- `ISSUE-11211` 串行衔接的真实结束及保存判据；关联：SRC-185, SRC-186, API-11202, API-11203, API-11204, API-11205, API-11206
- `ISSUE-11212` AI与云呼叫的线索及结果接续能力；关联：SRC-185, SRC-186, API-11203, API-11206, API-11208
- `ISSUE-11215` 本方线索传入正式契约待定义确认；关联：SRC-201, SRC-202, API-11209
- `ISSUE-11222` 新分类模板与既有入站、执行及回传的正式关联契约；关联：US-11208, US-11210, SC-11209, SC-11211, SC-11212, API-11203, API-11204, API-11205, API-11206, API-11207, API-11208, API-11209
