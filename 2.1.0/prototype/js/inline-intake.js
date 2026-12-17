(() => {
  'use strict';

  const processingReceipts = new Map();
  let receiptToOpen = null;
  const esc = value => DUI.esc(value);

  function identity(context) {
    return context ? `${context.account?.id}|${context.scope?.id}` : '';
  }

  function matchesContext(options, doc) {
    const {id, frame, context} = options;
    const session = window.DSession;
    const actual = session?.context();
    return !!doc?.defaultView && frame.isConnected && !frame.hidden &&
      ['PAGE-2203', 'PAGE-2204', 'PAGE-2226'].includes(id) && window.DApp?.currentPage() === id &&
      actual?.scope.kind === 'tenant' &&
      identity(actual) === identity(context) && identity(actual) === identity(doc.defaultView.DNativeContext?.context) &&
      session.allowed(id, actual) && window.DRolePermissions?.moduleEnabled('cloud', actual);
  }

  function canMount(options, doc) {
    return matchesContext(options, doc) && DSession.roleKey(options.context).endsWith('_admin');
  }

  function persistSkynet(state, mutate, creating) {
    const review = window.DReview21;
    if (!state || !review.isLatest(state)) return {error: '当前租户资料已变化，请刷新后再操作。'};
    const previousReceipts = structuredClone(state.skynetReceipts);
    const previousRecords = creating ? null : structuredClone(state.records);
    const previousRotation = creating ? undefined : structuredClone(state.skynetSeatRotation);
    const previousSeatCounts = creating ? [] : (state.seats || []).map(seat => ({
      seat, hadCount:Object.hasOwn(seat,'newCount'), newCount:seat.newCount
    }));
    function restore() {
      if (previousReceipts === undefined) delete state.skynetReceipts;
      else state.skynetReceipts = previousReceipts;
      if (creating) return;
      state.records = previousRecords;
      if (previousRotation === undefined) delete state.skynetSeatRotation;
      else state.skynetSeatRotation = previousRotation;
      for (const {seat,hadCount,newCount} of previousSeatCounts) {
        if (hadCount) seat.newCount = newCount;
        else delete seat.newCount;
      }
    }
    try {
      const result = mutate();
      if (result.duplicate) return result;
      if (!result.error && review.save(state)) return result;
      restore();
      return result.error ? result : {
        error:review.saveFailure(state,'天网来件未保存，请重试。'), saveFailed:review.isLatest(state)
      };
    } catch (_) {
      restore();
      return {error: '天网来件未保存，请重试。'};
    }
  }

  function manualAllocationRules(context, categoryId) {
    if (!DSkynetIntake.canSubmit(context)) return [];
    const state = DReview21.state({reload:true});
    const settings = window.DSkynetConfig;
    if (state?.tenant !== context.scope.id || !DReview21.isLatest(state)) return [];
    return settings.rulesForCategory(settings.read(state),categoryId)
      .filter(rule=>rule.id && rule.version && (!rule.tenantId || rule.tenantId===context.scope.id) &&
        (!rule.brandId || rule.brandId===context.scope.tenant.brandId))
      .map(({id,name,version})=>({id,name,version}));
  }

  function manualBatchFieldValue(field, value) {
    if (!field.options?.length || value == null || value === '') return value;
    const normalize = input => {
      const canonical = DSkynetIntake.canonicalOption(field,input);
      if (canonical) return canonical.value;
      const matches = field.options.filter(option=>option.label === input);
      return matches.length===1 ? matches[0].value : input;
    };
    return field.type === 'multiselect' ? DSkynetIntake.multiselectValues(value).map(normalize) : normalize(value);
  }

  function manualBatchPayload(profile, row, importFields) {
    const values = row.importedValues || {};
    const businessValues = Object.fromEntries(importFields.filter(field=>field?.businessKey &&
      Object.hasOwn(values,field.key)).map(field=>[field.businessKey,values[field.key]]));
    const payload = Object.fromEntries(profile.fields.map(field=>[
      field.key,manualBatchFieldValue(field,(field.sourceFieldId ? values[field.sourceFieldId] : undefined) ??
        businessValues[field.businessKey] ?? values[field.businessKey] ?? values[field.key])
    ]));
    return {...payload,originalKey:payload.originalKey || row.externalDocumentId,name:row.name,phone:row.phone};
  }

  function validateManualBatchRow(profile, row, importFields) {
    return DSkynetIntake.validateImportValues(profile,manualBatchPayload(profile,row,importFields));
  }

  function routeManualBatch(batch, ruleId, nativeWindow) {
    const context = DSession.context();
    const frame = nativeWindow?.frameElement;
    const rows = Array.isArray(batch?.rows) ? batch.rows : [];
    if (!batch?.id || !frame || !matchesContext({id:'PAGE-2204',frame,context},nativeWindow.document) ||
        !DSkynetIntake.canSubmit(context) || batch.tenantId !== context.scope.id ||
        batch.brandId !== context.scope.tenant.brandId) {
      return {routed:0,failed:rows.length,error:'当前批次不能使用本租户分配规则。'};
    }
    const state = DReview21.state();
    if (!state || !DReview21.isLatest(state)) {
      return {routed:0,failed:0,pending:rows.length,error:'当前租户资料已变化，请刷新后再操作。'};
    }
    const allocationRules = manualAllocationRules(context,batch.businessType);
    const selected = allocationRules.find(rule=>rule.id===ruleId);
    if (!ruleId || !batch.assignmentRuleId || !batch.assignmentRuleVersion) {
      return {routed:0,failed:0,pending:rows.length,error:'未指定有效分配规则，本批不执行分配。'};
    }
    if (batch.assignmentRuleId !== ruleId || !selected || selected.version !== batch.assignmentRuleVersion) {
      return {routed:0,failed:0,pending:rows.length,error:'本批确认的分配规则版本已变化，请核对原批次。'};
    }
    const log = window.DBatchFailureLog;
    const attemptId = crypto.randomUUID();
    function markFailures(failures) {
      for (const {row,reason,requestId} of failures) {
        log?.record(context,'assignment',{key:'file:' + batch.id + ':' + row.id + ':' + attemptId,
          reason,batchId:batch.id,leadCode:row.externalDocumentId,rowNumber:row.sourceLine,
          requestId:requestId || batch.id});
      }
    }
    function failBatch(reason) {
      markFailures(rows.map(row=>({row,reason})));
      return {routed:0,failed:rows.length,error:reason};
    }
    const profile = window.DSkynetConfig.intakeFieldProfile(context,batch.businessType);
    const failures = [];
    const result = persistSkynet(state,()=>{
      let routed = 0, failed = 0, pending = 0;
      for (const [index,row] of rows.entries()) {
        const payload = manualBatchPayload(profile,row,batch.importFields || []);
        const requestId = 'FILE-' + batch.id + '-' + (index+1);
        const start = DSkynetIntake.start(state,context,{
          ...payload,
          categoryId:batch.businessType,assignmentRuleId:selected.id,sourceApplicationId:'MANUAL-BATCH',
          requestId
        });
        if (!start.receipt) {
          if (explicitIntakeRejection(start.error)) failures.push({row,reason:start.error,requestId});
          else pending++;
          continue;
        }
        if (!start.duplicate) {
          start.receipt.importBatchId = batch.id;
          start.receipt.importBatchRowId = row.id;
          if (Number.isSafeInteger(row.sourceLine) && row.sourceLine > 0) start.receipt.sourceLine = row.sourceLine;
        }
        const processed = DSkynetIntake.process(state,context,start.receipt.id,nativeWindow);
        if (!processed.receipt) pending++;
        else {
          const receipt = processed.receipt;
          if (log?.receiptFailure(receipt) || log?.confirmedAllocationFailure(receipt.nurtureProcessing?.allocation)) failed++;
          else if (receipt.status === '待处理' || receipt.nurtureProcessing?.waitingForTarget ||
              receipt.nurtureProcessing?.waitingForDeliveryTarget) pending++;
          else routed++;
        }
      }
      return {routed,failed,pending};
    },false);
    if (result.error) return result.saveFailed ? failBatch(result.error) :
      {routed:0,failed:0,pending:rows.length,error:result.error};
    markFailures(failures);
    return {routed:result.routed,failed:result.failed+failures.length,pending:result.pending};
  }

  function explicitIntakeRejection(error) {
    return [
      '请输入 1 至 100 字的请求标识。','请选择当前可用的来件来源。','必须传入分配规则 ID。',
      '所选分配规则在当前租户不可用。','所选分配规则与来件二级分类不一致。','请选择当前目录中可用的二级分类。'
    ].includes(error);
  }

  function completeSkynetReceipt(creator, receiptId, update, startIfIdle = true) {
    const key = JSON.stringify([creator.scope.id, receiptId]);
    if (processingReceipts.has(key)) {
      processingReceipts.get(key).push(update);
      return;
    }
    if (!startIfIdle) return;
    processingReceipts.set(key, [update]);
    setTimeout(() => {
      const callbacks = processingReceipts.get(key);
      processingReceipts.delete(key);
      const actual = DSession.context();
      if (identity(actual) !== identity(creator) || !DSkynetIntake.canSubmit(actual)) return;
      const nativeWindow = document.querySelector('iframe[data-native-module="cloud"]')?.contentWindow;
      const state = DReview21.state({reload:true});
      const result = persistSkynet(state, () => DSkynetIntake.process(state, actual, receiptId, nativeWindow), false);
      callbacks.forEach(callback => callback(result));
      if (result.receipt && DApp.currentPage() === 'PAGE-2204') {
        const detail = nativeWindow?.document.querySelector('[data-skynet-batch-detail]');
        nativeWindow?.RouteRuntime?.refreshCurrent();
        if (detail?.dataset.skynetBatchDetail === receiptId) {
          nativeWindow.FourNodeWorkspace?.showBatchReceipt(receiptId, result.receipt.sourceApplicationId);
        }
      }
      if (result.receipt && nativeWindow?.frameElement && DApp.currentPage() === 'PAGE-2226') {
        const options = {id:'PAGE-2226',frame:nativeWindow.frameElement,context:actual};
        if (canMount(options,nativeWindow.document)) mountIntakeTasks(options,nativeWindow.document);
      }
    }, 720);
  }

  function receiptDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? '—' :
      new Intl.DateTimeFormat('zh-CN', {timeZone:'Asia/Shanghai', dateStyle:'short', timeStyle:'short'}).format(date);
  }

  function taskDisposition(receipt, task) {
    if (window.DReview21Intake.receiptStatus(receipt.status) !== '已接收') return '—';
    if (receipt.needsNurture === false || task?.needsNurture === false) return '无需培育';
    if (!task?.taskId) return '任务结果待核';
    if (task.ownerId) return '已分配';
    if (task.taskStatus === '待接听') return '等待接听';
    if (task.taskStatus === '未接听') return '未接听';
    if (task.requiredMode === 'AI 外呼') return 'AI 执行待核';
    if (task.taskStatus === '待分配') return '等待分配';
    return '待安排';
  }

  function manualBatchOperatorSeat(context, state) {
    if (!DSession.roleKey(context).endsWith('_ops') || !state?.seatId ||
        state.tenant !== context.scope.id || !window.DReview21?.isLatest(state)) return '';
    const seats = (state.seats || []).filter(seat => seat.id === state.seatId && seat.tenant === state.tenant);
    const [seat] = seats;
    return seats.length === 1 && seat.accountId === context.account.id && seat.enabled &&
      seat.bindingState === '已关联' ? seat.id : '';
  }

  function ownManualBatchTasks(context, state) {
    const own = new Set(), seen = new Set();
    const seatId = manualBatchOperatorSeat(context,state);
    const service = window.DSkynetIntake;
    if (!seatId || !service || !Array.isArray(state.records)) return own;
    for (const task of state.records) {
      if (!task?.taskId || !service.isTask(task) || !service.inScope(context,task)) continue;
      if (seen.has(task.taskId)) own.delete(task.taskId);
      else if (task.ownerId === seatId) own.add(task.taskId);
      seen.add(task.taskId);
    }
    return own;
  }

  function manualBatchOwnedRowIds(frameWindow,batch) {
    const frame = frameWindow?.frameElement;
    const context = frameWindow?.DNativeContext?.context;
    const id = window.DApp?.currentPage();
    if (!frame || !['PAGE-2203','PAGE-2204'].includes(id) ||
        id === 'PAGE-2203' && frameWindow.RouteRuntime?.snapshot?.()?.key !== 'customer-directory' ||
        !matchesContext({id,frame,context},frameWindow.document) ||
        !batch?.manualBatch || !batch.ruleDriven || !batch.id ||
        batch.tenantId !== context.scope.id || batch.brandId !== context.scope.tenant.brandId ||
        String(batch.enterpriseId) !== String(context.scope.tenant.enterpriseId) ||
        !Array.isArray(batch.rows)) return [];
    const state = window.DReview21?.state({reload:true});
    const own = ownManualBatchTasks(context,state);
    if (!own.size) return [];
    const service = window.DSkynetIntake;
    const fileRows = new Map(), receipts = new Map();
    for (const row of batch.rows) {
      if (row?.id) fileRows.set(row.id,!fileRows.has(row.id));
    }
    for (const receipt of state.skynetReceipts || []) {
      const id = receipt?.importBatchRowId;
      if (receipt?.sourceApplicationId !== 'MANUAL-BATCH' || receipt.importBatchId !== batch.id ||
          !fileRows.get(id) || !service.inScope(context,receipt)) continue;
      receipts.set(id,!receipts.has(id) && service.canRead(context,receipt) && own.has(receipt.taskId));
    }
    return [...receipts.keys()].filter(id=>receipts.get(id));
  }

  function skynetImportCounts(receipt) {
    if (!receipt.completedAt) return null;
    const validation = receipt.trace?.find(step => step.nodeId === 'fields');
    if (validation?.branch === 'invalid') return {success:0, failed:1};
    if (validation?.branch === 'valid' || (!validation && receipt.mapped && receipt.taskId)) {
      return {success:1, failed:0};
    }
    return null;
  }

  function directoryImportBatches(frameWindow) {
    const frame = frameWindow?.frameElement;
    const context = frameWindow?.DNativeContext?.context;
    if (!frame || frameWindow.RouteRuntime?.snapshot?.()?.key !== 'customer-directory' ||
        !matchesContext({id:'PAGE-2203',frame,context},frameWindow.document)) return [];
    const service = window.DSkynetIntake;
    if (!service?.canRead(context)) return [];
    const state = window.DReview21?.state({reload:true});
    const tenantId = context.scope.id;
    const {enterpriseId,brandId} = context.scope.tenant;
    const normalizePhone = frameWindow.CustomerDirectory?.normalizePhone;
    if (state?.tenant !== tenantId || !enterpriseId || !brandId || !normalizePhone) return [];
    const operator = DSession.roleKey(context).endsWith('_ops');
    const ownSeat = operator ? manualBatchOperatorSeat(context,state) : '';
    if (operator && !ownSeat) return [];

    const tasks = new Map(), receipts = new Map();
    for (const task of state.records || []) {
      if (!task?.taskId || !service.isTask(task) || !service.inScope(context,task)) continue;
      tasks.set(task.taskId,tasks.has(task.taskId) ? null : task);
    }
    for (const receipt of state.skynetReceipts || []) {
      if (!receipt?.id || !service.canRead(context,receipt)) continue;
      receipts.set(receipt.id,receipts.has(receipt.id) ? null : receipt);
    }
    const owners = new Map((state.seats || []).filter(seat => seat.tenant === tenantId)
      .map(seat => [seat.id,seat.accountId]));

    return [...receipts.values()].flatMap(receipt => {
      if (!receipt?.requestId || receipt.importBatchId || receipt.sourceApplicationId === 'MANUAL-BATCH' ||
          skynetImportCounts(receipt)?.success !== 1) return [];
      const phone = normalizePhone(receipt.values?.phone);
      if (!phone) return [];
      const candidate = tasks.get(receipt.taskId);
      const task = candidate && candidate.id === receipt.recordId ? candidate : null;
      if (operator && task?.ownerId !== ownSeat) return [];
      const sourceLabel = receipt.source || '来源未记录';
      const mode = task?.requiredMode || task?.callMode || '';
      const createdAt = typeof receipt.receivedAt === 'string' ? receipt.receivedAt : '';
      return [{
        id:receipt.id, name:receipt.requestId, tenantId, enterpriseId, brandId, createdAt, sourceLabel,
        rows:[{
          id:receipt.id, phone, name:receipt.values?.name || '', businessType:receipt.categoryId,
          businessTypeLabel:receipt.category, externalDocumentId:receipt.sourceLeadCode || receipt.originalKey,
          method:mode === 'AI 外呼' ? 'AI外呼' : mode, taskId:task?.taskId || '',
          taskName:task?.skynet?.processing?.targetTaskName || task?.taskName || '',
          followup:task?.taskStatus || receipt.status || '未记录', ownerId:owners.get(task?.ownerId) || '',
          sourceLabel, history:[], calls:[]
        }]
      }];
    });
  }

  function batchReceiptTasks(context, state) {
    const service = window.DSkynetIntake;
    const tasks = new Map();
    for (const task of state.records || []) {
      if (!task?.taskId || !task.id || !service.isTask(task) || !service.inScope(context,task) ||
          task.enterpriseId && String(task.enterpriseId) !== String(context.scope.tenant.enterpriseId)) continue;
      tasks.set(task.taskId,tasks.has(task.taskId) ? null : task);
    }
    return tasks;
  }

  function batchReceiptTask(tasks, receipt, own) {
    const task = tasks.get(receipt.taskId);
    return task && task.id === receipt.recordId && (!own || own.has(receipt.taskId)) ? task : null;
  }

  function readSkynetReceipts(context, state) {
    const service = window.DSkynetIntake;
    if (!service?.canRead(context)) return [];
    const config = service.configuration(context);
    const operator = DSession.roleKey(context).endsWith('_ops');
    const own = operator ? ownManualBatchTasks(context,state) : null;
    const tasks = batchReceiptTasks(context,state);
    return (state.skynetReceipts || []).filter(receipt => service.canRead(context, receipt) &&
      (!own || receipt.sourceApplicationId !== 'MANUAL-BATCH' || batchReceiptTask(tasks,receipt,own))).map(receipt => {
      const task = batchReceiptTask(tasks,receipt,own);
      const seat = task?.ownerId ? state.seats.find(row => row.id === task.ownerId && row.tenant === state.tenant) : null;
      const processing = receipt.nurtureProcessing;
      const target = task?.skynet.processing?.targetTaskId ? task.skynet.processing : processing;
      const sourceLabel = receipt.source || '天网';
      const counts = skynetImportCounts(receipt);
      const importFailure = counts?.failed === 1 ? window.DBatchFailureLog?.receiptFailure?.(receipt) : null;
      const taskStatus = task?.taskStatus || processing?.status;
      const delivery = task && service.deliveryState?.(task);
      const deliveryStatus = delivery?.status === '已下发' ?
        (delivery.trigger === 'automatic' ? '已自动下发（模拟）' : '已下发（模拟）') : delivery?.status;
      const deliveryTarget = delivery?.target;
      const receivingTenants = delivery?.targets?.map(item=>item.label).join('、');
      const pendingReason = taskStatus === '待处理' ? task?.waitReason : '';
      const cold = task?.skynet.coldTransfer;
      const disposition = deliveryStatus ? [...new Set([taskStatus,deliveryStatus,seat?.name].filter(Boolean))].join(' · ') :
        task?.ownerId ? [taskStatus || receipt.status,seat?.name].filter(Boolean).join(' · ') :
        [taskStatus || receipt.status,processing?.destination].filter(Boolean).join(' · ');
      return {
        kind:'receipt', skynet:true, batchId:receipt.id, importBatchId:receipt.importBatchId,
        importBatchRowId:receipt.importBatchRowId,
        ...(Number.isSafeInteger(receipt.sourceLine) && receipt.sourceLine > 0 ? {sourceLine:receipt.sourceLine} : {}),
        name:receipt.requestId, at:receipt.receivedAt,
        receiptSource:receipt.sourceApplicationId, sourceApplicationId:receipt.sourceApplicationId,
        sourceLabel, receiptStatus:receipt.status, counts,
        ...(counts?.failed === 1 ? {
          importFailureReason:importFailure?.reason || receipt.trace?.find(step=>step.nodeId==='fields' && step.branch==='invalid')?.reason || receipt.reason,
          importFailureAt:receipt.completedAt
        } : {}),
        categoryId:receipt.categoryId, categoryName:receipt.category, originalKey:receipt.originalKey, disposition,
        leadCode:receipt.sourceLeadCode || receipt.originalKey || receipt.localLeadCode,
        leadName:receipt.values?.name, leadPhone:receipt.values?.phone,
        details:[
          ['批次编号', receipt.id], ['请求标识', receipt.requestId], ['来源', sourceLabel], ['接入应用编号', receipt.sourceApplicationId],
          ['二级分类', receipt.category], ['本地线索编码', receipt.localLeadCode ?? receipt.originalKey],
          ['传入线索编码', receipt.sourceLeadCode ?? receipt.originalKey], ['接入时间', receiptDate(receipt.receivedAt)],
          ['清洗完成时间', receiptDate(receipt.completedAt)], ['清洗结果', receipt.status], ['处理原因', receipt.reason],
          ['接入指定分配规则', receipt.assignmentRuleName], ['分配规则 ID', receipt.assignmentRuleId], ['分配规则版本', receipt.assignmentRuleVersion],
          ...(receipt.taskRelation === '接续在途任务' ? [
            ['原任务绑定分配规则', receipt.taskAssignmentRuleName || task?.skynet.assignmentRuleName],
            ['原任务分配规则 ID', receipt.taskAssignmentRuleId || task?.skynet.assignmentRuleId],
            ['原任务分配规则版本', receipt.taskAssignmentRuleVersion || task?.skynet.assignmentRuleVersion]
          ] : []),
          ['任务处理', receipt.taskRelation], ['培育任务', receipt.taskId], ['原轮次', receipt.roundId],
          ['本次命中培育模板', receipt.matchedTemplateName], ['本次命中培育模板版本', receipt.matchedTemplateVersion],
          ['本次命中下发模板', receipt.matchedDeliveryTemplateName], ['本次命中下发模板版本', receipt.matchedDeliveryTemplateVersion],
          ['原任务绑定培育模板', receipt.nurtureTemplateName || task?.skynet.nurtureTemplateName],
          ['原任务绑定培育模板版本', receipt.nurtureTemplateVersion],
          ['原任务绑定下发模板', receipt.deliveryTemplateName || task?.skynet.deliveryTemplateName],
          ['原任务绑定下发模板版本', receipt.deliveryTemplateVersion],
          ['当前待处理原因',pendingReason],
          ['目标外呼任务',target?.targetTaskName], ['目标外呼任务 ID',target?.targetTaskId],
          ['培育结束原因',task?.skynet.endReason],
          ['转冷目标分配规则',cold?.targetRuleName || cold?.targetRuleId], ['转冷后任务',cold?.taskId],
          ['转冷前培育任务',receipt.coldTransfer?.fromTaskId], ['转冷前轮次',receipt.coldTransfer?.fromRoundId],
          ['下发状态',deliveryStatus], ['下发方式',delivery?.modeLabel],
          ...(receivingTenants ? [['接收租户',receivingTenants]] :
            deliveryTarget ? [[deliveryTarget.type === 'internalTenant' ? '接收租户' : '接收系统',deliveryTarget.label]] : []),
          ...(delivery?.dispatchScope==='roundIntentStores' ?
            [['本轮下发门店',(delivery.stores || []).map(s=>s.id).join('、')],['本条线索对应门店',(receipt.leadDelivery?.storeCodes || []).join('、')]] :
            [['下发门店',receipt.leadDelivery?.storeName || delivery?.directStore?.name || delivery?.targetLabel]]),
          ['同步回访结果',receipt.nurtureResult?.result], ['同步意向等级',receipt.nurtureResult?.intentLevel],
          ...(delivery?.directDeliveryTarget?.fields || []).map(field=>['直发 · '+field.label,field.value]),
          ['下发时间',delivery?.sentAt ? receiptDate(delivery.sentAt) : ''],
          ['配置采用差异', receipt.templateDifference],
          ...(processing ? [
            ['处理方式',processing.method], ['处理去向',processing.destination], ['当前任务状态',taskStatus],
            [processing.missingFields?.length ? '待补数据的规则' : '命中策略规则',Number.isInteger(processing.ruleNumber) ?
              '第 ' + processing.ruleNumber + ' 条' + (Number.isInteger(processing.priority) ? '（优先级 ' + processing.priority + '）' : '') : '']
          ] : [['承接动作', receipt.nurtureAction],['处理去向', disposition]]),
          ...(processing?.allocation ? [
            ['自动分配策略',processing.allocation.strategyLabel], ['自动分配结果',processing.allocation.status],
            ['目标坐席',processing.allocation.seatName], ['分配说明',processing.allocation.reason],
            ['排序依据',processing.allocation.tieBreak],
            ['候选坐席',processing.allocation.candidates.map(candidate => candidate.eligible ?
              candidate.seatName + '（第 ' + candidate.rank + ' 位，' + processing.allocation.metricLabel + ' ' + candidate.value + '）' :
              candidate.seatName + '（' + candidate.reason + '）').join('、')]
          ] : []),
          ...(receipt.deliveryPlan && !delivery ? [
            ['计划交接方式',receipt.deliveryPlan.method],
            ['计划接收目标',receipt.deliveryPlan.target?.label || receipt.deliveryPlan.target],
            ...Object.entries(receipt.deliveryPlan.mappedFields || {}).map(([field,value]) => ['直发映射 · ' + field,value])
          ] : [])
        ].filter(([,value]) => value != null && value !== ''),
        trace:receipt.trace,
        values:(receipt.inputProfile?.fields || config.fields).map(field => {
          const value = receipt.values?.[field.key];
          return [field.label, Array.isArray(value) ? value.join('、') : value];
        }),
        taskId:receipt.taskId || task?.taskId,
        canOpenTask:!!task && window.DReview21Operations?.canManage(context) && DSession.allowed('PAGE-21008', context),
        canResume:receipt.status === '处理中' && service.canSubmit(context)
      };
    });
  }

  function legacyReceiptContact(receipt) {
    // The linked task's contact fields can change when a later receipt returns.
    let signature;
    try { signature = JSON.parse(receipt.signature || 'null'); }
    catch (_) { return {}; }
    if (!Array.isArray(signature) || signature[0] !== receipt.category || signature[1] !== receipt.originalKey) return {};
    const [, , name, phone] = signature;
    return {
      leadName:typeof name === 'string' ? name : undefined,
      leadPhone:typeof phone === 'string' ? phone : undefined
    };
  }

  function readBatchReceipts(frameWindow) {
    const frame = frameWindow.frameElement;
    const context = frameWindow.DNativeContext?.context;
    const options = {id:'PAGE-2204', frame, context};
    if (!frame || !matchesContext(options, frameWindow.document)) return [];
    const state = window.DReview21?.state({reload:true});
    if (state?.tenant !== context.scope.id) return [];
    const skynet = readSkynetReceipts(context, state);
    if (state.role !== 'admin' || !canMount(options, frameWindow.document)) return skynet;
    const tasks = new Map(state.records.filter(record => record.tenant === state.tenant).map(record => [record.id, record]));
    const existing = (state.intakeHistory || []).filter(receipt => receipt.tenant === state.tenant).map(receipt => {
      const task = tasks.get(receipt.recordId);
      const receiptStatus = window.DReview21Intake.receiptStatus(receipt.status);
      const disposition = taskDisposition(receipt, task);
      const nurture = receipt.needsNurture ?? task?.needsNurture;
      return {kind:'receipt', batchId:receipt.requestNo, name:receipt.requestNo, at:receipt.receivedAt,
        receiptSource:receipt.sourceApplicationId || receipt.source,
        sourceApplicationId:receipt.sourceApplicationId, sourceApplicationName:receipt.sourceApplicationId ? receipt.source : undefined,
        categoryId:receipt.categoryContext, categoryName:receipt.category, originalKey:receipt.originalKey,
        leadCode:receipt.originalKey, ...legacyReceiptContact(receipt), taskId:task?.taskId,
        sourceLabel:receipt.source, receiptStatus, disposition,
        counts:receiptStatus === '已接收' ? {success:1, failed:0} : receiptStatus === '未接收' ? {success:0, failed:1} : null,
        ...(receiptStatus === '未接收' ? {importFailureReason:receipt.detail,importFailureAt:receipt.completedAt} : {}),
        details:[
          ['来件编号', receipt.requestNo], ['来源', receipt.source], ['接入应用编号', receipt.sourceApplicationId], ['业务分类', receipt.category],
          ['来源线索编号', receipt.originalKey], ['原接入时间', receiptDate(receipt.receivedAt)],
          ['接入结果', receiptStatus], ['是否需要培育', nurture == null ? '—' : nurture ? '是' : '否'],
          ['任务处理', receipt.taskRelation], ['培育任务', task?.taskId],
          ['处理去向', disposition],
          ['处理说明', task?.waitReason || receipt.detail]
        ]};
    });
    return [...existing, ...skynet];
  }

  function batchImportSources(frameWindow, rows) {
    const labels = new Map();
    const frame = frameWindow?.frameElement;
    const context = frameWindow?.DNativeContext?.context;
    if (!frame || !matchesContext({id:'PAGE-2204',frame,context},frameWindow.document)) return {labels,options:[]};

    const tenant = context.scope.id;
    const names = new Map();
    const options = new Set(['手工导入']);
    const intakeSources = window.DSkynetIntake?.sourceOptions?.(context) || [];
    for (const {value,label} of intakeSources) if (value && label) names.set(value,label);
    try {
      for (const {id,name} of window.DModuleHost?.currentIntakeApplications?.(tenant) || []) {
        if (!id || typeof name !== 'string' || !name.trim()) continue;
        names.set(id,name.trim());
        options.add(name.trim());
      }
    } catch (_) { /* Original receipt sources are still usable. */ }

    for (const row of rows || []) {
      if (!row || (row.tenantId && row.tenantId !== tenant)) continue;
      const entry = row.entrySource || row.taskImportSource;
      if (entry?.tenantId && entry.tenantId !== tenant) continue;
      const applicationId = row.sourceApplicationId || entry?.sourceApplicationId;
      let name = '';
      if (entry?.importChannel === 'MANUAL' || row.source === 'manual' ||
          row.kind === 'manual' && row.sourceLabel === '手工导入' || applicationId === 'MANUAL-BATCH') {
        name = '手工导入';
      } else if (applicationId) {
        name = names.get(applicationId) || (row.kind === 'receipt' && !row.skynet &&
          typeof row.sourceApplicationName === 'string' ? row.sourceApplicationName.trim() : '');
      }
      if (!name) continue;
      labels.set(row,name);
      options.add(name);
    }
    return {labels,options:['手工导入',...[...options].filter(name=>name!=='手工导入').sort((a,b)=>a.localeCompare(b,'zh-CN'))]};
  }

  function openSkynetReceipt(id) {
    const context = DSession.context();
    const receipt = DReview21.state()?.skynetReceipts?.find(item => item.id === id);
    if (!receipt || !DSkynetIntake.canRead(context, receipt) || !DSession.allowed('PAGE-2204', context)) return false;
    receiptToOpen = {id, identity:identity(context)};
    return DApp.openPage('PAGE-2204', {menuEntry:true});
  }

  function mountSkynetReceipt(options, doc) {
    if (!receiptToOpen || !matchesContext(options, doc)) return;
    if (receiptToOpen.identity !== identity(options.context)) {
      receiptToOpen = null;
      return;
    }
    if (!doc.querySelector('#page-content .fnw-batches-page')) return;
    const receipt = readBatchReceipts(doc.defaultView).find(row => row.skynet && row.batchId === receiptToOpen.id);
    receiptToOpen = null;
    if (receipt) doc.defaultView.FourNodeWorkspace?.showBatchReceipt(receipt.batchId, receipt.receiptSource);
  }

  function resumeSkynetReceipt(frameWindow, id, onFailure) {
    const receipt = readBatchReceipts(frameWindow).find(row => row.skynet && row.batchId === id && row.canResume);
    if (!receipt) return false;
    completeSkynetReceipt(DSession.context(), id, result => {
      if (result.error) {
        DReview21.notify(result.error);
        onFailure?.();
      }
    });
    return true;
  }

  function latestTaskVisit(record) {
    const saved = Array.isArray(record.followupHistory) ? record.followupHistory : [];
    const identified = new Set();
    let latest, latestTime = -Infinity;
    for (const visit of saved.slice().reverse()) {
      if (!visit || (visit.taskId && visit.taskId !== record.taskId)) continue;
      const id = visit.visitId || visit.id;
      const key = id && JSON.stringify([visit.roundId || '',id]);
      if (key && identified.has(key)) continue;
      if (key) identified.add(key);
      const date = [visit.at,visit.date].find(value => typeof value === 'string' && Number.isFinite(Date.parse(value)));
      const time = Date.parse(date);
      if (time > latestTime) {
        latest = {visitAt:date,visitResult:typeof visit.result === 'string' ? visit.result : ''};
        latestTime = time;
      }
    }
    return latest;
  }

  function taskDeliveryFacts(context, record, ledger) {
    const roundId = record.skynet?.roundId;
    if (!record.skynet) {
      if (record.decision === '否' && record.handoffState === '已结案') return {delivery:'无需下发'};
      if (record.handoffRequest || record.decision === '是' && ['待交接','归口待确认'].includes(record.handoffState)) {
        return {delivery:record.handoffState,deliveryDetail:['结果交接',record.handoffTarget].filter(Boolean).join(' · ')};
      }
      return {};
    }
    if (!roundId) return {};
    const delivery = window.DSkynetIntake?.deliveryState?.(record);
    if (delivery?.roundId !== roundId || (delivery.taskId && delivery.taskId !== record.taskId)) return {};
    if (['待下发','待下发审核'].includes(delivery.status)) return {delivery:delivery.status};
    if (delivery.status !== '已下发' || !delivery.sentAt || delivery.taskId !== record.taskId) return {};
    const statuses = new Map();
    for (const item of ledger) {
      if (item.senderTenantId !== context.scope.id || item.taskId !== record.taskId ||
          item.roundId !== roundId || item.sentAt !== delivery.sentAt || !item.target) continue;
      const label = window.DSkynetDeliveryRecords.statusLabel(item);
      statuses.set(label,(statuses.get(label) || 0) + 1);
    }
    return {delivery:'已下发', deliveryDetail:[...statuses].map(([label,count]) => label + ' ' + count + ' 个目标').join(' · ')};
  }

  function businessListDeliveryRows() {
    try { return window.DSkynetDeliveryRecords?.list('sent').rows || []; }
    catch (_) { return []; }
  }

  function intakeTaskFacts(context, record, originalReceipt, ledger) {
    const binding = originalReceipt?.assignmentRuleId && originalReceipt.assignmentRuleVersion ? originalReceipt : record.skynet;
    const rule = binding?.assignmentRuleId && binding.assignmentRuleName && binding.assignmentRuleVersion ?
      binding.assignmentRuleName + ' · v' + String(binding.assignmentRuleVersion).replace(/^v/i,'') : '';
    const status = record.taskStatus || record.intakeState;
    let delivery;
    try { delivery = taskDeliveryFacts(context,record,ledger); }
    catch (_) { /* Other verified fields remain available. */ }
    return {
      source:originalReceipt?.source || record.source || originalReceipt?.sourceApplicationId || record.sourceApplicationId,
      sourceRef:originalReceipt?.importBatchId || originalReceipt?.requestId || originalReceipt?.requestNo,
      rule, status:status || '', statusDetail:status ? record.waitReason : undefined,
      ...latestTaskVisit(record),
      ...delivery
    };
  }

  function batchListTaskFacts(frameWindow, receiptRows) {
    const frame = frameWindow?.frameElement;
    const context = frameWindow?.DNativeContext?.context;
    const result = new Map();
    const service = window.DSkynetIntake;
    if (!frame || !Array.isArray(receiptRows) || !receiptRows.length ||
        !matchesContext({id:'PAGE-2204',frame,context},frameWindow.document) || !service?.canRead(context)) return result;
    const state = window.DReview21?.state({reload:true});
    if (state?.tenant !== context.scope.id) return result;

    const key = (id,source) => JSON.stringify([id,source]);
    const requested = new Set(receiptRows.filter(row => row?.batchId && row.receiptSource)
      .map(row => key(row.batchId,row.receiptSource)));
    const receipts = new Map();
    for (const receipt of state.skynetReceipts || []) {
      if (!receipt?.id || !service.canRead(context,receipt)) continue;
      const id = key(receipt.id,receipt.sourceApplicationId);
      if (requested.has(id)) receipts.set(id,receipts.has(id) ? null : receipt);
    }
    const tasks = batchReceiptTasks(context,state);
    const own = DSession.roleKey(context).endsWith('_ops') ? ownManualBatchTasks(context,state) : null;
    const ledger = businessListDeliveryRows();
    for (const [id,receipt] of receipts) {
      if (!receipt) continue;
      const task = batchReceiptTask(tasks,receipt,own);
      if (!task && own && receipt.sourceApplicationId === 'MANUAL-BATCH') continue;
      const facts = intakeTaskFacts(context,task || {},receipt,ledger);
      const processing = task?.skynet?.processing;
      const seats = task?.ownerId ? (state.seats || []).filter(seat =>
        seat.id === task.ownerId && seat.tenant === context.scope.id) : [];
      const target = processing?.targetTaskId && !processing.waitingForTarget &&
        (!processing.targetTaskTenantId || processing.targetTaskTenantId === context.scope.id) ?
        processing.targetTaskName || processing.targetTaskId : seats.length === 1 ? seats[0].name : '';
      const times = [task?.updatedAt,facts.visitAt,receipt.completedAt,task?.createdAt,receipt.receivedAt];
      const updatedAt = times.filter(value => typeof value === 'string' && Number.isFinite(Date.parse(value)))
        .sort((a,b) => Date.parse(b) - Date.parse(a))[0];
      result.set(id,{
        ...facts, status:facts.status || receipt.status, statusDetail:task ? facts.statusDetail : receipt.reason,
        taskId:task?.taskId, node:processing?.strategyNodeName || task?.skynet?.strategyPath?.at(-1)?.name,
        method:task?.requiredMode || task?.callMode, target, assigned:Boolean(target), updatedAt
      });
    }
    return result;
  }

  function businessTaskFacts(frameWindow, nativeIds) {
    const frame = frameWindow.frameElement;
    const context = frameWindow.DNativeContext?.context;
    if (!frame || !canMount({id:'PAGE-2226',frame,context},frameWindow.document) ||
        !window.DReview21Operations?.canManage(context) || !nativeIds?.length) return new Map();
    const service = window.DSkynetIntake;
    const state = window.DReview21?.state({reload:true});
    if (!service?.canRead(context) || state?.tenant !== context.scope.id) return new Map();
    const requested = new Set(nativeIds);
    const linked = new Map();
    for (const task of state.records || []) {
      if (task?.provenanceVerified !== true || !requested.has(task.nativeRecordId) ||
          !service.isTask(task) || !service.inScope(context,task)) continue;
      linked.set(task.nativeRecordId,linked.has(task.nativeRecordId) ? null : task);
    }
    const receipts = new Map((state.skynetReceipts || [])
      .filter(receipt => service.canRead(context,receipt)).map(receipt => [receipt.id,receipt]));
    const ledger = linked.size ? businessListDeliveryRows() : [];
    return new Map([...linked].filter(([,task])=>task).map(([id,task])=>{
      const candidate = receipts.get(task.skynet.intakeId);
      const original = candidate?.taskId === task.taskId && candidate.recordId === task.id ? candidate : null;
      return [id,intakeTaskFacts(context,task,original,ledger)];
    }));
  }

  function mountIntakeTasks(options, doc) {
    const shell = doc.querySelector('#page-content .fnw-workspace:not(.fnw-batches-page) .management-list-shell');
    const position = doc.defaultView.RouteRuntime?.snapshot?.();
    if (!shell || position?.key !== 'business-records' || position.options?.batchDetail || position.options?.batchId) return;
    const state = DReview21.state({reload:true});
    if (state?.role !== 'admin' || state.tenant !== options.context.scope.id) return;

    const {context} = options;
    const category = doc.getElementById('fnw-category')?.value || '';
    const keyword = doc.getElementById('fnw-keyword')?.value?.trim().toLowerCase() || '';
    const assignment = doc.getElementById('fnw-assignment')?.value || '';
    const service = window.DSkynetIntake;
    const sourceIds = new Set(service.sourceOptions(context).map(source=>source.value));
    const receipts = new Map((state.skynetReceipts || []).filter(receipt=>sourceIds.has(receipt.sourceApplicationId) &&
      service.canRead(context,receipt)).map(receipt=>[receipt.id,receipt]));
    const legacy = new Map((state.intakeHistory || []).filter(row=>row.tenant===state.tenant && row.recordId)
      .map(row => [row.recordId, row]));
    const linked = state.records.flatMap(record=>{
      if (!record || record.tenant!==state.tenant) return [];
      if (service.isTask(record)) {
        if (!service.inScope(context,record)) return [];
        const receipt = [record.skynet.latestIntakeId,record.skynet.intakeId].map(id=>receipts.get(id)).find(item=>
          item && item.taskId===record.taskId && item.recordId===record.id);
        return receipt ? [{record,receipt,receiptId:receipt.id,categoryId:receipt.categoryId}] : [];
      }
      const receipt = legacy.get(record.id);
      return receipt ? [{record,receipt,categoryId:receipt.categoryContext}] : [];
    });
    let section = doc.querySelector('[data-review21-intake-task-list]');
    if (!linked.length) { section?.remove(); return; }
    const ledger = businessListDeliveryRows();
    const rows = linked.filter(({record,categoryId})=>(!category || categoryId===category) &&
      (!keyword || [record.name,record.localLeadCode,record.originalKey,record.phone,record.taskId].some(value=>String(value || '').toLowerCase().includes(keyword))) &&
      (!assignment || Boolean(record.ownerId)===(assignment==='assigned'))).map(({record,receipt,receiptId})=>{
        const first = record.skynet ? receipts.get(record.skynet.intakeId) : receipt;
        const original = first && (!record.skynet ||
          (first.taskId === record.taskId && first.recordId === record.id)) ? first : null;
        return {
          code:record.localLeadCode || record.originalKey, category:record.category, name:record.name, taskId:record.taskId,
          mode:record.requiredMode || record.callMode, owner:state.seats.find(seat=>seat.id===record.ownerId)?.name || '',
          ...intakeTaskFacts(context,record,original,ledger), receiptId,
          date:receiptDate(receipt.completedAt || receipt.receivedAt)
        };
      });
    const signature = JSON.stringify(rows);
    if (section?.dataset.signature===signature) return;
    if (!section) {
      section = doc.createElement('section');
      section.className = 'panel-card';
      section.dataset.review21IntakeTaskList = '';
      shell.before(section);
    }
    section.dataset.signature = signature;
    const ui = doc.defaultView.PlatformUI;
    const cell = (value,detail) => esc(value || '—') +
      (detail ? '<small class="fnw-secondary">'+esc(detail)+'</small>' : '');
    const columns = [
      {key:'code',label:'业务编码',help:'来件生成业务时记录的线索编码。'},
      {key:'category',label:'业务分类',help:'该来件归属的二级业务分类。'},
      {key:'name',label:'客户',help:'关联培育任务中记录的客户称呼。'},
      {key:'source',label:'接入来源',help:'原始来件记录中的来源和批次号或请求编号。',render:(value,row)=>cell(value,row.sourceRef)},
      {key:'taskId',label:'任务编号',help:'本次来件关联的培育任务编号。'},
      {key:'mode',label:'办理方式',help:'关联任务当前使用的办理方式。'},
      {key:'owner',label:'跟进坐席',help:'当前负责跟进该任务的坐席。'},
      {key:'rule',label:'分配规则',help:'原来件绑定的分配规则名称和版本。缺少绑定证据时显示「—」。',render:value=>cell(value)},
      {key:'status',label:'当前办理状态',help:'关联任务保存的办理状态和等待原因。',render:(value,row)=>cell(value,row.statusDetail)},
      {key:'visitAt',label:'最近回访',help:'同一任务最近一条已保存回访的时间和结果。',render:(value,row)=>cell(value && (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : receiptDate(value)),row.visitResult)},
      {key:'delivery',label:'下发进展',help:'当前任务及对应轮次的下发记录和接收回执。',render:(value,row)=>cell(value,row.deliveryDetail)},
      {key:'date',label:'更新时间',help:'来件清洗完成时间，缺少时取接入时间。'},
      {key:'receiptId',label:'操作',help:'有原来件可查看时打开对应来件详情。',render:id=>id?
        '<button type="button" class="btn-link" data-review-intake-receipt="'+esc(id)+'">查看来件</button>':'—'}
    ];
    section.innerHTML = '<div class="panel-header"><h3>来件生成的业务</h3><span>共 '+rows.length+' 条</span></div>'+ui.table(columns,rows,
      {businessScrollLabel:'来件生成的业务，横向滚动表格',sequenceHelp:'按当前筛选结果的展示顺序编号。',emptyText:'当前筛选暂无来件生成的业务'});
    if (rows.length) section.querySelectorAll('tbody tr').forEach(row=>{row.dataset.review21IntakeTask = '';});
    section.onclick = event=>{
      const button = event.target.closest('[data-review-intake-receipt]');
      if (button && canMount(options,doc)) openSkynetReceipt(button.dataset.reviewIntakeReceipt);
    };
  }

  function mount(options) {
    if (!options?.frame || typeof options.getState !== 'function') return;
    let doc;
    try { doc = options.frame.contentDocument; } catch { return; }
    if (options.id === 'PAGE-2204') {
      return mountSkynetReceipt(options, doc);
    }
    if (options.id !== 'PAGE-2226' || !canMount(options, doc)) return;
    mountIntakeTasks(options, doc);
  }

  window.DReview21InlineIntake = {mount,readBatchReceipts,batchImportSources,businessTaskFacts,batchListTaskFacts,manualBatchOwnedRowIds,directoryImportBatches,openSkynetReceipt,resumeSkynetReceipt,
    manualAllocationRules,routeManualBatch,validateManualBatchRow};
})();
