(() => {
  'use strict';
  const e=x=>DUI.esc(String(x??''));
  const rootApi='/api/platform/tasks';
  const labels={draft:'草稿',ready:'就绪',running:'进行中',paused:'已暂停',completed:'已完成',terminated:'已终止',error:'异常'};
  const source={rules:'由分配规则分派',manual:'历史手工导入',api:'历史接口导入'};
  const sections=[
    ['基本信息',['name','description','category_id','business_tags']],
    ['接听与外显',['assignment_mode','group_id','agent_ids','queue_id','min_available_agents','call_strategy','route_strategy','voice_flow_id','caller_mode','number_pool_id','caller_number_id','caller_navigation_group']],
    ['呼叫时间',['schedule_at','stop_at','force_end','time_mode','time_condition_id','allowed_time_ids','forbidden_time_ids']],
    ['呼叫与重呼',['customer_timeout','agent_timeout','wrapup_seconds','max_idle_seconds','dial_coefficient','concurrency','predict_adjust','answer_rate','warmup_seconds','rewarm','auto_complete','retry_today','retry_first','retry_order','first_order','retry_policy']]
  ];
  function install(auth){
    Pages['PAGE-2205']={render:()=>'<section id="formal-predictive-tasks" class="platform-page"></section>',
      init:()=>mount(document.getElementById('formal-predictive-tasks'),auth)};
  }
  function mount(root,auth){
    const tenant=auth.tenant()?.id;if(!root||!tenant)return;
    const active=()=>root.isConnected&&auth.tenant()?.id===tenant;
    const url=(path,params={})=>path+'?'+new URLSearchParams({expected_tenant_id:tenant,...params});
    const send=(path,body,method)=>auth.request(url(path),body,method);
    root.innerHTML='<header class="d-page-heading"><h1>预外呼任务</h1><p>在这里配置预外呼。新任务名单由分配规则分派；本地只模拟，不向供应商发起呼叫。</p></header>'+
      '<form class="filter-bar" aria-label="任务筛选"><label>任务名称 <input name="q" maxlength="80"></label><label>任务状态 <select name="status"><option value="">全部</option>'+
      Object.entries(labels).map(([k,v])=>'<option value="'+e(k)+'">'+e(v)+'</option>').join('')+'</select></label><button class="btn btn-primary">查询</button><button class="btn" type="button" data-action="new">新建任务</button></form>'+
      '<p role="status" data-predictive-note></p><div class="scene-table-wrap" data-predictive-list></div><div class="filter-bar"><button class="btn" type="button" data-action="prev">上一页</button><span data-pagination></span><button class="btn" type="button" data-action="next">下一页</button></div>'+
      '<dialog aria-label="预外呼任务配置"></dialog>';
    const $=s=>root.querySelector(s), dialog=$('dialog'), filters=$('form');
    let request=0, detailRequest=0, page=1, current=null, editing=null, saving=false;
    const note=v=>$('[data-predictive-note]').textContent=v;
    const controls=(id,canEdit)=>'<button class="btn-link" type="button" data-action="detail" data-id="'+e(id)+'">查看详情</button> '+
      (canEdit?'<button class="btn-link" type="button" data-action="edit" data-id="'+e(id)+'">编辑配置</button> ':'')+
      '<button class="btn-link" type="button" data-action="calls" data-id="'+e(id)+'">查看通话记录</button>';
    async function list(){
      const seq=++request;note('正在读取任务…');
      try{
        const result=await auth.request(url(rootApi,{...Object.fromEntries(new FormData(filters)),type:'predictive',page,page_size:20}));
        if(!active()||seq!==request)return;
        const totalPages=Math.max(1,Math.ceil(result.total/20));
        if(page>totalPages){page=totalPages;return list();}
        $('[data-pagination]').textContent='第 '+page+' / '+totalPages+' 页';
        $('[data-action=prev]').disabled=page<=1;$('[data-action=next]').disabled=page>=totalPages;
        const header=['任务名称','状态','名单来源','名单数','操作'];
        $('[data-predictive-list]').innerHTML='<table class="platform-table"><thead><tr>'+header.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+
          (result.items.length?result.items.map(r=>'<tr>'+[e(r.name),e(labels[r.status]),e(source[r.import_source]),e(r.total),controls(r.id,r.can_edit)].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="5">暂无预外呼任务。</td></tr>')+'</tbody></table>';
        note('共 '+result.total+' 条');
      }catch(err){if(active()&&seq===request)note(err.message);}
    }
    function table(rows,keys,heads,empty){
      return '<table class="platform-table"><thead><tr>'+heads.map(x=>'<th>'+e(x)+'</th>').join('')+
        '</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+keys.map(k=>'<td>'+e(row[k])+'</td>').join('')+
        '</tr>').join(''):'<tr><td colspan="'+heads.length+'">'+e(empty)+'</td></tr>')+'</tbody></table>';
    }
    function display(data){
      editing=null;current=data;
      const t=data.task;
      dialog.innerHTML='<h2>'+e(t.name)+'</h2><dl class="d-org-details">'+
        [['任务编号',t.id],['任务状态',labels[t.status]],['名单来源',source[t.import_source]],['客户侧提示音',t.customer_voice_type==='none'||!t.customer_voice_id?'不播放提示音':t.customer_voice_name||t.customer_voice_id],['配置版本',t.revision]].map(([k,v])=>'<dt>'+e(k)+'</dt><dd>'+e(v)+'</dd>').join('')+
        '</dl><h3>客户与处理记录</h3>'+(t.import_source==='rules'?
        table(data.rule_rounds??[],['task_id','round_number','status'],['培育任务','轮次','培育任务当前状态'],'暂无分配规则派发记录。'):
        table(data.customers??[],['name','phone','status'],['客户称呼','号码','状态'],'暂无名单。'))+
        '<div class="filter-bar">'+controls(t.id,data.task.can_edit).replace(/<button[^>]*data-action="detail"[^>]*>[^<]*<\/button> /,'')+
        '<button class="btn" type="button" data-action="close">关闭</button></div>';
      if(!dialog.open)dialog.showModal();
    }
    async function open(id,editor){
      const seq=++detailRequest;
      try{
        const [data,bootstrap,options]=await Promise.all([
          id?send(rootApi+'/'+encodeURIComponent(id)):null,
          editor?send('/api/platform/bootstrap'):null,
          editor?send(rootApi+'/predictive-options'):null
        ]);
        if(!active()||seq!==detailRequest)return;
        if(data?.task?.type && data.task.type!=='predictive')throw Error('请选择预外呼任务。');
        if(!editor){display(data);return;}
        if(data&&!data.task.can_edit)throw Error('当前无权修改这个任务。');
        renderEditor(data,bootstrap,options);
      }catch(err){if(active()&&seq===detailRequest)note(err.message);}
    }
    const ref=(key,label,resource)=>({key,label,type:'reference',resource});
    function renderEditor(data,bootstrap,options){
      const task=data?.task;
      const definitions=[{key:'name',label:'任务名称',type:'text',max_length:80},ref('category_id','二级业务分类','categories'),
        ref('group_id','外呼组','outbound-groups'),ref('queue_id','接听队列','queues'),ref('number_pool_id','号码池','number-pools'),
        ref('time_condition_id','时间条件','time-conditions'),{key:'schedule_at',label:'计划开始时间（北京时间）',type:'datetime'},
        ...bootstrap.task_form.fields.filter(f=>!f.types||f.types.includes('predictive'))];
      const values={...bootstrap.task_form.defaults.predictive,...task};
      const importSource=task?.import_source||'rules';
      const voices=options.voice_options;
      const voicePresent=values.customer_voice_type==='enterprise'&&voices.some(v=>v.id===values.customer_voice_id);
      const voiceExisting=task&&values.customer_voice_type!=='none';
      const chosen=voicePresent?values.customer_voice_id:voiceExisting?'__legacy__':'';
      const option=(id,name,sel)=>'<option value="'+e(id)+'"'+(sel?' selected':'')+'>'+e(name)+'</option>';
      function field(f){
        const v=values[f.key], attr=' name="'+e(f.key)+'" aria-label="'+e(f.label)+'"'+(f.key==='assignment_mode'&&task?' disabled':'');
        const refs=f.key==='category_id'&&importSource==='rules'?options.rule_categories:(bootstrap.lookups[f.resource]||[]).filter(x=>!x.deleted&&x.enabled!==false);
        let control;
        if(f.type==='select'||f.type==='reference'){
          const entries=f.type==='select'?f.options.map(x=>({id:x.value,name:x.label})):refs;
          control='<select'+attr+'>'+(f.type==='reference'?option('','请选择',!v):'')+
            (v&&!entries.some(x=>x.id===v)?option(v,'原配置 · '+v,true):'')+entries.map(x=>option(x.id,x.name,x.id===v)).join('')+'</select>';
        }else if(f.type==='multireference'){
          const existing=Array.isArray(v)?v:[];
          control='<select multiple'+attr+'>'+[...refs,...existing.filter(x=>!refs.some(r=>r.id===x)).map(id=>({id,name:'原配置 · '+id}))].map(x=>option(x.id,x.name,existing.includes(x.id))).join('')+'</select>';
        }else if(f.type==='checkbox')control='<input type="checkbox"'+attr+(v?' checked':'')+'>';
        else if(f.type==='textarea'||f.type==='json')control='<textarea'+attr+' rows="3"'+(f.max_length?' maxlength="'+e(f.max_length)+'"':'')+'>'+e(f.type==='json'?(v?JSON.stringify(v,null,2):''):v)+'</textarea>';
        else if(f.type==='datetime')control='<input type="text"'+attr+' placeholder="YYYY-MM-DDTHH:mm 或含时区" value="'+e(v)+'">';
        else control='<input'+attr+' type="'+(f.type==='number'?'number':'text')+'" value="'+e(v)+'"'+(f.max_length?' maxlength="'+e(f.max_length)+'"':'')+
          (f.type==='number'?' min="'+e(f.min)+'" max="'+e(f.max)+'" step="'+e(f.step||1)+'"':'')+(f.key==='name'?' required':'')+'>';
        return '<label class="field" data-field="'+e(f.key)+'"><span>'+e(f.label)+'</span>'+control+(f.description?'<small>'+e(f.description)+'</small>':'')+'</label>';
      }
      editing={task,definitions,values,importSource,chosen};
      dialog.innerHTML='<h2>'+(task?'编辑预外呼任务':'新建预外呼任务')+'</h2><p>名单来源：'+e(source[importSource])+'</p>'+
        '<form data-predictive-form>'+sections.map(([name,keys],i)=>'<details'+(i<2?' open':'')+'><summary>'+e(name)+'</summary><div class="form-grid">'+keys.map(k=>field(definitions.find(f=>f.key===k))).join('')+'</div></details>').join('')+
        '<label class="field"><span>客户侧提示音</span><select name="prompt_voice" aria-label="客户侧提示音">'+option('','不播放提示音',!chosen)+
        (chosen==='__legacy__'?option('__legacy__','原提示音 · '+(values.customer_voice_name||values.customer_voice_id),true):'')+
        voices.map(v=>option(v.id,v.name,v.id===chosen)).join('')+'</select><small>'+(voices.length?'来自本租户企业语音库（模拟）。客户接听后、转坐席前播放；当前不会实际播放。':'当前租户未绑定可用的企业语音目录。')+'</small></label>'+
        '<p role="alert" data-editor-error></p><div class="filter-bar"><button class="btn" type="button" data-action="close">取消</button>'+
        (!task||['draft','ready'].includes(task.status)?'<button class="btn" type="submit" data-draft>保存草稿</button>':'')+
        '<button class="btn btn-primary" type="submit">保存任务配置</button></div></form>';
      if(!dialog.open)dialog.showModal();
    }
    async function save(form,draft){
      const m=editing;if(!m||saving)return;
      const status=dialog.querySelector('[data-editor-error]');
      const body={type:'predictive',import_source:m.importSource,save_as_draft:draft};
      if(m.task)body.revision=m.task.revision;
      try{
        for(const f of m.definitions){
          const input=form.elements.namedItem(f.key);
          if(!input||input.disabled)continue;
          if(f.type==='number'&&input.value==='')throw Error('请填写'+f.label+'。');
          let v=input.value;
          if(f.type==='checkbox')v=input.checked;
          if(f.type==='multireference')v=Array.from(input.selectedOptions,o=>o.value);
          if(f.type==='number')v=Number(v);
          if(f.type==='json')try{v=v.trim()?JSON.parse(v):null;}catch(error){throw Error(f.label+'格式不正确。');}
          body[f.key]=v;
        }
        const voice=form.elements.prompt_voice.value;
        if(voice!==m.chosen){
          body.customer_voice_type=voice?'enterprise':'none';body.customer_voice_id=voice;
        }
        if(!draft&&(!body.category_id||!(body.caller_mode==='pool'?body.number_pool_id:body.caller_number_id)||
          !((body.assignment_mode||m.task?.assignment_mode)==='agents'?body.agent_ids?.length:body.group_id)))
          throw Error('请填写二级业务分类，并选择外显号码和接听团队。');
        if((body.force_end&&(!m.task?.force_end||body.stop_at!==m.task?.stop_at))||
          (body.retry_today!=='none'&&body.retry_today!==(m.task?.retry_today||'none'))){
          if(!window.confirm('此配置可在执行核对时停止任务或解除待呼号码关联。是否确认保存？'))return;
          body.confirm_cleanup=true;
        }
        saving=true;for(const b of form.querySelectorAll('button'))b.disabled=true;status.textContent='正在保存…';
        const saved=await send(rootApi+(m.task?'/'+encodeURIComponent(m.task.id):''),body,m.task?'PUT':'POST');
        if(active()&&editing===m){await list();if(active()&&editing===m)await open(saved.id,false);}
      }catch(err){if(active()&&editing===m)status.textContent=err.message;}
      finally{saving=false;for(const b of form.querySelectorAll('button'))b.disabled=false;}
    }
    root.addEventListener('click',event=>{
      const b=event.target.closest('[data-action]');if(!b)return;
      const a=b.dataset.action,id=b.dataset.id;
      if(a==='close'){detailRequest++;editing=null;dialog.close();}
      if(a==='new')void open('',true);
      if(a==='edit'||a==='detail')void open(id,a==='edit');
      if(a==='calls'){if(dialog.open)dialog.close();DApp.openPage('PAGE-2208',{pageFilters:{predictiveTaskId:id,predictiveTenantId:tenant}});}
      if(a==='prev'||a==='next'){page+=a==='prev'?-1:1;void list();}
    });
    root.addEventListener('submit',event=>{
      event.preventDefault();
      if(event.target===filters){page=1;void list();}
      else if(event.target.matches('[data-predictive-form]'))void save(event.target,event.submitter?.hasAttribute('data-draft')===true);
    });
    dialog.addEventListener('cancel',event=>{if(saving){event.preventDefault();return;}detailRequest++;editing=null;});
    void list();
  }
  window.DCurrentPredictiveTasks={install};
})();

