(function () {
  "use strict";

  const fixture = window.DPredictiveReviewFixtures;
  const initialized = new WeakSet();
  const tenants = new Map();
  const continuationSamples = new Map();
  const html = value => String(value ?? "").replace(/[&<>"']/g, char => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
  const areas = {
    monitor: "客户等待与刷新",
    rule: "预评分分配演示",
    followup: "原轮续拨演示",
    task: "任务保存与重呼核对"
  };
  const boundaries = {
    monitor: [
      ["正式前端", "在班长监控显示脱敏号码、所属任务或队列、等待时长、计时依据和提醒状态；显示状态来源、更新时间及刷新失败提示。"],
      ["沿用现有", "右上角的刷新座席状态入口、原任务状态和监控统计。刷新失败保留并标明上次状态。"],
      ["后台校验", "使用真实接听、桥接和挂机事件计时。用同通标识关联与去重。"]
    ],
    rule: [
      ["沿用现有", "在分配规则的培育策略中保存门槛、目标任务和一级兜底。"],
      ["正式处理", "缺分时继续匹配普通策略，再判断兜底；目标组忙时留原任务。正式页面通过现有分配结果反馈。"]
    ],
    followup: [
      ["沿用现有", "在培育工作台选中原任务，查看已保存的回访结论和本轮下发结果。"],
      ["正式前端", "下发失败或撤回后，在同一任务的下发结果旁显示「确认仍需跟进」。有权限的坐席或主管在这里确认。"],
      ["仅供演示", "在上方设置条件并加载到当前示例线索；到下方任务详情确认，查看同一线索的续拨结果。"]
    ],
    task: [
      ["沿用现有", "在预外呼任务中修改任务名称、号码池等设置。首呼和重呼共用号码池。"],
      ["后台校验", "保存同一任务后，核对 AliCTI 已有规则是否保留。共享日限和补导入防重由实际拨号、任务和回执验证。"]
    ]
  };
  const options = (choices, value) => choices.map(([key, label]) =>
    '<option value="' + html(key) + '"' + (key === value ? " selected" : "") + ">" + html(label) + "</option>"
  ).join("");
  const control = (name, label, content) => '<label class="d210-field"><span>' +
    html(label) + '</span>' + content + '</label>';
  const select = (name, label, choices, value) =>
    control(name, label, '<select name="' + name + '">' + options(choices, value) + "</select>");
  const button = (action, label, primary = false) =>
    '<button type="button" class="btn d210-btn' + (primary ? " d210-primary" : "") +
    '" data-d210-action="' + action + '">' + html(label) + "</button>";
  const result = (title, message) =>
    '<div class="d210-result" role="status"><strong>' + html(title) + '</strong><span>' +
    html(message) + "</span></div>";
  const badge = (label, tone = "standard") => '<span class="d210-badge d210-badge-' + tone + '">' + html(label) + '</span>';
  const block = (tone, label, content) => '<div class="d210-block d210-block-' + tone + '">' +
    badge(label, tone) + content + '</div>';
  const facts = entries => '<dl class="d210-facts">' + entries.map(([key, value, scope]) =>
    '<div><dt>' + html(key) + (scope ? ' ' + badge(scope, scope === "仅供演示" ? "demo" : "existing") : '') +
    '</dt><dd>' + html(value) + '</dd></div>'
  ).join("") + "</dl>";

  function session() {
    const context = window.DSession?.context();
    return context?.scope?.kind === "tenant" ? context : null;
  }

  function authorized(area, doc, context) {
    if (!context || context.scope.grant?.role === "reader") return false;
    if (area === "rule" && window.DApp?.currentPage() !== "PAGE-21011") return false;
    if (area === "rule") return window.DSession.allowed("PAGE-21011", context);
    const native = doc.defaultView.DNativeContext?.context;
    if (native?.scope?.id !== context.scope.id || native.account?.id !== context.account?.id) return false;
    const page = area === "task" ? "PAGE-2205" : "PAGE-2202";
    if (window.DApp?.currentPage() !== page || !window.DSession.allowed(page, context)) return false;
    return area !== "monitor" || doc.defaultView.TenantCallMonitor?.eligible() === true;
  }

  function stateFor(context) {
    const key = context.account.id + ":" + context.scope.id;
    if (!tenants.has(key)) {
      tenants.set(key, {
        monitor: { scenario: "answered", elapsed: 58, ended: "", alert: false, count: 0, refreshed: "10:00:58", stale: false },
        rule: { threshold: fixture.threshold, target: fixture.taskName, fallback: fixture.fallbackTask, sample: "high", status: "待判断", message: "保存规则后，可切换样例并查看本次分配结果。" },
        followup: stateForInitialFollowup(),
        task: { name: fixture.taskName, pool: fixture.pool, attempts: 2, retryRecorded: false, status: "已读取模拟任务", message: "变更任务名称或号码池后，可以回读同一供应商任务的规则。" }
      });
    }
    return tenants.get(key);
  }

  function monitorView(s) {
    const status = s.ended || (s.scenario === "unknown" ? "等待情况待核" : s.alert ? "客户等待超时" : "等待坐席");
    const basis = s.scenario === "unknown" ? "缺少客户实际接起时间" :
      s.scenario === "queue" ? "以入队时间近似，约晚 3～5 秒" : "客户实际接起";
    return block("demo", "仅供演示 · 操作控制", '<div class="d210-controls">' +
      select("scenario", "通话样例", fixture.waitCases, s.scenario) +
      button("reset-monitor", "读取样例") + button("advance-monitor", "经过 2 秒", true) +
      button("bridge", "模拟坐席接起") + button("hangup", "模拟客户挂机") + "</div>") +
      block("standard", "正式前端 · 客户等待提醒", facts([["客户号码", fixture.phone],
        ["所属任务或队列", s.scenario === "queue" ? fixture.queueName : fixture.taskName],
        ["等待时间", s.scenario === "unknown" ? "待核" : s.elapsed + " 秒"],
        ["计时依据", basis]]) +
      result(status, s.ended ? "等待已结束，当前提醒已解除。" :
        s.scenario === "unknown" ? "已有振铃状态，等实际接起时间补齐后再判断。" :
        s.alert ? "客户仍在线，座席尚未接上，请主管查看。" : "满 60 秒且客户仍在线、座席尚未接上时提醒。")) +
      block("demo", "仅供演示 · 去重核对", facts([["通话编号", fixture.callId], ["本通提醒次数", s.count]])) +
      block("demo", "仅供演示 · 切换刷新结果", '<div class="d210-controls">' + button("refresh-monitor", "模拟刷新成功") +
        button("fail-monitor", "模拟刷新失败") + "</div>") +
      block("standard", "正式前端 · 监控刷新反馈", facts([
        ["状态来源", "预测外呼和座席监控样例"], ["最后更新时间", s.refreshed],
        ["任务状态", "执行中", "沿用现有"], ["刷新状态", s.stale ? "查询失败，保留上次状态" : "已更新"]
      ]));
  }

  function ruleView(s) {
    return block("existing", "沿用现有 · 培育策略配置；此处用样例操作", '<div class="d210-controls">' +
      control("threshold", "预评级门槛（大于）", '<input name="threshold" type="number" required value="' + html(s.threshold) + '">') +
      select("target", "目标预外呼任务", [[fixture.taskName, fixture.taskName], ["重点客户预外呼", "重点客户预外呼"]], s.target) +
      select("fallback", "一级兜底任务", [[fixture.fallbackTask, fixture.fallbackTask], ["统一接入预外呼", "统一接入预外呼"]], s.fallback) +
      button("save-rule", "保存演示配置", true) + "</div>") +
      block("demo", "仅供演示 · 验证分配结果", '<div class="d210-controls">' + select("sample", "线索样例", [
        ["high", "预评 92 分"], ["available", "原高分任务有可用坐席"],
        ["busy", "预评 92 分，目标组忙"], ["ordinary", "缺评分，命中其他普通策略"],
        ["fallback", "缺评分，其他策略均未命中"], ["unknown", "其他决定性事实缺失"]
      ], s.sample) + button("assign", "按已保存规则判断") + "</div>" +
      facts([["线索编号", fixture.leadId], ["已保存门槛", "大于 " + s.threshold],
        ["已保存目标", s.target], ["已保存一级兜底", s.fallback],
        ...(s.waitingAssignment ? [["满组样例的原任务", s.waitingAssignment.target]] : [])]) + result(s.status, s.message) +
      '<div class="d210-controls">' + button("reset-assignment", "重置满组等待样例") + "</div>");
  }

  function followupView(s) {
    return block("demo", "仅供演示 · 切换原轮条件并查看续拨结果", '<div class="d210-controls">' +
      select("dispatch", "原轮下发结果", [
        ["withdrawn", "已撤回"], ["failed", "明确失败"], ["unknown", "结果未知"],
        ["sent", "已下发"], ["no", "未命中下发"]
      ], s.dispatch) +
      select("conclusion", "已保存回访结论", [["follow", "需要继续跟进"], ["none", "结论不明确"], ["stop", "停止跟进"]], s.conclusion) +
      select("eligible", "现有触达资格", [["yes", "符合"], ["no", "不符合"]], s.eligible) +
      button("evaluate", "加载到当前示例线索", true) + "</div>" +
      result(s.status, s.message) + '<div class="d210-controls">' +
      button("view-continuation", "查看下方任务详情") + button("reset-followup", "重置本例") + "</div>");
  }

  function taskView(s) {
    const groups = fixture.groups.map(group => "<tr><td>" + html(group.status) + "</td><td>" + html(group.max) +
      "</td><td>" + html(group.interval) + "</td><td>" + html(group.target) + "</td><td>" +
      html(group.source || "AliCTI 原生重呼") + "</td></tr>").join("");
    return block("existing", "沿用现有 · 任务编辑；此处用样例操作", '<div class="d210-controls">' +
      control("name", "任务名称", '<input name="name" required value="' + html(s.name) + '">') +
      select("pool", "首呼和重呼共用号码池", [[fixture.pool, fixture.pool], [fixture.sparePool, fixture.sparePool]], s.pool) +
      button("save-task", "保存任务其他设置", true) + "</div>") +
      block("demo", "仅供演示 · 对照供应商后台规则及后台校验结果", facts([
        ["供应商任务 ID", fixture.supplierTaskId], ["已保存的任务名称", s.name], ["已使用号码池", s.pool]
      ]) +
      '<table class="d210-table"><caption>规则由运营在 AliCTI 配置和回查；自建端无需新增此规则表</caption>' +
      '<thead><tr><th>呼叫状态</th><th>最多重呼</th><th>间隔</th><th>排期目标</th><th>安排来源</th></tr></thead><tbody>' +
      groups + "</tbody></table>" +
      '<div class="d210-controls">' +
      select("attempts", "同号今天实际拨打", [["1", "业务甲 1 次"], ["2", "业务甲、业务乙各 1 次"]], String(s.attempts)) +
      button("check-limit", "核对下一通日限") + button("retry-once", "模拟运营商限制后的补导入") +
      "</div>" + result(s.status, s.message));
  }

  const renderers = { monitor: monitorView, rule: ruleView, followup: followupView, task: taskView };

  function refreshMonitor(s, action, fields) {
    if (action === "reset-monitor") {
      Object.assign(s, { scenario: fields.scenario, elapsed: 58, ended: "", alert: false, count: 0, refreshed: "10:00:58", stale: false });
    } else if (action === "advance-monitor" && !s.ended) {
      s.elapsed += 2;
      if (s.elapsed >= 60 && s.scenario !== "unknown" && s.count === 0) {
        s.alert = true;
        s.count = 1;
      }
    } else if (action === "bridge" || action === "hangup") {
      s.ended = action === "bridge" ? "座席已接上" : "客户已挂机";
      s.alert = false;
    } else if (action === "refresh-monitor" || action === "fail-monitor") {
      s.stale = action === "fail-monitor";
      if (!s.stale) s.refreshed = "10:01:12";
    }
  }

  function applyRule(s, action, fields) {
    if (action === "save-rule") {
      if (!fields.threshold.trim() || !Number.isFinite(Number(fields.threshold))) {
        Object.assign(s, { status: "保存失败", message: "请填写有效的预评级门槛，保留原配置。" });
        return;
      }
      Object.assign(s, { threshold: Number(fields.threshold), target: fields.target, fallback: fields.fallback,
        status: "配置已保存", message: "本业务的门槛、目标和一级兜底已回读。" });
      return;
    }
    if (action === "reset-assignment") {
      delete s.waitingAssignment;
      Object.assign(s, { sample: "busy", status: "满组样例已重置", message: "按已保存规则重新判断。" });
      return;
    }
    s.sample = fields.sample;
    if (s.sample === "unknown") {
      Object.assign(s, { status: "待处理", message: "缺少其他决定性事实，先保留当前分配状态。" });
    } else if (s.sample === "ordinary") {
      Object.assign(s, { status: "沿普通策略分配", message: "缺评分，已命中可判定的普通策略。" });
    } else if (s.sample === "fallback") {
      Object.assign(s, { status: "进入一级兜底", message: s.fallback });
    } else if (s.sample === "available") {
      const assignment = s.waitingAssignment;
      if (!assignment) {
        Object.assign(s, { status: "尚未分配等待任务", message: "先选择目标组忙的样例，生成原任务等待记录。" });
        return;
      }
      const repeated = assignment.ready;
      assignment.ready = true;
      Object.assign(s, { status: repeated ? "原任务已有拨号安排" : "原任务可安排拨号",
        message: assignment.target + (repeated ? " · 保留原拨号安排。" : " · 沿用原分配，仅安排一次。") });
    } else if (s.sample === "busy" && s.waitingAssignment) {
      const assignment = s.waitingAssignment;
      Object.assign(s, { status: assignment.ready ? "原任务已有拨号安排" : "原任务等待拨号",
        message: assignment.target + " · 保留该线索原分配。" });
    } else if (92 <= s.threshold) {
      Object.assign(s, { status: "高分策略未命中", message: "92 分未超过已保存门槛，继续判断其他普通策略。" });
    } else {
      const busy = s.sample === "busy";
      if (busy) s.waitingAssignment = { target: s.target, ready: false };
      Object.assign(s, { status: busy ? "原任务等待拨号" : "已选目标任务",
        message: s.target + (busy ? " · 目标组暂忙，客户尚未被拨打。" : " · 使用本次评分 92 分。") });
    }
  }

  function evaluateFollowup(s, action, fields) {
    if (action === "reset-followup") {
      Object.assign(s, stateForInitialFollowup());
      return;
    }
    if (s.round) {
      Object.assign(s, { status: "已有下一轮", message: "重复确认不会再安排一轮。" });
      return;
    }
    Object.assign(s, { dispatch: fields.dispatch, conclusion: fields.conclusion, eligible: fields.eligible });
    if (s.dispatch === "unknown") {
      Object.assign(s, { status: "原轮等待", message: "下发结果未知，等待核对回执。" });
    } else if (s.dispatch === "sent" || s.eligible === "no" || s.conclusion === "stop") {
      Object.assign(s, { status: "停止自动续培", message: s.dispatch === "sent" ? "本轮已下发。" : "原轮结论或触达资格不允许继续。" });
    } else if (s.conclusion !== "follow") {
      Object.assign(s, { status: "原轮等待", message: "回访未明确需要继续跟进。" });
    } else if (["failed", "withdrawn"].includes(s.dispatch) && action !== "confirm") {
      Object.assign(s, { status: "原轮等待人工确认", message: "下发已失败或撤回，坐席或主管确认后才安排下一轮。" });
    } else {
      Object.assign(s, { round: "第 2 轮", status: "已沿原任务安排下一轮", message: "沿用已保存的回访结论和现有触达资格。" });
    }
  }

  function stateForInitialFollowup() {
    return { dispatch: "withdrawn", conclusion: "follow", eligible: "yes", round: "",
      status: "等待加载示例", message: "先在下方培育工作台选中线索，再将上方条件加载到当前任务。" };
  }

  const continuationStatus = {
    withdrawn: "已撤回", failed: "明确失败", unknown: "结果未知", sent: "已下发", no: "未命中下发"
  };
  const storedVisit = { follow: "需要继续跟进", none: "结论不明确", stop: "停止跟进" };

  function continuationKey(context, taskId, roundId) {
    return JSON.stringify([context.scope.id, taskId, roundId]);
  }

  function continuationPanel(state, taskId, roundNumber) {
    if (!state) return '<p class="d210-continuation-hint">此处展示本轮下发结果。可在上方「原轮续拨演示」为当前示例线索加载演示条件。</p>';
    const canConfirm = !state.round && state.status === "原轮等待人工确认";
    return badge("正式操作位置 · 模拟数据") +
      facts([["原任务", taskId], ["原轮次", "第 " + roundNumber + " 轮"], ["下发结果", continuationStatus[state.dispatch]],
        ["已保存回访结论", storedVisit[state.conclusion]], ["现有触达资格", state.eligible === "yes" ? "符合" : "不符合"],
        ["最新安排", state.round || "尚未安排下一轮"]]) +
      result(state.status, state.message) +
      (canConfirm ? button("confirm-continuation", "确认仍需跟进", true) : "");
  }

  function syncContinuationPanel(host, context) {
    const { d210Task, d210Round, d210RoundNumber } = host.dataset;
    const record = continuationSamples.get(continuationKey(context, d210Task, d210Round));
    host.innerHTML = continuationPanel(record, d210Task, Number(d210RoundNumber) || 1);
  }

  function handleWorkbenchContinuation(action, context, fields, state, doc) {
    const host = doc.querySelector("[data-d210-workbench-next]");
    if (!host) {
      Object.assign(state, { status: "请先选中示例线索", message: "在下方培育队列选中一条线索后再加载条件。" });
      return;
    }
    const { d210Task, d210Round, d210RoundNumber } = host.dataset;
    const key = continuationKey(context, d210Task, d210Round);
    if (action === "view-continuation") {
      host.scrollIntoView({ block: "center" });
      host.focus({ preventScroll: true });
      return;
    }
    if (action === "reset-followup") {
      continuationSamples.delete(key);
      Object.assign(state, stateForInitialFollowup(), { status: "当前示例已重置" });
    } else {
      const sample = continuationSamples.get(key) || stateForInitialFollowup();
      evaluateFollowup(sample, "evaluate", fields);
      if (sample.round) sample.round = "第 " + ((Number(d210RoundNumber) || 1) + 1) + " 轮";
      continuationSamples.set(key, sample);
      Object.assign(state, { dispatch: fields.dispatch, conclusion: fields.conclusion, eligible: fields.eligible,
        status: "已加载当前示例线索", message: "请在下方任务 " + d210Task + " 的「本轮下发结果」查看状态。"
      });
    }
    syncContinuationPanel(host, context);
  }

  function renderContinuation(record, doc) {
    const context = session();
    if (!record || !record.taskId || !record.roundId || !authorized("followup", doc, context)) return "";
    connect(doc);
    const roundNumber = Number(record.skynet?.roundNumber || record.roundNumber) || 1;
    const sample = continuationSamples.get(continuationKey(context, record.taskId, record.roundId));
    return '<section class="d210-panel" tabindex="-1" aria-label="本轮下发结果与续拨" data-d210-workbench-next data-d210-task="' +
      html(record.taskId) + '" data-d210-round="' + html(record.roundId) +
      '" data-d210-round-number="' + html(roundNumber) + '">' +
      continuationPanel(sample, record.taskId, roundNumber) + '</section>';
  }

  function updateTask(s, action, fields) {
    if (action === "save-task") {
      if (!fields.name.trim()) {
        Object.assign(s, { status: "保存失败", message: "请输入任务名称，原配置仍可核对。" });
        return;
      }
      Object.assign(s, { name: fields.name.trim(), pool: fields.pool,
        status: "任务已保存", message: "已回读同一模拟任务，两组规则仍完整。" });
    } else if (action === "check-limit") {
      s.attempts = Number(fields.attempts);
      Object.assign(s, s.attempts >= 2 ?
        { status: "第三通已拦截", message: "模拟同一号码今天已由两个业务各拨一次，已达到每日 2 次上限。" } :
        { status: "日限允许本次拨打", message: "模拟同号只拨过一次，拨号仍须通过其他既有规则。" });
    } else if (action === "retry-once") {
      const alreadyRecorded = s.retryRecorded;
      s.retryRecorded = true;
      Object.assign(s, { status: alreadyRecorded ? "沿用已有重呼安排" : "已记录原轮唯一重呼安排",
        message: "模拟符合补导入资格的失败事件，实际拨打仍须通过每日上限检查。" });
    }
  }

  const dispatch = { monitor: refreshMonitor, rule: applyRule, task: updateTask };

  function connect(doc) {
    if (initialized.has(doc)) return;
    initialized.add(doc);
    doc.addEventListener("click", event => {
      const action = event.target.closest("[data-d210-action]");
      const workbench = action?.closest("[data-d210-workbench-next]");
      if (workbench && action.dataset.d210Action === "confirm-continuation") {
        const context = session();
        if (!authorized("followup", doc, context) || action.disabled) return;
        const { d210Task, d210Round, d210RoundNumber } = workbench.dataset;
        const sample = continuationSamples.get(continuationKey(context, d210Task, d210Round));
        if (!sample || sample.round || sample.status !== "原轮等待人工确认") return;
        evaluateFollowup(sample, "confirm", sample);
        if (sample.round) sample.round = "第 " + ((Number(d210RoundNumber) || 1) + 1) + " 轮";
        syncContinuationPanel(workbench, context);
        workbench.focus({ preventScroll: true });
        return;
      }
      const panel = action?.closest("[data-d210-area]");
      if (!panel) return;
      const context = session();
      const area = panel.dataset.d210Area;
      if (!authorized(area, doc, context)) return;
      const values = Object.fromEntries([...panel.querySelectorAll("input[name], select[name]")].map(field => [field.name, field.value]));
      const state = stateFor(context)[area];
      if (area === "followup") handleWorkbenchContinuation(action.dataset.d210Action, context, values, state, doc);
      else dispatch[area](state, action.dataset.d210Action, values);
      panel.querySelector(".d210-content").innerHTML = renderers[area](state);
      panel.querySelector('[data-d210-action="' + action.dataset.d210Action + '"]')?.focus({preventScroll: true});
    });
    if (!doc.querySelector("[data-d210-style]")) {
      const style = doc.createElement("style");
      style.setAttribute("data-d210-style", "");
      style.textContent =
        ".d210-panel{box-sizing:border-box;margin:12px 0 18px;padding:12px 16px;border:1px solid #dbe4f0;border-radius:8px;background:#fff;color:#243953;font:14px/1.55 system-ui,sans-serif}" +
        ".d210-panel summary{cursor:pointer;font-weight:600}.d210-panel summary small{margin-left:10px;color:#596f8c;font-weight:400}" +
        ".d210-content{padding-top:12px}.d210-controls{display:flex;flex-wrap:wrap;align-items:flex-end;gap:9px;margin:8px 0 12px}" +
        ".d210-field{display:grid;gap:4px;font-size:13px}.d210-field input,.d210-field select{min-height:34px;border:1px solid #c8d4e4;border-radius:5px;padding:4px 8px;color:inherit;background:#fff;font:inherit}" +
        ".d210-btn{padding:5px 11px;min-height:34px;border:1px solid #cad7e7;border-radius:5px;background:#fff;color:#174b84;cursor:pointer;font:inherit}.d210-panel button.d210-primary,.d210-panel button.d210-primary:hover,.d210-panel button.d210-primary:focus{background:#176bd4;border-color:#176bd4;color:#fff}" +
        ".d210-facts{display:flex;gap:12px 24px;flex-wrap:wrap;margin:9px 0}.d210-facts dt{font-size:12px;color:#536780}.d210-facts dd{margin:0;font-weight:500}" +
        ".d210-result{display:flex;flex-wrap:wrap;gap:6px 12px;margin:10px 0;padding:8px 12px;background:#eff5ff;border-left:3px solid #176bd4}" +
        ".d210-table{width:100%;border-collapse:collapse;text-align:left}.d210-table caption{text-align:left;margin:8px 0;color:#536780}.d210-table th,.d210-table td{padding:6px 8px;border-bottom:1px solid #e0e9f3}" +
        ".d210-legend{display:grid;gap:4px;padding:9px 0 11px;margin:0 0 10px;border-bottom:1px solid #e0e9f3}.d210-legend p{margin:0}" +
        ".d210-block{margin:8px 0;padding:8px 10px;border:1px solid #e0e9f3;border-radius:6px}.d210-block-demo{background:#fffaf0;border-style:dashed;border-color:#d7c49c}" +
        ".d210-badge{display:inline-block;margin-right:6px;padding:1px 6px;border-radius:4px;background:#e8f1ff;color:#214e84;font-size:12px;font-weight:600}.d210-badge-demo{background:#ffefcf;color:#774600}.d210-badge-existing{background:#eaf0f2;color:#40596a}";
      doc.head.appendChild(style);
    }
  }

  function render(area, doc = document) {
    const context = session();
    if (!authorized(area, doc, context)) return "";
    connect(doc);
    const legend = '<div class="d210-legend" aria-label="开发范围说明">' + boundaries[area].map(([label,text]) =>
      '<p>' + badge(label, label === "沿用现有" ? "existing" : "standard") + html(text) + '</p>'
    ).join("") + '</div>';
    return '<details class="d210-panel" data-d210-area="' + area + '"><summary>' + areas[area] +
      '<small>2.1.0 · 模拟数据与开发范围</small></summary>' + legend + '<div class="d210-content">' +
      renderers[area](stateFor(context)[area]) + "</div></details>";
  }

  window.DPredictiveReview = { render, renderContinuation };
})();
