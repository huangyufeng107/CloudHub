#!/usr/bin/env python3
"""Render the S2 review from the scenario index and scope details."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
STANDARD_RENDERER = Path('/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts/render_documents.py')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def cell(value):
    if isinstance(value, list):
        value = '、'.join(value)
    return str(value).replace('|', '\\|').replace('\n', '<br>')


def render():
    index = read(ROOT / 'scenarios/scenario-index.json')
    details = []
    withdrawn = []
    for item in index['scenarios']:
        detail = read(ROOT / item['file'])
        for key in ('id', 'name', 'change_type', 'source_story_ids', 'priority'):
            if detail[key] != item[key]:
                raise ValueError(f'Index/detail mismatch: {item["id"]}/{key}')
        if item.get('scope', 'in_scope') == 'in_scope':
            details.append(detail)
        else:
            withdrawn.append(detail)

    subprocess.run(
        [sys.executable, str(STANDARD_RENDERER), str(ROOT), '--kind', 'scenarios'],
        check=True, capture_output=True, text=True,
    )
    target = ROOT / 'outputs/business-scenario-list.md'
    standard = target.read_text(encoding='utf-8')
    prolog, _, body = standard.partition('| ID |')
    trace_table = ('| ID |' + body).split('## 汇总')[0].strip()
    new = sum(d['change_type'] == 'new' for d in details)
    affected = len(details) - new
    state = read(ROOT / 'runtime/loop-state.json')
    approved = state['gates']['G1']['status'] == 'approved'
    flow_ready = state['stages']['S3']['status'] in {'in_progress', 'passed'} and all(
        d.get('main_flow') and d.get('flow_diagram') for d in details
    )
    business = read(ROOT / 'memory/business-rules.json')
    scope_status = 'G1场景范围已获用户确认' if approved else '等待G1场景范围确认'
    lines = [prolog.rstrip(), '',
             '本清单覆盖 2.1 首批账号与坐席基础及续篇 DCC 合并范围。2.0 原型提供共用产品设计依据。', '',
             '实现基线澄清：2.0仅有原型，尚未开发且没有接口文档。这里继承的是产品方案与业务规则；保存、核权、计量、事件及结果核对均描述待开发目标行为，不证明现成后端存在。新增/受影响是相对原型方案的变化分类。', '',
             f'共 **{len(details)} 个场景，{new} 个新增、{affected} 个受影响**。{scope_status}。', '',
             '“受影响”指原业务办理意图已有，合并后的变化责任在对应场景中列明。', '',
             '## 场景总览', '',
             '| ID | 类型 | 场景 | 主要参与方 | 触发 | 完成结果 |',
             '|---|---|---|---|---|---|']
    for d in details:
        kind = '新增' if d['change_type'] == 'new' else '受影响'
        lines.append('| ' + ' | '.join(cell(v) for v in [d['id'], kind, d['name'], d['actors'], d['trigger'], d['expected_result']]) + ' |')

    if withdrawn:
        lines += ['', '## 已撤回场景', '', '| ID | 原场景 | 处置依据 |', '|---|---|---|']
        for detail in withdrawn:
            lines.append('| ' + ' | '.join(cell(v) for v in [detail['id'], detail['name'], detail.get('disposition', {}).get('reason', '已移出本期范围')]) + ' |')

    lines += ['', '## 沿用2.0的共用基础', '', '| 基础 | 本轮处理 |', '|---|---|']
    for item in index['shared_foundation']:
        lines.append(f'| {cell(item["name"])} | {cell(item["basis"])} |')
    lines += ['', '账号登录、切租户、角色和坐席关联只作为相关场景的前置与范围约束引用，不重复列成新增场景。', '',
              '## 本轮不展开的范围', '']
    lines += ['- ' + value for value in index['out_of_scope']]
    if index.get('scope_pending'):
        lines += ['', '## 仍待确定的范围与规则', '']
        lines += ['- ' + value for value in index['scope_pending']]
    if flow_ready:
        lines += ['', '## 跨场景业务流程', '',
                  '以下步骤表达业务责任和先后，不代表新增服务拆分或真实接口已经接通。', '']
        for flow in business['business_flows']:
            lines += [f'### {flow["id"]} {flow["name"]}', '',
                      '关联场景：' + cell(flow['scenario_ids']) + '。', '']
            lines += [f'{i}. {value}' for i, value in enumerate(flow['steps'], 1)]
            lines += ['']
    lines += ['', '## 逐场景范围与分支', '']
    for d in details:
        kind = '新增' if d['change_type'] == 'new' else '受影响'
        lines += [f'### {d["id"]} {d["name"]}', '',
                  f'类型：{kind}；优先级建议：{d["priority"]}。', '',
                  '**前置范围**', '']
        lines += ['- ' + value for value in d['preconditions']]
        if flow_ready:
            lines += ['', '**主流程**', '', '| 步骤 | 责任方 | 业务动作 | 处理结果 | 规则 |', '|---:|---|---|---|---|']
            for step in d['main_flow']:
                lines.append('| ' + ' | '.join(cell(v) for v in [step['step'], step['actor'], step['action'], step.get('system_response', '—'), step.get('rule_ids', [])]) + ' |')
            lines += ['', '**备选与异常路径**', '', '| 路径 | 条件 | 处理 |', '|---|---|---|']
            for path in d.get('alternate_flows', []):
                lines.append('| ' + ' | '.join(cell(v) for v in [path['id'], path['condition'], path['steps']]) + ' |')
            lines += ['', '**办理后状态**', '']
            lines += ['- ' + value for value in d.get('postconditions', [])]
        lines += ['', '**关键正常、异常与边界分支**', '']
        lines += ['- ' + value for value in d['key_variants']]
        lines += ['', '**2.1变化责任**', '']
        lines += ['- 新增能力：' + value['name'] for value in d['delta_capabilities']]
        lines += ['- 范围边界：' + value for value in d['boundaries']]
        lines += ['', 'UI承接：' + d['ui_bearing'], '',
                  '主要故事：' + cell(d['primary_story_ids']) + '。', '',
                  '继承前置：' + cell(d['inherited_story_ids']) + '。', '',
                  '支撑条件故事：' + (cell(d.get('supporting_story_ids', [])) or '无') + '。', '',
                  '验收来源：' + cell(d['source_acceptance_ids']) + '。', '',
                  '关联问题：' + (cell(d['issue_ids']) if d['issue_ids'] else '无新增未决项') + '；当前状态见文末问题表。', '']

    if flow_ready:
        lines += ['## 共用业务规则', '', '| ID | 规则 | 当前口径 |', '|---|---|---|']
        for rule in business['business_rules']:
            lines.append('| ' + ' | '.join(cell(v) for v in [rule['id'], rule['name'], rule['statement']]) + ' |')
        lines += ['']

    issues = read(ROOT / 'runtime/open-items.json')['items']
    lines += ['## 问题与核验状态', '', '| ID | 状态 | 问题 | 当前处理 |', '|---|---|---|---|']
    for issue in issues:
        label = {'open': '未决', 'resolved': '已解决', 'accepted_risk': '已接受风险'}[issue['status']]
        current = issue.get('resolution') if issue['status'] == 'resolved' else issue['description']
        lines.append('| ' + ' | '.join(cell(v) for v in [issue['id'], label, issue['title'], current]) + ' |')
    lines += ['', '这些未决项不因场景范围确认而自动解决；接口及最终冻结仍须逐项收敛。', '',
              '## 追溯索引', '', trace_table, '',
              '## 当前评审范围', '']
    if approved:
        approval_evidence = index.get('scope_approval', {}).get('evidence', 'runtime/g1-user-confirmation.json')
        lines += [f'- 本轮已确认 {len(details)} 项场景的范围。 [G1 记录](../{approval_evidence})']
    else:
        lines += [f'- 当前 {len(details)} 项场景的范围、遗漏、重复、粒度与优先级等待 G1 确认。']
    if flow_ready:
        flow_evidence = state['stages']['S3'].get('evidence', ['runtime/s3-flow-verification.json'])[0]
        lines += [f'- 已展开 {len(business["business_flows"])} 条跨场景流程、{len(details)} 份主流程及备选路径和责任泳道结构。 [S3 核验](../{flow_evidence})']
        if state['gates']['G2']['status'] == 'approved':
            lines += ['- 需求已获 G2 确认可作时序设计依据。 [交互时序设计](interaction-sequence-design.md)']
        elif state['stages']['S4']['status'] == 'passed':
            lines += ['- S4 接口核验已通过，等待 G2 确认。 [本轮接口核验矩阵](system-sequence-interface-verification-matrix.md)']
        else:
            lines += ['- 外部接口与本方待开发合同在 S4 核验。 [上轮接口核验矩阵](system-sequence-interface-verification-matrix.md)']
    else:
        lines += ['- 后续：G1确认后展开S3业务流程与场景明细。']
    diagram_policy = read(ROOT / 'memory/diagram-deliverables.json')['requested']
    if diagram_policy['interaction_sequence']:
        lines += ['- 时序图采用原生 SVG。 [交互时序图集](interaction-sequence-atlas.html)']
    if not diagram_policy['business_flow']:
        lines += ['- 业务流程按结构化场景和本页责任路径评审。']
    lines += ['',
              '生成依据：scenarios/scenario-index.json及对应SC范围文件；由runtime/render_scenario_review.py同源生成。', '']
    target.write_text('\n'.join(lines), encoding='utf-8')
    return target


if __name__ == '__main__':
    path = render()
    print(json.dumps({'output': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}, ensure_ascii=False))
