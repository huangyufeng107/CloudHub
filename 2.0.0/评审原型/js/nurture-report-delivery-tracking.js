(() => {
  'use strict';
  const labels = {all:'原提交目标',success:'成功',failed:'明确失败',pending:'待回执',unknown:'待核'};
  const pageSize = 25;
  const esc = value => DUI.esc(String(value ?? ''));
  const stamp = value => window.DWorkbenchFollowupHistory.stamp(value);
  const dayFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const timeFormat = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const timeLabel = value => Number.isFinite(stamp(value)) ? timeFormat.format(stamp(value)) : '—';

  function targetResult(task,source,receiptReady) {
    const target={taskId:task.id,key:source.targetKey,name:source.target || source.targetKey,
      sentAt:task.sentAt,requestId:source.requestId || '',resultAt:'',status:'unknown',label:'回执待核'};
    if (!receiptReady) {target.label='回执暂不可读';return target;}
    if (source.taskId!==task.id || !source.roundId ||
        task.deliveryRoundId!==source.roundId || source.sentAt!==task.sentAt) {
      target.requestId='';return target;
    }
    if(Array.isArray(source.selectedStores)){
      target.storeDetails=source.selectedStores.map(store=>store.name && store.name!==store.code ?
        store.name+'（'+store.code+'）' : store.code).join('、') || '待核对';
    }
    if (!target.requestId || !source.status || source.status==='unverifiable') return target;
    if (source.status==='awaitingReceipt') return {...target,status:'pending',label:source.targetKey.startsWith('internalTenant:')?'待接收':'待回执'};
    const time=stamp(source.resultAt);
    if (!Number.isFinite(time) || time<stamp(task.sentAt)) return target;
    target.resultAt=source.resultAt;
    if (source.status==='received' && source.targetKey.startsWith('internalTenant:')) return {...target,status:'success',label:'已接收'};
    if (source.status==='accepted' && source.targetKey.startsWith('externalSystem:')) return {...target,status:'success',label:'已受理'};
    if (source.status==='failed') return {...target,status:'failed',label:'明确失败'};
    return target;
  }

  function targetsFor(task,receiptReady) {
    const list=new Map();
    let incomplete=Boolean(task.deliveryTargetsIncomplete);
    for (const source of task.receipts || []) {
      if (!/^(?:internalTenant|externalSystem):.+$/.test(source?.targetKey || '')) {incomplete=true;continue;}
      const row=targetResult(task,source,receiptReady);
      const prior=list.get(row.key);
      if (!prior) list.set(row.key,row);
      else if (prior.requestId!==row.requestId || prior.status!==row.status || prior.resultAt!==row.resultAt) {
        list.set(row.key,{...prior,requestId:prior.requestId===row.requestId?row.requestId:'',status:'unknown',label:'回执记录待核',resultAt:''});
      }
    }
    return {targets:[...list.values()],incomplete:incomplete || !list.size};
  }
  function confirmedTargets(task) {
    if (!task?.id || !Number.isFinite(stamp(task.sentAt))) return [];
    return targetsFor(task,true).targets.filter(target=>target.status==='success');
  }
  function hasConfirmedTarget(task) {
    return confirmedTargets(task).length>0;
  }

  // Historical failure events belong to the same request and add no further submissions.
  function project(tasks,{from,to,receiptReady}={}) {
    const model={from,to,receiptReady:receiptReady===true,tasks:[],targets:[],incomplete:0,
      counts:{all:0,success:0,failed:0,pending:0,unknown:0}};
    const seen=new Set();
    for (const task of tasks || []) {
      const sent=stamp(task?.sentAt);
      if (!task?.id || !Number.isFinite(sent)) continue;
      const date=dayFormat.format(sent);
      const submission=JSON.stringify([task.id,task.deliveryRoundId || '',task.sentAt]);
      if (date<from || date>to || seen.has(submission)) continue;
      seen.add(submission);
      const {targets,incomplete}=targetsFor(task,model.receiptReady);
      const successes=targets.filter(t=>t.status==='success').length;
      const unknown=targets.some(t=>t.status==='unknown') || incomplete || !model.receiptReady;
      const result=successes?'已有成功回执':unknown?'成功情况待核':'暂无成功回执';
      const row={id:task.id,category:task.category?.label || '未记录',type:task.deliveryBusinessType || 'unknown',sentAt:task.sentAt,incomplete,targets,
        result,follow:targets.length-successes};
      model.tasks.push(row);
      if (incomplete) model.incomplete++;
      for (const target of targets) {
        model.targets.push(target);model.counts.all++;model.counts[target.status]++;
      }
    }
    model.tasks.sort((a,b)=>stamp(b.sentAt)-stamp(a.sentAt) || String(a.id).localeCompare(String(b.id)));
    return model;
  }

  const header = values=>'<thead><tr>'+values.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead>';
  function targetTable(list,includeTask=false) {
    const columns=['目标','原请求编号','原提交时间','最新状态','回执时间'];
    const showStores=list.some(target=>target.storeDetails);
    if(showStores)columns.splice(1,0,'对应门店');
    if (includeTask) columns.unshift('任务编号');
    const rows=list.map(t=>{
      const cells=[t.name,t.requestId || '待核',timeLabel(t.sentAt),t.label,timeLabel(t.resultAt)];
      if(showStores)cells.splice(1,0,t.storeDetails||'—');
      if (includeTask) cells.unshift(t.taskId);
      return `<tr data-nr-tracking-target="${esc(t.key)}">${cells.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`;
    });
    return `<div class="nr-scroll" role="region" aria-label="回执目标明细" tabindex="0"><table>${header(columns)}<tbody>${rows.join('')}</tbody></table></div>`;
  }
  function pager(page,total,kind) {
    if (total<=1) return '';
    return `<nav class="nr-detail-pagination" aria-label="翻页"><button type="button" class="btn" data-track-${kind}="-1"${page===0?' disabled':''}>上一页</button><span>第 ${page+1} / ${total} 页</span><button type="button" class="btn" data-track-${kind}="1"${page+1===total?' disabled':''}>下一页</button></nav>`;
  }
  function taskList(model,page,expanded=-1) {
    if (!model.tasks.length) return '<p class="nr-empty">所选提交日期和业务范围内暂无下发任务。</p>';
    const slice=model.tasks.slice(page*pageSize,(page+1)*pageSize);
    const rows=slice.map((task,i)=>{
      const index=page*pageSize+i, open=index===expanded;
      let follow=String(task.follow),num=String(task.targets.length);
      if (task.incomplete) {
        follow=task.targets.length?`${task.follow} 个已知，另有目标待核`:'目标待核';
        num=task.targets.length?`${num} 个已知`:'未取得';
      }
      const cells=[task.id,task.category,typeLabels[task.type] || typeLabels.unknown,timeLabel(task.sentAt),num,task.result,follow];
      const line=`<tr data-nr-tracking-task="${esc(task.id)}">${cells.map(v=>`<td>${esc(v)}</td>`).join('')}<td><button type="button" class="nr-number" aria-expanded="${open}" data-nr-tracking-expand="${index}">${open?'收起目标':'查看目标'}</button></td></tr>`;
      if (!open) return line;
      const note=task.incomplete?'<p class="nr-scope">原提交目标明细不完整，目标总数待核。</p>':'';
      return line+`<tr data-nr-tracking-expanded="${esc(task.id)}"><td colspan="8">${note}${task.targets.length?targetTable(task.targets):''}</td></tr>`;
    }).join('');
    const columns=['任务编号','二级业务分类','原下发类型','原提交时间','提交目标数','任务回执','尚需跟踪目标数','目标明细'];
    return `<div class="nr-scroll" role="region" aria-label="下发任务" tabindex="0"><table>${header(columns)}<tbody>${rows}</tbody></table></div>`+
      pager(page,Math.ceil(model.tasks.length/pageSize),'page');
  }
  function render(model) {
    const cards=Object.entries(labels).map(([key,label])=>{
      const n=key==='all' || model.receiptReady ? model.counts[key] : null;
      return `<button type="button" class="nr-card" data-nr-tracking-metric="${key}"${n?'':' disabled'}><span>${label}</span><strong>${n??'—'}</strong></button>`;
    }).join('');
    const missing=model.incomplete?` ${model.incomplete} 个任务缺少完整的原提交目标，仅统计已知目标。`:'';
    const reason=model.receiptReady?'':' 回执暂时无法读取。';
    return `<section class="nr-panel" data-nr-delivery-tracking><div class="nr-title"><h2>下发回执跟踪</h2><span>原提交日 ${esc(model.from)} 至 ${esc(model.to)}</span></div>`+
      `<p class="nr-scope">按原提交目标统计，含直接下发。显示截至查询时的最新回执，重试归入原请求。${missing}${reason}</p>`+
      `<div class="nr-cards">${cards}</div><div class="nr-task-detail" data-nr-tracking-list>${taskList(model,0)}</div></section>`;
  }
  function openMetric(model,key,scopeMatches,demo) {
    if (!Object.hasOwn(labels,key) || !scopeMatches() || key!=='all' && !model.receiptReady) return;
    const targets=key==='all'?model.targets:model.targets.filter(t=>t.status===key);
    if (!targets.length) return;
    const modal=DUI.dialog('下发目标 · '+labels[key],`<p class="nr-scope">${demo?'模拟样本。':''}原提交日 ${esc(model.from)} 至 ${esc(model.to)}，共 ${targets.length} 个目标。</p><div class="nr-tracking-detail"></div>`,[{label:'关闭',run:close=>close()}],{drawer:true});
    const slot=modal.element.querySelector('.nr-tracking-detail');
    const total=Math.ceil(targets.length/pageSize);
    let page=0;
    function draw() {slot.innerHTML=targetTable(targets.slice(page*pageSize,(page+1)*pageSize),true)+pager(page,total,'detail');}
    slot.onclick=event=>{
      const button=event.target.closest('[data-track-detail]');
      if (!button) return;
      if (!scopeMatches()) {modal.close();return;}
      page=Math.min(total-1,Math.max(0,page+Number(button.dataset.trackDetail)));draw();
    };
    draw();
  }
  function bind(container,model,{scopeMatches,demo=false}={}) {
    const panel=container.querySelector('[data-nr-delivery-tracking]');
    if (!panel) return;
    const slot=panel.querySelector('[data-nr-tracking-list]');
    let page=0,expanded=-1;
    panel.onclick=event=>{
      const button=event.target.closest('button');
      if (!button || !panel.contains(button) || !scopeMatches?.()) return;
      if (button.dataset.nrTrackingMetric) {openMetric(model,button.dataset.nrTrackingMetric,scopeMatches,demo);return;}
      if (button.dataset.trackPage) {
        const total=Math.ceil(model.tasks.length/pageSize);
        page=Math.min(total-1,Math.max(0,page+Number(button.dataset.trackPage)));expanded=-1;
      } else if (button.hasAttribute('data-nr-tracking-expand')) {
        const index=Number(button.dataset.nrTrackingExpand);
        expanded=index===expanded?-1:index;
      } else return;
      slot.innerHTML=taskList(model,page,expanded);
      if (button.hasAttribute('data-nr-tracking-expand')) slot.querySelector(`[data-nr-tracking-expand="${Number(button.dataset.nrTrackingExpand)}"]`)?.focus();
      else slot.querySelector(`[data-track-page="${Number(button.dataset.trackPage)}"]:not([disabled])`)?.focus();
    };
  }
  const typeLabels=Object.freeze({intent:'意向下发',lowQuality:'低质线索下发',direct:'接入直发',unknown:'未确认'});
  const typed=value=>value==='intent' || value==='lowQuality';

  function businessType(task,delivery,direct) {
    if (!task?.taskId || !delivery?.roundId || delivery.status!=='已下发' ||
        delivery.taskId && delivery.taskId!==task.taskId) return 'unknown';
    if (direct===true || delivery.event==='接入后' &&
        (delivery.action==='不经培育直接下发' || delivery.directStore && delivery.directDeliveryTarget)) return 'direct';
    if (delivery.type && !typed(delivery.type)) return 'unknown';
    const types=new Set();
    const skynet=task.skynet || {};
    const roundId=delivery.roundId;
    const gates=[delivery.decisionEvidence?.deliveryGate];
    if (skynet.processing?.followupRoundId===roundId) gates.push(skynet.processing.deliveryGate);
    for (const round of [...(skynet.completedRounds || []),skynet.lastRound]) {
      if (round?.roundId===roundId && (!round.taskId || round.taskId===task.taskId)) gates.push(round.deliveryGate);
    }
    for (const gate of gates) {
      if (!gate || gate.outcome!=='matched' || !typed(gate.type)) continue;
      if (gate.taskId && gate.taskId!==task.taskId || gate.roundId && gate.roundId!==roundId) continue;
      types.add(gate.type);
    }
    // Older sends could persist an implicit "intent" when no original type was recorded.
    const saved=delivery.type;
    if (delivery.typeSource==='compatibilityDefault') return types.size===1 ? [...types][0] : 'unknown';
    if (delivery.typeSource && delivery.typeSource!=='deliveryGate') return 'unknown';
    if (typed(saved) && (saved==='lowQuality' || delivery.typeSource==='deliveryGate' ||
        Number.isSafeInteger(delivery.typeRuleNumber) && delivery.typeRuleNumber>0 || types.size)) types.add(saved);
    return types.size===1 ? [...types][0] : 'unknown';
  }
  window.DNurtureReportDeliveryTracking=Object.freeze({project,render,bind,businessType,confirmedTargets,hasConfirmedTarget});
})();
