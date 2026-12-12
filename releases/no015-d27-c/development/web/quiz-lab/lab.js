/* DOKU DOC ADVENTURE!! — 🧪 毒クイズラボ / 📖 毒成分辞典 (QL-007) の本編組み込み。
 *
 * 本編の起動（index.html + 9本の初期JS、約23KB + 1.3MB）には何も足さない。
 * メニュー・研究所・図鑑から開いた時にだけ、この小さなローダーが
 * quiz-lab/ のデータ（bank.js 0.9MB + models.js 2.9MB）とUIを遅延読込する。
 * 保存は QL-007 の独立キー（doku.quiz.lab.QL006）のまま。storage.js が
 * iOS の WKWebView ではネイティブ（QuizStore）へ書き抜けるようにする。
 */
(function (root) {
  'use strict';
  var BASE = 'quiz-lab/';
  var LABEL = 'quizLabStyle';
  var state = { loaded: false, loading: null, ui: null, app: null, mode: 'lab', back: null, opens: 0, screenObserver: null };

  var api = root.DokuQuizLab = {
    status: function () {
      return {
        loaded: state.loaded, loading: !!state.loading, opens: state.opens, mode: state.mode,
        storage: root.DokuQuizStorage ? root.DokuQuizStorage.mode : 'none',
        questions: state.loaded ? root.DOKU_QUIZ_BANK.questions.length : 0,
        models: state.loaded ? Object.keys(root.DOKU_QUIZ_BANK.models).length : 0,
        dictionary: state.loaded ? root.DOKU_QUIZ_BANK.dictionary.length : 0
      };
    }
  };

  function el(id) { return root.document.getElementById(id); }
  function addStyle() {
    if (root.document.getElementById(LABEL)) return;
    var l = root.document.createElement('link');
    l.id = LABEL; l.rel = 'stylesheet'; l.href = BASE + 'lab.css';
    root.document.head.append(l);
  }
  function addScript(src) {
    return new Promise(function (resolve, reject) {
      var s = root.document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(s); };
      s.onerror = function () { reject(new Error('quiz-lab: cannot load ' + src)); };
      root.document.head.append(s);
    });
  }
  /* 863問バンク・毒辞典・3D模型・採点エンジンは初回だけ読む（以降は端末内キャッシュ）。 */
  function ensure() {
    if (state.loaded) return Promise.resolve();
    if (state.loading) return state.loading;
    state.loading = Promise.resolve()
      .then(function () { addStyle(); return addScript(BASE + 'storage.js'); })
      .then(function () { return addScript(BASE + 'bank.js'); })
      .then(function () { return Promise.all([addScript(BASE + 'models.js'), addScript(BASE + 'engine.js'), addScript(BASE + 'observe3d.js')]); })
      .then(function () { state.loaded = true; })
      .catch(function (e) { state.loading = null; throw e; });
    return state.loading;
  }

  function shell(mode, backLabel) {
    return '<div class="labbar" data-no-translate><button id="labBack" type="button">← ' + backLabel + '</button>' +
      '<span class="labmeta">' + (mode === 'dict' ? '毒成分・作用 50項目' : '全863問 · 初級/中級/上級/博士級 · 3D観察') + '</span></div>' +
      '<p id="labLoading" class="labnote">読み込み中… 初回だけ約3.8MB（問題863問・毒辞典50項目・3D模型20点）を端末内から読みます。</p>' +
      '<section id="quizLab" class="quizlab" data-no-translate></section>';
  }

  function showError(err) {
    var q = el('quizLab');
    if (!q) return;
    q.innerHTML = '';
    var h = root.document.createElement('h2'); h.textContent = 'クイズラボを開けませんでした';
    var p = root.document.createElement('p'); p.className = 'note bad';
    p.textContent = '端末内のデータ（quiz-lab/）を読み込めませんでした。アプリを再起動して、もう一度お試しください。' + (err ? ' [' + err.message + ']' : '');
    q.append(h, p);
    var load = el('labLoading'); if (load) load.hidden = true;
  }

  function startUi(mode) {
    var host = el('quizLab');
    if (!host) return Promise.resolve();
    if (state.ui) { try { state.ui.remove(); } catch (e) { } }
    return addScript(BASE + 'ui.js').then(function (s) {
      state.ui = s;
      var load = el('labLoading'); if (load) load.hidden = true;
      watchScreen(host);
      if (mode === 'dict') {
        var button = Array.prototype.slice.call(host.querySelectorAll('button')).filter(function (b) {
          return b.textContent.indexOf('毒成分・作用辞典') === 0;
        })[0];
        if (button) button.click();
      }
    });
  }

  /* ui.js replaces the whole section per screen. Start each new screen at the top,
     otherwise a long screen (like the level list) leaves the next question scrolled away. */
  function watchScreen(host) {
    if (typeof MutationObserver === 'undefined' || !host) return;
    var head = '';
    var signature = function () {
      var first = host.firstElementChild;
      return first ? first.tagName + '|' + (first.textContent || '').slice(0, 60) : '';
    };
    head = signature();
    if (state.screenObserver) { try { state.screenObserver.disconnect(); } catch (e) { } }
    state.screenObserver = new MutationObserver(function () {
      var next = signature();
      if (next && next !== head) {
        head = next;
        var panel = host.closest('.panel');
        if (panel && panel.scrollTop > 0) panel.scrollTop = 0;
      }
    });
    state.screenObserver.observe(host, { childList: true, subtree: true, characterData: true });
  }

  /* mode: 'lab' = クイズラボ, 'dict' = 毒成分辞典。app = 本編の open/close、back = 戻り先の画面。 */
  api.open = function (mode, app) {
    state.mode = mode === 'dict' ? 'dict' : 'lab';
    state.app = app || state.app;
    if (!state.app || typeof state.app.open !== 'function') return Promise.reject(new Error('quiz-lab: main open() unavailable'));
    state.back = app && typeof app.back === 'function' ? app.back : null;
    state.opens++;
    var backLabel = state.mode === 'dict' ? '戻る' : '本編へ戻る';
    state.app.open(state.mode === 'dict' ? '📖 毒成分辞典' : '🧪 毒クイズラボ', shell(state.mode, backLabel), 'quizlab', true);
    var overlay = root.document.getElementById('overlay');
    if (overlay) overlay.classList.add('quizlab-open');
    var back = el('labBack');
    if (back) back.onclick = function () {
      var f = state.back;
      if (overlay) overlay.classList.remove('quizlab-open');
      state.app.close();
      if (f) f();
    };
    return ensure()
      .then(function () { return startUi(state.mode); })
      .catch(function (err) { showError(err); throw err; });
  };

  (function watchClose() {
    var overlay = root.document.getElementById('overlay');
    if (!overlay || typeof MutationObserver === 'undefined') return;
    new MutationObserver(function () {
      if (overlay.hidden) {
        overlay.classList.remove('quizlab-open');
        if (state.ui) { try { state.ui.remove(); } catch (e) { } state.ui = null; }
      }
    }).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
  })();
})(typeof globalThis === 'undefined' ? this : globalThis);
