/* ==========================================================================
 * Obsidian Prism Mobile — Hot-Plugin Loader Shell (v1.0)
 * Lives inside APK assets/web/obsidian-prism-loader.js.
 * Loads live CSS/JS overrides from IndexedDB (synced from local prism-live
 * or GitHub Raw), with automatic fallback to APK built-in stable files.
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__AG_PRISM_LOADER_INIT__) return;
  window.__AG_PRISM_LOADER_INIT__ = true;

  var IDB_NAME = 'agPrismMobileDB';
  var IDB_STORE = 'kv';
  var LIVE_KEY = 'live_plugin_v1';
  var DEFAULT_LOCAL_URL = 'http://127.0.0.1:18420';
  var DEFAULT_REPO = '__PRISM_DEFAULT_UPDATE_REPO__';
  var APK_BUILD_TS = '__PRISM_BUILD_TS__';

  var currentMeta = {
    mode: 'builtin',   // builtin | local | cloud
    updatedAt: '',
    localUrl: DEFAULT_LOCAL_URL
  };

  function openDb() {
    return new Promise(function (resolve, reject) {
      try {
        var req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      } catch (e) {
        reject(e);
      }
    });
  }

  function idbGet(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return null; });
  }

  function idbSet(key, val) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        var req = tx.objectStore(IDB_STORE).put(val, key);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbDel(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        var req = tx.objectStore(IDB_STORE).delete(key);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function setBuiltinCssEnabled(enabled) {
    var link = document.getElementById('ag-prism-m-builtin-css');
    if (link) link.disabled = !enabled;
  }

  function applyLiveCss(cssText) {
    var styleEl = document.getElementById('ag-prism-m-live-css');
    if (!cssText) {
      if (styleEl) styleEl.remove();
      setBuiltinCssEnabled(true);
      return;
    }
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'ag-prism-m-live-css';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = cssText;
    setBuiltinCssEnabled(false);
  }

  function teardownCurrent() {
    try {
      if (typeof window.__AG_PRISM_TEARDOWN__ === 'function') {
        window.__AG_PRISM_TEARDOWN__();
      }
    } catch (e) {
      console.warn('[ObsidianPrismLoader] teardown error:', e);
    }
    window.__AG_PRISM_MOBILE_LOADED__ = false;
  }

  function loadBuiltinJs() {
    teardownCurrent();
    applyLiveCss(null);
    currentMeta.mode = 'builtin';
    currentMeta.updatedAt = APK_BUILD_TS.indexOf('__PRISM_') === 0 ? '' : APK_BUILD_TS;
    return new Promise(function (resolve, reject) {
      var old = document.getElementById('ag-prism-m-builtin-js-exec');
      if (old) old.remove();
      var s = document.createElement('script');
      s.id = 'ag-prism-m-builtin-js-exec';
      s.src = './obsidian-prism-mobile.js?t=' + Date.now();
      s.onload = function () { resolve(); };
      s.onerror = function (err) { reject(err); };
      document.head.appendChild(s);
    });
  }

  function runLiveBundle(bundle) {
    if (!bundle || !bundle.js || bundle.js.length < 500) {
      return loadBuiltinJs();
    }
    teardownCurrent();
    applyLiveCss(bundle.css || '');
    currentMeta.mode = bundle.mode || 'local';
    currentMeta.updatedAt = bundle.updatedAt || '';
    if (bundle.localUrl) currentMeta.localUrl = bundle.localUrl;
    try {
      var fn = new Function(bundle.js + '\n//# sourceURL=obsidian-prism-mobile-live.js');
      fn();
      return Promise.resolve();
    } catch (err) {
      console.error('[ObsidianPrismLoader] Live JS crashed, falling back to builtin:', err);
      return loadBuiltinJs();
    }
  }

  function fetchTextWithTimeout(url, timeoutMs) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 8000) : null;
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    return fetch(url + sep + '_t=' + Date.now(), {
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function hotReloadFromBase(baseUrl, mode, timeoutMs) {
    var cleanBase = String(baseUrl || DEFAULT_LOCAL_URL).replace(/\/+$/, '');
    return Promise.all([
      fetchTextWithTimeout(cleanBase + '/obsidian-prism-mobile.css', timeoutMs),
      fetchTextWithTimeout(cleanBase + '/obsidian-prism-mobile.js', timeoutMs)
    ]).then(function (results) {
      var css = results[0];
      var js = results[1];
      if (!js || js.indexOf('__AG_PRISM_MOBILE_LOADED__') === -1) {
        throw new Error('Invalid plugin JS payload');
      }
      var bundle = {
        css: css,
        js: js,
        mode: mode,
        localUrl: mode === 'local' ? cleanBase : currentMeta.localUrl,
        updatedAt: new Date().toISOString()
      };
      return idbSet(LIVE_KEY, bundle).then(function () {
        return runLiveBundle(bundle).then(function () {
          return bundle;
        });
      });
    });
  }

  window.__AG_PRISM_HOT__ = {
    defaultRepo: DEFAULT_REPO.indexOf('__PRISM_') === 0 ? '' : DEFAULT_REPO,
    buildTs: APK_BUILD_TS.indexOf('__PRISM_') === 0 ? '' : APK_BUILD_TS,
    getInfo: function () {
      return Object.assign({}, currentMeta);
    },
    reloadFromLocal: function (baseUrl) {
      return hotReloadFromBase(baseUrl || currentMeta.localUrl || DEFAULT_LOCAL_URL, 'local', 4000);
    },
    reloadFromCloud: function (repo) {
      var r = String(repo || window.__AG_PRISM_HOT__.defaultRepo || '').trim()
        .replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
      if (!r) return Promise.reject(new Error('No GitHub repo configured'));
      var rawBase = 'https://raw.githubusercontent.com/' + r + '/main/src';
      return hotReloadFromBase(rawBase, 'cloud', 15000);
    },
    resetToBuiltin: function () {
      return idbDel(LIVE_KEY).then(function () {
        return loadBuiltinJs();
      });
    }
  };

  // Boot sequence: load saved live plugin from IndexedDB if present, else builtin
  idbGet(LIVE_KEY).then(function (saved) {
    if (saved && saved.js) {
      return runLiveBundle(saved);
    }
    return loadBuiltinJs();
  }).catch(function () {
    return loadBuiltinJs();
  });
})();
