(() => {
  'use strict';
  const queues = [
    ['manual_pending','待分配'], ['wecom_assign','企微待指定'],
    ['wecom_reassign','企微待改派'], ['handoff_admin','待管理员判断']
  ];
  const labels = {manual:'人工外呼',delivery:'下发办理',wecom_assign:'企微指定',wecom_reassign:'企微改派',handoff_admin:'转 AI 待核对'};
  const columns = ['导入批次','线索编码','客户','任务编号','轮次','办理类型','状态','待办原因','操作'];
  const base = '/api/platform/nurture';
  function install(auth) {
    window.Pages['PAGE-21008'] = {
      render: () => '<section class="platform-page" id="formal-allocation" aria-label="分配审核"></section>',
      init: () => mount(document.getElementById('formal-allocation'), auth)
    };
  }
  function mount(root, auth) {
    const tenant=auth.tenant(), e=DUI.esc;
    if (!root || !tenant) return;
    let tab=queues.some(([k])=>k===sessionStorage.getItem('formalAllocation:'+tenant.id)) ?
      sessionStorage.getItem('formalAllocation:'+tenant.id) : 'manual_pending';
    let keyword='', sequence=0, items=[], counts={}, sending=false;
    const current=()=>root.isConnected && auth.tenant()?.id===tenant.id;
    const path=(suffix, query={})=>base+suffix+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...query});
    root.innerHTML=`<div class="d-page-heading"><h1>分配审核</h1><p>核对当前轮次，按办理类型指派本租户坐席。</p></div>
      <div class="tabs" role="tablist" aria-label="分配场景"></div>
      <form class="filter-bar" data-allocation-filter><label>任务或线索 <input name="keyword" placeholder="任务编号、手机号、线索编码"></label>
      <button class="btn btn-primary">查询</button><button class="btn" type="button" data-allocation-refresh>刷新</button>
      <button class="btn" type="button" data-allocation-export>导出</button></form>
      <p data-allocation-status role="status"></p><div class="scene-table-wrap" style="overflow-x:auto" data-allocation-rows></div>
      <dialog data-allocation-dialog><form data-allocation-assign><h2>指派坐席</h2><p data-allocation-target></p>
      <label>目标坐席 <select name="agent_id" class="form-select" required></select></label>
      <p data-allocation-error role="alert"></p><button class="btn" type="button" data-allocation-cancel>取消</button>
      <button class="btn btn-primary" type="submit">确认指派</button></form></dialog>`;
    const $=s=>root.querySelector(s);
    const msg=s=>$('[data-allocation-status]').textContent=s;
    const dialog=$('[data-allocation-dialog]');
    let task=null;
    function cells(row) {
      return [row.batch_id,row.lead_code,row.name,row.id,row.round_id,labels[row.assignment_kind],row.status,row.wait_reason];
    }
    function render() {
      $('[role=tablist]').innerHTML=queues.map(([k,label])=>`<button type="button" role="tab" class="platform-tab ${k===tab?'active':''}" aria-selected="${k===tab}" data-allocation-tab="${k}">${label}（${counts[k]??0}）</button>`).join('');
      $('[data-allocation-export]').disabled=!items.length;
      $('[data-allocation-rows]').innerHTML=`<table class="platform-table"><thead><tr>${columns.map(c=>'<th scope="col">'+c+'</th>').join('')}</tr></thead><tbody>${
        items.map(row=>`<tr data-allocation-id="${e(row.id)}">${cells(row).map(c=>'<td>'+e(String(c||'—'))+'</td>').join('')}<td>${row.candidates.length ?
          `<button class="card-action-btn" type="button" data-allocation-open="${e(row.id)}">指派</button>`:'—'}</td></tr>`).join('')||
        `<tr><td colspan="${columns.length}">没有符合条件的待办。</td></tr>`}</tbody></table>`;
    }
    async function load(done) {
      const generation=++sequence;
      items=[];render();
      msg('正在读取业务库…');
      try {
        const value=await auth.request(path('/allocation-todos',{tab,keyword}));
        if(!current()||generation!==sequence)return;
        items=value.items;counts=value.tabs;render();msg(done||'共 '+value.total+' 条');
      } catch(err) {
        if(current()&&generation===sequence)msg(err.message);
      }
    }
    function exportRows() {
      if(!items.length)return;
      const csv=x=>{
        const str=String(x??'');
        return '"'+(/^[=+@\-\t\r\n]/.test(str)?"'"+str:str).replace(/"/g,'""')+'"';
      };
      const lines=[columns.slice(0,-1),...items.map(cells)].map(row=>row.map(csv).join(','));
      const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='分配审核.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    root.addEventListener('click',event=>{
      const btn=event.target.closest('button');
      if(!btn)return;
      if(btn.dataset.allocationTab){
        tab=btn.dataset.allocationTab;sessionStorage.setItem('formalAllocation:'+tenant.id,tab);void load();
        $('[data-allocation-tab="'+tab+'"]').focus();
      } else if(btn.hasAttribute('data-allocation-refresh'))void load();
      else if(btn.hasAttribute('data-allocation-export'))exportRows();
      else if(btn.hasAttribute('data-allocation-cancel'))dialog.close();
      else if(btn.dataset.allocationOpen){
        task=items.find(x=>x.id===btn.dataset.allocationOpen);
        if(!task||!current())return;
        $('[data-allocation-target]').textContent=task.id+' · '+task.round_id+' · '+labels[task.assignment_kind];
        $('[data-allocation-error]').textContent='';
        dialog.querySelector('select').replaceChildren(new Option('请选择坐席',''),...task.candidates.map(a=>new Option(a.name,a.id)));
        dialog.showModal();
      }
    });
    $('[data-allocation-filter]').onsubmit=event=>{
      event.preventDefault();keyword=event.target.elements.keyword.value.trim();void load();
    };
    $('[data-allocation-assign]').onsubmit=async event=>{
      event.preventDefault();
      if(!task||sending||!current())return;
      sending=true;
      const form=event.target, btn=form.querySelector('[type=submit]');
      btn.disabled=true;
      try{
        await auth.request(path('/tasks/'+encodeURIComponent(task.id)+'/assign'),{
          agent_id:form.elements.agent_id.value, round_id:task.round_id, revision:task.revision
        });
        if(current()){dialog.close();await load('已指派，列表已刷新。');}
      }catch(err){if(current())$('[data-allocation-error]').textContent=err.message;}
      finally{sending=false;btn.disabled=false;}
    };
    void load();
  }
  window.DCurrentAllocationReview={install};
})();
