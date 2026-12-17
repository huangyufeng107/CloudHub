(function(){
  'use strict';
  const api='/api/platform/nurture/customer-profiles';
  function install(auth){
    window.Pages['PAGE-2203']={
      render:()=>'<section id="formal-ai-page" aria-label="客户档案"></section>',
      init:()=>mount(document.getElementById('formal-ai-page'),auth)
    };
  }
  function mount(root,auth){
    const tenant=auth.tenant(),e=DUI.esc;
    let profiles=[],busy=false,search='';
    const withinScope=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const path=(id='')=>api+(id?'/'+encodeURIComponent(id):'')+'?'+new URLSearchParams({expected_tenant_id:tenant.id});
    const masked=n=>String(n||'').replace(/^(\d{3})\d{4}(\d{4})$/,'$1****$2');
    const time=t=>!t||!Number.isFinite(Date.parse(t))?'未记录':new Date(t).toLocaleString('zh-CN',{hour12:false,timeZone:'Asia/Shanghai'});
    root.innerHTML=`<div class="scene-list-page">
      <div class="scene-page-title-row"><h1 class="scene-page-title">客户档案</h1><span class="scene-page-subtitle">查看当前租户在本系统办理的客户业务。</span></div>
      <form class="filter-bar" id="current-customer-search"><label>客户或线索 <input id="customer-query" placeholder="称呼、号码或线索编号"></label><button class="btn btn-primary">查询</button><button class="btn" type="button" id="current-customer-refresh">刷新</button></form>
      <section class="scene-card" aria-label="客户列表"><div class="card-header"><strong>客户列表</strong><span id="current-customer-count"></span></div><p id="current-customer-notice" role="status"></p>
      <div id="current-customer-rows"><p>正在从业务库读取…</p></div></section>
      <div id="current-customer-drawer" hidden></div>
    </div>`;
    const $=id=>root.querySelector('#'+id);
    function render(){
      const rows=profiles.filter(r=>[r.name,...(r.lead_codes||[r.lead_code]),r.phone].some(v=>String(v||'').toLowerCase().includes(search)));
      $('current-customer-count').textContent=rows.length+' 条';
      const headings=['客户称呼','客户号码','导入批次','通话次数','最近联系','跟进结果','更新时间','外部线索数','最近来源应用','操作'];
      const result=rows.map(row=>`<tr data-current-customer="${e(row.id)}">
        <td>${e(row.name)}</td><td>${e(masked(row.phone))}</td>
        <td>${e(row.import_batch_count)} 批</td><td>${e(row.call_count)}</td>
        <td>${row.last_contact_at?e(time(row.last_contact_at))+'<small class="profile-contact-result">'+e(row.last_contact_status||'结果待核')+'</small>':'尚未联系'}</td>
        <td>${e(row.latest_followup_result||'—')}</td><td>${e(row.updated_at?time(row.updated_at):'—')}</td>
        <td>${e(row.external_lead_count)}</td><td>${e(row.recent_source_type||'—')}</td>
        <td><button class="card-action-btn" type="button" data-customer-detail="${e(row.id)}">查看档案</button></td></tr>`).join('');
      const empty=search?'没有符合查询条件的客户。':'还没有客户档案。新建培育业务后，客户会出现在这里。';
      $('current-customer-rows').innerHTML=`<div class="scene-table-wrap" style="overflow-x:auto"><table class="platform-table"><thead><tr>${headings.map(label=>'<th scope="col">'+label+'</th>').join('')}</tr></thead><tbody>${result||`<tr><td colspan="${headings.length}"><p class="report-empty">${empty}</p></td></tr>`}</tbody></table></div>`;
    }
    async function run(work){
      if(busy||!withinScope())return;
      busy=true;$('current-customer-notice').textContent='';
      try{await work();}
      catch(err){
        if(withinScope()){
          profiles=[];render();close();$('current-customer-notice').textContent=err.message||'业务库暂不可读取。';
        }
      }finally{busy=false;}
    }
    async function list(){
      const result=await auth.request(path());
      if(!withinScope())return;
      profiles=result.items;render();
    }
    function close(){
      $('current-customer-drawer').hidden=true;
      $('current-customer-drawer').replaceChildren();
    }
    function formatFields(values,labels){
      const fields=Object.entries(values||{});
      return fields.length?`<dl class="d-org-details">${fields.map(([k,v])=>`<dt>${e(labels?.[k]||k)}</dt><dd>${e(v===null||v===''?'未记录':Array.isArray(v)?v.join('、'):typeof v==='object'?JSON.stringify(v):v)}</dd>`).join('')}</dl>`:'<p>未记录字段。</p>';
    }
    async function detail(id){
      const {profile:r}=await auth.request(path(id));
      if(!withinScope())return;
      const drawer=$('current-customer-drawer');
      drawer.hidden=false;
      drawer.innerHTML=`<div class="scene-detail-backdrop" data-close-customer></div><section class="scene-detail-drawer" role="dialog" aria-label="客户档案详情">
        <header class="scene-detail-header"><div><h2>${e(r.name)}</h2><p>${e(masked(r.phone))} · ${e(r.lead_code)}</p></div><button type="button" class="btn" aria-label="关闭客户档案" data-close-customer>×</button></header>
        <div class="scene-detail-body"><h3>客户基础信息</h3><dl class="d-org-details">
          <dt>姓名</dt><dd>${e(r.name)}</dd><dt>手机号</dt><dd>${e(r.phone)}</dd>
          <dt>末次回访时间</dt><dd>${e(r.followup_time_ambiguous?'无法确认':time(r.latest_followup?.at))}</dd>
          <dt>末次意向</dt><dd>${e(r.latest_followup?.intent||'未记录')}</dd>
          <dt>意向车系</dt><dd>${e(r.latest_followup?.series||'未记录')}</dd>
          <dt>意向门店</dt><dd>${e(r.latest_followup?.store||'未记录')}</dd></dl>
          <h3>培育任务（${e(r.task_count)}）</h3>${r.tasks.map(t=>`<details class="scene-card" data-profile-task="${e(t.id)}">
            <summary>${e(t.id)} · ${e(t.lead_code)} · ${e(t.state)} · ${e(t.round_count)} 轮／${e(t.followup_count)} 条回访 · ${e(t.delivery_state)}（确认 ${e(t.deliveries.length)} 条）</summary>
            <p>创建时间：${e(time(t.created_at))} · 分配规则：${e(t.assignment_rule_name||'未记录')} ${e(t.assignment_rule_version||'')}</p>
            <h4>回访填写</h4>${t.followups.length?t.followups.map(f=>`<div data-profile-followup><strong>${e(f.round_id||'轮次未记录')} · ${e(f.channel||'')} · ${e(time(f.submitted_at))} · ${e(f.operator_id||'未记录')}</strong>${formatFields(f.values,f.field_labels)}</div>`).join(''):'<p>暂无正式回访。</p>'}
            <h4>确认下发</h4>${t.deliveries.length?t.deliveries.map(v=>`<div data-profile-dispatch><strong>${e(v.store_code||v.target_id||'未记录')} · ${e(time(v.sent_at))}</strong>
            <p>${e(v.lead_code)} · ${e(v.round_id)} · 模板 ${e(v.template_id||'')} ${e(v.template_version||'')} · 回执 ${e(v.receipt_id)}</p>${formatFields(v.fields)}</div>`).join(''):'<p>暂无可核验下发回执。</p>'}
          </details>`).join('')}
          ${r.contacts.length?`<h3>本次业务的联系记录</h3><table class="platform-table"><thead><tr><th>时间</th><th>轮次</th><th>通话结果</th><th>时长</th></tr></thead><tbody>${r.contacts.map(c=>`<tr><td>${e(time(c.at))}</td><td>${e(c.round_id)}</td><td>${e(c.call_status)}</td><td>${e(c.duration_seconds)} 秒</td></tr>`).join('')}</tbody></table>`:'<p>这条线索尚未联系。</p>'}
        </div></section>`;
      drawer.querySelector('button').focus();
    }
    $('current-customer-search').addEventListener('submit',event=>{event.preventDefault();search=$('customer-query').value.trim().toLowerCase();render();});
    $('current-customer-refresh').onclick=()=>run(list);
    root.onclick=event=>{
      const item=event.target.closest('[data-customer-detail]');
      if(item)run(()=>detail(item.dataset.customerDetail));
      if(event.target.closest('[data-close-customer]'))close();
    };
    root.onkeydown=event=>{if(event.key==='Escape')close();};
    run(list);
  }
  window.DCurrentCustomerProfiles={install};
})();
