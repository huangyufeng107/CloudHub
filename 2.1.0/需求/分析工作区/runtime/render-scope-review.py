from pathlib import Path
import json,html
v=Path(__file__).resolve().parents[3]
r=v/'需求/分析工作区'
e=html.escape
stories=json.loads((r/'memory/normalized-user-stories.json').read_text())['user_stories']
scenes=json.loads((r/'scenarios/scenario-index.json').read_text())['scenarios']
issues=json.loads((r/'runtime/open-items.json').read_text())['items']
state=json.loads((r/'runtime/loop-state.json').read_text())
gates = state['gates']
status = 'G1 场景范围待确认'
if gates['G1']['status'] == 'approved':
    status = 'G1 范围已确认 · G2 接口与业务边界待确认'
if gates['G2']['status'] == 'approved':
    status = 'G1、G2 已确认 · ' + state['run']['current_stage'] + ' ' + state['stages'][state['run']['current_stage']]['name']
if gates['G3']['status'] == 'approved':
    status = 'G3 需求冻结已确认'
if gates['G2']['status'] == 'approved':
    g2_path = '需求/分析工作区/inputs/raw/G2-会话确认记录.md'
    g2_label = 'G2 会话确认'
else:
    g2_path = '需求/分析工作区/outputs/G2-业务与接口边界评审.md'
    g2_label = 'G2 业务与接口边界评审'
