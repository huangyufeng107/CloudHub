(() => {
  'use strict';
  const base='/api/platform/nurture';
  const date=value=>value?new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'—';
  function install(auth){
    Pages['PAGE-2204']={
      render:()=>'<section id="formal-batches" class="platform-page" aria-label="导入批次"></section>',
      init:()=>mount(document.getElementById('formal-batches'),auth)
    };
  }
  function mount(root,auth){
    const tenant=auth.tenant(), e=DUI.esc;
    if(!root||!tenant)return;
    const current=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const path=(path)=>base+path+'?'+new URLSearchParams({expected_tenant_id:tenant.id});
    let list=[],detail=null, mode='list', actions={}, working=false, configs=null, parsed=null;
    root.innerHTML=`<div class="d-page-heading"><h1>导入批次</h1><p>核对手工导入批次、失败文件行和实际去向。</p></div>
      <p data-batch-status role="status"></p><div data-batch-view></div><dialog data-batch-dialog aria-label="来件或导入详情"></dialog>`;
    const $=s=>root.querySelector(s), dialog=$('[data-batch-dialog]');
    const info=text=>$('[data-batch-status]').textContent=text;
    function action(label, callback){
      const id='a'+Object.keys(actions).length;actions[id]=callback;
      return '<button type="button" class="card-action-btn" data-batch-act="'+id+'">'+e(label)+'</button>';
    }
    function table(headers,rows){
      return '<div class="scene-table-wrap"><table class="platform-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+
        (rows.length?rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">暂无记录。</td></tr>')+'</tbody></table></div>';
    }
    function fieldList(raw){
      return raw&&Object.keys(raw).length?'<dl class="d-org-details">'+Object.entries(raw).map(([k,v])=>
        '<dt>'+e(k)+'</dt><dd>'+e(typeof v==='object'?JSON.stringify(v):String(v??'—'))+'</dd>').join('')+'</dl>':'<p>该旧记录未保存原始字段。</p>';
    }
    function showDialog(title,html){
      dialog.innerHTML='<h2>'+e(title)+'</h2>'+html+'<button type="button" class="btn" data-batch-close>关闭</button>';
      if(!dialog.open)dialog.showModal();
    }
    async function listPage(){
      const data=await auth.request(path('/batch-import'));
      if(!current())return;
      list=data.items;mode='list';render();
    }
    async function batchPage(id,next){
      const value=await auth.request(path('/batch-import/'+encodeURIComponent(id)));
      if(!current())return;
      detail=value;mode=next;render();
    }
    function render(){
      actions={};
      const name=x=>e(String(x??'—'));
      const draw=mode==='list'
        ? '<div class="filter-bar">'+action('手工导入',importDialog)+action('刷新',listPage)+'</div>'+table(
          ['批次名称','批次编号','总条数','导入成功','导入失败','导入时间','操作'],
          list.map(row=>[name(row.name||row.filename),name(row.id),name(row.total),name(row.valid_count),
            row.error_count?action(String(row.error_count),()=>batchPage(row.id,'failures')):'0',
            name(date(row.created_at)),action('查看名单',()=>batchPage(row.id,'items'))]))
        : '<div class="filter-bar">'+action('返回批次',listPage)+(mode==='failures'?action('查看名单',()=>batchPage(detail.batch.id,'items')):'')+'</div>'+
          '<h2>'+e((detail.batch.name||detail.batch.filename)+(mode==='items'?' · 导入名单':' · 导入失败'))+'</h2>'+
          (mode==='items'?table(['文件行','原线索编码','客户','号码','处理状态','关联任务','操作'],
            detail.items.map(row=>[name(row.line),name(row.lead_code),name(row.name),name(row.phone),name(row.status),name(row.task_id),
              action('查看来件',async()=>{
                const ref=await auth.request(path('/batch-import/'+encodeURIComponent(detail.batch.id)+'/receipts/'+encodeURIComponent(row.id)));
                if(current())showDialog('来件详情',fieldList({'原请求':ref.request_id,'处理状态':ref.status,'处理原因':ref.reason,'关联任务':ref.task_id||'无'})+
                  '<h3>原始字段</h3>'+fieldList(ref.raw_fields));
              })])):table(['文件行','原线索编码','号码','失败原因','操作'],detail.failures.map(row=>[name(row.line),name(row.lead_code),
                name(row.phone),name(row.reason),action('查看失败行',()=>showDialog('失败行详情',fieldList({'文件行':row.line,'原因':row.reason})+
                  '<h3>原始字段</h3>'+fieldList(row.details?.raw_fields)))])));
      $('[data-batch-view]').innerHTML=draw;
    }
    async function run(f){
      if(working||!current())return;
      working=true;info('');
      try{await f();}
      catch(err){if(current()){
        const alert=dialog.open&&dialog.querySelector('[data-import-error]');
        if(alert)alert.textContent=err.message;else info(err.message);
      }}
      finally{working=false;}
    }
    async function importDialog(){
      const [tree,rules]=await Promise.all([auth.request(path('/category-tree')),auth.request(path('/configs/assignment-rules'))]);
      if(!current())return;
      configs={tree,rules:rules.items.filter(r=>r.status==='enabled')};
      parsed=null;
      showDialog('手工导入',`<form data-import-form>
        <label>一级业务分类 <select name="family" required><option value="">请选择</option>${tree.families.map(f=>'<option value="'+e(f.id)+'">'+e(f.name)+'</option>').join('')}</select></label>
        <label>二级业务分类 <select name="category" required></select></label>
        <label>批次名称 <input name="name" maxlength="50" required></label>
        <label>名单文件 <input name="file" type="file" accept=".xlsx,.csv" required></label>
        <button type="button" class="btn" data-import-template="xlsx">下载 Excel 模板</button>
        <button type="button" class="btn" data-import-template="csv">下载 CSV 模板</button>
        <label>本批分配规则 <select name="rule" required></select></label>
        <button class="btn" type="submit">校验预览</button>
        <div data-import-preview></div><p data-import-error role="alert"></p></form>`);
    }
    const options=rows=>'<option value="">请选择</option>'+rows.map(r=>'<option value="'+e(r.id)+'">'+e(r.name)+'</option>').join('');
    function category(form){
      return configs.tree.subcategories.find(c=>c.id===form.elements.category.value);
    }
    function schema(cat){
      return cat.import_fields.map(f=>({...f, label:f.label||f.key, type:f.type||'text'}));
    }
    function rowsFrom(grid,cat){
      const columns=schema(cat), seen=new Set();
      const [header,...rows]=grid;
      if(!header)throw Error('名单没有表头。');
      const map=header.map(h=>{
        const key=DImportFiles.headerKey(h,columns);
        if(!key||seen.has(key))throw Error('未知或重复的表头：'+h);
        seen.add(key);return key;
      });
      return rows.flatMap((row,index)=>row.some(Boolean)?[{...Object.fromEntries(map.map((key,i)=>[key,row[i]??''])),_file_line:index+2}]:[]);
    }
    root.addEventListener('change',event=>{
      const form=event.target.closest('[data-import-form]');
      if(!form)return;
      parsed=null;form.querySelector('[data-import-preview]').replaceChildren();
      if(event.target===form.elements.family){
        form.elements.category.innerHTML=options(configs.tree.subcategories.filter(c=>c.enabled&&c.family_id===form.elements.family.value));
      }
      if(event.target===form.elements.family||event.target===form.elements.category){
        form.elements.rule.innerHTML=options(configs.rules.filter(r=>r.category_id===form.elements.category.value));
      }
    });
    root.addEventListener('input',event=>{
      if(event.target.matches('[data-import-form] [name=name]')){
        parsed=null;dialog.querySelector('[data-import-preview]').replaceChildren();
      }
    });
    root.addEventListener('submit',event=>{
      const form=event.target.closest('[data-import-form]');if(!form)return;
      event.preventDefault();
      void run(async()=>{
        const item=category(form), file=form.elements.file.files[0];
        const {rows}=await DImportFiles.readFile(file);
        const data=await auth.request(path('/batch-import/preview'),{category_id:item.id,
          assignment_rule_id:form.elements.rule.value,name:form.elements.name.value,filename:file.name,rows:rowsFrom(rows,item)});
        if(!current()||!dialog.open)return;
        parsed=data;
        form.querySelector('[data-import-preview]').innerHTML='<p>校验可接收 '+data.valid_count+' 行，失败 '+data.error_count+' 行。</p>'+
          table(['文件行','客户','结果'],data.rows.slice(0,30).map(r=>[e(r.line),e(r.name),e(r.errors.join('；')||'可接收')]))+
          '<button type="button" class="btn btn-primary" data-import-commit>'+(data.valid_count?'确认导入':'记录失败')+'</button>';
      });
    });
    root.addEventListener('click',event=>{
      const btn=event.target.closest('button');if(!btn)return;
      if(btn.hasAttribute('data-batch-close'))dialog.close();
      if(btn.dataset.batchAct)void run(actions[btn.dataset.batchAct]);
      if(btn.dataset.importTemplate)void run(async()=>{
        const cat=category(btn.form);
        if(!cat)throw Error('请先选择二级业务分类。');
        DImportFiles.save(await DImportFiles.template(schema(cat),cat.name,btn.dataset.importTemplate,'培育名单导入模板'));
      });
      if(btn.hasAttribute('data-import-commit')&&parsed)void run(async()=>{
        await auth.request(path('/batch-import/commit'),{preview_id:parsed.id});
        if(!current())return;
        dialog.close();await listPage();info('导入批次已保存。');
      });
    });
    void run(listPage);
  }
  window.DCurrentImportBatches={install};
})();
