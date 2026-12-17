#!/usr/bin/env python3
"""S7 scope, traceability and ownership checks; this is not the S8/G3 gate."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from collections import Counter
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0,'/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts')
import loop
import analysis_contract
import operation_attribution
import feature_contract


def read(p):
    return json.loads((ROOT/p).read_text(encoding='utf-8'))


def verify():
    data=read('memory/feature-list.json')
    features=data['features']
    pages=read('planning/page-index.json')['pages']
    stories=read('memory/normalized-user-stories.json')['user_stories']
    acceptance={a['id']:a for s in stories for a in s['acceptance_criteria']}
    scenario_ids={s['id'] for s in read('scenarios/scenario-index.json')['scenarios'] if s.get('scope','in_scope')=='in_scope'}
    sequences={s['id']:read(s['file']) for s in read('sequences/sequence-index.json')['sequences']}
    feature_by_id={f['id']:f for f in features}
    errors=loop.readiness_errors(ROOT,'S7')
    errors+=analysis_contract.page_html_errors(ROOT)
    errors+=analysis_contract.interface_errors(ROOT,require_sequences=True)
    report=operation_attribution.attribution_report(ROOT)
    covered={key:{v for f in features for v in f[key]} for key in ('source_story_ids','source_acceptance_ids','source_scenario_ids')}
    required={'source_story_ids':{s['id'] for s in stories},'source_acceptance_ids':set(acceptance),'source_scenario_ids':scenario_ids}
    gaps={key:sorted(values-covered[key]) for key,values in required.items()}
    for key,missing in gaps.items():
        if missing:errors.append(key+' missing '+','.join(missing))
    for f in features:
        actions=[a['id'] for p in pages for a in p['actions'] if f['id'] in a['source_function_ids']]
        bearings=[p['id'] for p in pages if f['id'] in p['function_ids']]
        if actions!=f['source_action_ids'] or bearings!=f['source_page_ids']:
            errors.append(f['id']+' reverse PAGE/ACTION mismatch')
        for aid in f['source_api_ids']:
            if not any(any(m.get('api_id')==aid for m in sequences[sid]['messages']) for sid in f['source_sequence_ids']):
                errors.append(f['id']+' no actual SEQ basis for '+aid)
        if f['delivery_layer']=='trusted_fact_processing':
            if not any('不阻断' in p for p in f['boundary']['exception_paths']):
                errors.append(f['id']+' current read rights incorrectly gate original fact')
    for p in pages:
        union={fid for a in p['actions'] for fid in a['source_function_ids']}
        if union!=set(p['function_ids']):errors.append(p['id']+' page ownership not exact ACTION union')
        for a in p['actions']:
            if not a['source_function_ids']:errors.append(a['id']+' unowned')
            if any(fid not in feature_by_id for fid in a['source_function_ids']):errors.append(a['id']+' unknown FUNC')
            if a['id'] in {'ACTION-21081','ACTION-21103'} and not a.get('conditional_mapping_semantics'):
                errors.append(a['id']+' staged mapping semantics missing')
            if any(int(aid.split('-')[1])>=21011 for aid in a['direct_api_ids']):
                errors.append(a['id']+' browser directly calls background contract')
    fp=analysis_contract.interface_fingerprint(ROOT)
    if fp!=read('runtime/loop-state.json')['gates']['G2']['interface_fingerprint']:
        errors.append('G2 interface facts changed')
    svg=re.search(r'<svg\b.*?</svg>',(ROOT/'outputs/page-structure-atlas.html').read_text(),re.S).group()
    normalized=re.sub(r' data-page-structure-sha256="[^"]*"','',svg)
    same_geometry=hashlib.sha256(normalized.encode()).hexdigest()==read('runtime/s7-page-geometry-reference.json')['normalized_svg_sha256']
    if not same_geometry:errors.append('Page graph geometry changed; needs renewed visual review')
    paths=['memory/feature-list.json','memory/project-facts.json','planning/page-index.json','runtime/traceability.json',
           'outputs/feature-list.md','outputs/product-structure-and-business-process-baseline.md',
           'outputs/menu-and-page-planning-reference.md','outputs/page-structure-atlas.html','runtime/open-items.json']
    statuses=Counter(a.get('confirmation_status','missing') for a in acceptance.values())
    if any(s not in {'confirmed_by_user','confirmed_direction','inherited_or_confirmed'} for s in statuses):
        errors.append('Unknown upstream acceptance confirmation status')
    evidence={
        'schema_version':'1.0','stage':'S7','checked_at':datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'),
        'status':'pass' if not errors else 'fail',
        'scope':'功能业务边界、验收覆盖与PAGE/ACTION归属；非实现验收、S8全局通过或G3批准',
        'checks':{'official_s7_readiness':not loop.readiness_errors(ROOT,'S7'),
                  'all_US_AC_SC_referenced':not any(gaps.values()),
                  'strict_operation_attribution':not report['attribution_errors'],
                  'reciprocal_ownership_and_real_sequence_API_basis':not errors,
                  'g2_contract_fingerprint_unchanged':fp==read('runtime/loop-state.json')['gates']['G2']['interface_fingerprint'],
                  'page_svg_geometry_unchanged_from_S6_visual':same_geometry},
        'counts':{'functions':len(features),'new':sum(f['change_type']=='new' for f in features),
                  'iteration':sum(f['change_type']=='iteration' for f in features),'stories':len(stories),'acceptance':len(acceptance),
                  'scenarios':len(scenario_ids),'pages':len(pages),'actions':sum(len(p['actions']) for p in pages)},
        'coverage_gaps':gaps,'operation_attribution_counts':report['counts'],
        'semantic_review':{
            'reviewers':['integration_review','dcc_context'],
            'conclusion':'21项独立操作边界成立，未发现其他实质遗漏或扩范围；功能数不按SC/API/控件配额。',
            'corrected_findings':['可信N/C/撤回/转派异常不按当前读权/新写资格重审原归账。',
                                  '准入及成功计量是可衔接阶段，非互斥；回转先辨有效分类，再判断是否真正新增。'],
            'not_approval':'Agent语义复核不代替用户G3确认。'},
        'upstream_confirmation_metadata':{
            'canonical_field':'confirmation_status','canonical_values':dict(statuses),
            'inherited_constraints':'AC-21004/21005/21006为准确成员坐席、AliCti直接工号及独立电话资格的底座约束，保留inherited_or_confirmed，不当作本轮新增底座功能。',
            'strict_tool_pending_field':'decision_status',
            'compatibility_note':'严格归属工具的only_derived_upstream条目由其读取decision_status而本项目AC用confirmation_status触发；保留工具原结果，没有改写上游确认或自动批准最终清单。G3仍待用户。'},
        'unmodified_tool_pending':report['business_scope_or_contract_pending'],
        'open_items':[{'id':i['id'],'severity':i['severity'],'title':i['title']} for i in read('runtime/open-items.json')['items'] if i['status']=='open'],
        'artifacts':{p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in paths},
        'errors':errors,
        'limits':['工程待办和用户处置见 ISSUE-21004/21005 台账，接口实现以研发与联调结果为准。',
                  '仅回填S7功能引用后重新渲染结构图，其原生SVG几何/文字与S6视觉核验图一致；没有重新声称业务原型可运行。',
                  '本证据检查功能归属，S8 和 G3 状态以流程台账为准。'],
    }
    (ROOT/'runtime/s7-feature-baseline-verification.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'status':evidence['status'],'counts':evidence['counts'],'errors':errors,
                      'open_item_ids':[i['id'] for i in evidence['open_items']]},ensure_ascii=False))
    return bool(errors)


if __name__=='__main__':
    raise SystemExit(verify())
