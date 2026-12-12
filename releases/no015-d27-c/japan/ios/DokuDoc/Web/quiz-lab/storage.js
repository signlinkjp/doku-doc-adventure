/* DOKU DOC ADVENTURE!! — quiz-lab storage adapter.
 *
 * QL-007's ui.js keeps its own history under `doku.quiz.lab.QL006` in localStorage
 * (and reads the older QL001–QL005 keys once, for migration). The game save
 * (`poison-world-001-japan-d20` / native SaveStore) is never touched.
 *
 * In the iOS app the page is loaded from file://, where WKWebView does not persist
 * localStorage across launches. When the native `dokuQuizSave` handler is present this
 * adapter swaps `window.localStorage` for a write-through shim: the shim is hydrated from
 * `window.__dokuQuizNative` (injected by AppDelegate at document start) and every write is
 * posted to the native QuizStore, so quiz progress survives relaunch. Browsers and Safari
 * keep the real localStorage; a device with neither still gets an in-memory lab.
 */
(function (root) {
  'use strict';
  var PREFIX = 'doku.quiz.lab.';
  var FLUSH_MS = 120;
  var bridge = function () {
    try { return root.webkit && root.webkit.messageHandlers && root.webkit.messageHandlers.dokuQuizSave; }
    catch (e) { return null; }
  };
  var snapshot = function () {
    var s = root.__dokuQuizNative;
    if (!s || typeof s !== 'object' || !s.items || typeof s.items !== 'object') return {};
    var out = {};
    for (var k in s.items) {
      if (Object.prototype.hasOwnProperty.call(s.items, k) && k.indexOf(PREFIX) === 0 &&
          typeof s.items[k] === 'string') out[k] = s.items[k];
    }
    return out;
  };
  function probe() {
    try {
      var ls = root.localStorage;
      if (!ls) return false;
      var k = 'doku.quiz.probe';
      ls.setItem(k, '1');
      var ok = ls.getItem(k) === '1';
      ls.removeItem(k);
      return ok;
    } catch (e) { return false; }
  }
  function install(mode) {
    var snap = snapshot();
    var items = new Map(Object.keys(snap).map(function (k) { return [k, snap[k]]; }));
    var timer = null, posted = 0, lastError = '';
    function payload() {
      var out = {};
      items.forEach(function (v, k) { out[k] = v; });
      return JSON.stringify({ version: 1, items: out });
    }
    function push() {
      var h = bridge();
      if (!h) return false;
      try { h.postMessage(payload()); posted++; return true; }
      catch (e) { lastError = String(e); return false; }
    }
    function schedule() {
      if (!bridge()) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; push(); }, FLUSH_MS);
    }
    var api = {
      getItem: function (k) { k = String(k); return items.has(k) ? items.get(k) : null; },
      setItem: function (k, v) { items.set(String(k), String(v)); schedule(); },
      removeItem: function (k) { items.delete(String(k)); schedule(); },
      clear: function () { items.clear(); schedule(); },
      key: function (n) { var ks = [...items.keys()]; return n >= 0 && n < ks.length ? ks[n] : null; }
    };
    Object.defineProperty(api, 'length', { get: function () { return items.size; } });
    try {
      Object.defineProperty(root, 'localStorage', { configurable: true, get: function () { return api; } });
    } catch (e) { return false; }
    root.DokuQuizStorage = {
      mode: mode,
      flush: function () { if (timer) { clearTimeout(timer); timer = null; } return push(); },
      keys: function () { return [...items.keys()]; },
      posts: function () { return posted; },
      error: function () { return lastError; }
    };
    var flushNow = function () { root.DokuQuizStorage.flush(); };
    root.addEventListener('pagehide', flushNow);
    root.document && root.document.addEventListener('visibilitychange', function () {
      if (root.document.hidden) flushNow();
    });
    return true;
  }
  var mode = 'local';
  if (bridge()) mode = install('native') ? 'native' : 'local';
  else if (!probe()) mode = install('memory') ? 'memory' : 'local';
  if (!root.DokuQuizStorage) {
    root.DokuQuizStorage = { mode: mode, flush: function () { return false; }, keys: function () { return []; }, posts: function () { return 0; }, error: function () { return ''; } };
  }
})(typeof globalThis === 'undefined' ? this : globalThis);
