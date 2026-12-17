/** PAGE-11201 / PAGE-11202 — platform brand records and tenant association. */
(function () {
  'use strict';
  const ui = PlatformUI, e = ui.escape, S = BrandLeadStore;
  let keyword = '', formContext;
  const contextKey = () => JSON.stringify(AppState.get());
  const admin = () => S.context().valid && AppState.isSuper();
  const brandLabel = id => {const b=S.brand(id);return b ? b.name+' · '+b.brandId : '未关联';};
  function bindingCell(id) {const b=S.binding(id);return '<div class="table-main">'+e(!b.known?'关联待核':brandLabel(b.brandId))+'</div><small>'+e(b.brandId?(b.kind==='HQ'?'总部':'门店 · 编码 '+(b.storeCode||'待登记')):'尚未关联品牌')+'</small>';}
  function form(title,body,action,readOnly) {
    ui.openLayer('brand-editor','<div class="layer-header"><h2>'+e(title)+'</h2></div><div class="layer-body brand-form">'+body+'<p id="brandFormStatus" role="status"></p></div><div class="layer-footer"><button class="btn" onclick="PlatformUI.closeLayer(\'brand-editor\')">'+(readOnly?'关闭':'取消')+'</button>'+(readOnly?'':'<button id="brandSubmit" class="btn btn-primary" onclick="window.Pages[\'brand-archives\'].'+action+'()">确认保存</button>')+'</div>','brand-dialog');
  }
  const outcome = () => '<details class="brand-simulation"><summary>模拟场景控制</summary><label>本次保存响应<select id="brandOutcome"><option value="ok">成功</option><option value="fail">失败</option><option value="unknown">结果待核</option></select></label><p>仅改变本地模拟响应，不代表已接通正式服务。</p></details>';
  function render() {
    if (!admin()) return ui.empty('当前无品牌档案维护资格');
    try { const rows=S.fresh().brands.filter(b=>(b.name+' '+b.brandId).toLowerCase().includes(keyword.toLowerCase()));
      return '<section class="platform-page brand-page" data-feature="FUNC-11201 FUNC-11202" data-page="PAGE-11201">'+ui.pageHeader('品牌档案','登记接入品牌，按稳定标识关联总部和独立门店租户。')+'<div class="filter-panel"><label class="field"><span>品牌名称 / 标识</span><input id="brandKeyword" value="'+e(keyword)+'" placeholder="请输入品牌名称或标识"></label><button class="btn btn-primary" onclick="window.Pages[\'brand-archives\'].query()">查询</button></div><div class="brand-card">'+ui.toolbar('<button class="btn btn-primary" onclick="window.Pages[\'brand-archives\'].open()">+ 登记品牌</button>','<span>'+rows.length+' 个品牌</span>')+ui.table([{key:'name',label:'品牌名称'},{key:'brandId',label:'品牌标识'},{key:'remark',label:'备注',render:v=>e(v||'—')},{key:'brandId',label:'操作',render:id=>'<button class="btn btn-link" onclick="window.Pages[\'brand-archives\'].open(\''+e(id)+'\')">修改资料</button>'}],rows,{emptyText:keyword?'无符合条件品牌':'暂无品牌档案'})+'</div></section>';
    } catch(err) { return ui.empty('品牌资料加载失败',err.message); }
  }
  function open(id) {
    if(!admin()) return showToast('仅超级管理员可维护品牌档案','warning');
    let b;try{S.fresh();b=id?S.brand(id):{name:'',remark:'',brandId:''};}catch(err){return showToast('品牌档案读取失败：'+err.message,'error');} if(!b)return showToast('档案已不存在','warning');
    formContext={id,key:contextKey()};
    form(id?'修改品牌资料':'登记品牌','<label>品牌标识<input value="'+e(b.brandId||'保存时由系统生成')+'" readonly></label><label>品牌名称 <span class="required">*</span><input id="brandName" value="'+e(b.name)+'" placeholder="请输入品牌名称"></label><label>备注<textarea id="brandRemark">'+e(b.remark)+'</textarea></label><p class="brand-note">名称允许相同，使用品牌标识区分；修改名称不会改变已有租户关联。</p>'+outcome(),'save');
  }
  function submit(action) {
    const status=document.getElementById('brandFormStatus'), button=document.getElementById('brandSubmit');
    if(!formContext||!status||!button||button.disabled)return;
    const ctx=formContext,layer=document.getElementById('brand-editor');
    if(formContext.key!==contextKey()) {status.textContent='工作范围已变化，请重新打开表单';return;}
    button.disabled=true;status.textContent='提交中，正在复核本次条件与保存结果…';
    setTimeout(()=>{ try {if(formContext!==ctx||!layer.isConnected)return;if(ctx.key!==contextKey())throw Error('工作范围已变化，请重新发起');action();ui.closeLayer('brand-editor');formContext=null;navigateTo(AppState.get().currentPage);showToast('已明确保存成功','success');}catch(err){status.textContent=err.message;status.className='brand-error';button.disabled=false;}},220);
  }
  function save() {const id=formContext?.id,name=document.getElementById('brandName').value,remark=document.getElementById('brandRemark').value,result=document.getElementById('brandOutcome').value;submit(()=>S.saveBrand(id,name,remark,result));}
  function openBinding(id) {
    const t=CloudCallRuntime.tenant(id), a=S.context();
    if(!t||!a.valid||!(S.managementAllowed(id)||a.roleCode==='ADMIN'&&a.tenantId===id)) return showToast('当前范围无权查看租户关联','warning');
    let b;try{S.fresh();b=S.binding(id);}catch(err){return showToast('租户品牌关联读取失败：'+err.message,'error');}const locked=!!(b.brandId&&b.hasLeads), readonly=!admin()||!b.known;formContext={id,key:contextKey(),bindingToken:S.bindingToken(id)};
    const disabled=locked||readonly?' disabled':'';
    form(!b.known?'租户品牌关联待核':readonly?'租户品牌关联':'维护租户品牌关联','<div class="brand-note"><strong>'+e(t.name)+'</strong><br>'+e(id)+'</div><label>当前所属品牌<input readonly value="'+e(!b.known?'范围待核':brandLabel(b.brandId))+'"></label><label>本次所属品牌<select id="bindingBrand"'+disabled+'><option value="">请选择品牌</option>'+S.load().brands.map(x=>'<option value="'+e(x.brandId)+'"'+(x.brandId===b.brandId?' selected':'')+'>'+e(x.name+' · '+x.brandId)+'</option>').join('')+'</select></label><label>总部 / 门店身份<select id="bindingKind"'+disabled+'><option value="HQ"'+(b.kind==='HQ'?' selected':'')+'>总部</option><option value="STORE"'+(b.kind==='STORE'?' selected':'')+'>门店</option></select></label><label>门店业务编码<input id="bindingStoreCode" value="'+e(b.storeCode||'')+'" maxlength="80"'+(readonly?' readonly':'')+' placeholder="门店填写，可保留前导0"></label><p class="brand-note">仅门店使用，品牌内唯一；总部自动忽略。已有品牌和身份锁定仍可补齐或维护编码。编码未登记时，有意向门店的线索将提示匹配待处理。</p><div class="brand-note">'+e(S.bindingReason(id))+'</div>'+(!readonly?outcome():''),'saveBinding',readonly);
  }
  function saveBinding() {const id=formContext?.id,brand=document.getElementById('bindingBrand').value,kind=document.getElementById('bindingKind').value,result=document.getElementById('brandOutcome').value,code=document.getElementById('bindingStoreCode').value,token=formContext.bindingToken;submit(()=>S.saveBinding(id,brand,kind,result,code,token));}
  window.Pages=window.Pages||{};window.Pages['brand-archives']={render,open,save,openBinding,saveBinding,bindingCell,query(){keyword=document.getElementById('brandKeyword').value.trim();navigateTo('brand-archives');}};
})();
