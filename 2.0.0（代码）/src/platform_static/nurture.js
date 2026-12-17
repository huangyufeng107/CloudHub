import { get, post, put, remove, queryString } from './api.js';

/* 云培育中心 2.0.0（r13 冻结基线）前端交互模块：全服务端 SQLite 事实驱动，无本地假库或外网请求。 */
export function createNurture(ctx) {
  const { $, esc, icon, button, chip, date, field, input, section, readOnly, empty, toast, confirmDialog, state } = ctx;
  const N = '/platform/nurture';
  let activeTab = 'overview';
  let cache = {};
  let loading = false;
  let error = '';

  const TABS = [
    { key: 'overview', label: '2.0 培育总览' },
    { key: 'workbench', label: '培育工作台' },
    { key: 'reviews', label: '分配 / 下发 / 填单审核' },
    { key: 'intake', label: '天网来件与下发台账' },
    { key: 'configs', label: '分配 / 策略树 / 下发配置' },
    { key: 'categories', label: '二级分类与基础字典' },
    { key: 'schedule', label: '外部身份 / 排班 / 接收量' },
    { key: 'agents', label: '百炼智能体与AI场景' },
    { key: 'quality', label: '质检看板 / 申诉 / 词库' },
  ];

  const arr = v => (Array.isArray(v) ? v : v?.items || []);

  async function loadTab(tab = activeTab) {
    activeTab = tab;
    loading = true;
    error = '';
    rerender();
    try {
      if (tab === 'overview') {
        cache.overview = await get(N);
      } else if (tab === 'workbench') {
        const [tasks, seats] = await Promise.all([get(N + '/tasks'), get(N + '/seats')]);
        cache.tasks = arr(tasks);
        cache.seats = arr(seats);
        if (cache.tasks.length && !cache.taskDetail) {
          cache.taskDetail = await get(N + '/tasks/' + encodeURIComponent(cache.tasks[0].id));
        }
      } else if (tab === 'reviews') {
        const [todos, dreviews, sfreviews, seats] = await Promise.all([
          get(N + '/allocation-todos'),
          get(N + '/delivery-reviews'),
          get(N + '/smart-fill-reviews'),
          get(N + '/seats'),
        ]);
        cache.todos = todos;
        cache.dreviews = arr(dreviews);
        cache.sfreviews = arr(sfreviews);
        cache.seats = arr(seats);
      } else if (tab === 'intake') {
        const [receipts, logs, drecords, rules] = await Promise.all([
          get(N + '/intake'),
          get(N + '/failure-logs'),
          get(N + '/delivery-records'),
          get(N + '/configs/assignment-rules'),
        ]);
        cache.receipts = arr(receipts);
        cache.failureLogs = arr(logs);
        cache.deliveryRecords = arr(drecords);
        cache.rules = arr(rules);
      } else if (tab === 'configs') {
        const [rules, ntemplates, dtemplates, linkage, racing] = await Promise.all([
          get(N + '/configs/assignment-rules'),
          get(N + '/configs/nurture-templates'),
          get(N + '/configs/delivery-templates'),
          get(N + '/field-linkage-rules'),
          get(N + '/racing-store-rules'),
        ]);
        cache.rules = arr(rules);
        cache.ntemplates = arr(ntemplates);
        cache.dtemplates = arr(dtemplates);
        cache.linkage = arr(linkage);
        cache.racing = arr(racing);
      } else if (tab === 'categories') {
        const [tree, dicts] = await Promise.all([
          get(N + '/category-tree'),
          get(N + '/foundation-dictionaries'),
        ]);
        cache.tree = tree;
        cache.dicts = arr(dicts);
      } else if (tab === 'schedule') {
        const [identities, seats, schedules] = await Promise.all([
          get(N + '/member-identities'),
          get(N + '/seats'),
          get(N + '/schedules'),
        ]);
        cache.identities = arr(identities);
        cache.seats = arr(seats);
        cache.schedules = schedules;
      } else if (tab === 'agents') {
        const [deps, bindings, customs, rating, scenes, aitasks] = await Promise.all([
          get(N + '/external-dependencies'),
          get(N + '/agent-bindings'),
          get(N + '/custom-agents'),
          get(N + '/lead-rating-rules'),
          get(N + '/ai-scenes'),
          get(N + '/ai-tasks'),
        ]);
        cache.deps = arr(deps);
        cache.bindings = arr(bindings);
        cache.customs = arr(customs);
        cache.rating = rating;
        cache.scenes = arr(scenes);
        cache.aitasks = arr(aitasks);
      } else if (tab === 'quality') {
        const [dash, appeals, words, questions] = await Promise.all([
          get(N + '/quality/dashboard'),
          get(N + '/quality/appeals'),
          get(N + '/quality/sensitive-words'),
          get(N + '/quality/customer-questions'),
        ]);
        cache.qdash = dash;
        cache.qappeals = arr(appeals);
        cache.qwords = arr(words);
        cache.qquestions = arr(questions);
      }
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
      rerender();
    }
  }

  function rerender() {
    const node = $('#nurture-workspace-panel');
    if (node) node.outerHTML = workspacePanel();
  }

  function simpleTable(headers, rows) {
    if (!rows.length) return empty('暂无数据', '可通过上方操作按钮创建或触发 2.0.0 业务流程。');
    return `<div class="table-scroll"><table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function renderBody() {
    if (loading && !cache[activeTab] && activeTab !== 'overview') {
      return '<div class="loading-row"><span class="spinner"></span>正在读取云培育中心 2.0.0 数据…</div>';
    }
    if (activeTab === 'overview') {
      const s = cache.overview?.summary || {};
      return `<div class="actions" style="margin-bottom:12px">
        ${button('加载 2.0.0 培育实时总览', 'p-nurture-tab', 'small primary', 'data-tab="overview"')}
        ${button('模拟一条天网线索来件', 'p-nurture-quick-intake', 'small soft')}
        ${button('执行后台定时质检', 'p-nurture-run-qi', 'small')}
      </div>
      <div class="stats platform-stats">
        <article class="stat-card"><div><label>天网来件回执</label><strong>${esc(s.intake_count ?? 0)}</strong><small>支持同源在途回流与同号窗口</small></div></article>
        <article class="stat-card"><div><label>培育任务总数</label><strong>${esc(s.task_count ?? 0)}</strong><small>在途任务 ${esc(s.active_task_count ?? 0)} 条</small></div></article>
        <article class="stat-card"><div><label>待分配 / 待审下发</label><strong>${esc((s.pending_allocation_count ?? 0) + ' / ' + (s.pending_delivery_review_count ?? 0))}</strong><small>四类分配待办 + 下发审核</small></div></article>
        <article class="stat-card"><div><label>质检记录 / 申诉</label><strong>${esc((s.quality_record_count ?? 0) + ' / ' + (s.quality_appeal_count ?? 0))}</strong><small>支持两步回复草稿与重算</small></div></article>
      </div>`;
    }
    if (activeTab === 'workbench') {
      const tasks = cache.tasks || [];
      const detail = cache.taskDetail;
      const aux = detail?.auxiliary_tabs || {};
      return `<div class="actions" style="margin-bottom:12px">
        ${button('模拟天网新来件建任务', 'p-nurture-quick-intake', 'small primary')}
        ${button('刷新培育队列', 'p-nurture-tab', 'small', 'data-tab="workbench"')}
      </div>
      ${simpleTable(
        ['任务编号', '线索编码', '客户', '分类', '当前轮次', '承接方式', '状态', '操作'],
        tasks.map(t => [
          `<strong>${esc(t.id)}</strong>`,
          esc(t.lead_code),
          `${esc(t.name)}<small class="subtext mono">${esc(t.phone)}</small>`,
          esc(t.category_name),
          esc(t.round_id),
          esc(t.channel),
          chip(t.status, t.status === '已结束' ? 'green' : 'amber'),
          `<div class="table-actions">
            ${button('详情/四页签', 'p-nurture-task-view', 'small', `data-id="${esc(t.id)}"`)}
            ${button('接通+智能填单', 'p-nurture-task-smartfill', 'small soft', `data-id="${esc(t.id)}"`)}
            ${button('提交回访', 'p-nurture-task-followup', 'small primary', `data-id="${esc(t.id)}"`)}
            ${t.status === '待下发' ? button('确认下发/提审', 'p-nurture-task-delivery', 'small', `data-id="${esc(t.id)}"`) : ''}
          </div>`,
        ])
      )}
      ${detail ? section(`任务辅助信息四页签 · ${detail.task.id}`, readOnly([
        ['原始导入快照（线索详情）', esc(JSON.stringify(aux.lead_details || {}))],
        ['同线索回访历史组数', esc((aux.followup_history || []).length)],
        ['AI客户画像标签数', esc((aux.ai_profile?.[0]?.tags || []).length)],
        ['实时预评级 / 推荐话术', esc(`${aux.pre_rating?.grade || '未配置'} (${aux.pre_rating?.score ?? '—'}) · ${aux.recommended_scripts?.source || '—'}`)],
      ])) : ''}`;
    }
    if (activeTab === 'reviews') {
      const todos = arr(cache.todos);
      const dreviews = cache.dreviews || [];
      const sfreviews = cache.sfreviews || [];
      const firstSeatId = cache.seats?.[0]?.agent_id || 'agent_t1';
      return section('分配审核（人工外呼待分配 / 企微待指定 / 企微待改派 / 下发坐席待指派）', simpleTable(
        ['任务ID', '线索编码', '手机号', '当前渠道', '状态', '操作'],
        todos.map(t => [
          esc(t.id), esc(t.lead_code), esc(t.phone), esc(t.channel), chip(t.status, 'amber'),
          button('指派当前坐席', 'p-nurture-assign-seat', 'small primary', `data-id="${esc(t.id)}" data-agent="${esc(firstSeatId)}"`),
        ])
      )) + section('下发审核（AC-547/548 原轮与拟发送字段复核）', simpleTable(
        ['审核单号', '任务ID', '轮次', '下发类型', '拟下发字段', '状态', '操作'],
        dreviews.map(r => [
          esc(r.id), esc(r.task_id), esc(r.round_id), esc(r.type_label),
          esc(JSON.stringify(r.proposed_fields || {})), chip(r.status, r.status === 'approved' ? 'green' : 'amber'),
          r.status === 'pending'
            ? `${button('通过并下发', 'p-nurture-dreview-act', 'small primary', `data-id="${esc(r.id)}" data-act="approve"`)}${button('驳回', 'p-nurture-dreview-act', 'small', `data-id="${esc(r.id)}" data-act="reject"`)}`
            : esc(r.reject_reason || '已办结'),
        ])
      )) + section('智能填单审核（PAGE-093）', simpleTable(
        ['审核ID', '任务ID', '回填字段', '状态'],
        sfreviews.map(s => [esc(s.id), esc(s.task_id), esc(JSON.stringify(s.filled_fields || {})), chip(s.status)])
      ));
    }
    if (activeTab === 'intake') {
      return `<div class="actions" style="margin-bottom:12px">
        ${button('模拟天网实时来件', 'p-nurture-quick-intake', 'small primary')}
      </div>` + section('天网来件与清洗轨迹', simpleTable(
        ['回执编号', '请求ID', '来源', '分类', '线索编号', '去向状态', '关联任务', '说明'],
        (cache.receipts || []).map(r => [
          esc(r.id), esc(r.request_id), esc(r.source_app_id), esc(r.category_name),
          esc(r.lead_code), chip(r.status, 'blue'), esc(r.task_id || '—'), esc(r.reason),
        ])
      )) + section('下发台账与交接凭据（内部移交 / 外部回执 / 交接包）', simpleTable(
        ['下发单号', '任务/轮次', '线索类型/编码', '目标类型/ID', '携带字段', '状态', '操作'],
        (cache.deliveryRecords || []).map(d => [
          esc(d.id), `${esc(d.task_id)} / ${esc(d.round_id)}`, `${esc(d.lead_kind)} · ${esc(d.lead_code)}`,
          `${esc(d.target_type)} · ${esc(d.target_id)}`, esc(JSON.stringify(d.fields || {})), chip(d.status),
          `${button('生成/下载交接包', 'p-nurture-pkg', 'small', `data-id="${esc(d.id)}"`)}`,
        ])
      )) + section('导入/分配/下发失败流水（FUNC-069/070）', simpleTable(
        ['流水ID', '阶段', '请求/任务', '线索编码', '原因'],
        (cache.failureLogs || []).map(f => [esc(f.id), esc(f.stage), esc(f.request_id || f.task_id), esc(f.lead_code), esc(f.reason)])
      ));
    }
    if (activeTab === 'configs') {
      return section('分配规则（AC-541 左树右栏 & 三态版本）', simpleTable(
        ['规则ID', '名称', '二级分类', '版本', '状态', '第二步布局', '同号窗口'],
        (cache.rules || []).map(r => [
          esc(r.id), esc(r.name), esc(r.category_id), esc(r.version), chip(r.status, r.status === 'enabled' ? 'green' : 'amber'),
          esc(r.step2_layout?.mode || 'left_tree_right_editor'),
          esc(`${r.cleaning?.same_number?.window_minutes || 30}分钟 / ${r.cleaning?.same_number?.match_action || 'firstOnly'}`),
        ])
      )) + section('树形培育策略（接入层 + 直属子策略组 + 组内兜底）', simpleTable(
        ['模板ID', '名称', '版本', '状态', '绑定下发模板', '根节点数'],
        (cache.ntemplates || []).map(t => [
          esc(t.id), esc(t.name), esc(t.version), chip(t.status, 'green'),
          esc(t.delivery_template_id), esc((t.rules || []).length),
        ])
      )) + section('分渠道下发模板（AC-542 意向下发/低质下发 × 人工/AI双页签字段）', simpleTable(
        ['模板ID', '名称', '版本', '状态', '意向下发（人工字段数 / AI字段数）', '审核开关'],
        (cache.dtemplates || []).map(d => [
          esc(d.id), esc(d.name), esc(d.version), chip(d.status, 'green'),
          esc(`${(d.channels?.intent?.human?.delivery_fields || []).length} / ${(d.channels?.intent?.ai?.delivery_fields || []).length}`),
          chip(d.channels?.intent?.audit_enabled ? '开启审核' : '免审直发'),
        ])
      )) + section('回访填写联动规则 & 赛马门店配置', simpleTable(
        ['配置类型', '编号', '绑定分配规则', '版本', '状态'],
        [
          ...(cache.linkage || []).map(l => ['填写联动规则', esc(l.id), esc(l.assignment_rule_name), esc(l.assignment_rule_version), chip(l.enabled ? '已启用' : '已停用', 'green')]),
          ...(cache.racing || []).map(r => ['赛马门店规则', esc(r.id), esc(r.assignment_rule_name), esc(r.assignment_rule_version), chip(r.enabled ? '已启用' : '已停用', 'green')]),
        ]
      ));
    }
    if (activeTab === 'categories') {
      const fams = cache.tree?.families || [];
      const subs = cache.tree?.subcategories || [];
      return section('一级分类与二级分类（留资线索 clueid / 培育线索 hclueid · 关联15项回访字段）', simpleTable(
        ['二级分类ID', '所属一级分类', '名称', '主键字段', '导入字段数', '回访字段数', '预评/话术应用'],
        subs.map(s => [
          esc(s.id), esc(s.family_name || fams.find(f => f.id === s.family_id)?.name), esc(s.name),
          `<code>${esc(s.primary_key)}</code>`, esc((s.import_fields || []).length), esc((s.followup_fields || []).length),
          esc(`${s.scene_apps?.pre_rating_app_id || '—'} / ${s.scene_apps?.script_app_id || '—'}`),
        ])
      )) + section('东风日产十类基础数据字典（含赛马门店与赛马小组）', simpleTable(
        ['字典编码', '字典名称', '作用域', '支持导入', '字典项数量'],
        (cache.dicts || []).map(d => [
          `<code>${esc(d.code)}</code>`, esc(d.name), esc(d.scope), d.importable ? '是' : '否', esc((d.items || []).length),
        ])
      ));
    }
    if (activeTab === 'schedule') {
      return section('租户成员外部身份（e3sPlus账号 / 企微员工号 / 作业能力）', simpleTable(
        ['账号ID', '姓名', '角色', '作业能力', 'e3sPlus账号', '企微员工号'],
        (cache.identities || []).map(m => [
          esc(m.user_id), esc(m.name), esc(m.role), esc((m.work_capabilities || []).join(' + ')),
          esc(m.e3s_account || '未关联'), esc(m.wecom_account || '未关联'),
        ])
      )) + section('坐席人工评分、作业模式与每日接收量（M/m 配额与 N/C/T/R/G/O 计量）', simpleTable(
        ['坐席ID', '姓名', '工号', '作业方式', '人工评分', '企微账号', '当日接收量 N/C/T', '配额状态'],
        (cache.seats || []).map(s => [
          esc(s.agent_id), esc(s.name), esc(s.cno), esc(s.work_mode),
          esc(s.manual_score ?? '未评分'), esc(s.wecom_account || '未填写'),
          esc(`${s.workload?.N ?? 0} / ${s.workload?.C ?? 0} / ${s.workload?.T ?? 0}`),
          chip(s.workload?.status || '明确未配置'),
        ])
      )) + section(`月度排班表（${esc(cache.schedules?.month || '')} · 早/中/晚班）`, readOnly([
        ['早班时段', esc((cache.schedules?.shifts?.['早班'] || []).join(' - '))],
        ['中班时段', esc((cache.schedules?.shifts?.['中班'] || []).join(' - '))],
        ['晚班时段', esc((cache.schedules?.shifts?.['晚班'] || []).join(' - '))],
        ['自动分派工作时间', esc((cache.schedules?.work_hours || []).join(' - '))],
      ]));
    }
    if (activeTab === 'agents') {
      return section('五类内置智能体与阿里百炼接口关联（AC-225/238/377）', simpleTable(
        ['能力标识', '智能体名称', '关联百炼接口Key', '接口名称', '适用租户', '状态'],
        (cache.bindings || []).map(b => [
          `<code>${esc(b.type)}</code>`, esc(b.name), esc(b.interface_key || '未选择'),
          esc(b.interface_name), esc((b.tenant_ids || []).join(', ')),
          chip(b.interface_available !== false ? '有效关联' : '接口已失效', b.interface_available !== false ? 'green' : 'red'),
        ])
      )) + section('线索智能评级规则（高意向下发 / 战败双集合命中与未命中默认值）', readOnly(
        (cache.rating?.rows || []).map(r => [r.label || r.id, `人工[${(r.manualValues || []).join(',')}] + AI[${(r.aiValues || []).join(',')}] → 未命中默认：${r.fallback}`])
      )) + section('AI业务场景与AI外呼任务目录联动（FUNC-123/124）', simpleTable(
        ['场景ID', '场景名称', '二级分类', '关联AI任务', '平台状态'],
        (cache.scenes || []).map(sc => [
          esc(sc.id), esc(sc.name), esc(sc.category_name), `${esc(sc.ai_task_id)} (${esc(sc.ai_task_name)})`,
          chip(sc.platform_synced ? '已同步' : '本地已关联 / 平台状态待核', 'amber'),
        ])
      ));
    }
    if (activeTab === 'quality') {
      const qsum = cache.qdash?.summary || {};
      return `<div class="actions" style="margin-bottom:12px">
        ${button('触发后台定时质检补跑', 'p-nurture-run-qi', 'small primary')}
      </div>
      <div class="stats platform-stats">
        <article class="stat-card"><div><label>已质检通话</label><strong>${esc(qsum.total_inspected ?? 0)}</strong><small>平均得分 ${esc(qsum.avg_score ?? 0)}</small></div></article>
        <article class="stat-card"><div><label>敏感词命中 / 红线</label><strong>${esc((qsum.sensitive_hit_count ?? 0) + ' / ' + (qsum.red_line_count ?? 0))}</strong><small>红线触发单通记0分</small></div></article>
        <article class="stat-card"><div><label>质检申诉总数</label><strong>${esc(qsum.appeal_count ?? 0)}</strong><small>支持先存回复草稿再审批</small></div></article>
      </div>` + section('质检通话明细与标签检核', simpleTable(
        ['质检单号', '任务/轮次', '坐席', '客户', '得分/等级', '敏感词扣分', '对话标签', '标签检核'],
        (cache.qdash?.items || []).map(r => [
          esc(r.id), `${esc(r.task_id)} / ${esc(r.round_id)}`, esc(r.agent_name), esc(r.customer_name),
          `<strong>${esc(r.score)}</strong> (${esc(r.grade)})`, esc(r.sensitive_deduction),
          esc((r.dialogue_tags || []).join('、')),
          r.tag_review ? chip(r.tag_review.passed ? '检核通过' : '不通过', 'green') : '待检核',
        ])
      )) + section('外呼敏感词库 & 客户问句库（FUNC-137~144）', simpleTable(
        ['类型', '编码', '类别 / 录入日期', '内容', '扣分 / 上限'],
        [
          ...(cache.qwords || []).map(w => ['敏感词', esc(w.code), esc(w.category), esc(w.keywords), `${esc(w.score)}分 (上限:${esc(w.cap ?? '无')})`]),
          ...(cache.qquestions || []).map(q => ['客户问句', esc(q.code), esc(q.date), esc(q.question), '—']),
        ]
      ));
    }
    return '';
  }

  function workspacePanel() {
    return `<section class="panel" id="nurture-workspace-panel">
      <header class="panel-header">
        <div>
          <h2>云培育中心 2.0.0（智能培育系统 r13 冻结基线工作区）</h2>
          <p class="subtext">覆盖天网接入回流、树形培育策略、分渠道下发与审核、15项回访字段、排班配额、百炼智能体与质检管理</p>
        </div>
      </header>
      <div class="tabs">${TABS.map(t => `<button type="button" class="tab ${activeTab === t.key ? 'active' : ''}" data-action="p-nurture-tab" data-tab="${esc(t.key)}">${esc(t.label)}</button>`).join('')}</div>
      ${error ? `<div class="error-banner" role="alert">${esc(error)}</div>` : ''}
      <div style="padding:16px 20px">${renderBody()}</div>
    </section>`;
  }

  async function action(node) {
    const a = node.dataset.action;
    const id = node.dataset.id;
    if (a === 'p-nurture-tab') {
      await loadTab(node.dataset.tab || 'overview');
      return true;
    }
    if (a === 'p-nurture-quick-intake') {
      const stamp = Date.now().toString().slice(-6);
      const res = await post(N + '/intake', {
        source_app_id: 'SKYNET',
        request_id: 'REQ-UI-' + stamp,
        assignment_rule_id: 'TW-RULE-001',
        auto_assign_seat: true,
        values: {
          hclueid: 'HCLUE-' + stamp,
          name: '天网体验客户' + stamp.slice(-3),
          phone: '1381234' + stamp.slice(-4),
          dealer: 'A0906',
          series: 'N6',
          leadStatus: '总部_高意向',
          preRating: '82',
        },
      });
      toast(`天网来件已处理：${res.receipt.status}（任务 ${res.task?.id || '—'}）`);
      if (res.task) {
        cache.taskDetail = await get(N + '/tasks/' + encodeURIComponent(res.task.id));
      }
      await loadTab(activeTab);
      return true;
    }
    if (a === 'p-nurture-task-view') {
      cache.taskDetail = await get(N + '/tasks/' + encodeURIComponent(id));
      rerender();
      return true;
    }
    if (a === 'p-nurture-task-smartfill') {
      await post(N + `/tasks/${encodeURIComponent(id)}/call`, { connected: true, call_mode: '人工外呼', duration_seconds: 95 });
      const res = await post(N + `/tasks/${encodeURIComponent(id)}/smart-fill`, {
        values: { contactStatus: '已接通' },
      });
      toast('已模拟接通并执行百炼智能填单，空白字段已回填');
      cache.taskDetail = await get(N + '/tasks/' + encodeURIComponent(id));
      await loadTab('workbench');
      return true;
    }
    if (a === 'p-nurture-task-followup') {
      await post(N + `/tasks/${encodeURIComponent(id)}/followup`, {
        values: {
          contactStatus: '已接通',
          visitResult: '意向线索下发',
          intentLevel: 'A',
          intentStore: 'A0906',
          intentCar: 'N6',
          visitDesc: '客户意向明确，申请下发门店跟进试驾。',
        },
      });
      toast('本轮回访已正式提交，已完成线索智能评级与下发模板判定');
      cache.taskDetail = await get(N + '/tasks/' + encodeURIComponent(id));
      await loadTab('workbench');
      return true;
    }
    if (a === 'p-nurture-task-delivery') {
      const res = await post(N + `/tasks/${encodeURIComponent(id)}/delivery`, {});
      toast(res.sent ? '下发已直接执行' : `已提交本租户管理员下发审核（${res.review?.id}）`);
      await loadTab('workbench');
      return true;
    }
    if (a === 'p-nurture-assign-seat') {
      await post(N + `/tasks/${encodeURIComponent(id)}/assign`, { agent_id: node.dataset.agent });
      toast('已为该培育任务指派坐席');
      await loadTab('reviews');
      return true;
    }
    if (a === 'p-nurture-dreview-act') {
      const act = node.dataset.act;
      await post(N + `/delivery-reviews/${encodeURIComponent(id)}/${act}`, act === 'reject' ? { reason: '门店信息需补充核对' } : {});
      toast(act === 'approve' ? '下发审核已通过并发起下发' : '下发审核已驳回原坐席');
      await loadTab('reviews');
      return true;
    }
    if (a === 'p-nurture-pkg') {
      await post(N + `/delivery-records/${encodeURIComponent(id)}/package`, {});
      toast('已按绑定模板生成并登记交接包下载凭据');
      await loadTab('intake');
      return true;
    }
    if (a === 'p-nurture-run-qi') {
      const res = await post(N + '/quality/run-scheduled', {});
      toast(`后台定时质检已执行，新增质检通话 ${res.inspected_count} 通`);
      await loadTab(activeTab);
      return true;
    }
    return false;
  }

  return { workspacePanel, action, loadTab };
}
