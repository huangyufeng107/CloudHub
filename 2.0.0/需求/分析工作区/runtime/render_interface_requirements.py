#!/usr/bin/env python3
"""Render the first-party interface requirements from the canonical S4 index."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
STANDARD = Path('/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts/render_documents.py')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def cell(value):
    if value is None:
        return '待工程合同明确'
    if isinstance(value, list):
        value = '、'.join(str(item) for item in value)
    return str(value).replace('|', '\\|').replace('\n', '<br>')


def render():
    index = read(ROOT / 'interfaces/interface-index.json')
    records = index['interfaces']
    assert records
    scenes = [scene for scene in read(ROOT / 'scenarios/scenario-index.json')['scenarios']
              if scene.get('scope', 'in_scope') == 'in_scope']
    flow_count = len(read(ROOT / 'memory/business-rules.json')['business_flows'])
    expansion = index.get('expansion_review')
    current_review = index.get('current_review', {})
    state = read(ROOT / 'runtime/loop-state.json')
    basis_approved = state['gates']['G2']['status'] == 'approved'
    common = {key: index[key] for key in ('shared_contracts', 'external_dependencies', 'implementation_baseline')}
    common_digest = hashlib.sha256(json.dumps(common, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    if index.get('shared_contract_fingerprint') != common_digest:
        raise ValueError('共同合同已变化，需在S4按受控流程重新核对并绑定。')
    for api in records:
        if api.get('shared_contract_ref', {}).get('sha256') != common_digest:
            raise ValueError(f'共同合同绑定失配：{api["id"]}')
    subprocess.run([sys.executable, str(STANDARD), str(ROOT), '--kind', 'interfaces'],
                   check=True, capture_output=True, text=True)
    target = ROOT / 'outputs/system-sequence-interface-verification-matrix.md'
    standard = target.read_text(encoding='utf-8')
    metadata = standard.split('S4 先按业务场景')[0].splitlines()[2:]
    groups = {
        'read_query': '查询', 'configuration_command': '配置维护',
        'internal_query': '内部依据评估',
        'internal_command_coordination': '内部业务操作协调',
        'trusted_fact_processing': '可信事实计量',
        'operation_command': '业务操作',
        'source_intake': '来源接入',
        'source_handoff': '来源交接',
        'telephony_operation': '电话操作',
    }
    lines = ['# 本方待开发接口需求与合同草案', '', *metadata, '',
             '## 实现基线与本次交付', '',
             f'2.0 原型提供产品设计依据。当前按已确认的 {len(scenes)} 项场景、{flow_count} 条业务流程和业务规则核对接口责任。', '',
             f'本版共 **{len(records)} 项逻辑合同**。`partial` 表示已有业务要求或局部证据，实际工程协议待核。`missing` 表示缺真实接口材料。', '',
             ('G2已确认这份本方需求作为交互时序的设计依据；具体工程协议与实现状态保持待细化。' if basis_approved else '当前本方需求边界等待G2确认。'), '',
             '逻辑条目表达责任边界，物理调用拆分由工程设计决定。本文没有定义现成URL、HTTP方法或认证协议，也不据原型函数推定服务存在。', '',
             ]
    if current_review:
        summary = current_review.get('summary', [
            '新增本方培育任务处理合同 API-21026。复用 API-21010 只读核对原处理结果。',
            '接入和交接以实际业务数据、来源键与已明确归口为准，四项外部协议继续待核。',
            '普通导入的实际入口、回流事件、在途匹配范围、合并字段及新任务如何衔接流转继续核对。',
        ])
        if basis_approved:
            summary = [note.replace('G2本轮待确认', '本轮G2已确认') for note in summary]
        lines += ['## 本轮接口差异', '',
                  *['- ' + note for note in summary],
                  f'- [本轮证据定位](../{current_review["reference"]}) · [G2评审](../{current_review["review"]})', '']
    if current_review.get('product_review_ref'):
        product = read(ROOT / current_review['product_review_ref'])
        lines += ['## 本轮业务数据与结果责任', '',
                  product.get('review_scope_note', '本轮核对产品层的数据、权限和结果，不要求先交付工程实现或联调证据。具体配置和生效规则的待定项继续保留。'), '',
                  '| 业务对象 | 负责方 | 已明确的数据 | 返回结果 |', '|---|---|---|---|']
        for row in product['data_objects']:
            lines.append('| ' + ' | '.join(cell(row[k]) for k in ('object', 'owner', 'known_fields', 'result')) + ' |')
        lines += ['', '### 权限边界', '', '| 主体 | 允许范围 | 边界 |', '|---|---|---|']
        for row in product['permission_matrix']:
            lines.append('| ' + ' | '.join(cell(row[k]) for k in ('actor', 'allowed', 'boundary')) + ' |')
        lines += ['', '### 业务待定项', '', '| 编号 | 事项 | 仍需明确 | 已有边界 |', '|---|---|---|---|']
        for row in product['pending_items']:
            lines.append('| ' + ' | '.join(cell(row[k]) for k in ('id', 'topic', 'product_open', 'already_defined')) + ' |')
        lines += ['', f'[逻辑样例与业务核对](../{current_review["product_review_ref"]})。这里的核对不代表真实服务或联调验证。', '']
    sequence_title = '引用时序'
    if current_review:
        sequence_index = read(ROOT / 'sequences/sequence-index.json')
        active_fingerprint = state['gates']['G2'].get('interface_fingerprint')
        if not basis_approved or sequence_index.get('interface_fingerprint') != active_fingerprint:
            sequence_title = '引用时序（上轮，待复核）'
    lines += [
             '## 能力清单', '',
             f'| ID | 能力 | 责任分组 | 交互类型 | 来源场景 | {sequence_title} | 核验状态 | 设计／实现 |',
             '|---|---|---|---|---|---|---|---|']
    for api in records:
        lines.append('| ' + ' | '.join(cell(value) for value in [api['id'], api['name'], api['contract_group'],
                     groups[api['interaction_type']], api['source_scenario_ids'], api['used_by_sequence_ids'], api['verification_status'], '草案／待落实']) + ' |')
    lines += ['', '## 本方与外部依赖边界', '', '| 对象 | 当前责任与边界 |', '|---|---|',
              '| 本方待开发系统 | 实现身份与对象范围、成员外部关联、排班、配额、事项及计量事件、结果核对等需求 |']
    for dependency in index['external_dependencies']:
        lines.append(f'| {cell(dependency["name"])} | {cell(dependency["scope"])} |')
    if expansion:
        for boundary in expansion['external_boundaries']:
            lines += ['', '- ' + boundary]
    lines += ['', '## 共用合同要求', '']
    titles = {'identity_and_scope': '身份与对象范围', 'states': '状态表达',
              'request_result_requirements': '同次请求与结果核对',
              'trusted_fact_requirements': '可信事实与计量',
              'engineering_decisions': '工程合同待细化项'}
    for key, title in titles.items():
        lines += ['### ' + title, '']
        lines += ['- ' + item for item in index['shared_contracts'][key]]
        lines += ['']
    lines += ['字段约定：' + index['shared_contracts']['field_required_semantics'], '',
              '班次边界草案：北京时间自然日；班次采用开始含、结束不含，作为本方工程合同评审提案。日期及固定时段来自已确认业务规则，不新增跨日班次。', '',
              '## 逐项输入输出与处理要求', '']
    for api in records:
        lines += ['### ' + api['id'] + ' ' + api['name'], '',
                  '提供责任：' + api['provider'] + '。', '',
                  '来源场景：' + cell(api['source_scenario_ids']) + '。规则：' + cell(api['rule_ids']) + '。', '',
                  f'核验状态为 {api["verification_status"]}。' + api['verification_scope'], '',
                  '**输入**', '', '| 字段 | 逻辑类型 | 适用时必需 | 业务含义／条件 |', '|---|---|---|---|']
        for field in api['request_fields']:
            required = '是' if field['required'] else '按条件'
            description = field['description'] + ' 条件：' + field['required_when']
            lines.append('| ' + ' | '.join(cell(v) for v in [field['name'], field['type'], required, description]) + ' |')
        lines += ['', '**输出**', '', '| 字段 | 逻辑类型 | 适用时必需 | 业务含义／条件 |', '|---|---|---|---|']
        for field in api['response_fields']:
            required = '是' if field['required'] else '按条件'
            description = field['description'] + ' 条件：' + field['required_when']
            lines.append('| ' + ' | '.join(cell(v) for v in [field['name'], field['type'], required, description]) + ' |')
        lines += ['', '**权限与调用身份**', '', api['auth'], '', '**处理约束**', '']
        lines += ['- ' + item for item in api['requirements']]
        lines += ['', '**失败、未知与冲突**', '']
        lines += ['- ' + item for item in api['errors']]
        lines += ['', '重复保护：' + api['idempotency'], '',
                  '时限与限流：具体数值待工程合同明确；超时按未知核原请求，不能假报失败并换ID重发。', '',
                  '相关问题：' + cell(api['issue_ids']) + '。', '',
                  '需求来源：' + cell(api['source_refs']) + '。', '']
    lines += [f'## {len(scenes)} 项场景的能力覆盖', '', '| 场景 | 所需逻辑能力 |', '|---|---|']
    for scene in scenes:
        ids = [api['id'] for api in records if scene['id'] in api['source_scenario_ids']]
        lines.append(f'| {cell(scene["id"] + " " + scene["name"])} | {cell(ids)} |')
    lines += ['', '## 工程待办与处置', '', '| ID | 问题 | 当前处理 |', '|---|---|---|']
    for issue in read(ROOT / 'runtime/open-items.json')['items']:
        if issue['status'] == 'open':
            lines.append('| ' + ' | '.join(cell(v) for v in [issue['id'], issue['title'], issue['description']]) + ' |')
        elif issue['status'] == 'accepted_risk':
            lines.append('| ' + ' | '.join(cell(v) for v in [issue['id'], issue['title'], '用户已确认。' + issue['resolution']]) + ' |')
    approval = current_review.get('approval_evidence', 'runtime/g2-user-confirmation.json')
    lines += ['', '## G2 需求依据与工程后续', '',
              (f'- 已确认以当前 {len(records)} 项逻辑合同为 {len(scenes)} 项场景开展交互时序。 [G2 记录](../{approval})' if basis_approved else '- 当前接口边界等待本轮 G2 确认。'),
              '- 研发落实标识格式、物理协议与认证、可信事实来源及一致性实现。',
              '- 接口条目记录待开发的逻辑合同。实际接口以工程合同及联调结果为准。', '',
              '本文件由interfaces/interface-index.json通过runtime/render_interface_requirements.py生成，具体状态以当前结构化索引为准。', '']
    if expansion:
        lines += ['- 首批接口风险处置对应当时的 15 项合同。续篇新增及复用关联按本轮材料确认。 [首批 G2 记录](../runtime/first-batch-review-20261105/runtime/g2-user-confirmation.json)',
                  '- 续篇工程证据见 [电话事件与历史接口参考](../inputs/interface-documents/dcc-telephony-and-legacy-contract-reference-20261105.md)。', '']
    target.write_text('\n'.join(lines), encoding='utf-8')
    return target


if __name__ == '__main__':
    path = render()
    print(json.dumps({'output': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}, ensure_ascii=False))
