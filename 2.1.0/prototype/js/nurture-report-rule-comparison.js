(() => {
  'use strict';

  const DAY = 86400000;
  const stamp = value => window.DWorkbenchFollowupHistory.stamp(value);
  const dateFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'});
  const timeFormat = new Intl.DateTimeFormat('zh-CN', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
  const esc = value => DUI.esc(String(value ?? ''));
  const labels = {sample:'入培任务', mature:'已满 7 天', observing:'观察中', visit:'7 天首访完成率',
    delivery:'7 天已确认下发成功率', connected:'7 天首次明确接通率', rounds:'逐轮首次接通'};
  const rateKeys = new Set(['visit','delivery','connected']);
  const modes = {rules:'不同规则', versions:'同一规则的版本', batch:'同批次明细'};
  const selectedByPage = new WeakMap();
  const realModes = new Set(['人工外呼','预外呼','AI 外呼']);
  const numberOfRound = value => {
    const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  };
  const dateLabel = ms => dateFormat.format(ms);
  const timeLabel = value => Number.isFinite(stamp(value)) ? timeFormat.format(stamp(value)) : '时间未记录';
  const canonicalDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(stamp(value));
  const asPercent = (n,d) => d ? n+'/'+d+' · '+(100*n/d).toFixed(2)+'%' : '—';

  function roundNumbers(task) {
    const numbers = new Map();
    const idsByNumber = new Map();
    const add = (id,value) => {
      const num = numberOfRound(value);
      if (!id || !num) return;
      if (!numbers.has(id)) numbers.set(id,num);
      else if (numbers.get(id)!==num) numbers.set(id,null);
      if (!idsByNumber.has(num)) idsByNumber.set(num,new Set());
      idsByNumber.get(num).add(id);
    };
    for (const round of task.rounds || []) add(round.roundId,round.num);
    add(task.currentRoundId,task.currentRoundNumber);
    for (const ids of idsByNumber.values()) if (ids.size>1) for (const id of ids) numbers.set(id,null);
    return numbers;
  }

  function projectTask(task,calls,asOf,receiptsReady) {
    const start = stamp(task.entryDay);
    const end = start+7*DAY;
    const row = {id:task.id, entryDay:task.entryDay, windowEnd:dateLabel(end-DAY), mature:end<=asOf,
      attempted:new Set(), firstVisit:null, receipt:null, firstCall:null, roundKey:null, issues:[]};
    if (!row.mature) return row;
    const inWindow = time => time>=start && time<end;
    const rounds = task.rounds || [];
    const ordered = rounds.filter(r=>r.roundId && Number.isFinite(stamp(r.at))).sort((a,b)=>stamp(a.at)-stamp(b.at));
    if (ordered.length && inWindow(stamp(ordered[0].at))) row.firstVisit=ordered[0];
    if (rounds.some(r=>!r.roundId || !Number.isFinite(stamp(r.at)))) row.issues.push('有回访轮次缺少标识或完成时间');

    if (task.sentAt && !receiptsReady) row.issues.push('回执来源未读到');
    if (task.deliveryTargetsIncomplete || task.sentAt && !task.receipts?.length) {
      row.issues.push('原提交目标明细待核');
    }
    for (const r of receiptsReady ? task.receipts || [] : []) {
      if (!['received','accepted'].includes(r.status)) {
        if (r.status==='awaitingReceipt') row.issues.push('等待目标回执');
        else if (r.status!=='failed') row.issues.push('下发回执待核');
        continue;
      }
      const sent=stamp(r.sentAt), received=stamp(r.resultAt);
      if (r.taskId!==task.id || !r.roundId || r.roundId!==task.deliveryRoundId || !r.targetKey || !r.requestId || !Number.isFinite(sent) ||
          !Number.isFinite(received) || sent!==stamp(task.sentAt) || received<sent) {
        row.issues.push('成功回执的目标、原提交或时间待核');
        continue;
      }
      if (inWindow(sent) && inWindow(received) && (!row.receipt || received<stamp(row.receipt.resultAt))) row.receipt=r;
    }

    const numbers=roundNumbers(task);
    const positive=[];
    for (const call of calls) {
      if (!call.callId || !call.roundId || !realModes.has(call.mode)) continue;
      const time=stamp(call.at);
      if (!Number.isFinite(time)) { row.issues.push('话单时间未记录'); continue; }
      if (!inWindow(time)) continue;
      const key=String(numbers.get(call.roundId) || 'unknown');
      row.attempted.add(key);
      if (call.connected===true) positive.push({time,call,key});
      else if (call.connected!==false) row.issues.push('话单接通结果未确认');
    }
    if (positive.length) {
      positive.sort((a,b)=>a.time-b.time || String(a.call.callId).localeCompare(String(b.call.callId)));
      const first=positive[0];
      const tied=positive.filter(p=>p.time===first.time);
      row.firstCall=first.call;
      row.roundKey=tied.every(p=>p.call.roundId===first.call.roundId)?first.key:'unknown';
      row.firstEvidence=tied.map(p=>p.call);
      if (row.roundKey==='unknown') row.issues.push('首次接通的轮次序号待核');
    }
    row.issues=[...new Set(row.issues)];
    return row;
  }

  function versionOf(rule) {
    const value = rule.version;
    if(typeof value==='string') return value.trim();
    return Number.isFinite(value) ? String(value) : '';
  }

  function groupRows(rows,mode) {
    const groups=new Map();
    for(const row of rows) {
      const {category,categoryLabel,batch,ruleId,ruleName,version}=row;
      if(mode==='batch' && !batch) continue;
      const groupKey=JSON.stringify([category,mode==='batch'?batch:mode==='versions'?ruleId:'']);
      if(!groups.has(groupKey)) groups.set(groupKey,{
        category,label:categoryLabel, batch:mode==='batch'?batch:'', sameRule:mode==='versions'?ruleName:'', series:new Map()
      });
      const group=groups.get(groupKey);
      const seriesKey=mode==='versions'?version:ruleId;
      if(!group.series.has(seriesKey)) group.series.set(seriesKey,{
        id:ruleId,version:mode==='versions'?version:null,name:mode==='versions'?(version?'版本 '+version:'版本未记录'):ruleName,
        rows:[],batches:new Map(),firstDay:row.entryDay,lastDay:row.entryDay
      });
      const series=group.series.get(seriesKey);
      series.rows.push(row);
      series.batches.set(batch,(series.batches.get(batch)||0)+1);
      if(row.entryDay<series.firstDay) series.firstDay=row.entryDay;
      if(row.entryDay>series.lastDay) series.lastDay=row.entryDay;
    }
    return [...groups.values()].map(({series,...group})=>{
      const rules=[...series.values()].sort((a,b)=>{
        if(mode==='versions') {
          if(Boolean(a.version)!==Boolean(b.version)) return a.version?-1:1;
          if(a.firstDay!==b.firstDay) return a.firstDay.localeCompare(b.firstDay);
        }
        return a.name.localeCompare(b.name,'zh-CN',{numeric:true});
      });
      return {...group,rules};
    }).sort((a,b)=>a.label.localeCompare(b.label,'zh-CN') || (a.batch||a.sameRule).localeCompare(b.batch||b.sameRule,'zh-CN'));
  }

  function build({tasks=[],calls=[],from,to,asOfDay,receiptsReady=false}) {
    const model = {from,to,asOfDay,receiptsReady,views:{rules:[],versions:[],batch:[]},groups:[],excluded:[],scopeMissing:[]};
    if (![from,to,asOfDay].every(canonicalDay) || from>to) return model;
    const asOf=stamp(asOfDay);
    const byTask=new Map(), rows=[], seen=new Set();
    for (const call of calls) {
      if (!byTask.has(call.taskId)) byTask.set(call.taskId,[]);
      byTask.get(call.taskId).push(call);
    }
    for (const task of tasks) {
      if (!task.id || seen.has(task.id) || !canonicalDay(task.entryDay) || task.entryDay<from || task.entryDay>to || task.entryDay>asOfDay) continue;
      seen.add(task.id);
      const category=task.category?.value, batch=task.batch || '', rule=task.rule?.id;
      if (!category || category==='__unknown__' || !batch || !rule) {
        const missing=[!category||category==='__unknown__'?'二级分类':'',!batch?'来源批次':'',!rule?'分配规则':''].filter(Boolean);
        const item={id:task.id,entryDay:task.entryDay,issues:['缺'+missing.join('、')]};
        model.excluded.push(item);
        if(!category || category==='__unknown__' || !rule) {model.scopeMissing.push(item);continue;}
      }
      const result=projectTask(task,byTask.get(task.id)||[],asOf,receiptsReady);
      rows.push({...result,category,categoryLabel:task.category.label||category,batch,ruleId:rule,
        ruleName:task.rule.name||rule,version:versionOf(task.rule)});
    }
    for(const mode of Object.keys(modes)) model.views[mode]=groupRows(rows,mode);
    model.groups=model.views.batch;
    return model;
  }

  function select(rows,metric) {
    switch (metric) {
      case 'sample': return rows;
      case 'mature': return rows.filter(r=>r.mature);
      case 'observing': return rows.filter(r=>!r.mature);
      case 'visit': return rows.filter(r=>r.firstVisit);
      case 'delivery': return rows.filter(r=>r.receipt);
      case 'connected': return rows.filter(r=>r.firstCall);
      default: return [];
    }
  }

  function table(title,columns,body) {
    return '<div class="nr-scroll" tabindex="0" role="region" aria-label="'+esc(title)+'"><table><thead><tr>'+
      columns.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }
  const cells = list => '<tr>'+list.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>';
  function batchCell(rule) {
    const items=[...rule.batches].sort(([a],[b])=>a.localeCompare(b,'zh-CN'));
    const list=items.map(([name,total])=>esc(name||'批次未记录')+'（'+total+'）');
    if(list.length===1) return list[0];
    return '<details><summary>'+items.filter(([name])=>name).length+' 个批次'+
      (rule.batches.has('')?'，另有批次未记录':'')+'</summary>'+list.join('<br>')+'</details>';
  }
  const excludedFor=(model,mode)=>mode==='batch'?model.excluded:model.scopeMissing;
  function bodyFor(model,mode) {
    const byVersion=mode==='versions', byBatch=mode==='batch';
    const groups=model.views[mode].map((group,g)=>{
      const rows=group.rules.map((rule,i)=>{
        const mature=select(rule.rows,'mature').length;
        const values=Object.keys(labels).map(key=>{
          const count=select(rule.rows,key).length;
          const value=key==='rounds'?'查看轮次':rateKeys.has(key)?asPercent(count,mature):String(count);
          if (key==='delivery' && !model.receiptsReady || value==='—') return '<td>—</td>';
          return '<td><button class="nr-number" type="button" data-nr-compare-detail="'+key+'" data-group="'+g+'" data-rule="'+i+
            '" aria-label="'+esc(rule.name+' '+labels[key]+' '+value)+'">'+esc(value)+'</button></td>';
        });
        return '<tr data-nr-compare-rule="'+esc(rule.id)+'"'+(byVersion?' data-nr-version="'+esc(rule.version)+'"':'')+'>'+
          '<th scope="row">'+esc(rule.name)+'</th>'+(byBatch?'':'<td>'+batchCell(rule)+'</td>'+
          '<td>'+esc(rule.firstDay)+(rule.lastDay===rule.firstDay?'':' 至 '+esc(rule.lastDay))+'</td>')+values.join('')+'</tr>';
      });
      return '<section class="nr-panel" data-nr-compare-category="'+esc(group.category)+'" data-nr-compare-batch="'+esc(group.batch)+'">'+
        '<div class="nr-title"><h2>'+esc(group.label)+(byVersion?' · '+esc(group.sameRule):'')+'</h2>'+
        (byBatch?'<span>来源批次 '+esc(group.batch)+'</span>':'')+'</div>'+
        table(modes[mode],[byVersion?'任务绑定版本':'分配规则',...(byBatch?[]:['来源批次（任务数）','样本入培日期']),...Object.values(labels)],rows.join(''))+'</section>';
    });
    const excluded=excludedFor(model,mode);
    const hint=byBatch?'同一分类、同一批次内，按任务绑定的规则比较。':byVersion?
      '按任务绑定的版本分组，已知版本按首个样本入培日排列。同一规则不同版本覆盖的批次和日期可能不同。':
      '在同一分类内汇总各规则的任务。比较时请核对批次构成和样本入培日期，它们也会影响结果。';
    const tabs=Object.entries(modes).map(([key,name])=>'<button type="button" data-nr-compare-mode="'+key+'" aria-pressed="'+
      (mode===key)+'">'+name+'</button>').join('');
    return '<div class="nr-view-switch" role="group" aria-label="比较方式">'+tabs+'</div>'+
      '<p class="nr-scope">'+hint+'</p><p class="nr-scope">按入培日 '+esc(model.from)+' 至 '+esc(model.to)+' 选取任务。观察入培当天及后续 6 个北京时间自然日，第 8 天起计入比率分母。统计截至 '+esc(model.asOfDay)+'。</p>'+
      '<p class="nr-scope">每项比率以已满 7 天的任务数为分母。首访取已完成回访，接通取明确接通的话单，下发取窗口内已提交且至少一个目标已受理或接收的任务。</p>'+
      (!model.receiptsReady?'<p class="nr-scope">回执暂时无法读取，下发成功率显示 —。</p>':'')+
      groups.join('')+(!groups.length?'<p class="nr-empty">所选入培日期没有符合此比较方式的任务。</p>':'')+
      (excluded.length?'<p class="nr-scope"><button type="button" class="nr-number" data-nr-compare-excluded>查看 '+excluded.length+' 个归属待确认任务</button></p>':'');
  }
  function render(model) {
    return '<section data-nr-rule-comparison>'+bodyFor(model,'rules')+'</section>';
  }

  function roundsFor(rule) {
    const rounds=new Map();
    const group=key=>{
      if (!rounds.has(key)) rounds.set(key,{key,attempted:0,first:[]});
      return rounds.get(key);
    };
    for (const row of rule.rows) {
      if (!row.mature) continue;
      for (const key of row.attempted) group(key).attempted++;
      if (row.firstCall) group(row.roundKey).first.push(row);
    }
    return [...rounds.values()].sort((a,b)=>(Number(a.key)||Infinity)-(Number(b.key)||Infinity));
  }

  function detailCells(row,key) {
    if (key==='excluded') return [row.id,row.entryDay,row.issues.join('、')];
    const info=[row.id,row.entryDay,row.windowEnd,row.batch||'批次未记录',row.version||'版本未记录'];
    const call=row.firstCall;
    if (key==='connected') return [...info,[...new Set(row.firstEvidence.map(c=>c.roundId))].join('、'),
      row.firstEvidence.map(c=>c.callId).join('、'),timeLabel(call.at)];
    if (key==='visit') return [...info,row.firstVisit.roundId,timeLabel(row.firstVisit.at)];
    if (key==='delivery') return [...info,row.receipt.target||row.receipt.targetKey,row.receipt.requestId,
      timeLabel(row.receipt.sentAt),timeLabel(row.receipt.resultAt)];
    return [...info,row.mature?'已满 7 天':'观察中',row.issues.join('、')||'—'];
  }

  function drawList(slot,list,key,title,scopeMatches,close) {
    const common=['任务编号','入培日','观察期末日','来源批次','任务绑定版本'];
    const columns=key==='excluded'?['任务编号','入培日','待核原因']:
      [...common,...({connected:['首次接通轮次编号','话单编号','话单发起时间'],visit:['首次完成轮次','回访完成时间'],
        delivery:['首个成功目标','原请求编号','原提交时间','成功回执时间']}[key]||['观察状态','待核记录'])];
    let page=0;
    const pages=Math.max(1,Math.ceil(list.length/50));
    const draw=()=>{
      if (!scopeMatches()) { close(); return; }
      const body=list.slice(page*50,(page+1)*50).map(row=>cells(detailCells(row,key))).join('');
      slot.innerHTML='<p class="nr-scope" role="status">'+esc(title)+' · '+list.length+' 个任务</p>'+
        (body?table(title,columns,body):'<p class="nr-empty">当前条件下没有任务。</p>')+
        (pages>1?'<nav class="nr-detail-pagination"><button class="btn" data-nr-compare-step="-1" '+(!page?'disabled':'')+
          '>上一页</button><span>第 '+(page+1)+' / '+pages+' 页</span><button class="btn" data-nr-compare-step="1" '+(page+1===pages?'disabled':'')+'>下一页</button></nav>':'');
    };
    slot.onclick=event=>{
      const step=event.target.closest('[data-nr-compare-step]');
      if (step) {page=Math.max(0,Math.min(pages-1,page+Number(step.dataset.nrCompareStep)));draw();}
    };
    draw();
  }

  function openDetail(model,mode,group,rule,key,{scopeMatches,demo}) {
    if (!scopeMatches()) return;
    const title=key==='excluded'?'归属待确认任务':rule.name+' · '+labels[key];
    const context=group?[group.label,group.sameRule,group.batch].filter(Boolean).join(' · ')+'。':'';
    const source=(demo?'模拟数据。':'')+context+'入培日 '+model.from+' 至 '+model.to+'。';
    const dialog=DUI.dialog(title,'<p class="nr-scope">'+esc(source)+'</p><div data-nr-compare-drawer></div>',
      [{label:'关闭',run:close=>close()}],{drawer:true});
    const close=()=>dialog.close();
    const slot=dialog.element.querySelector('[data-nr-compare-drawer]');
    if (key==='excluded') return drawList(slot,excludedFor(model,mode),key,title,scopeMatches,close);
    if (key!=='rounds') return drawList(slot,select(rule.rows,key),key,labels[key],scopeMatches,close);
    const rounds=roundsFor(rule),mature=select(rule.rows,'mature').length;
    const body=rounds.map(({key,attempted,first},i)=>{
      const name=key==='unknown'?'轮次序号待核':'第 '+key+' 轮';
      return '<tr data-nr-first-round="'+esc(key)+'"><th scope="row">'+name+'</th><td>'+(key==='unknown'&&!attempted?'—':attempted)+'</td>'+
        '<td><button class="nr-number" data-nr-round-detail="'+i+'" aria-label="'+name+'首次明确接通 '+first.length+' 个任务">'+first.length+'</button></td>'+
        '<td>'+asPercent(first.length,mature)+'</td></tr>';
    }).join('');
    slot.innerHTML='<section data-nr-round-analysis><p class="nr-scope">已满 7 天共 '+mature+' 个任务。每个任务按窗口内首次明确接通的话单归入一轮。同一任务多次外呼，在各轮的外呼任务数中分别去重。</p>'+
      (body?table('逐轮首次接通',['轮次','有外呼任务数','首次明确接通任务数','占成熟任务比'],body):'<p class="nr-empty">成熟任务在观察窗口内没有可核对的外呼话单。</p>')+
      '</section><div data-nr-round-tasks></div>';
    const detail=slot.querySelector('[data-nr-round-tasks]');
    slot.querySelector('[data-nr-round-analysis]').onclick=event=>{
      if (!scopeMatches()) {close();return;}
      const b=event.target.closest('[data-nr-round-detail]');
      if (b) drawList(detail,rounds[Number(b.dataset.nrRoundDetail)].first,'connected','本轮首次明确接通',scopeMatches,close);
    };
  }

  function bind(container,model,options) {
    const section=container.matches('[data-nr-rule-comparison]')?container:container.querySelector('[data-nr-rule-comparison]');
    if (!section) return;
    const page=section.closest('.nr-page')||section;
    let mode=selectedByPage.get(page)||'rules';
    if(mode!=='rules') section.innerHTML=bodyFor(model,mode);
    section.onclick=event=>{
      const b=event.target.closest('[data-nr-compare-detail],[data-nr-compare-excluded],[data-nr-compare-mode]');
      if (!b || !section.contains(b) || !options.scopeMatches()) return;
      const next=b.dataset.nrCompareMode;
      if(next && Object.hasOwn(modes,next)) {
        if(next===mode) return;
        mode=next;selectedByPage.set(page,mode);section.innerHTML=bodyFor(model,mode);
        section.querySelector('[data-nr-compare-mode="'+mode+'"]').focus({preventScroll:true});
        return;
      }
      if (b.hasAttribute('data-nr-compare-excluded')) {openDetail(model,mode,null,null,'excluded',options);return;}
      const group=model.views[mode][Number(b.dataset.group)],rule=group?.rules[Number(b.dataset.rule)],key=b.dataset.nrCompareDetail;
      if (rule && Object.hasOwn(labels,key)) openDetail(model,mode,group,rule,key,options);
    };
  }
  window.DNurtureRuleComparison=Object.freeze({build,render,bind});
})();
