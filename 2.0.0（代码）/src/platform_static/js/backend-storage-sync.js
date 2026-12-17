/* 2.0.0 原型状态与后端 SQLite (/api/platform/prototype-storage) 实时双向持久化同步桥 */
(function () {
  'use strict';

  const ENDPOINT = '/api/platform/prototype-storage';
  const storage = window.localStorage;
  if (!storage) return;

  const proto = Object.getPrototypeOf(storage);
  const rawGetItem = proto.getItem;
  const rawSetItem = proto.setItem;
  const rawRemoveItem = proto.removeItem;
  const rawClear = proto.clear;
  const rawKey = proto.key;

  const shadow = new Map();
  let pendingUpserts = Object.create(null);
  const pendingDeletes = new Set();
  let pendingClear = false;
  let syncTimer = null;
  let hydrating = false;

  const isPrototypeKey = function (k) {
    return typeof k === 'string' && k.startsWith('d-contact-');
  };

  function snapshotLocal() {
    const entries = new Map();
    for (let i = 0; i < storage.length; i++) {
      const k = rawKey.call(storage, i);
      if (isPrototypeKey(k)) {
        const v = rawGetItem.call(storage, k);
        if (typeof v === 'string') entries.set(k, v);
      }
    }
    return entries;
  }

  function flushSync(useKeepalive) {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    const upserts = pendingUpserts;
    const deletes = Array.from(pendingDeletes);
    const clear = pendingClear;
    const hasUpserts = Object.keys(upserts).length > 0;
    if (!clear && !deletes.length && !hasUpserts) return;

    pendingUpserts = Object.create(null);
    pendingDeletes.clear();
    pendingClear = false;

    const payload = JSON.stringify({ clear, deletes, upserts });
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: Boolean(useKeepalive)
      }).catch(function () {});
    } catch (_) {}
  }

  function scheduleFlush() {
    if (hydrating) return;
    if (syncTimer) return;
    syncTimer = setTimeout(function () {
      flushSync(false);
    }, 350);
  }

  function recordSet(key, value) {
    const k = String(key);
    if (!isPrototypeKey(k)) return;
    const v = String(value);
    if (shadow.get(k) === v) return;
    shadow.set(k, v);
    pendingDeletes.delete(k);
    pendingUpserts[k] = v;
    scheduleFlush();
  }

  function recordRemove(key) {
    const k = String(key);
    if (!isPrototypeKey(k)) return;
    if (!shadow.has(k)) return;
    shadow.delete(k);
    delete pendingUpserts[k];
    pendingDeletes.add(k);
    scheduleFlush();
  }

  function recordClear() {
    shadow.clear();
    pendingUpserts = Object.create(null);
    pendingDeletes.clear();
    pendingClear = true;
    scheduleFlush();
  }

  // 1. 启动阶段同步从后端 SQLite 拉取已持久化的原型状态，确保刷新或重启服务后数据不丢失
  try {
    hydrating = true;
    const xhr = new XMLHttpRequest();
    xhr.open('GET', ENDPOINT, false);
    xhr.send(null);
    if (xhr.status === 200 && xhr.responseText) {
      const data = JSON.parse(xhr.responseText);
      const remoteItems = (data && data.items && typeof data.items === 'object') ? data.items : {};
      const remoteKeys = Object.keys(remoteItems);
      if (remoteKeys.length > 0) {
        for (const k of remoteKeys) {
          const v = remoteItems[k];
          if (typeof v === 'string') {
            rawSetItem.call(storage, k, v);
            shadow.set(k, v);
          }
        }
      }
      // 将浏览器本地已有但服务端尚未记录的键值回推至 SQLite
      const localEntries = snapshotLocal();
      for (const [k, v] of localEntries.entries()) {
        shadow.set(k, v);
        if (remoteItems[k] !== v) {
          pendingUpserts[k] = v;
        }
      }
    }
  } catch (_) {
    // 离线或单页打开时静默降级为纯浏览器 localStorage
    for (const [k, v] of snapshotLocal().entries()) shadow.set(k, v);
  } finally {
    hydrating = false;
  }

  if (Object.keys(pendingUpserts).length > 0) {
    scheduleFlush();
  }

  // 2. 拦截主窗口 localStorage 写入/删除/清空操作
  proto.setItem = function (key, value) {
    rawSetItem.call(this, key, value);
    if (this === storage) recordSet(key, value);
  };
  proto.removeItem = function (key) {
    rawRemoveItem.call(this, key);
    if (this === storage) recordRemove(key);
  };
  proto.clear = function () {
    rawClear.call(this);
    if (this === storage) recordClear();
  };

  // 3. 监听同源 iframe（cloud.bundle.js / ai.bundle.js）触发的 storage 事件与周期增量巡检
  window.addEventListener('storage', function (event) {
    if (event.storageArea !== storage) return;
    if (event.key === null) {
      recordClear();
    } else if (event.newValue === null) {
      recordRemove(event.key);
    } else {
      recordSet(event.key, event.newValue);
    }
  });

  function reconcileDiff() {
    const current = snapshotLocal();
    for (const [k, v] of current.entries()) {
      if (shadow.get(k) !== v) recordSet(k, v);
    }
    for (const k of Array.from(shadow.keys())) {
      if (!current.has(k)) recordRemove(k);
    }
  }

  setInterval(reconcileDiff, 1500);
  window.addEventListener('pagehide', function () {
    reconcileDiff();
    flushSync(true);
  });
})();
