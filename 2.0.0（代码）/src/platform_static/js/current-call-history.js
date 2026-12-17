(() => {
  'use strict';
  const ROOT='/api/platform/nurture/call-history';
  const modes={cloud:'全部',manual:'人工外呼',predictive:'预外呼',ivr:'IVR 外呼',inbound:'呼入',ai:'AI 外呼'};
  const e=x=>DUI.esc(String(x??'—'));
  const tri=x=>x===true?'是':x===false?'否':'待确认';
  const secs=x=>x==null?'—':x+' 秒';
  const t=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?new Date(x).toLocaleString('zh-CN',{
    timeZone:'Asia/Shanghai',hour12:false}):'未记录';
  function install(auth){
    for(const [page,which] of [['PAGE-2208','cloud'],['PAGE-2108','ai']]){
      Pages[page]={
        render:()=>'<section class="platform-page" id="formal-call-history"></section>',
        init:(_context,restored)=>mount(document.getElementById('formal-call-history'),auth,which,restored)
      };
    }
  }
  function mount(root,auth,which,restored={}){
    const tenant=auth.tenant();
    if(!root||!tenant)return;
    const active=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const api=(suffix='',params={})=>ROOT+suffix+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...params});
    const title=which==='ai'?'AI 通话记录':'云外呼呼叫记录';
    const taskId=which==='cloud'&&restored.predictiveTenantId===tenant.id?restored.predictiveTaskId||'':'';
    let mode=taskId?'predictive':which, page=1, total=0, read=0, details=0;
    root.innerHTML=`<div class="d-page-heading"><h1>${e(title)}</h1><p>按当前租户读取已保存话单。预外呼转 AI 以原任务、原轮次和原通话回调核对。</p></div>
      ${taskId?'<p>仅显示任务 '+e(taskId)+' 的话单。 <button class="btn-link" type="button" data-back-predictive>返回预外呼任务</button></p>':''}
      ${which==='cloud'&&!taskId?'<div class="filter-bar" role="tablist" aria-label="通话方式"></div>':''}
      <form class="filter-bar" data-call-history-filter>
      <label>关键字 <input name="q" placeholder="客户、任务或通话编号"></label>
      <label>开始日期 <input name="from" type="date"></label>
      <label>结束日期 <input name="to" type="date"></label>
      <label data-transfer-filter hidden>是否转 AI <select name="transfer" aria-label="是否转 AI"><option value="">全部</option><option value="yes">是</option>
      <option value="no">否</option><option value="pending">待确认</option></select></label>
      <button type="submit" class="btn btn-primary">查询</button>
      <button type="reset" class="btn">重置</button></form>
      <p role="status" data-call-history-status></p><div class="scene-table-wrap" data-call-history-rows style="overflow-x:auto"></div>
      <div class="filter-bar"><button type="button" class="btn" data-call-page="prev">上一页</button>
      <span data-call-page-current></span><button type="button" class="btn" data-call-page="next">下一页</button></div>
      <dialog data-call-history-dialog aria-label="通话详情"></dialog>`;
    const $=s=>root.querySelector(s), form=$('[data-call-history-filter]'), drawer=$('[data-call-history-dialog]');
    const note=s=>$('[data-call-history-status]').textContent=s;
    function nav(){
      const bar=$('[role=tablist]');
      if(bar)bar.innerHTML=Object.keys(modes).filter(k=>k!=='ai').map(k=>
        '<button type="button" role="tab" class="btn" aria-selected="'+(k===mode)+'" data-call-mode="'+k+'">'+e(modes[k])+'</button>').join('');
      $('[data-transfer-filter]').hidden=mode!=='predictive';
    }
    function render(items){
      const showTransfer=mode==='cloud'||mode==='predictive';
      const heads=['通话编号','客户','号码','通话方式','发起时间','接听结果','通话时长',
        ...(showTransfer?['是否转 AI']:[]),'原任务','原轮次','操作'];
      $('[data-call-history-rows]').innerHTML='<table class="platform-table"><thead><tr>'+
        heads.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+
        (items.length?items.map(row=>'<tr data-source-call="'+e(row.call_id)+'">'+[
          e(row.call_id),e(row.customer),e(row.phone),e(modes[row.mode]||row.mode),e(t(row.started_at)),e(row.call_status),
          e(secs(row.duration_seconds)),...(showTransfer?[e(row.mode==='predictive'?tri(row.transferred_to_ai):'—')]:[]),
          e(row.task_id),e(row.round_id),'<button type="button" class="btn-link" data-call-view="'+e(row.id)+'">查看详情</button>'
        ].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+heads.length+'">暂无通话记录。</td></tr>')+'</tbody></table>';
      const pages=Math.max(1,Math.ceil(total/20));
      $('[data-call-page-current]').textContent='第 '+page+' / '+pages+' 页';
      $('[data-call-page=prev]').disabled=page<=1;
      $('[data-call-page=next]').disabled=page>=pages;
    }
    async function load(){
      const epoch=++read;note('正在读取话单…');nav();
      const params=Object.fromEntries(new FormData(form));if(mode!=='predictive')delete params.transfer;
      try{
        const result=await auth.request(api('',{...params,mode,page,page_size:20,...(taskId?{task_id:taskId}:{})}));
        if(!active()||epoch!==read)return;
        total=result.total;render(result.items);note('共 '+total+' 条');
      }catch(err){if(active()&&epoch===read){total=0;render([]);note(err.message);}}
    }
    async function open(id){
      const request=++details;
      try{
        const {attempt:a}=await auth.request(api('/'+encodeURIComponent(id)));
        if(!active()||request!==details)return;
        const facts=[['通话编号',a.call_id],['原任务',a.task_id],['原轮次',a.round_id],
          ['客户',a.customer],['号码',a.phone],['办理人',a.agent],['通话方式',modes[a.mode]],['发起时间',t(a.started_at)],
          ['接听结果',a.call_status],['通话时长',secs(a.duration_seconds)],['回访结果',a.followup_result]];
        if(a.mode==='predictive')facts.push(['是否转 AI',tri(a.transferred_to_ai)],['原回调标识',a.callback_id||'未记录']);
        if(a.parent_call_id)facts.push(['关联预外呼',a.parent_call_id]);
        if(a.result_received_at)facts.push(['结果接收时间',t(a.result_received_at)]);
        const media=a.media?.status==='synthetic'&&typeof a.media.url==='string'&&/^\/api\/platform\/call-records\/[A-Za-z0-9_.%~-]+\/recording$/.test(a.media.url)?a.media.url:'';
        drawer.innerHTML='<h2>通话详情</h2><dl class="d-org-details">'+facts.map(([k,v])=>'<dt>'+e(k)+'</dt><dd>'+e(v)+'</dd>').join('')+'</dl>'+
          '<p>'+e(a.media?.label||'没有可核验录音')+'</p>'+(media?'<audio aria-label="本地合成提示音" controls preload="none" src="'+e(media)+'"></audio>':'')+
          '<button type="button" class="btn" data-call-close>关闭</button>';
        if(!drawer.open)drawer.showModal();
      }catch(err){if(active()&&request===details)note(err.message);}
    }
    root.onclick=event=>{
      const b=event.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-back-predictive'))DApp.openPage('PAGE-2205');
      if(b.dataset.callMode){mode=b.dataset.callMode;page=1;void load();}
      if(b.dataset.callPage){page+=b.dataset.callPage==='prev'?-1:1;void load();}
      if(b.dataset.callView)void open(b.dataset.callView);
      if(b.hasAttribute('data-call-close')){details++;drawer.close();}
    };
    form.onsubmit=event=>{event.preventDefault();page=1;void load();};
    form.onreset=()=>{page=1;setTimeout(()=>void load(),0);};
    void load();
  }
  window.DCurrentCallHistory={install,mount};
})();
