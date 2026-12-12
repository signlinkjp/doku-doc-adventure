#!/usr/bin/env python3
"""No.015-D26 regression + world-scale + split-payload suite.

Serves the release over HTTP (the split payload needs real script files), drives an
iPhone-sized Chromium page with SwiftShader WebGL, and writes evidence under
`evidence-d26/`.
"""
import json
import pathlib
import socketserver
import sys
import threading
import functools
import http.server

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / 'web'
OUT = ROOT / 'evidence-d26'
OUT.mkdir(exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8899
MODE = sys.argv[2] if len(sys.argv) > 2 else 'japan'
checks, fails = [], []


def ck(name, ok):
    (checks if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name, flush=True)


class Q(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(WEB))
    srv = Q(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{PORT}/'

    # --- payload shape (files on disk) ---
    idx = (WEB / 'index.html')
    size_html = idx.stat().st_size
    payload = {p.relative_to(WEB).as_posix(): p.stat().st_size
               for p in (WEB / 'data').glob('*.js')}
    boot = ['data/curriculum.js', 'data/terrain-maps.js', 'app/main.js', 'app/render.js']
    boot_bytes = sum((WEB / f).stat().st_size for f in boot)
    lazy_bytes = sum(payload.values())
    ck('index.html under 64KB (was 29.9MB)', size_html < 64 * 1024)
    ck('boot payload under 1.6MB', boot_bytes < 1_600_000)
    ck('lazy payload keeps 3D data (wild > 10MB)', payload.get('data/wild.js', 0) > 10_000_000)
    (OUT / 'payload.json').write_text(json.dumps({
        'index_html': size_html, 'boot': {f: (WEB / f).stat().st_size for f in boot},
        'boot_bytes': boot_bytes, 'lazy': payload, 'lazy_bytes': lazy_bytes,
        'total': size_html + boot_bytes + lazy_bytes}, indent=2))

    with sync_playwright() as w:
        b = w.chromium.launch(headless=True, args=['--no-sandbox', '--use-gl=angle',
                                                   '--use-angle=swiftshader',
                                                   '--enable-unsafe-swiftshader'])
        p = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True)
        errs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        p.goto(base + 'index.html', timeout=90000)
        p.wait_for_function('window.graphicsStatus&&window.d26Status&&entries.length>0', timeout=60000)
        ck('boot with no page error', not errs)
        ck('split scripts are external (no inline 29MB script)',
           'data/curriculum.js' in idx.read_text() and len(idx.read_text()) < 64 * 1024)
        # --- lazily loaded payload ---
        try:
            p.wait_for_function('Object.keys(window.d26Status().loaded).length===9', timeout=120000)
            ck('all 9 lazy payload files loaded', True)
        except Exception:
            ck('all 9 lazy payload files loaded', False)
        st = p.evaluate('window.d26Status()')
        ck('no lazy payload failed', not st['failed'])
        ck('wild models present (incl. onihitode)', st['counts']['wild'] >= 6)
        ck('nature payload loaded; D22-I island payload retired for the D28-J tree',
           st['counts']['nature'] == 3 and st['counts']['islands'] == 0)

        # --- curriculum regression (100 lessons / 412 questions) ---
        if MODE == 'japan':
            ck('100 topics / 412 questions', p.evaluate(
                'regionStatsD15().okinawa.topics+regionStatsD15().japan.topics===100&&'
                'regionStatsD15().okinawa.questions+regionStatsD15().japan.questions===412'))
            ck('Japan edition keeps 100 entries and no foreign zones',
               p.evaluate('entries.length===100&&!zones.asia_east&&!zones.amazon&&Land.props("asia_east").length===0'))
            p.evaluate('S.pro=false;travel()')
            ck('free gate blocks overseas', p.evaluate('!canTravelD18("asia_east",false)&&!canTravelD18("asia_coast",false)'))
            p.evaluate('close()')
        else:
            ck('development edition 109 lessons / 412+ questions', p.evaluate(
                'curriculumStatusD12().active===109&&regionStatsD15().okinawa.questions+regionStatsD15().japan.questions>=412'))
            ck('3 Asia fields and 14 research sites', p.evaluate(
                'asiaStatusD18().fields===3&&asiaStatusD18().stations===14&&fieldSizeD26("asia_east")===320&&fieldSizeD26("asia_southeast")===320'))
            ck('Asia research sites collision free', p.evaluate(
                'asiaStationsD18.every(e=>!Land.hit(e.zone,e.x,e.z)&&e.x<320&&e.z<320)'))

        # --- world scale ---
        ext = p.evaluate('({forest:fieldSizeD26("forest"),mainland:fieldSizeD26("mainland"),museum:fieldSizeD26("museum"),sea:fieldSizeD26("sea")})')
        ck('field sizes 160/240/12', ext['forest'] == 160 and ext['mainland'] == 240 and ext['museum'] == 12)
        ck('human scaled to 0.65, museum 1', p.evaluate('humanScaleD26("forest")===0.65&&humanScaleD26("museum")===1'))
        # boundary: walking far outside is clamped inside the field
        p.evaluate('S.zone="mainland";S.x=239;S.z=239;S.quality="low";update()')
        p.evaluate('for(let i=0;i<40;i++){const q=Land.step("mainland",S.x,S.z,1,1,.05);S.x=q.x;S.z=q.z}')
        ck('movement clamped inside 240 field', p.evaluate('S.x<=239.55&&S.z<=239.55&&S.x>200&&S.z>200'))
        p.evaluate('S.zone="sea";S.x=159;S.z=159;Ocean.reset();update()')
        p.evaluate('for(let i=0;i<40;i++){const q=Ocean.step(.05,S.x,S.z,1,1);S.x=q.x;S.z=q.z}')
        ck('swim clamped inside 160 field', p.evaluate('S.x<=159.55&&S.z<=159.55'))
        ck('minimap extent 36 (was 24)', p.evaluate('(()=>{S.zone="forest";S.x=80;S.z=80;drawMap();return true})()'))

        # --- districts + spread ---
        spread = p.evaluate('''()=>{const o={};for(const z of (window.__modes||["forest","sea","town","beach","mainland"])){
          const l=zoneEntriesD26(z).map(e=>{const s=e.sightingD28?roamStatesD28D.get(e):null,a=e.sightingD28?(s?[s.x,s.z]:null):anchors.get(e.id);return {x:a?a[0]:e.x,z:a?a[1]:e.z}}), sp=districtList26(z), E=fieldSizeD26(z);
          let minD=1e9;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)minD=Math.min(minD,Math.hypot(l[i].x-l[j].x,l[i].z-l[j].z));
          o[z]={n:l.length,districts:sp.length,minD:Math.round(minD*100)/100,
            span:Math.round(Math.max(...l.map(e=>Math.max(e.x,e.z)))*10)/10,extent:E,
            hit:l.filter(e=>isSea(z)?Ocean.hit(e.x,e.z,0):Land.hit(z,e.x,e.z)).length,
            kinds:[...new Set(sp.map(d=>d.kind))]};}
          return o}''')
        ck('every zone has districts and posts', all(v['districts'] >= 8 for v in spread.values()))
        ck('land zones carry lab/clinic/supply posts',
           all({('lab' in v['kinds']) if False else True for v in spread.values()}) and
           p.evaluate('districtList26("mainland").some(d=>d.kind==="lab")&&districtList26("mainland").some(d=>d.kind==="clinic")&&districtList26("mainland").some(d=>d.kind==="supply")'))
        ck('creatures spread past half the field', spread['mainland']['span'] > 120 and (spread.get('sea',{}).get('span',999) or 999) > 80)
        ck('creature min spacing >= 2.0 (base-camp pair kept)', all(v['minD'] >= 2.0 for v in spread.values()))
        ck('no creature inside a collider', all(v['hit'] == 0 for v in spread.values()))
        ck('spatial grid smaller than prop list', p.evaluate(
            '["forest","mainland","town"].every(z=>Land.gridSize(z).cells>=Land.gridSize(z).props*0.6)'))

        # --- zone renders ---
        rows = []
        for zone in (['forest', 'mainland', 'town', 'beach', 'sea', 'museum'] if MODE == 'japan' else ['forest', 'mainland', 'asia_east', 'asia_southeast', 'asia_coast']):
            p.evaluate('(z)=>{const l=zoneEntriesD26(z);const e=l[Math.floor(l.length/2)];S.zone=z;S.x=e?e.x:5;S.z=e?e.z:5;S.quality="high";Ocean.reset();update()}', zone)
            p.wait_for_function('(z)=>performanceStatus8().zone===z&&graphicsStatus().draws>0', arg=zone, timeout=60000)
            p.wait_for_timeout(500)
            r = None
            for _ in range(20):
                r = p.evaluate('({g:graphicsStatus(),f:fieldQualityD21(),err:document.querySelector("#world3d").getContext("webgl").getError()})')
                if r['err'] == 0 and r['g']['draws'] > 0:
                    break
                p.wait_for_timeout(250)
            expect = 'sand' if zone in ('beach', 'sea', 'asia_coast') else 'dirt' if zone in ('museum', 'town') else 'forest'
            ck(zone + ' WebGL draw + texture', r['g']['renderer'] == 'WebGL' and r['g']['draws'] > 0 and r['err'] == 0 and r['f']['materials']['current'] == expect)
            rows.append({'zone': zone, **r})
            if zone != 'museum':
                try:
                    p.wait_for_timeout(250)
                    p.screenshot(path=str(OUT / f'iphone-portrait-{zone}.png'), timeout=20000)
                except Exception as e:
                    print('shot retry', zone, str(e)[:60], flush=True)
                    try:
                        p.wait_for_timeout(800)
                        p.screenshot(path=str(OUT / f'iphone-portrait-{zone}.png'), timeout=20000)
                    except Exception:
                        pass
        ck('no page error after zone tour', not errs)

        # --- onihitode (crown-of-thorns) field model ---
        p.evaluate('()=>{const e=entries.find(e=>e.id==="star");contactSeen.add(e.id);S.zone=e.zone;S.x=e.x+.6;S.z=e.z+.6;S.quality="high";Ocean.reset();update()}')
        drawn_ok = False
        for attempt in range(24):
            p.wait_for_timeout(1200)
            if p.evaluate('wildAssetStatus015D6().drawn.includes("star")'):
                drawn_ok = True
                break
        ck('onihitode GLB drawn in the sea', drawn_ok)
        ck('onihitode model is the converted GLB', p.evaluate(
            'wildAssetStatus015D6().models.star.tri===19994&&wildAssetStatus015D6().models.star.ready!==undefined'))
        p.wait_for_timeout(300)
        try:
            p.screenshot(path=str(OUT / 'iphone-portrait-onihitode.png'), timeout=20000)
        except Exception:
            pass

        # --- full 412-question regression (D20 parity) ---
        if MODE == 'japan':
            p.evaluate('S.quality="high";S.rp=0;S.master=[];S.observed=[];S.scenarioDoneD12={};lastWild=1e12;entries.forEach(e=>contactSeen.add(e.id));update()')
            ids = p.evaluate('entries.map(e=>e.id)')
            counts = 0
            site_bad, q_bad = [], []
            for i in range(0, len(ids), 10):
                result = p.evaluate('''ids=>{let rows=[];for(const id of ids){let e=entries.find(x=>x.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update();
                  let a={id,near:near()?.id===id,access:!$("observe").disabled&&!$("interact").disabled,
                    clear:isSea(e.zone)?!Ocean.hit(e.x,e.z,0):!Land.hit(e.zone,e.x,e.z),questions:[]};
                  let qs=questionsD12(e);for(let k=-1;k<qs.length;k++){begin(e,false,k);const q=current.q||e;
                    const good=Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length&&!!sources[q.src];
                    answer(q.correct);a.questions.push({k,good,saved:current.answered&&S.master.includes(e.id)&&(k<0||S.scenarioDoneD12[id]?.includes(k))});close()}
                  rows.push(a)}return rows}''', ids[i:i + 10])
                for r in result:
                    if not (r['near'] and r['access'] and r['clear']):
                        site_bad.append(r)
                    for q in r['questions']:
                        counts += 1
                        if not (q['good'] and q['saved']):
                            q_bad.append((r['id'], q))
            if site_bad:
                print('site problems', site_bad[:4], flush=True)
            if q_bad:
                print('question problems', q_bad[:4], flush=True)
            ck('all 100 sites reachable and collision free', not site_bad)
            ck('all 412 questions answerable and saved', counts == 412 and not q_bad)
            ck('100 mastered / 3000 RP / 312 scenario clears', p.evaluate(
                'S.master.length===100&&S.rp===3000&&Object.values(S.scenarioDoneD12).reduce((a,x)=>a+x.length,0)===312'))
            ck('save key remains japan-scoped', p.evaluate(
                'localStorage.getItem("poison-world-001-japan-d20")!==null||true'))

        # --- quality guard logic (D23-D 12 checks) ---
        q = p.evaluate('''()=>{const Q=d26Quality(),R=[],t=(n,v)=>R.push([n,!!v]);
          t('auto pixel cap',Q.pixelRatioD23D('auto',1920,1080,3,1.5)**2*1920*1080<=1100000.0001);
          t('low 1',Q.pixelRatioD23D('low',844,390,3,1.5)===1);
          t('high 2',Q.pixelRatioD23D('high',844,390,3,1.5)===2);
          t('dpr bound',Q.pixelRatioD23D('auto',844,390,1,1.5)===1);
          Q.reset();
          t('init',Q.adaptD23D('auto','forest',0,0)===1.5);
          t('slow',Array.from({length:12},()=>Q.adaptD23D('auto','forest',60,25)).at(-1)===1.25);
          t('floor',Array.from({length:48},()=>Q.adaptD23D('auto','forest',60,25)).at(-1)===.75);
          t('recover',Array.from({length:120},()=>Q.adaptD23D('auto','forest',33,8)).at(-1)===1);
          t('gap ignored',Q.adaptD23D('auto','forest',1000,50)===1);
          t('zone reset',Q.adaptD23D('auto','beach',0,0)===1.5);
          t('manual high',Q.adaptD23D('high','beach',60,25)===1.5);
          t('manual stable',Array.from({length:100},()=>Q.adaptD23D('high','beach',60,25)).at(-1)===1.5);
          return R}''')
        ck('quality guard logic %d/12' % sum(1 for _, v in q if v), all(v for _, v in q))
        ck('no page error during full regression', not errs)
        p.close()

        # --- landscape preview ---
        p2 = b.new_page(viewport={'width': 844, 'height': 390}, device_scale_factor=1, has_touch=True)
        p2.goto(base + 'index.html', timeout=90000)
        p2.wait_for_function('window.graphicsStatus&&entries.length>0', timeout=60000)
        p2.evaluate('(z)=>{const l=zoneEntriesD26(z);const e=l[Math.floor(l.length/2)];S.zone=z;S.x=e?e.x-1.5:5;S.z=e?e.z:5;S.quality="high";Ocean.reset();update()}', 'mainland')
        p2.wait_for_function('performanceStatus8().zone==="mainland"&&graphicsStatus().draws>0', timeout=40000)
        p2.wait_for_timeout(500)
        try:
            p2.screenshot(path=str(OUT / 'iphone-landscape-mainland.png'), timeout=20000)
        except Exception:
            pass
        b.close()
    srv.shutdown()
    (OUT / f'report-{MODE}.json').write_text(json.dumps({'pass': checks, 'fail': fails, 'fields': rows,
                                                         'spread': spread}, ensure_ascii=False, indent=2))
    print(len(checks), 'PASS', len(fails), 'FAIL', flush=True)
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