g2_entry = f'<a href="{g2_path}">{g2_label}</a>' if (v/g2_path).is_file() else ''
g2_readme = f' · [{g2_label}]({g2_path})' if g2_entry else ''
rows=''.join('<tr><td><small>'+e(x['id'])+'</small><br>'+e(x['requirement_group'])+'</td><td><strong>'+e(x['name'])+'</strong><p>'+e(x['existing_basis'])+'</p></td><td>'+e(x.get('delivery_disposition', x['change_scope']))+'</td><td>'+e('、'.join(x['issue_ids']))+'</td></tr>' for x in scenes)
storyhtml=''.join('<details><summary>'+e(s['id']+' · '+s['title'])+'</summary><p>'+e(s['role']+'：'+s['goal'])+'</p><ul>'+''.join('<li><small>'+e(a['id'])+'</small> '+e(a['statement'])+'</li>' for a in s['acceptance_criteria'])+'</ul></details>' for s in stories)
issuehtml=''.join('<tr><td>'+e(x['id'])+'</td><td>'+e(x['title'])+'</td><td>'+e(x['description'])+'</td><td>'+e(x['owner'])+'</td></tr>' for x in issues)
page='''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>云培育中心 2.1.0 · 需求范围评审</title><link rel="icon" href="../2.0.0/评审原型/base/assets/favicon.svg"><style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#263746;font:15px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}main{max-width:1200px;margin:36px auto;padding:0 24px 40px}a{color:#1677ff;text-decoration:none}a:hover{text-decoration:underline}nav{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:26px}.eyebrow,small{color:#66788a}h1{font-size:30px;margin:8px 0 14px}h2{font-size:20px;margin:0 0 16px}.status{display:inline-block;background:#fff7e6;border:1px solid #ffd591;color:#ad6800;border-radius:5px;padding:3px 12px}.intro{max-width:880px;color:#536579}.card{background:#fff;border:1px solid #dfe5ee;border-radius:10px;padding:24px;margin-top:24px}.summary{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:22px 0}.metric{background:#fff;border:1px solid #e3e8ef;border-radius:8px;padding:16px}.metric strong{display:block;font-size:26px}.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:860px}th,td{padding:14px;text-align:left;vertical-align:top;border-bottom:1px solid #edf0f4}th{background:#fafbfc;white-space:nowrap}td:first-child{min-width:150px}td p{margin:8px 0 0;color:#66788a}details{border-top:1px solid #edf0f4;padding:14px 0}summary{cursor:pointer;font-weight:600}li{margin:8px 0}.notice{background:#fffbe6;border-left:3px solid #faad14;padding:14px 18px}.links{display:flex;gap:16px;flex-wrap:wrap}footer{margin-top:24px;color:#66788a;font-size:13px}@media(max-width:700px){main{padding:0 14px}.summary{grid-template-columns:repeat(2,1fr)}h1{font-size:25px}.card{padding:16px}}
</style></head><body><main><nav><a href="../index.html">返回版本目录</a><a href="../2.0.0/评审原型/index.html">查看 2.0.0 原型底座</a><a href="README.md">本版说明</a>{G2_LINK}<a href="../分析输出/20261214-项目续作核对.md">本轮续作核对</a></nav><div class="eyebrow">云培育中心 · 2.1.0</div><h1>预外呼需求范围评审</h1><span class="status">{STATUS}</span><p class="intro">承接六项预外呼需求。这里可查看本期场景、候选验收和待核事项。2.0.0 的 r18～r22 变更对照以及原型底座复核见 G2 评审。</p>'''
page+='<div class="summary"><div class="metric"><strong>6</strong>原始需求</div><div class="metric"><strong>'+str(len(stories))+'</strong>用户故事 / 操作候选</div><div class="metric"><strong>'+str(sum(len(s['acceptance_criteria']) for s in stories))+'</strong>候选验收条件</div><div class="metric"><strong>'+str(len(issues))+'</strong>未决事项</div></div>'
page+='<div class="notice">G2 确定的业务口径见顶部确认记录。剩余参数和接口证据见本页未决事项。</div>'
page+='<section class="card"><h2>六项需求如何接续 2.0.0</h2><div class="scroll"><table><thead><tr><th>需求 / 场景</th><th>操作与已有基础</th><th>拟迭代范围</th><th>相关未决项</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'
page+='<section class="card"><h2>本版保留的业务边界</h2><ul><li>同轮技术重试与下一轮业务培育分别记录，补导入沿原任务和轮次追溯。</li><li>每轮先判下发，再判续培；结果未知保留待核，已转 AI 仍沿原通话和轮次处理。</li><li>人工评分选席不直接解释为预测接听路由；号码频控、坐席容量与线路配额分别核对。</li><li>沿用客户接通、人工桥接、业务回访及转化的不同统计口径，同通转 AI 不另计独立 AI 外呼。</li><li>保留现有租户及本人权限，不新增独立客户池或重复监控模块。</li></ul></section>'
page+='<section class="card"><h2>用户故事与候选验收条件</h2><p class="intro">以下为原始候选验收。首期归属及 G2 后的验收差异见操作候选草案。</p>'+storyhtml+'</section>'
page+='<section class="card"><h2>未决事项</h2><div class="scroll"><table><thead><tr><th>编号</th><th>事项</th><th>需要明确的内容</th><th>责任方</th></tr></thead><tbody>'+issuehtml+'</tbody></table></div><p class="intro">AliCTI 已确认预测外呼支持多组重呼。首期由运营在供应商后台配置，正式更新回读、拨号前共享日限及异常补导入仍待联调。</p></section>'
page+='<section class="card"><h2>来源与工作记录</h2><div class="links"><a href="需求/分析工作区/outputs/business-scenario-list.md">业务场景清单</a><a href="需求/分析工作区/runtime/feature-candidates.md">操作候选草案</a><a href="需求/分析工作区/sequences/sequence-index.json">交互时序索引</a><a href="需求/分析工作区/outputs/page-structure-atlas.html">页面结构图</a><a href="需求/分析工作区/inputs/raw/2.0.0现状与增量评估.md">2.0.0 现状对照</a><a href="需求/分析工作区/inputs/wiki-context/预外呼六项能力查询-20261202.md">Wiki 能力与缺口</a><a href="需求/分析工作区/inputs/raw/评估建议与待决口径.md">候选口径建议</a><a href="需求/分析工作区/inputs/raw/最新预外呼需求.png">需求截图原件</a></div></section><footer>需求工作版 · 阶段以状态栏和门禁记录为准。</footer></main></body></html>'
(v/'index.html').write_text(page.replace('{STATUS}', e(status)).replace('{G2_LINK}', g2_entry)+'\n')
(v/'README.md').write_text('''# 云培育中心 2.1.0

[打开本版范围评审](index.html) · [查看2.0.0原型底座](../2.0.0/评审原型/index.html) · [本轮续作核对](../分析输出/20261214-项目续作核对.md){G2_README}

**{STATUS}**。[阶段记录](需求/分析工作区/runtime/loop-state.json)

[首期功能与验收](需求/分析工作区/outputs/feature-list.md) · [产品范围与流程](需求/分析工作区/outputs/product-structure-and-business-process-baseline.md) · [核验报告](需求/分析工作区/runtime/verification-report.json)

首期覆盖 9 个业务场景。线路小时额度保留分析和验收依据，首期延期。

## 本版资料

- `需求/分析工作区/` 为本轮唯一可编辑需求分析工作区。
- `需求/分析工作区/memory/normalized-user-stories.json`、`scenarios/scenario-index.json` 为当前故事及场景事实源，评审入口从它们生成。
- `需求/分析工作区/runtime/open-items.json` 保留待决口径和接口缺口，不能用建议值替代确认。
- `需求/分析工作区/inputs/parent-baseline/r17/` 仅归档父需求选定来源，不继承父版本审批。
- `需求/分析工作区/inputs/raw/继承来源与核验.json` 记录父包校验、来源选择和当前2.0.0原型摘要。

本版展示标签为2.1.0，内部版本ID为 `v2.1.0-20261202`。原台账中的 `v2.1.0` 已在历史迁移中对应现有2.0.0；新记录不覆盖该身份。

需求来源包含截图六项、当前2.0.0评审原型、r17冻结需求及12月1日报表增量、限定范围Wiki查询。建议、静态原型行为与供应商已验证能力分别保留。

G2 评审处理业务与接口冲突。G3 冻结后进入正式原型迭代。底座差异继续按 ISSUE-210109 核对。
'''.replace('{STATUS}', status).replace('{G2_README}', g2_readme))
print('rendered',v/'index.html')
