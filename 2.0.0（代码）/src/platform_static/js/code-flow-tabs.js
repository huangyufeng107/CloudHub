(() => {
  'use strict';
  const tabs=['code-system-tab','code-flow-tab'].map(id=>document.getElementById(id));
  const flow=document.getElementById('lead-flow');
  const app=['workspace','dialog-root','toast-root'].map(id=>document.getElementById(id));
  function show(index){
    const opening=index===1;
    if(!opening){const dialog=document.getElementById('lf-interface-dialog');if(dialog.open)dialog.close();}
    document.body.dataset.reviewView=opening?'flow':'system';
    flow.hidden=!opening;
    app.forEach(layer=>{layer.inert=opening;});
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  }
  tabs.forEach((tab,index)=>{
    tab.onclick=()=>show(index);
    tab.onkeydown=event=>{
      const next={ArrowLeft:1-index,ArrowRight:1-index,Home:0,End:1}[event.key];
      if(next===undefined)return;
      event.preventDefault();show(next);tabs[next].focus();
    };
  });
  if(new URLSearchParams(location.search).get('view')==='flow')show(1);
})();
