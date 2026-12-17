(function(){
  'use strict';
  const T=window.Trial={actions:{},page:'dictionary',toastTimer:null};
  T.h=function(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));};
  T.tag=function(text,kind){return '<span class="tag '+T.h(kind||'')+'">'+T.h(text)+'</span>';};
  T.button=function(label,action,extra){return '<button type="button" class="btn" data-action="'+T.h(action)+'" '+(extra||'')+'>'+T.h(label)+'</button>';};
  T.toast=function(message,kind){const n=document.getElementById('toast');n.textContent=message;n.className='toast show '+(kind||'');clearTimeout(T.toastTimer);T.toastTimer=setTimeout(()=>n.className='toast',4500);};
  T.report=function(result){if(result)T.toast(result.message,result.ok?'':'warn');return result;};
  T.openDialog=function(title,body,footer){document.getElementById('dialog-title').textContent=title;document.getElementById('dialog-body').innerHTML=body;document.getElementById('dialog-footer').innerHTML=footer||T.button('取消','closeDialog');const d=document.getElementById('trial-dialog');if(!d.open)d.showModal();};
  T.closeDialog=function(){document.getElementById('trial-dialog').close();};
  T.openDrawer=function(title,body){document.getElementById('drawer-title').textContent=title;document.getElementById('drawer-body').innerHTML=body;const d=document.getElementById('trial-drawer');if(!d.open)d.showModal();};
  T.closeDrawer=function(){document.getElementById('trial-drawer').close();};
  T.actions.closeDialog=T.closeDialog;T.actions.closeDrawer=T.closeDrawer;
  const dispatch=function(e){const n=e.target.closest('[data-action]');if(!n)return;const event=n.getAttribute('data-event')||(n.tagName==='FORM'?'submit':(['INPUT','SELECT','TEXTAREA'].includes(n.tagName)?'change':'click'));if(event!==e.type)return;if(e.type==='submit')e.preventDefault();const action=T.actions[n.dataset.action];if(!action)return;try{const result=action(n,e);if(result&&typeof result.catch==='function')result.catch(err=>{console.error(err);T.toast('操作未完成，请重试','error');});}catch(err){console.error(err);T.toast('操作未完成，请重试','error');}};
  ['click','change','input','submit'].forEach(event=>document.addEventListener(event,dispatch));
})();
