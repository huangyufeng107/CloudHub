"""云培育中心 2.0.0（r13 冻结基线）领域模型、状态机与持久化业务服务。

所有外部依赖（天网来件、外部历史、阿里百炼智能体、企微、外部下发系统、AliCTI 提示音与定时质检）
均在同一个 BEGIN IMMEDIATE SQLite 事务内以本地受控状态机执行，不发起任何外部网络请求。
"""
from __future__ import annotations

from copy import deepcopy
import csv
from datetime import date, datetime, timedelta
import io
import re
from secrets import choice

try:
    from .platform_ai_integration import AiIntegrationDemoMixin
    from . import platform_intake_codes as intake_codes
    from . import platform_nurture_reports as nurture_reports
    from . import platform_call_history as call_history
    from .platform_common import (
        TZ, dump, load, now, fail, ident, text, boolean, integer,
        require_revision, require_operator, paginate, redact, digest, json_get
    )
except ImportError:
    from platform_ai_integration import AiIntegrationDemoMixin
    import platform_intake_codes as intake_codes
    import platform_nurture_reports as nurture_reports
    import platform_call_history as call_history
    from platform_common import (
        TZ, dump, load, now, fail, ident, text, boolean, integer,
        require_revision, require_operator, paginate, redact, digest, json_get
    )

# 2.0.0 班次默认配置（北京时间）
DEFAULT_SHIFTS = {
    '早班': ['09:00', '18:00'],
    '中班': ['12:00', '21:00'],
    '晚班': ['14:00', '23:00'],
}
SHIFT_NAMES = ('早班', '中班', '晚班', '休息')
DEFAULT_MANUAL_HOURS = ['09:00', '20:55']
TIME_RE = re.compile(r'^(?:[01]\d|2[0-3]):[0-5]\d$')
DATE_RE = re.compile(r'^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$')
MONTH_RE = re.compile(r'^\d{4}-(0[1-9]|1[0-2])$')

# 2.0.0 迁入的 15 项 DCC 培育回访填写字段定义
DCC_FOLLOWUP_SPECS = [
    dict(key='contactStatus', label='接触状态', kind='select', required=True,
         options=['已接通', '正常接通', '客户拒绝', '未接听', '通话中', '关机', '停机', '空号', '错号']),
    dict(key='gender', label='性别', kind='select', required=False,
         options=['男', '女', '未知']),
    dict(key='visitResult', label='回访结果', kind='select', required=True,
         options=['下次回访', '有意向', '待考虑', '已邀约到店', '已预约试驾', '已下订', '已成交',
                  '无效线索', '无意向', '拒接', '请勿打扰', '投诉', '稍后回拨', '短信跟进',
                  '号码失效', '空号无效', '错号', '无人接听下发', '休眠失联', '下发门店',
                  '试驾线索下发', '意向线索下发', '战败', '休眠未购', '无效结案', '阶段性战败']),
    dict(key='intentLevel', label='意向级别', kind='select', required=False,
         options=['H', 'A', 'B', 'C', 'E', 'F', 'L', 'N']),
    dict(key='altPhone', label='备用电话', kind='text', required=False, options=[]),
    dict(key='nextVisitTime', label='下次回访时间', kind='datetime', required=False, options=[]),
    dict(key='intentCar', label='意向车辆', kind='select', required=False,
         options=['N6', 'N7', 'NX8', '轩逸', '天籁', '逍客', '奇骏', 'ARIYA艾睿雅', '探陆']),
    dict(key='intentStore', label='意向门店', kind='select', required=False,
         options=['DLR-BJ-CY-002', 'DLR-GD-GZ-001', 'DLR-SH-PD-004', 'A0906', 'A0910', 'A0937', 'B0104']),
    dict(key='purchaseType', label='购车方式', kind='select', required=False,
         options=['全款', '贷款/分期', '置换', '以租代购']),
    dict(key='planBuyTime', label='计划购买时间', kind='select', required=False,
         options=['7天内', '15天内', '1个月内', '3个月内', '半年内', '1年内', '暂无计划']),
    dict(key='wecomStatus', label='添加企微', kind='select', required=False,
         options=['已添加', '未添加', '客户拒绝', '无需添加']),
    dict(key='expectStoreTime', label='预计到店时间', kind='datetime', required=False, options=[]),
    dict(key='resultReason', label='结果原因', kind='select', required=False,
         options=['客户忙，改期联系', '需家人商议', '需要再了解', '价格商谈中', '已邀约到店',
                  '对比竞品中', '价格待考虑', '已购其他品牌', '暂无购车计划', '预算不符',
                  '明确拒接', '三天四次无法接通', '用户要求不联系', '其他']),
    dict(key='visitDesc', label='回访描述', kind='textarea', required=True, options=[]),
    dict(key='remark', label='备注信息', kind='textarea', required=False, options=[]),
]

# 2.0.0 东风日产十类基础数据字典定义及种子项
FOUNDATION_DICT_TYPES = [
    dict(code='CONTACT_STATUS', name='接触状态', scope='业务字典', importable=False),
    dict(code='RETURN_VISIT_RESULT', name='回访结果', scope='业务字典', importable=False),
    dict(code='INTENT_SERIES', name='意向车系', scope='业务字典', importable=True),
    dict(code='PRECALL_CALL_STATUS', name='预外呼通话状态', scope='业务字典', importable=False),
    dict(code='CALL_STATUS', name='通话状态', scope='业务字典', importable=False),
    dict(code='ABNORMAL_REASON', name='异常原因', scope='业务字典', importable=True),
    dict(code='INTENT_LEVEL', name='意向等级', scope='业务字典', importable=False),
    dict(code='INITIAL_LEAD_STATUS', name='线索状态', scope='业务字典', importable=False),
    dict(code='NEV_TEST_DRIVE_DEALER', name='赛马门店', scope='业务字典', importable=True),
    dict(code='NEV_HORSE_RACE_GROUP', name='赛马小组', scope='业务字典', importable=True),
]

FOUNDATION_DICT_SEED = {
    'CONTACT_STATUS': [
        dict(code='CONNECTED', name='正常接通', order=10, status='启用', refs=4),
        dict(code='NO_ANSWER', name='无人接听', order=20, status='启用', refs=8),
        dict(code='WECHAT_FOLLOW_UP', name='企微跟进', order=30, status='启用', refs=2),
        dict(code='CUSTOMER_REJECTED', name='客户拒绝', order=40, status='启用', refs=2),
        dict(code='EMPTY_NUMBER', name='空号', order=50, status='启用', refs=1),
    ],
    'RETURN_VISIT_RESULT': [
        dict(code='NEXT_FOLLOW_UP', name='下次回访', order=10, status='启用', refs=6),
        dict(code='TEST_DRIVE_LEAD', name='试驾线索下发', order=20, status='启用', refs=3),
        dict(code='INTENT_LEAD', name='意向线索下发', order=30, status='启用', refs=4),
        dict(code='DORMANT_UNREACHABLE', name='休眠失联', order=40, status='启用', refs=5),
        dict(code='DORMANT_NOT_PURCHASED', name='休眠未购', order=50, status='启用', refs=5),
        dict(code='INVALID_CLOSED', name='无效结案', order=60, status='启用', refs=2),
        dict(code='LOST', name='战败', order=70, status='启用', refs=2),
    ],
    'INTENT_SERIES': [
        dict(code='N6', name='N6', order=10, status='启用', refs=5),
        dict(code='SYLPHY', name='轩逸', order=20, status='启用', refs=3),
        dict(code='TEANA', name='天籁', order=30, status='启用', refs=2),
        dict(code='ARIYA', name='ARIYA', order=40, status='启用', refs=0),
    ],
    'PRECALL_CALL_STATUS': [
        dict(code='NO_ANSWER', name='无人接听', order=10, status='启用', refs=5),
        dict(code='BUSY', name='忙音', order=20, status='启用', refs=1),
        dict(code='AGENT_NO_ANSWER', name='坐席未接', order=30, status='启用', refs=0),
    ],
    'CALL_STATUS': [
        dict(code='NO_ANSWER', name='2-无人接听', order=10, status='启用', refs=14),
        dict(code='BUSY', name='3-占线', order=20, status='启用', refs=9),
        dict(code='REJECTED', name='4-拒接', order=30, status='启用', refs=11),
    ],
    'ABNORMAL_REASON': [
        dict(code='NO_FUNDS', name='资金不足', order=10, status='启用', refs=3, applicableLeadStatuses=['总部_休眠未购']),
        dict(code='UNREACHABLE_3D', name='三天四次无法接通', order=20, status='启用', refs=5, applicableLeadStatuses=['总部_休眠失联']),
        dict(code='COMPETITOR', name='关注竞品车型', order=30, status='启用', refs=0, applicableLeadStatuses=['总部_战败']),
    ],
    'INTENT_LEVEL': [
        dict(code='HIGH', name='高', order=10, status='启用', refs=12),
        dict(code='MID', name='中', order=20, status='启用', refs=10),
        dict(code='LOW', name='低', order=30, status='启用', refs=8),
        dict(code='NO_INTENT', name='无意向', order=40, status='启用', refs=6),
    ],
    'INITIAL_LEAD_STATUS': [
        dict(code='HQ_HIGH_INTENT', name='总部_高意向', order=10, status='启用', refs=14),
        dict(code='HQ_DORMANT_NOT_PURCHASED', name='总部_休眠未购', order=20, status='启用', refs=9),
        dict(code='HQ_DORMANT_UNREACHABLE', name='总部_休眠失联', order=30, status='启用', refs=8),
        dict(code='HQ_LOST', name='总部_战败', order=40, status='启用', refs=6),
    ],
    'NEV_TEST_DRIVE_DEALER': [
        dict(code='A0906', name='沈阳汇丰沈大', province='辽宁', city='沈阳', region='和平区', relatedGroup='王者队', scheduleScore='85', order=10, status='启用', refs=0),
        dict(code='A0910', name='沈阳中晨诚隆', province='辽宁', city='沈阳', region='铁西区', relatedGroup='荣耀队', scheduleScore='82', order=20, status='启用', refs=0),
        dict(code='A0902', name='沈阳新世纪', province='辽宁', city='沈阳', region='沈河区', relatedGroup='王者队', scheduleScore='78', order=30, status='启用', refs=0),
        dict(code='A0937', name='沈阳东风南方辽沈', province='辽宁', city='沈阳', region='大东区', relatedGroup='王者队', scheduleScore='88', order=40, status='启用', refs=0),
        dict(code='B0104', name='北京东风南方亮马', province='北京', city='北京', region='朝阳区', relatedGroup='飞跃队', scheduleScore='90', order=50, status='启用', refs=0),
        dict(code='00123', name='前导零门店（合成）', province='广东', city='广州', region='天河区', relatedGroup='荣耀队', scheduleScore='95', order=60, status='启用', refs=0),
    ],
    'NEV_HORSE_RACE_GROUP': [
        dict(code='HRG_A1', name='王者队', order=10, status='启用', refs=0),
        dict(code='HRG_A2', name='荣耀队', order=20, status='启用', refs=0),
        dict(code='HRG_A6', name='飞跃队', order=30, status='启用', refs=0),
    ],
}

# 五类内置智能体能力
BUILTIN_AGENTS = [
    dict(key='scriptRecommend', label='智能话术推荐'),
    dict(key='leadRating', label='线索智能评级'),
    dict(key='smartFill', label='智能填单'),
    dict(key='callAnalysis', label='通话分析'),
    dict(key='qualityInspection', label='智能质检'),
]

# 敏感词预设类别
SENSITIVE_CATEGORIES = [
    '不尊重客户', '推卸责任/消极应对', '不专业表述', '不耐烦/催促/打断',
    '挑衅/对立/威胁', '否定/质疑客户', '其他违规'
]

EXCLUDED_CATEGORY_NAMES = {'留资未满', '三无忧'}


def _non_empty(value):
    """0 与 False 在业务中属于有效非空值（AC-544）。"""
    return value is not None and value != '' and value != []


