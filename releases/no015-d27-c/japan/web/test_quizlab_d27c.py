#!/usr/bin/env python3
"""QL-007 integration suite for the D27-C main game (japan and development editions).

Verifies that the main game stays light, that the quiz lab is loaded only when the player
opens it, and that the whole loop works on an iPhone-sized screen:
menu / research lab / field guide -> lazy load -> 4 levels -> 3D observation -> 50-item
dictionary -> answer and result -> back to the main game. Writes screenshots to
`downloads/doku-doc-quiz-integrated-preview/`.

    python3 test_quizlab_d27c.py [port] [japan|dev]
"""
import base64
import functools
import hashlib
import http.server
import json
import os
import pathlib
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve()
WEB = HERE.parent
ROOT = WEB.parents[1]                      # releases/no015-d27-c
REPO = WEB.parents[3]                      # repository root
# preview images go to the user's download folder, never into the repository
SHOTS = pathlib.Path(os.environ.get('DOKU_PREVIEW_DIR', '/workspace/downloads/doku-doc-quiz-integrated-preview'))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8994
MODE = sys.argv[2] if len(sys.argv) > 2 else 'japan'
CHECKS, FAILS = [], []


def ck(name, ok, extra=''):
    (CHECKS if ok else FAILS).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + ((' ' + str(extra)) if extra else ''), flush=True)


class Q(socketserver.TCPServer):
    allow_reuse_address = True


def bank_question(page):
    return page.evaluate('''()=>{const b=window.DOKU_QUIZ_BANK;if(!b)return null;
      const h=document.querySelector('#quizLab h2');if(!h)return null;
      const q=b.questions.find(x=>x.prompt===h.textContent);if(!q)return null;
      return {id:q.id,level:q.level,type:q.type,answer:q.answer,model:q.model||null,
              hasDetail:!!(q.model&&b.models[q.model]&&b.models[q.model].detail)}}''')


def canvas_changes(page, action, timeout=10000):
    """Run action() and wait until the observation canvas is redrawn."""
    before = page.evaluate("document.querySelector('#quizLab .observation canvas').toDataURL()")
    action()
    try:
        page.wait_for_function("b=>document.querySelector('#quizLab .observation canvas').toDataURL()!==b",
                               arg=before, timeout=timeout)
        return True
    except Exception:
        return False


def answer_current(page):
    """Answer the question on screen correctly and confirm it."""
    q = bank_question(page)
    assert q, 'no question on screen'
    if q['type'] == 'match':
        page.evaluate('''a=>{document.querySelectorAll('#quizLab .pair select').forEach((s,i)=>{
          s.value=a[i];s.dispatchEvent(new Event('change'))})}''', q['answer'])
    else:
        for a in q['answer']:
            page.click('#quizLab button[data-id="%s"]' % a)
    page.get_by_role('button', name='回答を確定').click()
    page.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='正解！'", timeout=20000)
    return q


def shot(page, name):
    """Screenshot with retries; a busy WebGL field can refuse the compositor capture.
    Never hide the field canvas: the game would switch itself to 2D."""
    path = str(SHOTS / name)
    for attempt in range(3):
        try:
            page.screenshot(path=path, timeout=15000)
            return True
        except Exception:
            page.wait_for_timeout(400)
    try:
        cdp = page.context.new_cdp_session(page)
        result = cdp.send('Page.captureScreenshot', {'format': 'png', 'fromSurface': False, 'captureBeyondViewport': False})
        pathlib.Path(path).write_bytes(base64.b64decode(result['data']))
        return True
    except Exception:
        return False


