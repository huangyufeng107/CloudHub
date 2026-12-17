(() => {
  'use strict';
  function mount(host,auth){
    const tenant=auth.tenant(), e=DUI.esc;
    if(!host||!tenant||host.querySelector('[data-formal-wecom-directory]'))return;
    const root=document.createElement('section');
    root.className='scene-card';
    root.dataset.formalWecomDirectory='';
    root.setAttribute('aria-label','业务库企微关联');
    root.innerHTML='<h2>业务库企微关联</h2><p>使用本地模拟的企微授权目录；保存写入当前租户业务库。</p><p role="status"></p><div data-wecom-members></div>';
    host.prepend(root);
    const current=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const api=(sub='',params={})=>'/api/platform/nurture/member-identities'+sub+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...params});
    const note=root.querySelector('[role=status]'), list=root.querySelector('[data-wecom-members]');
    let rows=[], busy=false;
    async function load(){
      try{
        const x=await auth.request(api());
        if(!current())return;
        rows=x.items.filter(r=>r.role!=='SUPER'&&r.enabled);
        list.innerHTML='<table class="platform-table"><thead><tr><th>平台成员</th><th>企微关联</th><th>操作</th></tr></thead><tbody>'+
          rows.map(u=>'<tr><td>'+e(u.name)+'（'+e(u.username)+'）</td><td>'+e(u.wecom_binding?.name||u.wecom_account||'未关联')+
             '</td><td><button class="btn" type="button" data-formal-wecom-user="'+e(u.user_id)+'">企微关联</button></td></tr>').join('')+'</tbody></table>';
      }catch(err){if(current())note.textContent=err.message;}
    }
    async function edit(row){
      const dialog=document.createElement('dialog');
      dialog.setAttribute('aria-label','企微目录选人');
      dialog.innerHTML=`<h2>企微关联 · ${e(row.name)}</h2><p>当前关联：${e(row.wecom_binding?.name||row.wecom_account||'未关联')}</p>
        <form data-wecom-search><label>搜索姓名或账号 <input name="q"></label><button class="btn">搜索</button></form>
        <p role="alert"></p><form data-wecom-bind><div data-wecom-candidates></div>
        <button class="btn btn-primary">确认关联</button><button class="btn" type="button" data-wecom-clear ${row.wecom_account?'':'disabled'}>清除关联</button>
        <button class="btn" type="button" data-wecom-close>取消</button></form>`;
      root.append(dialog);dialog.showModal();
      const notice=dialog.querySelector('[role=alert]'), candidates=dialog.querySelector('[data-wecom-candidates]');
      const bindForm=dialog.querySelector('[data-wecom-bind]');
      let working=false, loaded=false;
      async function search(q){
        if(working||!current())return;
        working=true;loaded=false;candidates.replaceChildren();notice.textContent='';
        try{
          const {items}=await auth.request(api('/wecom-directory',{q}));
          if(!current()||!dialog.open)return;
          candidates.innerHTML=items.length?items.map(u=>'<p><label><input type="radio" required name="wecom" value="'+e(u.user_id)+'"> '+e(u.name)+' · '+e(u.user_id)+' · '+e(u.department)+'</label></p>').join(''):'<p>未找到授权目录成员。</p>';
          loaded=items.length>0;
        }catch(err){if(current())notice.textContent=err.message;}
        finally{working=false;}
      }
      async function bind(id){
        if(working||!current())return;
        if(id!==null&&!loaded)return;
        working=true;notice.textContent='';
        try{
          await auth.request(api('/'+encodeURIComponent(row.user_id)+'/wecom-binding'),{revision:row.revision,user_id:id},'PUT');
          if(current()){dialog.close();await load();note.textContent='企微关联已保存。';}
        }catch(err){if(current())notice.textContent=err.message;}
        finally{working=false;}
      }
      dialog.querySelector('[data-wecom-search]').onsubmit=event=>{event.preventDefault();void search(event.target.elements.q.value);};
      bindForm.onsubmit=event=>{event.preventDefault();const id=new FormData(bindForm).get('wecom');if(id)void bind(id);};
      dialog.querySelector('[data-wecom-clear]').onclick=()=>void bind(null);
      dialog.querySelector('[data-wecom-close]').onclick=()=>dialog.close();
      dialog.addEventListener('close',()=>dialog.remove(),{once:true});
      await search('');
    }
    list.onclick=async event=>{
      const id=event.target.closest('[data-formal-wecom-user]')?.dataset.formalWecomUser;
      const row=rows.find(x=>x.user_id===id);
      if(!row||busy||!current())return;
      busy=true;try{await edit(row);}finally{busy=false;}
    };
    void load();
  }
  window.DCurrentWecomDirectory={mount};
})();