class NurtureMixin(AiIntegrationDemoMixin):
    """云培育中心 2.0.0 全链路业务 Mixin。"""

    def _n_key(self, tenant_id, kind, raw_id):
        prefix = f'{tenant_id}:{kind}:'
        return raw_id if str(raw_id).startswith(prefix) else prefix + str(raw_id)

    def _n_rows(self, db, tenant_id, kind):
        rows = db.execute(
            'SELECT data FROM platform_nurture WHERE tenant_id=? AND kind=? ORDER BY rowid',
            (tenant_id, kind)
        ).fetchall()
        return [load(r['data']) for r in rows]

    def _n_get(self, db, tenant_id, kind, raw_id, required=True):
        pk = self._n_key(tenant_id, kind, raw_id)
        row = db.execute(
            'SELECT data FROM platform_nurture WHERE id=? AND tenant_id=? AND kind=?',
            (pk, tenant_id, kind)
        ).fetchone()
        if not row:
            if required:
                fail('请求的培育业务对象不存在或不属于当前租户', 'NOT_FOUND', 404)
            return None
        return load(row['data'])

    def _n_put(self, db, tenant_id, kind, obj):
        raw_id = obj.get('id')
        if not raw_id:
            raise ValueError('Nurture object id required')
        pk = self._n_key(tenant_id, kind, raw_id)
        stored = deepcopy(obj)
        stored['tenant_id'] = tenant_id
        stored['kind'] = kind
        db.execute(
            'INSERT INTO platform_nurture(id,tenant_id,kind,data) VALUES(?,?,?,?) '
            'ON CONFLICT(id) DO UPDATE SET data=excluded.data',
            (pk, tenant_id, kind, dump(stored))
        )
        return stored

    def _n_delete(self, db, tenant_id, kind, raw_id):
        pk = self._n_key(tenant_id, kind, raw_id)
        db.execute(
            'DELETE FROM platform_nurture WHERE id=? AND tenant_id=? AND kind=?',
            (pk, tenant_id, kind)
        )

    def _n_ensure_seed(self, db, tenant_id):
        """按租户惰性初始化 2.0.0 种子数据，不污染 PlatformService.__init__ 的旧表快照。"""
        marker = self._n_get(db, tenant_id, 'seed_marker', 'v2_r13', required=False)
        if marker:
            return
        stamp = now()
        today_str = datetime.now(TZ).strftime('%Y-%m-%d')

        # 1. 初始化班次与工作时间配置
        self._n_put(db, tenant_id, 'schedule_config', dict(
            id='default',
            shifts=deepcopy(DEFAULT_SHIFTS),
            shift_history=[dict(effective_on='', hours=deepcopy(DEFAULT_SHIFTS))],
            work_hours=DEFAULT_MANUAL_HOURS.copy(),
            schedules={},
            revision=1,
            updated_at=stamp,
        ))

        # 2. 初始化东风日产十类基础数据字典
        for dtype in FOUNDATION_DICT_TYPES:
            tcode = dtype['code']
            items = []
            for item in FOUNDATION_DICT_SEED.get(tcode, []):
                items.append(dict(
                    id=f'{tcode}_{item["code"]}',
                    type_code=tcode,
                    **deepcopy(item),
                    revision=1,
                    updated_at=stamp,
                ))
            self._n_put(db, tenant_id, 'foundation_dict', dict(
                id=tcode,
                code=tcode,
                name=dtype['name'],
                scope=dtype['scope'],
                importable=dtype['importable'],
                items=items,
                revision=1,
                updated_at=stamp,
            ))

        # 3. 初始化一级业务分类与二级业务分类（留资线索 clueid、培育线索 hclueid）及 15 项回访字段
        for fam_id, fam_name, fam_code in [('fam_lead', '线索', 'LEAD'), ('fam_aftersales', '售后', 'AFTERSALES')]:
            self._n_put(db, tenant_id, 'category_family', dict(
                id=fam_id,
                name=fam_name,
                code=fam_code,
                enabled=True,
                revision=1,
                created_at=stamp,
                updated_at=stamp,
            ))

        default_import_fields = [
            dict(key='name', label='客户姓名', type='text', required=True),
            dict(key='phone', label='手机号码', type='phone', required=True),
            dict(key='dealer', label='意向门店编码', type='text', required=False),
            dict(key='series', label='意向车系', type='text', required=False),
            dict(key='leadStatus', label='线索状态', type='select', required=False,
                 options=['总部_高意向', '总部_休眠未购', '总部_休眠失联', '总部_战败']),
            dict(key='needsNurture', label='是否需要培育', type='select', required=False, options=['是', '否']),
            dict(key='smartCode', label='SmartCode', type='text', required=False),
        ]

        for sub_id, sub_name, sub_code, primary_key in [
            ('sub_nurture', '培育线索', 'NURTURE_LEAD', 'hclueid'),
            ('sub_retention', '留资线索', 'RETENTION_LEAD', 'clueid'),
        ]:
            imp = [dict(key=primary_key, label='培育线索编号' if primary_key == 'hclueid' else '留资编号',
                        type='text', required=True)] + deepcopy(default_import_fields)
            self._n_put(db, tenant_id, 'subcategory', dict(
                id=sub_id,
                family_id='fam_lead',
                family_name='线索',
                name=sub_name,
                code=sub_code,
                primary_key=primary_key,
                enabled=True,
                import_fields=imp,
                followup_fields=deepcopy(DCC_FOLLOWUP_SPECS),
                scene_apps=dict(pre_rating_app_id='dep_prerating_1', script_app_id='dep_script_1'),
                revision=1,
                created_at=stamp,
                updated_at=stamp,
            ))

        # 4. 初始化外部依赖（百炼接口、预评分、企微、优秀话术、外部下发）
        deps = [
            dict(id='dep_bailian_fill', name='百炼智能填单接口', category='bailian', app_id='bl_app_fill_01',
                 interface_key='BL_KEY_FILL', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_bailian_analysis', name='百炼通话分析接口', category='bailian', app_id='bl_app_analysis_02',
                 interface_key='BL_KEY_ANALYSIS', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_bailian_rating', name='百炼线索评级接口', category='bailian', app_id='bl_app_rating_03',
                 interface_key='BL_KEY_RATING', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_bailian_script', name='百炼话术推荐接口', category='bailian', app_id='bl_app_script_04',
                 interface_key='BL_KEY_SCRIPT', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_bailian_qi', name='百炼智能质检接口', category='bailian', app_id='bl_app_qi_05',
                 interface_key='BL_KEY_QI', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_prerating_1', name='天网线索预评分系统', category='preRating', app_id='ext_prerating_01',
                 interface_key='EXT_PRERATING', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_wecom_1', name='东风日产企微协同应用', category='wecom', app_id='ext_wecom_01',
                 interface_key='EXT_WECOM', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_script_1', name='东风日产优秀话术库', category='excellentScript', app_id='ext_script_01',
                 interface_key='EXT_SCRIPT', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
            dict(id='dep_delivery_1', name='天网下游接收系统', category='delivery', app_id='ext_delivery_01',
                 interface_key='EXT_DELIVERY', brand_ids=['BRAND-NISSAN'], tenant_ids=['t1', 't2']),
        ]
        for d in deps:
            self._n_put(db, tenant_id, 'external_dependency', dict(
                **d, enabled=True, remarks='本地模拟外部依赖', revision=1, created_at=stamp, updated_at=stamp
            ))

        # 5. 初始化五类内置智能体绑定与线索智能评级规则
        default_bindings = {
            'scriptRecommend': 'BL_KEY_SCRIPT',
            'leadRating': 'BL_KEY_RATING',
            'smartFill': 'BL_KEY_FILL',
            'callAnalysis': 'BL_KEY_ANALYSIS',
            'qualityInspection': 'BL_KEY_QI',
        }
        for agent_def in BUILTIN_AGENTS:
            akey = agent_def['key']
            ikey = default_bindings[akey]
            dep = next(d for d in deps if d['interface_key'] == ikey)
            self._n_put(db, tenant_id, 'agent_binding', dict(
                id=akey,
                type=akey,
                name=agent_def['label'],
                interface_key=ikey,
                interface_name=dep['name'],
                app_id=dep['app_id'],
                brand_ids=['BRAND-NISSAN'],
                tenant_ids=[tenant_id],
                remarks='默认关联百炼接口（本地模拟）',
                enabled=True,
                editable=True,
                revision=1,
                updated_at=stamp,
            ))

        self._n_put(db, tenant_id, 'lead_rating_config', dict(
            id='default',
            enabled=True,
            scene_ids=['highIntent', 'lost'],
            category_ids=['sub_nurture', 'sub_retention'],
            rows=[
                dict(id='highIntent', label='高意向线索下发', manualValues=['H', 'A'], aiValues=['H', 'A'], fallback='B'),
                dict(id='lost', label='战败线索', manualValues=['F', 'L'], aiValues=['F', 'L'], fallback='C'),
            ],
            revision=1,
            updated_at=stamp,
        ))

        # 6. 初始化三态配置：下发模板、树形培育策略、分配规则（含 r13 分渠道下发字段与左树右栏）
        delivery_tpl = dict(
            id='TW-DELIVERY-001',
            name='天网标准下发模板',
            category_id='sub_nurture',
            status='enabled',
            enabled=True,
            version='1.0',
            channels=dict(
                intent=dict(
                    human=dict(
                        criteria=[dict(field='round.intentLevel', operator='in', values=['H', 'A']),
                                  dict(field='round.result', operator='equal', value='意向线索下发')],
                        delivery_fields=[
                            dict(field_key='intentLevel', target_field='意向级别', fixed_value='', required=True),
                            dict(field_key='intentStore', target_field='意向门店', fixed_value='', required=True),
                            dict(field_key='visitDesc', target_field='回访描述', fixed_value='', required=False),
                        ],
                    ),
                    ai=dict(
                        criteria=[dict(field='ai.callStatus', operator='equal', value='已接通'),
                                  dict(field='ai.tag', operator='in', values=['高意向', 'A级'])],
                        delivery_fields=[
                            dict(field_key='ai.callStatus', target_field='AI话单状态', fixed_value='', required=True),
                            dict(field_key='ai.duration', target_field='AI通话秒数', fixed_value='', required=False),
                        ],
                    ),
                    delivery_mode='oneToOne',
                    audit_enabled=True,
                    target_type='internalTenant',
                    target_id='t2' if tenant_id == 't1' else 't1',
                    application_id='dep_delivery_1',
                ),
                lowQuality=dict(
                    human=dict(
                        criteria=[dict(field='round.intentLevel', operator='in', values=['F', 'N']),
                                  dict(field='round.result', operator='in', values=['战败', '无效结案'])],
                        delivery_fields=[
                            dict(field_key='visitResult', target_field='战败结果', fixed_value='', required=True),
                            dict(field_key='resultReason', target_field='战败原因', fixed_value='', required=False),
                        ],
                    ),
                    ai=dict(
                        criteria=[dict(field='ai.tag', operator='in', values=['战败', '空号'])],
                        delivery_fields=[
                            dict(field_key='ai.callStatus', target_field='AI话单状态', fixed_value='低质外呼', required=True),
                        ],
                    ),
                    delivery_mode='oneToOne',
                    audit_enabled=False,
                    target_type='externalSystem',
                    target_id='dep_delivery_1',
                    application_id='dep_delivery_1',
                ),
            ),
            versions=[dict(version='1.0', saved_at=stamp, status='enabled')],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        )
        self._n_put(db, tenant_id, 'delivery-templates', delivery_tpl)

        nurture_tpl = dict(
            id='TW-NURTURE-001',
            name='天网树形多轮培育策略',
            category_id='sub_nurture',
            delivery_template_id='TW-DELIVERY-001',
            delivery_template_version='1.0',
            status='enabled',
            enabled=True,
            version='1.0',
            strategy_tree=True,
            rules=[
                dict(
                    id='R1',
                    name='首轮高预评人工外呼',
                    event='接入后',
                    logic='and',
                    conditions=[dict(field='preRating', operator='greater', value='60')],
                    actions=['人工外呼'],
                    manual_assignment=dict(filter_steps=['leastDaily', 'highestScore']),
                    fallback=False,
                    children=[
                        dict(
                            id='R1-A',
                            name='二轮未接通转企微培育',
                            event='本轮培育完成',
                            logic='and',
                            conditions=[dict(field='round.result', operator='equal', value='下次回访')],
                            actions=['企微培育'],
                            wecom_verify_friend=True,
                            fallback=False,
                            children=[],
                        ),
                        dict(
                            id='R1-FB',
                            name='二轮兜底人工跟进',
                            event='本轮培育完成',
                            logic='and',
                            conditions=[],
                            actions=['人工外呼'],
                            fallback=True,
                            children=[],
                        ),
                    ],
                ),
                dict(
                    id='R2',
                    name='首轮普通预外呼',
                    event='接入后',
                    logic='and',
                    conditions=[dict(field='leadStatus', operator='equal', value='总部_休眠未购')],
                    actions=['预外呼'],
                    predictive_task_id='',
                    fallback=False,
                    children=[],
                ),
                dict(
                    id='R-ENTRY-FB',
                    name='接入层默认人工外呼兜底',
                    event='接入后',
                    logic='and',
                    conditions=[],
                    actions=['人工外呼'],
                    manual_assignment=dict(filter_steps=['leastLoad']),
                    fallback=True,
                    children=[
                        dict(
                            id='R-ENTRY-FB-1',
                            name='二轮续培企微跟进',
                            event='本轮培育完成',
                            logic='and',
                            conditions=[dict(field='round.result', operator='equal', value='下次回访')],
                            actions=['企微培育'],
                            wecom_verify_friend=True,
                            fallback=False,
                            children=[],
                        ),
                    ],
                ),
            ],
            versions=[dict(version='1.0', saved_at=stamp, status='enabled')],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        )
        self._n_put(db, tenant_id, 'nurture-templates', nurture_tpl)

        assign_rule = dict(
            id='TW-RULE-001',
            name='天网来件主分配规则',
            category_id='sub_nurture',
            status='enabled',
            enabled=True,
            version='1.0',
            in_transit_filter=True,
            cleaning=dict(
                logic='and',
                conditions=[],
                on_match='sameNumber',
                on_mismatch='stop',
                same_number=dict(window_minutes=30, match_action='firstOnly'),
                nurture_template_id='TW-NURTURE-001',
                nurture_template_version='1.0',
                delivery_template_id='TW-DELIVERY-001',
                delivery_template_version='1.0',
            ),
            step2_layout=dict(
                mode='left_tree_right_editor',
                top_summary=dict(
                    intake_destination='按30分钟同号窗口清洗后进入天网树形多轮培育策略',
                    nurture_summary='首轮高预评人工外呼 / 普通预外呼 / 接入兜底人工外呼',
                    round_end_destination='每轮完成先判天网标准下发模板，未命中再进入直属子策略组',
                    shared_delivery_template_id='TW-DELIVERY-001',
                ),
            ),
            versions=[dict(version='1.0', saved_at=stamp, status='enabled')],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        )
        self._n_put(db, tenant_id, 'assignment-rules', assign_rule)

        cold_rule = dict(
            id='TW-RULE-COLD',
            name='总部冷线索分配规则',
            category_id='sub_nurture',
            status='enabled',
            enabled=True,
            version='1.0',
            in_transit_filter=True,
            cleaning=dict(
                logic='and',
                conditions=[],
                on_match='sameNumber',
                on_mismatch='stop',
                same_number=dict(window_minutes=60, match_action='firstOnly'),
                nurture_template_id='TW-NURTURE-001',
                nurture_template_version='1.0',
                delivery_template_id='TW-DELIVERY-001',
                delivery_template_version='1.0',
            ),
            versions=[dict(version='1.0', saved_at=stamp, status='enabled')],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        )
        self._n_put(db, tenant_id, 'assignment-rules', cold_rule)

        # 7. 初始化填写联动规则与赛马门店规则
        self._n_put(db, tenant_id, 'field_linkage_rule', dict(
            id='FL-001',
            assignment_rule_id='TW-RULE-001',
            assignment_rule_name='天网来件主分配规则',
            assignment_rule_version='1.0',
            category_id='sub_nurture',
            enabled=True,
            mode_configs=dict(
                human=dict(
                    conditions=[dict(field_id='contactStatus', values=['已接通', '正常接通'])],
                    target_field_id='intentLevel',
                    action='restrict',
                    values=['H', 'A', 'B', 'C', 'F'],
                    required=True,
                ),
                ai=dict(
                    conditions=[dict(field_id='contactStatus', values=['未接听'])],
                    target_field_id='visitResult',
                    action='fixed',
                    values=['无人接听下发'],
                    required=True,
                ),
            ),
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        ))

        self._n_put(db, tenant_id, 'racing_store_rule', dict(
            id='RACE-001',
            assignment_rule_id='TW-RULE-001',
            assignment_rule_name='天网来件主分配规则',
            assignment_rule_version='1.0',
            category_id='sub_nurture',
            source='imported-intent-store',
            enabled=True,
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        ))

        # 8. 初始化 AI 业务场景与 AI 任务目录
        self._n_put(db, tenant_id, 'ai_scene', dict(
            id='AI-SCENE-001',
            name='天网首轮AI清洗场景',
            category_id='sub_nurture',
            category_name='培育线索',
            ai_task_id='AI-TASK-001',
            ai_task_name='天网AI语音任务一',
            import_source='api',
            tags=['高意向', 'A级', '待跟进', '战败', '空号'],
            field_mappings=[dict(source='phone', target='客户电话'), dict(source='hclueid', target='培育线索编号')],
            platform_synced=False,
            enabled=True,
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        ))

        self._n_put(db, tenant_id, 'ai_task', dict(
            id='AI-TASK-001',
            name='天网AI语音任务一',
            scene_id='AI-SCENE-001',
            scene_name='天网首轮AI清洗场景',
            category_id='sub_nurture',
            status='local_linked_pending_platform',
            platform_verified=False,
            overview=None,
            call_list=[],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        ))

        # 9. 初始化质检敏感词库、客户问句与质检记录样本
        for code, cat, kw, score, cap in [
            ('BZZK', '不尊重客户', '您自己不会吗 / 怎么还不明白', 10, None),
            ('TXZR', '推卸责任/消极应对', '找我也没用 / 不归我管', 15, 15),
            ('TXDW', '挑衅/对立/威胁', '我就这态度 / 有本事就投诉', 20, 20),
        ]:
            self._n_put(db, tenant_id, 'sensitive_word', dict(
                id=f'sw_{code}',
                code=code,
                category=cat,
                keywords=kw,
                score=score,
                cap=cap,
                revision=1,
                created_at=stamp,
                updated_at=stamp,
            ))

        for idx, qtext in enumerate([
            '这款车现在落地多少钱？',
            '实际续航能到多少公里？',
            '周末可以预约试驾吗？',
        ], 1):
            qcode = f'Q{idx:03d}'
            self._n_put(db, tenant_id, 'customer_question', dict(
                id=f'faq_{qcode}',
                code=qcode,
                question=qtext,
                date=today_str,
                revision=1,
                created_at=stamp,
                updated_at=stamp,
            ))

        agent_user = 'agent' if tenant_id == 't1' else 'other'
        agent_seat = f'agent_{tenant_id}'
        self._n_put(db, tenant_id, 'quality_record', dict(
            id='QI-REC-001',
            call_id='demo_media_fact',
            task_id='TW-TASK-001',
            round_id='R1',
            lead_code='HCLUE-2026-001',
            account_id=agent_user,
            agent_id=agent_seat,
            agent_name='演示坐席（合成）',
            customer_name='张先生',
            phone='13800138001',
            call_type='人工外呼',
            call_at=f'{today_str} 10:30:00',
            duration_seconds=185,
            inspected=True,
            agent_binding_key='BL_KEY_QI',
            rubric_version='v2.0-builtin',
            items=[
                dict(id='item_greeting', name='标准开场白与身份确认', dimension='服务礼仪', maxScore=20, score=20, passed=True, appealable=False),
                dict(id='item_need', name='购车需求与意向挖掘', dimension='业务能力', maxScore=40, score=30, passed=False, appealable=True, reason='未主动询问购车预算'),
                dict(id='item_invite', name='到店试驾邀约促成', dimension='转化促成', maxScore=40, score=35, passed=False, appealable=True, reason='未明确约定具体到店时段'),
            ],
            red_lines=[
                dict(id='rl_sensitive', name='外呼敏感词扣分', category='sensitive-word', deduction=10, passed=False, appealable=True, reason='命中敏感词：不耐烦催促'),
                dict(id='rl_compliance', name='合规红线（诱导承诺）', category='red-line', deduction=100, passed=True, appealable=True, reason=''),
            ],
            dialogue_tags=['价格敏感', '竞品对比', '意向轩逸'],
            transcript='坐席：您好，东风日产云培育中心回访。客户：这款车现在落地多少钱？坐席：周末可以预约到店试驾详谈。',
            tag_review=None,
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        ))

        self._n_put(db, tenant_id, 'seed_marker', dict(
            id='v2_r13',
            seeded_at=stamp,
            version='2.0.0-r13',
        ))

    # =========================================================================
    # 0. 2.0.0 评审原型全量状态 SQLite 持久化同步接口 (/api/platform/prototype-storage)
    # =========================================================================
    def prototype_storage_dispatch(self, db, method, body):
        tid = 't1'
        if method == 'GET':
            rows = self._n_rows(db, tid, 'prototype_kv')
            items = {r['key']: r['value'] for r in rows if isinstance(r.get('key'), str) and isinstance(r.get('value'), str)}
            return 200, dict(ok=True, count=len(items), items=items)
        if method == 'POST':
            stamp = now()
            if body.get('clear') is True:
                db.execute("DELETE FROM platform_nurture WHERE tenant_id=? AND kind='prototype_kv'", (tid,))
            deletes = body.get('deletes') or []
            if isinstance(deletes, list):
                for k in deletes:
                    if isinstance(k, str) and k:
                        kid = 'kv_' + digest(k)[:32]
                        self._n_delete(db, tid, 'prototype_kv', kid)
            upserts = body.get('upserts') or {}
            saved = 0
            if isinstance(upserts, dict):
                for k, v in upserts.items():
                    if not isinstance(k, str) or not k or not isinstance(v, str):
                        continue
                    kid = 'kv_' + digest(k)[:32]
                    self._n_put(db, tid, 'prototype_kv', dict(
                        id=kid,
                        key=k,
                        value=v,
                        updated_at=stamp,
                    ))
                    saved += 1
            return 200, dict(ok=True, saved=saved, updated_at=stamp)
        fail('不支持的存储同步方法', 'METHOD_NOT_ALLOWED', 405)

    # =========================================================================
    # 路由分发入口：/api/platform/nurture/...
    # =========================================================================
    def nurture_dispatch(self, db, method, p, body, params, s):
        if not p or p[0] != 'nurture':
            return None
        tid = s['tenant_id']
        self._n_ensure_seed(db, tid)
        sub = p[1:]
        if not sub:
            if method == 'GET':
                return 200, self._n_overview(db, s)
            fail('培育接口不存在', 'NOT_FOUND', 404)

        head = sub[0]
        expected_tenant = params.get('expected_tenant_id')
        if expected_tenant is not None and head in ('ai-integration', 'tasks', 'customer-profiles', 'configs', 'category-tree', 'intake', 'batch-import', 'allocation-todos', 'schedules', 'delivery-reviews', 'delivery-records', 'member-identities','foundation-dictionaries','reports','call-history') and expected_tenant != tid:
            fail('当前会话租户已改变，请刷新后继续','TENANT_CONTEXT_CHANGED',409)
        if head == 'ai-integration':
            return self._n_ai_demo(db, method, sub[1:], body, s)
        if head == 'call-history' and method == 'GET':
            people={r['id']:r['name'] for r in db.execute('SELECT id,name FROM users')}
            rows=call_history.project(s,self._n_rows(db,tid,'nurture_task'),self._p_call_facts(db,s),people)
            return 200,call_history.response(rows,sub[1:],params)
        if head == 'customer-profiles':
            return self._n_current_customer_profiles(db, method, sub[1:], s)
        # 1. 成员外部身份与作业能力 (FUNC-005, FUNC-21001~21007)
        if head == 'member-identities':
            return self._n_handle_member_identities(db, method, sub[1:], body, params, s)
        # 2. 坐席评分、企微账号、作业方式与每日接收量配额/计量 (FUNC-006~007, FUNC-060, FUNC-21011~21025)
        if head == 'seats':
            return self._n_handle_seats(db, method, sub[1:], body, params, s)
        # 3. 坐席排班与班次时间管理 (FUNC-21008~21010, W12)
        if head == 'schedules':
            return self._n_handle_schedules(db, method, sub[1:], body, params, s)
        # 4. 东风日产基础数据字典 (FUNC-091~097, FUNC-21214~21221)
        if head == 'foundation-dictionaries':
            return self._n_handle_foundation_dicts(db, method, sub[1:], body, params, s)
        # 5. 一级/二级业务分类、共用导入字段与 15 项回访字段 (FUNC-008~009, FUNC-024, FUNC-172, FUNC-21210~21213)
        if head == 'category-tree':
            return self._n_handle_category_tree(db, method, sub[1:], body, params, s)
        # 6. 分配规则、树形培育策略、分渠道下发模板三态配置 (FUNC-011~014, FUNC-041, FUNC-072~076, FUNC-165~167, AC-541~545)
        if head == 'configs':
            return self._n_handle_configs(db, method, sub[1:], body, params, s)
        # 7. 回访填写联动规则 (FUNC-170)
        if head == 'field-linkage-rules':
            return self._n_handle_field_linkage(db, method, sub[1:], body, params, s)
        # 8. 赛马门店配置与候选排序 (FUNC-174~175, AC-519~520)
        if head == 'racing-store-rules':
            return self._n_handle_racing_stores(db, method, sub[1:], body, params, s)
        # 9. 天网来件接入、文件批次导入与失败流水 (FUNC-002, FUNC-010, FUNC-012~016, FUNC-068~070, FUNC-077)
        if head in ('intake', 'batch-import', 'failure-logs'):
            return self._n_handle_intake_and_batches(db, method, sub, body, params, s)
        # 10. 培育任务、分配审核、回访提交、企微跟进、智能填单、通话分析、下发确认与下发审核
        if head in ('tasks', 'allocation-todos', 'delivery-reviews', 'delivery-records', 'smart-fill-reviews'):
            return self._n_handle_tasks_and_delivery(db, method, sub, body, params, s)
        # 11. 外部依赖、智能体关联、自定义智能体与线索智能评级规则 (FUNC-036, FUNC-064~066, FUNC-150)
        if head in ('external-dependencies', 'agent-bindings', 'custom-agents', 'lead-rating-rules'):
            return self._n_handle_agents_and_deps(db, method, sub, body, params, s)
        # 12. AI 业务场景、AI 外呼任务、AI 黑名单与天网批次对账报表 (FUNC-055~057, FUNC-123~124)
        if head in ('ai-scenes', 'ai-tasks', 'ai-blacklist', 'reports'):
            return self._n_handle_ai_and_reports(db, method, sub, body, params, s)
        # 13. 质检看板、质检明细、质检申诉、外呼敏感词库、客户问句与后台定时质检 (FUNC-100~114, FUNC-135~145)
        if head == 'quality':
            return self._n_handle_quality(db, method, sub[1:], body, params, s)

        fail('培育子接口不存在', 'NOT_FOUND', 404)

    def _n_overview(self, db, s):
        tid = s['tenant_id']
        tasks = self._n_rows(db, tid, 'nurture_task')
        receipts = self._n_rows(db, tid, 'intake_receipt')
        deliveries = self._n_rows(db, tid, 'delivery_record')
        reviews = self._n_rows(db, tid, 'delivery_review')
        qrecords = self._n_rows(db, tid, 'quality_record')
        appeals = self._n_rows(db, tid, 'quality_appeal')
        return dict(
            version='2.0.0-r13',
            tenant_id=tid,
            summary=dict(
                intake_count=len(receipts),
                task_count=len(tasks),
                active_task_count=sum(t['status'] not in ('已结束', '已完成') for t in tasks),
                pending_allocation_count=sum(t['status'] in ('待分配', '企微待指定', '企微待改派', '下发坐席待指派') for t in tasks),
                pending_delivery_review_count=sum(r['status'] == 'pending' for r in reviews),
                delivery_count=len(deliveries),
                quality_record_count=len(qrecords),
                quality_appeal_count=len(appeals),
            ),
        )

    # =========================================================================
    # 1. 成员外部身份（e3sPlus、企微员工号）与内部账号作业能力 (FUNC-005, FUNC-21001~21007)
    # =========================================================================
    def _n_member_identity_view(self, db, tid, user_row, membership_row):
        uid = user_row['id']
        stored = self._n_get(db, tid, 'member_identity', uid, required=False) or {}
        return dict(
            user_id=uid,
            username=user_row['username'],
            name=user_row['name'],
            tenant_id=tid,
            role=membership_row['role'] if membership_row else user_row['role'],
            enabled=bool(membership_row['enabled']) if membership_row else True,
            account_type=stored.get('account_type', 'operational' if (membership_row and membership_row['role'] == 'AGENT') else 'management'),
            work_capabilities=stored.get('work_capabilities', ['cloud']),
            e3s_account=stored.get('e3s_account', ''),
            e3s_status='bound' if stored.get('e3s_account') else 'unbound',
            wecom_account=stored.get('wecom_account', ''),
            wecom_binding=stored.get('wecom_binding'),
            wecom_status='bound' if stored.get('wecom_account') else 'unbound',
            history=stored.get('history', []),
            revision=stored.get('revision', 1),
            updated_at=stored.get('updated_at', now()),
        )

    def _n_wecom_directory(self, db, tid):
        apps = [a for a in self._n_rows(db,tid,'external_dependency') if a.get('category')=='wecom'
                and a.get('enabled') and a.get('app_id') and tid in a.get('tenant_ids',[])]
        if len(apps)!=1:
            fail('当前租户没有唯一可用的企微应用授权','WECOM_DIRECTORY_UNAVAILABLE',409)
        corp_id=f'SIM-{tid}-{apps[0]["app_id"]}'
        people=[dict(user_id=f'SIM-{tid}-WC-01',name='陈晓（模拟）',department='线索培育'),
                dict(user_id=f'SIM-{tid}-WC-02',name='林佳（模拟）',department='客户运营')]
        return corp_id, people

    def _n_handle_member_identities(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        if (rest == ['wecom-directory'] and method=='GET') or (len(rest)==2 and rest[1]=='wecom-binding' and method=='PUT'):
            if role not in ('SUPER','ADMIN'):
                fail('仅当前租户管理员可使用企微关联','FORBIDDEN',403)
            if rest == ['wecom-directory']:
                _, people = self._n_wecom_directory(db,tid)
                q = text(params.get('q',''),'姓名或账号',80,required=False).casefold()
                return 200,dict(simulated=True,items=[a for a in people if any(q in a[k].casefold()
                    for k in ('user_id','name'))])
            uid=rest[0]
            u=db.execute('SELECT u.* FROM users u JOIN platform_accounts a ON a.user_id=u.id AND a.enabled=1 WHERE u.id=?',(uid,)).fetchone()
            m=db.execute('SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=? AND enabled=1',(uid,tid)).fetchone()
            if not u or not m:
                fail('当前租户没有该启用成员','NOT_FOUND',404)
            view=self._n_member_identity_view(db,tid,u,m)
            require_revision(view,body)
            if 'user_id' not in body or (body['user_id'] is not None and not isinstance(body['user_id'],str)):
                fail('请从授权目录选一人，或明确清除关联','WECOM_DIRECTORY_REQUIRED',422)
            queried=body['user_id']
            binding=None
            if queried is not None:
                corp, people = self._n_wecom_directory(db,tid)
                person=next((p for p in people if p['user_id']==queried),None)
                if not person:
                    fail('员工不在当前企微应用的授权目录中','WECOM_USER_UNAVAILABLE',422)
                for other in self._n_rows(db,tid,'member_identity'):
                    existing=other.get('wecom_binding')
                    if other['id']!=uid and other.get('wecom_account','').casefold()==queried.casefold() and (
                            not existing or existing.get('corp_id')==corp):
                        fail('同一租户已有关联该企微成员的账号','DUPLICATE_IDENTITY',409)
                binding={**person,'corp_id':corp,'simulated':True}
            prior=self._n_get(db,tid,'member_identity',uid,required=False)
            old_account=view.get('wecom_account') or ''
            if (queried or '')==old_account and view.get('wecom_binding')==binding:
                return 200,view
            after=deepcopy(prior) if prior else dict(id=uid,account_type=view['account_type'],
                work_capabilities=view['work_capabilities'],e3s_account=view['e3s_account'])
            stamp=now()
            after.update(wecom_account=queried or '',wecom_binding=binding,
                revision=view['revision']+1,updated_at=stamp)
            after.setdefault('history',[]).append(dict(field='wecom_account',
                operation='replace' if old_account and queried else ('set' if queried else 'clear'),
                before=old_account,after=queried or '',operator_id=s['user_id'],at=stamp,result='success'))
            self._n_put(db,tid,'member_identity',after)
            self.audit(db,s,'select-wecom-directory-member','member-identities',uid,before=prior,after=after)
            return 200,self._n_member_identity_view(db,tid,u,m)

        if len(rest) == 0 and method == 'GET':
            users = db.execute('SELECT * FROM users ORDER BY id').fetchall()
            items = []
            for u in users:
                m = db.execute('SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=?', (u['id'], tid)).fetchone()
                if u['role'] != 'SUPER' and not m:
                    continue
                if role in ('OPERATOR', 'AGENT') and u['id'] != s['user_id']:
                    continue
                items.append(self._n_member_identity_view(db, tid, u, m))
            return 200, dict(items=items, total=len(items))

        if len(rest) == 1 and method in ('GET', 'PUT'):
            target_uid = rest[0]
            u = db.execute('SELECT * FROM users WHERE id=?', (target_uid,)).fetchone()
            m = db.execute('SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=?', (target_uid, tid)).fetchone()
            if not u or (u['role'] != 'SUPER' and not m):
                fail('目标成员不在当前租户范围内', 'NOT_FOUND', 404)
            if method == 'GET':
                if role in ('OPERATOR', 'AGENT') and target_uid != s['user_id']:
                    fail('运营或坐席仅能查询本人外部身份关联', 'FORBIDDEN', 403)
                return 200, self._n_member_identity_view(db, tid, u, m)

            # PUT 仅限本租户管理员或有权限的超管 (BR-21002)
            if role not in ('SUPER', 'ADMIN'):
                fail('当前角色无权维护租户成员外部身份与作业能力', 'FORBIDDEN', 403)
            current = self._n_get(db, tid, 'member_identity', target_uid, required=False) or dict(
                id=target_uid,
                account_type='operational' if (m and m['role'] == 'AGENT') else 'management',
                work_capabilities=['cloud'],
                e3s_account='',
                wecom_account='',
                history=[],
                revision=1,
                updated_at=now(),
            )
            if 'revision' in body:
                require_revision(current, body)
            if 'wecom_account' in body and current.get('wecom_binding'):
                fail('请通过企微授权目录换绑或清除','WECOM_DIRECTORY_REQUIRED',422)

            stamp = now()
            after = deepcopy(current)
            # 作业能力校验 (FUNC-005, AC-009~012)
            if 'account_type' in body:
                if body['account_type'] not in ('operational', 'management'):
                    fail('账号用途须为operational或management')
                after['account_type'] = body['account_type']
            if 'work_capabilities' in body:
                caps = body['work_capabilities']
                if not isinstance(caps, list) or any(c not in ('ai', 'cloud') for c in caps) or len(caps) != len(set(caps)):
                    fail('作业能力配置不合法')
                if after['account_type'] == 'operational' and not caps:
                    fail('作业账号至少需要开通 AI 外呼或云呼叫其中一项', 'CAPABILITY_REQUIRED', 422)
                if 'cloud' in caps:
                    tenant_obj = self._resource_raw(db, 'tenants', tid)
                    alicti_id = tenant_obj.get('alicti_account_id') if tenant_obj else None
                    alicti = self._resource_raw(db, 'alicti-accounts', alicti_id) if alicti_id else None
                    if not alicti or not alicti.get('enabled'):
                        fail('当前租户没有有效 AliCTI 接入，拒绝启用云呼叫作业能力', 'ALICTI_REQUIRED', 409)
                after['work_capabilities'] = caps

            # 外部身份字段独立维护与同租户唯一校验 (FUNC-21002~21007, BR-21003~21004)
            all_identities = self._n_rows(db, tid, 'member_identity')
            for field_key, label in [('e3s_account', 'e3sPlus账号'), ('wecom_account', '企微员工号')]:
                if field_key in body:
                    raw_val = body[field_key]
                    val = text(raw_val or '', label, 64, required=False)
                    old_val = current.get(field_key, '')
                    if val and any(other['id'] != target_uid and other.get(field_key, '').casefold() == val.casefold() for other in all_identities):
                        fail(f'当前租户内该{label}已被其他成员绑定', 'DUPLICATE_IDENTITY', 409)
                    if val != old_val:
                        op = 'set' if not old_val and val else ('clear' if old_val and not val else 'replace')
                        after[field_key] = val
                        after.setdefault('history', []).append(dict(
                            field=field_key,
                            operation=op,
                            before=old_val,
                            after=val,
                            operator_id=s['user_id'],
                            at=stamp,
                            result='success',
                        ))

            after['revision'] = current['revision'] + 1
            after['updated_at'] = stamp
            self._n_put(db, tid, 'member_identity', after)
            self.audit(db, s, 'update-member-identity', 'member-identities', target_uid, before=current, after=after)
            return 200, self._n_member_identity_view(db, tid, u, m)

        fail('成员外部身份接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 2. 坐席评分、关联企微、外呼作业方式与每日接收量配额/计量
    # =========================================================================
    def _n_seat_profile(self, db, tid, agent):
        aid = agent['id']
        prof = self._n_get(db, tid, 'seat_profile', aid, required=False) or dict(
            id=aid,
            agent_id=aid,
            wecom_account='',
            manual_score=None,
            score_source=None,
            score_updated_at=None,
            score_updated_by=None,
            work_mode='manual',
            quota_configured=False,
            max_daily=None,
            min_guaranteed=None,
            daily_ledger={},
            revision=1,
            updated_at=now(),
        )
        return prof

    def _n_seat_workload_view(self, prof, day_str):
        ledger = prof.get('daily_ledger', {}).get(day_str, dict(new_ids=[], continue_ids=[], worked_ids=[]))
        n_val = len(ledger.get('new_ids', []))
        c_val = len(ledger.get('continue_ids', []))
        t_val = n_val + c_val
        configured = bool(prof.get('quota_configured'))
        m_max = prof.get('max_daily') if configured else None
        m_min = prof.get('min_guaranteed') if configured else None
        r_val = max(0, m_max - t_val) if configured and m_max is not None else None
        g_val = max(0, m_min - n_val) if configured and m_min is not None else None
        o_val = max(0, t_val - m_max) if configured and m_max is not None else 0
        paused_new = bool(configured and m_max is not None and t_val >= m_max)
        return dict(
            date=day_str,
            quota_configured=configured,
            M=m_max,
            m=m_min,
            N=n_val,
            C=c_val,
            T=t_val,
            R=r_val,
            G=g_val,
            O=o_val,
            paused_new=paused_new,
            status='满额暂停新增' if paused_new else ('已配置正常' if configured else '明确未配置'),
        )

    def _n_handle_seats(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        agents = self.list_resource(db, 'agents', s)
        day_str = params.get('date') or datetime.now(TZ).strftime('%Y-%m-%d')

        if len(rest) == 0 and method == 'GET':
            items = []
            for ag in agents:
                if role == 'AGENT' and ag.get('user_id') != s['user_id']:
                    continue
                prof = self._n_seat_profile(db, tid, ag)
                items.append(dict(
                    agent_id=ag['id'],
                    name=ag['name'],
                    user_id=ag.get('user_id'),
                    cno=ag.get('cno', ''),
                    enabled=ag.get('enabled', True),
                    wecom_account=prof.get('wecom_account', ''),
                    manual_score=prof.get('manual_score'),
                    score_source=prof.get('score_source'),
                    score_updated_at=prof.get('score_updated_at'),
                    work_mode=prof.get('work_mode', 'manual'),
                    workload=self._n_seat_workload_view(prof, day_str),
                    revision=prof.get('revision', 1),
                ))
            return 200, dict(items=items, total=len(items))

        if len(rest) >= 1:
            aid = rest[0]
            ag = self.get_resource(db, 'agents', aid, s)
            prof = self._n_seat_profile(db, tid, ag)
            sub_action = rest[1] if len(rest) > 1 else ''

            if len(rest) == 1 and method == 'GET':
                if role == 'AGENT' and ag.get('user_id') != s['user_id']:
                    fail('坐席只能查看本人配额与当日任务量', 'FORBIDDEN', 403)
                return 200, dict(
                    agent_id=aid,
                    name=ag['name'],
                    user_id=ag.get('user_id'),
                    wecom_account=prof.get('wecom_account', ''),
                    manual_score=prof.get('manual_score'),
                    score_source=prof.get('score_source'),
                    score_updated_at=prof.get('score_updated_at'),
                    work_mode=prof.get('work_mode', 'manual'),
                    workload=self._n_seat_workload_view(prof, day_str),
                    revision=prof.get('revision', 1),
                )

            # 更新坐席评分、关联企微账号或作业方式 (FUNC-007, FUNC-060, FUNC-21025)
            if len(rest) == 1 and method == 'PUT':
                before = deepcopy(prof)
                stamp = now()
                if 'work_mode' in body:
                    if role == 'AGENT' and ag.get('user_id') != s['user_id']:
                        fail('坐席只能切换本人外呼作业方式', 'FORBIDDEN', 403)
                    if body['work_mode'] not in ('manual', 'predictive'):
                        fail('外呼作业方式须为 manual（人工外呼）或 predictive（预外呼）')
                    prof['work_mode'] = body['work_mode']
                if 'wecom_account' in body or 'manual_score' in body:
                    if role not in ('SUPER', 'ADMIN'):
                        fail('仅管理员可维护坐席企微账号与人工评分', 'FORBIDDEN', 403)
                    if 'wecom_account' in body:
                        prof['wecom_account'] = text(body['wecom_account'] or '', '关联企微账号', 64, required=False)
                    if 'manual_score' in body:
                        sc = body['manual_score']
                        if sc is None or sc == '':
                            prof['manual_score'] = None
                            prof['score_source'] = None
                            prof['score_updated_at'] = stamp
                            prof['score_updated_by'] = s['user_id']
                        else:
                            prof['manual_score'] = integer(sc, '坐席人工评分', 0, 100)
                            prof['score_source'] = 'manual'
                            prof['score_updated_at'] = stamp
                            prof['score_updated_by'] = s['user_id']
                prof['revision'] = prof.get('revision', 1) + 1
                prof['updated_at'] = stamp
                self._n_put(db, tid, 'seat_profile', prof)
                self.audit(db, s, 'update-seat-profile', 'seats', aid, before=before, after=prof)
                return 200, dict(
                    agent_id=aid,
                    wecom_account=prof['wecom_account'],
                    manual_score=prof['manual_score'],
                    score_source=prof['score_source'],
                    score_updated_at=prof['score_updated_at'],
                    work_mode=prof['work_mode'],
                    workload=self._n_seat_workload_view(prof, day_str),
                    revision=prof['revision'],
                )

            # 配置坐席接收量 M / m (FUNC-21011~21013)
            if sub_action == 'quota' and method == 'PUT':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅管理员可配置坐席每日接收量', 'FORBIDDEN', 403)
                before = deepcopy(prof)
                if body.get('clear') is True:
                    prof.update(quota_configured=False, max_daily=None, min_guaranteed=None)
                else:
                    m_max = integer(body.get('max_daily'), '每日最大接收量M', 0, 100000)
                    m_min = integer(body.get('min_guaranteed', 0), '每日保底接收量m', 0, m_max)
                    prof.update(quota_configured=True, max_daily=m_max, min_guaranteed=m_min)
                prof['revision'] = prof.get('revision', 1) + 1
                prof['updated_at'] = now()
                self._n_put(db, tid, 'seat_profile', prof)
                self.audit(db, s, 'update-seat-quota', 'seats', aid, before=before, after=prof)
                return 200, self._n_seat_workload_view(prof, day_str)

            # 坐席日任务计量事件：评估、新增N、继续跟进C、撤回退量、转派调整 (FUNC-21016~21021)
            if sub_action == 'workload-events' and method == 'POST':
                bdate = body.get('date') or day_str
                if not DATE_RE.fullmatch(bdate):
                    fail('业务日期格式须为YYYY-MM-DD')
                ev_type = body.get('event')
                task_id = text(body.get('task_id', 'TASK-DEFAULT'), '任务标识', 80)
                ledger = prof.setdefault('daily_ledger', {}).setdefault(
                    bdate, dict(new_ids=[], continue_ids=[], worked_ids=[])
                )
                view_before = self._n_seat_workload_view(prof, bdate)

                if ev_type == 'evaluate':
                    eligible = not view_before['paused_new']
                    return 200, dict(
                        eligible=eligible,
                        reason='当前可承接新增任务' if eligible else '当日接收量已满额，暂停新增',
                        workload=view_before,
                    )
                if ev_type == 'record_new':
                    if task_id not in ledger['new_ids'] and task_id not in ledger['continue_ids']:
                        if view_before['paused_new']:
                            fail('该坐席当日接收量已满额，阻止本次新增承接', 'QUOTA_EXCEEDED', 409)
                        ledger['new_ids'].append(task_id)
                elif ev_type == 'record_continue':
                    # 当日无有效 N/C 时仅登记一次 C；满额旧事项继续可形成超量 (FUNC-21019)
                    if task_id not in ledger['new_ids'] and task_id not in ledger['continue_ids']:
                        ledger['continue_ids'].append(task_id)
                elif ev_type == 'mark_worked':
                    if task_id not in ledger['worked_ids']:
                        ledger['worked_ids'].append(task_id)
                elif ev_type == 'withdraw':
                    # 仅原席当日有效新增且未实际办理时归还 N/T (FUNC-21020)
                    if task_id in ledger['new_ids'] and task_id not in ledger['worked_ids']:
                        ledger['new_ids'].remove(task_id)
                elif ev_type == 'transfer':
                    target_aid = text(body.get('target_agent_id', ''), '目标坐席ID', 64)
                    target_ag = self.get_resource(db, 'agents', target_aid, s)
                    target_prof = self._n_seat_profile(db, tid, target_ag)
                    t_view = self._n_seat_workload_view(target_prof, bdate)
                    t_ledger = target_prof.setdefault('daily_ledger', {}).setdefault(
                        bdate, dict(new_ids=[], continue_ids=[], worked_ids=[])
                    )
                    if task_id not in t_ledger['new_ids'] and task_id not in t_ledger['continue_ids']:
                        if t_view['paused_new']:
                            fail('目标坐席当日接收量已满额，无法转派', 'QUOTA_EXCEEDED', 409)
                        t_ledger['new_ids'].append(task_id)
                    if task_id in ledger['new_ids'] and task_id not in ledger['worked_ids']:
                        ledger['new_ids'].remove(task_id)
                    target_prof['revision'] = target_prof.get('revision', 1) + 1
                    target_prof['updated_at'] = now()
                    self._n_put(db, tid, 'seat_profile', target_prof)
                else:
                    fail('未知的日任务量计量事件类型')

                prof['revision'] = prof.get('revision', 1) + 1
                prof['updated_at'] = now()
                self._n_put(db, tid, 'seat_profile', prof)
                return 200, self._n_seat_workload_view(prof, bdate)

        fail('坐席扩展接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 3. 坐席月度排班与班次时段配置 (FUNC-21008~21010, W12)
    # =========================================================================
    def _n_handle_schedules(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        cfg = self._n_get(db, tid, 'schedule_config', 'default')
        today_str = datetime.now(TZ).strftime('%Y-%m-%d')
        month = params.get('month') or today_str[:7]
        if not MONTH_RE.fullmatch(month):
            fail('月份格式须为YYYY-MM')

        if len(rest) == 0 and method == 'GET':
            agents = self.list_resource(db, 'agents', s)
            if role in ('OPERATOR', 'AGENT'):
                agents = [a for a in agents if a.get('user_id') == s['user_id']]
            rows = []
            for ag in agents:
                prof = self._n_seat_profile(db, tid, ag)
                seat_sched = cfg.get('schedules', {}).get(ag['id'], {})
                month_days = {k: v for k, v in seat_sched.items() if k.startswith(month + '-')}
                rows.append(dict(
                    agent_id=ag['id'],
                    name=ag['name'],
                    cno=ag.get('cno', ''),
                    manual_score=prof.get('manual_score'),
                    days=month_days,
                ))
            return 200, dict(
                month=month,
                today=today_str,
                shifts=cfg['shifts'],
                shift_history=cfg.get('shift_history', []),
                work_hours=cfg.get('work_hours', DEFAULT_MANUAL_HOURS),
                items=rows,
                revision=cfg['revision'],
            )

        if role not in ('SUPER', 'ADMIN'):
            fail('仅管理员可修改排班与班次时段', 'FORBIDDEN', 403)

        if len(rest) == 1 and rest[0] == 'shifts' and method == 'PUT':
            if not {'shifts','work_hours'} & body.keys():
                fail('至少提供班次时段或工作时间')
            shifts = body.get('shifts', cfg['shifts'])
            if not isinstance(shifts, dict) or set(shifts.keys()) != {'早班', '中班', '晚班'}:
                fail('须完整提供早班、中班、晚班起止时间')
            for sname, rng in shifts.items():
                if not isinstance(rng, list) or len(rng) != 2 or not all(isinstance(x, str) and TIME_RE.fullmatch(x) for x in rng) or rng[0] >= rng[1]:
                    fail(f'{sname}起止时间不合法，结束时间须晚于开始时间')
            if 'shifts' in body:
                cfg['shifts'] = deepcopy(shifts)
                hist = cfg.setdefault('shift_history', [])
                if hist and hist[-1].get('effective_on') == today_str:
                    hist[-1]['hours'] = deepcopy(shifts)
                else:
                    hist.append(dict(effective_on=today_str, hours=deepcopy(shifts)))
            if 'work_hours' in body:
                wh = body['work_hours']
                if not isinstance(wh, list) or len(wh) != 2 or not all(isinstance(x, str) and TIME_RE.fullmatch(x) for x in wh) or wh[0] >= wh[1]:
                    fail('工作时间起止格式不合法')
                cfg['work_hours'] = wh
            cfg['revision'] += 1
            cfg['updated_at'] = now()
            self._n_put(db, tid, 'schedule_config', cfg)
            self.audit(db, s, 'update-shifts', 'schedules', 'default', after=cfg)
            return 200, cfg

        if len(rest) == 1 and rest[0] == 'assign' and method == 'PUT':
            aid = text(body.get('agent_id', ''), '坐席ID', 64)
            self.get_resource(db, 'agents', aid, s)
            target_date = text(body.get('date', ''), '排班日期', 10)
            try:
                if not DATE_RE.fullmatch(target_date):
                    raise ValueError
                date.fromisoformat(target_date)
            except ValueError:
                fail('排班日期必须是真实的 YYYY-MM-DD 日期')
            if target_date < today_str:
                fail('历史排班日期只读，仅今天及未来日期可修改', 'HISTORICAL_DATE_READONLY', 409)
            shift = body.get('shift', '')
            if shift not in SHIFT_NAMES and shift != '':
                fail('班次须为早班、中班、晚班、休息或空（未配置）')
            seat_sched = cfg.setdefault('schedules', {}).setdefault(aid, {})
            old_shift = seat_sched.get(target_date, '')
            if shift:
                seat_sched[target_date] = shift
            else:
                seat_sched.pop(target_date, None)
            cfg['revision'] += 1
            cfg['updated_at'] = now()
            self._n_put(db, tid, 'schedule_config', cfg)
            self.audit(db, s, 'assign-schedule', 'schedules', aid,
                       before=dict(date=target_date, shift=old_shift),
                       after=dict(date=target_date, shift=shift))
            return 200, dict(agent_id=aid, date=target_date, previous_shift=old_shift, shift=shift, revision=cfg['revision'])

        fail('排班接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 4. 东风日产基础数据字典维护与导入导出 (FUNC-091~097, FUNC-21214~21221)
    # =========================================================================
    def _n_handle_foundation_dicts(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        if len(rest) == 0 and method == 'GET':
            dicts = self._n_rows(db, tid, 'foundation_dict')
            return 200, dict(items=dicts, total=len(dicts))

        tcode = rest[0]
        dobj = self._n_get(db, tid, 'foundation_dict', tcode)
        if len(rest) == 1 and method == 'GET':
            q = text(params.get('q', ''), '搜索词', 100, required=False).casefold()
            status = params.get('status', '')
            items = dobj.get('items', [])
            if q:
                items = [i for i in items if q in i.get('code', '').casefold() or q in i.get('name', '').casefold()]
            if status:
                items = [i for i in items if i.get('status') == status]
            return 200, dict(dictionary=dobj, items=items, total=len(items))

        if len(rest) == 2 and rest[1] == 'export' and method == 'GET':
            buf = io.StringIO()
            writer = csv.writer(buf)
            writer.writerow(['字典类型', '字典编码', '字典名称', '状态', '排序', '省份', '城市', '区县', '赛马小组', '排程分数'])
            for item in dobj.get('items', []):
                writer.writerow([
                    tcode, item.get('code', ''), item.get('name', ''), item.get('status', '启用'),
                    item.get('order', 10), item.get('province', ''), item.get('city', ''),
                    item.get('region', ''), item.get('relatedGroup', ''), item.get('scheduleScore', '')
                ])
            return 200, dict(type_code=tcode, count=len(dobj.get('items', [])), csv_text=buf.getvalue())

        if role not in ('SUPER', 'ADMIN'):
            fail('当前角色无基础数据字典维护权限', 'FORBIDDEN', 403)

        if len(rest) == 2 and rest[1] == 'items' and method == 'POST':
            raw_code = body.get('code', '')
            if not isinstance(raw_code, str) or not raw_code.strip() or len(raw_code.strip()) > 40:
                fail('字典项编码必填且不超过40字')
            # 保留前导零（AC-517）
            code = raw_code.strip()
            name = text(body.get('name', ''), '字典项名称', 80)
            items = dobj.setdefault('items', [])
            if any(i['code'].casefold() == code.casefold() for i in items):
                fail('同类型下字典项编码已存在', 'DUPLICATE_CODE', 409)
            new_item = dict(
                id=f'{tcode}_{code}',
                type_code=tcode,
                code=code,
                name=name,
                order=integer(body.get('order', (len(items) + 1) * 10), '排序', 0, 100000),
                status=body.get('status', '启用') if body.get('status', '启用') in ('启用', '停用') else '启用',
                refs=0,
                description=text(body.get('description', ''), '说明', 200, required=False),
                province=text(body.get('province', ''), '省份', 40, required=False),
                city=text(body.get('city', ''), '城市', 40, required=False),
                region=text(body.get('region', ''), '区县', 40, required=False),
                relatedGroup=text(body.get('relatedGroup', ''), '关联赛马小组', 60, required=False),
                scheduleScore=str(body.get('scheduleScore', '')).strip(),
                applicableLeadStatuses=body.get('applicableLeadStatuses', []),
                revision=1,
                updated_at=now(),
            )
            items.append(new_item)
            dobj['revision'] += 1
            dobj['updated_at'] = now()
            self._n_put(db, tid, 'foundation_dict', dobj)
            self.audit(db, s, 'create-foundation-dict-item', 'foundation-dictionaries', new_item['id'], after=new_item)
            return 201, new_item

        if len(rest) == 3 and rest[1] == 'items':
            item_code = rest[2]
            items = dobj.get('items', [])
            item = next((i for i in items if i['code'] == item_code or i['id'] == item_code), None)
            if not item:
                fail('字典项不存在', 'NOT_FOUND', 404)
            if method == 'PUT':
                if 'code' in body and str(body['code']).strip() != item['code']:
                    fail('已有字典项编码固定不可修改', 'IMMUTABLE_CODE', 409)
                before = deepcopy(item)
                for k in ('name', 'description', 'province', 'city', 'region', 'relatedGroup'):
                    if k in body:
                        item[k] = text(body[k] or '', k, 120, required=(k == 'name'))
                if 'scheduleScore' in body:
                    item['scheduleScore'] = str(body['scheduleScore']).strip()
                if 'status' in body:
                    if body['status'] not in ('启用', '停用'):
                        fail('状态须为启用或停用')
                    item['status'] = body['status']
                if 'order' in body:
                    item['order'] = integer(body['order'], '排序', 0, 100000)
                if 'applicableLeadStatuses' in body and isinstance(body['applicableLeadStatuses'], list):
                    item['applicableLeadStatuses'] = body['applicableLeadStatuses']
                item['revision'] = item.get('revision', 1) + 1
                item['updated_at'] = now()
                dobj['revision'] += 1
                dobj['updated_at'] = now()
                self._n_put(db, tid, 'foundation_dict', dobj)
                self.audit(db, s, 'update-foundation-dict-item', 'foundation-dictionaries', item['id'], before=before, after=item)
                return 200, item

            if method == 'DELETE':
                if item.get('refs', 0) > 0:
                    fail('该基础字典项存在业务引用，禁止删除，请使用停用', 'RESOURCE_IN_USE', 409)
                dobj['items'] = [i for i in items if i['id'] != item['id']]
                dobj['revision'] += 1
                dobj['updated_at'] = now()
                self._n_put(db, tid, 'foundation_dict', dobj)
                self.audit(db, s, 'delete-foundation-dict-item', 'foundation-dictionaries', item['id'], before=item)
                return 200, dict(ok=True)

        if len(rest) == 2 and rest[1] == 'import' and method == 'POST':
            rows = body.get('rows', [])
            if not isinstance(rows, list) or not rows:
                fail('请提供非空的字典导入行数组')
            succeeded, failed_rows = [], []
            items = dobj.setdefault('items', [])
            for idx, r in enumerate(rows, 1):
                c = str(r.get('code', '')).strip()
                n = str(r.get('name', '')).strip()
                if not c or not n:
                    failed_rows.append(dict(line=idx, code=c, reason='编码与名称均必填'))
                    continue
                existing = next((i for i in items if i['code'].casefold() == c.casefold()), None)
                if existing:
                    existing.update(
                        name=n,
                        province=str(r.get('province', existing.get('province', ''))).strip(),
                        city=str(r.get('city', existing.get('city', ''))).strip(),
                        region=str(r.get('region', existing.get('region', ''))).strip(),
                        relatedGroup=str(r.get('relatedGroup', existing.get('relatedGroup', ''))).strip(),
                        scheduleScore=str(r.get('scheduleScore', existing.get('scheduleScore', ''))).strip(),
                        updated_at=now(),
                    )
                    succeeded.append(existing)
                else:
                    created = dict(
                        id=f'{tcode}_{c}', type_code=tcode, code=c, name=n, order=(len(items) + 1) * 10,
                        status='启用', refs=0,
                        province=str(r.get('province', '')).strip(),
                        city=str(r.get('city', '')).strip(),
                        region=str(r.get('region', '')).strip(),
                        relatedGroup=str(r.get('relatedGroup', '')).strip(),
                        scheduleScore=str(r.get('scheduleScore', '')).strip(),
                        revision=1, updated_at=now(),
                    )
                    items.append(created)
                    succeeded.append(created)
            dobj['revision'] += 1
            dobj['updated_at'] = now()
            self._n_put(db, tid, 'foundation_dict', dobj)
            return 200, dict(succeeded_count=len(succeeded), failed_count=len(failed_rows),
                             succeeded=succeeded, failed=failed_rows)

        fail('基础数据字典接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 5. 一级/二级业务分类、共用导入字段、15 项回访字段与场景应用关联
    # =========================================================================
    def _n_handle_category_tree(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        families = self._n_rows(db, tid, 'category_family')
        subcategories = [c for c in self._n_rows(db, tid, 'subcategory') if c.get('name') not in EXCLUDED_CATEGORY_NAMES]

        if len(rest) == 0 and method == 'GET':
            return 200, dict(families=families, subcategories=subcategories, followup_specs=DCC_FOLLOWUP_SPECS)

        if role not in ('SUPER', 'ADMIN'):
            fail('当前角色无业务分类维护权限', 'FORBIDDEN', 403)

        if rest[0] == 'families':
            if len(rest) == 1 and method == 'POST':
                name = text(body.get('name', ''), '一级分类名称', 40)
                if any(f['name'].casefold() == name.casefold() for f in families):
                    fail('一级分类名称已存在', 'DUPLICATE_NAME', 409)
                code = text(body.get('code', ident('FAM').upper()[:16]), '一级分类编码', 32)
                fam = dict(id=ident('fam'), name=name, code=code, enabled=True, revision=1, created_at=now(), updated_at=now())
                self._n_put(db, tid, 'category_family', fam)
                return 201, fam
            if len(rest) == 2:
                fid = rest[1]
                fam = self._n_get(db, tid, 'category_family', fid)
                if method == 'PUT':
                    name = text(body.get('name', fam['name']), '一级分类名称', 40)
                    if any(f['id'] != fid and f['name'].casefold() == name.casefold() for f in families):
                        fail('一级分类名称已存在', 'DUPLICATE_NAME', 409)
                    fam['name'] = name
                    fam['revision'] += 1
                    fam['updated_at'] = now()
                    self._n_put(db, tid, 'category_family', fam)
                    for sub in subcategories:
                        if sub['family_id'] == fid:
                            sub['family_name'] = name
                            self._n_put(db, tid, 'subcategory', sub)
                    return 200, fam
                if method == 'DELETE':
                    # 存在二级分类（含已停用子项）时阻止删除一级分类 (FUNC-21213, AC-21150)
                    all_subs = self._n_rows(db, tid, 'subcategory')
                    if any(sub['family_id'] == fid for sub in all_subs):
                        fail('该一级分类下仍存在二级分类（含已停用项），请先调整归属后再删除', 'CATEGORY_HAS_CHILDREN', 409)
                    self._n_delete(db, tid, 'category_family', fid)
                    return 200, dict(ok=True)

        if rest[0] == 'subcategories':
            if len(rest)==3 and rest[2]=='import-fields' and method=='POST':
                sub=self._n_get(db,tid,'subcategory',rest[1])
                require_revision(sub,body)
                field=intake_codes.new_field(body)
                if any(x['label'].casefold()==field['label'].casefold() for x in sub.get('import_fields',())):
                    fail('本分类已有同名导入字段','DUPLICATE_NAME',409)
                sub.setdefault('import_fields',[]).append(field)
                sub['revision']+=1
                sub['updated_at']=now()
                self._n_put(db,tid,'subcategory',sub)
                return 201, dict(field=field,category=sub)
            if len(rest) == 1 and method == 'POST':
                name = text(body.get('name', ''), '二级分类名称', 40)
                if name in EXCLUDED_CATEGORY_NAMES:
                    fail('本版本已排除留资未满与三无忧分类', 'EXCLUDED_CATEGORY', 422)
                fid = text(body.get('family_id', 'fam_lead'), '所属一级分类', 40)
                fam = self._n_get(db, tid, 'category_family', fid)
                code = text(body.get('code', ident('SUB').upper()[:16]), '二级分类编码', 32)
                pkey = text(body.get('primary_key', 'hclueid'), '线索主键字段', 32)
                sub = dict(
                    id=ident('sub'),
                    family_id=fid,
                    family_name=fam['name'],
                    name=name,
                    code=code,
                    primary_key=pkey,
                    enabled=boolean(body.get('enabled', True), '启用状态'),
                    import_fields=body.get('import_fields') or [
                        dict(key=pkey, label='线索编码', type='text', required=True),
                        dict(key='name', label='客户姓名', type='text', required=True),
                        dict(key='phone', label='手机号码', type='phone', required=True),
                    ],
                    followup_fields=body.get('followup_fields') or deepcopy(DCC_FOLLOWUP_SPECS),
                    scene_apps=body.get('scene_apps') or dict(pre_rating_app_id='', script_app_id=''),
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                )
                self._n_put(db, tid, 'subcategory', sub)
                return 201, sub
            if len(rest) == 2:
                sid = rest[1]
                sub = self._n_get(db, tid, 'subcategory', sid)
                if method == 'PUT':
                    if 'name' in body:
                        nm = text(body['name'], '二级分类名称', 40)
                        if nm in EXCLUDED_CATEGORY_NAMES:
                            fail('本版本已排除留资未满与三无忧分类', 'EXCLUDED_CATEGORY', 422)
                        sub['name'] = nm
                    if 'family_id' in body:
                        fam = self._n_get(db, tid, 'category_family', body['family_id'])
                        sub['family_id'] = fam['id']
                        sub['family_name'] = fam['name']
                    if 'enabled' in body:
                        sub['enabled'] = boolean(body['enabled'], '启用状态')
                    if 'import_fields' in body and isinstance(body['import_fields'], list):
                        sub['import_fields'] = deepcopy(body['import_fields'])
                    if 'followup_fields' in body and isinstance(body['followup_fields'], list):
                        sub['followup_fields'] = deepcopy(body['followup_fields'])
                    if 'scene_apps' in body and isinstance(body['scene_apps'], dict):
                        sub['scene_apps'] = deepcopy(body['scene_apps'])
                    sub['revision'] += 1
                    sub['updated_at'] = now()
                    self._n_put(db, tid, 'subcategory', sub)
                    return 200, sub

        fail('业务分类树接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 6. 分配规则、树形培育策略、下发配置三态与版本管理 (AC-541~545)
    # =========================================================================
    _AI_DICTIONARY_FIELDS = {
        'round.aiIntentLevel':'INTENT_LEVEL','round.aiLeadStatus':'INITIAL_LEAD_STATUS',
    }
    _AI_RESULT_KEYS = {'ai_intent_level':'round.aiIntentLevel','ai_lead_status':'round.aiLeadStatus'}

    _CENTRAL_TAG = 'round.aiCentralTags'

    def _n_tag_config(self, db, method, rest, body, s):
        if len(rest)!=1 or method not in ('GET','PUT'):
            fail('AI 标签映射接口不存在','NOT_FOUND',404)
        if s['role'] not in ('SUPER','ADMIN'):
            fail('仅当前租户管理员配置 AI 标签','FORBIDDEN',403)
        tid,cid=s['tenant_id'],rest[0]
        self._n_get(db,tid,'subcategory',cid)
        cfg=self._n_get(db,tid,'central_tag_mappings',cid,required=False) or dict(id=cid,revision=0,aliases=[])
        if method=='GET':
            return 200,cfg
        if type(body.get('revision')) is not int or body['revision']!=cfg['revision']:
            fail('AI 标签映射已改变，请刷新','REVISION_CONFLICT',409)
        rows=body.get('aliases')
        if not isinstance(rows,list) or len(rows)>2000:
            fail('请提供可用的供应商标签映射列表')
        cleaned=[]; seen=set()
        for row in rows:
            if not isinstance(row,dict) or set(row)!= {'supplier_id','alias','central_tag'}:
                fail('每行须提供供应商标识、原标签和中台标签')
            vendor=text(row['supplier_id'],'供应商标识',100)
            alias=text(row['alias'],'原标签',100)
            target=text(row['central_tag'],'中台标签',100) if row['central_tag'] is not None else None
            if (vendor,alias) in seen:
                fail('同一供应商的标签别名不能重复','DUPLICATE_TAG_ALIAS',422)
            seen.add((vendor,alias)); cleaned.append(dict(supplier_id=vendor,alias=alias,central_tag=target))
        cfg.update(aliases=cleaned,revision=cfg['revision']+1,updated_at=now())
        self._n_put(db,tid,'central_tag_mappings',cfg)
        return 200,cfg

    def _n_eval_central_tag(self, condition, values):
        supplier=values.get('ai.supplier')
        tags=values.get('ai.tag')
        snapshot=condition.get('supplier_snapshot') or {}
        aliases=snapshot.get(supplier) if isinstance(supplier,str) else None
        if aliases is None or not isinstance(tags,list):
            return 'missing'
        expected=set(condition.get('values') or [])
        observed=set()
        unknown=False
        for raw in tags:
            if not isinstance(raw,str) or raw not in aliases:
                unknown=True
            elif aliases[raw] is not None:
                observed.add(aliases[raw])
        return 'matched' if observed&expected else 'missing' if unknown else 'unmatched'

    def _n_freeze_ai_delivery_options(self, db, tid, category, channels):
        result = deepcopy(channels)
        for cfg in result.values():
            if not isinstance(cfg,dict):
                continue
            opts = (cfg.get('ai') or {}).get('criteria', [])
            if not isinstance(opts,list):
                fail('AI 下发条件须为数组')
            for cond in opts:
                if not isinstance(cond,dict):
                    fail('AI 下发条件格式不正确')
                if cond.get('field')==self._CENTRAL_TAG:
                    cfg_row=self._n_get(db,tid,'central_tag_mappings',category,required=False) or {}
                    vendor_map={}
                    for row in cfg_row.get('aliases',[]):
                        vendor_map.setdefault(row['supplier_id'],{})[row['alias']]=row['central_tag']
                    values=cond.get('values',cond.get('value'))
                    if isinstance(values,str):
                        values=[values]
                    known={v for aliases in vendor_map.values() for v in aliases.values() if v is not None}
                    if (cond.get('operator','equal') not in ('equal','in') or not isinstance(values,list) or not values
                            or any(not isinstance(v,str) or v not in known for v in values)):
                        fail('请选择当前二级分类的中台标签','INVALID_CENTRAL_TAG',422)
                    cond.update(values=list(dict.fromkeys(values)),supplier_snapshot=vendor_map)
                    continue
                dictionary = self._AI_DICTIONARY_FIELDS.get(cond.get('field'))
                if not dictionary:
                    continue
                if cond.get('operator','equal') not in ('equal','in','notEqual'):
                    fail('意向等级和线索状态仅支持等于、不等于或多选匹配')
                d = self._n_get(db,tid,'foundation_dict',dictionary)
                active = {r['code']:r['name'] for r in d['items'] if r.get('status')=='启用'}
                aliases = {code:code for code in active}
                for code,name in active.items():
                    if name not in aliases and list(active.values()).count(name)==1:
                        aliases[name]=code
                values = cond.get('values') if 'values' in cond else [cond.get('value')]
                if not isinstance(values,list) or not values or any(type(v) is not str or v not in aliases for v in values):
                    fail('选择当前品牌字典中有效的编码或名称','INVALID_AI_DICTIONARY_VALUE',422)
                if cond.get('operator')=='notEqual' and len(values)!=1:
                    fail('不等于条件只接受一个选项')
                if 'values' in cond:
                    cond['values']=[aliases[v] for v in values]
                    if cond.get('operator')=='notEqual':
                        cond['value']=cond['values'][0]
                else:
                    cond['value']=aliases[values[0]]
                cond['dictionary_snapshot']=aliases
        return result

    def _n_validate_delivery_channels(self, db, tid, category_id, channels, is_draft=False):
        if is_draft and not channels:
            return
        if not isinstance(channels, dict):
            fail('下发模板必须配置 channels（intent / lowQuality）')
        sub = self._n_get(db, tid, 'subcategory', category_id, required=False)
        allowed_followup_keys = {f['key'] for f in (sub.get('followup_fields') if sub else DCC_FOLLOWUP_SPECS)} | {
            'ai.callStatus', 'ai.duration', 'ai.tag', *self._AI_DICTIONARY_FIELDS
        }
        for dtype in ('intent', 'lowQuality'):
            cfg = channels.get(dtype)
            if not isinstance(cfg, dict):
                if is_draft:
                    continue
                fail(f'缺少 {dtype} 下发配置')
            if not is_draft:
                if cfg.get('delivery_mode', 'oneToOne') not in ('oneToOne', 'oneToMany'):
                    fail('下发模式须为 oneToOne（1发1）或 oneToMany（1发多）')
                if cfg.get('target_type', 'internalTenant') not in ('internalTenant', 'externalSystem'):
                    fail('下发目标类型须为 internalTenant 或 externalSystem')
            for ch in ('human', 'ai'):
                ch_cfg = cfg.get(ch, {})
                if not isinstance(ch_cfg, dict):
                    continue
                dfields = ch_cfg.get('delivery_fields', [])
                if not isinstance(dfields, list):
                    fail('下发字段配置须为数组')
                seen_targets = set()
                for df in dfields:
                    fk = df.get('field_key', '')
                    tf = text(df.get('target_field', fk), '接收方目标字段名', 60)
                    # AC-542: 同一渠道目标字段不能重复
                    if tf.casefold() in seen_targets:
                        fail(f'{dtype}/{ch} 同一渠道下接收方目标字段「{tf}」不能重复', 'DUPLICATE_DELIVERY_FIELD', 422)
                    seen_targets.add(tf.casefold())
                    if not is_draft and fk and fk not in allowed_followup_keys:
                        fail(f'下发字段 {fk} 不在当前二级分类启用的填写字段或AI标准字段范围内', 'INVALID_DELIVERY_FIELD', 422)

    def _n_bump_version(self, ver_str):
        try:
            major, minor = str(ver_str or '1.0').split('.')
            return f'{int(major)}.{int(minor) + 1}'
        except ValueError:
            return '1.1'

    def _n_handle_configs(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        if rest and rest[0]=='central-tag-mappings':
            return self._n_tag_config(db,method,rest[1:],body,s)
        if not rest or rest[0] not in ('assignment-rules', 'nurture-templates', 'delivery-templates'):
            fail('配置类型不存在', 'NOT_FOUND', 404)
        kind = rest[0]
        rows = self._n_rows(db, tid, kind)

        if len(rest) == 1 and method == 'GET':
            status = params.get('status', '')
            cid = params.get('category_id', '')
            items = [r for r in rows if (not status or r.get('status') == status) and (not cid or r.get('category_id') == cid)]
            return 200, dict(items=items, total=len(items))

        if len(rest) == 2 and method == 'GET':
            return 200, self._n_get(db, tid, kind, rest[1])

        if role not in ('SUPER', 'ADMIN'):
            fail('仅管理员可维护分配规则、培育策略与下发模板', 'FORBIDDEN', 403)

        if kind == 'assignment-rules' and len(rest)==3 and rest[2]=='business-codes' and method in ('GET','PUT'):
            rule=self._n_get(db,tid,kind,rest[1])
            category=self._n_get(db,tid,'subcategory',rule['category_id'])
            if not category.get('enabled'):
                fail('本规则的二级分类已停用','CATEGORY_UNAVAILABLE',409)
            if method=='PUT':
                require_revision(rule,body)
                if body.get('version')!=rule['version']:
                    fail('业务编码配置版本已变化，请刷新','REVISION_CONFLICT',409)
                if body.get('category_revision')!=category['revision']:
                    fail('导入字段已变化，请重新打开','INTAKE_FIELD_CHANGED',409)
                checked=intake_codes.validate_codes(category,rule,body.get('codes'))
                if checked != (rule.get('intake_business_codes') or {}):
                    before=deepcopy(rule)
                    def snap(obj): return {k:deepcopy(v) for k,v in obj.items() if k!='versions'}
                    versions=rule.setdefault('versions',[])
                    if not any(v.get('version')==before['version'] and v.get('snapshot') for v in versions):
                        versions.append(dict(version=before['version'],saved_at=before.get('updated_at'),
                                             status=before['status'],snapshot=snap(before)))
                    rule.update(intake_business_codes=checked,version=self._n_bump_version(rule['version']),
                                revision=rule['revision']+1,updated_at=now())
                    versions.append(dict(version=rule['version'],saved_at=rule['updated_at'],
                                         status=rule['status'],snapshot=snap(rule)))
                    self._n_put(db,tid,kind,rule)
                    self.audit(db,s,'save-business-codes',kind,rule['id'],before=before,after=rule)
            return 200,dict(rule_id=rule['id'],name=rule['name'],version=rule['version'],revision=rule['revision'],
                            status=rule['status'],category_id=category['id'],category_name=category['name'],
                            category_revision=category['revision'],fields=intake_codes.directory(category,rule))

        # 新建或保存草稿 (FUNC-011, FUNC-014, FUNC-041, FUNC-165~167)
        if len(rest) == 1 and method == 'POST':
            is_draft = bool(body.get('save_as_draft', False))
            name = text(body.get('name', ''), '配置名称', 80)
            cid = text(body.get('category_id', 'sub_nurture'), '二级业务分类', 60)
            self._n_get(db, tid, 'subcategory', cid)
            prefix = {'assignment-rules': 'TW-RULE', 'nurture-templates': 'TW-NURTURE', 'delivery-templates': 'TW-DELIVERY'}[kind]
            new_id = body.get('id') or f'{prefix}-{len(rows) + 1:03d}'
            status = 'draft' if is_draft else ('enabled' if body.get('enabled', True) else 'disabled')
            stamp = now()
            obj = dict(
                id=new_id,
                name=name,
                category_id=cid,
                status=status,
                enabled=(status == 'enabled'),
                version='1.0',
                revision=1,
                created_at=stamp,
                updated_at=stamp,
            )
            if kind == 'delivery-templates':
                channels = body.get('channels') or {}
                self._n_validate_delivery_channels(db, tid, cid, channels, is_draft=is_draft)
                obj['channels'] = deepcopy(channels) if is_draft else self._n_freeze_ai_delivery_options(db,tid,cid,channels)
            elif kind == 'nurture-templates':
                obj['delivery_template_id'] = body.get('delivery_template_id', 'TW-DELIVERY-001')
                obj['delivery_template_version'] = body.get('delivery_template_version', '1.0')
                obj['strategy_tree'] = True
                obj['rules'] = deepcopy(body.get('rules', []))
                if not is_draft and not obj['rules']:
                    fail('启用或正式保存培育策略时策略树不能为空')
            elif kind == 'assignment-rules':
                obj['in_transit_filter'] = boolean(body.get('in_transit_filter', True), '在途过滤开关')
                obj['cleaning'] = deepcopy(body.get('cleaning') or dict(
                    logic='and', conditions=[], on_match='sameNumber', on_mismatch='stop',
                    same_number=dict(window_minutes=30, match_action='firstOnly'),
                    nurture_template_id=body.get('nurture_template_id', 'TW-NURTURE-001'),
                    nurture_template_version='1.0',
                    delivery_template_id=body.get('delivery_template_id', 'TW-DELIVERY-001'),
                    delivery_template_version='1.0',
                ))
                obj['step2_layout'] = deepcopy(body.get('step2_layout') or dict(
                    mode='left_tree_right_editor',
                    top_summary=dict(
                        intake_destination='按同号窗口清洗后进入绑定培育策略',
                        nurture_summary='左树右栏单条编辑策略节点',
                        round_end_destination='每轮完成先判共享下发模板，未命中进入直属子策略组',
                        shared_delivery_template_id=obj['cleaning'].get('delivery_template_id', 'TW-DELIVERY-001'),
                    ),
                ))
            obj['versions'] = [dict(version='1.0', saved_at=stamp, status=status, snapshot=deepcopy(obj))]
            self._n_put(db, tid, kind, obj)
            self.audit(db, s, 'create-' + kind, kind, obj['id'], after=obj)
            return 201, obj

        if len(rest) == 2 and method == 'PUT':
            obj = self._n_get(db, tid, kind, rest[1])
            if 'revision' in body:
                require_revision(obj,body)
            before = deepcopy(obj)
            is_draft = bool(body.get('save_as_draft', False))
            if 'name' in body:
                obj['name'] = text(body['name'], '配置名称', 80)
            if 'category_id' in body:
                if kind=='assignment-rules' and obj.get('intake_business_codes') and body['category_id']!=obj['category_id']:
                    fail('已配置业务编码的分配规则不能更换二级分类','CATEGORY_MISMATCH',409)
                self._n_get(db, tid, 'subcategory', body['category_id'])
                obj['category_id'] = body['category_id']
            if kind == 'delivery-templates' and 'channels' in body:
                self._n_validate_delivery_channels(db, tid, obj['category_id'], body['channels'], is_draft=is_draft)
                obj['channels'] = deepcopy(body['channels']) if is_draft else self._n_freeze_ai_delivery_options(db,tid,obj['category_id'],body['channels'])
            elif kind == 'nurture-templates':
                for k in ('delivery_template_id', 'delivery_template_version', 'rules'):
                    if k in body:
                        obj[k] = deepcopy(body[k])
            elif kind == 'assignment-rules':
                for k in ('in_transit_filter', 'cleaning', 'step2_layout'):
                    if k in body:
                        obj[k] = deepcopy(body[k])
            # 停用配置普通保存保持停用 (FUNC-011, FUNC-075, AC-486~487)
            if is_draft:
                obj['status'] = 'draft'
                obj['enabled'] = False
            else:
                if obj['status'] != 'disabled':
                    obj['version'] = self._n_bump_version(obj.get('version', '1.0'))
            stamp = now()
            obj['revision'] = obj.get('revision', 1) + 1
            obj['updated_at'] = stamp
            obj.setdefault('versions', []).append(dict(
                version=obj['version'], saved_at=stamp, status=obj['status'],
                snapshot={k: deepcopy(v) for k, v in obj.items() if k != 'versions'}
            ))
            self._n_put(db, tid, kind, obj)
            self.audit(db, s, 'update-' + kind, kind, obj['id'], before=before, after=obj)
            return 200, obj

        # 复制、启用、停用动作 (FUNC-073~075)
        if len(rest) == 3 and rest[2] == 'actions' and method == 'POST':
            obj = self._n_get(db, tid, kind, rest[1])
            act = body.get('action')
            stamp = now()
            if act == 'copy':
                copied = deepcopy(obj)
                copied['id'] = f'{obj["id"]}-COPY-{len(rows) + 1}'
                copied['name'] = text(body.get('name', obj['name'] + '（副本）'), '副本名称', 80)
                copied['version'] = '1.0'
                copied['status'] = 'draft'
                copied['enabled'] = False
                copied['revision'] = 1
                copied['created_at'] = stamp
                copied['updated_at'] = stamp
                copied['versions'] = [dict(version='1.0', saved_at=stamp, status='draft')]
                self._n_put(db, tid, kind, copied)
                return 201, copied
            if act == 'enable':
                if kind == 'delivery-templates':
                    self._n_validate_delivery_channels(db, tid, obj['category_id'], obj.get('channels'), is_draft=False)
                    obj['channels']=self._n_freeze_ai_delivery_options(db,tid,obj['category_id'],obj['channels'])
                elif kind == 'nurture-templates' and not obj.get('rules'):
                    fail('策略树为空，无法启用培育策略', 'INVALID_CONFIG', 422)
                obj['status'] = 'enabled'
                obj['enabled'] = True
                obj['revision'] += 1
                obj['updated_at'] = stamp
                self._n_put(db, tid, kind, obj)
                return 200, obj
            if act == 'disable':
                obj['status'] = 'disabled'
                obj['enabled'] = False
                obj['revision'] += 1
                obj['updated_at'] = stamp
                self._n_put(db, tid, kind, obj)
                return 200, obj
            fail('不支持的配置操作')

        # 删除配置（当前无活动引用时可删，FUNC-076）
        if len(rest) == 2 and method == 'DELETE':
            obj = self._n_get(db, tid, kind, rest[1])
            if kind == 'nurture-templates':
                if any(r.get('cleaning', {}).get('nurture_template_id') == obj['id'] for r in self._n_rows(db, tid, 'assignment-rules')):
                    fail('该培育策略仍被分配规则引用，禁止删除', 'RESOURCE_IN_USE', 409)
            if kind == 'delivery-templates':
                if any(t.get('delivery_template_id') == obj['id'] for t in self._n_rows(db, tid, 'nurture-templates')):
                    fail('该下发模板仍被培育策略引用，禁止删除', 'RESOURCE_IN_USE', 409)
            self._n_delete(db, tid, kind, obj['id'])
            return 200, dict(ok=True)

        fail('配置接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 7. 回访填写联动规则 (FUNC-170)
    # =========================================================================
    def _n_handle_field_linkage(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        rows = self._n_rows(db, tid, 'field_linkage_rule')
        if len(rest) == 0 and method == 'GET':
            return 200, dict(items=rows, total=len(rows))
        if s['role'] not in ('SUPER', 'ADMIN'):
            fail('仅管理员可维护回访填写联动规则', 'FORBIDDEN', 403)
        if len(rest) == 0 and method == 'POST':
            rule_id = text(body.get('assignment_rule_id', ''), '分配规则ID', 60)
            arule = self._n_get(db, tid, 'assignment-rules', rule_id)
            if arule.get('status') != 'enabled':
                fail('必须选择已启用的分配规则配置联动', 'RULE_NOT_ENABLED', 409)
            mode_configs = body.get('mode_configs')
            if not isinstance(mode_configs, dict) or not any(mode_configs.get(m) for m in ('human', 'ai')):
                fail('请至少配置人工/预外呼或AI外呼其中一类的字段联动规则')
            obj = dict(
                id=body.get('id') or f'FL-{len(rows) + 1:03d}',
                assignment_rule_id=arule['id'],
                assignment_rule_name=arule['name'],
                assignment_rule_version=arule['version'],
                category_id=arule['category_id'],
                enabled=boolean(body.get('enabled', True), '启用状态'),
                mode_configs=deepcopy(mode_configs),
                revision=1,
                created_at=now(),
                updated_at=now(),
            )
            self._n_put(db, tid, 'field_linkage_rule', obj)
            return 201, obj
        if len(rest) == 1:
            obj = self._n_get(db, tid, 'field_linkage_rule', rest[0])
            if method == 'PUT':
                if 'mode_configs' in body:
                    obj['mode_configs'] = deepcopy(body['mode_configs'])
                if 'enabled' in body:
                    obj['enabled'] = boolean(body['enabled'], '启用状态')
                obj['revision'] += 1
                obj['updated_at'] = now()
                self._n_put(db, tid, 'field_linkage_rule', obj)
                return 200, obj
            if method == 'DELETE':
                self._n_delete(db, tid, 'field_linkage_rule', obj['id'])
                return 200, dict(ok=True)
        fail('填写联动接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 8. 赛马门店配置与候选排序 (FUNC-174~175, AC-519~520)
    # =========================================================================
    def _n_rank_racing_stores(self, db, tid, stores, imported_codes):
        dealers_dict = self._n_get(db, tid, 'foundation_dict', 'NEV_TEST_DRIVE_DEALER', required=False) or {}
        groups_dict = self._n_get(db, tid, 'foundation_dict', 'NEV_HORSE_RACE_GROUP', required=False) or {}
        active_groups = {g['name']: g['code'] for g in groups_dict.get('items', []) if g.get('status') == '启用'}
        active_dealers = [
            d for d in dealers_dict.get('items', [])
            if d.get('status') == '启用' and d.get('relatedGroup') in active_groups
        ]
        input_codes = {str(c).strip() for c in (imported_codes or []) if str(c).strip()}
        matched_groups = {d['relatedGroup'] for d in active_dealers if d['code'] in input_codes}
        by_code = {}
        for d in active_dealers:
            if d['relatedGroup'] in matched_groups:
                raw_sc = str(d.get('scheduleScore', '')).strip()
                sc = int(raw_sc) if raw_sc.isdigit() else None
                by_code.setdefault(d['code'], []).append((d['relatedGroup'], sc))

        ranked = []
        seen = set()
        for idx, st in enumerate(stores or []):
            code = str(st.get('code') or st.get('value') or '').strip()
            if not code or code in seen:
                continue
            seen.add(code)
            matches = by_code.get(code, [])
            scores = [sc for _, sc in matches if sc is not None]
            best_score = max(scores) if scores else None
            prioritized = len(matches) > 0
            race_meta = dict(
                prioritized=prioritized,
                score=best_score,
                groups=[g for g, _ in matches],
                original_index=idx,
            )
            ranked.append((not prioritized, -(best_score if best_score is not None else -1), idx, {**st, 'code': code, 'race': race_meta}))
        ranked.sort(key=lambda x: (x[0], x[1], x[2]))
        return dict(
            ok=True,
            matched_groups=sorted(matched_groups),
            stores=[r[3] for r in ranked],
            prioritized_codes=[r[3]['code'] for r in ranked if r[3]['race']['prioritized']],
            reason='命中有效赛马组，按组并集与分数降序稳定排序' if matched_groups else '原导入意向门店未命中赛马组，保持原候选顺序',
        )

    def _n_handle_racing_stores(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        rows = self._n_rows(db, tid, 'racing_store_rule')
        if len(rest) == 0 and method == 'GET':
            return 200, dict(items=rows, total=len(rows))
        if len(rest) == 1 and rest[0] == 'rank' and method == 'POST':
            return 200, self._n_rank_racing_stores(db, tid, body.get('stores', []), body.get('imported_codes', []))
        if s['role'] not in ('SUPER', 'ADMIN'):
            fail('仅管理员可维护赛马门店配置', 'FORBIDDEN', 403)
        if len(rest) == 0 and method == 'POST':
            rule_id = text(body.get('assignment_rule_id', ''), '分配规则ID', 60)
            arule = self._n_get(db, tid, 'assignment-rules', rule_id)
            if any(r['assignment_rule_id'] == rule_id for r in rows):
                fail('每条分配规则只能保留一条赛马门店配置（AC-519）', 'DUPLICATE_RACING_RULE', 409)
            if body.get('category_id') and body['category_id'] != arule['category_id']:
                fail('二级分类必须由所选分配规则自动派生，禁止跨分类保存', 'CATEGORY_MISMATCH', 422)
            obj = dict(
                id=body.get('id') or f'RACE-{len(rows) + 1:03d}',
                assignment_rule_id=arule['id'],
                assignment_rule_name=arule['name'],
                assignment_rule_version=arule['version'],
                category_id=arule['category_id'],
                source='imported-intent-store',
                enabled=boolean(body.get('enabled', True), '启用状态'),
                revision=1,
                created_at=now(),
                updated_at=now(),
            )
            self._n_put(db, tid, 'racing_store_rule', obj)
            return 201, obj
        if len(rest) == 1:
            obj = self._n_get(db, tid, 'racing_store_rule', rest[0])
            if method == 'PUT':
                obj['enabled'] = boolean(body.get('enabled', obj['enabled']), '启用状态')
                obj['revision'] += 1
                obj['updated_at'] = now()
                self._n_put(db, tid, 'racing_store_rule', obj)
                return 200, obj
            if method == 'DELETE':
                self._n_delete(db, tid, 'racing_store_rule', obj['id'])
                return 200, dict(ok=True)
        fail('赛马门店接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 9. 天网来件接入、同源回流合并、同号窗口、批次导入与失败流水
    # =========================================================================
    def _n_record_failure_log(self, db, tid, stage, event_key, payload):
        """登记导入、分配或下发明确失败流水，对同一 event_key 幂等 (FUNC-069~070)。"""
        existing = self._n_get(db, tid, 'failure_log', event_key, required=False)
        if existing:
            return existing
        entry = dict(
            id=event_key,
            stage=stage,
            batch_id=payload.get('batch_id', ''),
            request_id=payload.get('request_id', ''),
            lead_code=payload.get('lead_code', ''),
            task_id=payload.get('task_id', ''),
            phone=payload.get('phone', ''),
            reason=payload.get('reason', '业务校验未通过'),
            details=deepcopy(payload),
            created_at=now(),
        )
        self._n_put(db, tid, 'failure_log', entry)
        return entry

    def _n_eval_condition(self, cond, facts):
        fk = cond.get('field', '')
        if fk in ('unlimited', ''):
            return 'matched'
        op = cond.get('operator', 'equal')
        actual = facts.get(fk)
        if op == 'hasValue':
            return 'matched' if _non_empty(actual) else 'unmatched'
        if op == 'isEmpty':
            return 'matched' if not _non_empty(actual) else 'unmatched'
        if not _non_empty(actual):
            return 'missing'
        target = cond.get('value')
        targets = cond.get('values') if isinstance(cond.get('values'), list) else ([target] if target is not None else [])
        if op in ('equal', 'in'):
            values = actual if isinstance(actual,list) else [actual]
            return 'matched' if {str(x) for x in values}.intersection(str(x) for x in targets) else 'unmatched'
        if op == 'notEqual':
            return 'matched' if str(actual) != str(target) else 'unmatched'
        if op == 'contains':
            return 'matched' if str(target) in str(actual) else 'unmatched'
        if op in ('greater', 'less', 'atLeast', 'atMost'):
            try:
                a_num, t_num = float(actual), float(target)
                hits = {'greater': a_num > t_num, 'less': a_num < t_num,
                        'atLeast': a_num >= t_num, 'atMost': a_num <= t_num}
                return 'matched' if hits[op] else 'unmatched'
            except (ValueError, TypeError):
                return 'missing'
        return 'unmatched'

    def _n_eval_strategy_group(self, group_nodes, facts):
        """按组内优先级评估策略组；高优先级缺少决定性事实时返回 missing 待处理，不落入兜底 (AC-109, AC-271)。"""
        fallbacks = [n for n in (group_nodes or []) if n.get('fallback')]
        normals = [n for n in (group_nodes or []) if not n.get('fallback')]
        for node in normals:
            conds = node.get('conditions', [])
            outcomes = [self._n_eval_condition(c, facts) for c in conds]
            logic = node.get('logic', 'and')
            if logic == 'and':
                if all(o == 'matched' for o in outcomes):
                    return 'matched', node, '命中策略：' + node.get('name', node['id'])
                if 'unmatched' not in outcomes and 'missing' in outcomes:
                    return 'missing', node, f'高优先级策略「{node.get("name", node["id"])}」缺少决定性事实，原轮待处理且暂缓兜底'
            else:
                if any(o == 'matched' for o in outcomes):
                    return 'matched', node, '命中策略：' + node.get('name', node['id'])
                if 'missing' in outcomes:
                    return 'missing', node, f'高优先级策略「{node.get("name", node["id"])}」缺少决定性事实，原轮待处理'
        if fallbacks:
            fb = fallbacks[0]
            return 'matched', fb, '本组普通策略均未命中，执行本组兜底：' + fb.get('name', fb['id'])
        return 'unmatched', None, '本组无命中策略且未配置兜底'

    def _n_predictive_target(self,db,s,category_id,node):
        task_id=(node or {}).get('predictive_task_id') or ''
        if not task_id:return None
        target=json_get(db,'platform_tasks',task_id,s['tenant_id'])
        if (target and target.get('type')=='predictive' and target.get('import_source')=='rules'
                and target.get('category_id')==category_id and target.get('status') in ('ready','running')):
            return task_id
        return None

    def _n_intake_single(self, db, s, body, *, skip_task_id=None, opaque_task_id=False, external_request=False):
        tid = s['tenant_id']
        source_app = text(body.get('source_app_id', 'SKYNET'), '来源应用', 60)
        req_id = text(body.get('request_id', ''), '请求标识', 100)
        # 同次请求重送返回原次状态或结果 (FUNC-010, AC-020~022)
        receipt_key = f'{source_app}:{req_id}'
        existing_receipt = self._n_get(db, tid, 'intake_receipt', receipt_key, required=False)
        if existing_receipt:
            return dict(receipt=existing_receipt, duplicate=True)

        rule_id = text(body.get('assignment_rule_id', ''), '分配规则ID', 60)
        arule = self._n_get(db, tid, 'assignment-rules', rule_id, required=False)
        if not arule or arule.get('status') != 'enabled':
            fail('所选分配规则不存在或未启用（AC-020）', 'INVALID_ASSIGNMENT_RULE', 422)
        sub = self._n_get(db, tid, 'subcategory', arule['category_id'])
        if not sub.get('enabled') or body.get('category_id') and body['category_id'] != sub['id']:
            fail('所选分配规则与来件二级分类不一致（AC-020）', 'CATEGORY_MISMATCH', 422)

        values = body.get('values') if isinstance(body.get('values'), dict) else body
        mapped_errors=[]
        use_external=external_request and ('external_fields' in body or bool(arule.get('intake_business_codes')))
        if use_external:
            values,mapped_errors=intake_codes.project_external(sub,arule,body.get('external_fields',body.get('values')))
        pkey = sub.get('primary_key', 'hclueid')
        lead_code = str(values.get(pkey) or values.get('original_key') or values.get('lead_code') or '').strip()
        phone = re.sub(r'[\s-]', '', str(values.get('phone', '')))
        customer_name = str(values.get('name', '天网线索客户')).strip()
        stamp = now()
        trace = [dict(node='分配规则校验', result='通过', detail=f'绑定 {arule["id"]} v{arule["version"]}')]

        if mapped_errors or not lead_code or not re.fullmatch(r'1[3-9]\d{9}', phone):
            reason = '；'.join(mapped_errors) or '缺少线索主键编号或手机号格式不合法'
            flog = self._n_record_failure_log(db, tid, 'import', f'import:{receipt_key}', dict(
                request_id=req_id, lead_code=lead_code, phone=phone, reason=reason, batch_id=body.get('batch_id', '')
            ))
            receipt = dict(
                id=receipt_key, request_id=req_id, source_app_id=source_app,
                assignment_rule_id=arule['id'], assignment_rule_version=arule['version'],
                category_id=sub['id'], category_name=sub['name'], lead_code=lead_code, phone=phone,
                status='清洗失败', reason=reason, failure_log_id=flog['id'], trace=trace, received_at=stamp,
            )
            self._n_put(db, tid, 'intake_receipt', receipt)
            return dict(receipt=receipt, duplicate=False)

        # 1. 同源在途回流优先核对 (FUNC-014/016, AC-105)
        existing_tasks = self._n_rows(db, tid, 'nurture_task')
        all_tasks = [item for item in existing_tasks if item['id'] != skip_task_id]
        same_source_active = [
            t for t in all_tasks
            if t.get('status') not in ('已结束', '已完成', '已下发')
            and t.get('source_app_id') == source_app
            and t.get('lead_code') == lead_code
        ]
        if len(same_source_active) == 1:
            target_task = same_source_active[0]
            target_task.setdefault('reflow_history', []).append(dict(
                request_id=req_id, received_at=stamp, values=deepcopy(values)
            ))
            target_task['updated_at'] = stamp
            target_task['revision'] += 1
            self._n_put(db, tid, 'nurture_task', target_task)
            trace.append(dict(node='同源在途回流核对', result='接续原任务', detail=f'接续 {target_task["id"]} 第 {target_task["round_number"]} 轮，保留绑定版本'))
            receipt = dict(
                id=receipt_key, request_id=req_id, source_app_id=source_app,
                assignment_rule_id=arule['id'], assignment_rule_version=arule['version'],
                category_id=sub['id'], category_name=sub['name'], lead_code=lead_code, phone=phone,
                name=customer_name, batch_id=body.get('batch_id', ''), status='回流合并', task_id=target_task['id'],
                reason='唯一命中同源在途任务，接续原任务轮次与绑定版本', trace=trace, received_at=stamp,
            )
            self._n_put(db, tid, 'intake_receipt', receipt)
            return dict(receipt=receipt, task=target_task, duplicate=False)

        # 2. 异源同号在途过滤与同号窗口关联 (FUNC-012, AC-104~105)
        same_phone_active = [
            t for t in all_tasks
            if t.get('status') not in ('已结束', '已完成', '已下发') and t.get('phone') == phone
        ]
        if same_phone_active and arule.get('in_transit_filter', True):
            match_action = arule.get('cleaning', {}).get('same_number', {}).get('match_action', 'firstOnly')
            if match_action == 'firstOnly':
                primary = same_phone_active[0]
                primary.setdefault('associated_leads', []).append(dict(
                    request_id=req_id, lead_code=lead_code, source_app_id=source_app, at=stamp
                ))
                primary['revision'] += 1
                self._n_put(db, tid, 'nurture_task', primary)
                trace.append(dict(node='同号窗口与在途过滤', result='关联首条任务', detail=f'关联至在途任务 {primary["id"]}'))
                receipt = dict(
                    id=receipt_key, request_id=req_id, source_app_id=source_app,
                    assignment_rule_id=arule['id'], assignment_rule_version=arule['version'],
                    category_id=sub['id'], category_name=sub['name'], lead_code=lead_code, phone=phone,
                    name=customer_name, batch_id=body.get('batch_id', ''), status='窗口关联', task_id=primary['id'],
                    reason='同号窗口内首条建任务，本次来件关联至在途任务', trace=trace, received_at=stamp,
                )
                self._n_put(db, tid, 'intake_receipt', receipt)
                return dict(receipt=receipt, task=primary, duplicate=False)

        # 3. 新建培育任务并固定分配、培育、下发模板版本 (FUNC-015, AC-104, AC-106)
        ntpl_id = arule.get('cleaning', {}).get('nurture_template_id', 'TW-NURTURE-001')
        ntpl = self._n_get(db, tid, 'nurture-templates', ntpl_id)
        dtpl_id = ntpl.get('delivery_template_id', 'TW-DELIVERY-001')
        dtpl = self._n_get(db, tid, 'delivery-templates', dtpl_id)

        pre_rating_val = values.get('preRating', '75')
        facts = dict(
            preRating=pre_rating_val,
            leadStatus=values.get('leadStatus', '总部_高意向'),
            dealer=values.get('dealer', 'A0906'),
            series=values.get('series', 'N6'),
        )
        outcome, matched_node, decision_msg = self._n_eval_strategy_group(ntpl.get('rules', []), facts)
        trace.append(dict(node='培育策略根层判定', result=outcome, detail=decision_msg))

        action = matched_node['actions'][0] if matched_node and matched_node.get('actions') else '转待处理'
        if outcome == 'missing':
            task_status = '待处理'
            channel = '待处理'
        elif action == '人工外呼':
            task_status = '待分配'
            channel = '人工外呼'
        elif action == '预外呼':
            task_status = '待预外呼'
            channel = '预外呼'
        elif action == 'AI 外呼':
            task_status = '待AI外呼'
            channel = 'AI 外呼'
        elif action == '企微培育':
            task_status = '企微待指定'
            channel = '企微培育'
        elif action in ('不经培育直接下发', '进入下发判断'):
            task_status = '待下发'
            channel = '直接下发'
        elif action == '转冷线索':
            task_status = '待处理'
            channel = '转冷线索'
        else:
            task_status = '已结束'
            channel = '结束培育'

        predictive_target=None
        if channel=='预外呼':
            predictive_target=self._n_predictive_target(db,s,sub['id'],matched_node)
            if matched_node.get('predictive_task_id') and not predictive_target:
                task_status='待处理'
                decision_msg='规则配置的预外呼任务不可用，需管理员核对。'
                trace.append(dict(node='预外呼任务核对',result='待处理',detail=decision_msg))
        existing_ids = {item['id'] for item in existing_tasks}
        sequence = len(existing_ids) + 1
        while f'TW-TASK-{sequence:03d}' in existing_ids:
            sequence += 1
        # The API-backed slice uses globally unique public IDs. Legacy sequence IDs remain unchanged.
        task_id = ident('AI-LEAD') if opaque_task_id else f'TW-TASK-{sequence:03d}'
        task = dict(
            id=task_id,
            tenant_id=tid,
            brand_id=(self._resource_raw(db,'tenants',tid) or {}).get('brand_id') or 'BRAND-NISSAN',
            source_app_id=source_app,
            request_id=req_id,
            batch_id=body.get('batch_id', ''),
            category_id=sub['id'],
            category_name=sub['name'],
            primary_key=pkey,
            lead_code=lead_code,
            local_lead_code=lead_code,
            lead_kind='native',
            name=customer_name,
            phone=phone,
            imported_snapshot={
                **{k: values.get(k, '') for k in ('clueid','hclueid','dealer','series','leadStatus','needsNurture','smartCode')},
                **{f['key']:deepcopy(values[f['key']]) for f in sub.get('import_fields',()) if f['key'] in values},
                'name':customer_name,'phone':phone,
            },
            bound_versions=dict(
                assignment_rule_id=arule['id'],
                assignment_rule_name=arule['name'],
                assignment_rule_version=arule['version'],
                nurture_template_id=ntpl['id'],
                nurture_template_name=ntpl['name'],
                nurture_template_version=ntpl['version'],
                delivery_template_id=dtpl['id'],
                delivery_template_name=dtpl['name'],
                delivery_template_version=dtpl['version'],
                nurture_rules_snapshot=deepcopy(ntpl['rules']),
                delivery_channels_snapshot=deepcopy(dtpl['channels']),
            ),
            round_number=1,
            round_id='R1',
            current_node_id=matched_node['id'] if matched_node else '',
            current_node_name=matched_node.get('name', '') if matched_node else '',
            strategy_path=[dict(round=1, node_id=matched_node['id'] if matched_node else '',
                                node_name=matched_node.get('name', '') if matched_node else '',
                                fallback=bool(matched_node and matched_node.get('fallback')),
                                action=action, reason=decision_msg,predictive_task_id=predictive_target)],
            channel=channel,
            initial_channel=channel,
            wecom_round_events=[dict(round_id='R1',kind='enter',at=stamp)] if channel=='企微培育' else [],
            status=task_status,
            pending_reason=decision_msg if task_status == '待处理' else '',
            owner_agent_id=None,
            owner_user_id=None,
            queue_bucket=body.get('queue_bucket', 'new'),
            draft_values={},
            followups=[],
            calls=[],
            ai_tags=[],
            wecom=dict(
                visit_id=f'WC-{task_id}-R1',
                friend_status='unverified',
                push_status='not_pushed',
                first_pushed_at=None,
                last_progress_at=None,
                overdue_alerted=False,
                callbacks=[],
            ),
            smart_rating=dict(status='idle', result=None, scene_id=None, manual_value=None, ai_value=None),
            call_analysis=None,
            delivery=None,
            associated_leads=[],
            reflow_history=[],
            revision=1,
            created_at=stamp,
            updated_at=stamp,
        )

        if action == '转冷线索':
            self._n_schedule_cold_transfer(db, s, task, matched_node)
        if task_status == '待分配':
            self._n_auto_manual_assignment(db, s, task, matched_node, all_tasks)
            trace.append(dict(node='人工外呼分配', result=task['status'],
                              detail=task.get('pending_reason') or '已分配给 ' + task['owner_agent_id']))

        self._n_put(db, tid, 'nurture_task', task)
        receipt = dict(
            id=receipt_key,
            request_id=req_id,
            source_app_id=source_app,
            batch_id=body.get('batch_id', ''),
            assignment_rule_id=arule['id'],
            assignment_rule_version=arule['version'],
            category_id=sub['id'],
            category_name=sub['name'],
            lead_code=lead_code,
            phone=phone,
            name=customer_name,
            status='已建任务',
            task_id=task_id,
            reason=decision_msg,
            trace=trace,
            received_at=stamp,
        )
        self._n_put(db, tid, 'intake_receipt', receipt)
        return dict(receipt=receipt, task=task, duplicate=False)

    def _n_handle_intake_and_batches(self, db, method, sub, body, params, s):
        tid = s['tenant_id']
        head = sub[0]
        if head == 'intake':
            if method == 'GET':
                items = self._n_rows(db, tid, 'intake_receipt')
                return 200, dict(items=list(reversed(items)), total=len(items))
            if method == 'POST':
                require_operator(s)
                return 200, self._n_intake_single(db, s, body, external_request=True)

        if head == 'batch-import':
            require_operator(s)
            if method == 'GET':
                if len(sub) == 1:
                    batches = list(reversed(self._n_rows(db, tid, 'nurture_batch')))
                    return 200, dict(items=batches, total=len(batches))
                batch = self._n_get(db, tid, 'nurture_batch', sub[1])
                if len(sub) == 4 and sub[2] == 'receipts':
                    receipt = self._n_get(db, tid, 'intake_receipt', sub[3])
                    if receipt.get('batch_id') != batch['id']:
                        fail('来件不属于当前批次', 'NOT_FOUND', 404)
                    return 200, redact({k: v for k, v in receipt.items() if k != 'trace'})
                if len(sub) == 2:
                    receipts = [r for r in self._n_rows(db, tid, 'intake_receipt')
                                if r.get('batch_id') == batch['id'] and r.get('status') != '清洗失败']
                    failures = [self._n_get(db, tid, 'failure_log', fid, required=False)
                                for fid in batch.get('failure_log_ids', [])]
                    return 200, dict(batch=batch,
                        items=[{k: v for k, v in r.items() if k not in ('trace','raw_fields')} for r in receipts],
                        failures=[{**redact(r), 'line': (r.get('details') or {}).get('line')} for r in failures if r])
            if len(sub) == 2 and sub[1] == 'preview' and method == 'POST':
                cid = text(body.get('category_id', 'sub_nurture'), '二级业务分类', 60)
                subcat = self._n_get(db, tid, 'subcategory', cid)
                rule_id = text(body.get('assignment_rule_id', ''), '分配规则ID', 60)
                arule = self._n_get(db, tid, 'assignment-rules', rule_id)
                if arule['category_id'] != cid or arule.get('status') != 'enabled':
                    fail('所选分配规则与二级分类不匹配或未启用', 'INVALID_ASSIGNMENT_RULE', 422)
                rows = body.get('rows', [])
                if not isinstance(rows, list) or not 0 < len(rows) <= 3000 or any(not isinstance(r, dict) for r in rows):
                    fail('请提供 1 至 3000 行有效表格数据')
                pkey = subcat.get('primary_key', 'hclueid')
                preview_rows = []
                for idx, r in enumerate(rows, 1):
                    r = dict(r)
                    file_line = r.pop('_file_line', None)
                    if file_line is not None:
                        file_line = integer(file_line,'文件行号',2,3001)
                        if preview_rows and file_line <= preview_rows[-1]['line']:
                            fail('原文件行号必须按升序且不重复')
                    lcode = str(r.get(pkey) or r.get('lead_code') or '').strip()
                    ph = re.sub(r'[\s-]', '', str(r.get('phone', '')))
                    nm = str(r.get('name', '')).strip()
                    errs = []
                    if not lcode:
                        errs.append(f'缺少必填主键 {pkey}')
                    if not nm:
                        errs.append('缺少客户姓名')
                    if not re.fullmatch(r'1[3-9]\d{9}', ph):
                        errs.append('手机号格式不合法')
                    preview_rows.append(dict(line=file_line or idx, name=nm, phone=ph, lead_code=lcode, raw=r, valid=not errs, errors=errs))
                pobj = dict(
                    id=ident('nbatch_prev'),
                    category_id=cid,
                    assignment_rule_id=rule_id, assignment_rule_version=arule['version'],
                    assignment_rule_revision=arule['revision'],
                    filename=text(body.get('filename', '天网批次导入.csv'), '文件名', 120),
                    name=text(body.get('name', ''), '批次名称', 50, required=False),
                    rows=preview_rows,
                    valid_count=sum(r['valid'] for r in preview_rows),
                    error_count=sum(not r['valid'] for r in preview_rows),
                    created_at=now(),
                )
                self._n_put(db, tid, 'batch_preview', pobj)
                return 200, pobj

            if len(sub) == 2 and sub[1] == 'commit' and method == 'POST':
                pid = text(body.get('preview_id', ''), '预览ID', 80)
                pobj = self._n_get(db, tid, 'batch_preview', pid)
                if pobj.get('committed_batch_id'):
                    return 200, self._n_get(db, tid, 'nurture_batch', pobj['committed_batch_id'])
                rule=self._n_get(db,tid,'assignment-rules',pobj['assignment_rule_id'],required=False)
                if (not rule or rule.get('status')!='enabled' or rule['category_id']!=pobj['category_id']
                    or rule['version']!=pobj.get('assignment_rule_version') or rule['revision']!=pobj.get('assignment_rule_revision')):
                    fail('批次分配规则已变化，请重新预览；本次未登记批次及失败流水','BATCH_RULE_CHANGED',409)
                batch_id = f'TW-BATCH-{len(self._n_rows(db, tid, "nurture_batch")) + 1:03d}'
                created_tasks, failed_logs = [], []
                for r in pobj['rows']:
                    req_id = f'{batch_id}-L{r["line"]}'
                    if not r['valid']:
                        flog = self._n_record_failure_log(db, tid, 'import', f'import:{batch_id}:{r["line"]}', dict(
                            batch_id=batch_id, request_id=req_id, lead_code=r['lead_code'],
                            phone=r['phone'], line=r['line'], raw_fields=redact(r['raw']), reason='; '.join(r['errors'])
                        ))
                        failed_logs.append(flog)
                        continue
                    res = self._n_intake_single(db, s, dict(
                        source_app_id='MANUAL-BATCH',
                        request_id=req_id,
                        batch_id=batch_id,
                        assignment_rule_id=pobj['assignment_rule_id'],
                        category_id=pobj['category_id'],
                        values=dict(r['raw'], name=r['name'], phone=r['phone'], lead_code=r['lead_code']),
                    ))
                    receipt = res.get('receipt')
                    if receipt and not res.get('duplicate'):
                        receipt.update(raw_fields=redact(r['raw']), line=r['line'], batch_id=batch_id)
                        self._n_put(db, tid, 'intake_receipt', receipt)
                        if receipt.get('failure_log_id'):
                            log = self._n_get(db, tid, 'failure_log', receipt['failure_log_id'])
                            log['details'].update(line=r['line'],raw_fields=redact(r['raw']))
                            self._n_put(db, tid, 'failure_log', log)
                            failed_logs.append(log)
                    if res.get('task'):
                        created_tasks.append(res['task']['id'])
                b_record = dict(
                    id=batch_id,
                    filename=pobj['filename'],
                    name=pobj.get('name') or pobj['filename'],
                    category_id=pobj['category_id'],
                    assignment_rule_id=pobj['assignment_rule_id'],
                    total=len(pobj['rows']),
                    valid_count=len(pobj['rows'])-len(failed_logs),
                    error_count=len(failed_logs),
                    task_ids=created_tasks,
                    failure_log_ids=[f['id'] for f in failed_logs],
                    created_at=now(),
                )
                self._n_put(db, tid, 'nurture_batch', b_record)
                pobj['committed_batch_id'] = batch_id
                self._n_put(db, tid, 'batch_preview', pobj)
                return 200, b_record

        if head == 'failure-logs' and method == 'GET':
            logs = self._n_rows(db, tid, 'failure_log')
            stage = params.get('stage', '')
            q = text(params.get('q', ''), '查询词', 100, required=False).casefold()
            if stage:
                logs = [l for l in logs if l.get('stage') == stage]
            if q:
                logs = [l for l in logs if q in dump(l).casefold()]
            return 200, paginate(list(reversed(logs)), params)

        fail('来件或批次接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 10. 培育工作台、分配审核、回访提交、企微跟进、智能填单、下发确认与下发审核
    # =========================================================================
    def _n_resolve_delivery_fields(self, task, channel_kind, delivery_fields_spec, round_values):
        """AC-543 & AC-544: 解析本轮下发字段并核对必填缺值（0 不是空值）。"""
        resolved = {}
        missing_required = []
        for spec in (delivery_fields_spec or []):
            fk = spec.get('field_key', '')
            tf = spec.get('target_field') or fk
            fixed = spec.get('fixed_value', '')
            req = bool(spec.get('required', False))
            if _non_empty(fixed):
                val = fixed
            elif channel_kind == 'human':
                # 人工/预外呼只取原任务本轮唯一可核对的已保存填写，不回退首批来件或前轮 (AC-543)
                val = round_values.get(fk)
            else:
                # AI 外呼只取本轮 AI 话单状态、通话秒数或当前启用 AI 标签，不读坐席填写 (AC-543)
                val = round_values.get(fk) if fk in ('ai.callStatus', 'ai.duration', 'ai.tag', *self._AI_DICTIONARY_FIELDS) else None
                if fk == 'ai.duration' and (type(val) is not int or val < 0):
                    val = None
            if _non_empty(val):
                resolved[tf] = val
            elif req:
                missing_required.append(tf)
        return resolved, missing_required

    def _n_eval_delivery_template(self, task, channel_kind, round_values):
        """每轮结案前先判两类下发条件（意向下发 / 低质下发）(FUNC-043, AC-542~544)。"""
        channels_snap = task.get('bound_versions', {}).get('delivery_channels_snapshot', {})
        facts = {f'round.{k}': v for k, v in round_values.items()}
        facts['round.result'] = round_values.get('visitResult') or round_values.get('result', '')
        facts['round.callStatus'] = round_values.get('contactStatus') or round_values.get('callStatus', '')
        facts['round.intentLevel'] = round_values.get('intentLevel', '')
        facts['ai.callStatus'] = round_values.get('ai.callStatus', '')
        facts['ai.tag'] = round_values.get('ai.tag', '')
        duration = round_values.get('ai.duration')
        facts['ai.duration'] = duration if type(duration) is int and duration >= 0 else None

        for dtype, type_label in [('intent', '意向下发'), ('lowQuality', '低质线索下发')]:
            tcfg = channels_snap.get(dtype, {})
            ch_cfg = tcfg.get(channel_kind, {})
            criteria = ch_cfg.get('criteria', [])
            if not criteria:
                continue
            def evaluate(c):
                field = c.get('field')
                if field==self._CENTRAL_TAG:
                    return self._n_eval_central_tag(c,round_values) if channel_kind=='ai' else 'missing'
                if field not in self._AI_DICTIONARY_FIELDS:
                    return self._n_eval_condition(c,facts)
                observed = round_values.get(field) if channel_kind=='ai' else None
                known = (c.get('dictionary_snapshot') or {}).get(observed) if isinstance(observed,str) else None
                return self._n_eval_condition(c,{field:known}) if known is not None else 'missing'
            outcomes = [evaluate(c) for c in criteria]
            logic=ch_cfg.get('logic','and')
            if logic=='or':
                decision='matched' if 'matched' in outcomes else 'missing' if 'missing' in outcomes else 'unmatched'
            elif logic=='not':
                decision='matched' if 'unmatched' in outcomes else 'missing' if 'missing' in outcomes else 'unmatched'
            else:
                decision='unmatched' if 'unmatched' in outcomes else 'missing' if 'missing' in outcomes else 'matched'
            if decision=='missing':
                return dict(matched=False, pending=True, delivery_type=dtype)
            if decision=='matched':
                resolved_fields, missing_req = self._n_resolve_delivery_fields(
                    task, channel_kind, ch_cfg.get('delivery_fields', []), round_values
                )
                return dict(
                    matched=True,
                    delivery_type=dtype,
                    type_label=type_label,
                    channel_kind=channel_kind,
                    delivery_mode=tcfg.get('delivery_mode', 'oneToOne'),
                    dispatch_scope=tcfg.get('dispatch_scope',''),
                    audit_enabled=bool(tcfg.get('audit_enabled', True)),
                    target_type=tcfg.get('target_type', 'internalTenant'),
                    target_id=tcfg.get('target_id', ''),
                    application_id=tcfg.get('application_id', ''),
                    resolved_fields=resolved_fields,
                    missing_required=missing_req,
                )
        return dict(matched=False)

    def _n_find_node(self, rules, node_id):
        for r in (rules or []):
            if r.get('id') == node_id:
                return r
            found = self._n_find_node(r.get('children', []), node_id)
            if found:
                return found
        return None

    def _n_nonmanual_candidate(self, db, tid, agent, queue_kind):
        if not agent.get('enabled') or not agent.get('user_id'):
            return False
        user = db.execute("SELECT u.* FROM users u JOIN platform_accounts a ON a.user_id=u.id AND a.enabled=1 WHERE u.id=?", (agent['user_id'],)).fetchone()
        member = db.execute("SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=?",
                            (agent['user_id'], tid)).fetchone()
        if not user or not member or not member['enabled']:
            return False
        identity = self._n_member_identity_view(db, tid, user, member)
        if queue_kind.startswith('wecom_'):
            return bool(identity.get('wecom_account') or self._n_seat_profile(db, tid, agent).get('wecom_account'))
        return 'cloud' in identity['work_capabilities']

    @staticmethod
    def _n_allocation_type(task):
        if task.get('ai_outbound_demo'):
            return ''
        status = task.get('status')
        if status == '待分配' and not task.get('owner_agent_id') and task.get('channel') == '人工外呼':
            return 'manual'
        if status == '下发坐席待指派' or (status in ('待下发','下发待确认','下发待核对') and task.get('delivery') and not task.get('owner_agent_id')):
            return 'delivery'
        if status in ('企微待指定', '企微待改派'):
            return 'wecom_reassign' if status == '企微待改派' else 'wecom_assign'
        handoff = task.get('predictive_handoff') or {}
        if status == '待处理' and handoff.get('stage') == 'admin' and handoff.get('round_id') == task.get('round_id'):
            return 'handoff_admin'
        return ''

    @staticmethod
    def _n_manual_window(cfg, when):
        hours = cfg.get('work_hours', DEFAULT_MANUAL_HOURS)
        if not isinstance(hours, list) or len(hours) != 2 or not all(
                isinstance(x, str) and TIME_RE.fullmatch(x) for x in hours) or hours[0] >= hours[1]:
            return '工作时间配置无法核对，任务待分配。'
        if not hours[0] <= when.strftime('%H:%M') <= hours[1]:
            return f'非工作时间，任务待分配。北京时间 {hours[0]} 至 {hours[1]}。'
        return ''

    def _n_manual_seat_error(self, db, tid, cfg, task, agent, day, tasks):
        user = db.execute("SELECT u.* FROM users u JOIN platform_accounts a ON a.user_id=u.id AND a.enabled=1 WHERE u.id=?", (agent.get('user_id'),)).fetchone()
        member = db.execute("SELECT * FROM platform_memberships WHERE user_id=? AND tenant_id=?",
                            (agent.get('user_id'), tid)).fetchone()
        if not agent.get('enabled') or not user or not member or not member['enabled']:
            return 'SEAT_INELIGIBLE', '请选择当前租户已启用并关联账号的坐席。'
        identity = self._n_member_identity_view(db, tid, user, member)
        if 'cloud' not in identity['work_capabilities']:
            return 'SEAT_INELIGIBLE', '坐席没有云外呼作业权限。'
        if task.get('eligible_seat_ids') is not None and agent['id'] not in task['eligible_seat_ids']:
            return 'SEAT_INELIGIBLE', '不在本任务可分配范围。'
        shift = cfg.get('schedules', {}).get(agent['id'], {}).get(day)
        if not shift or shift == '休息':
            return 'SEAT_NOT_SCHEDULED', '坐席今天没有有效排班。'
        dates = [entry for entry in cfg.get('shift_history', []) if entry.get('effective_on', '') <= day]
        shifts = dates[-1].get('hours', {}) if dates else cfg.get('shifts', {})
        times = shifts.get(shift)
        if not isinstance(times, list) or len(times) != 2 or not all(
                isinstance(x, str) and TIME_RE.fullmatch(x) for x in times) or times[0] >= times[1]:
            return 'SEAT_SHIFT_UNCONFIRMED', '坐席当天排班配置无法核对。'
        prof = self._n_seat_profile(db, tid, agent)
        if self._n_seat_workload_view(prof, day)['paused_new']:
            return 'QUOTA_EXCEEDED', '坐席当天接收量已满。'
        if any(r['id'] != task['id'] and r.get('phone') == task.get('phone')
               and r.get('owner_agent_id') and r.get('status') in ('待跟进', '跟进中', '通话中') for r in tasks):
            return 'SAME_NUMBER_BUSY', '同租户同号已有任务正在办理。'
        return None

    def _n_commit_manual_owner(self, db, s, task, agent, day, mode):
        tid = s['tenant_id']
        prof = self._n_seat_profile(db, tid, agent)
        ledger = prof.setdefault('daily_ledger', {}).setdefault(day, dict(new_ids=[], continue_ids=[], worked_ids=[]))
        round_key = task['id'] + ':' + task['round_id']
        if round_key not in ledger['new_ids'] and round_key not in ledger['continue_ids']:
            ledger['new_ids'].append(round_key)
            prof.update(revision=prof.get('revision', 1) + 1, updated_at=now())
            self._n_put(db, tid, 'seat_profile', prof)
        task.update(owner_agent_id=agent['id'], owner_user_id=agent['user_id'], status='待跟进',
                    assignment=dict(round_id=task['round_id'], agent_id=agent['id'], mode=mode,
                                    assigned_by=s['user_id'], at=now()))
        task.pop('pending_reason', None)

    def _n_auto_manual_assignment(self, db, s, task, node, tasks):
        tid = s['tenant_id']
        when = datetime.now(TZ)
        day = when.date().isoformat()
        cfg = self._n_get(db, tid, 'schedule_config', 'default')
        reason = self._n_manual_window(cfg, when)
        if reason:
            task['pending_reason'] = reason
            return
        rule = (node or {}).get('manual_assignment')
        if not isinstance(rule, dict):
            task['pending_reason'] = '等待管理员指派。'
            return
        seats = sorted(self.list_resource(db, 'agents', s), key=lambda a: a['id'])
        checked = [(a, self._n_manual_seat_error(db, tid, cfg, task, a, day, tasks)) for a in seats]
        eligible = [a for a, error in checked if not error]
        if not eligible:
            task['pending_reason'] = next((e[1] for _, e in checked if e and e[0] in
                ('QUOTA_EXCEEDED', 'SAME_NUMBER_BUSY', 'SEAT_SHIFT_UNCONFIRMED')),
                '本租户当天暂无符合条件的坐席排班，任务待分配。')
            return
        steps = rule.get('filter_steps')
        if not isinstance(steps, list) or any(step not in ('leastDaily','leastLoad','highestScore','online','random') for step in steps):
            task['pending_reason'] = '人工分配策略无法核对，等待管理员指派。'
            return
        for step in steps:
            if step not in ('leastDaily', 'leastLoad', 'highestScore'):
                continue
            metrics = {}
            for seat in eligible:
                aid = seat['id']
                profile = self._n_seat_profile(db, tid, seat)
                if step == 'highestScore':
                    metric = profile.get('manual_score')
                    if metric is None:
                        continue
                elif step == 'leastDaily':
                    metric = self._n_seat_workload_view(profile, day)['N']
                else:
                    metric = sum(t.get('owner_agent_id') == aid and t.get('channel') == '人工外呼' and
                                 t.get('status') not in ('已完成','已归档','已结案','已撤回','已取消','已结束','已下发')
                                 for t in tasks)
                metrics[aid] = metric
            if not metrics:
                task['pending_reason'] = '筛选后没有符合条件的坐席，等待管理员指派。'
                return
            rank = max(metrics.values()) if step == 'highestScore' else min(metrics.values())
            eligible = [a for a in eligible if metrics.get(a['id']) == rank]
        if 'random' in steps:
            chosen = choice(eligible)
        else:
            bound = task.get('bound_versions', {})
            key = ':'.join(str(x) for x in (bound.get('nurture_template_id'),
                    bound.get('nurture_template_version'), (node or {}).get('id')))
            cursor = self._n_get(db, tid, 'manual_rotation', key, required=False) or {}
            ids = [a['id'] for a in seats]
            start = ids.index(cursor['seat']) + 1 if cursor.get('seat') in ids else 0
            rotated = ids[start:] + ids[:start]
            chosen = min(eligible, key=lambda a: rotated.index(a['id']))
            self._n_put(db, tid, 'manual_rotation', dict(id=key, seat=chosen['id']))
        self._n_commit_manual_owner(db, s, task, chosen, day, 'automatic')

    def _n_handle_tasks_and_delivery(self, db, method, sub, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        head = sub[0]

        if head == 'allocation-todos' and method == 'GET':
            if role not in ('SUPER', 'ADMIN'):
                fail('仅本租户管理员可查看分配审核', 'FORBIDDEN', 403)
            queues = {
                'manual_pending': ('manual', 'delivery'),
                'wecom_assign': ('wecom_assign',),
                'wecom_reassign': ('wecom_reassign',),
                'handoff_admin': ('handoff_admin',),
            }
            tab = params.get('tab') or ''
            group = ('delivery',) if tab == 'delivery_assign' else queues.get(tab)
            all_tasks = self._n_rows(db, tid, 'nurture_task')
            when = datetime.now(TZ)
            cfg = self._n_get(db, tid, 'schedule_config', 'default')
            agents = self.list_resource(db, 'agents', s)
            items = []
            for task in reversed(all_tasks):
                kind = self._n_allocation_type(task)
                if not kind:
                    continue
                candidates = []
                reason = task.get('pending_reason', '')
                if kind == 'manual':
                    blocked = self._n_manual_window(cfg, when)
                    candidates = [] if blocked else [a for a in agents if not self._n_manual_seat_error(
                        db, tid, cfg, task, a, when.date().isoformat(), all_tasks)]
                    reason = blocked or (reason if candidates and '非工作时间' not in reason else '') or (
                        '等待管理员指派。' if candidates else '当天暂无可分配坐席，请核对排班、接待额度及同号任务。')
                elif kind != 'handoff_admin':
                    candidates = [a for a in agents if self._n_nonmanual_candidate(db, tid, a, kind)]
                items.append({**task, 'assignment_kind': kind, 'wait_reason': reason,
                              'candidates': [{'id': a['id'], 'name': a['name']} for a in candidates]})
            counts = {k: sum(t['assignment_kind'] in v for t in items) for k, v in queues.items()}
            keyword = str(params.get('keyword') or '').strip().casefold()
            items = [t for t in items if (not group or t['assignment_kind'] in group) and
                     (not keyword or any(keyword in str(t.get(f, '')).casefold()
                         for f in ('id', 'lead_code', 'name', 'phone', 'batch_id')))]
            return 200, dict(items=items, total=len(items), tabs=counts)

        # 下发审核列表、通过与驳回 (FUNC-079~081, AC-547~548)
        if head == 'delivery-reviews':
            if role not in ('SUPER','ADMIN'):
                fail('仅本租户管理员可查看下发审核','FORBIDDEN',403)
            reviews = self._n_rows(db, tid, 'delivery_review')
            if len(sub) == 1 and method == 'GET':
                st = params.get('status', '')
                if st:
                    reviews = [r for r in reviews if r.get('status') == st]
                return 200, dict(items=list(reversed(reviews)), total=len(reviews))
            if len(sub) == 3 and sub[2] in ('approve', 'reject') and method == 'POST':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅本租户管理员可审批下发申请', 'FORBIDDEN', 403)
                rev = self._n_get(db, tid, 'delivery_review', sub[1])
                if rev['status'] != 'pending':
                    fail('该下发审核申请已处理，不能重复审批', 'ALREADY_REVIEWED', 409)
                task = self._n_get(db, tid, 'nurture_task', rev['task_id'])
                stamp = now()
                if sub[2] == 'reject':
                    reason = text(body.get('reason', ''), '驳回原因', 200)
                    rev.update(status='rejected', reject_reason=reason, reviewed_by=s['user_id'], reviewed_at=stamp)
                    task['status'] = '待下发'
                    task['delivery']['review_status'] = 'rejected'
                    task['delivery']['reject_reason'] = reason
                    task['revision'] += 1
                    self._n_put(db, tid, 'delivery_review', rev)
                    self._n_put(db, tid, 'nurture_task', task)
                    return 200, dict(review=rev, task=task)

                # AC-548: 通过审核前重新核对原轮、原绑定版本、目标及拟下发字段；拟发送内容变化时拦截
                current_deliv = task.get('delivery') or {}
                if (task.get('round_id') != rev['round_id'] or
                        task.get('bound_versions', {}).get('delivery_template_version') != rev['template_version'] or
                        current_deliv.get('targets') != rev['targets'] or
                        current_deliv.get('resolved_fields') != rev['proposed_fields'] or
                        (current_deliv.get('dispatch_scope') == 'roundIntentStores' and
                         self._n_round_store_targets(db, s, task, current_deliv['store_codes']) != (rev['targets'], ''))):
                    fail('原任务轮次、绑定版本、目标或拟下发字段已发生变化，请负责坐席重新核对提交（AC-548）', 'DELIVERY_PAYLOAD_CHANGED', 409)
                rev.update(status='approved', reviewed_by=s['user_id'], reviewed_at=stamp)
                self._n_put(db, tid, 'delivery_review', rev)
                records = self._n_execute_delivery_send(db, s, task, rev['targets'], rev['proposed_fields'], submitted_by=rev['submitted_by'])
                return 200, dict(review=rev, task=task, delivery_records=records)

        # 下发记录、内部移交确认与外部回执/重试/交接包下载 (FUNC-044~054)
        if head == 'delivery-records':
            if role not in ('SUPER','ADMIN'):
                fail('仅本租户管理员可查看或核对下发台账','FORBIDDEN',403)
            drecords = self._n_rows(db, tid, 'delivery_record')
            if len(sub) == 1 and method == 'GET':
                direction = params.get('direction', 'sent')
                if direction == 'incoming':
                    incoming = [load(r['data']) for r in db.execute(
                        """SELECT data FROM platform_nurture WHERE kind='delivery_record' AND tenant_id!=?
                           AND json_extract(data,'$.target_type')='internalTenant'
                           AND json_extract(data,'$.target_id')=?""",(tid,tid))]
                    return 200, dict(items=incoming, total=len(incoming))
                return 200, dict(items=list(reversed(drecords)), total=len(drecords))

            if len(sub) == 3 and method == 'POST':
                rec_id, act = sub[1], sub[2]
                # 内部接收租户确认接收并建立本租户培育任务 (FUNC-045, FUNC-047)
                if act in ('confirm-receive', 'create-receiver-task'):
                    matches = db.execute(
                        """SELECT tenant_id,data FROM platform_nurture WHERE kind='delivery_record'
                           AND json_extract(data,'$.id')=?
                           AND json_extract(data,'$.target_type')='internalTenant'
                           AND json_extract(data,'$.target_id')=? AND tenant_id!=?""",(rec_id,tid,tid)).fetchall()
                    source_rec = load(matches[0]['data']) if len(matches)==1 else None
                    source_tid = matches[0]['tenant_id'] if source_rec else None
                    if not source_rec:
                        fail('未找到送达本租户的内部移交记录', 'NOT_FOUND', 404)
                    if act == 'confirm-receive':
                        if not source_rec.get('receipt_id'):
                            source_rec['receipt_id'] = f'RCV-{tid}-{source_rec["id"]}'
                            source_rec['status'] = 'received'
                            source_rec['received_at'] = now()
                            self._n_put(db, source_tid, 'delivery_record', source_rec)
                        return 200, source_rec
                    if act == 'create-receiver-task':
                        if source_rec.get('status') != 'received':
                            fail('请先确认接收内部移交记录，再建立本租户培育任务', 'RECEIPT_NOT_CONFIRMED', 409)
                        if source_rec.get('receiver_task_id'):
                            existing_t = self._n_get(db, tid, 'nurture_task', source_rec['receiver_task_id'])
                            return 200, dict(record=source_rec, task=existing_t, duplicate=True)
                        res = self._n_intake_single(db, s, dict(
                            source_app_id='INTERNAL-HANDOFF',
                            request_id=source_rec['receipt_id'],
                            assignment_rule_id=body.get('assignment_rule_id', 'TW-RULE-001'),
                            values=dict(
                                hclueid=source_rec['lead_code'],
                                name=source_rec.get('customer_name', '移交客户'),
                                phone=source_rec.get('phone', '13800138099'),
                            ),
                        ))
                        source_rec['receiver_task_id'] = res['task']['id']
                        self._n_put(db, source_tid, 'delivery_record', source_rec)
                        return 200, dict(record=source_rec, task=res['task'], duplicate=False)

                rec = self._n_get(db, tid, 'delivery_record', rec_id)
                stamp = now()
                if act == 'update-receipt':
                    # FUNC-049: 外部下发受理回执更新
                    outcome = body.get('outcome', 'accepted')
                    if 'store_codes' in rec:
                        if rec['target_type'] != 'externalSystem' or s['role'] not in ('SUPER','ADMIN'):
                            fail('仅管理员可模拟当前租户的外部回执','FORBIDDEN',403)
                        if type(body.get('attempt')) is not int or body['attempt'] != rec['attempt']:
                            fail('回执与本次提交尝试不一致','RECEIPT_ATTEMPT_CHANGED',409)
                        if rec['status'] in ('accepted','failed'):
                            if rec['status'] == outcome:
                                return 200, rec
                            fail('原请求已有明确回执，不覆盖','RECEIPT_ALREADY_FINAL',409)
                    if outcome not in ('accepted', 'failed', 'unknown'):
                        fail('回执结果须为 accepted、failed 或 unknown')
                    rec['status'] = outcome
                    rec['result_at'] = stamp
                    if outcome == 'accepted':
                        rec['receipt_id'] = f'EXT-ACK-{rec["id"]}-{rec["attempt"]}'
                    elif outcome == 'failed':
                        flog = self._n_record_failure_log(db, tid, 'delivery', f'delivery:{rec["id"]}:{rec["attempt"]}', dict(
                            task_id=rec['task_id'], lead_code=rec['lead_code'], request_id=rec['request_id'],
                            reason=f'外部下发第 {rec["attempt"]} 次尝试明确失败'
                        ))
                        rec['failure_log_id'] = flog['id']
                    self._n_put(db, tid, 'delivery_record', rec)
                    return 200, rec
                if act == 'reconcile':
                    # FUNC-051: 核对结果未知的外部原请求
                    if rec['status'] != 'unknown':
                        fail('仅状态为 unknown（待核）的外部下发记录需要原请求核对', 'INVALID_STATE', 409)
                    resolved = body.get('outcome', 'accepted')
                    rec['status'] = resolved
                    if resolved == 'accepted':
                        rec['receipt_id'] = f'EXT-ACK-{rec["id"]}-{rec["attempt"]}'
                        rec['result_at'] = stamp
                    self._n_put(db, tid, 'delivery_record', rec)
                    return 200, rec
                if act == 'retry':
                    # FUNC-052: 仅原请求明确失败且失败流水已登记后可沿原次重试
                    if rec['status'] != 'failed' or not rec.get('failure_log_id'):
                        fail('仅明确失败且已登记本方失败流水的外部下发记录允许重试（FUNC-052）', 'RETRY_NOT_ALLOWED', 409)
                    rec['attempt'] = rec.get('attempt', 1) + 1
                    rec['status'] = body.get('outcome', 'accepted')
                    rec['history'].append(dict(attempt=rec['attempt'], status=rec['status'], at=stamp))
                    if rec['status'] == 'accepted':
                        rec['receipt_id'] = f'EXT-ACK-{rec["id"]}-{rec["attempt"]}'
                    self._n_put(db, tid, 'delivery_record', rec)
                    return 200, rec
                if act == 'package':
                    # FUNC-053~054: 生成并下载交接包
                    rec['package_generated'] = True
                    rec['package_downloaded_at'] = stamp
                    rec['package_content'] = dump(dict(
                        delivery_id=rec['id'], task_id=rec['task_id'], round_id=rec['round_id'],
                        lead_code=rec['lead_code'], fields=rec.get('fields', {}), template_version=rec.get('template_version')
                    ))
                    self._n_put(db, tid, 'delivery_record', rec)
                    return 200, rec

        # 智能填单审核 (PAGE-093, FUNC-177~179)
        if head == 'smart-fill-reviews':
            if role not in ('SUPER','ADMIN'):
                fail('仅本租户管理员可查看智能填单审核','FORBIDDEN',403)
            sf_rows = self._n_rows(db, tid, 'smart_fill_review')
            if len(sub) == 1 and method == 'GET':
                return 200, dict(items=list(reversed(sf_rows)), total=len(sf_rows))
            if len(sub) == 3 and sub[2] in ('approve', 'reject') and method == 'POST':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅管理员可办理填单审核', 'FORBIDDEN', 403)
                sf = self._n_get(db, tid, 'smart_fill_review', sub[1])
                sf['status'] = 'approved' if sub[2] == 'approve' else 'rejected'
                sf['reviewed_by'] = s['user_id']
                sf['reviewed_at'] = now()
                self._n_put(db, tid, 'smart_fill_review', sf)
                return 200, sf

        # 培育任务主入口与子操作 (FUNC-017~038, FUNC-040, FUNC-063, FUNC-078, FUNC-151~156)
        if head == 'tasks':
            demo_view = params.get('view') == 'ai-simulation'
            can_read_demo = role in ('SUPER','ADMIN')
            if demo_view:
                if not getattr(self, 'ai_integration_demo', False):
                    fail('未启用本地 AI 外呼验证','NOT_FOUND',404)
                if not can_read_demo:
                    fail('仅当前租户管理员可查看模拟记录','FORBIDDEN',403)
            if len(sub) == 1 and method == 'GET':
                tasks = self._n_rows(db, tid, 'nurture_task')
                if demo_view:
                    tasks = [t for t in tasks if t.get('ai_outbound_demo')]
                elif not can_read_demo:
                    tasks = [t for t in tasks if not t.get('ai_outbound_demo')]
                if role in ('AGENT','OPERATOR'):
                    tasks = nurture_reports.scope(tasks,s['user_id'])
                q_bucket = params.get('queue_bucket', '')
                st = params.get('status', '')
                if q_bucket:
                    tasks = [t for t in tasks if t.get('queue_bucket') == q_bucket]
                if st:
                    tasks = [t for t in tasks if t.get('status') == st]
                return 200, dict(items=list(reversed(tasks)), total=len(tasks))

            if len(sub) >= 2:
                task = self._n_get(db, tid, 'nurture_task', sub[1])
                if role in ('AGENT','OPERATOR') and task.get('owner_user_id') != s['user_id']:
                    fail('请求的培育业务对象不存在或不在本人承接范围','NOT_FOUND',404)
                if (task.get('ai_outbound_demo') and not can_read_demo) or (demo_view and not task.get('ai_outbound_demo')):
                    fail('请求的培育业务对象不存在或不属于当前租户','NOT_FOUND',404)
                if len(sub) == 2 and method == 'GET':
                    return 200, self._n_task_detail_view(db, s, task)

                act = sub[2] if len(sub) > 2 else ''
                if task.get('ai_outbound_demo'):
                    fail('演示线索只能通过 AI 模拟入口办理', 'DEMO_ROUTE_ONLY', 409)
                if method=='POST' and 'expected_round_id' in body:
                    if body['expected_round_id']!=task['round_id']:
                        fail('任务轮次已变化，请刷新','ROUND_CHANGED',409)
                    if 'revision' in body:
                        require_revision(task,body)
                    if act in ('call','followup','smart-fill') and task.get('status') not in ('待跟进','跟进中','待预外呼'):
                        fail('当前任务不处于可办理的电话培育阶段','INVALID_TASK_STATE',409)
                if len(sub)==3 and act=='delivery-options' and method=='GET':
                    if role not in ('SUPER','ADMIN') and task.get('owner_user_id') != s['user_id']:
                        fail('只能查看分给自己的下发事项','FORBIDDEN',403)
                    delivery = task.get('delivery') or {}
                    if delivery.get('dispatch_scope')!='roundIntentStores':
                        fail('此任务未绑定本轮门店下发模板','NOT_FOUND',404)
                    store_field = self._n_store_field(db,tid,task)
                    return 200,dict(status=task['status'],reason=task.get('pending_reason',''),
                        current=delivery.get('store_codes',[]),round_id=task['round_id'],revision=task['revision'],
                        options=self._n_store_choices(db,tid,task),
                        multiple=store_field.get('type',store_field.get('kind'))=='multiselect')
                if len(sub)==3 and act=='predictive-result' and method=='POST':
                    if role not in ('SUPER','ADMIN'):
                        fail('只有当前租户管理员可模拟供应商话单回调','FORBIDDEN',403)
                    return 200,self._n_accept_predictive_result(db,s,task,body)
                if len(sub)==3 and act=='cold-transfer' and method=='POST':
                    if role not in ('SUPER', 'ADMIN'):
                        fail('仅本租户管理员可推进到期冷线索', 'FORBIDDEN', 403)
                    return 200, self._n_commit_cold_transfer(db, s, task)
                # 10.1 分配审核指派或改派坐席 (FUNC-040)
                if act == 'assign' and method == 'POST':
                    if role not in ('SUPER', 'ADMIN'):
                        fail('仅本租户管理员可在分配审核指派坐席', 'FORBIDDEN', 403)
                    queue_kind = self._n_allocation_type(task)
                    if queue_kind not in ('manual', 'delivery', 'wecom_assign', 'wecom_reassign'):
                        fail('任务已经办理或不在可指派队列中', 'ASSIGNMENT_STATE_CHANGED', 409)
                    if 'revision' in body:
                        require_revision(task, body)
                    if body.get('round_id', task['round_id']) != task['round_id']:
                        fail('任务轮次已改变，请刷新', 'ASSIGNMENT_STATE_CHANGED', 409)
                    aid = text(body.get('agent_id', ''), '目标坐席ID', 64)
                    ag = self.get_resource(db, 'agents', aid, s, require_enabled=True)
                    if queue_kind == 'manual':
                        when = datetime.now(TZ)
                        cfg = self._n_get(db, tid, 'schedule_config', 'default')
                        blocked = self._n_manual_window(cfg, when)
                        if blocked:
                            fail(blocked, 'MANUAL_WORK_WINDOW', 409)
                        day = when.date().isoformat()
                        error = self._n_manual_seat_error(db, tid, cfg, task, ag, day,
                                                        self._n_rows(db, tid, 'nurture_task'))
                        if error:
                            fail(error[1], error[0], 409)
                        self._n_commit_manual_owner(db, s, task, ag, day, 'administrator')
                    else:
                        if queue_kind.startswith('wecom_') and any(
                                t['id'] != task['id'] and t.get('phone') == task.get('phone') and
                                t.get('owner_agent_id') and t.get('status') in ('跟进中', '通话中')
                                for t in self._n_rows(db, tid, 'nurture_task')):
                            fail('同租户同号已有任务正在办理。', 'SAME_NUMBER_BUSY', 409)
                        if not self._n_nonmanual_candidate(db, tid, ag, queue_kind):
                            if queue_kind.startswith('wecom_'):
                                fail('请选择已关联有效企微账号的坐席', 'WECOM_ACCOUNT_REQUIRED', 409)
                            fail('坐席账号需具备本租户工作台权限', 'SEAT_INELIGIBLE', 409)
                        task.update(owner_agent_id=ag['id'], owner_user_id=ag.get('user_id'),
                                    status=(task['status'] if task['status'] in ('下发待确认','下发待核对') else '待下发') if queue_kind == 'delivery' else '企微待核验好友')
                    task['revision'] += 1
                    task['updated_at'] = now()
                    self._n_put(db, tid, 'nurture_task', task)
                    return 200, task

                # 10.2 发起人工外呼 / 接听预外呼 / 登记话单与通话分析 (FUNC-021, FUNC-023, FUNC-027, FUNC-038)
                if act == 'call' and method == 'POST':
                    call_mode = body.get('call_mode', task['channel'] if task['channel'] in ('人工外呼', '预外呼', 'AI 外呼') else '人工外呼')
                    if role in ('AGENT','OPERATOR') and (call_mode not in ('人工外呼','预外呼') or
                            call_mode!=task['channel'] or task['status'] not in ('待跟进','跟进中','待预外呼')):
                        fail('当前轮次不能按该方式登记通话','INVALID_TASK_STATE',409)
                    connected = boolean(body.get('connected', True), '是否接通')
                    call_id = body.get('call_id') or ident('ncall')
                    stamp = now()
                    c_entry = dict(
                        call_id=call_id,
                        round_id=task['round_id'],
                        round_number=task['round_number'],
                        call_mode=call_mode,
                        connected=connected,
                        call_status='已接通' if connected else body.get('call_status', '未接听'),
                        duration_seconds=integer(body.get('duration_seconds', 120 if connected else 0), '通话秒数', 0, 86400),
                        tags=body.get('tags', ['高意向', '咨询轩逸'] if connected else ['未接听']),
                        operator_id=s['user_id'] if call_mode!='AI 外呼' else None,
                        at=stamp,
                    )
                    previous_call=next((x for x in task.get('calls',[]) if x['call_id']==call_id),None)
                    if previous_call:
                        fail('相同通话 ID 已登记','DUPLICATE_CALL_ID',409)
                    if call_mode=='预外呼':
                        hit=next((e for e in task.get('predictive_results',[]) if
                            e['kind']=='predictive' and e['round_id']==task['round_id'] and e['call_id']==call_id),None)
                        c_entry['transferred_to_ai']=hit['transferred'] if hit else None
                    task.setdefault('calls', []).append(c_entry)
                    if call_mode=='预外呼' and (task.get('predictive_handoff') or {}).get('round_id')==task['round_id'] and (
                        task['predictive_handoff'].get('transferred') or task['predictive_handoff'].get('settled')):
                        pass
                    elif call_mode == '预外呼' and not connected:
                        # 预外呼未接听后回到原轮待预外呼，保留原任务与轮次 (AC-287)
                        task['status'] = '待预外呼'
                    else:
                        task['status'] = '跟进中'
                    if call_mode == 'AI 外呼':
                        if body.get('supplier_id') is not None:
                            c_entry['supplier_id']=text(body['supplier_id'],'供应商标识',100)
                        for incoming in self._AI_RESULT_KEYS:
                            if body.get(incoming) is not None:
                                c_entry[incoming]=text(body[incoming],incoming,100)
                        for tg in c_entry['tags']:
                            task.setdefault('ai_tags', []).append(dict(
                                task_id=task['id'], round_id=task['round_id'], call_id=call_id,
                                tag=tg, source='话单', created_at=stamp
                            ))
                    # 自动生成当次通话分析结果 (FUNC-038)
                    ca_bind = self._n_get(db, tid, 'agent_binding', 'callAnalysis', required=False)
                    sf_bind = self._n_get(db, tid, 'agent_binding', 'smartFill', required=False)
                    if ca_bind and ca_bind.get('enabled') and (not sf_bind or ca_bind.get('app_id') != sf_bind.get('app_id')):
                        task['call_analysis'] = dict(
                            call_id=call_id,
                            round_id=task['round_id'],
                            agent_key=ca_bind.get('interface_key') or ca_bind.get('app_id'),
                            summary=f'客户关注 {task["imported_snapshot"].get("series") or "N6"} 车型，建议跟进到店试驾。',
                            tags=c_entry['tags'],
                            generated_at=stamp,
                        )
                    # 若本轮已有先到达的回访，自动补齐回访与当次话单关联 (FUNC-027, AC-122~123)
                    for fu in task.get('followups', []):
                        if fu.get('round_id') == task['round_id'] and not fu.get('call_id'):
                            fu['call_id'] = call_id
                            fu['call_linked'] = True
                    task['revision'] += 1
                    task['updated_at'] = stamp
                    self._n_put(db, tid, 'nurture_task', task)
                    return 200, task

                # 10.3 接通后智能填单 (FUNC-037, AC-227, AC-238)
                if act == 'smart-fill' and method == 'POST':
                    current_values = dict(task.get('draft_values', {}), **(body.get('values') or {}))
                    contact_st = current_values.get('contactStatus', '')
                    if contact_st not in ('已接通', '正常接通'):
                        fail('仅当表单接触状态已选择「已接通」或「正常接通」时才可发起智能填单（AC-227）', 'CONTACT_NOT_CONNECTED', 409)
                    sf_bind = self._n_get(db, tid, 'agent_binding', 'smartFill', required=False)
                    ca_bind = self._n_get(db, tid, 'agent_binding', 'callAnalysis', required=False)
                    if not self._n_agent_ready(sf_bind):
                        fail('当前租户尚未关联可用的智能填单接口', 'AGENT_UNAVAILABLE', 409)
                    if ca_bind and sf_bind.get('app_id') and sf_bind.get('app_id') == ca_bind.get('app_id'):
                        fail('智能填单与通话分析使用了冲突的相同 AppID，禁止调用（AC-238）', 'APPID_CONFLICT', 409)
                    suggested = {
                        'gender': '男',
                        'intentCar': task['imported_snapshot'].get('series') or 'N6',
                        'intentStore': task['imported_snapshot'].get('dealer') or 'A0906',
                        'purchaseType': '贷款/分期',
                        'planBuyTime': '1个月内',
                        'visitDesc': '智能填单提取：客户咨询车型优惠与试驾安排。',
                    }
                    filled_fields = {}
                    # 只补本次同轮仍为空的可填字段，不覆盖人工已输入值、不改接触状态 (AC-227)
                    for k, v in suggested.items():
                        if k == 'contactStatus':
                            continue
                        if not _non_empty(current_values.get(k)):
                            current_values[k] = v
                            filled_fields[k] = v
                    task['draft_values'] = current_values
                    task['revision'] += 1
                    task['updated_at'] = now()
                    self._n_put(db, tid, 'nurture_task', task)
                    sf_review = dict(
                        id=ident('sfr'),
                        task_id=task['id'],
                        round_id=task['round_id'],
                        filled_fields=filled_fields,
                        status='pending',
                        created_at=now(),
                    )
                    self._n_put(db, tid, 'smart_fill_review', sf_review)
                    return 200, dict(task=task, filled_fields=filled_fields, draft_values=current_values, review_id=sf_review['id'])

                # 10.4 暂存或正式提交本轮回访 (FUNC-025~027, FUNC-151~152, FUNC-043, FUNC-017)
                if act == 'followup' and method == 'POST':
                    is_draft = bool(body.get('save_as_draft', False))
                    vals = deepcopy(task.get('draft_values', {}))
                    vals.update(body.get('values') or {})
                    stamp = now()
                    round_store_scope = any(c.get('dispatch_scope') == 'roundIntentStores' for c in
                        task.get('bound_versions', {}).get('delivery_channels_snapshot', {}).values())
                    if round_store_scope and s['role'] not in ('SUPER','ADMIN') and task.get('owner_user_id') != s['user_id']:
                        fail('只能办理分给自己的培育任务', 'FORBIDDEN', 403)
                    if round_store_scope and task.get('status') in ('待下发','下发待确认','下发待核对','待下发审核','已结束'):
                        fail('本轮已完成回访，请从下发事项办理', 'INVALID_TASK_STATE', 409)
                    if is_draft:
                        # 普通回访表单自动回填保存四项适用演示值，人工已填优先 (变更对比 #34)
                        for demo_k, demo_v in [
                            ('intentCar', task['imported_snapshot'].get('series') or 'N6'),
                            ('intentStore', task['imported_snapshot'].get('dealer') or 'A0906'),
                            ('gender', '未知'),
                            ('purchaseType', '全款'),
                        ]:
                            if demo_k not in vals and not (round_store_scope and demo_k == 'intentStore'):
                                vals[demo_k] = demo_v
                        task['draft_values'] = vals
                        task['revision'] += 1
                        task['updated_at'] = stamp
                        self._n_put(db, tid, 'nurture_task', task)
                        return 200, dict(task=task, draft=True)

                    # 正式提交：校验必填字段与填写联动规则 (FUNC-024, FUNC-170)
                    contact_st = vals.get('contactStatus', '')
                    visit_res = vals.get('visitResult', '')
                    visit_desc = vals.get('visitDesc', '')
                    if not contact_st or not visit_res or not visit_desc:
                        fail('接触状态、回访结果、回访描述为必填项', 'REQUIRED_FIELD_MISSING', 422)

                    # 检查填写联动规则
                    arule_id = task['bound_versions']['assignment_rule_id']
                    fl_rules = [r for r in self._n_rows(db, tid, 'field_linkage_rule')
                                if r.get('assignment_rule_id') == arule_id and r.get('enabled')]
                    mode_group = 'ai' if task['channel'] == 'AI 外呼' else 'human'
                    for fl in fl_rules:
                        mcfg = fl.get('mode_configs', {}).get(mode_group)
                        if not mcfg:
                            continue
                        conds_ok = all(
                            vals.get(c['field_id']) in c.get('values', [])
                            for c in mcfg.get('conditions', [])
                        )
                        if conds_ok:
                            tf_id = mcfg.get('target_field_id')
                            t_val = vals.get(tf_id)
                            if mcfg.get('required') and not _non_empty(t_val):
                                fail(f'触发填写联动规则：{tf_id} 为必填项', 'LINKAGE_REQUIRED', 422)
                            if mcfg.get('action') in ('restrict', 'fixed') and _non_empty(t_val):
                                if t_val not in mcfg.get('values', []):
                                    fail(f'触发填写联动规则：{tf_id} 的值不在允许范围内', 'LINKAGE_INVALID_VALUE', 422)

                    # 关联当次话单（若已到达）(FUNC-027)
                    round_calls = [c for c in task.get('calls', []) if c.get('round_id') == task['round_id']]
                    latest_call = round_calls[-1] if round_calls else None

                    # 线索智能评级判定与回填 (FUNC-151~152, AC-430~438)
                    rating_cfg = self._n_get(db, tid, 'lead_rating_config', 'default', required=False)
                    lead_status = vals.get('leadStatus') or task['imported_snapshot'].get('leadStatus', '总部_高意向')
                    manual_grade = vals.get('intentLevel', '')
                    ai_raw_grade = body.get('ai_rating_grade', 'A')
                    rating_settlement = None
                    if (rating_cfg and rating_cfg.get('enabled')
                            and task['channel'] in ('人工外呼', '预外呼')
                            and contact_st in ('已接通', '正常接通')):
                        matched_scene = None
                        if lead_status in ('HQ_HIGH_INTENT', '总部_高意向', '高意向') and visit_res == '意向线索下发':
                            matched_scene = 'highIntent'
                        elif lead_status in ('HQ_LOST', '总部_战败', '战败') and visit_res == '战败':
                            matched_scene = 'lost'
                        if matched_scene and matched_scene in rating_cfg.get('scene_ids', []):
                            srow = next((r for r in rating_cfg.get('rows', []) if r['id'] == matched_scene), None)
                            if srow:
                                both_hit = (manual_grade in srow.get('manualValues', [])) and (ai_raw_grade in srow.get('aiValues', []))
                                final_grade = ai_raw_grade if both_hit else srow.get('fallback', 'B')
                                vals['intentLevel'] = final_grade
                                rating_settlement = dict(
                                    status='settled',
                                    scene_id=matched_scene,
                                    manual_value=manual_grade,
                                    ai_value=ai_raw_grade,
                                    both_hit=both_hit,
                                    final_value=final_grade,
                                    reason='人工与AI双集合命中，采用本次智能体返回评级' if both_hit else '未同时命中双集合，采用场景默认评级',
                                    settled_at=stamp,
                                )
                                task['smart_rating'] = rating_settlement

                    fu_entry = dict(
                        id=f'FU-{task["id"]}-{task["round_id"]}',
                        task_id=task['id'],
                        round_id=task['round_id'],
                        round_number=task['round_number'],
                        channel=task['channel'],
                        operator_id=s['user_id'],
                        call_id=latest_call['call_id'] if latest_call else None,
                        call_linked=bool(latest_call),
                        values=deepcopy(vals),
                        field_labels={f['key']:f['label'] for f in (self._n_get(db,tid,'subcategory',task['category_id'],required=False) or {}).get('followup_fields',DCC_FOLLOWUP_SPECS)
                                      if isinstance(f,dict) and f.get('key') in vals and f.get('label')},
                        smart_rating=rating_settlement,
                        submitted_at=stamp,
                    )
                    if any(r.get('round_id')==task['round_id'] for r in task.get('followups',[])):
                        fail('本轮回访已保存，请刷新任务','FOLLOWUP_ALREADY_SAVED',409)
                    task.setdefault('followups', []).append(fu_entry)
                    task['draft_values'] = {}
                    task['next_visit_at'] = vals.get('nextVisitTime') or None

                    # 先判绑定下发模板，未命中再判直属后续培育策略组 (FUNC-017, FUNC-043, AC-108)
                    if task['channel']=='预外呼':
                        self._n_reconcile_predictive_result(db,s,task)
                    else:
                        facts={k:v for k,v in vals.items() if not k.startswith('ai.')}
                        if task['channel']=='AI 外呼' and latest_call and latest_call.get('call_mode')=='AI 外呼':
                            if latest_call.get('call_status') is not None: facts['ai.callStatus']=latest_call['call_status']
                            if latest_call.get('duration_seconds') is not None: facts['ai.duration']=latest_call['duration_seconds']
                            if latest_call.get('tags') is not None: facts['ai.tag']=latest_call['tags']
                            if latest_call.get('supplier_id') is not None: facts['ai.supplier']=latest_call['supplier_id']
                            for incoming, field in self._AI_RESULT_KEYS.items():
                                if latest_call.get(incoming) is not None:
                                    facts[field]=latest_call[incoming]
                        self._n_advance_after_round(db,s,task,mode_group,facts)
                    task['revision'] += 1
                    task['updated_at'] = stamp
                    self._n_put(db, tid, 'nurture_task', task)
                    return 200, dict(task=task, followup=fu_entry)

                # 10.5 企微培育：好友核验、移交包推送、进展/完成回包与 7 天超期提醒 (FUNC-029~035)
                if act == 'wecom' and method == 'POST':
                    w_op = body.get('operation')
                    wc = task.setdefault('wecom', {})
                    stamp = now()
                    if w_op in ('verify_friend', 'reverify_friend'):
                        res = body.get('result', 'friend')
                        if res not in ('friend', 'not_friend', 'error'):
                            fail('企微好友核验结果须为 friend、not_friend 或 error')
                        wc['friend_status'] = res
                        wc['verified_at'] = stamp
                        if res == 'friend':
                            task['status'] = '企微待推送移交包'
                        elif res == 'not_friend':
                            task['status'] = '明确非好友待添加重推'
                        else:
                            task['status'] = '企微查询失败可重查'
                    elif w_op in ('push_package', 'repush_package'):
                        if wc.get('friend_status') == 'error':
                            fail('好友关系查询失败尚未确认，不能直接推送移交包', 'FRIEND_UNVERIFIED', 409)
                        push_res = body.get('result', 'success')
                        wc['push_status'] = push_res
                        wc['last_pushed_at'] = stamp
                        wc['package_payload'] = dict(task_id=task['id'], wecom_visit_id=wc['visit_id'], round_id=task['round_id'])
                        if push_res == 'success':
                            if not wc.get('first_pushed_at'):
                                wc['first_pushed_at'] = stamp
                                task.setdefault('wecom_round_events', []).append(dict(round_id=task['round_id'],kind='push',at=stamp))
                            task['status'] = '企微进行中'
                        else:
                            task['status'] = '企微推送失败待重试'
                    elif w_op == 'callback':
                        # 双 ID 核对：task_id 与 wecom_visit_id 必须吻合 (FUNC-034, AC-134)
                        if body.get('task_id', task['id']) != task['id'] or body.get('wecom_visit_id', wc['visit_id']) != wc['visit_id']:
                            fail('企微回包的原培育任务ID或本轮企微回访记录ID不匹配（AC-134）', 'WECOM_ID_MISMATCH', 409)
                        cb_type = body.get('callback_type', 'progress')
                        if cb_type == 'progress':
                            wc['last_progress_at'] = stamp
                            wc['overdue_alerted'] = False
                            wc.setdefault('callbacks', []).append(dict(type='progress', at=stamp, values=body.get('values', {})))
                            task['status'] = '企微进行中'
                        elif cb_type == 'complete':
                            if any(c.get('type') == 'complete' for c in wc.get('callbacks', [])):
                                return 200, dict(task=task, duplicate=True)
                            cb_vals = body.get('values') or dict(intentLevel='A', visitResult='意向线索下发', contactStatus='正常接通')
                            wc.setdefault('callbacks', []).append(dict(type='complete', at=stamp, values=cb_vals))
                            wc['overdue_alerted'] = False
                            if not any(r.get('round_id')==task['round_id'] for r in task.get('followups',[])):
                                task.setdefault('followups',[]).append(dict(id=f'FU-{task["id"]}-{task["round_id"]}',
                                    task_id=task['id'],round_id=task['round_id'],round_number=task['round_number'],
                                    channel='企微培育',operator_id=task.get('owner_user_id'),values=deepcopy(cb_vals),submitted_at=stamp))
                            self._n_advance_after_round(db, s, task, 'human', cb_vals)
                        else:
                            fail('企微回包类型须为 progress 或 complete')
                    elif w_op == 'check_overdue':
                        # 连续超过 7 天提醒一次，有效进展重算 (FUNC-035, AC-138~140)
                        sim_days = float(body.get('elapsed_days', 8))
                        if wc.get('push_status') == 'success' and sim_days > 7:
                            already = bool(wc.get('overdue_alerted'))
                            wc['overdue_alerted'] = True
                            task['status'] = '企微跟进异常'
                            task['revision'] += 1
                            self._n_put(db, tid, 'nurture_task', task)
                            return 200, dict(task=task, overdue=True, newly_alerted=not already, message='企微跟进异常：连续超过7天未收到有效进展回包')
                    else:
                        fail('不支持的企微操作')
                    task['revision'] += 1
                    task['updated_at'] = stamp
                    self._n_put(db, tid, 'nurture_task', task)
                    return 200, dict(task=task)

                # 10.6 负责坐席确认下发目标 / 提交下发审核 (FUNC-063, FUNC-078, AC-543~547)
                if act == 'delivery' and method == 'POST':
                    deliv = task.get('delivery')
                    if deliv and deliv.get('dispatch_scope') == 'roundIntentStores':
                        return 200, self._n_submit_round_store_delivery(db, s, task, body)
                    if not deliv or task['status'] not in ('待下发', '待处理'):
                        fail('当前任务不处于待下发状态', 'INVALID_TASK_STATE', 409)
                    if deliv.get('missing_required'):
                        fail('本轮必填下发字段缺失，阻断发送并保持待下发：' + '、'.join(deliv['missing_required']), 'DELIVERY_FIELD_MISSING', 422)
                    targets = body.get('targets') or [dict(
                        type=deliv['target_type'],
                        id=deliv['target_id'] or ('t2' if tid == 't1' else 't1'),
                        store_code=deliv['resolved_fields'].get('意向门店') or task['imported_snapshot'].get('dealer', 'A0906'),
                    )]
                    if deliv.get('delivery_mode') == 'oneToMany' and len(targets) < 2:
                        fail('1 发多模式至少需要选择两个不重复的接收目标（AC-255）', 'ONE_TO_MANY_MIN_TARGETS', 422)
                    deliv['targets'] = targets
                    stamp = now()
                    if deliv.get('audit_enabled'):
                        # 开启审核：创建待审核申请，记录拟发送内容快照，不产生下发流水 (FUNC-078, AC-547)
                        rev_id = f'DREV-{task["id"]}-{task["round_id"]}'
                        rev = dict(
                            id=rev_id,
                            task_id=task['id'],
                            round_id=task['round_id'],
                            lead_code=task['lead_code'],
                            template_id=task['bound_versions']['delivery_template_id'],
                            template_version=task['bound_versions']['delivery_template_version'],
                            delivery_type=deliv['delivery_type'],
                            type_label=deliv['type_label'],
                            targets=deepcopy(targets),
                            proposed_fields=deepcopy(deliv['resolved_fields']),
                            status='pending',
                            submitted_by=s['user_id'],
                            submitted_at=stamp,
                        )
                        self._n_put(db, tid, 'delivery_review', rev)
                        task['status'] = '待下发审核'
                        deliv['review_id'] = rev_id
                        deliv['review_status'] = 'pending'
                        task['revision'] += 1
                        task['updated_at'] = stamp
                        self._n_put(db, tid, 'nurture_task', task)
                        return 200, dict(task=task, review=rev, sent=False)

                    records = self._n_execute_delivery_send(db, s, task, targets, deliv['resolved_fields'], submitted_by=s['user_id'])
                    return 200, dict(task=task, delivery_records=records, sent=True)

        fail('培育任务或下发接口不存在', 'NOT_FOUND', 404)

    def _n_accept_predictive_result(self,db,s,task,body):
        round_id=text(body.get('round_id',''),'原轮次',80)
        if round_id!=task['round_id'] or task['channel']!='预外呼':
            return dict(task=task,ignored=True)
        call_id=text(body.get('call_id',''),'原通话 ID',160)
        kind=body.get('kind','predictive')
        event=dict(kind=kind,round_id=round_id,call_id=call_id)
        if kind=='predictive':
            keys=[key for key in ('ivrId','ivrName','voiceNavigation') if key in body]
            if not keys or any(body[key] is not None and type(body[key]) not in (int,str) for key in keys):
                fail('回调需提供可核对的导航字段','PREDICTIVE_NAV_REQUIRED',422)
            nav={key:body[key].strip() if isinstance(body[key],str) else body[key] for key in keys}
            def useful(value):
                return bool(value.strip()) if isinstance(value,str) else type(value) is int and value>0
            official='ivrId' in nav or 'ivrName' in nav
            ivr_id=str(nav.get('ivrId') or '')
            has_route=(useful(nav.get('ivrId')) and not re.fullmatch(r'0+',ivr_id)) or useful(nav.get('ivrName'))
            event.update(callback_id=text(body.get('callback_id',''),'回调标识',160),
                navigation=nav,transferred=bool(has_route if official else useful(nav.get('voiceNavigation'))))
        elif kind=='ai':
            parent=text(body.get('predictive_call_id',''),'关联预外呼通话 ID',160)
            if body.get('final') is not True or parent==call_id:
                fail('AI 结果须为最终结果并关联原预外呼通话','AI_RESULT_NOT_LINKED',422)
            facts={}
            if body.get('ai_call_status') is not None:
                facts['ai.callStatus']=text(body['ai_call_status'],'AI 通话状态',60)
            if body.get('duration_seconds') is not None:
                facts['ai.duration']=integer(body['duration_seconds'],'AI 通话秒数',0,86400)
            if body.get('tags') is not None:
                if not isinstance(body['tags'],list) or any(not isinstance(tag,str) for tag in body['tags']):
                    fail('AI 标签必须是文本数组','INVALID_AI_TAGS',422)
                facts['ai.tag']=body['tags']
            if body.get('supplier_id') is not None:
                facts['ai.supplier']=text(body['supplier_id'],'供应商标识',100)
            for incoming, field in self._AI_RESULT_KEYS.items():
                if body.get(incoming) is not None:
                    facts[field]=text(body[incoming],incoming,100)
            event.update(predictive_call_id=parent,facts=facts)
        else:
            fail('不支持的回调类型','INVALID_CALLBACK_KIND',422)
        entries=task.setdefault('predictive_results',[])
        prior=next((r for r in entries if r['kind']==kind and r['round_id']==round_id and r['call_id']==call_id),None)
        if prior:
            if {k:v for k,v in prior.items() if k!='received_at'}!=event:
                fail('同一通话收到不同结果，保留已有回调待核对','CALLBACK_CONFLICT',409)
            return dict(task=task,duplicate=True)
        handoff=task.get('predictive_handoff') or {}
        if task.get('status') in ('已结束','已下发','待下发','下发待确认','下发待核对','待下发审核') or (
                handoff.get('round_id')==round_id and handoff.get('settled')):
            return dict(task=task,ignored=True)
        event['received_at']=now()
        entries.append(event)
        if kind=='predictive':
            for call in task.get('calls',[]):
                if call['call_id']==call_id and call['round_id']==round_id and call['call_mode']=='预外呼':
                    call['transferred_to_ai']=event['transferred']
        self._n_reconcile_predictive_result(db,s,task)
        task.update(revision=task['revision']+1,updated_at=now())
        self._n_put(db,s['tenant_id'],'nurture_task',task)
        return dict(task=task,duplicate=False)

    def _n_reconcile_predictive_result(self,db,s,task):
        rid=task['round_id']
        current=task.get('predictive_handoff') or {}
        if current.get('round_id')==rid and current.get('settled'):
            return
        entries=[row for row in task.get('predictive_results',[]) if row['round_id']==rid]
        visit=next((row for row in reversed(task.get('followups',[])) if row['round_id']==rid),None)
        predictions=[row for row in entries if row['kind']=='predictive']
        if visit and visit.get('call_id'):
            predictions=[row for row in predictions if row['call_id']==visit['call_id']]
        handoff=dict(round_id=rid,planned_channel='预外呼',transferred=None)
        task['predictive_handoff']=handoff
        def hold(stage,reason):
            handoff['stage']=stage
            task.update(status='待处理',pending_reason=reason)
        if len(predictions)!=1:
            hold('awaitCallback' if not predictions else 'callbackConflict','等待原轮唯一可核对的预外呼回调。')
            return
        predicted=predictions[0]
        handoff.update(transferred=predicted['transferred'],predictive_call_id=predicted['call_id'],
            actual_channel='AI 外呼' if predicted['transferred'] else '预外呼')
        if not predicted['transferred']:
            handoff['stage']='manual'
            if visit:
                self._n_advance_after_round(db,s,task,'human',visit['values'])
                handoff['settled']=True
            return
        channels=task.get('bound_versions',{}).get('delivery_channels_snapshot')
        if not isinstance(channels,dict):
            hold('templateUnavailable','原绑定下发模板暂不可用，待核对。')
            return
        if not any(c.get('ai',{}).get('criteria') for c in channels.values() if isinstance(c,dict)):
            hold('admin','原绑定版本未配置 AI 外呼下发条件，待管理员判断。')
            return
        ai=[row for row in entries if row['kind']=='ai' and row['predictive_call_id']==predicted['call_id']]
        if len(ai)!=1:
            hold('awaitAi' if not ai else 'aiConflict','等待同轮、同通话关联的唯一 AI 最终结果。')
            return
        handoff.update(stage='aiReady',ai_call_id=ai[0]['call_id'])
        self._n_advance_after_round(db,s,task,'ai',ai[0]['facts'])
        handoff['settled']=True

    @staticmethod
    def _n_store_codes(value):
        if value is None or value == '':
            return []
        values = [value] if isinstance(value, str) else value
        if not isinstance(values, list) or len(values) > 100 or any(
                not isinstance(code,str) or not code or len(code) > 64 or code != code.strip() for code in values):
            return None
        return list(dict.fromkeys(values))

    def _n_store_field(self, db, tid, task):
        sub = self._n_get(db, tid, 'subcategory', task['category_id'], required=False) or {}
        return next((f for f in sub.get('followup_fields', []) if f.get('key') == 'intentStore'), {})

    def _n_store_choices(self, db, tid, task):
        spec = self._n_store_field(db, tid, task)
        catalog = self._n_get(db, tid, 'foundation_dict', 'NEV_TEST_DRIVE_DEALER', required=False) or {}
        names = {row['code']:row['name'] for row in catalog.get('items', [])
                 if row.get('status') == '启用' and row.get('code')}
        return {value:names.get(value,value) for value in spec.get('options', [])
                if isinstance(value,str) and value} if spec else {}

    def _n_round_store_targets(self, db, s, task, codes):
        tid = s['tenant_id']
        delivery = task['delivery']
        if codes is None:
            return [], '本轮门店编码格式无效。'
        if not codes:
            return [], '本轮未选意向门店。'
        spec=self._n_store_field(db,tid,task)
        if len(codes)>1 and spec.get('type',spec.get('kind'))!='multiselect':
            return [], '当前分类意向门店为单选，只能确认一家。'
        choices = self._n_store_choices(db, tid, task)
        unknown = [code for code in codes if code not in choices]
        if unknown:
            return [], '本轮门店编码无法确认：' + '、'.join(unknown)
        if any(x.get('lead_code') not in (None,'',task.get('lead_code')) for x in task.get('associated_leads', [])):
            return [], '多条原生线索的逐门店归属无法确认，保留原事项。'
        if delivery['target_type'] == 'externalSystem':
            application_id = delivery.get('application_id') or delivery.get('target_id')
            dep = self._n_get(db, tid, 'external_dependency', application_id, required=False) if application_id else None
            if (not dep or not dep.get('enabled') or dep.get('category') != 'delivery' or
                    tid not in dep.get('tenant_ids', []) or task.get('brand_id') not in dep.get('brand_ids', [])):
                return [], '原绑定下发应用不可用，未提交。'
            return [dict(type='externalSystem',id=application_id,store_codes=codes)], ''
        sender = self._resource_raw(db,'tenants',tid) or {}
        brand = sender.get('brand_id')
        if not brand:
            return [], '发送租户缺少可核定的品牌归属。'
        tenants = [load(r['data']) for r in db.execute("SELECT data FROM platform_resources WHERE kind='tenants'")]
        peers = [t for t in tenants if t['id'] != tid and t.get('enabled') and t.get('brand_id') == brand
                 and t.get('accepts_nurture_delivery')]
        if sender.get('type') == 'dealer':
            hqs = [p for p in peers if p.get('type') == 'brand']
            if len(hqs) != 1:
                return [], '同品牌可接收总部无法唯一匹配。'
            return [dict(type='internalTenant',id=hqs[0]['id'],store_codes=codes)], ''
        if sender.get('type') != 'brand':
            return [], '发送租户组织类型无法核对。'
        targets = []
        for code in codes:
            found = [p for p in peers if p.get('type') == 'dealer' and p.get('store_code') == code]
            if len(found) != 1:
                return [], f'门店 {code} 无法唯一匹配有资格的同品牌接收租户。'
            targets.append(dict(type='internalTenant',id=found[0]['id'],store_code=code,store_codes=[code]))
        return targets, ''

    def _n_submit_round_store_delivery(self, db, s, task, body):
        if s['role'] not in ('SUPER','ADMIN') and task.get('owner_user_id') != s['user_id']:
            fail('只能办理分给自己的培育任务', 'FORBIDDEN', 403)
        tid, delivery = s['tenant_id'], task['delivery']
        if body.get('round_id', task['round_id']) != task['round_id']:
            fail('原轮已变化，请刷新后重试','INVALID_TASK_STATE',409)
        if delivery.get('round_id') != task['round_id']:
            fail('下发事项不属于原轮次', 'INVALID_TASK_STATE', 409)
        if delivery.get('record_ids'):
            records = [self._n_get(db,tid,'delivery_record',rid) for rid in delivery['record_ids']]
            return dict(task=task,delivery_records=records,sent=True,duplicate=True)
        if task.get('status') == '待下发审核' and delivery.get('review_id'):
            return dict(task=task,review=self._n_get(db,tid,'delivery_review',delivery['review_id']),sent=False,duplicate=True)
        if task['status'] not in ('待下发','下发待确认','下发待核对'):
            fail('当前任务不可办理下发', 'INVALID_TASK_STATE', 409)
        if not task.get('owner_agent_id'):
            fail('先在待分配中指派办理坐席', 'DELIVERY_OWNER_REQUIRED', 409)
        if 'revision' in body:
            require_revision(task,body)
        if 'targets' in body:
            fail('按本轮门店和已绑定模板确定接收目标', 'INVALID_DELIVERY_TARGET', 422)
        codes = self._n_store_codes(body.get('store_codes',delivery.get('store_codes')))
        targets, reason = self._n_round_store_targets(db,s,task,codes)
        if reason:
            fail(reason,'DELIVERY_STORE_INVALID',422)
        if task['status']=='待下发' and codes!=delivery.get('store_codes'):
            fail('已确认门店发生变化，请刷新原轮后办理','DELIVERY_PAYLOAD_CHANGED',409)
        snapshot = task['bound_versions']['delivery_channels_snapshot'][delivery['delivery_type']]
        values = {**delivery['round_values'],'intentStore': codes if len(codes)>1 else codes[0]}
        fields, missing = self._n_resolve_delivery_fields(task,delivery['channel_kind'],
                snapshot.get(delivery['channel_kind'],{}).get('delivery_fields',[]),values)
        if missing:
            fail('下发必填字段缺失：'+'、'.join(missing),'DELIVERY_FIELD_MISSING',422)
        delivery.update(store_codes=codes,targets=targets,resolved_fields=fields,missing_required=[])
        if not delivery['audit_enabled']:
            records = self._n_execute_delivery_send(db,s,task,targets,fields,submitted_by=s['user_id'])
            return dict(task=task,sent=True,delivery_records=records)
        rev_id = f'DREV-{task["id"]}-{task["round_id"]}'
        rev = dict(id=rev_id,task_id=task['id'],round_id=task['round_id'],
            lead_code=task['lead_code'],template_id=task['bound_versions']['delivery_template_id'],
            template_version=task['bound_versions']['delivery_template_version'],
            delivery_type=delivery['delivery_type'],type_label=delivery['type_label'],
            targets=deepcopy(targets),proposed_fields=deepcopy(fields),store_codes=codes,
            status='pending',submitted_at=now(),submitted_by=s['user_id'])
        self._n_put(db,tid,'delivery_review',rev)
        delivery.update(review_id=rev_id,review_status='pending')
        task.update(status='待下发审核',revision=task['revision']+1,updated_at=now())
        self._n_put(db,tid,'nurture_task',task)
        return dict(task=task,review=rev,sent=False)

    def _n_enter_round_store_delivery(self, db, s, task, delivery, round_values):
        codes = self._n_store_codes(round_values.get('intentStore'))
        delivery.update(round_id=task['round_id'],entered_at=now(),store_codes=codes or [],
                        round_values=deepcopy(round_values))
        targets, reason = self._n_round_store_targets(db,s,task,codes)
        task.pop('pending_reason',None)
        if reason:
            task.update(status='下发待确认' if codes == [] else '下发待核对',pending_reason=reason)
            return
        delivery['targets'] = targets
        if delivery.get('missing_required'):
            task.update(status='下发待核对',pending_reason='下发必填字段缺失：'+'、'.join(delivery['missing_required']))
            return
        if delivery['audit_enabled']:
            task['status']='待下发'
        else:
            self._n_execute_delivery_send(db,s,task,targets,delivery['resolved_fields'])

    def _n_advance_after_round(self, db, s, task, channel_kind, round_values):
        """每轮完成后先判绑定下发模板；未命中且无缺口再判直属后续策略组 (FUNC-017, FUNC-043, AC-108, AC-544)。"""
        d_eval = self._n_eval_delivery_template(task, channel_kind, round_values)
        if d_eval.get('pending'):
            task['status'] = '待处理'
            task['pending_reason'] = '本轮缺少影响下发判断的事实；不发送、不续培。'
            return
        if d_eval.get('matched'):
            task['delivery'] = d_eval
            if d_eval.get('dispatch_scope') == 'roundIntentStores':
                self._n_enter_round_store_delivery(db,s,task,d_eval,round_values)
                return
            if d_eval.get('missing_required'):
                # AC-544: 必填字段缺失时阻断发送，自动下发停在待处理，手工确认停在待下发
                task['status'] = '待处理' if not d_eval.get('audit_enabled') and d_eval.get('target_type') == 'externalSystem' else '待下发'
                task['pending_reason'] = '下发必填字段缺失：' + '、'.join(d_eval['missing_required'])
                return
            if not d_eval.get('audit_enabled') and d_eval.get('target_type') == 'externalSystem':
                targets = [dict(type='externalSystem', id=d_eval.get('target_id') or 'dep_delivery_1')]
                d_eval['targets'] = targets
                self._n_execute_delivery_send(db, s, task, targets, d_eval['resolved_fields'])
                return
            task['status'] = '待下发'
            return

        # 未命中下发：查找当前完成策略节点的直属子策略组 (AC-108, AC-248)
        rules_snap = task.get('bound_versions', {}).get('nurture_rules_snapshot', [])
        curr_node = self._n_find_node(rules_snap, task.get('current_node_id'))
        children = curr_node.get('children', []) if curr_node else []
        if not children:
            task['status'] = '已结束'
            task['end_reason'] = '完成策略叶子节点且未命中下发，正常结案'
            return

        facts = {f'round.{k}': v for k, v in round_values.items()}
        facts['round.result'] = round_values.get('visitResult') or round_values.get('result', '')
        facts['round.callStatus'] = round_values.get('contactStatus') or round_values.get('callStatus', '')
        facts['round.intentLevel'] = round_values.get('intentLevel', '')
        outcome, next_node, msg = self._n_eval_strategy_group(children, facts)
        if outcome == 'missing':
            task['status'] = '待处理'
            task['pending_reason'] = msg
            return
        if outcome == 'unmatched' or not next_node:
            task['status'] = '已结束'
            task['end_reason'] = '直属后续策略组均未命中且无兜底，正常结案'
            return

        next_action = next_node['actions'][0] if next_node.get('actions') else '结束培育'
        if next_action == '结束培育':
            task['status'] = '已结束'
            task['end_reason'] = '命中结束培育节点'
            return
        if next_action == '转冷线索':
            self._n_schedule_cold_transfer(db,s,task,next_node)
            return

        task['round_number'] += 1
        task['round_id'] = f'R{task["round_number"]}'
        task['current_node_id'] = next_node['id']
        task['current_node_name'] = next_node.get('name', '')
        task['channel'] = next_action
        predictive_target=self._n_predictive_target(db,s,task['category_id'],next_node) if next_action=='预外呼' else None
        task['strategy_path'].append(dict(
            predictive_task_id=predictive_target,
            round=task['round_number'],
            node_id=next_node['id'],
            node_name=next_node.get('name', ''),
            fallback=bool(next_node.get('fallback')),
            action=next_action,
            reason=msg,
        ))
        if next_action == '企微培育':
            task.setdefault('wecom_round_events',[]).append(dict(round_id=task['round_id'],kind='enter',at=now()))
            task['wecom'] = dict(
                visit_id=f'WC-{task["id"]}-{task["round_id"]}',
                friend_status='unverified',
                push_status='not_pushed',
                first_pushed_at=None,
                last_progress_at=None,
                overdue_alerted=False,
                callbacks=[],
            )
            task['status'] = '企微待核验好友' if task.get('owner_agent_id') else '企微待指定'
        elif next_action == '人工外呼':
            task['status'] = '待跟进' if task.get('owner_agent_id') else '待分配'
        elif next_action == '预外呼':
            if next_node.get('predictive_task_id') and not predictive_target:
                task.update(status='待处理',pending_reason='规则配置的预外呼任务不可用，需管理员核对。')
            else:
                task['status'] = '待预外呼'
        elif next_action == 'AI 外呼':
            task['status'] = '待AI外呼'

    def _n_schedule_cold_transfer(self,db,s,task,node):
        rule_id = node.get('cold_rule_id') or node.get('coldRuleId')
        days = node.get('cold_window_days', node.get('coldWindowDays'))
        rule = self._n_get(db, s['tenant_id'], 'assignment-rules', rule_id, required=False) if isinstance(rule_id,str) and rule_id else None
        task['status'] = '待处理'
        if not rule or rule.get('status')!='enabled' or type(days) is not int or not 0 <= days <= 365:
            task['pending_reason'] = '未配置有效的冷线索分配规则或触发间隔；保留原轮。'
            return
        due = (datetime.now(TZ) + timedelta(days=days)).isoformat()
        task['cold_transfer'] = dict(status='scheduled',round_id=task['round_id'],rule_id=rule['id'],
            rule_version=rule['version'],due_at=due)
        task['pending_reason'] = '冷线索等待进入下一轮培育。'

    def _n_commit_cold_transfer(self,db,s,task):
        transfer=task.get('cold_transfer') or {}
        if transfer.get('status')=='complete':
            return dict(task=task,duplicate=True)
        if transfer.get('status')!='scheduled' or task.get('status')!='待处理' or transfer.get('round_id')!=task.get('round_id'):
            fail('没有可处理的原轮冷线索计划','COLD_TRANSFER_UNAVAILABLE',409)
        if datetime.now(TZ) < datetime.fromisoformat(transfer['due_at']):
            return dict(task=task,waiting=True)
        tid=s['tenant_id']
        rule=self._n_get(db,tid,'assignment-rules',transfer['rule_id'],required=False)
        if not rule or rule.get('status')!='enabled' or rule.get('version')!=transfer['rule_version']:
            fail('原绑定冷线索规则已变化，保留原轮待核对','COLD_RULE_CHANGED',409)
        values={**(task.get('imported_snapshot') or {}),'lead_code':task['lead_code'],
            'name':task['name'],'phone':task['phone']}
        result=self._n_intake_single(db,s,dict(source_app_id='COLD-NURTURE',
            request_id=digest(task['id']+':'+task['round_id']),assignment_rule_id=rule['id'],values=values),
            skip_task_id=task['id'])
        destination=result.get('task')
        if not destination and result.get('duplicate') and result.get('receipt',{}).get('task_id'):
            destination=self._n_get(db,tid,'nurture_task',result['receipt']['task_id'],required=False)
        if not destination or destination['id']==task['id'] or destination.get('status')=='已结束':
            task['pending_reason']='冷线索未形成可接续任务，保留原轮核对。'
            self._n_put(db,tid,'nurture_task',task)
            return dict(task=task,waiting=True)
        transfer.update(status='complete',target_task_id=destination['id'],completed_at=now())
        task.update(status='已结束',end_reason='冷线索已接续至目标任务',pending_reason='',updated_at=now(),
            revision=task['revision']+1)
        self._n_put(db,tid,'nurture_task',task)
        return dict(task=task,target_task_id=destination['id'],duplicate=False)

    def _n_execute_delivery_send(self, db, s, task, targets, resolved_fields, *, submitted_by=None):
        """执行内部租户移交或外部系统下发，支持 1 发 1 原生线索与 1 发多派生线索编码 (FUNC-044, FUNC-048, AC-246, AC-546)。"""
        tid = s['tenant_id']
        stamp = now()
        records = []
        for idx, tgt in enumerate(targets):
            round_stores = (task.get('delivery') or {}).get('dispatch_scope') == 'roundIntentStores'
            is_native = idx == 0 or round_stores
            local_code = task['lead_code'] if is_native else f'{task["lead_code"]}-DRV-{idx}'
            source_code = task['lead_code'] if is_native else None
            rec_id = (f'DL-{digest(tid + chr(0) + task["id"] + chr(0) + task["round_id"])[:24]}-{idx+1}'
                      if round_stores else f'DL-{task["id"]}-{task["round_id"]}-{idx + 1}')
            rec = dict(
                id=rec_id,
                request_id=f'REQ-{rec_id}',
                sender_tenant_id=tid,
                submitted_by=submitted_by,
                task_id=task['id'],
                round_id=task['round_id'],
                batch_id=task.get('batch_id', ''),
                customer_name=task['name'],
                phone=task['phone'],
                lead_kind='native' if is_native else 'derived',
                lead_code=local_code,
                source_lead_code=source_code,
                template_id=task['bound_versions']['delivery_template_id'],
                template_version=task['bound_versions']['delivery_template_version'],
                target_type=tgt.get('type', 'internalTenant'),
                target_id=tgt.get('id', ''),
                store_code=tgt.get('store_code', ''),
                **({'store_codes':deepcopy(tgt['store_codes'])} if 'store_codes' in tgt else {}),
                fields=deepcopy(resolved_fields),
                status='awaitingReceipt',
                attempt=1,
                receipt_id=None,
                history=[dict(attempt=1, status='awaitingReceipt', at=stamp)],
                sent_at=stamp,
            )
            self._n_put(db, tid, 'delivery_record', rec)
            records.append(rec)
        task['status'] = '已结束'
        task['end_reason'] = '已下发'
        task.setdefault('delivery', {})['status'] = '已下发'
        task['delivery']['sent_at'] = stamp
        task['delivery']['record_ids'] = [r['id'] for r in records]
        task['revision'] += 1
        task['updated_at'] = stamp
        self._n_put(db, tid, 'nurture_task', task)
        return records

    def _n_task_detail_view(self, db, s, task):
        """工作台四个客户辅助信息页签：线索详情、同线索回访记录、AI 客户画像、实时预评级与推荐话术 (FUNC-153~156, FUNC-173)。"""
        tid = s['tenant_id']
        # 1. 原始导入字段快照（空值显示“未提供”，不被回访或AI覆盖，FUNC-153）
        snap = task.get('imported_snapshot', {})
        import_fields_display = {k: (v if _non_empty(v) else '未提供') for k, v in snap.items()}

        # 2. 同线索强身份（租户、分类、来源应用、原线索编码）分组回访记录，不按手机号跨业务拼接 (FUNC-154, AC-441)
        all_tasks = self._n_rows(db, tid, 'nurture_task')
        if s['role'] in ('AGENT','OPERATOR'):
            all_tasks = nurture_reports.scope(all_tasks,s['user_id'])
        same_lead_tasks = [
            t for t in all_tasks
            if t.get('category_id') == task.get('category_id')
            and t.get('source_app_id') == task.get('source_app_id')
            and t.get('lead_code') == task.get('lead_code')
        ]
        grouped_followups = [
            dict(task_id=t['id'], status=t['status'], followups=list(reversed(t.get('followups', []))))
            for t in same_lead_tasks
        ]

        # 3. AI 客户画像标签（按同线索有权任务归组，只读展示，FUNC-155）
        ai_profile = [
            dict(task_id=t['id'], tags=t.get('ai_tags', []))
            for t in same_lead_tasks
        ]

        # 4. 实时预评级与优秀话术查询（按当前任务二级分类关联解析，FUNC-156, FUNC-173, AC-514）
        subcat = self._n_get(db, tid, 'subcategory', task['category_id'], required=False) or {}
        scene_apps = subcat.get('scene_apps', {})
        pre_app = self._n_get(db, tid, 'external_dependency', scene_apps.get('pre_rating_app_id', ''), required=False)
        scr_app = self._n_get(db, tid, 'external_dependency', scene_apps.get('script_app_id', ''), required=False)
        pre_rating_tab = dict(
            status='success' if pre_app and pre_app.get('enabled') else 'unconfigured',
            app_name=pre_app['name'] if pre_app else '未配置预评分应用',
            score=78 if pre_app else None,
            grade='A' if pre_app else None,
            updated_at=now(),
            note='页签实时查询仅展示，不改变策略运行期判定或人工评级（AC-451）',
        )
        recommended_scripts = dict(
            status='success' if scr_app and scr_app.get('enabled') else 'unconfigured',
            source=scr_app['name'] if scr_app else '未关联优秀话术应用',
            category_name=task.get('category_name', ''),
            items=[
                dict(title='首轮破冰与车型亮点', content=f'您好，看到您关注了我们东风日产 {snap.get("series") or "N6"}，本周末店里有专场试驾礼遇。'),
                dict(title='价格异议处理话术', content='到店后我们可以结合您的置换或分期需求定制最优落地金融方案。'),
            ] if scr_app and scr_app.get('enabled') else [],
        )
        return dict(
            task=task,
            auxiliary_tabs=dict(
                lead_details=import_fields_display,
                followup_history=grouped_followups,
                ai_profile=ai_profile,
                pre_rating=pre_rating_tab,
                recommended_scripts=recommended_scripts,
            ),
        )

    # =========================================================================
    # 11. 外部依赖、智能体关联、自定义智能体与线索智能评级规则 (FUNC-036, FUNC-064, FUNC-150)
    # =========================================================================
    def _n_direct_agent_config(self, body, previous=None):
        previous=previous or {}
        app=text(body.get('app_id',previous.get('app_id','')),'应用 ID',120)
        workspace=text(body.get('workspace_id',previous.get('workspace_id','')),'业务空间 ID',120,required=False)
        key=text(body.get('api_key',''),'API Key',300,required=False)
        retain=previous.get('mode')=='direct' and previous.get('credential_configured') and previous.get('app_id')==app
        if not key and not retain:
            fail('首次配置或更换应用 ID 时须填写 API Key','AGENT_KEY_REQUIRED',422)
        return dict(mode='direct',app_id=app,workspace_id=workspace,credential_configured=True,
            interface_key='',interface_name='阿里百炼应用')

    @staticmethod
    def _n_agent_uses_direct(body,previous=None):
        return any(k in body for k in ('api_key','workspace_id','app_id')) or (
            previous is not None and previous.get('mode')=='direct' and 'interface_key' not in body)

    @staticmethod
    def _n_agent_ready(binding):
        return bool(binding and binding.get('enabled',True) and
            (binding.get('credential_configured') if binding.get('mode')=='direct' else binding.get('interface_key')))

    def _n_handle_agents_and_deps(self, db, method, sub, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        head = sub[0]

        if head == 'external-dependencies':
            deps = self._n_rows(db, tid, 'external_dependency')
            if len(sub) == 1 and method == 'GET':
                cat = params.get('category', '')
                if cat:
                    deps = [d for d in deps if d.get('category') == cat]
                return 200, dict(items=deps, total=len(deps))
            if role not in ('SUPER', 'ADMIN'):
                fail('仅管理员可维护外部依赖登记', 'FORBIDDEN', 403)
            if len(sub) == 1 and method == 'POST':
                name = text(body.get('name', ''), '外部依赖名称', 80)
                cat = text(body.get('category', 'bailian'), '依赖类别', 40)
                ikey = text(body.get('interface_key', ident('KEY').upper()[:16]), '接口引用Key', 60)
                obj = dict(
                    id=body.get('id') or ident('dep'),
                    name=name,
                    category=cat,
                    app_id=text(body.get('app_id', ''), '应用标识', 80, required=False),
                    interface_key=ikey,
                    brand_ids=body.get('brand_ids') or ['BRAND-NISSAN'],
                    tenant_ids=body.get('tenant_ids') or [tid],
                    enabled=True,
                    remarks=text(body.get('remarks', ''), '备注', 300, required=False),
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                )
                self._n_put(db, tid, 'external_dependency', obj)
                return 201, obj
            if len(sub) == 2 and method == 'DELETE':
                self._n_delete(db, tid, 'external_dependency', sub[1])
                return 200, dict(ok=True)

        if head == 'agent-bindings':
            bindings = self._n_rows(db, tid, 'agent_binding')
            deps = {d['interface_key']: d for d in self._n_rows(db, tid, 'external_dependency')}
            if len(sub) == 1 and method == 'GET':
                for b in bindings:
                    dep = deps.get(b.get('interface_key'))
                    b['interface_available'] = self._n_agent_ready(b) if b.get('mode')=='direct' else bool(dep and tid in dep.get('tenant_ids', []))
                sf = next((b for b in bindings if b['type'] == 'smartFill'), None)
                ca = next((b for b in bindings if b['type'] == 'callAnalysis'), None)
                conflict = bool(sf and ca and sf.get('app_id') and sf.get('app_id') == ca.get('app_id'))
                return 200, dict(items=bindings, total=len(bindings), app_id_conflict=conflict)
            if role not in ('SUPER', 'ADMIN'):
                fail('仅管理员可维护智能体关联', 'FORBIDDEN', 403)
            if len(sub) == 2 and method == 'PUT':
                btype = sub[1]
                bobj = self._n_get(db, tid, 'agent_binding', btype)
                if self._n_agent_uses_direct(body,bobj):
                    cfg=self._n_direct_agent_config(body,bobj)
                    if 'revision' in body:
                        require_revision(bobj,body)
                    other_type={'smartFill':'callAnalysis','callAnalysis':'smartFill'}.get(btype)
                    other=next((row for row in bindings if row.get('type')==other_type),None)
                    if other and cfg['app_id']==other.get('app_id'):
                        fail('智能填单与通话分析不能使用同一个应用 ID','APPID_CONFLICT',409)
                    bobj.update(cfg)
                else:
                    ikey = text(body.get('interface_key', ''), '阿里百炼接口Key', 60, required=False)
                    bobj.pop('mode',None); bobj.pop('credential_configured',None); bobj.pop('workspace_id',None)
                    if ikey:
                        dep = deps.get(ikey)
                        if not dep or dep.get('category') != 'bailian' or tid not in dep.get('tenant_ids', []):
                            fail('所选阿里百炼接口不存在或不在当前租户可用范围内（AC-377~378）', 'INTERFACE_UNAVAILABLE', 422)
                        bobj['interface_key'] = ikey
                        bobj['interface_name'] = dep['name']
                        bobj['app_id'] = dep.get('app_id', '')
                    else:
                        bobj['interface_key'] = ''
                        bobj['interface_name'] = '未关联'
                        bobj['app_id'] = ''
                if 'name' in body:
                    bobj['name'] = text(body['name'], '智能体名称', 60)
                if 'remarks' in body:
                    bobj['remarks'] = text(body['remarks'] or '', '备注', 300, required=False)
                if 'tenant_ids' in body and isinstance(body['tenant_ids'], list):
                    bobj['tenant_ids'] = body['tenant_ids']
                bobj['revision'] += 1
                bobj['updated_at'] = now()
                self._n_put(db, tid, 'agent_binding', bobj)
                return 200, bobj

        if head == 'custom-agents':
            customs = self._n_rows(db, tid, 'custom_agent')
            deps = {d['interface_key']: d for d in self._n_rows(db, tid, 'external_dependency') if d.get('category') == 'bailian'}
            if len(sub) == 1 and method == 'GET':
                return 200, dict(items=customs, total=len(customs))
            if role not in ('SUPER', 'ADMIN'):
                fail('仅管理员可登记自定义智能体', 'FORBIDDEN', 403)
            if len(sub) == 1 and method == 'POST':
                name = text(body.get('name', ''), '自定义智能体名称', 60)
                if self._n_agent_uses_direct(body):
                    agent_config=self._n_direct_agent_config(body)
                else:
                    ikey = text(body.get('interface_key', ''), '阿里百炼接口Key', 60)
                    dep = deps.get(ikey)
                    if not dep:
                        fail('请选择已登记的可用阿里百炼接口', 'INTERFACE_UNAVAILABLE', 422)
                    agent_config=dict(interface_key=ikey,interface_name=dep['name'])
                obj = dict(
                    id=ident('cagent'),
                    name=name,
                    **agent_config,
                    brand_ids=body.get('brand_ids') or ['BRAND-NISSAN'],
                    tenant_ids=body.get('tenant_ids') or [tid],
                    remarks=text(body.get('remarks', ''), '备注', 300, required=False),
                    editable=True,
                    participates_in_business=False,
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                )
                self._n_put(db, tid, 'custom_agent', obj)
                return 201, obj
            if len(sub) == 2 and method == 'PUT':
                obj = self._n_get(db, tid, 'custom_agent', sub[1])
                if 'name' in body:
                    obj['name'] = text(body['name'], '自定义智能体名称', 60)
                if self._n_agent_uses_direct(body,obj):
                    if 'revision' in body:
                        require_revision(obj,body)
                    obj.update(self._n_direct_agent_config(body,obj))
                elif 'interface_key' in body:
                    obj.pop('mode',None); obj.pop('credential_configured',None); obj.pop('workspace_id',None)
                    dep = deps.get(body['interface_key'])
                    if not dep:
                        fail('请选择已登记的可用阿里百炼接口', 'INTERFACE_UNAVAILABLE', 422)
                    obj['interface_key'] = dep['interface_key']
                    obj['interface_name'] = dep['name']
                if 'remarks' in body:
                    obj['remarks'] = text(body['remarks'] or '', '备注', 300, required=False)
                obj['revision'] += 1
                obj['updated_at'] = now()
                self._n_put(db, tid, 'custom_agent', obj)
                return 200, obj

        if head == 'lead-rating-rules':
            cfg = self._n_get(db, tid, 'lead_rating_config', 'default')
            if method == 'GET':
                return 200, cfg
            if method == 'PUT':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅管理员可维护线索智能评级规则', 'FORBIDDEN', 403)
                scene_ids = body.get('scene_ids', cfg['scene_ids'])
                if not isinstance(scene_ids, list) or not scene_ids or any(x not in ('highIntent', 'lost') for x in scene_ids):
                    fail('请从高意向线索下发、战败线索中至少选择一个关联场景（AC-430）')
                cat_ids = body.get('category_ids', cfg['category_ids'])
                if not isinstance(cat_ids, list) or not cat_ids:
                    fail('请至少选择一个已启用的适用二级分类（AC-506）')
                rows = body.get('rows', cfg['rows'])
                for r in rows:
                    if r.get('id') in scene_ids and not r.get('fallback'):
                        fail('关联场景的未命中默认评级必须明确选择（AC-433）')
                cfg.update(
                    enabled=boolean(body.get('enabled', cfg['enabled']), '启用状态'),
                    scene_ids=scene_ids,
                    category_ids=cat_ids,
                    rows=deepcopy(rows),
                    revision=cfg['revision'] + 1,
                    updated_at=now(),
                )
                self._n_put(db, tid, 'lead_rating_config', cfg)
                return 200, cfg

        fail('智能体或外部依赖接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 12. AI 业务场景、AI 外呼任务三页签、AI 黑名单与天网批次对账报表
    # =========================================================================
    def _n_handle_ai_and_reports(self, db, method, sub, body, params, s):
        tid = s['tenant_id']
        head = sub[0]
        if head == 'ai-scenes':
            scenes = self._n_rows(db, tid, 'ai_scene')
            if len(sub) == 1 and method == 'GET':
                return 200, dict(items=scenes, total=len(scenes))
            if len(sub) == 1 and method == 'POST':
                require_operator(s)
                cid = text(body.get('category_id', 'sub_nurture'), '二级业务分类', 60)
                subcat = self._n_get(db, tid, 'subcategory', cid)
                task_id = text(body.get('ai_task_id', f'AI-TASK-{len(scenes) + 1:03d}'), '关联AI任务ID', 60)
                task_name = text(body.get('ai_task_name', '天网AI外呼任务'), '关联AI任务名称', 80)
                sc = dict(
                    id=body.get('id') or f'AI-SCENE-{len(scenes) + 1:03d}',
                    name=text(body.get('name', ''), 'AI场景名称', 80),
                    category_id=cid,
                    category_name=subcat['name'],
                    ai_task_id=task_id,
                    ai_task_name=task_name,
                    import_source=body.get('import_source', 'api'),
                    tags=body.get('tags') or ['高意向', '战败'],
                    field_mappings=body.get('field_mappings') or [],
                    platform_synced=False,
                    enabled=True,
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                )
                self._n_put(db, tid, 'ai_scene', sc)
                # 同步更新本地 AI 任务目录关联 (FUNC-123, AC-385~389)
                self._n_put(db, tid, 'ai_task', dict(
                    id=task_id,
                    name=task_name,
                    scene_id=sc['id'],
                    scene_name=sc['name'],
                    category_id=cid,
                    status='local_linked_pending_platform',
                    platform_verified=False,
                    overview=None,
                    call_list=[],
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                ))
                return 201, sc

        if head == 'ai-tasks':
            aitasks = self._n_rows(db, tid, 'ai_task')
            if len(sub) == 1 and method == 'GET':
                return 200, dict(items=aitasks, total=len(aitasks))
            if len(sub) == 2 and method == 'GET':
                t = self._n_get(db, tid, 'ai_task', sub[1])
                # FUNC-124 / AC-392~394: 查看外呼保留数据概览、呼叫名单、任务详情三个页签，未取得平台返回时明确标识，不伪造零统计
                return 200, dict(
                    task=t,
                    tabs=dict(
                        overview=dict(
                            state='本地已关联 / 平台状态待核' if not t.get('platform_verified') else '已同步',
                            metrics=dict(total_calls='未取得', connected_calls='未取得', connection_rate='未取得')
                            if not t.get('platform_verified') else t.get('overview'),
                        ),
                        call_list=dict(
                            state='empty' if not t.get('call_list') else 'loaded',
                            items=t.get('call_list', []),
                            message='仅本地场景关联，尚无供应商平台名单返回',
                        ),
                        detail=dict(
                            task_id=t['id'],
                            name=t['name'],
                            scene_id=t.get('scene_id'),
                            scene_name=t.get('scene_name'),
                            category_id=t.get('category_id'),
                            platform_status='本地已关联 / 供应商平台状态待核',
                        ),
                    ),
                )

        if head == 'ai-blacklist':
            bl = self._n_rows(db, tid, 'ai_blacklist')
            if method == 'GET':
                return 200, dict(items=bl, total=len(bl))
            if method == 'POST':
                require_operator(s)
                source = body.get('source_type', body.get('sourceType', ''))
                if (str(source).lower() == 'ai' or
                        any(body.get(key) for key in ('source_call_id', 'sourceCallId'))):
                    fail('已停止从 AI 通话新增黑名单', 'AI_REFUSAL_REMOVED', 422)
                phone = re.sub(r'[\s-]', '', text(body.get('phone', ''), '黑名单号码', 20))
                entry = dict(
                    id=ident('aibl'),
                    phone=phone,
                    group_name=text(body.get('group_name', '默认AI拦截组'), '黑名单分组', 60),
                    reason=text(body.get('reason', '客户要求勿扰'), '拦截原因', 120, required=False),
                    synced_to_vendor=False,
                    created_at=now(),
                )
                self._n_put(db, tid, 'ai_blacklist', entry)
                return 201, entry

        if head == 'reports' and sub[1:]==['cultivation'] and method=='GET':
            if s['role'] not in ('SUPER','ADMIN','OPERATOR'):
                fail('当前角色无权查看培育报表','FORBIDDEN',403)
            names={r['id']:r['name'] for r in db.execute('SELECT id,name FROM users')}
            report=nurture_reports.build(self._n_rows(db,tid,'nurture_task'),self._n_rows(db,tid,'delivery_record'),
                params,s['user_id'] if s['role']=='OPERATOR' else None,names,
                set(next(f['options'] for f in DCC_FOLLOWUP_SPECS if f['key']=='visitResult')))
            return 200,report
        if head == 'reports' and len(sub) >= 2 and sub[1] == 'skynet-batches' and method == 'GET':
            # FUNC-055~057: 天网导入批次培育及交接统计与下钻凭据追溯
            receipts = self._n_rows(db, tid, 'intake_receipt')
            tasks = self._n_rows(db, tid, 'nurture_task')
            drecords = self._n_rows(db, tid, 'delivery_record')
            batch_id = params.get('batch_id', '')
            if batch_id:
                b_tasks = [t for t in tasks if t.get('batch_id') == batch_id]
                b_deliv = [d for d in drecords if d.get('batch_id') == batch_id]
                return 200, dict(batch_id=batch_id, tasks=b_tasks, delivery_records=b_deliv)
            return 200, dict(
                summary=dict(
                    intake_total=len(receipts),
                    task_created=len(tasks),
                    contacted=sum(len(t.get('calls', [])) > 0 for t in tasks),
                    followup_saved=sum(len(t.get('followups', [])) > 0 for t in tasks),
                    delivered=len(drecords),
                    external_accepted=sum(d.get('status') == 'accepted' for d in drecords),
                    internal_received=sum(d.get('status') == 'received' for d in drecords),
                    package_downloaded=sum(bool(d.get('package_downloaded_at')) for d in drecords),
                ),
                items=drecords,
                total=len(drecords),
            )

        fail('AI外呼或批次报表接口不存在', 'NOT_FOUND', 404)

    # =========================================================================
    # 13. 质检看板、质检明细、质检申诉（两步审批与重提）、敏感词库、客户问句与后台定时质检
    # =========================================================================
    def _n_project_quality_record(self, rec, appeals):
        out = deepcopy(rec)
        rec_appeals = [a for a in appeals if a.get('record_id') == rec['id']]
        decisions_by_item = {}
        for ap in rec_appeals:
            for item_id in ap.get('item_ids', []):
                dec = next((d for d in ap.get('decisions', []) if d.get('item_id') == item_id), None)
                decisions_by_item[item_id] = 'approved' if (dec and dec.get('approve')) else ('rejected' if dec else 'pending')

        items = []
        for it in out.get('items', []):
            st = decisions_by_item.get(it['id'], '')
            restored = (st == 'approved')
            items.append({
                **it,
                'original_score': it['score'],
                'score': it['maxScore'] if restored else it['score'],
                'passed': True if restored else it['passed'],
                'appeal_status': st,
            })
        red_lines = []
        for rl in out.get('red_lines', []):
            st = decisions_by_item.get(rl['id'], '')
            restored = (st == 'approved')
            red_lines.append({
                **rl,
                'passed': True if restored else rl['passed'],
                'appeal_status': st,
            })
        dim_score = sum(i['score'] for i in items)
        active_rls = [r for r in red_lines if not r['passed']]
        sens_ded = sum(r.get('deduction', 0) for r in active_rls if r.get('category') == 'sensitive-word')
        has_red_line = any(r.get('category') in ('red-line', 'violation') for r in active_rls)
        # AC-346 / AC-405: 认可项回补重算；仍有有效红线或违规下发时单通总分为 0
        final_score = 0 if has_red_line else max(0, dim_score - sens_ded)
        out.update(
            items=items,
            red_lines=red_lines,
            dimension_score=dim_score,
            sensitive_deduction=sens_ded,
            red_line_triggered=has_red_line,
            score=final_score,
            grade='优秀' if final_score >= 91 else ('合格' if final_score >= 80 else '不合格'),
        )
        return out

    def _n_handle_quality(self, db, method, rest, body, params, s):
        tid = s['tenant_id']
        role = s['role']
        appeals = self._n_rows(db, tid, 'quality_appeal')
        raw_records = self._n_rows(db, tid, 'quality_record')
        if role == 'AGENT':
            raw_records = [r for r in raw_records if r.get('account_id') == s['user_id']]
            appeals = [a for a in appeals if a.get('submitted_by') == s['user_id']]
        records = [self._n_project_quality_record(r, self._n_rows(db, tid, 'quality_appeal')) for r in raw_records]

        if not rest or (rest[0] == 'dashboard' and method == 'GET'):
            avg_score = round(sum(r['score'] for r in records) / len(records), 2) if records else 0
            return 200, dict(
                summary=dict(
                    total_inspected=len(records),
                    avg_score=avg_score,
                    red_line_count=sum(r['red_line_triggered'] for r in records),
                    sensitive_hit_count=sum(r['sensitive_deduction'] > 0 for r in records),
                    appeal_count=len(appeals),
                ),
                rankings=dict(
                    agent_scores=[dict(agent_id=r['agent_id'], agent_name=r['agent_name'], score=r['score']) for r in records],
                ),
                items=records,
            )

        head = rest[0]
        if head == 'records':
            if len(rest) == 1 and method == 'GET':
                return 200, dict(items=records, total=len(records))
            if len(rest) == 2 and method == 'GET':
                rec = next((r for r in records if r['id'] == rest[1]), None)
                if not rec:
                    fail('质检通话记录不存在或无权查看', 'NOT_FOUND', 404)
                return 200, rec
            # FUNC-105: 对话标签检核
            if len(rest) == 3 and rest[2] == 'tag-review' and method == 'POST':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅本租户管理员可提交对话标签检核', 'FORBIDDEN', 403)
                raw = self._n_get(db, tid, 'quality_record', rest[1])
                passed = boolean(body.get('passed'), '检核结论')
                reason = text(body.get('reason', ''), '检核说明', 300)
                raw['tag_review'] = dict(passed=passed, reason=reason, reviewed_by=s['user_id'], reviewed_at=now())
                raw['revision'] += 1
                self._n_put(db, tid, 'quality_record', raw)
                return 200, self._n_project_quality_record(raw, self._n_rows(db, tid, 'quality_appeal'))

        if head == 'export' and method == 'GET':
            buf = io.StringIO()
            writer = csv.writer(buf)
            writer.writerow(['质检编号', '通话编号', '任务编号', '坐席', '客户', '得分', '等级', '敏感词扣分', '红线触发'])
            for r in records:
                writer.writerow([r['id'], r['call_id'], r['task_id'], r['agent_name'], r['customer_name'],
                                 r['score'], r['grade'], r['sensitive_deduction'], '是' if r['red_line_triggered'] else '否'])
            return 200, dict(count=len(records), csv_text=buf.getvalue())

        # 质检申诉：坐席提交 -> 管理员提交审核回复草稿 -> 管理员正式审批 / 重新提交审核 (FUNC-106~108, FUNC-135~136)
        if head == 'appeals':
            if len(rest) == 1 and method == 'GET':
                return 200, dict(items=appeals, total=len(appeals))
            if len(rest) == 1 and method == 'POST':
                rec_id = text(body.get('record_id', ''), '质检记录ID', 60)
                raw_rec = self._n_get(db, tid, 'quality_record', rec_id)
                if role == 'AGENT' and raw_rec.get('account_id') != s['user_id']:
                    fail('坐席只能对本人已质检通话提交申诉（AC-342）', 'FORBIDDEN', 403)
                if any(a.get('record_id') == rec_id for a in self._n_rows(db, tid, 'quality_appeal')):
                    fail('同一通质检通话只能提交一份申诉（AC-343）', 'DUPLICATE_APPEAL', 409)
                item_ids = body.get('item_ids', [])
                appealable_ids = {
                    i['id'] for i in (raw_rec.get('items', []) + raw_rec.get('red_lines', []))
                    if i.get('appealable') and not i.get('passed')
                }
                if not isinstance(item_ids, list) or not item_ids or any(i not in appealable_ids for i in item_ids):
                    fail('请勾选本人未通过且允许申诉的扣分细项或合规红线（AC-342）')
                reason = text(body.get('reason', ''), '申诉原因', 500)
                ap = dict(
                    id=f'QA-{len(appeals) + 1:03d}',
                    record_id=rec_id,
                    task_id=raw_rec.get('task_id'),
                    account_id=raw_rec.get('account_id'),
                    submitted_by=s['user_id'],
                    submitted_at=now(),
                    item_ids=item_ids,
                    reason=reason,
                    status='pending',
                    status_label='待审核',
                    original_score=self._n_project_quality_record(raw_rec, [])['score'],
                    current_score=self._n_project_quality_record(raw_rec, [])['score'],
                    review_draft=None,
                    decisions=[],
                    reply='',
                    approved_by=None,
                    approved_at=None,
                    review_history=[],
                    revision=1,
                )
                self._n_put(db, tid, 'quality_appeal', ap)
                return 201, ap

            if len(rest) == 3 and method == 'POST':
                if role not in ('SUPER', 'ADMIN'):
                    fail('仅管理员可提交质检申诉审核回复或审批', 'FORBIDDEN', 403)
                ap = self._n_get(db, tid, 'quality_appeal', rest[1])
                raw_rec = self._n_get(db, tid, 'quality_record', ap['record_id'])
                act = rest[2]
                stamp = now()
                if act in ('review-draft', 'resubmit'):
                    # FUNC-135 & FUNC-136: 提交或重新提交审核回复草稿，不直接改变当前生效结论或原通话得分
                    decisions = body.get('decisions', [])
                    reply = text(body.get('reply', ''), '审核回复说明', 500)
                    if not isinstance(decisions, list) or {d.get('item_id') for d in decisions} != set(ap['item_ids']):
                        fail('必须对所有申诉细项逐项给出通过或驳回意见')
                    ap['review_draft'] = dict(
                        decisions=deepcopy(decisions),
                        reply=reply,
                        submitted_by=s['user_id'],
                        submitted_at=stamp,
                    )
                    ap['status'] = 'reviewing'
                    ap['status_label'] = '审核中'
                    ap['revision'] += 1
                    self._n_put(db, tid, 'quality_appeal', ap)
                    return 200, dict(appeal=ap, record=self._n_project_quality_record(raw_rec, self._n_rows(db, tid, 'quality_appeal')))

                if act == 'approve':
                    # FUNC-108: 正式审批已提交的审核回复草稿，回补认可项并重算分数，保留历史
                    draft = ap.get('review_draft')
                    if not draft:
                        fail('请先提交审核回复草稿，再执行审批（FUNC-135/108）', 'REVIEW_DRAFT_REQUIRED', 409)
                    if ap.get('decisions'):
                        ap.setdefault('review_history', []).append(dict(
                            decisions=deepcopy(ap['decisions']),
                            reply=ap.get('reply', ''),
                            approved_by=ap.get('approved_by'),
                            approved_at=ap.get('approved_at'),
                            score=ap.get('current_score'),
                        ))
                    ap['decisions'] = deepcopy(draft['decisions'])
                    ap['reply'] = draft['reply']
                    ap['approved_by'] = s['user_id']
                    ap['approved_at'] = stamp
                    ap['review_draft'] = None
                    app_cnt = sum(bool(d.get('approve')) for d in ap['decisions'])
                    if app_cnt == len(ap['decisions']):
                        ap['status'], ap['status_label'] = 'approved', '申诉通过'
                    elif app_cnt == 0:
                        ap['status'], ap['status_label'] = 'rejected', '申诉驳回'
                    else:
                        ap['status'], ap['status_label'] = 'partial', '部分通过'
                    ap['revision'] += 1
                    self._n_put(db, tid, 'quality_appeal', ap)
                    projected = self._n_project_quality_record(raw_rec, self._n_rows(db, tid, 'quality_appeal'))
                    ap['current_score'] = projected['score']
                    self._n_put(db, tid, 'quality_appeal', ap)
                    return 200, dict(appeal=ap, record=projected)

        # 外呼敏感词库 CRUD (FUNC-137~140, AC-410~414)
        if head == 'sensitive-words':
            words = self._n_rows(db, tid, 'sensitive_word')
            if len(rest) == 1 and method == 'GET':
                q = text(params.get('q', ''), '搜索词', 100, required=False).casefold()
                if q:
                    words = [w for w in words if q in w['code'].casefold() or q in w['category'].casefold() or q in w['keywords'].casefold()]
                return 200, paginate(words, params)
            if role not in ('SUPER', 'ADMIN'):
                fail('仅本租户管理员可维护外呼敏感词库', 'FORBIDDEN', 403)
            if len(rest) == 1 and method == 'POST':
                code = text(body.get('code', ''), '类别编码', 20)
                cat = text(body.get('category', ''), '类别名称', 40)
                if cat not in SENSITIVE_CATEGORIES:
                    fail('敏感词类别名称不在有效分类范围内')
                kw = text(body.get('keywords', ''), '关键词/句式', 1000)
                sc = integer(body.get('score'), '扣分', 1, 100)
                cap = integer(body['cap'], '最高扣分限制', 1, 100) if body.get('cap') is not None else None
                w = dict(id=ident('sw'), code=code, category=cat, keywords=kw, score=sc, cap=cap, revision=1, created_at=now(), updated_at=now())
                self._n_put(db, tid, 'sensitive_word', w)
                return 201, w
            if len(rest) == 2:
                w = self._n_get(db, tid, 'sensitive_word', rest[1])
                if method == 'PUT':
                    if 'code' in body:
                        w['code'] = text(body['code'], '类别编码', 20)
                    if 'category' in body:
                        if body['category'] not in SENSITIVE_CATEGORIES:
                            fail('敏感词类别名称不在有效分类范围内')
                        w['category'] = body['category']
                    if 'keywords' in body:
                        w['keywords'] = text(body['keywords'], '关键词/句式', 1000)
                    if 'score' in body:
                        w['score'] = integer(body['score'], '扣分', 1, 100)
                    if 'cap' in body:
                        w['cap'] = integer(body['cap'], '最高扣分限制', 1, 100) if body['cap'] is not None else None
                    w['revision'] += 1
                    w['updated_at'] = now()
                    self._n_put(db, tid, 'sensitive_word', w)
                    return 200, w
                if method == 'DELETE':
                    self._n_delete(db, tid, 'sensitive_word', w['id'])
                    return 200, dict(ok=True)

        # 客户问句库 CRUD (FUNC-141~144, AC-415~419)
        if head == 'customer-questions':
            qs = self._n_rows(db, tid, 'customer_question')
            if len(rest) == 1 and method == 'GET':
                q = text(params.get('q', ''), '搜索词', 100, required=False).casefold()
                if q:
                    qs = [x for x in qs if q in x['code'].casefold() or q in x['question'].casefold()]
                return 200, paginate(qs, params)
            if role not in ('SUPER', 'ADMIN'):
                fail('仅本租户管理员可维护客户问句库', 'FORBIDDEN', 403)
            if len(rest) == 1 and method == 'POST':
                code = text(body.get('code', ''), '问句编码', 20)
                if any(x['code'].casefold() == code.casefold() for x in qs):
                    fail('当前问句库内该问句编码已存在（不区分大小写唯一，AC-416）', 'DUPLICATE_CODE', 409)
                question = text(body.get('question', ''), '问句内容', 100)
                item = dict(
                    id=ident('faq'),
                    code=code,
                    question=question,
                    date=datetime.now(TZ).strftime('%Y-%m-%d'),
                    revision=1,
                    created_at=now(),
                    updated_at=now(),
                )
                self._n_put(db, tid, 'customer_question', item)
                return 201, item
            if len(rest) == 2:
                item = self._n_get(db, tid, 'customer_question', rest[1])
                if method == 'PUT':
                    if 'code' in body:
                        nc = text(body['code'], '问句编码', 20)
                        if any(x['id'] != item['id'] and x['code'].casefold() == nc.casefold() for x in qs):
                            fail('当前问句库内该问句编码已存在（AC-417）', 'DUPLICATE_CODE', 409)
                        item['code'] = nc
                    if 'question' in body:
                        item['question'] = text(body['question'], '问句内容', 100)
                    item['revision'] += 1
                    item['updated_at'] = now()
                    self._n_put(db, tid, 'customer_question', item)
                    return 200, item
                if method == 'DELETE':
                    self._n_delete(db, tid, 'customer_question', item['id'])
                    return 200, dict(ok=True)

        # 后台定时质检收集与回包处理 (FUNC-113~114)
        if head == 'run-scheduled' and method == 'POST':
            qi_bind = self._n_get(db, tid, 'agent_binding', 'qualityInspection', required=False)
            if not qi_bind or not qi_bind.get('interface_key'):
                fail('当前租户无有效的智能质检关联', 'AGENT_UNAVAILABLE', 409)
            existing_call_ids = {r['call_id'] for r in raw_records}
            created = []
            for task in self._n_rows(db, tid, 'nurture_task'):
                for c in task.get('calls', []):
                    if not c.get('connected') or c['call_id'] in existing_call_ids:
                        continue
                    rec_id = f'QI-SCHED-{c["call_id"]}'
                    qrec = dict(
                        id=rec_id,
                        call_id=c['call_id'],
                        task_id=task['id'],
                        round_id=c['round_id'],
                        lead_code=task['lead_code'],
                        account_id=task.get('owner_user_id') or 'agent',
                        agent_id=task.get('owner_agent_id') or f'agent_{tid}',
                        agent_name='演示坐席（合成）',
                        customer_name=task['name'],
                        phone=task['phone'],
                        call_type=c.get('call_mode', '人工外呼'),
                        call_at=now()[:19].replace('T', ' '),
                        duration_seconds=c.get('duration_seconds', 120),
                        inspected=True,
                        agent_binding_key=qi_bind['interface_key'],
                        rubric_version='v2.0-scheduled',
                        items=[
                            dict(id='item_1', name='服务礼仪与需求核对', dimension='基础规范', maxScore=50, score=45, passed=False, appealable=True),
                            dict(id='item_2', name='业务解答与邀约推进', dimension='转化促成', maxScore=50, score=50, passed=True, appealable=False),
                        ],
                        red_lines=[],
                        dialogue_tags=c.get('tags', ['定时质检归档']),
                        transcript='后台定时质检（每日02:00 / 环境恢复补跑）自动归档转写。',
                        tag_review=None,
                        revision=1,
                        created_at=now(),
                        updated_at=now(),
                    )
                    self._n_put(db, tid, 'quality_record', qrec)
                    existing_call_ids.add(c['call_id'])
                    created.append(qrec['id'])
            return 200, dict(scheduled_time='02:00', inspected_count=len(created), created_ids=created)

        fail('质检接口不存在', 'NOT_FOUND', 404)