def main():
    html = (WEB / 'index.html').read_text(encoding='utf-8')
    boot_files = ['data/curriculum.js', 'data/terrain-maps.js', 'data/habitat-d27b.js', 'data/habitat-d27c.js',
                  'app/explore-d27b.js', 'app/explore-d27c.js', 'app/motion-d27c.js', 'app/main.js', 'app/render.js']
    boot = sum((WEB / f).stat().st_size for f in boot_files)
    lab = WEB / 'quiz-lab'
    lab_files = {p.name: p.stat().st_size for p in lab.iterdir() if p.is_file()}
    lazy_lab = lab_files['bank.js'] + lab_files['models.js']

    ck('index.html stays under 64KB with the two new entries', len(html.encode()) < 64 * 1024, len(html.encode()))
    ck('boot payload unchanged and under 1.6MB', boot < 1_600_000, boot)
    ck('index.html loads no quiz-lab script (lazy only)',
       'quiz-lab/lab.js' not in html and 'quiz-lab/bank.js' not in html and 'quiz-lab/models.js' not in html)
    ck('index.html has the quick-menu entries', 'id="quizLabBtn"' in html and 'id="quizDictBtn"' in html)
    ck('quiz-lab payload is lazy and separate (0.9MB bank + 2.9MB meshes)',
       900_000 < lab_files['bank.js'] < 1_100_000 and 2_600_000 < lab_files['models.js'] < 3_200_000, lazy_lab)
    for name in ('engine.js', 'ui.js', 'observe3d.js'):
        ck(name + ' is byte-identical to QL-007',
           (lab / name).read_bytes() == (REPO / 'quiz' / name).read_bytes())

    # provenance: every shipped mesh resolves to its CC0 source with matching sha256
    manifest = json.loads((lab / 'models-manifest.json').read_text(encoding='utf-8'))
    resolved = all((REPO / 'quiz' / m['source_path']).is_file() and
                   hashlib.sha256((REPO / 'quiz' / m['source_path']).read_bytes()).hexdigest() == m['sha256']
                   for m in manifest['shipped'])
    ck('all 20 shipped meshes resolve with matching sha256', resolved and len(manifest['shipped']) == 20)
    ck('release_blocked meshes are excluded (8) and recorded',
       len(manifest['excluded']) == 8 and all(e['reason'] == 'release_blocked' for e in manifest['excluded']))

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(WEB))
    srv = Q(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/index.html' % PORT
    SHOTS.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as w:
        b = w.chromium.launch(headless=True, args=['--no-sandbox', '--use-gl=angle',
                                                  '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        errs, requests = [], []
        p.on('pageerror', lambda e: errs.append('page:' + str(e)))
        p.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        p.on('request', lambda r: requests.append(r.url.split('/')[-2:]))
        p.goto(base, timeout=90000)
        p.wait_for_function('window.graphicsStatus&&window.d26Status&&entries.length>0', timeout=60000)

        # ---------- 1. entry points and lazy load ----------
        ck('main game boots with no page error', not errs, errs[:2])
        ck('boot fetches no quiz-lab file', not p.evaluate('performance.getEntriesByType("resource").some(r=>r.name.indexOf("quiz-lab/")>=0)'))
        # D29 removed the manual 2D switch. Exercise the shipped 3D UI, never force
        # a hidden/disabled control or bypass the WebGL fallback in production.
        p.click('#menuToggle')
        ck('D29 manual 2D switch is hidden and disabled',
           p.locator('#view').count() == 1 and not p.locator('#view').is_visible()
           and p.locator('#view').is_disabled())
        ck('D29 world is active in WebGL at menu entry',
           p.evaluate("window.is3DActive() && window.graphicsStatus().renderer === 'WebGL'"))
        p.wait_for_timeout(250)
        shot(p, '01-menu-entry.png')
        ck('quick menu shows both entries', p.locator('#quizLabBtn').is_visible() and p.locator('#quizDictBtn').is_visible())
        p.click('#quizDictBtn')
        p.wait_for_function("window.DokuQuizLab&&DokuQuizLab.status().loaded&&document.querySelectorAll('#quizLab .lex-card').length>0", timeout=60000)
        loaded = p.evaluate('DokuQuizLab.status()')
        ck('payload loads on first open only (863 questions / 20 meshes / 50 dictionary)',
           loaded['questions'] == 863 and loaded['models'] == 20 and loaded['dictionary'] == 50, loaded)
        ck('bank carries no release_blocked mesh', p.evaluate('Object.values(DOKU_QUIZ_BANK.models).every(m=>!m.release_blocked)'))
        ck('every model reference in the bank resolves to a shipped mesh',
           p.evaluate('DOKU_QUIZ_BANK.questions.every(q=>!q.model||!!DOKU_QUIZ_BANK.models[q.model])'))
        ck('dictionary opens straight from the menu with 50 items',
           p.locator('#quizLab .lex-card').count() == 50)
        shot(p, '02-dictionary-50.png')
        p.get_by_role('searchbox').fill('テトロドトキシン')
        ck('dictionary search finds the component', p.locator('#quizLab .lex-card').count() == 1)
        shot(p, '03-dictionary-search.png')
        p.click('#labBack')
        p.wait_for_timeout(300)
        ck('back button returns to the main field', p.evaluate("document.getElementById('overlay').hidden") and not errs, errs[:2])

        # ---------- 2. field guide -> lab ----------
        p.click('#menuToggle')
        p.click('#book')
        p.wait_for_timeout(300)
        ck('field guide offers the lab and the 50-item dictionary',
           p.locator('#quizLabOpen').is_visible() and p.locator('#quizDictOpen').is_visible())
        shot(p, '04-book-entry.png')
        p.click('#quizLabOpen')
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=60000)
        ck('lab opens from the field guide', p.locator('#quizLab .level').count() == 4)
        counts = p.evaluate("[...document.querySelectorAll('#quizLab .level')].map(b=>b.textContent)")
        ck('four levels show the QL-007 totals 129/239/277/218',
           ['0/129' in counts[0], '0/239' in counts[1], '0/277' in counts[2], '0/218' in counts[3]].count(True) == 4, counts)
        shot(p, '05-lab-home.png')

        # ---------- 3. a full 初級 session with answers ----------
        p.locator('#quizLab .level').first.click()
        p.wait_for_function("document.querySelector('#quizLab .eyebrow')", timeout=20000)
        answered, models_seen, obs_ok, model_qs = [], set(), [], 0
        for _ in range(10):
            q = bank_question(p)
            if not q:                       # result screen reached early
                break
            assert q['level'] == 1, q
            if q['type'] == 'multi':
                ck('multi-select question renders all options',
                   p.locator('#quizLab button[data-id]').count() == 4)
            if q['model']:
                model_qs += 1
                try:
                    p.wait_for_selector('#quizLab .observation canvas', timeout=8000)
                    obs_ok.append(q['model'])
                except Exception:
                    pass
            answer_current(p)
            answered.append(q['id'])
            p.get_by_role('button', name='次の問題').click()
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='学習結果'", timeout=20000)
        ck('every 3D question in the session showed its observation', len(obs_ok) == model_qs, (model_qs, obs_ok))
        ck('初級 session answers 10 questions and shows the result',
           len(answered) == 10 and '/10 正解' in p.locator('#quizLab').inner_text(), len(answered))
        shot(p, '06-result.png')
        stored = p.evaluate("JSON.parse(localStorage.getItem('doku.quiz.lab.QL006')||'{}')")
        ck('history is stored under the QL-007 key (doku.quiz.lab.QL006)',
           set(answered).issubset(set(stored)) and all(stored[i]['unassisted'] >= 0 for i in answered), len(stored))
        ck('the game save keys are untouched (no quiz data merged in)',
           p.evaluate("['poison-world-001-japan-d20','poison-world-001'].every(k=>{const v=localStorage.getItem(k);return !v||!JSON.parse(v).quiz})"))
        p.get_by_role('button', name='難易度選択へ').click()
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=20000)
        ck('learned progress is reflected on the level buttons',
           '10/129' in p.locator('#quizLab .level').first.inner_text(), p.locator('#quizLab .level').first.inner_text())

        # ---------- 4. 3D observation questions (filter) ----------
        p.get_by_text('3D観察問題だけ', exact=True).click()
        p.locator('#quizLab .level').first.click()
        p.wait_for_selector('#quizLab .observation canvas', timeout=20000)
        q = bank_question(p)
        ck('3D filter serves a model question first', bool(q and q['model']), q)
        p.wait_for_selector('#quizLab .model-controls button', timeout=20000)
        p.wait_for_timeout(200)
        rot = canvas_changes(p, lambda: p.locator('#quizLab .model-controls button', has_text='右回転').first.click())
        ck('rotating the observation model redraws it', rot)
        if q and q['hasDetail']:
            det = canvas_changes(p, lambda: p.get_by_role('button', name='詳細表示').click())
            ck('detail toggle redraws the mesh', det)
            p.get_by_role('button', name='標準表示').click()
        ck('observation caption says it is not for species identification',
           '識別' in p.locator('#quizLab .observation').inner_text())
        shot(p, '07-question-3d.png')
        answer_current(p)
        p.get_by_role('button', name='次の問題').click()
        # count the remaining model questions in 初級 through a full pass
        seen = {q['model']}
        for _ in range(9):
            q = bank_question(p)
            if not q:
                break
            if q['model']:
                seen.add(q['model'])
            assert q['level'] == 1
            answer_current(p)
            p.get_by_role('button', name='次の問題').click()
        ck('初級 offers all 5 of its 3D observation questions', len(seen) == 5, sorted(seen))
        p.get_by_role('button', name='難易度選択へ').click()
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=20000)
        p.get_by_text('3D観察問題だけ', exact=True).click()

        # ---------- 5. 博士級 sanity (content still reachable) ----------
        p.locator('#quizLab .level').nth(3).click()
        p.wait_for_selector('#quizLab .eyebrow', timeout=20000)
        ck('博士級 opens with 博士級 questions', '博士級' in p.locator('#quizLab .eyebrow').inner_text())
        p.get_by_role('button', name='中断して難易度選択へ').click()
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=20000)
        ck('mobile layout has no horizontal overflow',
           p.evaluate("(()=>{const m=document.getElementById('modalBody');return m.scrollWidth<=m.clientWidth+2})()"))
        shot(p, '08-lab-home-progress.png')

        # ---------- 6. return to the field guide ----------
        p.click('#labBack')
        p.wait_for_timeout(400)
        ck('back from the lab returns to the field guide (not the field)',
           p.evaluate("!document.getElementById('overlay').hidden") and
           '図鑑' in p.evaluate("document.getElementById('modalTitle').textContent"),
           p.evaluate("document.getElementById('modalTitle').textContent"))
        shot(p, '09-back-to-book.png')

        # ---------- 7. research lab entry ----------
        p.click('#close')
        p.click('#menuToggle')
        p.click('#doctor')
        p.wait_for_timeout(300)
        p.evaluate("document.getElementById('docQuizLab').scrollIntoView()")
        shot(p, '10-doctor-entry.png')
        p.click('#docQuizLab')
        p.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=60000)
        ck('the doctor’s research lab opens the quiz lab', p.locator('#quizLab .level').count() == 4)
        p.click('#labBack')
        p.wait_for_timeout(300)
        ck('back from the lab returns to the research lab',
           p.evaluate("document.getElementById('modalTitle').textContent.indexOf('研究所')>=0"),
           p.evaluate("document.getElementById('modalTitle').textContent"))
        ck('no page error after the full main-game loop', not errs, errs[:3])
        p.close()

        # ---------- 8. iOS-style native persistence (no usable localStorage) ----------
        n = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        nerrs = []
        n.on('pageerror', lambda e: nerrs.append(str(e)))
        n.add_init_script("""
          Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new Error('localStorage unavailable on file://')}});
          window.__posted=[];
          window.__dokuQuizNative={version:1,items:{}};
          window.webkit={messageHandlers:{dokuQuizSave:{postMessage:m=>window.__posted.push(m)}}};
        """)
        n.goto(base, timeout=90000)
        n.wait_for_function('window.graphicsStatus&&entries.length>0', timeout=60000)
        n.click('#menuToggle')
        n.click('#quizLabBtn')
        n.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=60000)
        ck('storage adapter switches to the native store when localStorage is unusable',
           n.evaluate('DokuQuizStorage.mode') == 'native')
        n.locator('#quizLab .level').first.click()
        n.wait_for_function("document.querySelector('#quizLab .eyebrow')", timeout=20000)
        q = answer_current(n)
        n.wait_for_timeout(400)
        posted = n.evaluate('window.__posted')
        payload = json.loads(posted[-1]) if posted else {}
        hist = json.loads(payload.get('items', {}).get('doku.quiz.lab.QL006', '{}'))
        ck('each answer is written to the native bridge under the QL-007 key',
           hist.get(q['id'], {}).get('attempts') == 1, (q['id'], list(payload.keys())))
        ck('native payload keeps the game save out of the quiz file',
           set(payload.get('items', {})) == {'doku.quiz.lab.QL006'}, list(payload.get('items', {})))
        # relaunch with the stored snapshot
        snapshot = json.dumps({'version': 1, 'items': payload['items']}, ensure_ascii=False)
        n2 = b.new_page(viewport={'width': 390, 'height': 844})
        n2.add_init_script("""
          Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new Error('localStorage unavailable on file://')}});
          window.__dokuQuizNative=%s;
          window.webkit={messageHandlers:{dokuQuizSave:{postMessage(){}}}};
        """ % snapshot)
        n2.goto(base, timeout=90000)
        n2.wait_for_function('window.graphicsStatus&&entries.length>0', timeout=60000)
        n2.click('#menuToggle')
        n2.click('#quizLabBtn')
        n2.wait_for_function("(document.querySelector('#quizLab h2')||{}).textContent==='難易度を選択'", timeout=60000)
        ck('quiz progress is restored after relaunch',
           '1/129' in n2.locator('#quizLab .level').first.inner_text(),
           n2.locator('#quizLab .level').first.inner_text())
        ck('no page error in the native-storage run', not nerrs, nerrs[:2])
        n.close()
        n2.close()
        b.close()

    srv.shutdown()
    (ROOT / 'qa').mkdir(exist_ok=True)
    (ROOT / 'qa' / ('quizlab-report-%s.json' % MODE)).write_text(json.dumps(
        {'mode': MODE, 'pass': CHECKS, 'fail': FAILS, 'labPayload': lab_files,
         'bootPayload': boot, 'indexBytes': len(html.encode())}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(len(CHECKS), 'PASS', len(FAILS), 'FAIL', flush=True)
    return 1 if FAILS else 0


if __name__ == '__main__':
    sys.exit(main())
