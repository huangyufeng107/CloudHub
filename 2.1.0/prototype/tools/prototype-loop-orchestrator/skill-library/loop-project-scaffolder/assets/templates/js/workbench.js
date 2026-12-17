(function () {
  'use strict';

  var SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var SVG_SM = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var WB_ICONS = {
    phone: SVG + '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    desktop: SVG + '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    eye: SVG + '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    sidebar: SVG + '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    spec: SVG + '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    copy: SVG_SM + '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    crosshair: SVG + '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>',
    layers: SVG + '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var VARIANT_PALETTE = {
    blue: { main: '#2563eb', soft: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
    emerald: { main: '#059669', soft: '#ecfdf5', border: '#6ee7b7', text: '#047857' },
    amber: { main: '#d97706', soft: '#fffbeb', border: '#fcd34d', text: '#b45309' },
    rose: { main: '#e11d48', soft: '#fff1f2', border: '#fda4af', text: '#be123c' },
    violet: { main: '#7c3aed', soft: '#f5f3ff', border: '#c4b5fd', text: '#6d28d9' },
    slate: { main: '#475569', soft: '#f8fafc', border: '#cbd5e1', text: '#334155' }
  };
  var VARIANT_COLOR_ORDER = ['blue', 'emerald', 'amber', 'rose', 'violet', 'slate'];

  function resolveVariants(variants) {
    var list = variants || [];
    var variantMap = {};
    var resolved = list.map(function (v, idx) {
      var colorKey = v && v.color && VARIANT_PALETTE[v.color]
        ? v.color
        : VARIANT_COLOR_ORDER[idx % VARIANT_COLOR_ORDER.length];
      var theme = VARIANT_PALETTE[colorKey];
      var item = {
        key: v.key,
        label: v.label,
        desc: v.desc || '',
        color: colorKey,
        theme: theme
      };
      if (item.key) variantMap[item.key] = item;
      return item;
    });
    return { list: resolved, map: variantMap };
  }

  function themeStyleAttr(theme) {
    if (!theme) return '';
    return '--v-main:' + theme.main + ';--v-soft:' + theme.soft + ';--v-border:' + theme.border + ';--v-text:' + theme.text + ';';
  }

  var state = {
    config: null,
    activeSurface: null,
    activePage: null,
    activeVariant: null,
    activeSpecId: null,
    pendingSpecId: null,
    onlyCurrentVariant: false,
    showPins: true,
    pickMode: false,
    specOpenBySurface: { mobile: true, admin: false },
    sidebarCollapsed: false,
    activePageMeta: {
      pageKey: '',
      pageTitle: '',
      sourceFile: '',
      variantKey: '',
      variantLabel: '',
      variants: [],
      variantMap: {},
      specs: []
    },
    globalsBound: false,
    hoveredPickEl: null
  };

  function getSurface(key) {
    var list = (state.config && state.config.surfaces) || [];
    return list.find(function (s) { return s.key === key; }) || list[0] || null;
  }

  function findMenuLabel(menu, pageKey) {
    var list = menu || [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item.key === pageKey && item.label) return item.label;
      if (item.children && item.children.length) {
        var found = findMenuLabel(item.children, pageKey);
        if (found) return found;
      }
    }
    return '';
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !document.body) return;
    var old = document.getElementById('wb-toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'wb-toast';
    el.className = 'wb-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.remove();
    }, 2800);
  }

  function copyText(text) {
    if (!text) return Promise.resolve(false);
    function fallbackCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        ta.remove();
        if (ok) showToast('已复制 AI 修改引用，粘贴到聊天框补充修改要求即可');
        else showToast('复制失败，请检查浏览器剪贴板权限');
        return ok;
      } catch (err) {
        showToast('复制失败，请手动复制');
        return false;
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () {
        showToast('已复制 AI 修改引用，粘贴到聊天框补充修改要求即可');
        return true;
      }).catch(function () {
        return fallbackCopy();
      });
    }
    return Promise.resolve(fallbackCopy());
  }

  function truncate(str, max) {
    var clean = String(str || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    return clean.length > max ? clean.slice(0, max) + '…' : clean;
  }

  function formatAiRef(payload) {
    var p = payload || {};
    var cfg = state.config || {};
    var meta = state.activePageMeta || {};
    var surface = getSurface(p.surfaceKey || state.activeSurface);
    var title = p.projectTitle || cfg.title || (typeof document !== 'undefined' ? document.title : '原型项目');
    var version = p.version || cfg.version || 'v1.0';
    var surfaceLabel = p.surfaceLabel || (surface ? surface.label : '当前工作台');
    var surfaceKey = p.surfaceKey || (surface ? surface.key : 'default');
    var pageKey = p.pageKey || meta.pageKey || state.activePage || 'index';
    var pageTitle = p.pageTitle || meta.pageTitle || findMenuLabel(surface && surface.menu, pageKey) || pageKey;
    var variantKey = p.variantKey != null ? p.variantKey : (meta.variantKey || '');
    var variantLabel = p.variantLabel != null ? p.variantLabel : (meta.variantLabel || '');
    var sourceFile = p.sourceFile || meta.sourceFile || ('js/pages/' + pageKey + '.js');

    var locParts = [surfaceLabel + ' (' + surfaceKey + ')', pageTitle + ' (' + pageKey + ')'];
    if (variantKey || variantLabel) {
      locParts.push('状态：' + (variantLabel || variantKey) + (variantKey ? ' (' + variantKey + ')' : ''));
    }

    var lines = [
      '[原型修改引用] ' + title + ' (' + version + ')',
      '- 定位：' + locParts.join(' / '),
      '- 源码文件：' + sourceFile
    ];

    if (p.specId || p.specTitle) {
      var ruleText = (p.specNum ? '#' + p.specNum + ' ' : '') + (p.specTitle || p.specId || '');
      var extra = [];
      if (p.specId) extra.push(p.specId);
      if (p.fieldLabel) extra.push(p.fieldLabel);
      lines.push('- 关联规则：' + ruleText + (extra.length ? ' (' + extra.join(' · ') + ')' : ''));
    }

    if (p.elementDesc) {
      lines.push('- 界面元素：' + p.elementDesc);
    }

    var quote = truncate(p.quoteText || '', 200);
    if (quote) {
      lines.push('- 引用内容：「' + quote + '」');
    }

    lines.push('- 修改要求：');
    return lines.join('\n');
  }

  function findSpecById(specId) {
    var list = (state.activePageMeta && state.activePageMeta.specs) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === specId) return list[i];
    }
    return null;
  }

  function buildSpecQuote(spec) {
    if (!spec) return '';
    var parts = [];
    if (spec.rule) parts.push('业务规则：' + spec.rule);
    if (spec.formula) parts.push('计算/取值：' + spec.formula);
    if (spec.interaction) parts.push('交互反馈：' + spec.interaction);
    if (spec.exception) parts.push('异常/边界：' + spec.exception);
    if (spec.source) parts.push('数据/权限：' + spec.source);
    return parts.join('；');
  }

  function hideSelPopover() {
    if (typeof document === 'undefined') return;
    var pop = document.getElementById('wb-sel-popover');
    if (pop) pop.style.display = 'none';
  }

  function setPickMode(enabled) {
    state.pickMode = Boolean(enabled);
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('wb-pick-mode', state.pickMode);
    }
    if (state.hoveredPickEl) {
      state.hoveredPickEl.classList.remove('wb-pick-hover');
      state.hoveredPickEl = null;
    }
    var banner = document.getElementById('wb-pick-banner');
    if (state.pickMode) {
      hideSelPopover();
      if (!banner && document.body) {
        banner = document.createElement('div');
        banner.id = 'wb-pick-banner';
        banner.className = 'wb-pick-banner';
        banner.textContent = '点选引用模式：点击页面任意 UI 区块或规则卡片即可复制源码定位（按 Esc 退出）';
        document.body.appendChild(banner);
      }
      if (banner) banner.style.display = 'block';
    } else if (banner) {
      banner.style.display = 'none';
    }
    renderSurfaceBar();
  }

  function updateActiveMeta(opts, variantObj, resolvedVariants) {
    var pageKey = state.activePage || '';
    var pageObj = (typeof window !== 'undefined' && window.Pages && window.Pages[pageKey]) || {};
    var surface = getSurface(state.activeSurface);
    var rv = resolvedVariants || { list: [], map: {} };
    state.activePageMeta = {
      pageKey: pageKey,
      pageTitle: opts.pageTitle || pageObj.pageTitle || findMenuLabel(surface && surface.menu, pageKey) || opts.navTitle || pageKey,
      sourceFile: opts.sourceFile || pageObj.sourceFile || (pageKey ? 'js/pages/' + pageKey + '.js' : ''),
      variantKey: (variantObj && variantObj.key) || opts.activeVariant || '',
      variantLabel: (variantObj && variantObj.label) || '',
      variants: rv.list,
      variantMap: rv.map,
      specs: opts.specs || []
    };
  }

  function renderSurfaceBar() {
    var host = document.getElementById('wb-surface-bar');
    if (!host || !state.config) return;
    var surfaces = state.config.surfaces || [];
    var current = getSurface(state.activeSurface);
    var isMobile = current && current.mode === 'mobile';
    var specOpen = Boolean(state.specOpenBySurface[isMobile ? 'mobile' : 'admin']);

    var tabsHtml = surfaces.length > 1 ? '<div class="wb-surface-tabs">' + surfaces.map(function (s) {
      var icon = s.mode === 'mobile' ? WB_ICONS.phone : WB_ICONS.desktop;
      var activeCls = s.key === state.activeSurface ? ' is-active' : '';
      return '<button type="button" class="wb-surface-tab' + activeCls + '" data-wb-surface="' + escapeHtml(s.key) + '">' + icon + '<span>' + escapeHtml(s.label) + '</span></button>';
    }).join('') + '</div>' : '';

    host.innerHTML = [
      '<div class="wb-surface-bar">',
      '  <div class="wb-surface-left">',
      '    <span class="wb-brand">' + escapeHtml(state.config.title || document.title) + '<span class="wb-brand-badge">' + escapeHtml(state.config.version || 'v1.0') + '</span></span>',
      tabsHtml,
      '  </div>',
      '  <div class="wb-surface-actions">',
      '    <button type="button" class="wb-tool-btn' + (state.pickMode ? ' is-pick-active' : '') + '" id="wb-toggle-pick" title="点击页面任意元素生成 AI 修改引用">' + WB_ICONS.crosshair + '<span>' + (state.pickMode ? '退出点选' : '点选引用') + '</span></button>',
      '    <button type="button" class="wb-tool-btn' + (state.sidebarCollapsed ? '' : ' is-active') + '" id="wb-toggle-sidebar">' + WB_ICONS.sidebar + '<span>' + (state.sidebarCollapsed ? '展开目录' : '收起目录') + '</span></button>',
      '    <button type="button" class="wb-tool-btn' + (state.showPins ? ' is-active' : '') + '" id="wb-toggle-pins">' + WB_ICONS.eye + '<span>' + (state.showPins ? '隐藏角标' : '显示角标') + '</span></button>',
      '    <button type="button" class="wb-tool-btn' + (specOpen ? ' is-active' : '') + '" id="wb-toggle-spec">' + WB_ICONS.spec + '<span>' + (specOpen ? '收起规则栏' : '展开规则栏') + '</span></button>',
      '  </div>',
      '</div>'
    ].join('');

    Array.prototype.forEach.call(host.querySelectorAll('[data-wb-surface]'), function (btn) {
      btn.addEventListener('click', function () {
        var key = this.getAttribute('data-wb-surface');
        if (key && key !== state.activeSurface) {
          switchSurface(key);
        }
      });
    });

    document.getElementById('wb-toggle-pick').addEventListener('click', function () {
      setPickMode(!state.pickMode);
    });

    document.getElementById('wb-toggle-sidebar').addEventListener('click', function () {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      document.body.classList.toggle('wb-sidebar-collapsed', state.sidebarCollapsed);
      renderSurfaceBar();
    });

    document.getElementById('wb-toggle-pins').addEventListener('click', function () {
      state.showPins = !state.showPins;
      document.body.classList.toggle('wb-pins-hidden', !state.showPins);
      renderSurfaceBar();
    });

    document.getElementById('wb-toggle-spec').addEventListener('click', function () {
      var modeKey = isMobile ? 'mobile' : 'admin';
      state.specOpenBySurface[modeKey] = !state.specOpenBySurface[modeKey];
      renderSurfaceBar();
      applySpecVisibility();
    });
  }

  function applySpecVisibility() {
    var current = getSurface(state.activeSurface);
    var isMobile = current && current.mode === 'mobile';
    var open = Boolean(state.specOpenBySurface[isMobile ? 'mobile' : 'admin']);
    var mobileStage = document.querySelector('.wb-mobile-stage');
    if (mobileStage) mobileStage.classList.toggle('is-spec-hidden', !open);
    var adminStage = document.querySelector('.wb-admin-stage');
    if (adminStage) adminStage.classList.toggle('has-spec-open', open);
  }

  function formatSpecCountText(total, activeCount, hasVariants, filtered) {
    if (!hasVariants) return '共 ' + total + ' 条';
    if (filtered) return '当前 ' + activeCount + '/' + total + ' 条';
    return '生效 ' + activeCount + '/' + total + ' 条';
  }

  function renderVariantPanel(resolvedVariants, activeVariant, specs) {
    var rv = resolvedVariants || { list: [] };
    var variants = rv.list || [];
    if (!variants.length) return '';
    var items = specs || [];

    var listHtml = variants.map(function (v) {
      var isActive = v.key === activeVariant;
      var exclusiveCount = items.filter(function (s) {
        return Array.isArray(s.variants) && s.variants.indexOf(v.key) >= 0;
      }).length;
      return [
        '<button type="button" class="wb-variant-item' + (isActive ? ' is-active' : '') + '" style="' + themeStyleAttr(v.theme) + '" data-wb-variant="' + escapeHtml(v.key) + '">',
        '  <div class="wb-variant-item-head">',
        '    <span class="wb-variant-dot" aria-hidden="true"></span>',
        '    <span class="wb-variant-item-title">' + escapeHtml(v.label) + '</span>',
        '    <span class="wb-variant-active-badge">当前</span>',
        '  </div>',
        (v.desc ? '  <div class="wb-variant-item-desc">' + escapeHtml(v.desc) + '</div>' : ''),
        (exclusiveCount > 0 ? '  <div class="wb-variant-item-meta">专属规则 ' + exclusiveCount + ' 条</div>' : ''),
        '</button>'
      ].join('');
    }).join('');

    return [
      '<aside class="wb-variant-panel" aria-label="场景状态切换">',
      '  <div class="wb-variant-panel-header">',
      '    <h2 class="wb-variant-panel-title">' + WB_ICONS.layers + '<span>场景状态</span></h2>',
      '    <span class="wb-variant-panel-count">共 ' + variants.length + ' 态</span>',
      '  </div>',
      '  <div class="wb-variant-list">' + listHtml + '</div>',
      '</aside>'
    ].join('');
  }

  function renderSpecPanel(specs, title, panelOpts) {
    var items = specs || [];
    var po = panelOpts || {};
    var rv = po.resolvedVariants || resolveVariants(po.variants || []);
    var variants = rv.list;
    var variantMap = rv.map;
    var activeVar = po.activeVariant || (variants[0] && variants[0].key) || '';
    var activeVarObj = variantMap[activeVar] || variants[0] || null;
    var hasVariants = variants.length > 0;
    var activeCount = 0;

    var listHtml = items.length ? items.map(function (s, idx) {
      var num = s.num || (idx + 1);
      var specVars = Array.isArray(s.variants) ? s.variants.filter(Boolean) : [];
      var isScoped = hasVariants && specVars.length > 0;
      var isCurrent = isScoped && specVars.indexOf(activeVar) >= 0;
      var isOther = isScoped && !isCurrent;
      if (!isOther) activeCount += 1;

      var cardCls = 'wb-spec-card';
      var styleAttr = '';
      var scopeHtml = '';
      var targetAttr = '';

      if (hasVariants) {
        if (isCurrent && activeVarObj) {
          cardCls += ' is-current-variant';
          styleAttr = ' style="' + themeStyleAttr(activeVarObj.theme) + '"';
          scopeHtml = '<span class="wb-spec-scope wb-spec-scope--current">当前 · ' + escapeHtml(activeVarObj.label) + '</span>';
        } else if (isOther) {
          var targetKey = specVars[0];
          var targetObj = variantMap[targetKey] || null;
          cardCls += ' is-other-variant';
          if (targetObj) styleAttr = ' style="' + themeStyleAttr(targetObj.theme) + '"';
          targetAttr = ' data-spec-target-variant="' + escapeHtml(targetKey) + '" title="点击自动切换到【' + escapeHtml(targetObj ? targetObj.label : targetKey) + '】状态"';
          scopeHtml = '<span class="wb-spec-scope wb-spec-scope--other"><i class="wb-variant-dot" aria-hidden="true"></i>切至：' + escapeHtml(targetObj ? targetObj.label : targetKey) + '</span>';
        } else {
          cardCls += ' is-common-spec';
          scopeHtml = '<span class="wb-spec-scope wb-spec-scope--common">通用</span>';
        }
      }

      var metaParts = [];
      if (scopeHtml) metaParts.push(scopeHtml);
      if (s.tag) metaParts.push('<span class="wb-spec-tag">' + escapeHtml(s.tag) + '</span>');
      var metaHtml = metaParts.length ? '  <div class="wb-spec-card-meta">' + metaParts.join('') + '</div>' : '';

      var rows = [];
      var ruleText = s.rule || s.body || s.desc;
      if (ruleText) rows.push('<div class="wb-spec-row" data-spec-field="业务规则"><strong>业务规则：</strong>' + escapeHtml(ruleText) + '</div>');
      if (s.formula) rows.push('<div class="wb-spec-row" data-spec-field="计算/取值"><strong>计算/取值：</strong>' + escapeHtml(s.formula) + '</div>');
      if (s.interaction) rows.push('<div class="wb-spec-row" data-spec-field="交互反馈"><strong>交互反馈：</strong>' + escapeHtml(s.interaction) + '</div>');
      if (s.exception) rows.push('<div class="wb-spec-row" data-spec-field="异常/边界"><strong>异常/边界：</strong>' + escapeHtml(s.exception) + '</div>');
      if (s.source) rows.push('<div class="wb-spec-row" data-spec-field="数据/权限"><strong>数据/权限：</strong>' + escapeHtml(s.source) + '</div>');
      return [
        '<div class="' + cardCls + '"' + styleAttr + targetAttr + ' data-spec-card="' + escapeHtml(s.id) + '" data-spec-num="' + escapeHtml(num) + '" data-spec-title="' + escapeHtml(s.title) + '">',
        '  <div class="wb-spec-card-head">',
        '    <span class="wb-spec-num">' + escapeHtml(num) + '</span>',
        '    <span class="wb-spec-name">' + escapeHtml(s.title) + '</span>',
        '    <button type="button" class="wb-spec-copy" data-copy-spec="' + escapeHtml(s.id) + '" title="复制此条规则的 AI 修改引用">' + WB_ICONS.copy + '</button>',
        '  </div>',
        metaHtml,
        rows.join(''),
        '</div>'
      ].filter(Boolean).join('');
    }).join('') : '<div style="padding:20px;text-align:center;color:#8f959e;font-size:12px;">当前页面暂无结构化标注</div>';

    var subbarHtml = hasVariants ? [
      '<div class="wb-spec-subbar" style="--active-v-main:' + escapeHtml(activeVarObj ? activeVarObj.theme.main : '#2563eb') + ';--active-v-text:' + escapeHtml(activeVarObj ? activeVarObj.theme.text : '#1d4ed8') + ';">',
      '  <span class="wb-spec-active-indicator"><span class="wb-spec-active-dot" aria-hidden="true"></span><span>当前：' + escapeHtml(activeVarObj ? activeVarObj.label : activeVar) + '</span></span>',
      '  <label class="wb-spec-filter-toggle"><input type="checkbox" id="wb-only-current-variant"' + (state.onlyCurrentVariant ? ' checked' : '') + '><span>仅看当前态</span></label>',
      '</div>'
    ].join('') : '';

    var listCls = 'wb-spec-list' + (hasVariants && state.onlyCurrentVariant ? ' is-filtered-current' : '');
    var countText = formatSpecCountText(items.length, activeCount, hasVariants, state.onlyCurrentVariant);

    return [
      '<aside class="wb-spec-panel">',
      '  <div class="wb-spec-header">',
      '    <h2 class="wb-spec-title">' + WB_ICONS.spec + '<span>' + escapeHtml(title || '交互与规则说明') + '</span></h2>',
      '    <span class="wb-spec-count" data-wb-spec-count data-total="' + items.length + '" data-active="' + activeCount + '" data-has-variants="' + (hasVariants ? '1' : '0') + '">' + countText + '</span>',
      '  </div>',
      '  <div class="wb-spec-hint">划词选中或点卡片右上角图标，可复制 AI 修改引用</div>',
      subbarHtml,
      '  <div class="' + listCls + '">' + listHtml + '</div>',
      '</aside>'
    ].join('');
  }

  function syncPinColors(container) {
    var meta = state.activePageMeta || {};
    var activeVar = meta.variantKey || '';
    var activeVarObj = (meta.variantMap && meta.variantMap[activeVar]) || null;
    if (!activeVarObj || !activeVarObj.theme) return;

    Array.prototype.forEach.call(container.querySelectorAll('[data-spec-pin]'), function (pin) {
      var spec = findSpecById(pin.getAttribute('data-spec-pin'));
      var isScopedCurrent = spec && Array.isArray(spec.variants) && spec.variants.indexOf(activeVar) >= 0;
      pin.classList.toggle('is-variant-pin', Boolean(isScopedCurrent));
      if (isScopedCurrent) {
        pin.style.setProperty('--pin-bg', activeVarObj.theme.main);
      } else {
        pin.style.removeProperty('--pin-bg');
      }
    });
  }

  function bindSpecLinkage(container, onVariantChange) {
    syncPinColors(container);

    function activate(specId) {
      state.activeSpecId = specId;
      Array.prototype.forEach.call(container.querySelectorAll('[data-spec-card]'), function (card) {
        var matched = card.getAttribute('data-spec-card') === specId;
        card.classList.toggle('is-active', matched);
        if (matched && typeof card.scrollIntoView === 'function') {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      Array.prototype.forEach.call(container.querySelectorAll('[data-spec-pin]'), function (pin) {
        var matched = pin.getAttribute('data-spec-pin') === specId;
        pin.classList.toggle('is-active', matched);
        var host = (typeof pin.closest === 'function' ? pin.closest('.wb-pin-host') : null) || pin.parentElement;
        if (host) host.classList.toggle('wb-highlight-pulse', matched);
        if (matched && host && typeof host.scrollIntoView === 'function') {
          host.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    function handlePinActivate(pin, e) {
      if (state.pickMode) return;
      e.stopPropagation();
      var current = getSurface(state.activeSurface);
      var modeKey = current && current.mode === 'mobile' ? 'mobile' : 'admin';
      if (!state.specOpenBySurface[modeKey]) {
        state.specOpenBySurface[modeKey] = true;
        renderSurfaceBar();
        applySpecVisibility();
      }
      activate(pin.getAttribute('data-spec-pin'));
    }

    Array.prototype.forEach.call(container.querySelectorAll('[data-spec-pin]'), function (pin) {
      pin.addEventListener('click', function (e) {
        handlePinActivate(this, e);
      });
      pin.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePinActivate(this, e);
        }
      });
    });

    Array.prototype.forEach.call(container.querySelectorAll('[data-spec-card]'), function (card) {
      card.addEventListener('click', function () {
        if (state.pickMode) return;
        var specId = this.getAttribute('data-spec-card');
        var targetVar = this.getAttribute('data-spec-target-variant');
        if (targetVar && typeof onVariantChange === 'function') {
          state.pendingSpecId = specId;
          onVariantChange(targetVar);
          return;
        }
        activate(specId);
      });
    });

    Array.prototype.forEach.call(container.querySelectorAll('[data-copy-spec]'), function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var specId = this.getAttribute('data-copy-spec');
        var spec = findSpecById(specId);
        if (!spec) return;
        copyText(formatAiRef({
          specId: spec.id,
          specNum: spec.num,
          specTitle: spec.title,
          fieldLabel: '整条规则',
          quoteText: buildSpecQuote(spec)
        }));
      });
    });

    return activate;
  }

  function bindGlobalInspector() {
    if (state.globalsBound || typeof document === 'undefined') return;
    state.globalsBound = true;

    function ensureSelPopover() {
      var pop = document.getElementById('wb-sel-popover');
      if (pop) return pop;
      pop = document.createElement('button');
      pop.type = 'button';
      pop.id = 'wb-sel-popover';
      pop.className = 'wb-sel-popover';
      pop.style.display = 'none';
      pop.innerHTML = WB_ICONS.copy + '<span>复制 AI 修改引用</span>';
      pop.addEventListener('mousedown', function (e) {
        e.preventDefault();
        e.stopPropagation();
      });
      pop.addEventListener('click', function (e) {
        e.stopPropagation();
        var sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
        var text = sel ? sel.toString().trim() : '';
        if (!text) {
          hideSelPopover();
          return;
        }
        var node = sel.anchorNode;
        var el = node && node.nodeType === 3 ? node.parentElement : node;
        var payload = { quoteText: text };
        if (el && typeof el.closest === 'function') {
          var card = el.closest('[data-spec-card]');
          var fieldEl = el.closest('[data-spec-field]');
          if (card) {
            var sid = card.getAttribute('data-spec-card');
            var sp = findSpecById(sid);
            payload.specId = sid;
            payload.specNum = (sp && sp.num) || card.getAttribute('data-spec-num');
            payload.specTitle = (sp && sp.title) || card.getAttribute('data-spec-title');
            if (fieldEl) payload.fieldLabel = fieldEl.getAttribute('data-spec-field');
          } else {
            var host = el.closest('.wb-pin-host');
            if (host) {
              var pin = host.querySelector('[data-spec-pin]');
              if (pin) {
                var psid = pin.getAttribute('data-spec-pin');
                var psp = findSpecById(psid);
                payload.specId = psid;
                payload.specNum = psp && psp.num;
                payload.specTitle = psp && psp.title;
              }
            }
            payload.elementDesc = describeElement(el);
          }
        }
        copyText(formatAiRef(payload));
        hideSelPopover();
        if (sel && typeof sel.removeAllRanges === 'function') sel.removeAllRanges();
      });
      document.body.appendChild(pop);
      return pop;
    }

    function describeElement(el) {
      if (!el || !el.tagName) return '';
      var tag = el.tagName.toLowerCase();
      if (el.id) return tag + '#' + el.id;
      var cls = typeof el.className === 'string'
        ? el.className.trim().split(/\s+/).filter(function (c) { return c && c !== 'wb-pick-hover' && c !== 'wb-highlight-pulse'; }).slice(0, 2).join('.')
        : '';
      return cls ? tag + '.' + cls : tag;
    }

    function resolvePickTarget(target) {
      var app = document.getElementById('app');
      if (!app || !target || !app.contains(target)) return null;
      if (typeof target.closest !== 'function') return null;
      var found = target.closest('[data-spec-card], .wb-pin-host, .gc-card, .gc-panel, button, tr, a');
      return found && app.contains(found) ? found : null;
    }

    document.addEventListener('mouseup', function (e) {
      if (state.pickMode) return;
      var pop = document.getElementById('wb-sel-popover');
      if (pop && pop.contains(e.target)) return;
      setTimeout(function () {
        var app = document.getElementById('app');
        var sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
        if (!app || !sel || sel.isCollapsed) {
          hideSelPopover();
          return;
        }
        var text = sel.toString().trim();
        var anchor = sel.anchorNode;
        var anchorEl = anchor && anchor.nodeType === 3 ? anchor.parentElement : anchor;
        if (text.length < 2 || !anchorEl || !app.contains(anchorEl)) {
          hideSelPopover();
          return;
        }
        var range = sel.rangeCount ? sel.getRangeAt(0) : null;
        if (!range) return;
        var rect = range.getBoundingClientRect();
        if (!rect || (rect.width === 0 && rect.height === 0)) return;
        var btn = ensureSelPopover();
        btn.style.display = 'inline-flex';
        var topPos = Math.max(8, rect.top - 38);
        var leftPos = Math.min(window.innerWidth - 160, Math.max(12, rect.left + rect.width / 2 - 70));
        btn.style.top = topPos + 'px';
        btn.style.left = leftPos + 'px';
      }, 15);
    });

    document.addEventListener('mousedown', function (e) {
      var pop = document.getElementById('wb-sel-popover');
      if (pop && !pop.contains(e.target)) {
        hideSelPopover();
      }
    });

    document.addEventListener('mouseover', function (e) {
      if (!state.pickMode) return;
      var target = resolvePickTarget(e.target);
      if (state.hoveredPickEl && state.hoveredPickEl !== target) {
        state.hoveredPickEl.classList.remove('wb-pick-hover');
      }
      state.hoveredPickEl = target;
      if (target) target.classList.add('wb-pick-hover');
    });

    document.addEventListener('click', function (e) {
      if (!state.pickMode) return;
      var bar = document.getElementById('wb-surface-bar');
      if (bar && bar.contains(e.target)) return;
      var target = resolvePickTarget(e.target);
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();

      var payload = {
        elementDesc: describeElement(target),
        quoteText: target.innerText || target.textContent || ''
      };
      var card = target.closest('[data-spec-card]');
      if (card) {
        var sid = card.getAttribute('data-spec-card');
        var sp = findSpecById(sid);
        payload.specId = sid;
        payload.specNum = (sp && sp.num) || card.getAttribute('data-spec-num');
        payload.specTitle = (sp && sp.title) || card.getAttribute('data-spec-title');
      } else {
        var pin = target.querySelector('[data-spec-pin]');
        if (pin) {
          var psid = pin.getAttribute('data-spec-pin');
          var psp = findSpecById(psid);
          payload.specId = psid;
          payload.specNum = psp && psp.num;
          payload.specTitle = psp && psp.title;
        }
      }
      copyText(formatAiRef(payload));
      setPickMode(false);
    }, true);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.pickMode) {
        setPickMode(false);
      }
    });
  }

  function renderSidebarForSurface(surface) {
    if (!surface || !window.AppNav) return;
    window.AppNav.setMenu(surface.menu || [], state.activePage, { searchable: Boolean(surface.searchable) });
  }

  function switchSurface(surfaceKey, targetPageKey, targetVariant) {
    var surface = getSurface(surfaceKey);
    if (!surface) return;
    hideSelPopover();
    if (state.pickMode) setPickMode(false);
    state.activeSurface = surface.key;
    var defaultPage = targetPageKey || surface.defaultPage;
    state.activePage = defaultPage;
    state.activeVariant = targetVariant || null;
    renderSurfaceBar();
    renderSidebarForSurface(surface);
    if (defaultPage && typeof window.navigateTo === 'function') {
      window.navigateTo(defaultPage, targetVariant);
    }
    /* 端切换也要回写 URL，否则刷新后停在另一端 */
    if (window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('surface', surface.key);
      if (defaultPage) url.searchParams.set('page', defaultPage);
      try { window.history.replaceState({ surface: surface.key }, '', url.href); } catch (err) { /* ignore */ }
    }
    var mainEl = document.querySelector('.app-main');
    if (mainEl) mainEl.scrollTop = 0;
  }

  var api = {
    activeSurfaceKey: function () { return state.activeSurface; },

    pin: function (specId, num) {
      return '<span role="button" tabindex="0" class="wb-pin" data-spec-pin="' + escapeHtml(specId) + '" title="查看第 ' + escapeHtml(num) + ' 条规则">' + escapeHtml(num) + '</span>';
    },

    pinInline: function (specId, num) {
      return '<span role="button" tabindex="0" class="wb-pin wb-pin--inline" data-spec-pin="' + escapeHtml(specId) + '" title="查看第 ' + escapeHtml(num) + ' 条规则">' + escapeHtml(num) + '</span>';
    },

    formatAiRef: formatAiRef,

    switchSurface: switchSurface,

    renderMobileShell: function (opts) {
      var resolvedVariants = resolveVariants(opts.variants || []);
      var variants = resolvedVariants.list;
      var activeVar = opts.activeVariant || (variants[0] && variants[0].key) || '';
      var activeVarObj = resolvedVariants.map[activeVar] || variants[0] || null;
      updateActiveMeta(opts, activeVarObj, resolvedVariants);
      hideSelPopover();

      var hasVariants = variants.length > 0;
      var open = Boolean(state.specOpenBySurface.mobile);
      var stageCls = 'wb-mobile-stage' + (hasVariants ? ' has-variants' : '') + (open ? '' : ' is-spec-hidden');

      return [
        '<div class="' + stageCls + '">',
        renderVariantPanel(resolvedVariants, activeVar, opts.specs),
        '  <div class="wb-phone-column">',
        '    <div class="wb-phone-frame">',
        '      <div class="wb-phone-island" aria-hidden="true"></div>',
        '      <div class="wb-phone-statusbar"><span>9:41</span><span>5G &#9679; 100%</span></div>',
        '      <div class="wb-phone-navbar">',
        '        <span style="font-size:13px;color:#4e5969;">‹ 返回</span>',
        '        <span class="wb-phone-nav-title">' + escapeHtml(opts.navTitle || '') + '</span>',
        '        <span class="wb-wx-capsule"><span>•••</span><span style="opacity:0.3">|</span><span>◎</span></span>',
        '      </div>',
        '      <div class="wb-phone-body">' + (opts.bodyHtml || '') + '</div>',
        (opts.footerHtml ? '<div class="wb-phone-footer">' + opts.footerHtml + '</div>' : ''),
        '      <div class="wb-phone-home" aria-hidden="true"></div>',
        '    </div>',
        '  </div>',
        renderSpecPanel(opts.specs, opts.specTitle || '页面交互与规则说明', {
          resolvedVariants: resolvedVariants,
          activeVariant: activeVar
        }),
        '</div>'
      ].filter(Boolean).join('');
    },

    renderAdminShell: function (opts) {
      updateActiveMeta(opts, null);
      hideSelPopover();
      var open = Boolean(state.specOpenBySurface.admin);
      return [
        '<div class="wb-admin-stage' + (open ? ' has-spec-open' : '') + '">',
        '  <div class="wb-admin-content">' + (opts.bodyHtml || '') + '</div>',
        renderSpecPanel(opts.specs, opts.specTitle || '后台业务规则与权限说明'),
        '</div>'
      ].join('');
    },

    bindStage: function (onVariantChange) {
      var app = document.getElementById('app');
      if (!app) return;
      var activate = bindSpecLinkage(app, onVariantChange);
      if (typeof onVariantChange === 'function') {
        Array.prototype.forEach.call(app.querySelectorAll('[data-wb-variant]'), function (btn) {
          btn.addEventListener('click', function () {
            onVariantChange(this.getAttribute('data-wb-variant'));
          });
        });
      }

      var filterCheckbox = document.getElementById('wb-only-current-variant');
      if (filterCheckbox) {
        filterCheckbox.addEventListener('change', function () {
          state.onlyCurrentVariant = Boolean(this.checked);
          var listEl = app.querySelector('.wb-spec-list');
          if (listEl) listEl.classList.toggle('is-filtered-current', state.onlyCurrentVariant);
          var countEl = app.querySelector('[data-wb-spec-count]');
          if (countEl) {
            countEl.textContent = formatSpecCountText(
              Number(countEl.getAttribute('data-total') || 0),
              Number(countEl.getAttribute('data-active') || 0),
              countEl.getAttribute('data-has-variants') === '1',
              state.onlyCurrentVariant
            );
          }
        });
      }

      applySpecVisibility();

      if (state.pendingSpecId) {
        var pending = state.pendingSpecId;
        state.pendingSpecId = null;
        activate(pending);
      }
    },

    init: function (config) {
      document.body.classList.add('has-workbench');
      var oldToggle = document.getElementById('anno-toggle-btn');
      if (oldToggle) oldToggle.remove();

      state.config = config;
      bindGlobalInspector();

      var params = new URLSearchParams(window.location.search);
      var reqSurface = params.get('surface');
      var reqPage = params.get('page');
      var reqState = params.get('state');

      if (!reqSurface && reqPage && config.surfaces) {
        var found = config.surfaces.find(function (s) {
          return JSON.stringify(s.menu || []).indexOf('"' + reqPage + '"') >= 0;
        });
        if (found) reqSurface = found.key;
      }

      var initialSurface = getSurface(reqSurface) || (config.surfaces && config.surfaces[0]);
      if (initialSurface) {
        switchSurface(initialSurface.key, reqPage || initialSurface.defaultPage, reqState);
      }
    }
  };

  if (typeof window !== 'undefined') window.Workbench = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
