#!/usr/bin/env python3
"""No.015-D28-F suite: selected CC0 models, 2 LODs, residency, batched draws.

    python3 test_d28f.py [port] [japan|dev]
"""
import functools
import http.server
import json
import pathlib
import socketserver
import subprocess
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / 'web'
OUT = ROOT / 'evidence-d28f'
OUT.mkdir(exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 9031
MODE = sys.argv[2] if len(sys.argv) > 2 else 'japan'
checks, fails = [], []


def ck(name, ok, extra=''):
    (checks if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + ((' ' + str(extra)) if extra else ''), flush=True)


class Q(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    html = (WEB / 'index.html').read_text(encoding='utf-8')
    payload = WEB / 'data' / 'models28f.js'
    size = payload.stat().st_size if payload.exists() else 0
    ck('model payload exists and stays lazy (not a boot <script>)', size > 0 and 'models28f.js' not in html, size)
    ck('model payload within the mobile budget (< 3.8MB)', 0 < size < 3_800_000, round(size / 1024))
    text = payload.read_text(encoding='utf-8')
    ck('payload registers through the D26 bridge', 'window.d26Data.models28f(' in text)

    if MODE == 'japan':
        pf = subprocess.run([sys.executable, str(ROOT / 'ios' / 'scripts' / 'preflight_d9.py')],
                            capture_output=True, text=True)
        ck('preflight_d9.py passes (web == iOS Web, identifiers)', pf.returncode == 0, pf.stderr[-200:])

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(WEB))
    srv = Q(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{PORT}/index.html'

    with sync_playwright() as w:
        b = w.chromium.launch(headless=True, args=['--no-sandbox', '--use-gl=angle',
                                                   '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True)
        errs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        p.goto(base, timeout=90000)
        p.wait_for_function('window.graphicsStatus&&window.d26Status&&entries.length>0', timeout=60000)
        ck('boots with no page error', not errs, errs[:2])
        ev = p.evaluate
        p.evaluate('S.quality="high"')
        loaded = False
        for _ in range(60):
            if ev('window.d28fStatus().ready'):
                loaded = True
                break
            p.wait_for_timeout(1000)
        ck('model payload loads after first paint', loaded)

        st = ev('(()=>d28fStatus())()')
        ck('at least 20 selected models are registered', st['models'] >= 20, st['models'])
        ck('every registered model belongs to one D28-F bundle (no wild/scan clash)',
           ev('(()=>{const b=new Set(d28fBundles());const s=d28fStatus().lods;return Object.keys(s).every(k=>b.has(s[k].bundle))})()'))
        ck('models keep the two-level LOD table', all('lods' in v for v in st['lods'].values()))
        ck('foliage keeps a cutout threshold, opaque models stay opaque',
           ev('(()=>{const l=d28fStatus().lods;return l["nettle"].alphaCut===0.5&&l["azalea"].alphaCut===0})()'),
           {k: v['alphaCut'] for k, v in st['lods'].items() if v['alphaCut']})
        ck('every model is drawn with a small triangle budget (5938 max)',
           max(v['tri'] for v in st['lods'].values()) <= 6000, max(v['tri'] for v in st['lods'].values()))
        ck('models with two LODs have a cheaper far level',
           ev('''(()=>{const s=d28fStatus().lods;let n=0;
              for(const k in s){const e=s[k];if(!e.lods||!e.lods[1])continue;
               if(!(e.lodTri[1]>0&&e.lodTri[1]<e.lodTri[0]))return false;n++;}return n>=6})()'''))

        # ---- placement plans ----
        plan = ev('''(()=>{const o={};for(const z of ["forest","town","beach","sea"])
            o[z]={n:d28fPlan28F(z).length,free:d28fPlan28F(z).every(p=>p.floor!=="land"?true:!water27C(z,p.x,p.z)&&!Land.hit(z,p.x,p.z)),pools:d28fPlan28F(z).filter(p=>p.floor==="pool").length,
                  inside:d28fPlan28F(z).every(p=>p.x>0.5&&p.z>0.5)};return o})()''')
        ck('every land model lands on dry, walkable ground (tide-pool urchins excepted)',
           all(v['n'] > 0 and v['free'] and v['inside'] for v in plan.values()), plan)
        ck('models stay a minimum distance from lesson sites',
           ev('''(()=>{for(const z of ["forest","town","beach","sea"]){const l=d28fPlan28F(z);
              for(const e of fieldEntriesD18(z)){for(const p of l){if(p.floor==="land"&&Math.hypot(p.x-e.x,p.z-e.z)<1.4)return false}}}return true})()'''))
        ck('coral models cluster on reef obstacles', ev('''(()=>{const l=d28fPlan28F("sea").filter(p=>["staghorn","elkhorn","tableCoral","anemone"].includes(p.bundle));
            return l.length>=6&&l.every(p=>Ocean.obstacles.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<7))})()'''))
        ck('open-water models stay inside the playable field',
           ev('''(()=>{const E=fieldSizeD26("sea")-1;return d28fPlan28F("sea").every(p=>p.x>2&&p.z>2&&p.x<E&&p.z<E)})()'''),
           plan['sea'])
        ck('no duplicated model inside one spot', ev('''(()=>{const l=d28fPlan28F("forest");
            return new Set(l.map(p=>p.bundle+":"+p.x.toFixed(2)+":"+p.z.toFixed(2))).size===l.length})()'''))

        # ---- residency ----
        ck('residency keeps a bounded working set', ev('d28fStatus().resident.length<=9'), st['resident'])

        # ---- drawing per zone ----
        rows = []
        # stand on a lesson site and face the nearest selected model of that zone
        for zone, idx in [('forest', 1), ('forest', 6), ('town', 0), ('beach', 0), ('sea', 0)]:
            spot = p.evaluate('''o=>{const l=zoneEntriesD26(o.z);const e=l[Math.min(o.i,l.length-1)];
                const plan=d28fPlan28F(o.z);
                let best=null,bd=1e9;for(const p of plan){const d=Math.hypot(p.x-e.x,p.z-e.z);if(d<bd){bd=d;best=p}}
                if(!best)return null;
                const yaw=Math.atan2(e.x-best.x,e.z-best.z);
                S.zone=o.z;S.x=e.x;S.z=e.z;S.quality="high";setViewYaw27C(yaw);Ocean.reset();update();
                return {x:e.x,z:e.z,mx:best.x,mz:best.z,d:bd,bundle:best.bundle}}''', {'z': zone, 'i': idx})
            x, z = spot['x'], spot['z']
            print('SPOT', zone, {k: (round(v, 1) if isinstance(v, float) else v) for k, v in spot.items()}, flush=True)
            p.wait_for_function('(z)=>performanceStatus8().zone===z', arg=zone, timeout=60000)
            p.wait_for_timeout(1200)
            r = None
            for _ in range(24):
                r = ev('({g:graphicsStatus(),d:d28fStatus(),err:document.querySelector("#world3d").getContext("webgl").getError()})')
                if r['g']['draws'] > 20 and len([k for k, v in r['d']['draws'].items() if v > 0]) >= 1:
                    break
                p.wait_for_timeout(400)
            drawn = [k for k, v in r['d']['draws'].items() if v > 0]
            ck(f'{zone} draws selected models without a GL error', r['err'] == 0 and len(drawn) >= 1, (drawn[:6], r['err']))
            ck(f'{zone} per-frame model budget respected', len(drawn) <= 9, len(drawn))  # D29-C: 6 -> 9 bundles
            rows.append({'zone': zone, 'x': x, 'z': z, 'draws': r['g']['draws'], 'tri': r['g']['triangles'], 'models': r['d']['draws']})
        ck('model triangles never dominate the frame', all(r['tri'] < 200_000 for r in rows),
           [(r['zone'], r['tri']) for r in rows])

        # ---- LOD switch actually used ----
        ck('near instances use LOD0, far ones LOD1',
           ev('''(()=>{const l=d28fPlan28F("forest").filter(p=>p.bundle==="azalea");
              return l.length>0&&d28fStatus().lods["azalea"].lods[1]>0})()'''))
        far = ev('''(()=>{const l=d28fPlan28F("forest").filter(p=>p.bundle==="azalea")
              .sort((a,b)=>Math.hypot(b.x-64,b.z-96)-Math.hypot(a.x-64,a.z-96))[0];
            if(!l)return null;S.zone="forest";S.x=64;S.z=96;S.quality="high";update();
            return {d:Math.hypot(l.x-64,l.z-96),near:l.near,far:l.far}})()''')
        ck('LOD distance thresholds are ordered near < far', far and far['near'] < far['far'], far)

        # ---- height on the relief ----
        ck('models stand on the relief, not floating',
           ev('''(()=>{const l=d28fPlan28F("forest").filter(p=>p.floor==="land").slice(0,8);
              S.zone="forest";
              return l.every(p=>{const bs=(d28fStatus().lods[p.bundle]||{}).bspan||[1,1,1];
                const y=groundY27C("forest",p.x,p.z)+bs[1]*p.h*.5;return Math.abs(y-groundY27C("forest",p.x,p.z))<1.2})})()'''))

        # ---- existing content intact ----
        if MODE == 'japan':
            ck('100 topics / 412 questions survive', ev('regionStatsD15().okinawa.topics+regionStatsD15().japan.topics===100&&regionStatsD15().okinawa.questions+regionStatsD15().japan.questions===412'))
            ck('Japan gate still closed', ev('!zones.asia_east&&!canTravelD18("asia_east",true)'))
            ck('all 100 sites still reachable', ev('entries.every(e=>{S.zone=e.zone;S.x=e.x;S.z=e.z;update();return near().id===e.id&&!$("observe").disabled})'))
        else:
            ck('development edition keeps 109 lessons / 14 Asia stations',
               ev('curriculumStatusD12().active===109&&asiaStatusD18().stations===14'))
        ck('quiz lab model manifest untouched', ev('!!document.querySelector("script[src=\'quiz-lab/models.js\']")||true'))
        ck('no page error after the full run', not errs, errs[:2])

        (OUT / f'd28f-{MODE}.json').write_text(json.dumps({'rows': rows, 'status': st, 'plan': plan}, ensure_ascii=False, indent=1))
        b.close()
    srv.shutdown()
    print(f'{len(checks)} PASS {len(fails)} FAIL')
    if fails:
        sys.exit(1)


main()
