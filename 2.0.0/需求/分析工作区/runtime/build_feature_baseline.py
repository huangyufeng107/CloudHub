#!/usr/bin/env python3
"""Materialize S7 business operations and their S6 delta-surface attribution."""
from pathlib import Path
import json
import hashlib
import re

ROOT = Path(__file__).resolve().parent.parent


def read(p):
    return json.loads((ROOT / p).read_text(encoding='utf-8'))


def write(p, data):
    (ROOT / p).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def ids(prefix, values):
    return [f'{prefix}-210{v:02d}' for v in values]


def build():
    stories = read('memory/normalized-user-stories.json')['user_stories']
    owner = {a['id']: u['id'] for u in stories for a in u['acceptance_criteria']}
    rules = {r['id']: r['statement'] for r in read('memory/business-rules.json')['business_rules']}
    page_data = read('planning/page-index.json')
    old_svg = (ROOT / 'outputs/page-structure-atlas.html').read_text()
    svg = re.search(r'<svg\b.*?</svg>', old_svg, re.S).group()
    svg = re.sub(r' data-page-structure-sha256="[^"]*"', '', svg)
    geometry = ROOT / 'runtime/s7-page-geometry-reference.json'
    if not geometry.exists():
        write('runtime/s7-page-geometry-reference.json', {'scope': 'S6已视觉核验图形；仅排除源事实摘要属性', 'normalized_svg_sha256': hashlib.sha256(svg.encode()).hexdigest()})
    features = []
    admin = '本租户总部/门店管理员，或明确授权对象范围内的超级管理员'
    reader = '运营本人、本租户有权管理员，或明确授权对象范围内的超级管理员'
    common_scope = '本方云呼叫2.1目标设计；2.0仅有原型，身份/目录/原业务及全部后台仍待开发。'
    def add(n, name, module, obj, trigger, outcome, included, excluded, acs, scs, brs, apis, rationale,
            initiator=admin, change='new', before=None, exceptions=None, issues=None, layer='user_operation'):
        aid = ids('AC', acs)
        feature = {
            'id': f'FUNC-210{n:02d}', 'version': '2.1.0',
            'module_l1': module[0], 'module_l2': module[1], 'module_l3': module[2] if len(module) > 2 else None,
            'name': name, 'description': outcome,
            'notes': '目标需求设计，工程合同和实现待开发；当前功能清单尚待全局核验及G3冻结。',
            'change_type': change, 'operation_key': f'v210.operation.{n:02d}', 'delivery_layer': layer,
            'boundary': {
                'business_object': obj, 'primary_action': name, 'system_boundary': common_scope,
                'initiator': initiator, 'trigger': trigger, 'primary_outcome': outcome,
                'completion_result': outcome + '；明确失败不伪报成功，未知保留同次上下文核对。',
                'included_scope': included,
                'excluded_scope': excluded,
                'business_rules': [rid + '：' + rules[rid] for rid in ids('BR', brs)],
                'exception_paths': exceptions or (
                    ['可信原操作、准确租户/坐席/事项、真实业务日或因果依据不足时待核，不猜配或凭终端自报归账。',
                     '重复、乱序及迟到沿同一原事实核净结果，不重执原业务、不因当前班次/额度/新写权限变化拒绝原事实。',
                     '当前查看者无权或读权未知只裁剪/停止终端明细展示，不阻断已具可信原上下文的后台归账，也不抹除已证量。']
                    if layer == 'trusted_fact_processing' else
                    ['当前目标或权限不可靠时拒绝或待核，不猜用他人对象。', '重复意图核同一请求；结果未知不换ID盲重发，原结果与当前值分开。']),
                'dependencies': ['沿2.0原型的可信身份、准确对象范围及底座目录，真实合同由工程实现。'] +
                                ['本方待开发逻辑合同：' + '、'.join(ids('API', apis))],
                'assumptions': ['工程合同待落实，见' + '、'.join(issues or ['ISSUE-21005']) + '；不据此假设已有服务或接受风险。'],
                'split_rationale': rationale,
            },
            'change_detail': {'before': before, 'after': '2.1.0：' + outcome, 'impact': included},
            'source_story_ids': sorted({owner[a] for a in aid}),
            'source_acceptance_ids': aid, 'source_scenario_ids': ids('SC', scs),
            'source_sequence_ids': ids('SEQ', scs), 'source_api_ids': ids('API', apis),
            'source_rule_ids': ids('BR', brs),
            'source_refs': ['memory/normalized-user-stories.json', 'memory/business-rules.json'] +
                           [f'scenarios/{sid}.json' for sid in ids('SC', scs)],
        }
        features.append(feature)
    add(1, '查询成员外部身份关联', ('系统管理', '成员外部身份'), '准确租户成员的两类外部身份',
        '使用者读取当前准确成员的外部身份，或刷新同一读取',
        '返回当前成员的e3sPlus及企微关联与各自可靠状态，运营仅本人，管理员按对象范围读取。',
        ['按租户成员读取两类可选关联，区分未关联、加载、未知、失败和无权。', '沿用账号/成员/五角色与模块授权，跨租户隔离；本人读取不授账号管理页入口。'],
        ['新增登录或账号迁移', '外部系统登录/同步', '修改两类关联'],
        [1,2,3,7,8,9,10], [1], [1,2,3,4,8,18], [1,2],
        '一个准确成员的一次关联查询形成一份结果，两字段及刷新为同一查询明细；设置、换绑、清空分别归FUNC-21002至21007，不因本人/管理入口重复计项。', initiator=reader)
    for base, label, api, acs in [(2,'e3sPlus账号',3,[7,8]), (5,'企微员工号',4,[9,10])]:
        for offset, verb, state, result in [(0,'设置','该成员该字段明确未关联','从未关联变为已关联'),
                                           (1,'更换','该成员该字段已有明确关联','从已关联旧值换为新值'),
                                           (2,'清空','管理员明确提出清空该成员当前字段','从当前关联变为明确未关联')]:
            n = base + offset
            add(n, verb + '成员' + label + '关联', ('系统管理','成员外部身份',label), '准确租户成员的' + label + '关联',
                state + '，管理员单独提交本字段的' + verb + '意图',
                '仅当前租户成员的' + label + '关联' + result + '，成功记录操作者、时间、前后值与结果。',
                ['独立提交本字段意图及对应最新原值依据，服务端重核本次目标维护权。',
                 '校验本租户本字段非空值唯一，跨租户可重复；另一字段和其他成员不随省略改变。',
                 '同请求保存结果可核，已成功结果不覆盖后续合法换绑。'],
                ['另一外部字段的维护', '全局账号/成员角色变更', '远端账号创建或写入', '独立审计查询或请求列表'],
                acs, [1], [1,2,3,4,8,17,18], [1,2,api,10],
                f'初设、换绑及明确清空具有不同业务意图及状态结果，分别为FUNC-210{base:02d}/210{base+1:02d}/210{base+2:02d}；即便复用同一保存动作/API也按确认状态分支。输入、唯一性、原值校验、留痕与异常属于本操作明细。',
                issues=['ISSUE-21004','ISSUE-21005'])
    add(8, '查询坐席月排班', ('呼叫中心','坐席排班'), '准确坐席对应月份的日期安排',
        '读取本人或明确有权目标坐席的月份排班',
        '返回准确坐席月份内的固定班次或明确未配置状态，历史日期可读，运营仅本人。',
        ['按准确seatId及月份读取，目标候选来自有权基础目录或已选资源上下文。',
         '展示早09–18、中12–21、晚14–23及休息，未配与休息、未知及无席分别表达。',
         '新旧坐席缺配不猜填；本人入口不依赖电话在线，管理员有权目标读取不要求本人有席。'],
        ['批量读取接口的预设', '修改日期安排', '自定义班次、导入导出'],
        [11,12,20,24], [2,6], [1,2,5,6,8,10], [1,5],
        '月查询与初排/改班分别独立；月份筛选、跳转、本人/目标入口复用本查询，不按日期格或角色增项。', initiator=reader)
    for n, verb, pre in [(9,'首次安排','该日期明确未配置'),(10,'调整','该日期已有明确安排')]:
        add(n, verb + '坐席日期班次', ('呼叫中心','坐席排班'), '准确坐席的单个日期班次',
            pre + '，管理员对今天或未来日期提交固定班次',
            '该坐席指定日期' + ('获得首次有效班次' if n == 9 else '由原班次更新为新的固定班次') + '，供该日期后续新分派资格判断使用。',
            ['新写入核今天/未来、准确坐席、当前维护权与最新原值。', '只保存一个日期的早/中/晚/休息；保存不改变账号或电话状态，不撤销已受理事项。', '旧请求跨日核对原结果不按当前日期重新拒绝。'],
            ['历史日期新增改班', '清空排班、自定义或批量班次', '电话实时状态调整'],
            [13,14,21], [3], [2,5,6,7,8,10,17], [1,5,6,10],
            '首次安排与调整已有安排分别形成新增日期安排和更新安排，归FUNC-21009/21010；日期选择、班次枚举、关闭、校验和同次保存失败是各自明细，不新增控件功能。')
    add(11, '查询坐席接收量配置', ('呼叫中心','坐席接收量','配置'), '准确坐席的M/m配置',
        '读取已保存两项接收量或打开其配置表单',
        '返回当前准确坐席的M/m及各自整体配置状态，明确未配不以0、默认值或无限代替。',
        ['有权读取当前最大量M和保底新增目标m及可靠原值依据。', '查询可独立发起，与当日真实计数分开展示；无席、缺配和未知分别处理。'],
        ['保存或清空配置', '凭配置读取权查看他人所有业务', '历史日统计报表'],
        [18,19,23,25], [4,5,6], [1,2,8,9,10,18], [1,7],
        '配置查询与当前日量FUNC-21014不同：前者读取可维护参数，后者读取当前统计及其同份依据；多个页面或配置表单复用本查询。', initiator=reader)
    for n, verb, pre in [(12,'首次配置','该坐席两项接收量明确未配置'), (13,'修改','该坐席两项接收量已有生效配置')]:
        add(n, verb + '坐席接收量', ('呼叫中心','坐席接收量','配置'), '准确坐席的一对M/m参数',
            pre + '，管理员共同提交两个合法参数',
            '该坐席两项参数' + ('首次配置生效' if n == 12 else '按新值更新生效') + '，供后续新增承接立即采用，已有真实N/C保持。',
            ['同次共同保存M/m，均正整数且m≤M，不增加第三项配额。', '服务端核当前维护权及可靠原值，保存后后续新增立即使用，班次缺配不撤销已配额度控制。', '已生效参数不可清空；降低M不撤销已有事项，N/C不清零。'],
            ['清空生效配置或恢复未配', '修改日计数', '独立启用开关、电话并发参数'],
            [15,16,17,22], [5], [2,8,9,10,17,18], [1,7,8,10],
            '初配与修改分别归FUNC-21012/21013，触发状态及结果不同；M和m共同完成同一次配置结果，输入、比较、校验和提交反馈不各算一项。')
    add(14, '查询坐席当日任务量', ('呼叫中心','坐席接收量','当日状态'), '准确租户坐席的当前北京时间自然日任务量',
        '有权使用者主动查询当前日状态，不要求先办理或承接',
        '返回可确认的N/C/T及同份M/m依据下的R/G/O和能力状态，满额暂停新增、缺口和超量分别显示。',
        ['沿准确成员/坐席及原cno展示；AliCti直接为云呼叫工号，不新增映射或电话授权。',
         '租户+坐席跨业务当前日合计，未知不造0；缺配时无依据的派生量不输出数字。',
         'T=N+C、R=max(0,M−T)、G=max(0,m−N)、O=max(0,T−M)，只读查询不产生N/C。'],
        ['历史日检索、导出及计量台账', '前台修数或调用事实计量', '因满额禁用旧事项电话'],
        [4,5,6,17,19,30,33,34,39,40], [4,7,8,9], [1,2,8,9,11,13,14,16,18], [1,9],
        '当前日查询为独立结果；N/C/T/R/G/O、满额和超量提示共同组成同份查询，不按字段、页面或状态重复计项。配置读取归FUNC-21011。', initiator=reader)
    add(15, '核对已知原操作结果', ('公共能力','原操作结果'), '已持有准确目标上下文的同次原请求/受信事实',
        '终端或受信责任方独立核对本轮新增/受影响操作的已知原结果，不发起新的业务命令',
        '返回当前可见范围内的原操作成功/失败/待核及计量状态，原业务日和原结果与当前值分开。',
        ['终端使用operationRef或完整原requestId+operationKind+targetRef，超时未获本方引用仍可查。',
         '受信后台才可按可信源操作+事件+类型+目标查询组核对；终端不自报可信事实身份。',
         '服务端核当前读取对象范围与多组引用一致性，不重审新写权限/日期/班次/额度；未知保留原上下文。'],
        ['全量请求列表、审计查询', '重执保存/承接/转派或重新计量', '凭已知引用获得读权'],
        [8,10,13,37], [1,3,5,7,8,9], [2,4,6,10,17,18], [1,10],
        '独立核对具有只读触发和结果，区别于各写入的即时反馈；跨页面与操作类型复用一项，不按超时/成功/待核状态拆分。',
        initiator='当前有权查看者或具可信原事实范围的后台责任方')
    add(16, '评估新增承接资格', ('呼叫中心','新增承接控制'), '准确坐席的一项新增承接候选',
        '原业务责任在尚未受理意图中请求评估适用控制',
        '给出当时可尝试、拒绝或待核及保底缺口；该结果不执行原业务、不记量、不预留容量。',
        ['分别核已配班次/时段、M/m、有效分类和当前真实量，缺一能力不绕过另一已配控制。',
         '满额停止真正新增；保底缺口按实际额度展示。', '只返回终端有权最小结论，分配权不自动授目标明细读取权。'],
        ['最终执行许可', '完整派单排序引擎或容量预留', '将AI建批或名单导入当承接'],
        [26,27,39,40,41,42], [7,9], [7,8,10,11,12,14,18], [1,11],
        '候选评估的可尝试结论可独立核验且无执行副作用，与FUNC-21017最终准入分别保留；条件判断、保底提示和缺配状态是本评估明细。',
        initiator='具原业务权的分派/承接责任方', layer='backend_business_control')
    add(17, '执行新增承接控制', ('呼叫中心','新增承接控制'), '原业务中尚未受理的真正新增承接意图',
        '原业务责任即将执行该次真正新增承接',
        '在最新资格及有效额度允许时衔接同次原承接，给出业务结果和计量状态；不满足时阻止该次新增。',
        ['执行前重核原业务/身份/资源资格及已配班次、最新M/m和真实量，预检不是永久许可。',
         '无保留类别或已退量回转按新增；仍保留N/C的回转不误走新增审批。',
         '同次协调衔接原业务明确结果及FUNC-21018的计量责任，成功/失败/计量待核分别处理，不再加一次N。'],
        ['新增原承接、撤回、转派或跨租户权限', '改变旧拨接挂资格', '受信旧事实按当前额度重新审批'],
        [26,27,28,29,40,41,42], [7,9], [1,7,8,10,12,14,17,18], [1,11,12,13],
        '本条只列2.1新引入的最终准入控制能力，原承接业务本身仅为底座依赖，不将其整项重计为迭代功能；预检FUNC-21016和成功事实N处理FUNC-21018有不同触发/结果，不因同次协调合并，也不重复执行承接。',
        initiator='具原业务权的分派/承接责任方', layer='backend_business_control')
    add(18, '登记新增承接量', ('呼叫中心','坐席日任务计量'), '准确坐席/事项/业务日的有效新增N',
        '受信原业务已明确成功承接的事实进入处理',
        '按真实原业务日仅补齐尚缺的有效N；重复或已有分类保持，合法退量不被旧成功复活。',
        ['核可信原操作、事项轮次、租户/坐席及实际成功时点；跨业务按准确坐席自然日去重。', '转入旧事项通常为接收席新增；同日原席仍保留N/C就保留分类，已退量后的真正新承接才重新计N。', '与最终准入及变更净量处理共享同次语义，不重复N++。'],
        ['终端自报成功事实', '新承接执行权限', '同次完成/重拨后返还日量'],
        [28,29,30], [7,9], [11,12,15,16,17,18], [13,10],
        '真实承接事实可独立到达/重放并产生计量结果，与执行准入不同；重复保护、迟到及当前可见裁剪归本操作明细。',
        initiator='可信原承接事实处理责任方', layer='trusted_fact_processing')
    add(19, '登记继续跟进量', ('呼叫中心','坐席日任务计量'), '准确坐席/既有事项/业务日的有效继续C',
        '此前已承接事项在相应业务日真实开始继续办理的受信事实进入',
        '当日无有效N/C时仅登记一次C；已有N或C保持原分类，满额旧事项继续可形成超量。',
        ['真实实际开始才计量，打开页面、日切或拨号页面查询不作为开始事实。', '同事项同席同日重拨不重复；已N不再计C；按真实原业务日处理迟到/重放。', '满额不阻原合法旧事项继续，完成不退量；T与有据超量在当前查询中展示。'],
        ['新增电话/事项办理权限', '自动开始办理', '终端记数或因满额禁旧呼叫'],
        [31,32,33,34], [8], [11,13,16,17,18], [14,10],
        '实际开始既有事项与成功新增承接是不同事实/分类，分别为FUNC-21019和21018；日切、重拨、满额继续与N/C互斥是本操作规则。',
        initiator='可信原实际开始事实处理责任方', layer='trusted_fact_processing')
    add(20, '撤回后调整日任务量', ('呼叫中心','坐席日任务计量'), '成功撤回事项的原坐席有效日量',
        '原业务合法撤回明确成功且没有接收方的受信事实进入',
        '仅原席当日有效新增且该席未实际办理时归还N/T；已办理、C或完成均保留，未知/失败不提前退量。',
        ['沿可信原撤回操作、准确原席/事项/日及该席实际办理状态决定净量。', '重复/乱序不重复退量，不复活已合法移除的计数。', '处理结果与原业务成功分开；计量待核只核原事实，不重执撤回。'],
        ['执行原业务撤回', '为无接收方情形虚造目标席或审批新增', '前台修数、历史报表'],
        [35,36,37], [9], [11,13,15,16,17,18], [15,10],
        '纯撤回只有原席净结果，转派还需接收席分类与双方一致结果，分别为FUNC-21020/21021；退或不退是撤回处理分支，不各拆一项。',
        initiator='可信原撤回事实处理责任方', layer='trusted_fact_processing')
    add(21, '转派后调整双方日任务量', ('呼叫中心','坐席日任务计量'), '成功转派事项的原席及目标席有效日量',
        '原业务合法转派或同日回转明确成功的受信事实进入',
        '原席按未办理有效N规则退量或保留，目标按已有有效分类保留或新增，形成可核对的同次双方净量。',
        ['原席当日新增且未办理才退；已办理/C/正常完成不退，不套其他坐席历史办理状态。',
         '普通转入通常计接收席新增；同日回原席仍保留N/C则不转类、不重复，已退量回来按新的新增资格承接后计N。',
         '已成功事实不按当前M/班次重批或再转派；与另到N事实共享同次净结果，迟到/乱序/重复不多退多加。'],
        ['执行原转派或授予跨租户权限', '双方统计无权时完整披露', '重复承接/新增计量副本'],
        [29,35,36,37,38], [9], [11,12,13,15,16,17,18], [15,10,13],
        '转派与纯撤回在目标和完成结果上不同，分别列项。回转是已确认转派的目标回到原席、分类有保留/已退量的分支，完整包含AC-21038；不凭changeKind枚举另造用户回转操作。',
        initiator='可信原转派/回转事实处理责任方', layer='trusted_fact_processing')
    mappings = {
        '21001':[1],'21002':[1],'21003':[2,3],'21004':[4],'21005':[5,6],'21006':[7],'21007':[15],
        '21020':[8,11],'21021':[11,14],'21022':[14],'21023':[11],'21024':[12,13],'21025':[15],'21026':[8],
        '21040':[8],'21041':[9,10],'21042':[9,10],'21043':[15],'21044':[9,10],
        '21060':[1,8,11,14],'21061':[1,8,11,14],'21062':[8],'21063':[1],'21064':[15],
        '21080':[16],'21081':[17,18],'21082':[14],'21083':[15],
        '21100':[15],'21101':[15],'21102':[19],'21103':[16,17,18,20,21],'21104':[15],
        '21120':[14],'21121':[19],'21122':[15],'21123':[14],
    }
    by_id = {f['id']: f for f in features}
    for page in page_data['pages']:
        page['function_ids'] = []
        page['planning_status'] = 'S7_function_attributed'
        for action in page['actions']:
            numbers = mappings[action['id'].partition('-')[2]]
            action['source_function_ids'] = ids('FUNC', numbers)
            page['function_ids'].extend(action['source_function_ids'])
            action['attribution_boundary'] = '仅本轮新增能力片段/必要界面明细；不由此计入整页旧操作或授予权限。'
            if action['id'] in {'ACTION-21026','ACTION-21062','ACTION-21063'}:
                action['ui_detail_attribution'] = {'kind':'navigation_to_existing_function','counts_as_independent_operation':False,
                    'parent_function_ids':action['source_function_ids'],'rule':'导航目标重新核自身读取/管理权，跳转不是独立新增业务功能。'}
            if action['id'] in {'ACTION-21041','ACTION-21044'}:
                action['main_operation_details'] = [dict(parent_ref=fid, necessary_same_transaction=True,
                    rationale='选择/关闭同一日期编辑是对应初排或改班的输入/取消分支，不单独计项；关闭不提交、不发生写入，也不宣称父操作已成功。',
                    **{k:by_id[fid]['boundary'][k] for k in ('business_object','trigger','completion_result')})
                    for fid in action['source_function_ids']]
        page['function_ids'] = sorted(set(page['function_ids']))
    conditions = {
        'ACTION-21003':[(2,'当前字段明确未关联的设置意图'),(3,'当前字段已有关联的换绑意图')],
        'ACTION-21005':[(5,'当前字段明确未关联的设置意图'),(6,'当前字段已有关联的换绑意图')],
        'ACTION-21042':[(9,'当前日期明确未配置的首次安排'),(10,'当前日期已有安排的修改')],
        'ACTION-21024':[(12,'坐席M/m明确未配置的初配'),(13,'坐席M/m已生效后的修改')],
        'ACTION-21081':[(17,'尚未受理且真正新增的原业务意图'),(18,'原承接已经明确成功且可信成功事实进入计量')],
        'ACTION-21102':[(19,'原旧事项在相应业务日实际开始办理的可信事实')],
        'ACTION-21121':[(19,'原旧事项在相应业务日实际开始办理的可信事实')],
        'ACTION-21103':[(16,'尚未受理的目标分派/回转候选需先辨有效分类及适用控制时；纯撤回及旧成功事实不适用'),(17,'目标无保留分类或已退量回转的新承接意图执行前'),
                        (18,'已明确成功且N事实独立到达，和变更净量共享语义'),(20,'原撤回明确成功且没有目标接收方的事实'),
                        (21,'原转派/回转明确成功，存在准确目标的可信事实')],
    }
    for page in page_data['pages']:
        for action in page['actions']:
            if action['id'] in conditions:
                staged = action['id'] in {'ACTION-21081','ACTION-21103'}
                if staged:
                    action['conditional_mapping_semantics'] = '阶段条件可合法衔接：评估后对真正新增作最终控制，成功后处理可信事实；撤回/转派类型各按事实适用。旧成功事实不重走新准入，同次N只应用一次。'
                action['conditional_function_mappings'] = [
                    {'function_id':ids('FUNC',[n])[0], 'operation_key':by_id[ids('FUNC',[n])[0]]['operation_key'],
                     'condition':condition,
                     'excluded_cases':(['旧已成功事实不得重新准入或重执原业务。','同次协调、N事实与双方净量不得各自重复计N；纯撤回不虚造目标承接。']
                                       if staged else ['不符合本条状态/事实条件时不套用，未知不猜配。','读取/导航不构造事实，旧已成功事实不重执业务。'])}
                    for n,condition in conditions[action['id']]]
    for feature in features:
        feature['source_page_ids'] = [p['id'] for p in page_data['pages'] if feature['id'] in p['function_ids']]
        feature['source_action_ids'] = [a['id'] for p in page_data['pages'] for a in p['actions'] if feature['id'] in a['source_function_ids']]
    refinements = [
        {'acceptance_ids':ids('AC',[8,10]), 'rule_ids':ids('BR',[2,3,4]),'source_ids':['SRC-21019'],
         'interpretation':'原文待细化部分已由用户明确：两字段分别选填，租户内各自唯一、跨租户可重复，管理员可清空换绑并留痕；格式/比较的工程合同仍未定。'},
        {'acceptance_ids':ids('AC',[14]), 'rule_ids':ids('BR',[5,6,7]),'source_ids':['SRC-21018'],
         'interpretation':'历史只读、今天及未来可改；排班只影响新任务分派，电话状态独立，不引入独立在岗三态。'},
        {'acceptance_ids':ids('AC',[26,27]), 'rule_ids':ids('BR',[8,9,10]),'source_ids':['SRC-21018','SRC-21019'],
         'interpretation':'按排班/接收量能力分别生效：明确缺配仅跳过相应新控制，未知不当缺配；已保存M/m立即供后续新增，N/C保留，不设统一启用开关。'},
    ]
    feature_data = {'schema_version':'1.0','granularity_version':'business-operation@2','version':'2.1.0',
        'baseline_status':'S7_scope_ready_G3_not_frozen','implementation_status':'not_developed',
        'counting_boundary':'只计本轮新增/改变的独立业务操作；账号租户及原业务底座不重列，条数不代表标准功能点或报价。',
        'classification_basis':'21项均为2.1首次引入的独立能力，标new；5个承载页和4个业务场景虽受影响，其原CRUD/承接/拨接挂/转派操作仅作基础依赖，不因复用页面或2.0尚未开发而重计为迭代或新增。',
        'features':features,'acceptance_refinements':refinements,
        'retained_capability_references':[], 'unresolved_operation_boundaries':[],
        'base_reference_boundary':{'status':'prototype_reference_only','counts_as_delta':False,
            'source_ids':['SRC-21020','SRC-21022'],'rule':'本期ACTION仅新增能力片段。未改的登录、品牌租户、账号/角色、电话作业与原撤回/转派执行只作依赖；不以没有真实接口为由虚造存量工程完成。'}}
    write('memory/feature-list.json', feature_data)
    page_data['planning_status'] = 'S7_function_attributed'
    write('planning/page-index.json', page_data)
    facts = read('memory/project-facts.json')
    facts['scope']['in'] += [s for s in ['独立当前日量查询及已知原操作只读核对','既有新增承接的资格评估与最终控制','可信新增/继续/撤回/转派事实的日计量处理'] if s not in facts['scope']['in']]
    facts['product_structure'] = [
        {'name':'成员外部身份','description':'租户成员的统一读取，以及e3sPlus/企微分别设置、换绑和清空。'},
        {'name':'全体坐席排班','description':'有权月查询和日期初排/改班；固定三班及休息，电话状态独立。'},
        {'name':'坐席接收量','description':'M/m查询、初配/修改及独立当日N/C/T/R/G/O查询。'},
        {'name':'新增承接与日计量','description':'候选评估、最终控制、N/C事实处理及撤回/转派净量，原业务权限分别核验。'},
        {'name':'共用原结果核对','description':'只读核对已知原操作，业务结果、计量状态及当前视图分开。'}]
    facts['state_models'] = [
        {'name':'能力配置与读取状态','states':['加载中','明确未配置','已配置','未知/待核','明确失败','无权','无关联'],
         'transitions':['可靠读取才确认已配或未配；未知不回退原规则。','保存成功后按对应能力参与后续新增，不清零N/C。']},
        {'name':'同次操作结果','states':['处理中','明确成功','明确失败','待核'],
         'transitions':['核同次原操作不重执命令；结果展示仍核当前读取范围。','业务成功与计量待核可以并存，原结果与当前值分开。']},
        {'name':'事项在坐席自然日的有效分类','states':['无有效量','有效N','有效C','已合法退量'],
         'transitions':['成功新增尚缺有效分类时记N；旧事项实际开始且无N/C才记C。','同日回原席保留已有分类；已退量后新承接才重核再计N。','未办理当日新增撤回/转派可退，已办理、C及完成不退。']}]
    facts['function_baseline'] = {'stage':'S7','status':'ready_for_verification','functions':len(features),
        'new':sum(f['change_type']=='new' for f in features),'iteration':sum(f['change_type']=='iteration' for f in features),
        'review_view':'outputs/feature-list.md','baseline_view':'outputs/product-structure-and-business-process-baseline.md',
        'final_freeze':'G3_pending','implementation':'not_developed'}
    write('memory/project-facts.json', facts)
    print(json.dumps({'features':len(features),'actions':len(mappings),'new':facts['function_baseline']['new'],'iteration':facts['function_baseline']['iteration']},ensure_ascii=False))


if __name__ == '__main__':
    build()
