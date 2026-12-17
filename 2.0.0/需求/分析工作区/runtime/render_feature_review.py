#!/usr/bin/env python3
"""Keep the standard feature/AC view and append the S7 operation review."""
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = Path('/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts')


def read(p):
    return json.loads((ROOT / p).read_text(encoding='utf-8'))


def cell(v):
    if isinstance(v, list):
        v = '、'.join(str(x) for x in v) or '—'
    return str(v).replace('|','\\|').replace('\n','<br>')


def render():
    subprocess.run([sys.executable,str(SCRIPTS/'render_documents.py'),str(ROOT),'--kind','baseline'],check=True)
    subprocess.run([sys.executable,str(SCRIPTS/'sync_traceability.py'),str(ROOT)],check=True)
    subprocess.run([sys.executable,str(ROOT/'runtime/render_page_review.py')],check=True)
    data = read('memory/feature-list.json')
    features = data['features']
    pages = read('planning/page-index.json')['pages']
    stories = [s for s in read('memory/normalized-user-stories.json')['user_stories'] if s.get('status', 'in_scope') == 'in_scope']
    scenes = [s for s in read('scenarios/scenario-index.json')['scenarios'] if s.get('scope', 'in_scope') == 'in_scope']
    notice = '\n> 本文记录 2.1.0 的待开发需求及验收归属。全局核验与最终冻结状态见 [流程状态](../runtime/loop-state.json)。\n'
    target = ROOT/'outputs/feature-list.md'
    text = target.read_text()
    text = text.replace('# 功能清单\n','# 功能清单\n'+notice,1)
    revisions = data.get('revision_review', {})
    audit = revisions.get('audit_revision')
    rows = ['']
    nurture = revisions.get('nurture_revision')
    if nurture:
        rows += ['## 此前分配与培育归属（保留）', '',
                 '- 待分配任务由有权管理员从原入口选择合格坐席；任务跟进沿原入口。',
                 '- 迭代原业务队列查询，增加等待原因和换人状态。',
                 '- 原37项稳定编号保留，回访归档、客户计划、续办、日量及任务生成按本轮规则补充。',
                 '- 节点分配模板绑定及坐席模板关联已撤回，不计入本期功能。', '']
        rows += ['- ' + item for item in nurture['operation_review']] + ['']
    intake_handoff = revisions.get('issue_21008_revision')
    if intake_handoff:
        rows += ['## ISSUE-21008 接入及结果交接归属', '',
                 f'- 复核 {cell(intake_handoff["updated_function_ids"])}，明确来源授权、原接入回执和对方接收回执。',
                 '- 接入回执与对方接收回执分别归相应操作，后续实际下发由接收方负责。', '']
    d01 = revisions.get('d01_revision')
    if d01:
        rows += ['## D01 接入和培育任务归属', '',
                 f'- 复核 {cell(d01["updated_function_ids"])}，覆盖接入、生成和合并三个独立结果。',
                 '- 两类接入、模板字段校验及同步接入回执归同一接入操作。需培育的首次有效来件直接建任务，在途合并沿原办理配置。', '']
    if audit:
        rows += ['## 主管审核归属', '',
                 f'- 新增 {cell(audit["new_function_ids"])}，分别承接待审列表、单条回访依据和单条审核决定。',
                 f'- 复用 {cell(audit["reused_function_ids"])} 核对已知原审核操作。',
                 '- 单条审核的通过和驳回按两条结果分别验收。',
                 '- 坐席查看最终审核结果列待确认，待核本人读取范围及实际结果字段。', '']
    rows += ['## 操作拆分与分类复核', '', data['classification_basis'], '',
            f'原型前共 {len(features)} 项业务功能，按独立操作和完成结果计数。', '',
            '| 来源场景 | 独立操作归属 | 不另计的明细 / 边界 |', '|---|---|---|']
    notes = {
        1:'两类成员关联共同读取；每字段初设/换绑/清空分开，同表单条件分支不全部依次执行。',
        2:'月份筛选、查看入口、本人/管理员读取复用月查询，不按日期格或角色增项。',
        3:'首次安排/调整分别验收；选择及关闭是输入/取消明细，关闭不保存。旧结果查询只读。',
        4:'配置查询与当前日量查询分开；N/C/T/R/G/O和暂停/缺口/超量属于同份日量结果。',
        5:'M/m共同配置，初配/修改分别验收；打开表单、校验和即时反馈不另计。已生效不清空。',
        6:'按能力分别处理缺配/未知；不增加初始化迁移、统一启用开关或“无席即缺配”。',
        7:'评估、最终控制、可信N和只读结果核对各有独立结果；原承接本身只是底座，协调与N不重复记量。',
        8:'实际开始C独立于新增N；日切、满额继续、重拨互斥与迟到是本处理规则，原电话操作不重计。',
        9:'纯撤回无接收方与转派双方结果分开；回转为转派目标历史分类分支，原转派资格不新增。',
        10:'四个二级分类共用接入并定位。模板字段校验、接入回执和同次重送属于接入明细。',
        11:'确认方式、读取待办、发起人工拨号分别验收；原分派及承接控制、计量和原结果核对分别复用。',
        12:'确认成功接听及承接区别于待办读取。来话分配、振铃和拨接工具沿原业务，新增或继续计量按可信事实复用。',
        13:'本轮回访保存与原事项下次计划各有独立结果。原唯一归档条件沿原流程，结果核对复用。',
        14:'按原人接续在后续独立触发。计划到期和读取与实际开始分别记录，续办日量复用首批。',
        15:'是否下发为是走来源交接，明确为否走本地结案。对方接收回执与实际下发分别确认。',
        16:'按独立留资身份应用原同号触达保护；已有占用、等待和释放复核属于同一次判断规则。',
        17:'首次生成、回流合并和后续分配分别归属。回流合并沿原任务处理。',
        18:'待审列表与单条回访依据分别读取；单条审核决定的通过与驳回分别验收。原审核结果核对复用首批同次核对。',
        20:'一份当前任务与坐席资格的读取和保存分别成项；时间控件、渠道选择和顺序维护为保存明细，不新增多模板生命周期或节点、坐席绑定。',
        23:'有权管理员从原任务页面查看待分配状态、选择合格坐席并提交。',
        37:'一级业务分类沿当前授权目录办理，并保护子分类归属。',
        38:'批次和原来件分别追溯接入结果与任务去向。',
        39:'字典项维护沿现有权限和被引用保护。',
    }
    for scene in scenes:
        sid = scene['id']
        funcs = [f['id']+' '+f['name'] for f in features if sid in f['source_scenario_ids']]
        rows.append('| '+cell(sid)+' | '+cell(funcs)+' | '+notes.get(int(sid[-2:]), '依据场景记录核对原流程及对应操作。')+' |')
    rows += ['', '## 早期验收原文的已确认细化', '',
             '保留AC原文以便追溯；下表沿后续已确认来源及BR解释早期“待细化”等措辞，不重新引入未决业务或改写既有事实。', '',
             '| AC | 适用细化 | 已确认规则 / 来源 |', '|---|---|---|']
    for row in data['acceptance_refinements']:
        rows.append('| '+cell(row['acceptance_ids'])+' | '+cell(row['interpretation'])+' | '+cell(row['rule_ids']+row['source_ids'])+' |')
    if data.get('pending_acceptance_interpretations'):
        rows += ['', '## 本轮仍待确定的验收边界', '',
                 '以下AC保留原待定状态，引用覆盖不等于已批准每项细节。功能清单仅归属已确认的操作方向，未定参数和入口适用继续记录。', '',
                 '| AC | 未自动确认的边界 | 问题 |', '|---|---|---|']
        for row in data['pending_acceptance_interpretations']:
            rows.append('| '+cell(row.get('acceptance_id') or row.get('acceptance_ids', []))+' | '+cell(row['boundary'])+' | '+cell(row['issue_ids'])+' |')
    if data.get('resolved_acceptance_interpretations'):
        rows += ['', '## 已确认的原验收细化', '',
                 '这些是已有确认的细化记录，不再列作当前待定；其他时间、排序、审核和字典问题仍沿台账。', '',
                 '| AC | 当前确认边界 | 来源 |', '|---|---|---|']
        for row in data['resolved_acceptance_interpretations']:
            rows.append('| '+cell(row.get('acceptance_id') or row.get('acceptance_ids', []))+' | '+cell(row['boundary'])+' | '+cell(row.get('source_ids', []))+' |')
    rows += ['', '## PAGE / ACTION双向归属复核', '',
             '以下只覆盖本期新增能力片段，不由此把整个旧页面或旧业务计入本轮。后台归属表示本期责任追溯，页面仍不得直接调用可信事实接口。', '',
             '| 页面 | 动作 | 本轮功能 | 适用条件或明细 |', '|---|---|---|---|']
    for page in pages:
        for action in page['actions']:
            conditions = action.get('conditional_function_mappings', [])
            detail = '；'.join(x['function_id']+'：'+x['condition'] for x in conditions)
            if action.get('conditional_mapping_semantics'):
                detail += '；' + action['conditional_mapping_semantics']
            if action.get('ui_detail_attribution'):
                detail = action['ui_detail_attribution']['rule']
            if action.get('main_operation_details'):
                detail = action['main_operation_details'][0]['rationale']
            rows.append('| '+cell(page['id'])+' | '+cell(action['id']+' '+action['name'])+' | '+cell(action['source_function_ids'])+' | '+cell(detail or '复用相应主操作，不按入口、刷新或展示状态重复计项。')+' |')
    issues = {item['id']: item for item in read('runtime/open-items.json')['items']}
    interface_issue = issues['ISSUE-21005']
    disposition = interface_issue['resolution'] if interface_issue['status'] == 'accepted_risk' else interface_issue['description']
    rows += ['', '## 工程交接', '',
             '- ISSUE-21004 的成员外部标识格式与权威比较规范按已有分工留研发落实，业务唯一性和权限规则保持。',
              '- ISSUE-21005 ' + disposition,
              '- 接入、交接及回流的已确认设计按 ISSUE-21008/21013 台账处置；实际协议、字段映射、电话事件和联调按 ISSUE-21012 留研发，不把工程后移标为真实接口已验证。', '']
    if nurture:
        rows += ['- ISSUE-21015、ISSUE-21016 继续保留排序指标、超时起算和推荐时间等实际未决；已确认的策略入口不重复待定，也不猜填参数。', '']
    target.write_text(text+'\n'.join(rows),encoding='utf-8')
    baseline = ROOT/'outputs/product-structure-and-business-process-baseline.md'
    body = baseline.read_text()
    body = body.replace('# 产品结构与业务流程确认基线\n','# 产品结构与业务流程确认基线\n'+notice,1)
    body = body.replace('交互时序事实（未请求图集）','[交互时序设计](interaction-sequence-design.md)（未请求HTML图集）')
    body += '\n## 本轮功能与验收确认范围\n\n'+data['classification_basis']+'\n\n'
    body += (f'共 {len(features)} 项功能，覆盖 {len(stories)} 个用户故事、'
             f'{sum(len(s["acceptance_criteria"]) for s in stories)} 条验收和 {len(scenes)} 个场景。'
             f'{len(pages)} 个页面承载与 {sum(len(p["actions"]) for p in pages)} 个动作均已回填归属。'
             '既有组织权限、原电话和分派能力按实际角色与对象范围承接。\n\n')
    body += '早期AC的已确认细化、逐场景操作拆分和PAGE/ACTION归属表，见[功能清单与验收明细](feature-list.md)。\n'
    body += '\nISSUE-21005 ' + disposition + '\n'
    baseline.write_text(body,encoding='utf-8')
    print(json.dumps({'features':len(features),'pages':len(pages),'review_views':['outputs/feature-list.md','outputs/product-structure-and-business-process-baseline.md','outputs/menu-and-page-planning-reference.md']},ensure_ascii=False))


if __name__ == '__main__':
    render()
