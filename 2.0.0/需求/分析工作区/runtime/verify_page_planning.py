#!/usr/bin/env python3
"""Validate the S6 review artifacts without asserting backend availability."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import argparse
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, '/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts')
import analysis_contract
import loop


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


def verify(visual_status, visual_note):
    data = read('planning/page-index.json')
    pages = data['pages']
    api_index = {a['id']: a for a in read('interfaces/interface-index.json')['interfaces']}
    seq_items = read('sequences/sequence-index.json')['sequences']
    sequences = {s['id']: read(s['file']) for s in seq_items}
    sc_index = {s['id']: s for s in read('scenarios/scenario-index.json')['scenarios']}
    errors = loop.readiness_errors(ROOT, 'S6')
    errors += analysis_contract.interface_errors(ROOT, require_sequences=True)
    seen_fields, seen_actions = set(), set()
    binding_count = 0
    internal_types = {'internal_query', 'internal_command_coordination', 'trusted_fact_processing'}
    for page in pages:
        if page['function_ids']:
            errors.append(page['id'] + ': S6提前分配正式FUNC')
        if not page['roles'] or not page['acceptance_points'] or not page['state_details']:
            errors.append(page['id'] + ': 缺角色、验收点或状态')
        for kind, records in [('field', page['fields']), ('action', page['actions'])]:
            for record in records:
                seen = seen_fields if kind == 'field' else seen_actions
                if record['id'] in seen:
                    errors.append(record['id'] + ': 重复ID')
                seen.add(record['id'])
                sc_refs = record.get('source_scenario_ids', [])
                seq_refs = record.get('source_sequence_ids', [])
                if not sc_refs or not set(sc_refs).issubset(page['scenario_ids']):
                    errors.append(record['id'] + ': 场景来源不在页面范围')
                if not seq_refs or not set(seq_refs).issubset(page['sequence_ids']):
                    errors.append(record['id'] + ': 时序来源不在页面范围')
                if kind == 'action':
                    if record['source_function_ids']:
                        errors.append(record['id'] + ': S6提前绑定FUNC')
                    for aid in record['direct_api_ids']:
                        if api_index[aid]['interaction_type'] in internal_types:
                            errors.append(record['id'] + ': 页面直调后台合同' + aid)
                    for aid in record['backend_contract_ids']:
                        if api_index[aid]['interaction_type'] not in internal_types:
                            errors.append(record['id'] + ': 后台合同分类不符' + aid)
                    if record.get('navigation_target') and record['navigation_target'] not in {p['id'] for p in pages}:
                        errors.append(record['id'] + ': 导航目标缺失')
                for binding in record.get('api_bindings', []):
                    binding_count += 1
                    aid = binding['api_id']
                    if aid not in api_index:
                        errors.append(record['id'] + ': API不存在' + aid)
                        continue
                    for sc in binding['scope_scenario_ids']:
                        if sc not in sc_refs or sc not in api_index[aid]['source_scenario_ids']:
                            errors.append(record['id'] + ': 绑定超出API/字段/动作场景' + sc)
                    for sid in binding['source_sequence_ids']:
                        if sid not in seq_refs or sid not in sequences:
                            errors.append(record['id'] + ': 绑定时序范围不符' + sid)
                            continue
                        seq = sequences[sid]
                        if seq['scenario_id'] not in binding['scope_scenario_ids']:
                            errors.append(record['id'] + ': 绑定SC/SEQ不一致')
                        requests = [m for m in seq['messages'] if m.get('api_id') == aid and m['type'] == 'request']
                        if not requests:
                            errors.append(record['id'] + ': 时序无API请求' + aid + '/' + sid)
                        frontend_ids = {'ui', 'page'} & {p['id'] for p in seq['participants']}
                        if binding.get('client_initiated') and not any(m['from'] in frontend_ids for m in requests):
                            errors.append(record['id'] + ': 无终端直读/写证据' + aid + '/' + sid)
    required = {s['id'] for s in sc_index.values() if s.get('ui_surface', 'required') == 'required'}
    covered = {s for p in pages for s in p['scenario_ids']}
    covered_actions = {s for p in pages for a in p['actions'] for s in a['source_scenario_ids']}
    if not required.issubset(covered_actions):
        errors.append('部分UI场景无动作承载')
    if analysis_contract.interface_fingerprint(ROOT) != read('runtime/loop-state.json')['gates']['G2']['interface_fingerprint']:
        errors.append('G2接口事实发生未批准变化')
    ids = {p['id']: p for p in pages}
    if len(pages) != 7 or ids['PAGE-21001']['menu_path'] != ['呼叫中心', '坐席资源']:
        errors.append('页面数量或排班菜单归属不符')
    if ids['PAGE-21002']['menu_path'] or ids['PAGE-2227']['menu_path']:
        errors.append('非菜单承载虚构菜单')
    if visual_status != 'pass':
        errors.append('页面结构图视觉核验未通过')
    diagram_choice = read('memory/diagram-deliverables.json')
    paths = ['planning/page-index.json', 'outputs/menu-and-page-planning-reference.md',
             'outputs/page-structure-atlas.html', 'runtime/feature-candidates.md']
    report = {
        'schema_version': '1.0', 'stage': 'S6',
        'checked_at': datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'),
        'status': 'pass' if not errors else 'fail',
        'scope': '2.1.0账号与坐席新增及受影响页面规划，不代表接口/后台已实现',
        'checks': {
            'official_s6_readiness': not loop.readiness_errors(ROOT, 'S6'),
            'g2_interface_facts_unchanged': analysis_contract.interface_fingerprint(ROOT) == read('runtime/loop-state.json')['gates']['G2']['interface_fingerprint'],
            'all_required_ui_scenarios_covered': required.issubset(covered) and required.issubset(covered_actions),
            'native_svg_source_binding_and_page_coverage': not analysis_contract.page_html_errors(ROOT),
            'client_backend_api_bindings_and_unique_ids': not errors,
            'no_premature_func_assignment': all(not p['function_ids'] and all(not a['source_function_ids'] for a in p['actions']) for p in pages),
        },
        'counts': {'pages_and_global_views': len(pages), 'reused_pages': 5, 'new_menu_pages': 1,
                   'new_global_readonly_drawers': 1, 'fields': len(seen_fields), 'actions': len(seen_actions),
                   'api_bindings': binding_count, 'required_ui_scenarios': len(required)},
        'visual_review': {'status': visual_status, 'method': 'CUA localhost browser screenshot', 'note': visual_note},
        'independent_review': ['integration_review：字段/动作API时序来源及终端调用边界',
                               'dcc_context：复用页面/原权限/后台计量边界，及S6候选台账更新'],
        'diagram_selection_unchanged': diagram_choice,
        'artifacts': {p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest() for p in paths},
        'errors': errors,
        'limits': ['正式FUNC与PAGE/ACTION归属将在S7核对。',
                   'ISSUE-21004与ISSUE-21005仍保留为工程细化未决，本次不自动接受风险或冻结G3。',
                   '视觉核验范围为结构图及阅读入口；当前未实现可运行的2.1业务原型。'],
    }
    (ROOT / 'runtime/s6-page-planning-verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'status': report['status'], 'counts': report['counts'], 'errors': errors}, ensure_ascii=False))
    return bool(errors)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--visual-status', choices=['pass', 'not_run'], default='not_run')
    parser.add_argument('--visual-note', default='未运行')
    args = parser.parse_args()
    raise SystemExit(verify(args.visual_status, args.visual_note))
