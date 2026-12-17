(() => {
  'use strict';
  const data=window.DLeadFlowInterfaces;
  const panel=document.getElementById('lead-flow'), dialog=document.getElementById('lf-interface-dialog');
  if(!data||!panel||!dialog)return;
  const body=document.getElementById('lf-interface-body'), title=document.getElementById('lf-interface-title');
  const close=dialog.querySelector('[data-lf-close]');
  let opener=null;
  const node=(tag,text,css)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(css)el.className=css;return el;};
  function fieldGroup(label,values){
    const section=node('section',null,'lf-if-field');section.append(node('h4',label));
    if(!values?.length){section.append(node('p','本期未核定报文字段。'));return section;}
    const list=node('ul'); for(const value of values)list.append(node('li',value));section.append(list);return section;
  }
  function pair(a,values,b,other){
    const row=node('div',null,'lf-if-pair');row.append(fieldGroup(a,values),fieldGroup(b,other));return row;
  }
  function card(id){
    const api=data.interfaces[id], el=node('article',null,'lf-if-api'); if(!api)return el;
    el.append(node('h3',(id.startsWith('API-')?id+' · ':'')+api.name));
    el.append(node('p',[api.provider,api.status].filter(Boolean).join(' · '),'lf-if-status'));
    if(api.signature)el.append(node('code',api.signature,'lf-if-signature'));
    if(api.internal){
      el.append(node('p','这是需求索引中的内部办理项，不是独立 HTTP API。入参与出参详见上方本节点。'));
    } else {
      el.append(pair('文档入参／回调载荷',api.request,'文档出参／事件字段',api.response));
      if(api.businessIn?.length||api.businessOut?.length)
        el.append(pair('已定义的业务输入',api.businessIn,'已定义的业务输出',api.businessOut));
    }
    if(api.note)el.append(node('p',api.note,'lf-if-note'));
    if(api.url){const p=node('p');const a=node('a',api.basis);a.href=api.url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);el.append(p);}
    else el.append(node('p',api.basis,'lf-if-basis'));
    return el;
  }
  function open(control){
    const d=data.nodes[control.dataset.lfInterface];if(!d)return;
    opener=control;title.textContent=d.title;
    body.replaceChildren(node('p',d.actor+' · '+d.place,'lf-if-meta'),node('h3','本节点的逻辑输入和输出'),
      pair('入参',d.inputs,'出参',d.outputs),node('h3','关联接口'));
    if(d.apis.length)for(const id of d.apis)body.append(card(id));
    else body.append(node('p','没有独立 API。这一步是人员选择、查看或操作准备，未发生对外调用。','lf-if-note'));
    if(d.target){
      const jump=node('a','在详细泳道中查看','lf-if-jump');jump.href='#'+d.target;
      jump.onclick=()=>{const target=document.getElementById(d.target);if(target)target.open=true;dialog.close();};
      body.append(jump);
    }
    dialog.showModal();dialog.scrollTop=0;close.focus();
  }
  for(const svg of panel.querySelectorAll('svg:has([data-lf-interface])'))svg.setAttribute('role','group');
  for (const el of panel.querySelectorAll('[data-lf-interface]')){
    const d=data.nodes[el.dataset.lfInterface];if(!d)continue;
    el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-haspopup','dialog');
    el.setAttribute('aria-label',d.actor+'：'+d.title+'，查看接口和参数');
    el.addEventListener('click',()=>open(el));
    el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open(el);}});
  }
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{opener?.focus({preventScroll:true});opener=null;});
})();
