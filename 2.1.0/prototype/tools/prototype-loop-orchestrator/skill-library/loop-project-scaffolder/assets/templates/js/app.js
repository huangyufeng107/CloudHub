(function () {
  'use strict';

  window.Pages = window.Pages || {};

  /* Workbench 是「渲染 + 绑定」两步：renderMobileShell / renderAdminShell 只产出 HTML，
     规则卡片的点选、复制图标、划词浮条都在 init + bindStage 时才挂事件。
     这里统一接管一次，页面无需各自调用；没有配置或没有 Workbench 时静默跳过。 */

  function hasWorkbench() {
    return typeof window !== 'undefined' && window.Workbench && window.Workbench !== null;
  }

  function initWorkbench() {
    if (!hasWorkbench() || !window.__WORKBENCH_CONFIG__) return;
    if (typeof window.Workbench.init !== 'function') return;
    try { window.Workbench.init(window.__WORKBENCH_CONFIG__); }
    catch (err) { console.warn('workbench init failed:', err); }
  }

  /* 每次渲染都会替换 #app 的子节点；用「首个子节点」做去重标记，
     避免 init 与 navigateTo 各绑一次导致复制/点选执行两遍。 */
  function bindStageOnce() {
    if (!hasWorkbench() || typeof window.Workbench.bindStage !== 'function') return;
    var app = document.getElementById('app');
    var marker = app && app.firstElementChild;
    if (!marker || marker.__stageBound) return;
    marker.__stageBound = true;
    try { window.Workbench.bindStage(); }
    catch (err) { console.warn('workbench bindStage failed:', err); }
  }

  function hookNavigation() {
    if (typeof window.navigateTo !== 'function') return false;
    if (window.__stageBindingHooked) return true;
    var original = window.navigateTo;
    window.navigateTo = function patchedNavigateTo() {
      var result = original.apply(this, arguments);
      bindStageOnce();
      return result;
    };
    window.__stageBindingHooked = true;
    return true;
  }

  function boot() {
    if (!hookNavigation()) {
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        if (hookNavigation() || tries > 40) clearInterval(timer);
      }, 25);
    }
    initWorkbench();

    var target = '';
    try { target = new URLSearchParams(window.location.search).get('page') || ''; }
    catch (err) { target = ''; }
    if (!target || !window.Pages[target]) {
      target = window.Pages.index ? 'index' : (Object.keys(window.Pages)[0] || '');
    }
    if (target && typeof window.navigateTo === 'function') window.navigateTo(target);
    bindStageOnce();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
