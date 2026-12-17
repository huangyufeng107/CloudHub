(() => {
  'use strict';
  const WORK='PAGE-2202', names={'PAGE-21028':'任务报表','PAGE-21029':'坐席报表','PAGE-21030':'业务报表'};
  const base='/api/platform/nurture', e=x=>DUI.esc(String(x??'—'));
  const url=(tenant,suffix,params={})=>base+suffix+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...params});
  const roleLabels={AGENT:'坐席',OPERATOR:'运营',ADMIN:'管理员',SUPER:'超管'};
  const dated=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const displayAt=x=>x?new Date(x).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'—';
  function table(head,body){
    return '<div class="scene-table-wrap" style="overflow-x:auto"><table class="platform-table"><thead><tr>'+
      head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
      (body.length?body.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+head.length+'">暂无记录。</td></tr>')+
      '</tbody></table></div>';
  }
  const intro=(title,sub)=>'<div class="d-page-heading"><h1>'+e(title)+'</h1><p>'+e(sub)+'</p></div>';
  function dashboard(root,auth,id){
    const session=auth.session(), tenant=session?.tenant;
    if(!tenant||!root)return;
    const live=()=>root.isConnected&&auth.session()?.tenant?.id===tenant.id;
    const fetch=(path,params)=>auth.request(url(tenant,path,params));
    const post=(path,data)=>auth.request(url(tenant,path),data);
    if(id===WORK)return workbench(root,session,live,fetch,post);
    if(id==='PAGE-2208')return DCurrentCallHistory.mount(root,{tenant:()=>auth.session()?.tenant,request:auth.request},'cloud');
    return report(root,session,live,fetch,id);
  }
  function install(auth){
    for(const [id,name] of Object.entries(names)){
      if(!DNav.pages.some(p=>p.id===id))DNav.pages.push({id,name,area:'报表中心',group:'培育报表',module:'public',phoneDomain:'outside',menu:true});
    }
    const originalPage=DRolePermissions.page, originalWrite=DRolePermissions.writable;
    DRolePermissions.page=(id,c,s)=>Object.hasOwn(names,id)?
      ['ADMIN','SUPER','OPERATOR'].includes(auth.session()?.user?.role)&&c?.scope?.kind==='tenant':
      originalPage(id,c,s);
    DRolePermissions.writable=(id,c,s)=>Object.hasOwn(names,id)?false:originalWrite(id,c,s);
    for(const id of [WORK,...Object.keys(names)])Pages[id]={
      render:()=>'<section id="formal-nurture-work" class="platform-page"></section>',
      init:()=>dashboard(document.getElementById('formal-nurture-work'),auth,id)
    };
  }
  function limited(container,auth,choose,relogin){
    const session=auth.session(), role=session.user.role;
    const nav={[WORK]:'坐席作业','PAGE-2208':'云外呼呼叫记录',...(role==='OPERATOR'?names:{})};
    const current=Object.hasOwn(nav,location.hash.slice(1))?location.hash.slice(1):WORK;
    container.innerHTML=`<div class="d-app"><header class="d-topbar"><div class="d-wordmark">云培育中心</div>
      <div class="d-user"><span class="d-role-chip">${e(roleLabels[role])}</span><span>${e(session.user.name)}</span>
      <label>当前租户 <select aria-label="当前租户">${session.tenants.map(t=>'<option value="'+e(t.id)+'" '+(t.id===session.tenant.id?'selected':'')+'>'+e(t.name)+'</option>').join('')}</select></label>
      <button type="button" class="d-text-button" data-limited-logout>退出</button></div></header>
      <div class="d-body"><aside class="d-sidebar"><nav aria-label="功能菜单">${Object.entries(nav).map(([id,name])=>
        '<button type="button" data-limited-page="'+id+'" class="d-nav-item">'+e(name)+'</button>').join('')}</nav></aside>
      <main id="page-host"><p role="alert" data-limited-error></p><div data-limited-body></div></main></div></div>`;
    const root=container.querySelector('[data-limited-body]');
    function open(id){
      if(!Object.hasOwn(nav,id))return false;
      history.replaceState(null,'','#'+id);
      container.querySelectorAll('[data-limited-page]').forEach(btn=>btn.setAttribute('aria-current',btn.dataset.limitedPage===id?'page':'false'));
      root.replaceChildren();
      const section=document.createElement('section');section.className='platform-page';root.append(section);
      dashboard(section,auth,id);return true;
    }
    container.querySelectorAll('[data-limited-page]').forEach(btn=>btn.onclick=()=>open(btn.dataset.limitedPage));
    container.querySelector('[data-limited-logout]').onclick=async()=>{
      try{await auth.logout();relogin();}catch(err){container.querySelector('[data-limited-error]').textContent=err.message;}
    };
    container.querySelector('select').onchange=async event=>{
      const target=event.target;
      try{await choose(target.value);}catch(err){container.querySelector('[data-limited-error]').textContent=err.message;target.value=session.tenant.id;}
    };
    open(current);
  }
  function workbench(root,session,live,fetch,post){
    const buckets=[['open','待办理'],['delivery','待下发'],['done','已办理']];
    let cache=[], schemas=[], tab='open', selected=null, busy=false, draft=null;
    const stopped=new Set(['已结束','已完成','已下发','待下发审核']);
    const delivery=new Set(['待下发','下发待确认','下发待核对']);
    const telephone=new Set(['人工外呼','预外呼']);
    root.innerHTML=intro('坐席作业',session.user.role==='AGENT'?'只显示本人承接任务。通话采用本地模拟，不会拨打真实号码。':'按可见范围核对业务库的任务、话单与回访。')+
      '<div class="filter-bar" role="tablist" aria-label="工作台队列"></div><p role="status" data-work-status></p><div data-work-body></div><dialog data-work-dialog aria-label="培育任务"></dialog>';
    const $=s=>root.querySelector(s), modal=$('[data-work-dialog]'), note=$('[data-work-status]');
    const tidPath=t=>'/tasks/'+encodeURIComponent(t.id);
    const keyOf=t=>stopped.has(t.status)?'done':delivery.has(t.status)?'delivery':'open';
    const mine=t=>t.owner_user_id===session.user.id;
    function render(){
      $('[role=tablist]').innerHTML=buckets.map(([k,name])=>'<button type="button" class="btn" role="tab" aria-selected="'+(k===tab)+'" data-work-tab="'+k+'">'+name+'（'+cache.filter(t=>keyOf(t)===k).length+'）</button>').join('');
      $('[data-work-body]').innerHTML=table(['任务编号','客户','手机','业务分类','轮次','培育方式','状态','操作'],cache.filter(t=>keyOf(t)===tab).map(t=>[
        e(t.id),e(t.name),e(t.phone?.replace(/^(\d{3})\d{4}(\d{4})$/,'$1****$2')),e(t.category_name),e(t.round_id),e(t.channel),e(t.status),
        '<button type="button" class="btn" data-work-open="'+e(t.id)+'">'+(mine(t)&&!stopped.has(t.status)?'办理':'查看')+'</button>'
      ]));
    }
    async function load(){
      const [tasks,cat]=await Promise.all([fetch('/tasks'),fetch('/category-tree')]);
      if(!live())return;cache=tasks.items;schemas=cat.subcategories;render();
    }
    const button=(key,label)=>'<button type="button" class="btn" data-work-action="'+key+'">'+label+'</button>';
    function fields(t){
      const sc=schemas.find(c=>c.id===t.category_id);
      return (sc?.followup_fields||[]).filter(f=>f.key&&f.label).map(f=>{
        const type=f.type||f.kind, value=draft?.[f.key]??'';
        const html=Array.isArray(f.options)&&f.options.length
          ? '<select name="'+e(f.key)+'" '+(type==='multiselect'?'multiple':'')+' '+(f.required?'required':'')+'>'+
             (type==='multiselect'?'':'<option value="">请选择</option>')+f.options.map(v=>
                '<option value="'+e(v)+'" '+((Array.isArray(value)?value.includes(v):value===v)?'selected':'')+'>'+e(v)+'</option>').join('')+'</select>'
          : type==='textarea'?'<textarea name="'+e(f.key)+'" '+(f.required?'required':'')+'>'+e(value)+'</textarea>'
          : '<input name="'+e(f.key)+'" type="'+(type==='datetime'?'datetime-local':'text')+'" value="'+e(value)+'" '+(f.required?'required':'')+'>';
        return '<label class="field">'+e(f.label)+(f.required?' *':'')+html+'</label>';
      }).join('');
    }
    async function open(t,fromServer=true){
      const data=await fetch(tidPath(t));
      if(!live())return;
      const task=data.task;selected=task;
      if(fromServer)draft=structuredClone(task.draft_values||{});
      const own=mine(task), phone=own&&telephone.has(task.channel)&&['待跟进','跟进中','待预外呼'].includes(task.status);
      const we=own&&task.channel==='企微培育'&&!delivery.has(task.status)&&!stopped.has(task.status);
      const aux=data.auxiliary_tabs||{};
      let send='';
      if(own&&delivery.has(task.status)&&task.delivery?.dispatch_scope==='roundIntentStores'){
        const options=await fetch(tidPath(task)+'/delivery-options');if(!live())return;
        send='<form data-work-send><fieldset><legend>本轮意向门店</legend>'+Object.entries(options.options).map(([id,label])=>
          '<label><input name="store" type="'+(options.multiple?'checkbox':'radio')+'" value="'+e(id)+'" '+
          (options.current.includes(id)?'checked':'')+' '+(task.status==='待下发'?'disabled':'')+'> '+e(label)+'</label>').join(' ')+'</fieldset><button class="btn btn-primary">确认下发</button></form>';
      }else if(own&&delivery.has(task.status)&&task.delivery)send=button('delivery','提交下发');
      modal.innerHTML=`<h2>${e(task.name)} · ${e(task.round_id)}</h2><p>${e(task.id)} · ${e(task.status)}</p>
        <p role="alert" data-work-error></p><div class="actions">${phone?button('call-hit','模拟接通')+button('call-miss','模拟未接听'):''}
        ${we?(task.wecom?.friend_status==='friend'?button('push','推送企微移交') : button('verify','模拟核验企微好友')):''}</div>
        ${phone?'<form data-work-form><h3>回访填写</h3><div class="filter-bar">'+fields(task)+'</div>'+button('draft','暂存')+button('smart-fill','智能填单')+'<button class="btn btn-primary" type="submit">提交本轮回访</button></form>':''}
        ${send}<details><summary>线索详情</summary><pre>${e(JSON.stringify(aux.lead_details,null,2))}</pre></details>
        <details><summary>回访记录</summary>${table(['轮次','方式','时间','结果'],(task.followups||[]).map(f=>[e(f.round_id),e(f.channel),e(displayAt(f.submitted_at)),e(f.values?.visitResult)]))}</details>
        <details><summary>话单</summary>${table(['轮次','方式','通话结果','秒数'],(task.calls||[]).map(c=>[e(c.round_id),e(c.call_mode),e(c.call_status),e(c.duration_seconds)]))}</details>
        <details><summary>AI 客户画像</summary><pre>${e(JSON.stringify(aux.ai_profile,null,2))}</pre></details>
        <details><summary>实时预评级与优秀话术</summary><p>${e(aux.pre_rating?.grade)}</p>${(aux.recommended_scripts?.items||[]).map(s=>'<p>'+e(s.content)+'</p>').join('')}</details>
        ${button('close','关闭')}`;
      if(!modal.open)modal.showModal();
    }
    function formValues(form){
      return Object.fromEntries([...form.elements].filter(x=>x.name).map(x=>[x.name,x.multiple?[...x.selectedOptions].map(o=>o.value):x.value]));
    }
    async function run(action){
      if(busy||!live())return;
      busy=true;note.textContent='';
      try{await action();}
      catch(err){if(live()){const alert=modal.open&&modal.querySelector('[data-work-error]');(alert||note).textContent=err.message;}}
      finally{busy=false;}
    }
    async function apply(key){
      const t=selected, path=tidPath(t), base={expected_round_id:t.round_id,revision:t.revision};
      const form=$('[data-work-form]');
      const values=form?formValues(form):{};
      if(key.startsWith('call-')){
        const ok=key==='call-hit';
        await post(path+'/call', {...base,connected:ok,call_mode:t.channel,duration_seconds:ok?32:0});
        draft={...values,contactStatus:ok?'已接通':'未接听'};
      }else if(key==='smart-fill'){
        const result=await post(path+'/smart-fill',{...base,values});draft=result.draft_values;
      }else if(key==='draft'){
        const result=await post(path+'/followup',{...base,values,save_as_draft:true});draft=result.task.draft_values;
      }else if(key==='verify'||key==='push'){
        await post(path+'/wecom',{...base,operation:key==='verify'?'verify_friend':'push_package',result:key==='verify'?'friend':'success'});
      }else if(key==='delivery'){
        await post(path+'/delivery',base);
      }
      await load();
      if(live())await open(t,false);
    }
    root.addEventListener('click',event=>{
      const b=event.target.closest('button');if(!b)return;
      if(b.dataset.workTab){tab=b.dataset.workTab;render();return;}
      if(b.dataset.workOpen){const t=cache.find(x=>x.id===b.dataset.workOpen);if(t)void run(()=>open(t));}
      if(b.dataset.workAction==='close')modal.close();
      else if(b.dataset.workAction&&selected)void run(()=>apply(b.dataset.workAction));
    });
    modal.addEventListener('submit',event=>{
      event.preventDefault();
      if(!selected)return;
      const t=selected;
      if(event.target.hasAttribute('data-work-send'))void run(async()=>{
        const store_codes=new FormData(event.target).getAll('store');
        await post(tidPath(t)+'/delivery',{round_id:t.round_id,revision:t.revision,...(t.status==='待下发'?{}:{store_codes})});
        modal.close();await load();note.textContent='已保存本轮下发。';
      });
      if(event.target.hasAttribute('data-work-form'))void run(async()=>{
        await post(tidPath(t)+'/followup',{expected_round_id:t.round_id,revision:t.revision,values:formValues(event.target)});
        modal.close();await load();note.textContent='已保存本轮回访。';
      });
    });
    void run(load);
  }

  const metrics=[
    ['dailyEntered','进入培育','按首次进入培育的日期和任务统计，排除直发。'],
    ['dailyTasks','培育任务数','按建任务日期和编号去重，含建任务的直发。'],
    ['dailyRounds','回访次数','按正式回访完成日期，同一任务同一轮只计一次。'],
    ['dailySubmitted','提交下发总数','按提交日和原请求目标统计，重试不增加提交数。'],
    ['dailySuccess','下发成功数','按原目标最新明确成功的回执日统计，不以点击下发为准。'],
    ['dailyFailed','下发失败数','按明确失败回执日统计，待核或重试中不计失败。'],
    ['dailyManual','人工外呼次数','按发起日和实际人工话单统计。'],
    ['dailyManualConnected','人工外呼接通数','只统计话单明确接通。'],
    ['dailyManualRate','人工外呼接通率','接通数除以次数，周期合计按总分子和总分母。'],
    ['dailyPredictive','预外呼次数','按实际预外呼话单统计，转 AI 不增加原话单数。'],
    ['dailyPredictiveConnected','预外呼接通数','只取客户明确接通，不用坐席是否接通代替。'],
    ['dailyPredictiveRate','预外呼接通率','接通数除以预外呼次数，无通话显示 —。'],
    ['dailyAI','AI 外呼次数','统计独立 AI 外呼；预外呼转 AI 不重复计数。'],
    ['dailyAIConnected','AI 外呼接通数','仅独立 AI 话单中的明确接通。'],
    ['dailyAIRate','AI 外呼接通率','AI 接通数除以独立 AI 外呼次数。'],
    ['dailyWecom','转企微培育次数','按首次进入企微的轮次和进入日，改派不重复。'],
    ['dailyWecomSuccess','转交企微成功数','按首次成功推送日统计，不表示客户回复。']
  ];
  const labels=new Map(metrics.map(m=>[m[0],m.slice(1)]));
  const seatKeys=['seatDue','dailyTasks','dailyRounds','dailySuccess','dailyManual','dailyManualConnected','dailyPredictive','dailyPredictiveRate','seatAverage'];
  labels.set('seatDue',['当前到期任务数','按查询时已到预约时间且本轮未完成的当前承接人统计。']);
  labels.set('seatAverage',['平均通话时长','只取有时长的明确接通人工和预外呼，按有效通数加权。']);
  const businessKeys=[
    ['tasks','培育任务数','按创建日和任务去重。'],['entered','进入培育数','排除直接下发和无可核对培育记录。'],
    ['visited','已回访任务数／占比','至少保存一个完成轮次；占比除以进入培育任务。'],['unvisited','首访未完成','进入培育但没有正式完成回访。'],
    ['pendingOutcome','已回访待判定','末次已完成回访的意向或战败字段未确认。'],['intentCoverage','意向判定覆盖率','有效的高、中、低或无意向除以已回访任务。'],
    ['high','高意向占比','末轮明确高意向除以进入培育；A 等字母评级不自动等于高意向。'],
    ['sent','下发占比','至少有一个明确成功回执的培育任务除以进入培育任务。'],
    ['lost','战败占比','末轮明确战败或阶段性战败除以进入培育任务。']
  ];
  const title=(label,hint)=>'<span title="'+e(hint)+'">'+e(label)+' ⓘ</span>';
  const display=(key,value)=>value==null?'—':key.endsWith('Rate')?value.toFixed(2)+'%':key==='seatAverage'?value.toFixed(1)+' 秒':e(value);
  function report(root,session,live,fetch,id){
    const today=dated.format(new Date());
    root.innerHTML=intro(names[id],'北京时间统计。管理员查看当前租户，运营只查看本人范围。')+
      `<form class="filter-bar" data-live-report><label>开始日期 <input required type="date" name="from" value="${today.slice(0,8)}01"></label>
      <label>结束日期 <input required type="date" name="to" value="${today}"></label>
      <label>二级业务分类 <select name="category_id"><option value="">全部</option></select></label>
      <label>分配规则 <select name="rule_id"><option value="">全部</option></select></label>
      <label>来源批次 <select name="batch_id"><option value="">全部</option></select></label>
      <button class="btn btn-primary">查询</button></form>
      <p data-live-report-status role="status"></p><div data-live-report-body></div><dialog data-report-evidence aria-label="统计明细"></dialog>`;
    const $=s=>root.querySelector(s), note=$('[data-live-report-status]'), form=$('[data-live-report]');
    const daily=id==='PAGE-21028', seats=id==='PAGE-21029';
    let seq=0, model;
    function trend(rows){
      const series=['dailyEntered','dailyRounds','dailySuccess'], max=Math.max(1,...rows.flatMap(r=>series.map(k=>r.values[k])));
      return '<h2>趋势分析</h2><svg style="display:block;width:min(760px,100%)" viewBox="0 0 650 160" role="img" aria-label="进入培育、回访和下发成功的每日趋势">'+
        '<path d="M35 12V132H615" fill="none" stroke="#9aa5b3"/>'+series.map((k,i)=>
          '<polyline fill="none" stroke="'+['#2864dc','#068f63','#cc7315'][i]+'" stroke-width="3" points="'+
          rows.map((r,j)=>(35+580*j/Math.max(1,rows.length-1))+','+(132-r.values[k]*108/max)).join(' ')+'"/>').join('')+
        '<text x="35" y="151" font-size="12">蓝：进入培育　绿：回访　橙：下发成功</text></svg>';
    }
    function render(){
      const box=$('[data-live-report-body]');
      if(!daily&&!seats){
        box.innerHTML=table(['二级业务分类',...businessKeys.map(m=>title(m[1],m[2]))],model.business.map(row=>[e(row.label),...businessKeys.map(([k])=>{
          const c=row[k];return c.denominator===null?e(c.numerator):c.percent===null?'—':e(c.numerator+'/'+c.denominator+' · '+c.percent.toFixed(2)+'%');
        })]));return;
      }
      const keys=daily?metrics.map(m=>m[0]):seatKeys;
      const set=daily?model.daily:model.seats;
      const data=[{id:'total',label:daily?'周期合计':'合计',values:set.total},...set.rows];
      box.innerHTML=(daily?trend(set.rows):'')+table([daily?'日期':'坐席',...keys.map(key=>title(...labels.get(key)))],
        data.map(row=>[e(row.label||row.id),...keys.map(key=>{
          const shown=display(key,row.values[key]);
          return daily&&row.id==='total'&&model.evidence.daily[key]?.length?
            '<button type="button" class="btn-link" data-report-metric="'+key+'">'+shown+'</button>':shown;
        })]));
    }
    async function load(){
      const token=++seq;note.textContent='正在读取业务记录…';
      try{
        const values=Object.fromEntries(new FormData(form)), result=await fetch('/reports/cultivation',values);
        if(!live()||token!==seq)return;
        model=result;
        for(const [key,options] of Object.entries({category_id:model.categories,rule_id:model.rules,
          batch_id:model.batches.map(id=>({id,name:id}))})){
          const select=form.elements[key];
          select.replaceChildren(new Option('全部',''),...options.map(c=>new Option(c.name,c.id)));
          select.value=values[key];
        }
        note.textContent=model.scope==='tenant'?'当前租户全部':'仅本人范围';render();
      }catch(err){if(live()&&token===seq){note.textContent=err.message;$('[data-live-report-body]').replaceChildren();}}
    }
    form.onsubmit=event=>{event.preventDefault();void load();};
    root.addEventListener('click',event=>{
      const key=event.target.closest('[data-report-metric]')?.dataset.reportMetric, dlg=$('[data-report-evidence]');
      if(event.target.closest('[data-close-stats]'))dlg.close();
      if(!key||!model.evidence.daily[key])return;
      dlg.innerHTML='<h2>'+e(labels.get(key)[0])+' · 周期明细</h2>'+
        table(['任务','轮次','通话／下发请求','时间或目标'],model.evidence.daily[key].map(r=>
          [e(r.task_id),e(r.round_id),e(r.call_id||r.request_id),e(r.at?displayAt(r.at):r.target)]))+
        '<button type="button" class="btn" data-close-stats>关闭</button>';
      dlg.showModal();
    });
    void load();
  }
  window.DCurrentNurtureWork={install,limited};
})();
