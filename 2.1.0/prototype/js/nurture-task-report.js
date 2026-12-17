(() => {
  'use strict';
  const id='PAGE-21028', seatId='PAGE-21029', businessId='PAGE-21030', esc=DUI.esc, e=v=>esc(String(v??''));
  const reportDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const day=value=>{
    const time=DWorkbenchFollowupHistory.stamp(value);
    return Number.isFinite(time)?reportDate.format(time):'';
  };
  const dateText=value=>day(value)?String(value):'时间未记录';
  const now=()=>reportDate.format(new Date());
  const monthStart=()=>now().slice(0,8)+'01';
  for(const [pageId,name] of [[id,'任务报表'],[seatId,'坐席报表'],[businessId,'业务报表']]){
    DNav.pages.push({id:pageId,name,area:'报表中心',group:'培育报表',module:'public',phoneDomain:'outside',route:'',menu:true});
  }
  const reportPage=p=>p===id||p===seatId||p===businessId;
  const oldPage=DRolePermissions.page, oldWrite=DRolePermissions.writable;
  const reportAccess=c=>{
    if(c?.scope?.kind!=='tenant'||!c.account?.id||!DSession.allowed('PAGE-2226',c))return '';
    const role=DSession.roleKey(c);
    return ['hq_admin','store_admin'].includes(role)?'tenant':['hq_ops','store_ops'].includes(role)?'self':'';
  };
  const allowed=c=>Boolean(reportAccess(c));
  DRolePermissions.page=(p,c,seat)=>reportPage(p)?allowed(c):oldPage(p,c,seat);
  DRolePermissions.writable=(p,c,seat)=>reportPage(p)?false:oldWrite(p,c,seat);

  const nurtureRoutes=new Set(['人工外呼','预外呼','AI 外呼','企微培育']);
  const nurtureStates=new Set(['待分配','待办理','下次回访','待预外呼','待AI外呼','待企微培育']);
  const normalizeResult=value=>{
    const text=typeof value==='string'?value.trim():'';
    return text==='无人接下发'?'无人接听下发':text;
  };
  function roundLoss(round,visits,knownResults){
    const raw=[round.result,...visits.map(visit=>visit.result)];
    if (raw.some(value=>value!=null && typeof value!=='string')) return '';
    const values=raw.map(normalizeResult).filter(Boolean);
    if (!values.length || values.some(value=>!knownResults.has(value))) return '';
    const verdict=value=>value==='战败'||value==='阶段性战败'?'lost':'notLost';
    const first=verdict(values[0]);
    return values.every(value=>verdict(value)===first)?first:'';
  }
  const intentCodes=new Map([
    ...['HIGH','高','高意向'].map(code=>[code,{key:'high',label:'高意向'}]),
    ...['LOW','低','低意向'].map(code=>[code,{key:'low',label:'低意向'}]),
    ...['MID','中','中意向'].map(code=>[code,{key:'medium',label:'中意向'}]),
    ...['NO_INTENT','无意向'].map(code=>[code,{key:'none',label:'无意向'}])
  ]);
  function roundIntent(task,round,visits){
    const snapshots=[round,...visits].map(record=>record.intentLevelSnapshot).filter(s=>s!=null);
    let values=[];
    if (snapshots.length) {
      for(const saved of snapshots){
        if(saved.version!==1 || saved.source!=='followup-intent-level' || saved.taskId!==task.taskId ||
          saved.roundId!==round.roundId || saved.categoryId!==(task.categoryId||task.categoryContext||'') ||
          saved.status!=='recorded' || !Array.isArray(saved.selections)||!saved.selections.length ||
          saved.selections.some(s=>!s?.fieldId||!s.optionId||typeof s.code!=='string'||!s.code.trim())) {
          return {key:'',label:'未确认'};
        }
        values.push(...saved.selections.map(s=>({code:s.code.trim(),label:s.label,acceptOptionLabel:s.acceptOptionLabel===true})));
      }
    } else {
      // The original native follow-up definition has a stable ID but no businessKey.
      const nativeField='field:intentionLevel';
      const nativeVisits=visits.filter(v=>Object.hasOwn(v.options||{},nativeField)||Object.hasOwn(v.details||{},nativeField));
      const facts=nativeVisits.length?nativeVisits.flatMap(v=>[v.options?.[nativeField],v.details?.[nativeField]]):
        [round.intentLevel,...visits.map(v=>v.details?.intentLevel)];
      if(facts.some(v=>v!=null && typeof v!=='string')) return {key:'',label:'未确认'};
      values=facts.filter(v=>typeof v==='string' && v.trim()).map(v=>({code:v.trim()}));
    }
    if(!values.length)return {key:'',label:'未确认'};
    const unique=new Map();
    for(const v of values){
      const known=intentCodes.get(v.code) || (v.acceptOptionLabel && v.code!=='INVALID_NUM' && intentCodes.get(v.label));
      const original=v.label || (v.code==='INVALID_NUM'?'无效号码':v.code);
      unique.set(known?'known:'+known.key:'raw:'+v.code,{key:known?.key||'',label:known?.label ||
        (original===v.code?v.code:original+' / '+v.code)});
    }
    if(unique.size===1){
      const [one]=unique.values();
      return one.key?one:{key:'',label:one.label+'（待判定）'};
    }
    return {key:'',label:'未确认（'+[...unique.values()].map(v=>v.label).join('、')+'）'};
  }
  function project(snapshot,receiptsByTarget) {
    const knownResults=new Set(window.DReview21DccFollowupFields?.visitResults || []);
    const origin=new Map(snapshot.receipts.map(r=>[r.id,r]));
    const cold=new Set(snapshot.receipts.filter(r=>r.coldTransfer?.fromTaskId).map(r=>r.coldTransfer.fromTaskId));
    const seats=new Map(snapshot.seats.map(r=>[r.id,r]));
    const evidence=new Map(), firstCall=new Map();
    for(const c of snapshot.calls||[]){
      const date=day(c.at);
      if(date&&(!firstCall.has(c.taskId)||date<firstCall.get(c.taskId)))firstCall.set(c.taskId,date);
    }
    for(const row of receiptsByTarget||[]){
      if(!evidence.has(row.taskId))evidence.set(row.taskId,[]);
      evidence.get(row.taskId).push(row);
    }
    return [...new Map(snapshot.records.map(record=>[record.taskId,record])).values()].map(t=>{
      const binding=t.skynet, intake=origin.get(binding.intakeId);
      const categoryId=t.categoryId||t.categoryContext||'';
      const ruleId=binding.assignmentRuleId||'';
      const currentSeat=seats.get(t.ownerId);
      const visits=(t.followupHistory||[]).filter(v=>v.roundId&&(!v.taskId||v.taskId===t.taskId));
      const completed=[...(binding.completedRounds||[]),binding.lastRound].filter(r=>r?.roundId&&(!r.taskId||r.taskId===t.taskId));
      const savedRounds=new Map(completed.map(r=>[r.roundId,r]));
      const rounds=[...savedRounds.values()].map(r=>{
        const sameRoundVisits=visits.filter(v=>v.roundId===r.roundId&&(!r.visitId||v.visitId===r.visitId));
        const visit=sameRoundVisits.at(-1);
        const formalVisits=sameRoundVisits.filter(v=>!v.draft&&!v.isDraft&&v.saved!==false&&!['草稿','draft'].includes(v.status)&&
          (r.predictiveHandoff?.transferred!==true || DSkynetIntake.nurtureMethod(v.callMode||v.callType)==='AI 外呼'));
        const channel=DSkynetIntake.nurtureMethod(r.callMethod||visit?.callMode||visit?.callType)||'方式未记录';
        const at=r.at||visit?.at||visit?.date;
        const fields=Object.fromEntries((Array.isArray(visit?.detailFields)?visit.detailFields:[]).flatMap(pair=>
          Array.isArray(pair)&&typeof pair[0]==='string'&&visit.details?.[pair[0]]!=null?[[pair[1]||pair[0],visit.details[pair[0]]]]:[]));
        const {key:intent,label:intentLabel}=roundIntent(t,r,formalVisits);
        const loss=roundLoss(r,formalVisits,knownResults);
        return {roundId:r.roundId,num:r.number||visit?.roundNumber,channel,at,date:day(at),result:r.result||visit?.result,intent,intentLabel,loss,fields};
      }).sort((a,b)=>(a.num||Infinity)-(b.num||Infinity));
      const wecom=new Map();
      for(const row of [...visits.map(visit=>({item:visit.wecom,visit})),{item:binding.wecom}]){
        const {item,visit}=row;
        if(!item?.roundId||!item.visitId||item.handoff?.taskId!==t.taskId||
            item.handoff.roundId!==item.roundId||item.handoff.visitId!==item.visitId||!day(item.firstPushedAt))continue;
        const key=item.roundId, prior=wecom.get(key);
        const complete=item.status==='已收到企微完成回包'&&day(item.completedAt)&&(
          visit?.visitId===item.visitId&&visit.roundId===key||
          visits.some(v=>v.roundId===key&&v.visitId===item.visitId&&v.wecom?.status==='已收到企微完成回包'));
        if(prior?.completedAt&&!complete)continue;
        wecom.set(key,{roundId:key,num:visit?.roundNumber||savedRounds.get(key)?.number||binding.roundNumber,
          pushedAt:item.firstPushedAt,date:day(item.firstPushedAt),completedAt:complete?item.completedAt:'',
          completedDate:complete?day(item.completedAt):'',result:complete?(visit?.result||prior?.result):'',
          waiting:!complete&&key===t.roundId&&t.taskStatus==='待企微培育'&&item.status==='待企微完成回包'});
      }
      const delivery=DSkynetIntake.deliveryState(t);
      const sentAt=delivery?.status==='已下发'?delivery.sentAt:'';
      const destinations=Array.isArray(delivery?.targets)?delivery.targets:[delivery?.target];
      const validTarget=r=>typeof r?.id==='string'&&r.id.trim()&&['internalTenant','externalSystem'].includes(r.type);
      const expected=new Map(destinations.filter(validTarget).map(r=>[r.type+':'+r.id,r.label||r.id]));
      const deliveryTargetsIncomplete=Boolean(sentAt)&&(!expected.size||destinations.some(target=>!validTarget(target)));
      const expectedTargets=[...expected.keys()];
      const seen=receiptsByOriginalTarget(evidence.get(t.taskId)||[], expected, delivery?.roundId, sentAt);
      const receipts=sentAt?expectedTargets.map(key=>seen.get(key)||{targetKey:key,target:expected.get(key),roundId:delivery.roundId,sentAt,status:'unverifiable',failures:[]}):[];
      const direct=intake?.entryRoute==='不经培育直接下发'||delivery?.event==='接入后'&&delivery?.action==='不经培育直接下发'||
        binding.decisionEvent==='接入后'&&binding.action==='不经培育直接下发';
      const started=day(t.createdAt)||day(intake?.receivedAt);
      const initialEntry=!direct&&nurtureRoutes.has(intake?.entryRoute)&&nurtureStates.has(intake?.entryStatus);
      const transfers=new Map(), wecomSuccess=new Map();
      const firstFor=(map,key,at)=>{
        const date=day(at), time=DWorkbenchFollowupHistory.stamp(at);
        if(key&&date&&(!map.has(key)||map.get(key).time>time))map.set(key,{roundId:key,date,at,time});
      };
      if(initialEntry&&intake.entryRoute==='企微培育')firstFor(transfers,intake.entryRoundId||t.taskId+'-01',t.createdAt||intake?.receivedAt);
      for(const h of binding.wecomEntries||[])firstFor(transfers,h.roundId,h.at);
      for(const h of wecom.values())firstFor(wecomSuccess,h.roundId,h.pushedAt);
      for(const h of binding.scenarioCalls||[]){
        if(h.taskId===t.taskId&&h.callId&&h.externalId&&h.scenario==='转企微跟进'&&h.operation==='企微移交包推送'&&h.status==='success')
          firstFor(wecomSuccess,h.roundId,h.at);
      }
      const entryDay=direct?'':initialEntry&&started?started:
        [...rounds.filter(r=>nurtureRoutes.has(r.channel)).map(r=>r.date),
          ...[...transfers.values(),...wecomSuccess.values()].map(r=>r.date),firstCall.get(t.taskId)].filter(Boolean).sort()[0]||'';
      // Later rounds take precedence over earlier outcomes, including later unconfirmed results.
      const latest=rounds.reduce((best,r)=>!best||(r.num||0)>(best.num||0)||
        (r.num||0)===(best.num||0)&&DWorkbenchFollowupHistory.stamp(r.at)>=DWorkbenchFollowupHistory.stamp(best.at)?r:best,null);
      const intent=latest?.intent||'';
      const loss=latest?.loss||'';
      return {id:t.taskId,started,entryDay,intent,intentLabel:latest?.intentLabel||'未确认',loss,latestRound:latest,currentRoundId:binding.roundId,currentRoundNumber:binding.roundNumber,
        transfers:[...transfers.values()],wecomSuccess:[...wecomSuccess.values()],status:t.taskStatus||'状态未记录',
        category:{value:categoryId||'__unknown__',label:t.category||categoryId||'分类未记录'},
        rule:ruleId?{id:ruleId,name:binding.assignmentRuleName||ruleId,version:binding.assignmentRuleVersion}:null,
        batch:intake?.importBatchId||'',seat:t.ownerId||'',
        seatName:currentSeat?.name||(t.ownerId?'坐席信息未记录（'+t.ownerId+'）':'未分配坐席'),
        rounds,wecom:[...wecom.values()],sentAt,deliveryRoundId:delivery?.roundId,deliveryTargetsIncomplete,
        deliveryBusinessType:window.DNurtureReportDeliveryTracking?.businessType(t,delivery,direct)||'unknown',
        deliveryStatus:delivery?.status||'',coldTransfer:cold.has(t.taskId),
        receipts};
    });
  }
  const confirmed=row=>['received','accepted'].includes(row.status);
  const dailyMetrics=[
    ['dailyEntered','进入培育','按任务首次进入任一培育方式的日期计一次。优先取接入策略命中的建任务日；旧任务无接入凭据时按最早可核对的培育动作归日。接入直发及去向未确认不计。'],
    ['dailyTasks','培育任务数','按任务创建日期和任务 ID 去重。包含接入时已建任务的直发和去向未确认记录；没有建任务的来件不计。此项不是培育分母。'],
    ['dailyRounds','回访次数','按已完成的回访轮次和完成日统计。同一任务同一轮补录不重复计；人工、预外呼、AI、企微的已完成轮次均可计入。'],
    ['dailySubmitted','提交下发总数','按原提交请求的目标数统计，归原提交日。一单多目标分开，同一目标多条线索只计一次，重试不增加原提交数。缺少原目标明细不补数。含接入直发。'],
    ['dailySuccess','下发成功数','按原提交请求的目标统计，以最新明确成功回执日归日：内部已接收或外部已受理。未回执或待核不算成功，含接入直发。'],
    ['dailyFailed','下发失败数','按原提交请求的目标统计，以最新明确失败回执日归日。重试待回执时不再计为当前失败，不改写业务回执记录。待核及未回执不计失败。'],
    ['dailyManual','人工外呼次数','按可关联到培育任务及轮次、具有实际发起时间的人工话单计；同通话编号去重，同轮不同通话分别计。不拿回访填单凑话单。'],
    ['dailyManualConnected','人工外呼接通数','取人工外呼话单明确的客户接通结果，归原发起日。不按通话时长或回访字段推断。'],
    ['dailyManualRate','人工外呼接通率','人工外呼接通数 ÷ 人工外呼次数。周期合计用周期内总接通数 ÷ 总次数；无外呼显示 —，结果未知的话单另提示。'],
    ['dailyPredictive','预外呼次数','按可关联到培育任务及轮次、具有实际发起时间的预外呼话单计。转 AI 仍只有一通原预外呼，不重复计算 AI 通话。'],
    ['dailyPredictiveConnected','预外呼接通数','取预外呼话单明确的客户接通结果，归原发起日。客户接通不等于转人工成功；是否转 AI 不替代客户接通证据。'],
    ['dailyPredictiveRate','预外呼接通率','预外呼接通数 ÷ 预外呼次数。周期合计用总接通数 ÷ 总次数；无外呼显示 —。'],
    ['dailyAI','AI 外呼次数','按能关联到本任务及轮次、留有实际发起时间的独立 AI 外呼话单计，同一通话编号去重。预外呼转 AI 不另算一次 AI 外呼。'],
    ['dailyAIConnected','AI 外呼接通数','取 AI 话单的明确客户接通结果，归原发起日。伪接通、未知结果、语音导航和回访结果不算接通。'],
    ['dailyAIRate','AI 外呼接通率','以明确接通的独立 AI 话单数除以 AI 外呼次数。周期合计用总接通数除以总外呼次数，不取每日平均。无 AI 外呼显示 —；未知结果只计次数。'],
    ['dailyWecom','转企微培育次数','按首次进入企微培育的轮次及进入日统计，同轮改派或推送重试不加数。历史无进入时间不反推。'],
    ['dailyWecomSuccess','转交企微成功数','按首次成功推送企微移交包的轮次及推送日统计，不是客户回复或完成回访。同轮重复推送不加数，跨日成功记在成功日。']
  ].map(([key,label,detail])=>({key,label,detail}));
  const dailyRate={dailyManualRate:['dailyManualConnected','dailyManual'],dailyPredictiveRate:['dailyPredictiveConnected','dailyPredictive'],dailyAIRate:['dailyAIConnected','dailyAI']};
  const dailyDefinition=new Map(dailyMetrics.map(m=>[m.key,m]));
  const seatMetrics=['seatDue','dailyRounds','dailyTasks','dailySuccess','dailyManual','dailyManualConnected','dailyPredictive','dailyPredictiveRate','seatAverage'].map(key=>{
    if(key==='seatDue')return {key,label:'当前到期任务数',detail:'查询时已到预约回访时间且仍待回访的任务，按当前承接账号和任务编号统计。日期筛选仅用于历史办理量。'};
    if(key==='seatAverage')return {key,label:'平均通话时长',detail:'仅取有实际通话时长的已接通人工及预外呼。排除振铃、未接通和时长缺失；合计用有效总秒数除以有效通数。'};
    const m=dailyDefinition.get(key);
    const detail={
      dailyTasks:'周期内该坐席有已完成回访、实际外呼或成功下发的任务，按任务 ID 去重。多人办过同一任务时各计一单，合计跨坐席去重。',
      dailyRounds:'按本轮保存的实际办理人和回访完成日计。同轮补录不重复，AI 独立完成不计个人工作量。',
      dailySuccess:'按确认成功的目标和回执日计，归原手动提交坐席。管理员审核不转移归属，自动下发不记个人业绩。'
    };
    return {...m,label:key==='dailyRounds'?'本期完成回访轮次':m.label,detail:detail[key]||m.detail+' 归原话单记录的坐席。'};
  });
  const seatDefinitions=new Map(seatMetrics.map(m=>[m.key,m]));
  function seatData(work,calls,delivery,from,to,receiptsReady,accept,ownAccount,followupRows=[]) {
    const groups=new Map();
    function groupFor(id,label){
      if(!groups.has(id))groups.set(id,{label,rows:new Map(),tasks:new Map()});
      return groups.get(id);
    }
    const add=(source,key,item)=>{
      const date=day(source.at);
      if(!date||date<from||date>to||!accept(source))return;
      const id=source.accountId||'__unknown__';
      const g=groupFor(id,source.actorName||'办理人未确认');
      if(!g.rows.has(key))g.rows.set(key,[]);
      g.rows.get(key).push(item);
      if(!g.tasks.has(source.taskId)||date<g.tasks.get(source.taskId).activity)
        g.tasks.set(source.taskId,{id:source.taskId,category:source.categoryLabel,rule:source.ruleName,batch:source.batch,activity:date});
    };
    for(const r of work)add(r,'dailyRounds',{...r,id:r.taskId,channel:r.method});
    for(const call of calls){
      if(call.mode==='AI 外呼')continue;
      const key=call.mode==='人工外呼'?'dailyManual':'dailyPredictive';
      add(call,key,call);
      if(call.connected===true){
        add(call,key+'Connected',call);
        add(call,Number.isFinite(call.talkSeconds)?'seatAverage':'missingTalk',call);
      }
    }
    for(const r of delivery)if(confirmed(r))add({...r,at:r.resultAt},'dailySuccess',{...r,id:r.taskId});
    for(const item of DNurtureReportSeatLoad.dimensions(followupRows,ownAccount)){
      if(!accept(item))continue;
      const group=groupFor(item.accountId,item.actorName);
      if(!group.rows.has('seatDue'))group.rows.set('seatDue',[]);
      group.rows.get('seatDue').push(item);
    }
    if(ownAccount&&!groups.size)groups.set(ownAccount.id,{label:ownAccount.name,rows:new Map(),tasks:new Map()});
    const sum=new Map(), unique=new Map();
    for(const {rows,tasks} of groups.values()){
      rows.set('dailyTasks',[...tasks.values()]);
      for(const [id,task] of tasks)if(!unique.has(id)||unique.get(id).activity>task.activity)unique.set(id,task);
      for(const [key,list] of rows){
        if(key==='dailyTasks')continue;
        if(!sum.has(key))sum.set(key,[]);
        for(const item of list)sum.get(key).push(item);
      }
    }
    sum.set('dailyTasks',[...unique.values()]);
    return {groups,sum,from,to,receiptsReady};
  }
  function seatReport(model,own,demo){
    const {groups,sum,from,to,receiptsReady}=model;
    const ordered=[...groups].sort(([a,x],[b,y])=>a==='__unknown__'?1:b==='__unknown__'?-1:x.label.localeCompare(y.label,'zh'));
    const body=[['total',{label:'合计',rows:sum}],...ordered].map(([actor,g])=>
      '<tr data-nr-seat-row="'+e(actor)+'"'+(actor==='total'?' class="nr-daily-total"':'')+'><th scope="row">'+e(g.label)+'</th>'+
      seatMetrics.map(m=>{
        const value=dailyValue(g.rows,m.key,receiptsReady),display=displayValue(m.key,value);
        return '<td data-nr-metric="'+m.key+'">'+(value!==null&&(value>0||dailyRate[m.key]||m.key==='seatAverage')?
          '<button type="button" class="nr-number" data-nr-seat-detail="'+e(encodeURIComponent(actor)+'|'+m.key)+'" aria-label="'+
          e(g.label+' '+m.label+' '+display+'，查看明细')+'">'+e(display)+'</button>':e(display))+'</td>';
      }).join('')+'</tr>').join('');
    const notes=[demo?'模拟数据。':own?'仅查看本人数据。':'当前租户全部坐席。','当前到期任务按查询时的承接人统计。所选日期内完成的回访归当轮办理人。'];
    if(count(sum,'missingTalk'))notes.push(count(sum,'missingTalk')+' 通已接通话单缺少有效时长，不参与平均。');
    if(!receiptsReady)notes.push('本次未能读取回执，下发成功数不出数。');
    return '<section class="nr-panel nr-seat-report"><div class="nr-title"><h2>坐席待办与办理量</h2><span>办理周期 '+e(from)+' 至 '+e(to)+'</span></div>'+
      '<p class="nr-scope" id="nr-access-scope">'+e(notes.join(' '))+'</p>'+table('坐席待办与办理量',['坐席',...seatMetrics.map(metric=>({metric,mode:'seat'}))],body)+'</section>';
  }

  function dailyData(tasks,calls,from,to,receiptsReady) {
    const rows=new Map(), sum=new Map();
    const bump=(date,key,item)=>{
      const row=rows.get(date);
      if(!row)return;
      for(const dst of [row,sum]){
        if(!dst.has(key))dst.set(key,[]);
        dst.get(key).push(item);
      }
    };
    for(let at=Date.parse(from+'T00:00:00Z');at<=Date.parse(to+'T00:00:00Z');at+=86400000)
      rows.set(new Date(at).toISOString().slice(0,10),new Map());
    const ids=new Set(tasks.map(t=>t.id));
    for(const task of tasks){
      const taskItem={id:task.id,category:task.category.label,rule:task.rule?.name,batch:task.batch,created:task.started,entry:task.entryDay};
      bump(task.started,'dailyTasks',taskItem);
      bump(task.entryDay,'dailyEntered',taskItem);
      for(const {date,roundId,channel,at,result} of task.rounds)bump(date,'dailyRounds',{id:task.id,roundId,channel,at,result});
      if(!task.receipts.length&&task.sentAt)bump(day(task.sentAt),'missingTarget',null);
      for(const receipt of task.receipts){
        const detail={...receipt,id:task.id};
        bump(day(receipt.sentAt),'dailySubmitted',detail);
        if(confirmed(receipt))bump(day(receipt.resultAt),'dailySuccess',detail);
        if(receipt.status==='failed')bump(day(receipt.resultAt),'dailyFailed',detail);
      }
      for(const h of task.transfers)bump(h.date,'dailyWecom',{...h,id:task.id});
      for(const h of task.wecomSuccess)bump(h.date,'dailyWecomSuccess',{...h,id:task.id});
    }
    for(const call of calls){
      if(!ids.has(call.taskId))continue;
      const key=call.mode==='AI 外呼'?'dailyAI':call.mode==='人工外呼'?'dailyManual':'dailyPredictive', date=day(call.at);
      bump(date,key,call);
      if(call.connected===true)bump(date,key+'Connected',call);
      else if(call.connected==null)bump(date,'unknownCall',null);
    }
    return {rows,sum,from,to,receiptsReady};
  }
  const count=(row,key)=>row.get(key)?.length||0;
  function dailyValue(row,key,receiptsReady) {
    if(!receiptsReady&&['dailySuccess','dailyFailed'].includes(key))return null;
    if(key==='seatAverage')return count(row,key)?row.get(key).reduce((sum,r)=>sum+r.talkSeconds,0)/count(row,key):null;
    const rate=dailyRate[key];
    if(!rate)return count(row,key);
    return count(row,rate[1])?count(row,rate[0])*100/count(row,rate[1]):null;
  }
  const displayValue=(key,value)=>value===null?'—':dailyRate[key]?value.toFixed(2)+'%':key==='seatAverage'?value.toFixed(1)+' 秒':String(value);
  function dailyReport(model,own,demo) {
    const {rows,sum,from,to,receiptsReady}=model;
    const body=[['total',sum],...rows].map(([date,row])=>'<tr data-nr-day="'+e(date)+'"'+
      (date==='total'?' class="nr-daily-total"':'')+'><th scope="row">'+e(date==='total'?'周期合计':date)+'</th>'+
      dailyMetrics.map(m=>{
        const value=dailyValue(row,m.key,receiptsReady), display=displayValue(m.key,value);
        const detail=value!==null&&(dailyRate[m.key]||value>0);
        return '<td data-nr-metric="'+m.key+'">'+(detail?'<button type="button" class="nr-number" data-nr-daily="'+e(date+'|'+m.key)+'" aria-label="'+
          e((date==='total'?'周期合计':date)+' '+m.label+' '+display+'，查看明细')+'">'+e(display)+'</button>':e(display))+'</td>';
      }).join('')+'</tr>').join('');
    const notes=[demo?'数据范围：模拟样本，不含本机业务记录。':own?'数据范围：仅本人当前承接的任务。':'数据范围：当前租户。','每天一行，按北京时间。各项按各自动作日期归集，提交与回执可能跨日。'];
    if(!receiptsReady)notes.push('本次未能读取回执，成功数与失败数不出数。');
    if(count(sum,'missingTarget'))notes.push(count(sum,'missingTarget')+' 笔提交缺少原目标明细，未计入提交总数。');
    if(count(sum,'unknownCall'))notes.push(count(sum,'unknownCall')+' 通话单接通结果未确认，只计外呼次数。');
    return '<section class="nr-panel nr-daily"><div class="nr-title"><h2>培育任务日报</h2><span>统计周期 '+e(from)+' 至 '+e(to)+'</span></div>'+
      '<p class="nr-scope" id="nr-access-scope">'+e(notes.join(' '))+'</p>'+table('培育任务日报',['日期',...dailyMetrics.map(metric=>({metric,mode:'daily'}))],body)+'</section>';
  }

  const businessMetrics=[
    {key:'tasks',label:'培育任务数',detail:'按任务创建日期选定同一批任务，再按任务 ID 去重。包括已建任务的接入直发，未建任务的来件不计。'},
    {key:'entered',label:'进入培育数',detail:'有可核对培育分支或实际培育凭据的任务。排除接入直发和去向未确认，这是各项基础占比的分母。'},
    {key:'visited',label:'已回访任务数／占比',rate:true,detail:'至少有一轮已完成回访的培育任务 ÷ 进入培育的任务。同任务多轮回访只计一次。'},
    {key:'unvisited',label:'首访未完成',detail:'已进入培育、尚无已完成回访轮次的任务数。已拨号但未完成回访的任务也计入。'},
    {key:'pendingOutcome',label:'已回访待判定',detail:'已完成回访且最新完成轮次缺意向或战败判定的任务数。每个任务按缺少的判定归入一个原因。'},
    {key:'intentCoverage',label:'意向判定覆盖率',rate:true,detail:'最新完成轮次的意向等级为高、中、低或无意向的任务数 ÷ 已完成回访的培育任务数。无效号码、空值及无法识别的等级待判定。'},
    {key:'high',label:'高意向占比',rate:true,detail:'最新完成轮次的意向等级为「高」的任务数 ÷ 进入培育的任务数。字母评级和回访文字不能单独确定意向等级。'},
    {key:'sent',label:'下发占比',rate:true,detail:'至少一个目标有成功回执的培育任务 ÷ 进入培育的任务。一单多目标只计一次，提交未回执不算成功。'},
    {key:'lost',label:'战败占比',rate:true,detail:'最新完成轮次的正式回访结果为「战败」或「阶段性战败」的任务数 ÷ 进入培育任务数。其他有效回访结果计为非战败，结果缺失、无法识别或相互冲突时列为待判定。'}
  ];
  function businessData(tasks,from,to,receiptReady,demo){
    const cohort=tasks.filter(t=>t.started&&t.started>=from&&t.started<=to);
    const grouped=new Map();
    for(const task of cohort){
      const {label}=task.category,value='category:'+task.category.value;
      if(!grouped.has(value))grouped.set(value,{label,tasks:[]});
      grouped.get(value).tasks.push(task);
    }
    grouped.set('total',{label:'合计',tasks:cohort});
    const dispatch=window.DNurtureReportDispatchMetrics.build(cohort,receiptReady,{from,to});
    return {grouped,from,to,receiptReady,demo,dispatch};
  }
  function businessCell(group,key,model){
    const entered=group.tasks.filter(t=>t.entryDay&&t.deliveryBusinessType!=='direct');
    const visited=entered.filter(t=>t.latestRound);
    const intentCoverage=visited.filter(t=>t.intent);
    const high=intentCoverage.filter(t=>t.intent==='high');
    const sent=t=>model.dispatch.confirmedByTask.has(t.id);
    const selection={
      tasks:group.tasks,entered,visited,intentCoverage,high,
      unvisited:entered.filter(t=>!t.latestRound),
      pendingOutcome:visited.filter(t=>!t.intent||!t.loss),
      sent:entered.filter(sent),lost:visited.filter(t=>t.loss==='lost')
    };
    if((key==='sent'&&!model.receiptReady)||
        (key==='high'&&entered.length&&!entered.some(t=>t.intent))||
        (key==='lost'&&entered.length&&!entered.some(t=>t.loss)))return {text:'—',tasks:[],denominator:0};
    const tasks=selection[key],n=tasks.length;
    const rate=businessMetrics.find(m=>m.key===key).rate;
    const denominator=key==='intentCoverage'?visited.length:entered.length;
    return {tasks,denominator:rate?denominator:0,text:rate?
      (denominator?n+'/'+denominator+' · '+(100*n/denominator).toFixed(2)+'%':'—'):String(n)};
  }
  function businessReport(model,own){
    const {grouped,from,to,demo,receiptReady}=model;
    const summary=['unvisited','pendingOutcome','intentCoverage'].map(key=>{
      const metric=businessMetrics.find(m=>m.key===key);
      const cell=businessCell(grouped.get('total'),key,model);
      const value=cell.text==='—'?'—':'<button type="button" class="nr-number" data-nr-business="total|'+key+
        '" aria-label="'+e(metric.label+' '+cell.text+'，查看明细')+'">'+e(cell.text)+'</button>';
      return '<div class="nr-card"><span>'+e(metric.label)+'</span><strong>'+value+'</strong></div>';
    }).join('');
    const ordered=['total',...[...grouped.keys()].filter(k=>k!=='total')];
    const rows=ordered.map(key=>{
      const group=grouped.get(key);
      return '<tr data-nr-business-row="'+e(key)+'"'+(key==='total'?' class="nr-daily-total"':'')+'><th scope="row">'+e(group.label)+'</th>'+
        businessMetrics.map(m=>{
          const cell=businessCell(group,m.key,model);
          return '<td data-nr-metric="'+m.key+'">'+(cell.text!=='—'&&(cell.tasks.length||cell.denominator)?
            '<button type="button" class="nr-number" data-nr-business="'+e(encodeURIComponent(key)+'|'+m.key)+'" aria-label="'+
            e(group.label+' '+m.label+' '+cell.text+'，查看明细')+'">'+e(cell.text)+'</button>':e(cell.text))+'</td>';
        }).join('')+'</tr>';
    }).join('');
    const notes=[demo?'模拟样本，不含本机业务记录。':own?'仅本人当前承接的任务。':'当前租户全部培育任务。','按任务创建日选取同一批任务，结果取查询时已保存的最新记录。'];
    if(!demo)notes.push('意向、战败取最新完成轮次的已确认结果。缺少全部意向或战败判定时，对应占比显示 —。');
    if(!receiptReady)notes.push('本次未能读取下发回执，下发占比不出数。');
    return '<div class="nr-cards" aria-label="回访与意向判定">'+summary+'</div>'+
      window.DNurtureReportDispatchMetrics.render(model.dispatch)+
      '<section class="nr-panel nr-business"><div class="nr-title"><h2>培育业务成效</h2><span>任务创建周期 '+e(from)+' 至 '+e(to)+'</span></div>'+
      '<p class="nr-scope" id="nr-access-scope">'+e(notes.join(' '))+'</p>'+table('培育业务成效',['二级业务分类',
      ...businessMetrics.map(metric=>({metric,mode:'business'}))],rows)+'</section>';
  }
  function showBusinessDetail(model,groupKey,key,scopeMatches){
    if(!scopeMatches())return;
    const group=model.grouped.get(groupKey),metric=businessMetrics.find(m=>m.key===key);
    if(!group||!metric)return;
    const cell=businessCell(group,key,model);
    if(cell.text==='—')return;
    const pending=key==='pendingOutcome', firstVisit=key==='unvisited';
    const missingReason=t=>!t.intent&&!t.loss?'两项均缺':!t.intent?'仅缺意向判定':'仅缺战败判定';
    const options=values=>values.map(v=>'<option value="'+e(v)+'">'+e(v)+'</option>').join('');
    const pendingFilters=pending?'<div class="nr-filters"><label>最新轮次方式<select data-biz-mode><option value="">全部方式</option>'+
      options([...new Set(cell.tasks.map(t=>t.latestRound.channel))])+'</select></label>'+
      '<label>缺失原因<select data-biz-reason><option value="">全部原因</option>'+
      options(['仅缺意向判定','仅缺战败判定','两项均缺'])+'</select></label></div>':'';
    const dialog=DUI.dialog(group.label+' · '+metric.label,'<p class="nr-scope">'+
      e((model.demo?'模拟数据。':'')+'统计值 '+cell.text+'。任务创建日 '+model.from+' 至 '+model.to+'。')+
      '</p>'+pendingFilters+'<div class="nr-business-detail"></div>',[{label:'关闭',run:close=>close()}],{drawer:true});
    const slot=dialog.element.querySelector('.nr-business-detail'),size=50;
    const mode=dialog.element.querySelector('[data-biz-mode]'), reason=dialog.element.querySelector('[data-biz-reason]');
    let page=0,max=1;
    function draw(){
      if(!scopeMatches()){dialog.close();return;}
      const selected=pending?cell.tasks.filter(t=>(!mode.value||t.latestRound.channel===mode.value)&&
        (!reason.value||missingReason(t)===reason.value)):cell.tasks;
      max=Math.max(1,Math.ceil(selected.length/size));
      const headers=firstVisit?['任务编号','进入培育日','二级分类','分配规则','当前承接坐席','当前状态']:
        pending?['任务编号','缺失原因','最新轮次方式','二级分类','最新轮次','回访完成时间','已确认意向','已确认战败结果']:
          ['任务编号','创建日','二级分类','已完成回访','最新轮次意向','最新战败判定','成功回执目标'];
      const details=selected.slice(page*size,(page+1)*size).map(t=>{
        if(firstVisit)return [t.id,t.entryDay,t.category.label,t.rule?.name||'未记录',t.seatName,t.status];
        const intent=t.intentLabel||'未确认';
        const loss=t.loss==='lost'?'战败':t.loss==='notLost'?'非战败':'未确认';
        if(pending)return [t.id,missingReason(t),t.latestRound.channel,t.category.label,t.latestRound.roundId,localTime(t.latestRound.at),intent,loss];
        return [t.id,t.started,t.category.label,t.rounds.length,intent,loss,
          model.receiptReady?(model.dispatch.confirmedByTask.get(t.id)||[]).map(r=>r.name).join('、')||'暂无成功回执':'回执不可读'];
      });
      slot.innerHTML=(pending?'<p class="nr-scope" role="status">筛选结果 '+selected.length+' 个任务</p>':'')+
        (details.length?table(metric.label+'任务明细',headers,textRows(details)):
          '<p class="nr-empty">当前条件下没有符合的任务。</p>')+
        (max>1?'<nav class="nr-detail-pagination" aria-label="明细翻页"><button class="btn" data-biz-step="-1" '+(!page?'disabled':'')+
          '>上一页</button><span>第 '+(page+1)+' / '+max+' 页</span><button class="btn" data-biz-step="1" '+(page+1===max?'disabled':'')+'>下一页</button></nav>':'');
    }
    if(pending)for(const filter of [mode,reason])filter.addEventListener('change',()=>{page=0;draw();});
    slot.addEventListener('click',ev=>{
      const b=ev.target.closest('[data-biz-step]');
      if(!b)return;
      if(!scopeMatches()){dialog.close();return;}
      page=Math.max(0,Math.min(max-1,page+Number(b.dataset.bizStep)));draw();
    });
    draw();
  }

  const trendGroups={
    nurture:{label:'培育量',keys:['dailyEntered','dailyTasks','dailyRounds']},
    delivery:{label:'下发',keys:['dailySubmitted','dailySuccess','dailyFailed']},
    outbound:{label:'外呼量',keys:['dailyManual','dailyManualConnected','dailyPredictive','dailyPredictiveConnected','dailyAI','dailyAIConnected']},
    rate:{label:'接通率',keys:['dailyManualRate','dailyPredictiveRate','dailyAIRate']},
    wecom:{label:'企微',keys:['dailyWecom','dailyWecomSuccess']}
  };
  const seriesColors=['#1765ce','#007d6c','#ac5100','#7b4bc3','#99335c','#2e6c86'];
  const seriesDashes=['','7 4','3 3','9 4 2 4','12 4','2 4 6 4'];
  function mountTrend(root,model,initialMode,onMode) {
    const dates=[...model.rows.keys()];
    if(!dates.length)return;
    root.innerHTML='<section class="nr-panel nr-trend"><div class="nr-title"><h2>培育趋势</h2>'+
      '<label>指标组 <select id="nr-trend-group">'+Object.entries(trendGroups).map(([key,g])=>'<option value="'+key+'">'+e(g.label)+'</option>').join('')+'</select></label></div>'+
      '<p class="nr-scope" id="nr-trend-note"></p><div id="nr-plot"></div>'+
      '<label class="nr-trend-slider">查看日期 <input id="nr-trend-date" type="range" min="0" max="'+(dates.length-1)+'" value="'+(dates.length-1)+'" '+(dates.length===1?'disabled':'')+'></label>'+
      '<div class="nr-trend-readout" id="nr-trend-readout" aria-live="polite"></div></section>';
    const select=root.querySelector('#nr-trend-group'), slider=root.querySelector('#nr-trend-date');
    const plot=root.querySelector('#nr-plot'), note=root.querySelector('#nr-trend-note'), readout=root.querySelector('#nr-trend-readout');
    select.value=initialMode;
    const left=57,right=24,top=16,bottom=181,width=820;
    const x=i=>dates.length===1?(left+width-right)/2:left+i*(width-left-right)/(dates.length-1);
    let lineValues=[],keys=[],upper=0,percent=false,chart,marker,dots=[];
    const y=value=>bottom-value*(bottom-top)/upper;
    function showDay() {
      const i=Number(slider.value), date=dates[i], pos=x(i);
      slider.setAttribute('aria-valuetext',date);
      if(marker){marker.setAttribute('x1',pos);marker.setAttribute('x2',pos);}
      dots.forEach((dot,j)=>{
        const value=lineValues[j][i]; dot.style.display=value===null?'none':'';
        if(value!==null){dot.setAttribute('cx',pos);dot.setAttribute('cy',y(value));}
      });
      readout.innerHTML='<strong>'+e(date)+'</strong>'+keys.map((key,j)=>'<span><i style="--nr-series:'+seriesColors[j]+'" aria-hidden="true"></i>'+
        e(dailyDefinition.get(key).label)+' <b>'+e(displayValue(key,lineValues[j][i]))+'</b></span>').join('');
    }
    function draw() {
      keys=trendGroups[select.value].keys;
      percent=select.value==='rate';
      lineValues=keys.map(key=>dates.map(date=>dailyValue(model.rows.get(date),key,model.receiptsReady)));
      const peak=lineValues.reduce((n,line)=>line.reduce((a,v)=>v===null?a:Math.max(a,v),n),0);
      const unit=peak>0?Math.pow(10,Math.floor(Math.log10(peak))):1;
      const step=percent?25:Math.max(1,Math.ceil(peak/(4*unit))*unit);
      upper=step*4;
      note.textContent='按日展示，与下方日报使用同一筛选范围。'+(percent?'无外呼当天留空，不按 0% 绘制。':'');
      const grid=Array.from({length:5},(_,i)=>{
        const value=step*i, pos=y(value);
        return '<line x1="'+left+'" x2="'+(width-right)+'" y1="'+pos+'" y2="'+pos+'" class="nr-plot-grid"/>'+
          '<text x="'+(left-9)+'" y="'+(pos+4)+'" text-anchor="end">'+e(value+(percent?'%':''))+'</text>';
      }).join('');
      const labelSlots=[...new Set(Array.from({length:Math.min(6,dates.length)},(_,i)=>Math.round(i*(dates.length-1)/Math.max(1,Math.min(6,dates.length)-1))))];
      const ticks=labelSlots.map(i=>'<text x="'+x(i)+'" y="203" text-anchor="middle">'+e(dates[i].slice(5))+'</text>').join('');
      const plots=lineValues.map((line,j)=>{
        let d='',inLine=false;
        const points=[];
        line.forEach((value,i)=>{
          if(value===null){inLine=false;return;}
          d+=(inLine?' L':' M')+x(i).toFixed(2)+' '+y(value).toFixed(2);inLine=true;
          if(dates.length<=32||line[i-1]==null&&line[i+1]==null)
            points.push('<circle cx="'+x(i)+'" cy="'+y(value)+'" r="2.5" fill="'+seriesColors[j]+'"/>');
        });
        return '<path d="'+d+'" fill="none" stroke="'+seriesColors[j]+'" stroke-width="2.5" stroke-linejoin="round" stroke-dasharray="'+seriesDashes[j]+'"/>'+points.join('');
      });
      plot.innerHTML='<svg class="nr-plot" viewBox="0 0 '+width+' 214" role="img" aria-label="'+e(trendGroups[select.value].label+'每日趋势，可用下方日期滑块查看精确值')+'">'+
        grid+ticks+plots.join('')+'<line class="nr-plot-marker" y1="'+top+'" y2="'+bottom+'"/>'+
        keys.map((_,j)=>'<circle data-nr-dot="" r="4.5" fill="'+seriesColors[j]+'" stroke="#fff" stroke-width="1.5"/>').join('')+'</svg>';
      chart=plot.querySelector('svg');marker=chart.querySelector('.nr-plot-marker');dots=[...chart.querySelectorAll('[data-nr-dot]')];
      chart.addEventListener('pointermove',ev=>{
        if(ev.pointerType==='touch'||dates.length<2)return;
        const transform=chart.getScreenCTM();
        if(!transform)return;
        const position=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(transform.inverse()).x;
        const i=Math.max(0,Math.min(dates.length-1,Math.round((position-left)*(dates.length-1)/(width-left-right))));
        if(i!==Number(slider.value)){slider.value=i;showDay();}
      });
      showDay();
    }
    select.addEventListener('change',()=>{onMode(select.value);draw();});
    slider.addEventListener('input',showDay);
    draw();
  }

  const dailyClock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const localTime=value=>{
    const at=DWorkbenchFollowupHistory.stamp(value);
    return Number.isFinite(at)?dailyClock.format(at):'未记录';
  };
  function showDailyDetail(model,date,key,scopeMatches,seatLabel='') {
    const m=(seatLabel?seatDefinitions:dailyDefinition).get(key), row=date==='total'?model.sum:model.rows.get(date);
    if(!row||!m||!scopeMatches())return;
    const value=dailyValue(row,key,model.receiptsReady), rate=dailyRate[key];
    if(value===null||(!rate&&!value&&key!=='seatAverage'))return;
    const entries=row.get(rate?rate[1]:key)||[];
    let headers,map;
    if(['dailyTasks','dailyEntered'].includes(key)){
      headers=seatLabel?['任务编号','周期内首次计入日','二级业务分类','分配规则','来源批次']:
        ['任务编号','创建日期','首次进入培育日期','二级业务分类','分配规则','来源批次'];
      map=r=>[r.id,...(seatLabel?[r.activity]:[r.created||'未记录',r.entry||'未记录']),r.category,r.rule||'未记录',r.batch||'未记录'];
    }else if(key==='dailyRounds'){
      headers=['任务编号','回访轮次','培育方式','完成时间',seatLabel?'当轮办理人':'回访结果'];
      map=r=>[r.id,r.roundId,r.channel,localTime(r.at),(seatLabel?r.actorName:r.result)||'未记录'];
    }else if(['dailySubmitted','dailySuccess','dailyFailed'].includes(key)){
      headers=['任务编号','下发目标','原请求编号','原提交时间','最新回执','回执时间'];
      if(seatLabel)headers.push('原提交人');
      map=r=>[r.id,r.target,r.requestId||'未记录',localTime(r.sentAt),deliveryLabels[r.status]||'待核对',localTime(r.resultAt),...(seatLabel?[r.actorName]:[])];
    }else if(['dailyWecom','dailyWecomSuccess'].includes(key)){
      headers=['任务编号','企微培育轮次','动作','发生时间'];
      map=r=>[r.id,r.roundId,key==='dailyWecom'?'进入企微培育':'移交包推送成功',localTime(r.at)];
    }else{
      headers=['任务编号','轮次','通话编号','外呼方式','发起时间','客户接通结果'];
      if(seatLabel)headers.push('原话单坐席','有效通话时长');
      map=r=>[r.taskId,r.roundId,r.callId,r.mode,localTime(r.at),r.connected===true?'已接通':r.connected===false?'未接通':'未确认',
        ...(seatLabel?[r.actorName,r.talkSeconds===null?'未确认':r.talkSeconds+' 秒']:[])];
    }
    const period=date==='total'?model.from+' 至 '+model.to:date;
    const valueLabel=displayValue(key,value);
    const formula=rate?'：'+count(row,rate[0])+' 通确认接通 / '+count(row,rate[1])+' 通外呼。下表列出分母话单。':key==='seatAverage'?'：'+entries.reduce((sum,r)=>sum+r.talkSeconds,0)+' 秒 / '+entries.length+' 通有时长话单。':'。';
    const dialog=DUI.dialog((seatLabel?seatLabel+' · ':'')+m.label+' · '+period,
      '<p class="nr-scope">'+e((model.demo?'模拟数据。':'')+'统计值 '+valueLabel+formula+' 时间均为北京时间。')+'</p><div class="nr-daily-detail"></div>',
      [{label:'关闭',run:close=>close()}],{drawer:true});
    const slot=dialog.element.querySelector('.nr-daily-detail'), pageSize=50,pageCount=Math.ceil(entries.length/pageSize);
    let page=0;
    function showPage(){
      slot.innerHTML=table(m.label+'明细',headers,textRows(entries.slice(page*pageSize,(page+1)*pageSize).map(map)))+
        (pageCount>1?'<nav class="nr-detail-pagination" aria-label="明细翻页"><button type="button" class="btn" data-nr-step="-1" '+(page<=0?'disabled':'')+'>上一页</button>'+
          '<span>第 '+(page+1)+' / '+pageCount+' 页，共 '+entries.length+' 条</span>'+
          '<button type="button" class="btn" data-nr-step="1" '+(page+1>=pageCount?'disabled':'')+'>下一页</button></nav>':'');
    }
    slot.addEventListener('click',ev=>{
      const button=ev.target.closest('[data-nr-step]');
      if(!button)return;
      if(!scopeMatches()){dialog.close();return;}
      const step=Number(button.dataset.nrStep);
      page=Math.min(pageCount-1,Math.max(0,page+step));showPage();
      (slot.querySelector('[data-nr-step="'+step+'"]:not([disabled])')||slot.querySelector('[data-nr-step]:not([disabled])'))?.focus();
    });
    showPage();
  }

  let tipSerial=0;
  function metricLabel(metric,mode) {
    const ref='nr-definition-'+(++tipSerial);
    const note=window.DNurtureMetricNotes?.[mode]?.[metric.label];
    const detail=note?[note.id+' · '+note.meaning,metric.detail,'例：'+note.example].filter(Boolean).join('\n'):metric.detail||'';
    return '<span class="nr-metric-label">'+e(metric.label)+'<button type="button" class="nr-info" aria-label="'+e(metric.label+'的统计口径')+'" aria-describedby="'+ref+'"><span aria-hidden="true">i</span></button>'+
      '<span id="'+ref+'" class="nr-sr">'+e(detail)+'</span></span>';
  }
  function bindMetricTips(root) {
    const tip=root.querySelector('#nr-tooltip');
    let anchor=null, pinned=false, timer=0;
    function close() {
      clearTimeout(timer);tip.hidden=true;anchor=null;pinned=false;
      document.removeEventListener('keydown',escape,true);
    }
    function escape(ev) {
      if(ev.key==='Escape' && anchor){ ev.preventDefault();ev.stopPropagation();close(); }
    }
    function open(button) {
      if(anchor!==button)pinned=false;
      clearTimeout(timer);anchor=button;
      tip.textContent=document.getElementById(button.getAttribute('aria-describedby')).textContent;
      tip.hidden=false;
      const rect=button.getBoundingClientRect(), w=tip.offsetWidth,h=tip.offsetHeight;
      tip.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-w-8))+'px';
      const top=rect.bottom+h+14<=window.innerHeight?rect.bottom+6:rect.top-h-6;
      tip.style.top=Math.max(8,Math.min(top,window.innerHeight-h-8))+'px';
      document.addEventListener('keydown',escape,true);
    }
    const buttonOf=ev=>ev.target.closest('.nr-info');
    function later(){clearTimeout(timer);timer=setTimeout(()=>{if(!pinned)close();},180);}
    root.addEventListener('pointerover',ev=>{const b=buttonOf(ev);if(b&&ev.pointerType!=='touch')open(b);});
    root.addEventListener('pointerout',ev=>{
      const b=buttonOf(ev);
      if(b&&b===anchor&&!b.contains(ev.relatedTarget)&&document.activeElement!==b&&!pinned)later();
    });
    tip.addEventListener('pointerenter',()=>clearTimeout(timer));
    tip.addEventListener('pointerleave',()=>{if(anchor&&document.activeElement!==anchor&&!pinned)later();});
    root.addEventListener('focusin',ev=>{const b=buttonOf(ev);if(b)open(b);});
    root.addEventListener('focusout',ev=>{if(buttonOf(ev)===anchor)close();});
    root.addEventListener('click',ev=>{
      const b=buttonOf(ev);
      if(!b){if(!tip.contains(ev.target))close();return;}
      if(b===anchor&&pinned){close();return;}
      open(b);pinned=true;
    });
    root.addEventListener('scroll',ev=>{if(ev.target!==tip)close();},true);
    return close;
  }
  const directorySelect=(id,label)=>'<label>'+label+'<select id="'+id+'" disabled><option value="">全部</option></select></label>';
  const dateInput=(id,label,value)=>'<label><span data-nr-date-label>'+label+'</span><input type="date" required id="'+id+'" value="'+value+'"></label>';
  function viewSwitcher(byBusiness){
    const detail=byBusiness?'comparison':'tracking';
    return '<div class="nr-view-switch" role="group" aria-label="报表视图">'+
      '<button type="button" data-nr-view="overview" aria-pressed="true">'+(byBusiness?'培育业务成效':'任务概览')+'</button>'+
      '<button type="button" data-nr-view="'+detail+'" aria-pressed="false">'+(byBusiness?'分配规则效果对比':'下发回执跟踪')+'</button></div>';
  }
  function render(c,bySeat=false,byBusiness=false){
    const access=reportAccess(c);
    if(!access) return '<div class="d-page-empty">当前租户没有报表查看权限。</div>';
    const own=access==='self';
    const title=byBusiness?'业务报表':bySeat?'坐席报表':'任务报表';
    const intro=byBusiness?'按二级业务分类看同一批任务的回访、意向、下发和战败。':bySeat?'按实际办理坐席看回访、下发和通话表现。':'看这批线索培育到哪了，哪些卡在回访或下发。';
    const guidePage=byBusiness?'business':bySeat?'seat':'task';
    return '<main class="nr-page"><header class="nr-head"><div><p>报表中心 / 培育报表 / '+title+'</p><h1>'+title+'</h1><div>'+intro+'</div></div><div class="nr-source"><span class="nr-mock" id="nr-source-label">本机原型业务记录</span><a id="nr-metric-guide" href="docs/nurture-metric-dictionary.html?page='+guidePage+'" target="_blank" rel="noopener">指标说明</a><button type="button" class="btn" id="nr-demo-toggle" aria-pressed="false">查看模拟数据</button></div></header>'+
      '<p id="nr-demo-note" class="nr-demo-note" role="status" hidden>当前展示模拟数据。</p>'+
      (bySeat?'':viewSwitcher(byBusiness))+
      '<form class="nr-filters" id="nr-filter">'+
      dateInput('nr-from','开始日期',monthStart())+dateInput('nr-to','结束日期',now()) +directorySelect('nr-category','二级业务分类')+
      directorySelect('nr-rule','分配规则')+directorySelect('nr-batch','来源批次')+
      (bySeat?(own?'<label>坐席<input id="nr-seat-self" value="'+e(c.account.name)+'（本人）" readonly></label>':directorySelect('nr-seat','坐席')):'')+'<label>租户<input value="'+e(c.scope.label||c.scope.id)+'" readonly></label><div class="nr-buttons"><button class="btn btn-primary" type="submit" disabled>查询</button><button class="btn" type="reset">重置</button></div>'+
      '</form><p id="nr-error" role="alert" hidden></p><p id="nr-directory-status" class="nr-scope" role="status">正在读取当前租户的原型业务记录…</p>'+
      (!bySeat&&!byBusiness?'<div id="nr-followup"></div>':'')+
      '<div id="nr-trend"></div><div id="nr-daily"></div><div id="nr-results"></div><div id="nr-tooltip" class="nr-tooltip" role="tooltip" aria-hidden="true" hidden></div></main>';
  }
  const table=(label,headers,body)=>'<div class="nr-scroll" tabindex="0" role="region" aria-label="'+e(label)+'"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+(typeof x==='string'?e(x):metricLabel(x.metric,x.mode))+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  function init(c,bySeat=false,byBusiness=false){
    const access=reportAccess(c), own=access==='self';
    if(!access) return;
    const root=document.querySelector('.nr-page'), $=id=>root.querySelector('#'+id);
    let tasks=[],calls=[],workRounds=[],seatDelivery=[],ruleBook=new Map(),ready=false,receiptReady=false,request=0;
    const form=$('nr-filter'), results=$('nr-results'), daily=$('nr-daily'), trend=$('nr-trend');
    const followup=$('nr-followup');
    let followupRows=[];
    let model=null,chartMode='nurture',example=null,savedReal=null;
    const filterIds=['nr-category','nr-rule','nr-batch','nr-seat'];
    const scopeMatches=()=>{
      const now=DSession.context();
      return root.isConnected&&!root.closest('[hidden]')&&reportAccess(now)===access&&now.account.id===c.account.id&&
        now.scope.id===c.scope.id&&now.scope.tenant.brandId===c.scope.tenant.brandId;
    };
    const closeMetricTip=bindMetricTips(root);
    let view='overview';
    let ranges=new Map();
    const range=()=>({from:$('nr-from').value,to:$('nr-to').value});
    function restoreRange(){
      let dates=ranges.get(view);
      if(!dates){
        if(view==='comparison'){
          const today=now();
          const first=new Date(today+'T00:00:00Z');
          first.setUTCDate(first.getUTCDate()-29);
          dates={from:first.toISOString().slice(0,10),to:today};
        }else{
          dates=example || {from:monthStart(),to:now()};
        }
      }
      $('nr-from').value=dates.from;
      $('nr-to').value=dates.to;
    }
    function changeView(next){
      if(next===view||!scopeMatches())return;
      ranges.set(view,range());
      if(next==='tracking'&&!ranges.has(next))ranges.set(next,range());
      view=next;
      $('nr-metric-guide').href='docs/nurture-metric-dictionary.html?page='+(next==='overview'?(byBusiness?'business':'task'):next);
      restoreRange();
      for(const button of root.querySelectorAll('[data-nr-view]')){
        button.setAttribute('aria-pressed',String(button.dataset.nrView===next));
      }
      const prefix=next==='comparison'?'入培':next==='tracking'?'提交':'';
      const labels=form.querySelectorAll('[data-nr-date-label]');
      labels[0].textContent=prefix+'开始日期';
      labels[1].textContent=prefix+'结束日期';
      show();
    }
    function show(){
      closeMetricTip();
      if(!ready||!scopeMatches())return;
      const from=$('nr-from').value,to=$('nr-to').value, err=$('nr-error');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to){
        err.hidden=false;err.textContent='请填写有效日期，开始日期不能晚于结束日期。';daily.textContent='';trend.textContent='';results.textContent='';if(followup)followup.replaceChildren();model=null;return;
      }
      err.hidden=true;
      const choose=(id,v)=>$(id).value===''||$(id).value===v;
      const baseMatch=(category,rule,batch)=>choose('nr-category',category)&&choose('nr-rule',rule)&&choose('nr-batch',batch);
      const selectedTasks=tasks.filter(task=>baseMatch(task.category.value,task.rule?.id,task.batch));
      results.replaceChildren();
      trend.replaceChildren();
      daily.replaceChildren();
      if(followup)followup.replaceChildren();
      if(view!=='overview'){
        const host=document.createElement('div');
        results.append(host);
        const options={scopeMatches:()=>scopeMatches()&&host.isConnected&&ready,demo:Boolean(example)};
        if(view==='comparison'){
          const report=window.DNurtureRuleComparison;
          model=report.build({tasks:selectedTasks,calls,from,to,asOfDay:now(),receiptsReady:receiptReady});
          host.innerHTML=report.render(model);
          report.bind(host,model,options);
        }else{
          const report=window.DNurtureReportDeliveryTracking;
          model=report.project(selectedTasks,{from,to,receiptReady});
          host.innerHTML=report.render(model);
          report.bind(host,model,options);
        }
        return;
      }
      if(byBusiness){
        model=businessData(selectedTasks,from,to,receiptReady,Boolean(example));
        results.innerHTML=businessReport(model,own);
        const panel=results.querySelector('[data-nr-dispatch-metrics]');
        window.DNurtureReportDispatchMetrics.bind(results,model.dispatch,{demo:model.demo,
          scopeMatches:()=>panel.isConnected&&ready&&scopeMatches()});
        return;
      }
      if(!bySeat){
        const rows=followupRows.filter(row=>baseMatch(row.categoryId,row.ruleId,row.batch));
        followup.innerHTML=DNurtureReportFollowup.render(rows);
        DNurtureReportFollowup.bind(followup,rows,{demo:Boolean(example),scopeMatches,context:c});
        model=dailyData(selectedTasks,calls,from,to,receiptReady);
        model.demo=Boolean(example);
        daily.innerHTML=dailyReport(model,own,model.demo);
        mountTrend(trend,model,chartMode,mode=>{chartMode=mode;});
        return;
      }
      model=seatData(workRounds,calls,seatDelivery,from,to,receiptReady,source=>
        baseMatch(source.categoryId,source.ruleId,source.batch)&&(own||choose('nr-seat',source.accountId||'__unknown__')),own?c.account:null,followupRows);
      model.demo=Boolean(example);
      results.innerHTML=seatReport(model,own,model.demo);
    }
    form.addEventListener('submit',ev=>{ev.preventDefault();loadDirectory(true)});
    form.addEventListener('reset',()=>setTimeout(()=>{
      if(!ready)return;
      ranges.delete(view);restoreRange();
      for(const key of filterIds)if($(key))$(key).value='';
      updateRules('');show();
    },0));
    $('nr-demo-toggle').addEventListener('click',()=>{
      if(!scopeMatches())return;
      let filters={};
      if(example){
        example=null;
        filters=savedReal.filters;
        ranges=savedReal.ranges;
        savedReal=null;
      }else{
        ranges.set(view,range());
        savedReal={ranges,
          filters:Object.fromEntries(filterIds.map(k=>[k,$(k)?.value]))};
        example=window.DNurtureReportMock.sample(now(),own?c.account:null);
        ranges=new Map();
      }
      restoreRange();
      $('nr-demo-toggle').setAttribute('aria-pressed',String(Boolean(example)));
      $('nr-demo-toggle').textContent=example?'返回本机记录':'查看模拟数据';
      $('nr-source-label').textContent=example?'模拟数据':'本机原型业务记录';
      $('nr-demo-note').hidden=!example;
      loadDirectory(false,filters);
    });
    root.addEventListener('change',ev=>{
      if(ready&&ev.target.id==='nr-category')updateRules($('nr-category').value);
    });
    root.addEventListener('click',ev=>{
      const viewButton=ev.target.closest('[data-nr-view]');
      if(viewButton)return changeView(viewButton.dataset.nrView);
      const drill=ev.target.closest('[data-nr-daily]');
      if(drill&&model&&scopeMatches()){
        const [date,key]=drill.dataset.nrDaily.split('|');
        return showDailyDetail(model,date,key,scopeMatches);
      }
      const bizDrill=ev.target.closest('[data-nr-business]');
      if(bizDrill&&model&&scopeMatches()){
        const [encoded,key]=bizDrill.dataset.nrBusiness.split('|');
        return showBusinessDetail(model,decodeURIComponent(encoded),key,scopeMatches);
      }
      const seatDrill=ev.target.closest('[data-nr-seat-detail]');
      if(seatDrill&&model&&scopeMatches()){
        const [actorEncoded,key]=seatDrill.dataset.nrSeatDetail.split('|');
        const actor=decodeURIComponent(actorEncoded), group=model.groups.get(actor);
        if(key==='seatDue'){
          const rows=actor==='total'?model.sum:group?.rows;
          if(rows)DNurtureReportFollowup.openDetail('appointment',rows.get(key)||[],{scopeMatches,demo:model.demo,context:c});
          return;
        }
        if(actor==='total')return showDailyDetail(model,'total',key,scopeMatches,'周期合计');
        if(group)return showDailyDetail({...model,sum:group.rows},'total',key,scopeMatches,group.label);
      }
    });
    function fill(select,options){
      select.replaceChildren(new Option('全部',''),...options.map(({value,label})=>new Option(label,value)));
    }
    function updateRules(categoryId){
      const list=categoryId?ruleBook.get(categoryId)||[]:[...ruleBook.values()].flat();
      const options=[...new Map(list.map(rule=>[rule.id,{value:rule.id,label:rule.name}])).values()];
      const select=$('nr-rule'),prior=select.value;
      fill(select,options);select.disabled=!options.length;
      if(options.some(row=>row.value===prior))select.value=prior;
    }
    async function loadDirectory(keep=false,filters={}){
      const seq=++request,status=$('nr-directory-status');
      const before=keep?Object.fromEntries(filterIds.map(k=>[k,$(k)?.value])):filters;
      ready=false;model=null;results.textContent='';daily.textContent='';trend.textContent='';status.hidden=false;
      followupRows=[];
      if(followup)followup.replaceChildren();
      status.textContent=example?'正在加载模拟报表…':'正在读取当前租户的原型业务记录…';
      form.querySelector('[type="submit"]').disabled=true;
      try{
        let snapshot,delivery=null;
        if(example){
          snapshot=example.snapshot;
          delivery=bySeat?example.seatDelivery:example.delivery;
        }else{
          snapshot=await DReview21.readNurtureReportState({includeCalls:true,seatReport:bySeat});
          if(!scopeMatches()||seq!==request)return;
          if(!snapshot)throw Error('未读取到业务记录');
          try{delivery=await DSkynetDeliveryRecords.nurtureReportRows({forSeat:bySeat});}catch(_){}
        }
        if(!scopeMatches()||seq!==request)return;
        receiptReady=Array.isArray(delivery);
        if(!byBusiness)followupRows=DNurtureReportFollowup.project(snapshot,{now:new Date()});
        tasks=bySeat?[]:project(snapshot,delivery);workRounds=snapshot.workRounds||[];calls=snapshot.calls||[];
        seatDelivery=bySeat?(delivery||[]):[];
        const dueDimensions=bySeat?DNurtureReportSeatLoad.dimensions(followupRows,own?c.account:null):[];
        const dimensions=bySeat?[...workRounds,...calls,...seatDelivery.filter(confirmed),...dueDimensions]:
          tasks.map(t=>({categoryId:t.category.value,categoryLabel:t.category.label,ruleId:t.rule?.id,ruleName:t.rule?.name,batch:t.batch}));
        const catalog=new Map(dimensions.map(t=>[t.categoryId,t.categoryLabel]));
        const seatNames=new Map(dimensions.map(t=>[t.accountId||'__unknown__',t.actorName||'办理人未确认']));
        ruleBook=new Map();
        for(const t of dimensions)if(t.ruleId){
          if(!ruleBook.has(t.categoryId))ruleBook.set(t.categoryId,[]);
          ruleBook.get(t.categoryId).push({id:t.ruleId,name:t.ruleName});
        }
        const options=m=>[...m].map(([value,label])=>({value,label}));
        const set=(key,rows)=>{
          const select=$(key);if(!select)return;
          fill(select,rows);select.disabled=!rows.length;
          if(rows.some(row=>row.value===before[key]))select.value=before[key];
        };
        set('nr-category',options(catalog));set('nr-batch',options(new Map(dimensions.filter(t=>t.batch).map(t=>[t.batch,t.batch]))));
        set('nr-seat',options(seatNames));updateRules($('nr-category').value);
        if([...$('nr-rule').options].some(o=>o.value===before['nr-rule']))$('nr-rule').value=before['nr-rule'];
        ready=true;status.hidden=true;form.querySelector('[type="submit"]').disabled=false;
        show();
      }catch(_){
        if(!scopeMatches()||seq!==request)return;
        status.hidden=false;status.textContent=example?'模拟报表暂无法读取，请刷新后重试。':'当前租户原型业务记录暂无法读取，未用模拟数据补齐。请刷新后重试。';
        form.querySelector('[type="submit"]').disabled=false;
      }
    }
    loadDirectory();
  }
  const deliveryLabels={received:'已接收',accepted:'已受理',failed:'明确失败',unknown:'回执待核',awaitingReceipt:'待回执',unverifiable:'回执待核'};
  function receiptsByOriginalTarget(receipts, expected, roundId, sentAt) {
    const seen=new Map();
    for (const receipt of receipts) {
      if (receipt.roundId!==roundId || receipt.sentAt!==sentAt || !expected.has(receipt.targetKey)) continue;
      if (!seen.has(receipt.targetKey)) {
        seen.set(receipt.targetKey,receipt);
        continue;
      }
      // One current receipt per original target. Conflicting snapshots leave that target unconfirmed.
      const prior=seen.get(receipt.targetKey);
      if (prior && (prior.requestId!==receipt.requestId || prior.status!==receipt.status || prior.resultAt!==receipt.resultAt)) {
        seen.set(receipt.targetKey,null);
      }
    }
    return seen;
  }
  const textRows=(rows)=>rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+e(v)+'</th>':'<td>'+e(v)+'</td>').join('')+'</tr>').join('');
  window.Pages[id]={render:c=>render(c),init:c=>init(c)};
  window.Pages[seatId]={render:c=>render(c,true),init:c=>init(c,true)};
  window.Pages[businessId]={render:c=>render(c,false,true),init:c=>init(c,false,true)};
})();
