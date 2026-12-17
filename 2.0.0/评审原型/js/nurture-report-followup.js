(() => {
  'use strict';
  const items = {
    assignment: {label:'待分配', time:'任务创建时间'},
    firstCall: {label:'电话待首呼', time:'任务创建时间'},
    appointment: {label:'预约回访已到期', time:'预约时间'},
    wecom: {label:'企微已移交待回包', time:'首次移交时间'}
  };
  const phones = new Set(['人工外呼','预外呼','AI 外呼']);
  const stamp = value => window.DWorkbenchFollowupHistory.stamp(value);
  const esc = value => DUI.esc(String(value ?? ''));
  const formatter = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const timeLabel = value => Number.isFinite(stamp(value)) ? formatter.format(stamp(value)) : '未记录';

  function project(snapshot,{now=Date.now()}={}) {
    const asOf = typeof now === 'number' ? now : stamp(now);
    const origins = new Map((snapshot.receipts || []).map(row=>[row.id,row]));
    const seats = new Map((snapshot.seats || []).map(row=>[row.id,row]));
    const called = new Set(snapshot.calledTaskIds || (snapshot.calls || []).filter(row=>row.callId && Number.isFinite(stamp(row.at))).map(row=>row.taskId));
    const records = new Map((snapshot.records || []).filter(row=>row?.taskId && row.skynet).map(row=>[row.taskId,row]));
    const rows = [];
    for (const task of records.values()) {
      const {skynet,taskId,taskStatus} = task;
      const intake = origins.get(skynet.intakeId);
      const roundId = task.roundId || skynet.roundId;
      if (!roundId || skynet.roundId && skynet.roundId!==roundId || skynet.delivery || task.delivery ||
          intake?.entryRoute==='不经培育直接下发' || skynet.action==='不经培育直接下发' || task.callState ||
          task.assignmentPending || task.pendingReassignment) continue;
      const seat = seats.get(task.ownerId);
      const mode = task.requiredMode || skynet.processing?.method || (intake?.entryRoundId===roundId ? intake.entryRoute : '');
      const wecom = skynet.wecom;
      const validWecom = taskStatus==='待企微培育' && wecom?.roundId===roundId;
      const add = (kind,at,reason) => rows.push({kind,taskId,roundId,ownerId:task.ownerId || '',
        ownerAccountId:seat?.accountId || '',ownerName:seat?.name || (task.ownerId?'坐席信息未记录':'未分配坐席'),
        categoryId:task.categoryId || task.categoryContext || '__unknown__',categoryLabel:task.category || task.categoryId || '分类未记录',
        ruleId:skynet.assignmentRuleId || '',ruleName:skynet.assignmentRuleName || skynet.assignmentRuleId || '未记录',
        batch:intake?.importBatchId || '',mode,taskStatus,at:at || '',dueAt:kind==='appointment'?at:'',reason});
      const created = task.createdAt || intake?.receivedAt;
      if (taskStatus==='待分配' && !task.ownerId && mode==='人工外呼' || validWecom && ['待指定','待改派'].includes(wecom.status)) {
        add('assignment',created,task.waitReason || wecom?.reason || '等待管理员分配坐席');
        continue;
      }
      const rounds = [...(skynet.completedRounds || []),skynet.lastRound].filter(Boolean);
      if (rounds.some(row=>row.roundId===roundId)) continue;
      if (validWecom && wecom.status==='待企微完成回包' && !wecom.completedAt && wecom.visitId && Number.isFinite(stamp(wecom.firstPushedAt)) &&
          wecom.handoff?.taskId===taskId && wecom.handoff.roundId===roundId && wecom.handoff.visitId===wecom.visitId) {
        add('wecom',wecom.firstPushedAt,'本轮移交包已推送，等待企微完成回包');
        continue;
      }
      if (task.nextAt && ['下次回访','待办理'].includes(taskStatus)) {
        const due = stamp(task.nextAt);
        if (Number.isFinite(due) && due<=asOf) add('appointment',task.nextAt,'预约时间已到，本轮待回访');
        continue;
      }
      const waitingForCall = ['待办理','待预外呼','待AI外呼'].includes(taskStatus) && phones.has(mode);
      if (waitingForCall && !called.has(taskId) && (mode!=='人工外呼' || task.ownerId) &&
          !rounds.some(round=>phones.has(round.callMethod)) &&
          !(task.followupHistory || []).some(visit=>(!visit.taskId || visit.taskId===taskId) && phones.has(visit.callMode || visit.callType))) {
        add('firstCall',created,'电话培育待执行，尚无可核对的首通外呼');
      }
    }
    return rows;
  }

  function render(rows) {
    const buttons = Object.entries(items).map(([kind,{label}])=>{
      const count = rows.filter(row=>row.kind===kind).length;
      return `<button type="button" class="nr-followup-count" data-nr-followup="${kind}" aria-label="${label} ${count} 个任务，查看明细"${count?'':' disabled'}><span>${label}</span><strong>${count}</strong></button>`;
    }).join('');
    return `<section class="nr-panel nr-followup"><div class="nr-title"><h2>当前待跟进</h2></div><p class="nr-scope">按查询时的任务状态统计，适用当前分类、分配规则和批次。</p><div class="nr-followup-grid">${buttons}</div></section>`;
  }

  function targetFor(row,context,demo) {
    if (demo || !context) return null;
    if (row.kind!=='assignment' && row.ownerAccountId && row.ownerAccountId===context.account.id &&
        window.DSession.allowed('PAGE-2202',context) && window.DReview21.canUseWorkbench(context)) {
      return {label:'打开工作台任务',open:()=>window.DReview21Workbench.openReportTask(row.taskId,row.roundId)};
    }
    if (window.DSession.allowed('PAGE-21008',context) && window.DReview21Operations.canManage(context)) {
      return {label:row.kind==='assignment'?'办理分配':'查看任务',open:()=>window.DReview21NurtureTasks.openTask(row.taskId,
        {roundId:row.roundId,ownerId:row.ownerId,taskStatus:row.taskStatus})};
    }
    return null;
  }

  function openDetail(kind,rows,{scopeMatches,demo=false,context=window.DSession?.context()}={}) {
    if (!scopeMatches?.() || !Object.hasOwn(items,kind)) return;
    const list = rows.filter(r=>r.kind===kind).sort((a,b)=>(stamp(a.at)-stamp(b.at)) || String(a.taskId).localeCompare(String(b.taskId)));
    const {label,time} = items[kind];
    const modal = DUI.dialog(`${label} · ${list.length} 个任务`,'<div class="nr-followup-detail"></div>',[{label:'关闭',run:close=>close()}],{drawer:true});
    const slot = modal.element.querySelector('.nr-followup-detail');
    let page=0;
    const size=50,total=Math.max(1,Math.ceil(list.length/size));
    function draw() {
      const body = list.slice(page*size,(page+1)*size).map((row,index)=>{
        const target = targetFor(row,context,demo);
        const cells=[row.taskId,row.roundId,row.ownerName,timeLabel(row.at),row.reason];
        return '<tr>'+cells.map(v=>`<td>${esc(v)}</td>`).join('')+`<td>${target?`<button type="button" class="nr-number" data-nr-work="${page*size+index}">${target.label}</button>`:'—'}</td></tr>`;
      }).join('');
      slot.innerHTML = `<div class="nr-scroll" role="region" aria-label="${label}明细" tabindex="0"><table><thead><tr>${['任务编号','轮次','当前负责人',time,'待办原因','操作'].map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`+
        (total>1?`<nav class="nr-detail-pagination"><button class="btn" data-nr-step="-1"${page?'':' disabled'}>上一页</button><span>第 ${page+1} / ${total} 页</span><button class="btn" data-nr-step="1"${page+1===total?' disabled':''}>下一页</button></nav>`:'')+'<p class="nr-scope" data-nr-work-status role="status"></p>';
    }
    slot.addEventListener('click',async event=>{
      const button=event.target.closest('button');
      if (!button || !slot.contains(button)) return;
      if (!scopeMatches()) {modal.close();return;}
      if (button.dataset.nrStep) {page=Math.min(total-1,Math.max(0,page+Number(button.dataset.nrStep)));draw();return;}
      const row=list[Number(button.dataset.nrWork)];
      if (!row || demo || !Object.hasOwn(button.dataset,'nrWork')) return;
      const feedback = slot.querySelector('[data-nr-work-status]');
      button.disabled=true;
      try {
        const snapshot=await window.DReview21.readNurtureReportState({includeCalls:true});
        if (!scopeMatches() || !slot.isConnected) {modal.close();return;}
        const current=snapshot && project(snapshot).find(r=>r.kind===kind && r.taskId===row.taskId && r.roundId===row.roundId && r.ownerId===row.ownerId);
        if (!current) {feedback.textContent='任务状态或负责人已变化，请重新查询。';return;}
        await window.DReview21.ensureState({reload:true});
        if (!scopeMatches() || !slot.isConnected) {modal.close();return;}
        const target=targetFor(current,window.DSession.context(),false);
        if (target?.open()) modal.close();
        else feedback.textContent='当前无法打开该任务，请核对坐席归属、工作模式及正在办理的通话。';
      } catch (_) {feedback.textContent='任务暂时无法读取，请重新查询。';}
      finally {button.disabled=false;}
    });
    draw();
  }
  function bind(container,rows,options) {
    container.querySelectorAll('[data-nr-followup]').forEach(button=>{
      button.onclick=()=>openDetail(button.dataset.nrFollowup,rows,options);
    });
  }
  window.DNurtureReportFollowup=Object.freeze({project,render,bind,openDetail});
})();
