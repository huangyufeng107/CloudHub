(function () {
  'use strict';
  const base='/api/platform/nurture', prefix=base+'/ai-integration';
  // Layout IDs only. They cannot select an API tenant or grant permissions.
  const layoutTenant={t1:'TEN-NISSAN-HQ',t2:'TEN-NISSAN-SH'};
  const formal={
    enabled:false,session:null,request,
    async discover(){
      if(!['http:','https:'].includes(location.protocol))return false;
      const resp=await fetch('/api/health',{cache:'no-store'}).catch(()=>null);
      if(!resp?.ok)return false;
      this.enabled=(await resp.json().catch(()=>({}))).ai_simulation===true;
      return this.enabled;
    },
    async restore(){return await request('/api/session');},
    async login(username,password){
      const session=await request('/api/login',{username,password});
      if(!['SUPER','ADMIN','OPERATOR','AGENT'].includes(session.user?.role)){
        await this.logout();
        throw Error('请使用有租户权限的本地账号。');
      }
      return session;
    },
    async logout(){await request('/api/logout',{});this.session=null;},
    async setTenant(id){
      const session=await request('/api/context',{platform:'cloud',tenant_id:id});
      if(!['SUPER','ADMIN','OPERATOR','AGENT'].includes(session.user?.role))throw Error('此租户没有可用权限。');
      return session;
    },
    applyShell(session){
      if (!Object.hasOwn(layoutTenant,session.tenant.id)) throw Error('当前租户尚无管理端布局。');
      DSession.login(session.user.role==='SUPER'?'ACC-SUPER-001':'ACC-ADMIN-018');
      DSession.selectScope(layoutTenant[session.tenant.id]);
      this.session=session;
    },
    installPage(){
      window.Pages['PAGE-2103']={
        render:()=>'<section id="formal-ai-page" aria-label="AI外呼任务"></section>',
        init:()=>mount(document.getElementById('formal-ai-page'),this.session.tenant)
      };
      const auth={tenant:()=>this.session?.tenant, request};
      window.DCurrentCustomerProfiles.install(auth);
      window.DCurrentAllocationReview.install(auth);
      window.DCurrentSchedule.install(auth);
      window.DCurrentImportBatches.install(auth);
      window.DCurrentDelivery.install(auth);
      window.DCurrentCentralTags.install(auth);
      window.DCurrentCallHistory.install(auth);
      window.DCurrentPredictiveTasks.install(auth);
      window.DCurrentNurtureWork.install({session:()=>this.session,request});
    }
  };
  window.DFormalAI=formal;

  async function request(url, body, method='POST') {
    const response=await fetch(url,body===undefined?{cache:'no-store'}:{
      method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
    });
    const data=await response.json();
    if(!response.ok)throw Object.assign(Error(data.error?.message||'本地业务服务未响应。'),{code:data.error?.code});
    return data;
  }

  function mount(root,tenant){
    const esc=DUI.esc;
    let rows=[],catalog=null,activeId='',tab='call-list',busy=false,opener=null;
    const tabs=[['overview','数据概览'],['call-list','呼叫名单'],['detail','任务详情']];
    const empty='<div class="report-empty">暂无本租户的 AI 外呼任务。</div>';
    root.innerHTML=`<div class="scene-list-page">
      <div class="scene-page-header"><div class="scene-page-title-row"><h1 class="scene-page-title">AI外呼任务</h1><span class="scene-page-subtitle">按任务查看客户名单、执行状态与呼叫结果。</span><span class="formal-mode">本地模拟</span></div></div>
      <div class="filter-bar" aria-label="外呼任务筛选">
        <label>场景名称：<input id="formal-ai-filter" placeholder="请输入"></label>
        <label>状态：<select id="formal-ai-status"><option value="">全部</option><option value="待AI外呼">待AI外呼</option><option value="等待AI话单">等待AI话单</option><option value="待下发">待下发</option><option value="已结束">已结束</option></select></label>
        <button class="btn btn-primary" id="formal-ai-search">查询</button><button class="btn" id="formal-ai-reset">重置</button>
      </div>
      <p id="formal-ai-alert" role="status" aria-live="polite"></p>
      <div class="scene-card-grid" id="formal-ai-cards"><p>正在从业务库读取数据…</p></div>
      <div id="formal-ai-drawer" hidden></div></div>`;
    const $=id=>root.querySelector('#'+id);
    const scoped=(path,view=false)=>path+'?'+new URLSearchParams({
      expected_tenant_id:tenant.id,...(view?{view:'ai-simulation'}:{})
    });
    const detail=id=>base+'/tasks/'+encodeURIComponent(id);
    const sameTenant=()=>root.isConnected && formal.session?.tenant?.id===tenant.id;
    const stats=(label,value)=>`<div class="stat-item"><div class="stat-label">${esc(label)}</div><div class="stat-value">${value}</div></div>`;
    const simCalls=row=>(row.calls||[]).filter(c=>c.mode==='local-simulation');
    const currentExec=row=>row.ai_outbound_executions?.[row.round_id];

    async function fetchRows(){
      if(!catalog)catalog=await request(scoped(prefix+'/catalog'));
      const list=await request(scoped(base+'/tasks',true));
      if(sameTenant())rows=list.items;
    }
    function renderCards(){
      const search=$('formal-ai-filter').value.trim().toLowerCase(), state=$('formal-ai-status').value;
      const filtered=rows.filter(x=>!state||x.status===state);
      $('formal-ai-cards').innerHTML=catalog?.tasks.map(item=>{
        const scene=catalog.scenes.find(s=>s.scene_id===item.scene_id);
        if(search&&!(scene.name+' '+item.name).toLowerCase().includes(search))return '';
        const linked=filtered.filter(r=>!currentExec(r)||currentExec(r).target_task_id===item.task_id);
        const queued=linked.filter(r=>['待AI外呼','等待AI话单'].includes(r.status)).length;
        return `<article class="scene-card" data-formal-task="${esc(item.task_id)}">
          <div class="card-header"><strong class="card-title">${esc(scene.name)}</strong><span class="card-status">本地模拟</span></div>
          <p class="ai-task-tenant">归属租户 ${esc(tenant.name)}</p><span class="card-tag">模拟名单</span>
          <div class="card-stats">${stats('已分配',linked.length)}${stats('待呼叫',queued)}${stats('已呼叫',linked.filter(r=>simCalls(r).length).length)}</div>
          <div class="card-action-btn-group"><button class="card-action-btn primary" data-formal-action="open">查看</button></div></article>`;
      }).join('')||empty;
    }
    function drawer(){
      const host=$('formal-ai-drawer');
      host.hidden=false;
      host.innerHTML=`<div class="scene-detail-backdrop" data-formal-action="close"></div><section class="scene-detail-drawer" role="dialog" aria-label="AI 外呼任务详情">
        <header class="scene-detail-header"><div><h2>${esc(catalog.scenes[0].name)}</h2><p>${esc(tenant.name)} · 本地模拟，不发送真实外呼</p></div><button type="button" class="btn" data-formal-action="close" aria-label="关闭详情">×</button></header>
        <nav class="scene-detail-tabs" aria-label="详情页签">${tabs.map(([key,label])=>`<button type="button" class="scene-detail-tab ${key===tab?'active':''}" aria-pressed="${key===tab}" data-formal-tab="${key}">${label}</button>`).join('')}</nav>
        <div class="scene-detail-body" id="formal-ai-detail-body"></div></section>`;
    }
    function renderDetail(record){
      const body=$('formal-ai-detail-body');
      const target=catalog.tasks[0], execution=record&&currentExec(record);
      if(tab==='overview'){
        body.innerHTML=`<div class="card-stats overview-grid">${stats('已分配',rows.length)}${stats('待呼叫',rows.filter(r=>['待AI外呼','等待AI话单'].includes(r.status)).length)}${stats('已呼叫',rows.filter(r=>simCalls(r).length).length)}${stats('已接通',rows.flatMap(simCalls).filter(c=>c.connected).length)}</div>`;
        return;
      }
      if(tab==='detail'){
        body.innerHTML=`<dl class="d-org-details"><dt>任务名称</dt><dd>${esc(target.name)}</dd><dt>场景 ID</dt><dd>${esc(target.scene_id)}</dd><dt>任务 ID</dt><dd>${esc(target.task_id)}</dd><dt>归属租户</dt><dd>${esc(tenant.name)}</dd><dt>接入状态</dt><dd>本地模拟，未接中台</dd></dl>`;
        return;
      }
      body.innerHTML=`<div class="formal-roster-toolbar">
        <label>呼叫名单 <select id="formal-ai-records">${rows.length?rows.map(row=>`<option value="${esc(row.id)}" ${row.id===activeId?'selected':''}>${esc(row.lead_code+' · '+row.status)}</option>`).join(''):'<option value="">暂无线索</option>'}</select></label>
        <button class="btn btn-primary" data-formal-action="create">创建模拟线索</button>
        <button class="btn" data-formal-action="refresh">刷新名单</button></div>
        ${record?`<dl class="d-org-details"><dt>培育任务 ID</dt><dd id="formal-ai-task-id">${esc(record.id)}</dd><dt>当前轮次</dt><dd>${esc(record.round_id)}</dd><dt>执行状态</dt><dd id="formal-ai-task-status">${esc(record.status)}</dd></dl>
          <div class="formal-roster-toolbar">
            <label>结果用例 <select id="formal-ai-fixture"><option value="connected">已接通 · 高意向</option><option value="unanswered">未接听 · 0 秒</option></select></label>
            <button class="btn btn-primary" data-formal-action="dispatch" ${record.status==='待AI外呼'?'':'disabled'}>推送本轮</button>
            <button class="btn" data-formal-action="poll" ${execution&&execution.status!=='settled'?'':'disabled'}>查询本轮话单</button>
          </div>
          <table class="platform-table"><thead><tr><th>话单 ID</th><th>原轮次</th><th>状态</th><th>通话时长</th></tr></thead><tbody>${simCalls(record).map(c=>`<tr><td>${esc(c.call_id)}</td><td>${esc(c.round_id)}</td><td>${esc(c.call_status)}</td><td>${esc(c.duration_seconds)} 秒</td></tr>`).join('')||'<tr><td colspan="4">暂无最终话单</td></tr>'}</tbody></table>`:'<p>暂无本租户模拟线索。</p>'}`;
    }
    async function open(preserve=true){
      if(!sameTenant())return;
      if(!preserve || !rows.some(row=>row.id===activeId))activeId=rows[0]?.id||'';
      const row=activeId?(await request(scoped(detail(activeId),true))).task:null;
      if(sameTenant()&&!$('formal-ai-drawer').hidden)renderDetail(row);
    }
    async function run(action){
      if(busy||!sameTenant())return;
      busy=true;root.setAttribute('aria-busy','true');
      const controls=[...root.querySelectorAll('button,select')].filter(n=>!n.disabled);
      controls.forEach(n=>n.disabled=true);
      let notice='';
      try {notice=await action()||'';}
      catch(error){
        notice=error.message;
        if(['UNAUTHENTICATED','TENANT_CONTEXT_CHANGED','CONTEXT_REQUIRED','FORBIDDEN'].includes(error.code)){
          rows=[];activeId='';$('formal-ai-cards').replaceChildren();
          $('formal-ai-drawer').replaceChildren();$('formal-ai-drawer').hidden=true;
        }
      } finally {
        busy=false;
        if(sameTenant()) {
          root.removeAttribute('aria-busy');
          controls.filter(n=>n.isConnected).forEach(n=>n.disabled=false);
          $('formal-ai-alert').textContent=notice;
        }
      }
    }
    function close(){
      $('formal-ai-drawer').hidden=true;$('formal-ai-drawer').replaceChildren();
      (opener?.isConnected?opener:root.querySelector('[data-formal-action="open"]'))?.focus();
    }
    root.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('formal-ai-drawer').hidden&&!busy)close();});
    root.addEventListener('change',event=>{
      if(event.target.id==='formal-ai-records'){activeId=event.target.value;run(()=>open());}
    });
    root.addEventListener('click',event=>{
      const button=event.target.closest('[data-formal-action],[data-formal-tab],#formal-ai-search,#formal-ai-reset');
      if(!button||busy)return;
      if(button.id==='formal-ai-search'){renderCards();return;}
      if(button.id==='formal-ai-reset'){$('formal-ai-filter').value='';$('formal-ai-status').value='';renderCards();return;}
      if(button.dataset.formalTab){tab=button.dataset.formalTab;drawer();run(()=>open());return;}
      const act=button.dataset.formalAction;
      if(act==='close'){close();return;}
      run(async()=>{
        if(act==='open'){opener=button;tab='call-list';drawer();await open();root.querySelector('[aria-label="关闭详情"]').focus();return;}
        if(act==='create'){const receipt=await request(scoped(prefix+'/leads'),{});activeId=receipt.nurture_task_id;}
        if(act==='dispatch'||act==='poll'){
          const fixture=$('formal-ai-fixture')?.value;
          const {task:row}=await request(scoped(detail(activeId),true));
          const target=catalog.tasks[0];
          const data=act==='dispatch'?{round_id:row.round_id,scene_id:target.scene_id,target_task_id:target.task_id,fixture}:
            {round_id:row.round_id,execution_id:currentExec(row)?.id};
          await request(scoped(prefix+'/'+act+'/'+encodeURIComponent(row.id)),data);
        }
        await fetchRows();
        if(!sameTenant())return;
        renderCards();await open();
        return act==='refresh'?'已从业务库刷新。':'已更新本轮记录。';
      });
    });
    run(async()=>{await fetchRows();if(sameTenant())renderCards();});
  }
})();
