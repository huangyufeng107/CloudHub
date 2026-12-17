#!/usr/bin/env python3
"""Derive the S6 review views from page-index; retain the official native SVG."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib
import html
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = Path('/Users/huhaowen/.codex/skills/requirement-analysis-loop/scripts')


def read(relative):
    return json.loads((ROOT / relative).read_text(encoding='utf-8'))


def cell(value):
    if value is None:
        return '—'
    if isinstance(value, list):
        value = '、'.join(str(v) for v in value) or '—'
    if isinstance(value, dict):
        value = json.dumps(value, ensure_ascii=False)
    return str(value).replace('|', '\\|').replace('\n', '<br>')


def table(lines, headings, rows):
    lines.extend(['', '| ' + ' | '.join(headings) + ' |',
                  '|' + '|'.join('---' for _ in headings) + '|'])
    for row in rows:
        lines.append('| ' + ' | '.join(cell(v) for v in row) + ' |')
    lines.append('')


def entry(page):
    if page['menu_path']:
        return ' / '.join(page['menu_path'] + [page['name']])
    return '顶栏账号区域 → 本人只读抽屉' if page['id'] == 'PAGE-21002' else '原业务内部入口 → 业务记录详情'


def delta_label(page):
    if page.get('change_type') == 'new':
        return '新增菜单页' if page['menu_path'] else '新增顶栏只读抽屉'
    return '复用并迭代'


def render():
    for script, kind in [('render_documents.py', 'pages'), ('render_atlases.py', 'pages')]:
        subprocess.run([sys.executable, str(SCRIPTS / script), str(ROOT), '--kind', kind], check=True)
    data = read('planning/page-index.json')
    pages = data['pages']
    attributed = data['planning_status'] == 'S7_function_attributed'
    revision = data.get('revision_review')
    audit = revision.get('audit_review') if revision else None
    nurture = revision.get('nurture_revision') if revision else None
    counts = data['surface_counts']
    surface_summary = (f'本期变化相关范围共 {len(pages)} 个承载：'
                       f'{counts["reused_or_affected_pages"]} 个复用或受影响页面、'
                       f'{counts["new_menu_pages"]} 个新增菜单页、'
                       f'{counts["new_global_readonly_drawers"]} 个新增顶栏只读抽屉。'
                       '其余2.0页面及功能继续沿用，页面数与操作数不等于正式功能数。')
    phase = 'S7 功能归属已回填，最终基线尚待G3冻结' if attributed else 'S6 页面结构与规划；功能正式归属在S7核对'
    api_names = {a['id']: a['name'] for a in read('interfaces/interface-index.json')['interfaces']}
    lines = ['# 2.1.0 页面规划', '',
             '> 阶段：' + phase + '。  ',
             '> 生成时间：' + datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'), '',
             data['scope_note'], '', data['implementation_baseline'], '',
             surface_summary, '',
             '[查看页面结构图](page-structure-atlas.html) · [结构化页面事实](../planning/page-index.json) · [交互时序设计](interaction-sequence-design.md)', '',
             '## 导航与信息架构', '']
    lines.extend('- ' + rule for rule in data['navigation_policy'])
    table(lines, ['承载', '本轮变化', '完整入口', '主要角色', '场景 / 时序'], [
        [p['id'] + ' ' + p['name'], delta_label(p),
         entry(p), p['roles'], p['scenario_ids'] + p['sequence_ids']] for p in pages])
    if revision:
        lines.extend(['## 续篇承载差异', '',
                      '- 坐席作业补互斥模式、本人待办、普通话后提交和原事项续办。电话工具条和现有办理入口沿 2.0。',
                      '- 业务记录详情补有权回访快照和计划摘要；实际本人提交走坐席作业。',
                      '- 业务名单继续提供原有权分派。排班管理和顶栏「我的工作信息」为首批已规划的新增入口。',
                      f'- [2.0 与 DCC 页面依据](../{revision["page_reference"]})', ''])
        table(lines, ['直接沿用的底座', '现有页面', '复用边界'], [
            [item['name'], item['ids'], item['boundary']] for item in revision['base_reuse']])
        lines.extend(['## 后台处理场景', ''])
        table(lines, ['场景', '处理责任', '原页面如何反馈'], [
            [item['scenario_id'], item['name'], item['boundary']] for item in revision['background_only']])
    if audit:
        lines.extend(['## 休眠未购主管审核与坐席查看', '',
                      '业务名单（PAGE-2226）内增加授权可见的「休眠未购待审核」页签。沿 DCC 的待审行操作，单条通过或驳回进入同次确认弹窗。读取和审核提交分别核权。',
                      '从待审行打开只读回访依据抽屉，复用业务记录详情（PAGE-2227）的回访快照分区，按本次审核最小范围展示。完整业务详情继续沿已有入口和权限。',
                      '坐席作业（PAGE-2202）沿本人话后保存反馈显示已保存、待主管审核和下次回访。审核状态和本轮归档分别反馈。',
                      audit['seat_result_candidate'],
                      f'[DCC 任务审核对照](../{audit["source_ref"]})', ''])
    if nurture:
        lines.extend(['## 本轮分配与培育页面调整', ''])
        table(lines, ['原页面', '本轮调整', '使用边界'], [
            ['坐席管理', '按租户权限查看和维护坐席排班。', '管理员无需本人坐席，不要求选择某个坐席；不做节点或坐席模板绑定。'],
            ['业务名单', '显示等待原因、当前跟进人及分配状态；沿原入口人工分配。', '查看或取消不发生承接。目标实际承接后更新归属。'],
            ['坐席作业', '原待办内显示本任务已完成回访、适用上限和有效计划；原话后表单保存客户约定。', '任务次数与当日接收量分开。已达上限停止下一轮人工跟进，不直接将任务结案。'],
            ['业务记录详情', '原回访和计划摘要展示客户约定来源及当前计划。', '只读投影，不新增独立改期或取消操作。'],
        ])
        lines.extend(['待定内容：'] + ['- ' + item for item in nurture['pending']] + [''])
    lines.extend(['## 共用页面规则', '',
                  '- 本人、目标成员、目标坐席分别解析；同账号同租户最多一个有效席。AliCti直接显示云呼叫坐席工号，不增加映射。',
                  '- 运营查看本人；总部／门店管理员在本租户维护；超管按明确授权对象范围办理。管理页资格与本人电话资格分别判断。',
                  '- 初读、已知未配置、无关联、未知、无权及明确失败分别表达。一个能力未配置不取消另一已配能力的控制。',
                  '- 配额只有最大M与新增保底目标m。N/C/T/R/G/O为事实或派生展示；查询页面不触发承接、开始办理或计量。',
                  '- 当前日量按租户+坐席跨业务累计，北京时间00:00换日。API-21009仅查当前日；旧操作结果由API-21010按已知原操作核对。',
                  '- 原操作结果与当前值分开展示。业务成功、计量待核可同时出现；未知结果不得引导换请求重发。',
                  '- 后台11—15合同由原业务责任或受信事实处理调用；页面不得自报成功事实、直接记量或回写统计。',
                  '- 局部抽屉／弹窗／浮层归所属页面，不另造菜单或独立路由；本期没有批量改班、导入导出、历史日量报表或计量台账。', ''])
    for page in pages:
        lines.extend([f'<a id="{page["id"].lower()}"></a>', '',
                      '## ' + page['id'] + ' ' + page['name'], '',
                      '**入口：** ' + entry(page), '',
                      '**角色与范围：** ' + cell(page['roles']), '',
                      '**来源：** ' + cell(page['scenario_ids']) + '；' + cell(page['sequence_ids']), ''])
        if attributed:
            lines.extend(['**本轮功能归属：** ' + cell(page['function_ids']), ''])
        elif page['function_ids']:
            lines.extend(['**上轮功能归属追溯** ' + cell(page['function_ids']) + '。', ''])
        table(lines, ['入口名称', '类型', '权限 / 行为'], [
            [e.get('name', e.get('label')), e.get('kind'), '；'.join(str(e[k]) for k in ('permission', 'behavior') if e.get(k))]
            for e in page['entrypoints']])
        if page.get('layout_sections'):
            lines.extend(['### 内容分区', ''] + ['- ' + section for section in page['layout_sections']] + [''])
        if page.get('data_dependencies'):
            lines.extend(['数据依赖：' + cell(page['data_dependencies']), ''])
        if page.get('candidate_layout_sections'):
            lines.extend(['### 配置布局候选（尚未确认字段）', '',
                          '下表仅预留产品讨论的位置和边界，不把候选配置升级为已确认控件或新功能。'])
            table(lines, ['分组', '候选边界', '关联待定项'], [
                [row['section'], row['scope'], row['pending_ids']]
                for row in page['candidate_layout_sections']])
        lines.append('### 字段与展示')
        table(lines, ['字段', '类型 / 编辑范围', '数据依据', '展示及校验'], [
            [f['id'] + ' ' + f['name'] + '<br>' + f['business_key'],
             f['type'] + '<br>' + f['editable_scope'],
             cell(f.get('source_api_ids')) + '<br>' + cell(f.get('source_scenario_ids')) + '<br>' + cell(f.get('source_sequence_ids')),
             f['behavior'] + ('<br>仅底座原型字段引用，真实读取合同待开发。' if not f.get('source_api_ids') else '')]
            for f in page['fields']])
        lines.append('### 动作、权限与结果')
        table(lines, ['动作', '权限', '页面直接逻辑合同', '原业务后台合同', '行为 / 导航', '来源及功能归属'], [
            [a['id'] + ' ' + a['name'], a['permission'], a['direct_api_ids'], a['backend_contract_ids'],
             a['behavior'] + ('<br>导航至：' + a['navigation_target'] if a.get('navigation_target') else ''),
             a['source_scenario_ids'] + a['source_sequence_ids'] + a['source_function_ids']]
            for a in page['actions']])
        if page.get('overlays'):
            lines.append('### 局部交互承载')
            table(lines, ['名称', '形态', '入口 / 内部动作', '范围和反馈'], [
                [o['name'], o.get('view_kind'), o.get('entry_action_ids', []) + o.get('action_ids', o.get('action_refs', [])),
                 '；'.join(str(o[k]) for k in ('scope', 'behavior', 'state_behavior') if o.get(k))]
                for o in page['overlays']])
        lines.append('### 状态与异常反馈')
        table(lines, ['状态', '页面行为'], [[s.get('label', s['name']), s['behavior']] for s in page['state_details']])
        lines.extend(['### 页面验收点', ''] + ['- ' + point for point in page['acceptance_points']] + [''])
    lines.extend(['## 底座依赖与后续', '',
                  '以下是2.0原型中的产品依赖，真实后台仍需开发；本轮不虚构现成接口。'])
    table(lines, ['依赖', '用途', '状态', '来源'], [
        [d['key'], d['need'], d['status'], d['source_ref']] for d in data['base_dependencies']])
    lines.extend(['正式字符串格式/比较规则及工程合同仍见未决项；不把本阶段完成等同接口可用或最终基线冻结。', '',
                  ('S7已回填独立业务操作归属，详见[功能清单](feature-list.md)。' if attributed else '下一阶段按US/AC及独立业务操作整理正式功能清单，再回填PAGE/ACTION归属。') + '导航、刷新、字段验证和必要状态反馈不因控件数量而机械增成功能。', '',
                  '## 逻辑合同索引', ''])
    lines.extend('- ' + aid + '：' + name for aid, name in api_names.items())
    lines.append('')
    target = ROOT / 'outputs/menu-and-page-planning-reference.md'
    target.write_text('\n'.join(lines), encoding='utf-8')
    atlas = ROOT / 'outputs/page-structure-atlas.html'
    body = atlas.read_text(encoding='utf-8')
    if revision and not attributed:
        body = body.replace('<p>功能关联：', '<p>上轮功能归属追溯：')
    svg_before = re.findall(r'<svg\b.*?</svg\s*>', body, flags=re.S)
    style = '''<style id="s6-page-review-layout">
header{padding:28px 28px}.layout{max-width:none;margin:20px 0 56px;padding:0 24px;grid-template-columns:minmax(0,1fr);gap:16px}
nav{position:static;max-height:none;display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:10px 14px}nav strong{margin:0 12px 0 0}nav a{font-size:13px;padding:4px 8px}
.card{padding:22px}.scope-note{background:#eef2ff;border:1px solid #d4dcff;border-radius:12px;padding:14px 18px;margin-bottom:18px}.scope-note p{margin:4px 0}.delta-note{color:#475467}
@media(max-width:700px){.layout{padding:0 12px}.card{padding:16px}header{padding:22px 16px}}
</style>'''
    body = body.replace('</head>', style + '</head>')
    entry_note = ('主管审核放在业务名单内的有权页签，回访依据用只读抽屉。坐席待审反馈沿原话后结果。'
                  if audit else '本轮续篇调整原坐席作业和业务记录详情，原业务名单提供有权分派。顶栏抽屉和业务详情由内部入口打开。')
    if nurture:
        entry_note += '原业务名单显示待分配和当前归属，原坐席作业显示任务次数和客户计划。'
    legend = ('<aside class="scope-note"><strong>2.1.0 增量与受影响页面</strong>'
              f'<p>{html.escape(surface_summary)}</p>'
              f'<p>{entry_note}</p><p><a href="menu-and-page-planning-reference.md">查看字段、动作、权限与状态明细</a></p></aside>')
    body = body.replace('<main>', '<main>' + legend, 1)
    for page in pages:
        marker = f'<article class="card" id="{page["id"]}">'
        delta = delta_label(page)
        summary = '<p class="delta-note"><strong>' + delta + '</strong> · ' + html.escape(page['acceptance_points'][0]) + '</p>'
        start = body.index(marker)
        end = body.index('</h2>', start) + len('</h2>')
        body = body[:end] + summary + body[end:]
    assert re.findall(r'<svg\b.*?</svg\s*>', body, flags=re.S) == svg_before
    atlas.write_text(body, encoding='utf-8')
    return {'outputs': {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest()
                        for p in (target, atlas)}}


if __name__ == '__main__':
    print(json.dumps(render(), ensure_ascii=False))
