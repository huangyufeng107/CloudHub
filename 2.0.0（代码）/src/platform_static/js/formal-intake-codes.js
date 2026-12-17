(() => {
  'use strict';
  const base='/api/platform/nurture/configs/assignment-rules';
  function mount(container,auth){
    const tenant=auth.tenant();
    if(!container||!tenant)return;
    const esc=DUI.esc, scope=()=>container.isConnected&&auth.tenant()?.id===tenant.id;
    const url=id=>base+(id?'/'+encodeURIComponent(id)+'/business-codes':'')+'?'+new URLSearchParams({expected_tenant_id:tenant.id});
    const ruleState={enabled:'启用',disabled:'停用',draft:'草稿'};
    let busy=false;
    container.innerHTML='<div class="sc-form-heading"><strong>业务库分配规则</strong><span class="sc-note">此处配置写入本机 SQLite，用于 API 来件验证；不连接外部系统。</span><button type="button" class="btn" data-code-rule-reload>刷新</button></div>'+
      '<p data-code-rule-status role="status">正在读取业务库…</p><div data-code-rule-table></div>';
    const note=container.querySelector('[data-code-rule-status]'), host=container.querySelector('[data-code-rule-table]');
    let rows=[];
    async function list(){
      if(!scope())return;
      try{
        const response=await auth.request(url());
        if(!scope())return;
        rows=response.items;
        note.textContent=rows.length?'':'当前租户暂无业务库分配规则。';
        host.innerHTML=rows.length?'<div class="table-scroll"><table class="platform-table"><thead><tr><th>规则名称</th><th>规则 ID</th><th>版本</th><th>状态</th><th>操作</th></tr></thead><tbody>'+
          rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td><code>'+esc(r.id)+'</code></td><td>v'+esc(r.version)+
          '</td><td>'+esc(ruleState[r.status]||r.status)+'</td><td><button type="button" class="btn-link" data-formal-code-rule="'+esc(r.id)+'">业务编码配置</button></td></tr>').join('')+
          '</tbody></table></div>':'';
      }catch(err){if(scope())note.textContent=err.message;}
    }
    async function open(id,trigger){
      if(busy||!scope()||!rows.some(r=>r.id===id))return;
      busy=true;
      try{
        const row=await auth.request(url(id));
        if(!scope())return;
        const body='<div class="sc-intake-code-content"><div class="sc-version-bar"><div class="sc-intake-code-context"><strong>'+esc(row.name)+
          '</strong><span>'+esc(row.category_name)+'</span></div><span class="sc-version">v'+esc(row.version)+'</span></div>'+
          '<p class="sc-note">填写外部系统原始字段名，留空沿用默认名。保存只影响本规则后续来件。</p>'+
          '<div class="sc-intake-code-table"><table class="platform-table"><colgroup><col class="sc-intake-code-label-col"><col></colgroup>'+
          '<thead><tr><th scope="col">导入字段</th><th scope="col">外部业务编码</th></tr></thead><tbody>'+
          row.fields.map((f,i)=>'<tr><td><label class="sc-intake-code-label" for="formal-code-'+i+'">'+esc(f.label)+
            (f.required?' <small class="sc-intake-code-required">必填</small>':'')+'</label></td><td><div class="sc-field"><input id="formal-code-'+i+
            '" maxlength="80" data-code-row-index="'+i+'" value="'+esc(f.code)+'" placeholder="'+esc(f.default_code)+'"></div></td></tr>').join('')+
          '</tbody></table></div><p class="form-error sc-intake-code-error" role="alert"></p></div>';
        let saving=false;
        const dialog=DUI.dialog('业务编码配置',body,[
          {label:'取消',run:close=>{if(!saving){close();trigger.focus();}}},
          {label:'保存配置',primary:true,async run(close,button){
            if(saving||!scope())return;
            const error=dialog.element.querySelector('[role="alert"]');
            error.textContent='';saving=true;button.disabled=true;
            try{
              const codes=Object.fromEntries([...dialog.element.querySelectorAll('[data-code-row-index]')].map(input=>[
                row.fields[Number(input.dataset.codeRowIndex)].field_id,input.value]));
              await auth.request(url(id),{codes,revision:row.revision,version:row.version,category_revision:row.category_revision},'PUT');
              if(!scope())return close();
              close();await list();
              if(scope()){
                [...host.querySelectorAll('[data-formal-code-rule]')].find(b=>b.dataset.formalCodeRule===id)?.focus();
                DUI.toast('业务编码已写入本机业务库');
              }
            }catch(err){if(scope())error.textContent=err.message;}
            finally{saving=false;button.disabled=false;}
          }}
        ],{stack:true,dismissible:true});
        dialog.element.querySelector('.d-dialog').classList.add('skynet-config','skynet-config-popup','sc-intake-codes-popup');
        dialog.element.addEventListener('keydown',e=>{
          if(e.key!=='Tab')return;
          const controls=[...dialog.element.querySelectorAll('input, button')].filter(n=>!n.disabled);
          if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1)?.focus();}
          else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0]?.focus();}
        });
      }catch(err){if(scope())note.textContent=err.message;}
      finally{busy=false;}
    }
    container.onclick=e=>{
      const b=e.target.closest('[data-formal-code-rule]');
      if(b)open(b.dataset.formalCodeRule,b);
      if(e.target.closest('[data-code-rule-reload]'))list();
    };
    list();
  }
  window.DFormalIntakeCodes={mount};
})();
