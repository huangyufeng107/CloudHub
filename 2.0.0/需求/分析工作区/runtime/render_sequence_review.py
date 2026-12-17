#!/usr/bin/env python3
"""Render a readable conditional-message review from the S5 facts."""
from pathlib import Path
import hashlib
import json
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def cell(value):
    if value is None:
        return '—'
    if isinstance(value, list):
        value = '、'.join(str(item) for item in value) or '—'
    return str(value).replace('|', '\\|').replace('\n', '<br>')


def short(name):
    return name.replace('（待开发）', '').replace('本方', '')


def render():
    index = read(ROOT / 'sequences/sequence-index.json')
    interfaces = read(ROOT / 'interfaces/interface-index.json')['interfaces']
    api_names = {a['id']: a['name'] for a in interfaces}
    records = [(item, read(ROOT / item['file'])) for item in index['sequences']]
    missing = [a['id'] for a in interfaces if a['verification_status'] == 'missing']
    revision = index.get('revision_review')
    has_atlas = index.get('diagram_delivery') == 'native_svg_html'
    lines = ['# DCC 与云外呼 2.1 交互时序设计', '',
             '> 版本：2.1.0  ',
             '> 生成时间：' + datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'), '',
             f'本文展开 {len(records)} 项场景的交互顺序，使用 G2 确认的 {len(interfaces)} 项逻辑合同。', '',
             '参与方表示业务职责。空接口消息表示用户动作、内部处理或对已确认基础业务的引用。', '',
             '工程实现和联调证据按用户要求留研发。以下仅编排已确认的逻辑责任；实际协议状态继续保留在合同矩阵，不据原型或文字声明真实接口可用。', '']
    if has_atlas:
        lines += ['[交互时序图集](interaction-sequence-atlas.html)', '']
    if revision:
        updated_summary = revision.get('updated_summary', '覆盖统一导入及结果交接')
        lines += ['## 本轮时序差异', '']
        if revision['new_sequence_ids']:
            new_summary = revision.get('new_summary', '覆盖培育任务首次生成和完成后回流')
            lines += [f'- 新增 {cell(revision["new_sequence_ids"])}，{new_summary}。']
        lines += [
                  f'- 更新 {cell(revision["updated_sequence_ids"])}，{updated_summary}。',
                  f'- 复核沿用 {len(revision["reused_sequence_ids"])} 份时序。 [G2 记录](../{revision["g2_evidence"]})', '']
        if revision.get('pending_decision_ids'):
            lines += ['本轮保留的业务待定项：' + cell(revision['pending_decision_ids']) + '。', '',
                      revision.get('pending_summary', '已采纳的采用时点为有据呼叫节点准备执行；导入、建任务或打开页面不等于采用。其余实际未决继续按问题台账处理。'), '']
    lines += [
             '## 阅读方式', '',
             '- 先看每个场景的正常主线，再看相应拒绝、失败、未知或旧结果核对路径。',
             '- 条件路径用于索引相应消息，不代表表中所有请求要依次重复执行；条件支路替换或补充同一次业务的对应交互。',
             '- 组合条件继续按场景流程和共用规则核对；同一原请求/事实的消息不能成为重复保存、承接或计数的理由。',
             '- 额外条件列保留单条消息的可见性等限制，例如后台事实已处理，但仅有当前查看者时才读取界面范围。', '',
             '- 未收到可确认响应时，由页面内部记录超时观测；不把它画成服务端已经发出明确失败应答。', '',
             '## 时序总览', '', '| ID | 场景 | 正常与条件路径 | 涉及逻辑能力 |', '|---|---|---:|---|']
    for item, data in records:
        used = sorted({m['api_id'] for m in data['messages'] if m['api_id']})
        lines.append('| ' + ' | '.join(cell(v) for v in [data['id'], data['name'], len(data['paths']), used]) + ' |')
    lines += ['', '## 逐场景交互', '']
    for item, data in records:
        participants = {p['id']: p for p in data['participants']}
        messages = {m['step']: m for m in data['messages']}
        lines += ['### ' + data['id'] + ' ' + data['name'], '',
                  '来源场景：' + data['scenario_id'] + '。', '',
                  '| 参与方 | 责任主体 | 类型 |', '|---|---|---|']
        for p in data['participants']:
            kinds = {'actor': '用户角色', 'external_system': '外部责任', 'system': '目标逻辑责任'}
            lines.append('| ' + ' | '.join(cell(v) for v in [p['id'], p['name'], kinds.get(p['kind'], '目标逻辑责任')]) + ' |')
        lines += ['']
        for path in data['paths']:
            kind = '主线' if path['kind'] == 'main' else '条件路径'
            lines += [f'#### {kind}：{path["name"]}', '', '适用条件：' + path['condition'], '']
            if path.get('pending_decision_ids'):
                lines += ['关联待定项：' + cell(path['pending_decision_ids']) + '；以下顺序只表达条件成立时的责任边界，不自动批准未定方案。', '']
            lines += [
                      '| 顺序 | 发送方 → 接收方 | 交互内容 | 逻辑能力 | 额外条件 |',
                      '|---:|---|---|---|---|']
            for step in path['message_steps']:
                message = messages[step]
                origin = short(participants[message['from']]['name'])
                target = short(participants[message['to']]['name'])
                extra = message['condition'] if message.get('condition') not in (None, path.get('guard_label'), path['condition']) else None
                lines.append('| ' + ' | '.join(cell(v) for v in [step, origin + ' → ' + target,
                             message['message'], message['api_id'], extra]) + ' |')
            lines += ['', '流程分支来源：' + cell(path['source_alternate_flow_ids']) + '。', '']
        lines += ['**本场景说明**', '']
        lines += ['- ' + note for note in data.get('notes', [])]
        if data.get('related_sequence_ids'):
            lines += ['', '引用其他场景时序：' + cell(data['related_sequence_ids']) + '。']
        lines += ['']
    lines += ['## 能力调用关系', '', '| 逻辑能力 | 名称 | 核验状态 | 时序引用 |', '|---|---|---|---|']
    for api in interfaces:
        lines.append('| ' + ' | '.join(cell(v) for v in [api['id'], api_names[api['id']], api['verification_status'], api['used_by_sequence_ids']]) + ' |')
    lines += ['', '## 边界与后续', '',
              '- 业务顺序和异常处理以本文为评审视图。接口协议和可信事件落实见接口核验矩阵及问题台账。',
              '- 交互时序图集采用原生 SVG。' if has_atlas else '- 当前以结构化时序 JSON 和 Markdown 视图交付。',
              '- 来源：sequences/sequence-index.json、对应SEQ消息、G2确认的interfaces/interface-index.json。',
              '- 后续页面结构与规划将沿场景和时序映射，功能正式归属在S7核对。', '']
    target = ROOT / 'outputs/interaction-sequence-design.md'
    target.write_text('\n'.join(lines), encoding='utf-8')
    return target


if __name__ == '__main__':
    path = render()
    print(json.dumps({'output': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}, ensure_ascii=False))
