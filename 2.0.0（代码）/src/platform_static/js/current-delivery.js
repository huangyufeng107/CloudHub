(() => {
  'use strict';
  function install(auth){
    const routes={'PAGE-21015':['audit','下发审核'],'PAGE-21013':['templates','下发配置']};
    for(const [id,[view,title]] of Object.entries(routes))Pages[id]={
      render:()=>'<section id="formal-delivery" class="platform-page" aria-label="'+title+'"></section>',
      init:()=>mount(document.getElementById('formal-delivery'),auth,view,title)
    };
  }
  function mount(root,auth,view,title){
    const tenant=auth.tenant(), e=DUI.esc;
    if(!root||!tenant)return;
    const current=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const api=(suffix,params={})=>'/api/platform/nurture'+suffix+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...params});
    const get=(path,params)=>auth.request(api(path,params));
    const post=(path,body,method='POST')=>auth.request(api(path),body,method);
    const ref=id=>encodeURIComponent(id);
    const v=x=>e(String(x??'—'));
    const table=(headers,rows)=>`<div class="scene-table-wrap"><table class="platform-table"><thead><tr>${headers.map(x=>'<th scope="col">'+v(x)+'</th>').join('')}</tr></thead><tbody>${
      rows.length?rows.map(c=>'<tr>'+c.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">暂无记录。</td></tr>'
    }</tbody></table></div>`;
    root.innerHTML=`<div class="d-page-heading"><h1>${title}</h1><p>按原任务、原轮次及模板版本办理。提交和收到回执分别记录。</p></div>
      <p role="status" data-current-delivery-status></p><div data-current-delivery-body></div><dialog data-current-delivery-dialog aria-label="下发操作"></dialog>`;
    const $=s=>root.querySelector(s), modal=$('[data-current-delivery-dialog]');
    let actions={},submit=null,busy=false;
    function button(name,action){
      const key='a'+Object.keys(actions).length;actions[key]=action;
      return '<button type="button" class="btn" data-current-delivery-act="'+key+'">'+v(name)+'</button>';
    }
    const info=x=>{if(current())$('[data-current-delivery-status]').textContent=x;};
    function show(heading,fields,act){
      submit=act;
      modal.innerHTML=`<form><h2>${v(heading)}</h2>${fields}<p role="alert"></p><button type="button" class="btn" data-current-delivery-close>取消</button>
        <button class="btn btn-primary" type="submit">确认</button></form>`;
      modal.showModal();
    }
    async function load(){
      actions={};
      if(view==='templates'){
        const templates=await get('/configs/delivery-templates');
        if(!current())return;
        $('[data-current-delivery-body]').innerHTML=table(['模板','版本','状态','操作'],templates.items.map(t=>[
          v(t.name),v(t.version),v(t.status),button('编辑下发配置',()=>edit(t))
        ]));
        return;
      }
      const [tasks,review,out]=await Promise.all([get('/tasks'),get('/delivery-reviews'),get('/delivery-records')]);
      if(!current())return;
      const todo=tasks.items.filter(t=>['下发待确认','下发待核对','待下发'].includes(t.status)&&t.delivery?.dispatch_scope==='roundIntentStores');
      $('[data-current-delivery-body]').innerHTML='<h2>原轮下发待办</h2>'+table(['任务','轮次','状态','原因','操作'],todo.map(t=>[
        v(t.id),v(t.round_id),v(t.status),v(t.pending_reason),t.owner_agent_id?button('办理下发',()=>pickStores(t)):'请先指派坐席'
      ]))+'<h2>下发审核</h2>'+table(['任务','轮次','类型','目标门店','状态','操作'],review.items.map(r=>[
        v(r.task_id),v(r.round_id),v(r.type_label),v(r.store_codes?.join('、')),v(r.status),
        r.status==='pending'?button('审核',()=>decide(r)):'—'
      ]))+'<h2>下发记录</h2>'+table(['任务','轮次','接收方','门店','提交状态','回执','操作'],out.items.map(r=>[
        v(r.task_id),v(r.round_id),v(r.target_id),v(r.store_codes?.join('、')||r.store_code),v(r.status),v(r.receipt_id),
        r.target_type==='externalSystem'&&r.status==='awaitingReceipt'&&r.store_codes?button('模拟回执',()=>receipt(r)):'—'
      ]));
    }
    async function pickStores(task){
      const route='/tasks/'+ref(task.id), data=await get(route+'/delivery-options');
      if(!current())return;
      const disabled=task.status==='待下发', fields=Object.entries(data.options).map(([id,label])=>
        `<label><input type="${data.multiple?'checkbox':'radio'}" name="stores" value="${v(id)}" ${data.current.includes(id)?'checked':''} ${disabled?'disabled':''}> ${v(label)}（${v(id)}）</label>`).join(' ');
      show('办理下发','<p>'+v(task.id)+' · '+v(data.round_id)+'</p><p>'+v(data.reason)+'</p><fieldset><legend>本轮意向门店</legend>'+fields+'</fieldset>',async form=>{
        await post(route+'/delivery',{round_id:data.round_id,revision:data.revision,
          ...(disabled?{}:{store_codes:new FormData(form).getAll('stores')})});
      });
    }
    function decide(r){
      show('审核下发',`<p>${v(r.task_id)} · ${v(r.round_id)}</p><p>门店：${v(r.store_codes?.join('、'))}</p>
        <pre>${v(JSON.stringify(r.proposed_fields,null,2))}</pre>
        <label>审核结论 <select name="result" required><option value="approve">通过</option><option value="reject">驳回</option></select></label>
        <label>驳回原因 <input name="reason" maxlength="200"></label>`,form=>
        post('/delivery-reviews/'+ref(r.id)+'/'+form.elements.result.value,form.elements.result.value==='reject'?{reason:form.elements.reason.value}:{}));
    }
    function receipt(r){
      show('模拟外部回执',`<p>仅更新本地模拟记录，不访问供应商。</p><label>回执结果 <select name="result"><option value="accepted">确认接收</option>
        <option value="failed">明确失败</option><option value="unknown">待核</option></select></label>`,form=>
        post('/delivery-records/'+ref(r.id)+'/update-receipt',{attempt:r.attempt,outcome:form.elements.result.value}));
    }
    async function edit(template){
      const [intent,status,tagConfig]=await Promise.all([get('/foundation-dictionaries/INTENT_LEVEL'),get('/foundation-dictionaries/INITIAL_LEAD_STATUS'),
        get('/configs/central-tag-mappings/'+ref(template.category_id))]);
      if(!current())return;
      const central=[...new Set(tagConfig.aliases.map(x=>x.central_tag).filter(Boolean))].map(code=>({code,name:code,status:'启用'}));
      const defs=[['round.aiIntentLevel','AI 意向等级',intent.items],['round.aiLeadStatus','AI 线索状态',status.items],
        ['round.aiCentralTags','中台标签',central]];
      const operators={greater:'大于',atLeast:'大于等于',equal:'等于',atMost:'小于等于',less:'小于'};
      const form=Object.entries(template.channels).map(([kind,c])=>{
        const rules=c.ai?.criteria||[], durations=rules.filter(r=>r.field==='ai.duration');
        const duration=durations.length===1?durations[0]:null, call=rules.find(r=>r.field==='ai.callStatus');
        return `<fieldset><legend>${kind==='intent'?'意向下发':'低质线索下发'}</legend>
          <label><input type="checkbox" name="${kind}-scope" ${c.dispatch_scope==='roundIntentStores'?'checked':''}> 按本轮意向门店下发</label>
          <label><input type="checkbox" name="${kind}-audit" ${c.audit_enabled?'checked':''}> 开启下发审核</label>
          <label>接收方式 <select name="${kind}-target"><option value="internalTenant" ${c.target_type==='internalTenant'?'selected':''}>内部租户</option><option value="externalSystem" ${c.target_type==='externalSystem'?'selected':''}>外部系统</option></select></label>
          <label>外部应用标识 <input name="${kind}-app" value="${v(c.application_id||'')}"></label>
          <label>AI 通话状态 <select name="${kind}-aiStatus"><option value="">不限</option>${['已接通','未接听','客户拒绝','呼叫失败','关机','空号'].map(x=>'<option '+(call?.value===x?'selected':'')+'>'+v(x)+'</option>').join('')}</select></label>
          ${durations.length<=1?`<label>通话时长条件 <select name="${kind}-durationOp"><option value="">不限</option>${Object.entries(operators).map(([op,label])=>'<option value="'+op+'" '+(duration?.operator===op?'selected':'')+'>'+label+'</option>').join('')}</select></label>
          <label>秒数 <input name="${kind}-duration" type="number" min="0" max="86400" value="${v(duration?.value??'')}"></label>`:'<p>已有多条时长条件，保留原配置。</p>'}
          ${defs.map(([key,label,items])=>{
            const old=rules.find(rule=>rule.field===key), values=old?.values||[old?.value];
            return '<label>'+v(label)+' <select multiple name="'+kind+'-'+key+'">'+(items||[]).filter(row=>row.status==='启用').map(row=>
              '<option value="'+v(row.code)+'" '+(values.includes(row.code)?'selected':'')+'>'+v(row.name)+'</option>').join('')+'</select></label>';
          }).join('')}
        </fieldset>`;
      }).join('');
      show('编辑下发配置',form,async element=>{
        const channels=structuredClone(template.channels), data=new FormData(element);
        for(const [kind,c] of Object.entries(channels)){
          c.dispatch_scope=data.has(kind+'-scope')?'roundIntentStores':'';
          c.audit_enabled=data.has(kind+'-audit');
          c.target_type=data.get(kind+'-target');c.application_id=data.get(kind+'-app').trim();
          c.ai||={};
          const rules=c.ai.criteria||[];
          c.ai.criteria=rules.filter(r=>!defs.some(([key])=>key===r.field));
          const call=data.get(kind+'-aiStatus'), op=data.get(kind+'-durationOp'), duration=data.get(kind+'-duration');
          const simpleCall=rules.find(r=>r.field==='ai.callStatus');
          if(call||simpleCall?.value&&['已接通','未接听','客户拒绝','呼叫失败','关机','空号'].includes(simpleCall.value)){
            c.ai.criteria=c.ai.criteria.filter(r=>r.field!=='ai.callStatus');
            if(call)c.ai.criteria.push({field:'ai.callStatus',operator:'equal',value:call});
          }
          if(op!==null){
            c.ai.criteria=c.ai.criteria.filter(r=>r.field!=='ai.duration');
            if(op){if(duration==='')throw Error('请选择并填写非负整数秒。');
              c.ai.criteria.push({field:'ai.duration',operator:op,value:Number(duration)});}
          }
          for(const [key] of defs){
            const values=data.getAll(kind+'-'+key), old=rules.find(r=>r.field===key);
            if(values.length)c.ai.criteria.push(values.length===1&&old?.operator==='notEqual'?{field:key,operator:'notEqual',value:values[0]}:{field:key,operator:'in',values});
          }
        }
        await post('/configs/delivery-templates/'+ref(template.id),{channels,revision:template.revision},'PUT');
      });
    }
    async function run(action){
      if(busy||!current())return;
      busy=true;info('');
      try{await action();}
      catch(err){if(current()){const error=modal.open&&modal.querySelector('[role=alert]');if(error)error.textContent=err.message;else info(err.message);}}
      finally{busy=false;}
    }
    root.onclick=event=>{
      const btn=event.target.closest('button');if(!btn)return;
      if(btn.hasAttribute('data-current-delivery-close'))modal.close();
      if(btn.dataset.currentDeliveryAct)void run(actions[btn.dataset.currentDeliveryAct]);
    };
    modal.onsubmit=event=>{
      event.preventDefault();
      void run(async()=>{await submit(event.target);if(current()){modal.close();await load();info('已保存。');}});
    };
    void run(load);
  }
  window.DCurrentDelivery={install};
})();
