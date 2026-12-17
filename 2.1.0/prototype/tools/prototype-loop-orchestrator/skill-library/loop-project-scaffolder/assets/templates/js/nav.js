(function () {
  'use strict';

  var _config = null;
  var _currentPage = 'index';
  var _searchable = false;
  var _searchKeyword = '';
  var _collapsedGroups = {};

  /* ---- Unified 16px Line-Art SVG Icon Registry (stroke="currentColor") ---- */
  var SVG_BASE = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var CHEVRON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';
  var ICONS = {
    home: SVG_BASE + '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    history: SVG_BASE + '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
    bolt: SVG_BASE + '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    plug: SVG_BASE + '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>',
    device: SVG_BASE + '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/></svg>',
    chart: SVG_BASE + '<path d="M3 3v18h18"/><path d="M7 14l4-4 4 3 5-6"/></svg>',
    refund: SVG_BASE + '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M7 15h4"/></svg>',
    list: SVG_BASE + '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    users: SVG_BASE + '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    settings: SVG_BASE + '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    shield: SVG_BASE + '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    folder: SVG_BASE + '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    phone: SVG_BASE + '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    desktop: SVG_BASE + '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    shop: SVG_BASE + '<path d="M3 9l1-5h16l1 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/></svg>',
    cart: SVG_BASE + '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    tag: SVG_BASE + '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    doc: SVG_BASE + '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    truck: SVG_BASE + '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    check: SVG_BASE + '<polyline points="20 6 9 17 4 12"/></svg>',
    clock: SVG_BASE + '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
  };

  window.AppIcons = ICONS;

  function renderIcon(iconKey) {
    if (!iconKey) return '';
    var raw = String(iconKey).trim();
    if (raw.indexOf('<svg') === 0) return '<span class="nav-icon">' + raw + '</span>';
    if (ICONS[raw]) return '<span class="nav-icon">' + ICONS[raw] + '</span>';
    return '<span class="nav-icon">' + ICONS.folder + '</span>';
  }

  /* ---- Load nav config (inline JS for file:// compatibility, fallback to fetch) ---- */
  function loadConfig() {
    if (window.__WORKBENCH_CONFIG__) {
      return Promise.resolve(_config);
    }
    if (window.__NAV_CONFIG__ && Array.isArray(window.__NAV_CONFIG__.menu)) {
      _config = window.__NAV_CONFIG__;
      render();
      return Promise.resolve(_config);
    }
    return fetch('config/nav.json')
      .then(function (res) { return res.json(); })
      .then(function (cfg) {
        _config = cfg;
        render();
      })
      .catch(function (err) {
        console.warn('Failed to load config/nav.json, using empty menu:', err);
        var navEl = document.getElementById('main-nav');
        if (navEl) {
          navEl.innerHTML = '<p style="padding:16px;color:#ff4d4f;font-size:12px;line-height:1.6;">导航加载失败，请检查 config/nav.js 或通过 HTTP 服务器打开页面。</p>';
        }
      });
  }

  function filterItems(items, keyword) {
    if (!keyword) return items;
    var kw = keyword.toLowerCase();
    var out = [];
    (items || []).forEach(function (item) {
      var labelMatch = String(item.label || '').toLowerCase().indexOf(kw) >= 0;
      var filteredChildren = item.children ? filterItems(item.children, keyword) : [];
      if (labelMatch || filteredChildren.length) {
        var copy = {};
        Object.keys(item).forEach(function (k) { copy[k] = item[k]; });
        if (item.children) {
          copy.children = filteredChildren.length ? filteredChildren : item.children;
        }
        out.push(copy);
      }
    });
    return out;
  }

  /* ---- Render menu tree into #main-nav ---- */
  function render() {
    var navEl = document.getElementById('main-nav');
    if (!navEl || !_config || !_config.menu) return;
    var searchHtml = _searchable
      ? '<div class="wb-nav-search"><input type="search" id="wb-nav-search-input" placeholder="搜索页面名称..." value="' + _searchKeyword.replace(/"/g, '&quot;') + '"></div>'
      : '';
    var items = filterItems(_config.menu, _searchKeyword.trim());
    var html = searchHtml + (items.length ? buildTree(items, 0) : '<p style="padding:12px 18px;font-size:12px;color:#8f959e;">无匹配页面</p>');
    navEl.innerHTML = html;
    bindClicks(navEl);
    highlightCurrent();

    var searchInput = document.getElementById('wb-nav-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var pos = this.selectionStart;
        _searchKeyword = this.value;
        render();
        var nextInput = document.getElementById('wb-nav-search-input');
        if (nextInput) {
          nextInput.focus();
          if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
        }
      });
    }
  }

  function buildTree(items, depth) {
    if (!items || !items.length) return '';
    var cls = depth === 0 ? 'nav-list nav-list--root' : 'nav-list nav-list--sub';
    var searching = Boolean(_searchKeyword.trim());
    return '<ul class="' + cls + '">' + items.map(function (item) {
      var hasChildren = item.children && item.children.length;
      var groupKey = item.key || item.label || '';
      var isCollapsed = Boolean(hasChildren && !searching && _collapsedGroups[groupKey]);
      var linkCls = 'nav-link' + (hasChildren ? ' nav-link--group' : '');
      var icon = renderIcon(item.icon);
      var href = item.href || '#';
      var pageAttr = (item.href || hasChildren) ? '' : ' data-page="' + (item.key || '') + '"';
      var groupAttr = hasChildren ? ' data-group-toggle="' + groupKey + '"' : '';
      var liGroupAttr = hasChildren ? ' data-group-key="' + groupKey + '"' : '';
      var chevron = hasChildren ? '<span class="nav-chevron">' + CHEVRON_SVG + '</span>' : '';
      return '<li class="nav-item' + (hasChildren ? ' nav-item--group' : '') + (isCollapsed ? ' is-collapsed' : '') + '"' + liGroupAttr + '>' +
        '<a href="' + href + '" class="' + linkCls + '"' + pageAttr + groupAttr + '>' +
        icon + '<span class="nav-label">' + (item.label || '') + '</span>' + chevron + '</a>' +
        (hasChildren ? buildTree(item.children, depth + 1) : '') +
        '</li>';
    }).join('') + '</ul>';
  }

  function bindClicks(navEl) {
    var groupLinks = navEl.querySelectorAll('.nav-link[data-group-toggle]');
    Array.prototype.forEach.call(groupLinks, function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var key = this.getAttribute('data-group-toggle');
        if (!key) return;
        _collapsedGroups[key] = !_collapsedGroups[key];
        var li = this.parentElement;
        if (li) li.classList.toggle('is-collapsed', _collapsedGroups[key]);
      });
    });

    var links = navEl.querySelectorAll('.nav-link[data-page]');
    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var pageKey = this.getAttribute('data-page');
        if (pageKey) window.navigateTo(pageKey);
      });
    });
  }

  function highlightCurrent() {
    var navEl = document.getElementById('main-nav');
    if (!navEl) return;
    var prev = navEl.querySelector('.nav-link.active');
    if (prev) prev.classList.remove('active');
    var cur = navEl.querySelector('.nav-link[data-page="' + _currentPage + '"]');
    if (cur) cur.classList.add('active');
  }

  /* ---- 路由回写：页面切换必须同步 URL，否则刷新/分享/后退都会错 ---- */
  function syncUrl(pageKey, mode) {
    if (!pageKey || !window.history || !window.history.replaceState) return;
    var url = new URL(window.location.href);
    url.searchParams.set('page', pageKey);
    var surface = window.Workbench && window.Workbench.activeSurfaceKey
      ? window.Workbench.activeSurfaceKey() : '';
    if (surface) url.searchParams.set('surface', surface);
    try {
      if (mode === 'push') window.history.pushState({ page: pageKey }, '', url.href);
      else window.history.replaceState({ page: pageKey }, '', url.href);
    } catch (err) { /* file:// 下可能受限，忽略 */ }
  }

  /* ---- Navigate to page ---- */
  window.navigateTo = function (pageKey, variantKey, options) {
    _currentPage = pageKey;
    var page = window.Pages && window.Pages[pageKey];
    if (!page || typeof page.render !== 'function') return;
    document.getElementById('app').innerHTML = page.render(variantKey);
    if (typeof page.init === 'function') page.init(variantKey);
    highlightCurrent();
    syncUrl(pageKey, options && options.push ? 'push' : 'replace');
    var mainEl = document.querySelector('.app-main');
    if (mainEl) mainEl.scrollTop = 0;
  };

  window.addEventListener('popstate', function () {
    var pageKey = new URLSearchParams(window.location.search).get('page');
    if (pageKey && window.Pages && window.Pages[pageKey]) {
      window.navigateTo(pageKey);
    }
  });

  window.AppNav = {
    setMenu: function (menu, activePage, opts) {
      _config = { menu: menu || [] };
      _searchable = Boolean(opts && opts.searchable);
      _searchKeyword = '';
      if (activePage) _currentPage = activePage;
      render();
    }
  };

  window.getCurrentPage = function () {
    return _currentPage;
  };

  window.getNavConfig = function () {
    return _config;
  };

  /* ---- Init ---- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadConfig);
  } else {
    loadConfig();
  }
})();
