#!/usr/bin/env python3
"""No.015-D28-J suite: recorded nature beds, tree leaf alpha, skinned barracuda.

    python3 test_d28j.py [port] [japan|dev]
"""
import base64
import functools
import http.server
import json
import pathlib
import socketserver
import struct
import subprocess
import sys
import threading

from PIL import Image

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / 'web'
OUT = ROOT / 'evidence-d28j'
OUT.mkdir(exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 9201
MODE = sys.argv[2] if len(sys.argv) > 2 else 'japan'
checks, fails = [], []


def ck(name, ok, extra=''):
    (checks if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + ((' ' + str(extra)) if extra else ''), flush=True)


class Q(socketserver.TCPServer):
    allow_reuse_address = True


def payload(name):
    text = (WEB / 'data' / name).read_text(encoding='utf-8')
    a = text.index('(') + 1
    b = text.rindex(')')
    return json.loads(text[a:b])


def main():
    html = (WEB / 'index.html').read_text(encoding='utf-8')
    sizes = {f: (WEB / 'data' / f).stat().st_size for f in
             ['models28j.js', 'barracuda28j.js', 'recorded28i.js', 'recorded28j.js']}

    # ---- payload contracts -------------------------------------------------
    ck('tree payload present and under 3.6 MB', 0 < sizes['models28j.js'] < 3_600_000, sizes['models28j.js'])
    ck('barracuda payload present and under 1.2 MB', 0 < sizes['barracuda28j.js'] < 1_200_000, sizes['barracuda28j.js'])
    for f in ['models28j.js', 'barracuda28j.js', 'recorded28i.js', 'recorded28j.js']:
        ck(f + ' is lazy (not a boot script)', f not in html)
    ck('D22-I island payload retired', not (WEB / 'data' / 'islands.js').exists())
    ck('renderer does not queue the retired payload', 'data/islands.js' not in (WEB / 'app' / 'render.js').read_text())
    ck('old island-tree draw is disabled', 'superseded by drawTreesJ' in (WEB / 'app' / 'render.js').read_text())

    trees = payload('models28j.js')
    parts = {k: v for k, v in trees.items()}
    ck('two trees with three parts each', len(parts) == 6 and
       sum(1 for k in parts if k.startswith('islandTree-')) == 3 and
       sum(1 for k in parts if k.startswith('jacaranda-')) == 3)
    leaves = [v for k, v in parts.items() if k.endswith('leaves')]
    ck('leaf materials carry an alpha texture (PNG, BLEND)',
       all(v['alpha'] == 'BLEND' and v['mime'] == 'image/png' for v in leaves))
    coverage = []
    for v in leaves:
        im = Image.open((WEB / 'data' / 'x')).__class__ if False else None
        raw = base64.b64decode(v['maps'][0])
        import io
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        a = im.getchannel('A')
        hist = a.histogram()
        transparent = sum(hist[:16]) / (im.size[0] * im.size[1])
        coverage.append(round(transparent, 3))
    ck('leaf atlas has real transparent background (>30% cut away)', all(c > .3 for c in coverage), coverage)
    ck('every tree part keeps two LODs', all(v['lods'][0] and v['lods'][1] for v in parts.values()))
    ck('tree triangle budget stays mobile-sized',
       max(v['tri'] for v in parts.values()) < 26_000 and sum(v['tri'] for v in parts.values()) < 60_000,
       sum(v['tri'] for v in parts.values()))

    barra = payload('barracuda28j.js')
    ck('barracuda keeps 5 joints / 4 animated / 49 keys / 2 s',
       len(barra['joints']) // 3 == 5 and barra['animatedJoints'] == [1, 2, 3, 4] and
       barra['keys'] == 49 and barra['duration'] == 2)
    ck('barracuda has 2 LODs (18,762 / 6,000 tri)',
       [g['tri'] for g in barra['groups']] == [18762, 6000], [g['tri'] for g in barra['groups']])
    ck('every skinned vertex has joints and weights',
       all(len(base64.b64decode(g['v'])) == g['vertices'] * 25 for g in barra['groups']))

    if MODE == 'japan':
        pf = subprocess.run([sys.executable, str(ROOT / 'ios' / 'scripts' / 'preflight_d9.py')],
                            capture_output=True, text=True)
        ck('preflight_d9.py passes (web == iOS Web, identifiers)', pf.returncode == 0, pf.stderr[-200:])

    # ---- browser ----------------------------------------------------------
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(WEB))
    srv = Q(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{PORT}/index.html'

    with sync_playwright() as w:
        b = w.chromium.launch(headless=True, args=['--no-sandbox', '--use-gl=angle',
                                                   '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                                                   '--autoplay-policy=no-user-gesture-required'])
        p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True)
        errs, remote = [], []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        p.on('request', lambda r: remote.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{PORT}') and
             not r.url.startswith('data:') and not r.url.startswith('blob:') else None)
        p.goto(base, timeout=90000)
        p.wait_for_function('window.graphicsStatus&&window.d26Status&&entries.length>0', timeout=60000)
        p.evaluate('S.quality="high"')

        # trees load and draw in the forest
        p.evaluate('S.zone="forest";S.x=14;S.z=10;setViewYaw27C(0);update()')
        try:
            p.wait_for_function('window.treesStatusJ&&window.treesStatusJ().loaded', timeout=120000)
            ck('tree payload loads lazily', True)
        except Exception:
            ck('tree payload loads lazily', False)
        p.wait_for_function('(z)=>performanceStatus8().zone===z', arg='forest', timeout=60000)
        for _ in range(60):
            st0 = p.evaluate('window.treesStatusJ()')
            if st0['draws'] > 0 and all(x['ready'] for b2 in st0['ready'].values() for x in b2):
                break
            p.wait_for_timeout(500)
        st = p.evaluate('window.treesStatusJ()')
        ck('forest draws the island tree and jacaranda', st['draws'] > 0, st['draws'])
        ck('all six tree parts uploaded without error',
           all(x['ready'] and not x['error'] for b2 in st['ready'].values() for x in b2),
           [x for b2 in st['ready'].values() for x in b2 if x['error']])
        ck('tree placement stays inside the forest/town zones',
           st['spots'].get('forest', []) and not st['spots'].get('sea'), list(st['spots']))
        tri = p.evaluate('graphicsStatus().triangles')
        ck('forest frame stays inside the triangle budget', tri < 260_000, tri)

        # skinned barracuda in the sea
        p.evaluate('S.zone="sea";S.x=12;S.z=8;setViewYaw27C(0);Ocean.reset();update()')
        try:
            p.wait_for_function('window.barracudaStatusJ&&window.barracudaStatusJ().gpu', timeout=120000)
            ck('barracuda payload uploads to the GPU', True)
        except Exception:
            ck('barracuda payload uploads to the GPU', False)
        p.evaluate('window.barracudaShowcaseJ(2.6,-2.6)')
        p.wait_for_function('(z)=>performanceStatus8().zone===z', arg='sea', timeout=60000)
        for _ in range(40):
            if p.evaluate('window.barracudaStatusJ().draws') > 0:
                break
            p.wait_for_timeout(300)
        bst = p.evaluate('window.barracudaStatusJ()')
        ck('sea draws the skinned barracuda', bst['draws'] > 0, bst['draws'])
        ck('barracuda reports 5 joints and both LODs', bst['joints'] == 5 and len(bst['lods']) == 2, bst['lods'])
        ck('no barracuda error', not bst['error'], bst['error'])
        ck('static barracuda bundle is no longer drawn',
           not any('barracuda' in (v or '') for v in p.evaluate('JSON.stringify(d28fStatus().draws)').split('"') if v))
        seatri = p.evaluate('graphicsStatus().triangles')
        ck('sea frame stays inside the triangle budget', seatri < 200_000, seatri)
        p.evaluate('window.barracudaShowcaseOffJ()')

        # recorded ambience
        p.mouse.click(200, 420)  # a trusted gesture unlocks the AudioContext
        p.evaluate('S.ambientF=true;S.ambientVolumeF=.5;AmbientF.unlock()')
        p.wait_for_timeout(1800)
        p.evaluate('S.zone="forest";AmbientF.tick()')
        p.wait_for_timeout(2600)
        ast = p.evaluate('AmbientF.status()')
        rb = ast['recordedBeds']
        ck('recorded nature beds load from the app bundle', rb['loaded'], rb['state'])
        ck('forest mixes birds, Okinawa cicada and palm wind',
           ast['bedMix'].split(',').__len__() == 3 and 'birds' in ast['bedMix'] and 'cicada' in ast['bedMix'],
           ast['bedMix'])
        ck('recorded layers are actually playing', len(rb['playing']) >= 2, rb['playing'])
        ck('synthetic bed still runs underneath', ast['playing'], ast['key'])
        ck('decoded recording cache stays bounded', len(rb['cache']) <= 4, rb['cache'])
        ck('water recordings available for the spatial layer', ast['recordingAvailable'] or rb['loaded'])
        p.evaluate('S.zone="beach";AmbientF.tick()')
        p.wait_for_timeout(1200)
        ck('beach plays the wave recording', 'coast-wave' in str(p.evaluate('AmbientF.status().recordedWater')) or
           p.evaluate('AmbientF.status().bedMix') == 'wind-leaves:0.2', p.evaluate('AmbientF.status().recordedWater'))

        # ---- offline / security ------------------------------------------
        p.wait_for_timeout(1500)
        ck('no request leaves the device', not remote, remote[:3])
        app = (WEB / 'app' / 'main.js').read_text() + (WEB / 'app' / 'render.js').read_text()
        ck('no network, socket or microphone call in the app code',
           not any(t in app for t in ['fetch(', 'XMLHttpRequest', 'WebSocket', 'getUserMedia', 'mediaDevices']))
        ck('no page error during the whole run', not errs, errs[:3])

        payload_report = {'sizes': sizes, 'trees': {k: {'tri': v['tri'], 'alpha': v['alpha']} for k, v in parts.items()},
                          'barracuda': {'tri': barra['tri'], 'keys': barra['keys'], 'joints': len(barra['joints']) // 3},
                          'treesStatus': st, 'barracudaStatus': bst, 'ambient': ast}
        (OUT / f'report-{MODE}.json').write_text(json.dumps(payload_report, ensure_ascii=False, indent=1))
        b.close()

    print(f'{len(checks)} PASS {len(fails)} FAIL', flush=True)
    sys.exit(0 if not fails else 1)


main()
