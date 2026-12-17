(() => {
  'use strict';
  const e=x=>DUI.esc(String(x??''));
  function install(auth){
    Pages['PAGE-2111']={
      render:()=>'<section class="platform-page" id="formal-central-tags"></section>',
      init:()=>mount(document.getElementById('formal-central-tags'),auth)
    };
  }
  function mount(root,auth){
    const tenant=auth.tenant();
    if(!root||!tenant)return;
    const live=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const path=s=>'/api/platform/nurture'+s+'?'+new URLSearchParams({expected_tenant_id:tenant.id});
    const key=id=>path('/configs/central-tag-mappings/'+encodeURIComponent(id));
    let data=null, changing=false, seq=0;
    root.innerHTML='<div class="d-page-heading"><h1>AI标签配置</h1><p>在当前租户、二级业务分类内维护供应商原标签到中台标签的映射。留空表示明确未映射。</p></div>'+
      '<label>二级业务分类 <select data-central-category></select></label><p role="status"></p><form data-central-form hidden>'+
      '<table class="platform-table"><thead><tr><th>供应商标识</th><th>原标签名称或编码</th><th>中台标签</th><th>操作</th></tr></thead><tbody></tbody></table>'+
      '<button type="button" class="btn" data-central-add>添加映射</button><button type="submit" class="btn btn-primary">保存映射</button></form>';
    const $=s=>root.querySelector(s), selection=$('[data-central-category]'), form=$('[data-central-form]');
    const note=msg=>$('[role=status]').textContent=msg;
    function add(row={}){
      const tr=document.createElement('tr');
      tr.innerHTML='<td><input required aria-label="供应商标识" name="supplier_id" maxlength="100" value="'+e(row.supplier_id)+'"></td>'+
        '<td><input required aria-label="原标签" name="alias" maxlength="100" value="'+e(row.alias)+'"></td>'+
        '<td><input aria-label="中台标签" name="central_tag" maxlength="100" value="'+e(row.central_tag)+'"></td>'+
        '<td><button type="button" class="btn" data-central-remove>移除</button></td>';
      $('tbody').append(tr);
    }
    async function load(){
      const id=selection.value, token=++seq;form.hidden=true;data=null;
      if(!id)return;
      try{
        const value=await auth.request(key(id));
        if(!live()||seq!==token)return;
        data=value;$('tbody').replaceChildren();data.aliases.forEach(add);form.hidden=false;note('');
      }catch(err){if(live())note(err.message);}
    }
    selection.onchange=()=>void load();
    root.onclick=event=>{
      const el=event.target.closest('button');
      if(el?.hasAttribute('data-central-add'))add();
      if(el?.hasAttribute('data-central-remove'))el.closest('tr').remove();
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      if(changing||!data||!live())return;
      changing=true; selection.disabled=true;const save=form.querySelector('[type=submit]');save.disabled=true;
      const aliases=[...root.querySelectorAll('tbody tr')].map(row=>{
        const read=name=>row.querySelector('[name='+name+']').value.trim();
        return {supplier_id:read('supplier_id'),alias:read('alias'),central_tag:read('central_tag')||null};
      });
      try{
        data=await auth.request(key(selection.value),{revision:data.revision,aliases},'PUT');
        if(live())note('标签映射已保存。旧模板继续使用原映射。');
      }catch(err){if(live())note(err.message);}
      finally{changing=false;selection.disabled=false;save.disabled=false;}
    };
    auth.request(path('/category-tree')).then(value=>{
      if(!live())return;
      selection.replaceChildren(new Option('请选择',''),...value.subcategories.filter(c=>c.enabled).map(c=>new Option(c.name,c.id)));
    },err=>{if(live())note(err.message);});
  }
  window.DCurrentCentralTags={install};
})();
