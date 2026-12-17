/* 可访问性运行时：跳转链接、弹层焦点管理、Esc 关闭、aria 补齐 */
(function () {
  'use strict';

  function ensureSkipLink() {
    if (document.querySelector('.c-skip-link')) return;
    var main = document.querySelector('main, #app, .app-main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    var link = document.createElement('a');
    link.className = 'c-skip-link';
    link.href = '#' + main.id;
    link.textContent = '跳到主内容';
    document.body.insertBefore(link, document.body.firstChild);
  }

  function markLandmarks() {
    var nav = document.querySelector('.app-sidebar, .sidebar, [data-nav]');
    if (nav && !nav.getAttribute('role')) nav.setAttribute('role', 'navigation');
    var main = document.querySelector('main, #app');
    if (main && !main.getAttribute('role')) main.setAttribute('role', 'main');
    var bars = document.querySelectorAll('.wb-topbar, .delivery-nav');
    Array.prototype.forEach.call(bars, function (bar) {
      if (!bar.getAttribute('role')) bar.setAttribute('role', 'banner');
    });
  }

  function iconButtonsNeedLabel() {
    var buttons = document.querySelectorAll('button');
    Array.prototype.forEach.call(buttons, function (btn) {
      if (btn.getAttribute('aria-label') || btn.getAttribute('title')) return;
      var text = (btn.textContent || '').trim();
      if (!text) btn.setAttribute('aria-label', '未命名操作');
    });
  }

  /* 抽屉/模态：Esc 关闭 + 焦点回到触发元素 */
  function bindDismiss() {
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var overlay = document.querySelector('.c-drawer-mask, .c-modal-mask');
      if (!overlay) return;
      overlay.dispatchEvent(new CustomEvent('c-dismiss', { bubbles: true }));
      document.body.classList.remove('c-scroll-locked');
      if (overlay.__opener && typeof overlay.__opener.focus === 'function') overlay.__opener.focus();
    });
  }

  window.A11y = { ensureSkipLink: ensureSkipLink, markLandmarks: markLandmarks };

  function boot() {
    try {
      ensureSkipLink();
      markLandmarks();
      iconButtonsNeedLabel();
      bindDismiss();
    } catch (err) {
      if (window.console) console.warn('a11y init failed', err);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
