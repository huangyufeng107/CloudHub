(() => {
  'use strict';
  const coverageRows = [
    ['high', '高意向', 'B10', '高意向任务下发覆盖率'],
    ['medium', '中意向', 'B11', '中意向任务下发覆盖率'],
    ['low', '低意向', 'B12', '低意向任务下发覆盖率'],
    ['none', '无意向', 'B13', '无意向任务下发覆盖率'],
    ['unknown', '意向未确认', 'B14', '意向未确认任务下发覆盖率']
  ];
  const submittedRows = [
    ['intent', '意向下发', 'B15', '意向下发任务成功率'],
    ['lowQuality', '低质线索下发', 'B16', '低质线索下发任务成功率']
  ];
  const excludedRows = [
    ['direct', '接入直发', 'B17', '接入直发已提交任务数'],
    ['unknown', '类型未确认', 'B18', '下发类型未确认任务数']
  ];
  const typeLabels = new Map([...submittedRows, ...excludedRows].map(([key,label])=>[key,label]));
  const esc = value => DUI.esc(String(value ?? ''));
  const stamp = value => window.DWorkbenchFollowupHistory.stamp(value);
  const format = new Intl.DateTimeFormat('zh-CN', {timeZone:'Asia/Shanghai', year:'numeric',
    month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
  const time = value => Number.isFinite(stamp(value)) ? format.format(stamp(value)) : '—';
  const percent = ratio => ratio===null ? '—' : (ratio*100).toFixed(2)+'%';

  function groups(definitions) {
    return new Map(definitions.map(([key,label,metricId,metricName])=>[key,{
      key,label,metricId,metricName,rows:[],success:[],rate:null
    }]));
  }
  function add(row,entry) {
    row.rows.push(entry);
    if(entry.confirmed.length)row.success.push(entry);
  }
  // The caller has already selected authorized tasks by creation date and business filters.
  function build(tasks,receiptReady,{from='',to=''}={}) {
    const coverage=groups(coverageRows), byType=groups(submittedRows), exceptions=groups(excludedRows);
    const unique=new Map(tasks.filter(task=>task.id).map(task=>[task.id,task]));
    const confirmedByTask=new Map();
    let missingSubmissionTime=0;
    for(const task of unique.values()){
      const submitted=Number.isFinite(stamp(task.sentAt));
      const type=typeLabels.has(task.deliveryBusinessType) ? task.deliveryBusinessType : 'unknown';
      const confirmed=submitted && receiptReady ? window.DNurtureReportDeliveryTracking.confirmedTargets(task) : [];
      if(confirmed.length)confirmedByTask.set(task.id,confirmed);
      const entry={task,submitted,type,confirmed};
      if(task.entryDay && type!=='direct')add(coverage.get(task.intent)||coverage.get('unknown'),entry);
      if(submitted)add(byType.get(type)||exceptions.get(type),entry);
      else if(task.deliveryStatus==='已下发')missingSubmissionTime++;
    }
    for(const row of [...coverage.values(),...byType.values()]){
      if(receiptReady && row.rows.length)row.rate=row.success.length/row.rows.length;
    }
    return {from,to,receiptReady,missingSubmissionTime,confirmedByTask,intentLevel:[...coverage.values()],
      businessType:[...byType.values()],exceptions:[...exceptions.values()]};
  }

  function cell(row,column,model){
    const value=column==='total' ? row.rows.length :
      column==='success' ? (model.receiptReady ? row.success.length : '—') : percent(row.rate);
    const caption={total:'分母任务',success:'已成功任务',rate:'全部分母任务和成功结果'};
    const content=value==='—' ? value :
      '<button type="button" class="nr-number" data-nr-dispatch-detail="'+column+'" aria-label="'+
      esc(row.label+' '+caption[column]+' '+value)+'">'+esc(value)+'</button>';
    return '<td data-nr-dispatch-count="'+column+'">'+content+'</td>';
  }
  function renderGroup(model,group){
    const byIntent=group==='intentLevel';
    const title=byIntent?'按客户意向看下发覆盖':'按下发类型看提交成功率';
    const explanation=byIntent?'每档按已入培任务计算覆盖率，意向等级取最近一次完成的回访。':
      '按原提交记录的业务类型分组。每个任务有一个目标确认接收或受理，即计一次成功。';
    const columns=byIntent?['意向等级','入培任务数','已有成功回执','下发覆盖率']:
      ['原下发类型','已提交任务数','已成功任务数','提交成功率'];
    const body=model[group].map(row=>
      '<tr data-nr-dispatch-key="'+row.key+'"><th scope="row"><a class="nr-dispatch-definition" href="docs/nurture-metric-dictionary.html?page=business#'+
      row.metricId+'" target="_blank" rel="noopener" title="'+esc(row.metricName+' · '+row.metricId)+'">'+esc(row.label)+'</a></th>'+
      ['total','success','rate'].map(key=>cell(row,key,model)).join('')+'</tr>').join('');
    const exceptions=byIntent?'':'<p class="nr-scope nr-dispatch-exceptions">另列已提交任务　'+model.exceptions.map(row=>
      '<button type="button" class="nr-number" data-nr-dispatch-exception="'+row.key+'">'+esc(row.label)+' '+row.rows.length+'</button>'
    ).join('　')+'</p>'+
      (model.missingSubmissionTime?'<p class="nr-scope">另有 '+model.missingSubmissionTime+' 个任务的原提交时间待核。</p>':'');
    return '<section class="nr-panel" data-nr-dispatch-group="'+group+'"><div class="nr-title"><h2>'+title+
      '</h2></div><p class="nr-scope">'+explanation+'</p><div class="nr-scroll" role="region" aria-label="'+title+
      '" tabindex="0"><table><thead><tr>'+columns.map(x=>'<th scope="col">'+x+'</th>').join('')+
      '</tr></thead><tbody>'+body+'</tbody></table></div>'+exceptions+'</section>';
  }
  function render(model){
    const warning=model.receiptReady?'':'<p class="nr-scope nr-dispatch-unavailable" role="status">本次未能读取回执，仍可查看分母任务。</p>';
    return warning+'<div class="nr-dispatch-grid" data-nr-dispatch-metrics>'+
      renderGroup(model,'intentLevel')+renderGroup(model,'businessType')+'</div>';
  }

  function drawEntry(entry,receiptReady){
    const {task,submitted,confirmed,type}=entry;
    let result='暂无成功回执';
    if(!submitted)result=task.deliveryStatus==='已下发'?'原提交时间待核':
      ['下发待确认','下发待核对','待下发审核'].includes(task.deliveryStatus)?task.deliveryStatus:'尚未提交下发';
    else if(!receiptReady)result='回执暂不可读';
    else if(confirmed.length)result=confirmed.map(target=>target.name||target.key).join('、');
    const values=[task.id,task.intentLabel||'未确认',submitted?typeLabels.get(type):'—',result,
      task.started||'—',time(task.sentAt),task.category?.label||'未记录'];
    return '<tr data-nr-dispatch-task="'+esc(task.id)+'">'+
      values.map((value,i)=>i===0?'<th scope="row">'+esc(value)+'</th>':'<td>'+esc(value)+'</td>').join('')+'</tr>';
  }
  function openDetail(row,group,column,model,{scopeMatches,demo}){
    if(!scopeMatches() || column==='success'&&!model.receiptReady)return;
    const tasks=column==='success'?row.success:row.rows;
    const denominator=group==='intentLevel'?'入培任务':'已提交任务';
    const counted=row.rows.length+' 个'+denominator;
    const summary=group==='exceptions'?counted:counted+'，'+(model.receiptReady?row.success.length+' 个已有成功回执。':'回执暂不可读。');
    const title=row.metricName+' · '+(column==='success'?'已成功任务':'任务明细');
    const dialog=DUI.dialog(title,'<p class="nr-scope">'+esc((demo?'模拟数据。':'')+
      '任务创建日 '+model.from+' 至 '+model.to+'。'+summary)+'</p><div class="nr-dispatch-drawer" data-nr-dispatch-drawer></div>',
      [{label:'关闭',run:close=>close()}],{drawer:true});
    const slot=dialog.element.querySelector('[data-nr-dispatch-drawer]');
    const size=50,pages=Math.max(1,Math.ceil(tasks.length/size));
    let page=0;
    function draw(){
      if(!scopeMatches()){dialog.close();return;}
      const headers=['任务编号','客户意向','原下发类型','已确认成功目标','创建日期','原提交时间','二级分类'];
      const body=tasks.slice(page*size,(page+1)*size).map(entry=>drawEntry(entry,model.receiptReady)).join('');
      const table=body?'<div class="nr-scroll" role="region" aria-label="'+esc(title)+'" tabindex="0"><table><thead><tr>'+
        headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>':
        '<p class="nr-empty">当前条件下没有符合的任务。</p>';
      const pager=pages>1?'<nav class="nr-detail-pagination"><button type="button" class="btn" data-nr-dispatch-step="-1" '+
        (page?'':'disabled')+'>上一页</button><span>第 '+(page+1)+' / '+pages+' 页</span><button type="button" class="btn" data-nr-dispatch-step="1" '+
        (page+1===pages?'disabled':'')+'>下一页</button></nav>':'';
      slot.innerHTML=table+pager;
    }
    slot.onclick=event=>{
      const step=event.target.closest('[data-nr-dispatch-step]');
      if(step){page=Math.min(pages-1,Math.max(0,page+Number(step.dataset.nrDispatchStep)));draw();}
    };
    draw();
  }
  function bind(host,model,options){
    const section=host.querySelector('[data-nr-dispatch-metrics]');
    section.onclick=event=>{
      const button=event.target.closest('button');
      if(!button||!section.contains(button)||!options.scopeMatches())return;
      if(button.hasAttribute('data-nr-dispatch-exception')){
        const row=model.exceptions.find(r=>r.key===button.dataset.nrDispatchException);
        if(row)openDetail(row,'exceptions','total',model,options);
        return;
      }
      const group=button.closest('[data-nr-dispatch-group]')?.dataset.nrDispatchGroup;
      const key=button.closest('[data-nr-dispatch-key]')?.dataset.nrDispatchKey;
      const column=button.dataset.nrDispatchDetail;
      if(!['intentLevel','businessType'].includes(group)||!['total','success','rate'].includes(column))return;
      const row=model[group].find(r=>r.key===key);
      if(row)openDetail(row,group,column,model,options);
    };
  }
  window.DNurtureReportDispatchMetrics=Object.freeze({build,render,bind});
})();
