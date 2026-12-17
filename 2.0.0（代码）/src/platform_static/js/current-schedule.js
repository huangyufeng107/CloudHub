(() => {
  'use strict';
  function install(auth) {
    window.Pages['PAGE-21001']={
      render:()=>'<section id="formal-roster" class="platform-page" aria-label="排班管理"></section>',
      init:()=>mount(document.getElementById('formal-roster'),auth)
    };
  }
  function mount(root,auth) {
    const tenant=auth.tenant(), e=DUI.esc;
    if(!root||!tenant)return;
    const current=()=>root.isConnected&&auth.tenant()?.id===tenant.id;
    const base='/api/platform/nurture/schedules';
    const path=(suffix='',query={})=>base+suffix+'?'+new URLSearchParams({expected_tenant_id:tenant.id,...query});
    let model=null, busy=false, day='';
    root.innerHTML=`<div class="d-page-heading"><h1>排班管理</h1><p>工作时间决定人工外呼何时可分配；坐席只需在当天有有效排班。</p></div>
      <p data-roster-status role="status"></p><div data-roster-view></div>`;
    const $=s=>root.querySelector(s);
    const msg=text=>$('[data-roster-status]').textContent=text;
    const render=()=>{
      const parts=model.work_hours||[];
      const rows=model.items.map(a=>{
        const shift=a.days[day]||'';
        const options=['','休息',...Object.keys(model.shifts)].map(k=>'<option value="'+e(k)+'"'+(k===shift?' selected':'')+'>'+e(k||'未排班')+'</option>').join('');
        return `<tr data-roster-agent="${e(a.agent_id)}"><td>${e(a.name)}</td><td>${e(a.cno||'—')}</td><td>
          <select class="form-select" data-roster-shift aria-label="${e(a.name)}的班次" ${day<model.today?'disabled':''}>${options}</select></td>
          <td><button type="button" class="btn" data-roster-save ${day<model.today?'disabled':''}>保存排班</button></td></tr>`;
      }).join('');
      $('[data-roster-view]').innerHTML=`<section class="scene-card"><h2>工作时间（北京时间）</h2>
      <form class="filter-bar" data-roster-hours><label>开始时间 <input name="start" aria-label="开始时间" type="time" required value="${e(parts[0]||'')}"></label>
      <label>结束时间 <input name="end" aria-label="结束时间" type="time" required value="${e(parts[1]||'')}"></label>
      <button class="btn btn-primary">保存工作时间</button></form></section>
      <section class="scene-card"><h2>坐席排班</h2>
      <label>排班日期 <input type="date" value="${e(day)}" data-roster-date></label>
      <div class="scene-table-wrap"><table class="platform-table"><thead><tr><th>坐席</th><th>工号</th><th>班次</th><th>操作</th></tr></thead>
      <tbody>${rows||'<tr><td colspan="4">本租户没有坐席。</td></tr>'}</tbody></table></div>
      <p>${e(Object.entries(model.shifts).map(([name,time])=>name+' '+time.join('–')).join('，'))}</p></section>`;
    };
    async function run(work) {
      if(busy||!current())return;
      busy=true;msg('正在读取业务库…');
      try{await work();}
      catch(err){if(current())msg(err.message||'排班操作失败。');}
      finally{busy=false;}
    }
    async function load(target,done='') {
      const result=await auth.request(path('',target?{month:target.slice(0,7)}:{}));
      if(!current())return;
      model=result;day=target||result.today;render();msg(done);
    }
    root.addEventListener('change',event=>{
      if(event.target.matches('[data-roster-date]')&&event.target.value)void run(()=>load(event.target.value));
    });
    root.addEventListener('submit',event=>{
      if(!event.target.matches('[data-roster-hours]'))return;
      event.preventDefault();
      const {start,end}=event.target.elements;
      void run(async()=>{
        await auth.request(path('/shifts'),{work_hours:[start.value,end.value]},'PUT');
        await load(day,'工作时间已保存。');
      });
    });
    root.addEventListener('click',event=>{
      const btn=event.target.closest('[data-roster-save]');
      if(!btn||btn.disabled)return;
      const row=btn.closest('[data-roster-agent]');
      void run(async()=>{
        await auth.request(path('/assign'),{agent_id:row.dataset.rosterAgent,date:day,shift:row.querySelector('select').value},'PUT');
        await load(day,'排班已保存。');
      });
    });
    void run(()=>load());
  }
  window.DCurrentSchedule={install};
})();
