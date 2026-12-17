(function () {
  'use strict';

  /* 统一提示：必须可见。
     只用 console.info 的桩会让“点了按钮没反应”变成无法排查的问题——
     用户看不到任何反馈，Agent 也拿不到证据。 */
  window.showToast = function (message) {
    var text = String(message === undefined || message === null ? '' : message);
    console.info(text);
    if (typeof document === 'undefined' || !document.body) return;
    var el = document.getElementById('app-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-toast';
      el.setAttribute('role', 'status');
      el.style.cssText = [
        'position:fixed', 'left:50%', 'top:88px', 'transform:translateX(-50%)',
        'z-index:12000', 'padding:10px 18px', 'border-radius:8px',
        'background:#1f2329', 'color:#fff', 'font-size:13px', 'line-height:1.5',
        'box-shadow:0 6px 20px rgba(0,0,0,.18)', 'opacity:0',
        'transition:opacity .18s ease', 'pointer-events:none', 'max-width:70vw'
      ].join(';');
      document.body.appendChild(el);
    }
    el.textContent = text;
    requestAnimationFrame(function () { el.style.opacity = '1'; });
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.style.opacity = '0';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 2400);
  };
})();
