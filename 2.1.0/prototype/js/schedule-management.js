(() => {
  'use strict';
  const page = 'PAGE-21001';
  const defaults = {早班:['09:00','18:00'],中班:['12:00','21:00'],晚班:['14:00','23:00']};
  const workingShifts = Object.keys(defaults);
  const restId = '休息';
  const maxImportBytes = 2 * 1024 * 1024;
  const newShiftId = () => 'shift-'+Array.from(crypto.getRandomValues(new Uint8Array(16)), v=>v.toString(16).padStart(2,'0')).join('');
  const nameKey = value => String(value ?? '').trim().normalize('NFKC').toLowerCase();
  const validTime = value => typeof value==='string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
  const validHours = range => Array.isArray(range) && range.length===2 &&
    range.every(validTime) && range[0]<range[1];
  const legacyCatalog = (state,date) => {
    const history=state?.shiftHistory || [];
    const version=date<state?.today ? history.findLast(item=>item.effectiveOn<=date) || history[0] : null;
    const hours=version?.hours || state?.shiftHours;
    return workingShifts.map((id,index)=>({id,name:id,
      hours:[...(validHours(hours?.[id])?hours[id]:defaults[id])],breakTime:null,color:index}));
  };
  function catalogAt(state,date=state?.today) {
    const history=state?.shiftCatalogHistory || [];
    return history.findLast(v=>v.effectiveOn<=date)?.rows || legacyCatalog(state,date);
  }
  function resolveShift(state,id,date) {
    return catalogAt(state,date).find(item=>item.id===id) || null;
  }
  function shiftName(state,id,date) {
    return id===restId ? restId : id ? resolveShift(state,id,date)?.name || '班次待核对' : '未配置';
  }
  function shiftHours(state,id,date) {
    return resolveShift(state,id,date)?.hours || null;
  }
  function shiftBreak(state,id,date) {
    return resolveShift(state,id,date)?.breakTime || null;
  }
  function references(state,id) {
    return Object.values(state.schedules || {}).some(days=>Object.values(days || {}).includes(id));
  }
  window.DReview21Schedule={shiftHours,shiftName,shiftBreak};
  const views = new Map();
  const e = value => DUI.esc(value);
  const pad = value => String(value).padStart(2,'0');
  const validMonth = month => /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
  const daysOf = month => {
    const [year,number] = month.split('-').map(Number);
    return Array.from({length:new Date(Date.UTC(year,number,0)).getUTCDate()},(_,i)=>month+'-'+pad(i+1));
  };
  const actor = () => DSession.context();
  const actorKey = () => actor()?.account?.id+'|'+actor()?.scope?.id;
  const canEdit = state => state.role==='admin' && DReview21.allowedScope(actor()) && DReview21.isAdmin(actor()) && actor()?.scope?.id===state.tenant && DApp.currentPage()===page;
  const seatsOf = state => state.seats.filter(s=>s.tenant===state.tenant && (state.role==='admin' || s.id===state.seatId));
  const shiftOf = (state,seat,date) => state.schedules?.[seat.id]?.[date] || '';
  function shiftLabel(state,shift,date) {
    const hours=shiftHours(state,shift,date);
    const pause=shiftBreak(state,shift,date);
    return shiftName(state,shift,date)+(hours?'（'+hours.join('-')+'）':'')+(pause?' · 休息 '+pause.join('-'):'');
  }

  function viewFor(state) {
    const key=actorKey();
    if (!views.has(key)) views.set(key,{month:state.today.slice(0,7),keyword:'',page:1,size:20,scroll:0});
    return views.get(key);
  }

  function applyShifts(state, changes) {
    for (const {seat,date,shift} of changes) {
      const previous=shiftOf(state,seat,date);
      if (previous===shift) continue;
      state.schedules ||= {};
      (state.schedules[seat.id] ||= {})[date]=shift;
      (state.changes ||= []).unshift({area:'排班',seatId:seat.id,tenant:state.tenant,date:state.today,detail:date+'：'+shiftName(state,previous,date)+' → '+shiftName(state,shift,date)});
    }
  }

  function scheduleTable(state, view) {
    const dates=daysOf(view.month), keyword=view.keyword.toLowerCase();
    const seats=seatsOf(state).filter(s=>[s.account,s.name,s.employeeNo].some(x=>String(x||'').toLowerCase().includes(keyword)));
    const total=Math.max(1,Math.ceil(seats.length/view.size));
    view.page=Math.min(view.page,total);
    const offset=(view.page-1)*view.size;
    const header=dates.map(d=>'<th scope="col" class="'+(d===state.today?'is-today':'')+'">'+Number(d.slice(8))+(d===state.today?'<small>今</small>':'')+'</th>').join('');
    const rows=seats.slice(offset,offset+view.size).map((seat,index)=>{
      const cells=dates.map(date=>{
        const shift=shiftOf(state,seat,date);
        const label=seat.name+' · '+date+' · '+shiftLabel(state,shift,date);
        const definition=resolveShift(state,shift,date);
        const style='schedule-shift shift-'+(definition?.color ?? (shift===restId?3:-1));
        const text=shift?e(shiftName(state,shift,date)):'—';
        const editable=canEdit(state)&&date>=state.today;
        return '<td class="'+(date===state.today?'is-today':'')+'">'+(editable
          ? '<button class="'+style+'" type="button" data-shift-seat="'+e(seat.id)+'" data-shift-date="'+date+'" title="'+e(label+'，点击切换班次')+'" aria-label="'+e(label+'，点击切换班次')+'">'+text+'</button>'
          : '<span class="'+style+'" data-shift-read-date="'+date+'" title="'+e(label)+'" aria-label="'+e(label)+'">'+text+'</span>')+'</td>';
      }).join('');
      return '<tr><td>'+ (offset+index+1) +'</td><td>'+e(seat.account||seat.employeeNo||'—')+'</td><td>'+e(seat.name)+'</td><td>'+e(seat.performanceScore??'—')+'</td><td>'+Number(view.month.slice(5))+'月</td>'+cells+'</tr>';
    }).join('');
    return '<section class="table-card schedule-card"><header class="schedule-toolbar schedule-table-heading"><div><h2>月度排班表</h2><p>共 '+seats.length+' 位坐席</p></div><span class="schedule-muted">横向滚动查看整月'+(canEdit(state)?' · 点击班次切换':'')+'</span></header>'+
      '<div class="table-scroll schedule-scroll" tabindex="0" aria-label="月度排班表，可横向滚动"><table class="platform-table schedule-grid"><thead><tr><th scope="col">序号</th><th scope="col">坐席账号</th><th scope="col">姓名</th><th scope="col">业绩评分</th><th scope="col">值班月份</th>' +header+'</tr></thead><tbody>'+
      (rows||'<tr><td colspan="'+(5+dates.length)+'"><div class="d-page-empty">没有符合条件的坐席</div></td></tr>')+
      '</tbody></table></div><div class="schedule-pagination" aria-label="排班列表分页"><span>第 '+view.page+' / '+total+' 页</span><label>每页 <select aria-label="每页显示条数" data-page-size>'+
      [5,10,20,50].map(n=>'<option value="'+n+'"'+(n===view.size?' selected':'')+'>'+n+'</option>').join('')+
      '</select> 条</label><select aria-label="选择页码" data-page-select>'+
      Array.from({length:total},(_,index)=>'<option value="'+(index+1)+'"'+(index+1===view.page?' selected':'')+'>第 '+(index+1)+' 页</option>').join('')+
      '</select><button type="button" class="btn" data-page-step="-1" '+(view.page===1?'disabled':'')+'>上一页</button><button type="button" class="btn" data-page-step="1" '+(view.page===total?'disabled':'')+'>下一页</button></div></section>';
  }

  function calendar(state,view) {
    const editable=canEdit(state);
    const hours=window.DSkynetSeatAssignment.workHours(state);
    const hoursText=hours ? hours.join('–') : '待核对';
    return '<form class="table-card schedule-filter" data-schedule-filter><h2>筛选查询</h2><div class="schedule-filter-row">'+
      '<div class="schedule-filter-fields"><label class="field"><span>值班月份</span><input name="month" type="month" value="'+e(view.month)+'" required></label>'+
      (state.role==='admin'?'<label class="field"><span>坐席账号或姓名</span><input name="keyword" value="'+e(view.keyword)+'" placeholder="输入账号或姓名"></label>':'')+
      '<button type="submit" class="btn btn-primary">查询</button><button type="button" class="btn" data-schedule-reset>重置</button></div>'+
      '<div class="schedule-buttons">'+(editable?'<button type="button" class="btn" data-schedule-work-hours title="北京时间 '+e(hoursText)+'">工作时间配置 · '+e(hoursText)+'</button>':'')+
      '<button type="button" class="btn" data-schedule-shifts>'+(editable?'班次管理':'班次说明')+'</button>'+
      (editable?'<button type="button" class="btn" data-schedule-import>导入排班</button>':'')+
      '<button type="button" class="btn" data-schedule-export>导出排班</button></div></div></form>'+
      '<div class="table-card schedule-legend"><span>图例：</span>'+[...catalogAt(state),{id:restId,color:3}].map(({id,color})=>
        '<span class="schedule-legend-item"><i class="shift-'+color+'" aria-hidden="true"></i>'+e(shiftLabel(state,id))+'</span>'
      ).join('')+'<span class="schedule-muted">'+(editable?'点击今天及之后的日期切换班次':'仅展示本人排班')+' · 历史日期显示当日时段</span></div>'+
      scheduleTable(state,view);
  }

  function showWorkHours(state,ui) {
    if (!canEdit(state)) return;
    const identity=actorKey();
    const settings=window.DSkynetSeatAssignment;
    const current=settings.workHours(state);
    const [start,end]=current || settings.workHours();
    const modal=DUI.dialog('工作时间配置',`<form class="schedule-shift-form" novalidate>
      <p class="schedule-shift-note">按北京时间每天生效，包含开始及结束分钟。自动分配和管理员指派人工外呼任务都使用此工作时间。进入工作时间后，从当天已排班的坐席中分配。时段外的任务保留在待分配列表，可在工作时间内指派。</p>
      ${current?'':'<p class="schedule-shift-note">原配置无法读取，已带入默认时间，请核对后保存。</p>'}
      <div class="schedule-shift-edit schedule-work-hours-edit">
        <label class="field"><span>开始时间</span><input type="time" name="workStart" value="${e(start)}" required></label>
        <span class="schedule-shift-separator" aria-hidden="true">至</span>
        <label class="field"><span>结束时间</span><input type="time" name="workEnd" value="${e(end)}" required></label>
      </div>
      <p class="form-error" role="alert" hidden></p></form>`,[
      {label:'取消',run:close=>close()},{label:'保存',primary:true,run:save}
    ],{stack:true,dismissible:true});
    modal.element.querySelector('.d-dialog').classList.add('schedule-shift-dialog');
    const form=modal.element.querySelector('form'), error=form.querySelector('.form-error');
    form.onsubmit=event=>{event.preventDefault();modal.buttons[1].click();};
    form.oninput=()=>{error.hidden=true;error.textContent='';};
    function fail(message) {
      error.textContent=message;error.hidden=false;
    }
    function save(close) {
      if(identity!==actorKey()||!canEdit(state)) return fail('当前使用范围已变化，请重新打开工作时间配置。');
      const next=[form.elements.workStart.value,form.elements.workEnd.value];
      if(!settings.validWorkHours(next)) return fail('请填写同一天内的有效时间，结束须晚于开始。');
      if(!ui.save('工作时间已更新。',()=>{state.manualAssignmentWorkHours=next;})) {
        return fail(DReview21.saveFailure(state,'工作时间未保存，请刷新后重试。'));
      }
      close();
      document.querySelector('#review21-schedule-content [data-schedule-work-hours]')?.focus({preventScroll:true});
    }
  }

  function showShifts(state,ui) {
    const editable=canEdit(state), identity=actorKey();
    const draft=catalogAt(state).map(row=>({...row}));
    const removed=new Set();
    let nextDraft=0;
    const modal=DUI.dialog(editable?'班次管理':'班次说明',`<form class="schedule-shift-form" novalidate>
      <p class="schedule-shift-note">班次可在不同日期重复选用。时间按北京时间，休息时间可不填。保存后不会自动给坐席排班。</p>
      <div class="schedule-catalog-scroll"><table class="schedule-catalog">
        <thead><tr><th>班次名称</th><th>班次时间</th><th>休息时间</th>${editable?'<th>操作</th>':''}</tr></thead>
        <tbody data-shift-catalog></tbody></table></div>
      ${editable?'<button type="button" class="btn schedule-add-shift" data-add-shift>＋ 添加班次</button>':''}
      <p class="form-error" role="alert" hidden></p></form>`,[
      {label:editable?'取消':'关闭',run:close=>close()},
      ...(editable?[{label:'保存',primary:true,run:save}]:[])
    ],{stack:true,dismissible:true});
    modal.element.querySelector('.d-dialog').classList.add('schedule-shift-dialog','schedule-catalog-dialog');
    const form=modal.element.querySelector('form'), error=form.querySelector('.form-error');
    const body=form.querySelector('[data-shift-catalog]');
    function fail(message) { error.textContent=message;error.hidden=false; }
    function clear() { error.hidden=true;error.textContent=''; }
    function render() {
      const field=(field,label,value,type='text')=>'<input type="'+type+'" data-edit-field="'+field+'" aria-label="'+label+'" value="'+e(value ?? '')+'"'+(field==='name'?' maxlength="40" placeholder="如 A 班"':'')+(editable?'':' readonly')+'>';
      const pair=(prefix,label,range)=>'<div class="schedule-time-pair">'+field(prefix+'Start',label+'开始时间',range?.[0],'time')+'<span aria-hidden="true">至</span>'+field(prefix+'End',label+'结束时间',range?.[1],'time')+'</div>';
      body.innerHTML=draft.map(row=>'<tr data-shift-row="'+e(row.id)+'"><td>'+field('name','班次名称',row.name)+'</td><td>'+pair('shift','班次',row.hours)+'</td><td>'+pair('break','休息',row.breakTime)+'</td>'+
        (editable?'<td><button type="button" class="schedule-text-button" data-remove-shift'+(references(state,row.id)?' aria-disabled="true" title="已有排班引用"':'')+'>删除</button></td>':'')+'</tr>').join('')||
        '<tr><td colspan="'+(editable?4:3)+'">暂无工作班次</td></tr>';
    }
    function capture() {
      for (const row of body.querySelectorAll('[data-shift-row]')) {
        const item=draft.find(x=>x.id===row.dataset.shiftRow);
        const get=key=>row.querySelector('[data-edit-field="'+key+'"]').value;
        item.name=get('name');
        item.hours=[get('shiftStart'),get('shiftEnd')];
        const pause=[get('breakStart'),get('breakEnd')];
        item.breakTime=pause.some(Boolean)?pause:null;
      }
    }
    render();
    form.oninput=clear;
    form.onsubmit=event=>{event.preventDefault();modal.buttons[1]?.click();};
    form.querySelector('[data-add-shift]')?.addEventListener('click',()=>{
      capture();clear();
      draft.push({id:'draft-'+(++nextDraft),name:'',hours:[],breakTime:null,color:4});
      render();body.lastElementChild?.querySelector('input')?.focus();
    });
    body.onclick=event=>{
      const remove=event.target.closest('[data-remove-shift]');
      if(!editable || !remove)return;
      const id=remove.closest('[data-shift-row]').dataset.shiftRow;
      if(references(state,id))return fail('这个班次已有排班引用，不能删除。');
      capture();clear();
      if(!id.startsWith('draft-')) removed.add(id);
      draft.splice(draft.findIndex(item=>item.id===id),1);render();
    };

    function save(close) {
      if (identity!==actorKey() || !canEdit(state))return fail('当前使用范围已变化，请重新打开班次管理。');
      if ([...removed].some(id=>references(state,id)))return fail('有班次已被排班引用，不能删除。');
      capture();clear();
      const seen=new Set([nameKey(restId),nameKey('未配置')]);
      const saved=[];
      for (const [index,item] of draft.entries()) {
        const name=item.name.trim(), key=nameKey(name), prefix='第 '+(index+1)+' 行：';
        if (!name || name.length>40 || /[\u0000-\u001f\u007f]/.test(name)) return fail(prefix+'请填写 1 至 40 个字符的班次名称。');
        if (seen.has(key))return fail(prefix+'班次名称重复或是保留名称。');
        // Keep legacy fixed names from pointing at a different saved shift after a rename.
        if(workingShifts.some(id=>nameKey(id)===key && id!==item.id))return fail(prefix+'这个名称保留给原有班次。');
        if (!validHours(item.hours))return fail(prefix+'请填写同一天内的有效班次时间，结束须晚于开始。');
        if(item.breakTime&&(!validHours(item.breakTime)||item.breakTime[0]<item.hours[0]||item.breakTime[1]>item.hours[1]))
          return fail(prefix+'休息起止须成对，且休息时间须在班次时间内。');
        seen.add(key);
        saved.push({...item,name,id:item.id.startsWith('draft-')?newShiftId():item.id});
      }
      if(JSON.stringify(saved)===JSON.stringify(catalogAt(state)))return close();
      if(!ui.save('班次配置已保存。',()=>{
        const history=state.shiftCatalogHistory ||= [];
        const version={effectiveOn:state.today,rows:saved};
        if(history.at(-1)?.effectiveOn===state.today)history[history.length-1]=version;
        else history.push(version);
      }))return fail(DReview21.saveFailure(state,'班次未保存，请重试。'));
      close();
      document.querySelector('#review21-schedule-content [data-schedule-shifts]')?.focus({preventScroll:true});
    }
  }

  function chooseSchedule(state,ui,seat,date) {
    const identity=actorKey(), previous=shiftOf(state,seat,date);
    const choices=[...catalogAt(state,date),{id:restId,name:restId}];
    const modal=DUI.dialog('选择日期班次',`<form class="schedule-shift-form">
      <p class="schedule-shift-note">${e(seat.name)} · ${e(date)}</p>
      <label class="field"><span>班次</span><select name="shift"><option value="">请选择</option>${choices.map(row=>
        '<option value="'+e(row.id)+'"'+(previous===row.id?' selected':'')+'>'+e(shiftLabel(state,row.id,date))+'</option>').join('')}</select></label>
      <p class="form-error" role="alert" hidden></p></form>`,[
      {label:'取消',run:close=>close()},{label:'保存',primary:true,run:save}
    ],{stack:true,dismissible:true});
    const form=modal.element.querySelector('form'), error=form.querySelector('.form-error');
    form.onsubmit=event=>{event.preventDefault();modal.buttons[1].click();};
    function save(close) {
      const shift=form.elements.shift.value;
      const fail=message=>{error.textContent=message;error.hidden=false;};
      if(identity!==actorKey()||!canEdit(state)||date<state.today)return fail('当前使用范围或可编辑日期已变化，请重新打开。');
      if(shift!==restId&&!resolveShift(state,shift,date))return fail('请选择一个可用班次。');
      if(shift===previous)return close();
      if(!ui.save('已保存 '+seat.name+' · '+date+' · '+shiftName(state,shift,date)+'。',()=>applyShifts(state,[{seat,date,shift}])))
        return fail(DReview21.saveFailure(state,'排班未保存，请重试。'));
      close();
      [...document.querySelectorAll('[data-shift-date]')].find(next=>next.dataset.shiftSeat===seat.id&&next.dataset.shiftDate===date)?.focus({preventScroll:true});
    }
  }

  function exportSchedule(state,view) {
    const dates=daysOf(view.month);
    const heading='<tr><th>坐席账号</th><th>姓名</th>'+dates.map(d=>'<th>'+Number(d.slice(8))+'</th>').join('')+'</tr>';
    const rows=seatsOf(state).filter(s=>s.account).map(seat=>'<tr><td>'+e(seat.account)+'</td><td>'+e(seat.name)+'</td>'+
      dates.map(date=>{
        const id=shiftOf(state,seat,date), hours=shiftHours(state,id,date), pause=shiftBreak(state,id,date);
        return '<td>'+e(shiftName(state,id,date)+(hours?'（'+hours.join('-')+'）':'')+(pause?' · 休息 '+pause.join('-'):''))+'</td>';
      }).join('')+'</tr>').join('');
    if(!rows) return DUI.toast('当前没有可导出的已关联坐席。');
    const url=URL.createObjectURL(new Blob(['\ufeff<html><meta charset="utf-8"><body><table data-month="'+view.month+'">'+heading+rows+'</table></body></html>'],{type:'application/vnd.ms-excel;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='坐席排班_'+view.month+'.xls';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  async function scheduleFiles() {
    let files=()=>document.querySelector('iframe[data-native-module="cloud"]')?.contentWindow?.DImportFiles;
    if(!files())await DModuleHost.prepareIntegration();
    const utility=files();
    if(!utility)throw Error('文件服务暂不可用，请重新打开排班管理。');
    return utility;
  }

  async function readScheduleFile(file) {
    if(!file || !/\.(xlsx|xls)$/i.test(file.name)||file.size>maxImportBytes)
      throw Error('请选择不超过 2 MB 的 .xlsx 模板或原系统导出的 .xls。');
    if(/\.xlsx$/i.test(file.name))return await (await scheduleFiles()).readFile(file,{maxBytes:maxImportBytes});
    const source=document.createElement('template');
    source.innerHTML=await file.text();
    const table=source.content.querySelector('table');
    if(!table)throw Error('未识别原系统导出的排班表，请使用 .xlsx 模板。');
    return {rows:Array.from(table.rows,r=>Array.from(r.cells,c=>c.textContent.trim())),
      month:table.dataset.month || /\d{4}-\d{2}/.exec(file.name)?.[0],format:'xls'};
  }

  const sheetAccountHeader = month => '坐席账号/'+month;
  const scoreHeader = '业绩评分（总分100）';
  const dayHeaders = dates => dates.map(date=>date.slice(8)+'日');
  const isReferenceSheet = head => /^坐席账号\/\d{4}-\d{2}$/.test(String(head?.[0]??'').trim());
  async function referenceTemplate(month,seats) {
    const dates=daysOf(month);
    const rows=[[sheetAccountHeader(month),scoreHeader,...dayHeaders(dates)],
      ...seats.map(seat=>[seat.account+'/'+seat.name,seat.performanceScore??'',...dates.map(()=> '')])];
    const root=document.querySelector('iframe[data-native-module="cloud"]')?.contentWindow;
    if(!root?.JSZip)throw Error('文件服务暂不可用，请重新打开排班管理。');
    const zip=new root.JSZip(), main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
    const xml=value=>String(value??'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
    const col=index=>index<26?String.fromCharCode(65+index):'A'+String.fromCharCode(65+index-26);
    zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
    zip.file('_rels/.rels','<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    zip.file('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="客服值班表" sheetId="1" r:id="rId1"/></sheets></workbook>');
    zip.file('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>');
    zip.file('xl/styles.xml','<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><name val="宋体"/></font><font><b/><sz val="11"/><name val="宋体"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFBFBFBF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="49" fontId="1" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
    const cells=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((value,j)=>'<c r="'+col(j)+(i+1)+'" s="'+(i?1:2)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>').join('')+'</row>').join('');
    zip.file('xl/worksheets/sheet1.xml','<worksheet xmlns="'+main+'"><dimension ref="A1:'+col(rows[0].length-1)+rows.length+'"/><sheetFormatPr defaultRowHeight="16"/><cols><col min="1" max="1" width="37" customWidth="1"/><col min="2" max="2" width="25" customWidth="1"/><col min="3" max="'+rows[0].length+'" width="5" customWidth="1"/></cols><sheetData>'+cells+'</sheetData></worksheet>');
    return {fileName:'坐席排班导入模板_'+month+'.xlsx',bytes:await zip.generateAsync({type:'uint8array',compression:'DEFLATE'}),mime:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
  }

  function classifySchedule(state,month,data,targetShift) {
    const dates=daysOf(month), clean=value=>String(value??'').trim();
    const [head,...rows]=data.rows;
    const reference=isReferenceSheet(head);
    const rowShift=!reference&&clean(head?.[2])==='班次';
    const usesY=reference||rowShift;
    const offset=rowShift?3:2;
    const datesExpected=reference?dayHeaders(dates):rowShift?dates:dates.map(d=>String(Number(d.slice(8))));
    const legacyMonth=data.month || /\d{4}-\d{2}/.exec(data.fileName || '')?.[0];
    if(reference?clean(head[0])!==sheetAccountHeader(month):!rowShift&&legacyMonth!==month)
      throw Error('文件月份与当前月份不一致。');
    if((reference?clean(head[1]).replace(/\s/g,'')!==scoreHeader:clean(head?.[0])!=='坐席账号'||clean(head?.[1])!=='姓名')||
       head.length!==offset+dates.length||
       datesExpected.some((date,index)=>date!==clean(head[index+offset])))
      throw Error('文件表头与所选 '+month+' 月份不一致，请重新下载模板。');
    const byAccount=new Map();
    for(const seat of seatsOf(state))if(seat.account){
      const key=clean(seat.account);
      byAccount.set(key,[...(byAccount.get(key)||[]),seat]);
    }
    const seen=new Set(), legacyAccounts=new Set(), changes=[];
    let skipped=0;
    function byName(text,date) {
      if(text===restId)return restId;
      const key=nameKey(text), options=catalogAt(state,date);
      if(!usesY&&workingShifts.includes(text)&&options.some(row=>row.id===text))return text;
      return options.find(row=>nameKey(row.name)===key)?.id;
    }
    rows.forEach((row,index)=>{
      const values=Array.from(row,clean);
      if(!values.some(Boolean))return;
      const combined=values[0]||'';
      const account=reference?clean(combined.split('/')[0]):combined;
      const label='第 '+(index+2)+' 行'+(account?'（'+account+'）':'');
      const matching=byAccount.get(account)||[];
      if(matching.length!==1)throw Error(label+'：坐席账号不存在或不在当前范围。');
      if(values.slice(head.length).some(Boolean))throw Error(label+'：超出模板的日期列。');
      if(!usesY && legacyAccounts.has(account))throw Error(label+'：旧版排班表不能有重复坐席行。');
      legacyAccounts.add(account);
      dates.forEach((date,i)=>{
        const value=values[i+offset]||'';
        if(!value||(!usesY&&value==='未配置'))return;
        if(date<state.today){skipped++;return;}
        const position=label+'，'+date+'：';
        if(usesY && value.toUpperCase()!=='Y')throw Error(position+'日期格只能填 Y 或留空。');
        const text=rowShift?values[2]:value.replace(/ · 休息 \d{2}:\d{2}-\d{2}:\d{2}$/,'').replace(/（\d{2}:\d{2}-\d{2}:\d{2}）$/,'');
        const shift=reference?(targetShift===restId||resolveShift(state,targetShift,date)?targetShift:''):byName(text,date);
        if(!shift)throw Error(reference?'请先选择本次导入使用的班次。':position+'班次不存在，请使用本租户当前班次名称。');
        const key=JSON.stringify([matching[0].id,date]);
        if(seen.has(key))throw Error(position+'同一坐席同一天只能标记一个班次。');
        seen.add(key);
        if(shiftOf(state,matching[0],date)!==shift)changes.push({seat:matching[0],date,shift});
      });
    });
    return {changes,skipped};
  }

  function importSchedule(state,view,ui) {
    const identity=actorKey(), month=view.month;
    const modal=DUI.dialog('客服值班表导入',`<div class="schedule-import-form">
      <ol>
        <li>排班表以月份为维度，且只能更新 <strong class="schedule-import-emphasis">当月当日(包括)之后</strong> 的排班数据；</li>
        <li>坐席账号若不在【坐席管理】列表中，导入失败；</li>
        <li>可先选择月份，再进入此界面 <button type="button" class="schedule-text-button" data-download-schedule>下载导入模板</button>，系统会根据月份生成日期表头，坐席账号为当前坐席组账号数据；</li>
        <li>请按模板导入，值班日期请填 <strong class="schedule-import-emphasis">Y</strong>，不值班留白即可。</li>
        <li>请在下方上传已维护的客服值班表，点击【导入】后，系统会直接更新值班数据。</li>
      </ol>
      <div class="schedule-file-row"><label class="btn schedule-file-button"><span aria-hidden="true">↑</span> 选择文件<input type="file" aria-label="选择文件" accept=".xlsx,.xls"></label><span data-schedule-file-name></span></div>
      <div data-import-target hidden><label class="field"><span>本次导入班次</span><select aria-label="本次导入班次"><option value="">请选择</option>${[...catalogAt(state),{id:restId,name:restId}].map(row=>'<option value="'+e(row.id)+'">'+e(row.name)+'</option>').join('')}</select></label><small>表格中的 Y 将统一排为此班次；不同班次可分开导入。留白不修改已有排班。</small></div>
      <p class="form-error" role="alert" hidden></p></div>`,[
      {label:'取消',run:close=>close()},{label:'导入',primary:true,run:upload}
    ],{stack:true,dismissible:true});
    modal.element.querySelector('.d-dialog').classList.add('schedule-shift-dialog','schedule-import-dialog');
    const error=modal.element.querySelector('.form-error');
    const input=modal.element.querySelector('input');
    const scope=()=>modal.element.isConnected && actorKey()===identity && canEdit(state) && view.month===month;
    const fail=message=>{error.textContent=message;error.hidden=!message;};
    const target=modal.element.querySelector('[data-import-target]');
    const select=target.querySelector('select');
    const fileName=modal.element.querySelector('[data-schedule-file-name]');
    let activeFile, pendingRead;
    function readSelected(file) {
      if(activeFile===file&&pendingRead)return pendingRead;
      activeFile=file;
      pendingRead=readScheduleFile(file);
      return pendingRead;
    }
    input.onchange=async ()=>{
      const chosen=input.files[0];
      target.hidden=true;select.value='';fail('');
      fileName.textContent=chosen?.name||'';
      if(!chosen)return;
      try {
        const data=await readSelected(chosen);
        if(scope()&&input.files[0]===chosen)target.hidden=!isReferenceSheet(data.rows[0]);
      } catch(err) { if(scope()&&input.files[0]===chosen)fail(err.message); }
    };
    select.onchange=()=>fail('');
    const download=modal.element.querySelector('[data-download-schedule]');
    download.onclick=async ()=>{
      download.disabled=true;fail('');
      try {
        const utility=await scheduleFiles();
        if(!scope())return;
        const seats=seatsOf(state).filter(seat=>seat.account);
        if(!seats.length)throw Error('当前没有可生成模板的已关联坐席。');
        const file=await referenceTemplate(month,seats);
        if(scope())utility.save(file);
      }catch(err){if(scope())fail(err.message);}
      finally{download.disabled=false;}
    };
    async function upload(close,button) {
      const file=input.files[0];button.disabled=true;input.disabled=true;fail('');
      try {
        const data=await readSelected(file);
        if(!scope())return;
        target.hidden=!isReferenceSheet(data.rows[0]);
        const {changes,skipped}=classifySchedule(state,month,data,select.value);
        const suffix=skipped?'历史日期 '+skipped+' 项未改动。':'';
        if(!changes.length){close();ui.toast('文件中没有需要更新的班次。'+suffix);return;}
        if(ui.save('已导入 '+changes.length+' 项班次安排。'+suffix,()=>applyShifts(state,changes)))close();
        else fail(DReview21.saveFailure(state,'未导入，请重新核对后再试。'));
      }catch(err){if(scope())fail(err.message);}
      finally{button.disabled=false;input.disabled=false;}
    }
  }

  window.reviewSections.schedule={
    title:'排班管理',
    render(state) { return calendar(state,viewFor(state)); },
    bind(state,ui) {
      const root=document.getElementById('review21-schedule-content'), view=viewFor(state);
      if(!root)return;
      const filter=root.querySelector('[data-schedule-filter]'), scroll=root.querySelector('.schedule-scroll');
      const apply=()=>{
        const month=filter.elements.month.value;
        if(!validMonth(month))return;
        view.month=month;view.keyword=filter.elements.keyword?.value.trim()||'';view.page=1;view.scroll=0;ui.go('schedule');
      };
      filter.addEventListener('submit',event=>{event.preventDefault();apply();});
      filter.elements.month.addEventListener('change',apply);
      filter.querySelector('[data-schedule-reset]').onclick=()=>{
        view.keyword='';view.page=1;view.scroll=0;ui.go('schedule');
      };
      scroll.scrollLeft=view.scroll;
      scroll.addEventListener('scroll',()=>{view.scroll=scroll.scrollLeft;});
      root.querySelectorAll('[data-page-step]').forEach(button=>button.onclick=()=>{
        view.page+=Number(button.dataset.pageStep);view.scroll=scroll.scrollLeft;ui.go('schedule');
      });
      root.querySelector('[data-page-select]').onchange=event=>{view.page=Number(event.target.value);ui.go('schedule');};
      root.querySelector('[data-page-size]').onchange=event=>{view.size=Number(event.target.value);view.page=1;ui.go('schedule');};
      root.querySelector('[data-schedule-export]').onclick=()=>exportSchedule(state,view);
      root.querySelector('[data-schedule-work-hours]')?.addEventListener('click',()=>showWorkHours(state,ui));
      root.querySelector('[data-schedule-shifts]')?.addEventListener('click',()=>showShifts(state,ui));
      const importer=root.querySelector('[data-schedule-import]');
      if(importer)importer.onclick=()=>{if(canEdit(state))importSchedule(state,view,ui);};
      scroll.onclick=event=>{
        const button=event.target.closest('[data-shift-date]');
        if(!button||!canEdit(state))return;
        const seat=seatsOf(state).find(row=>row.id===button.dataset.shiftSeat), date=button.dataset.shiftDate;
        if(!seat||date<state.today||!daysOf(view.month).includes(date))return;
        view.scroll=scroll.scrollLeft;
        chooseSchedule(state,ui,seat,date);
      };
    }
  };
})();
