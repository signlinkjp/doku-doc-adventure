#!/usr/bin/env python3
"""No.015-D27-C suite: habitat substrates, scenery, motion, CC0 props, D26 regressions.

Serves the release over HTTP (split payload needs real script files), drives an
iPhone-sized Chromium page with SwiftShader WebGL, and writes evidence under
`evidence-d27c/`.

    python3 test_d27c.py [port] [japan|dev]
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
OUT = ROOT / 'evidence-d27c'
OUT.mkdir(exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8991
MODE = sys.argv[2] if len(sys.argv) > 2 else 'japan'
checks, fails = [], []


def ck(name, ok, extra=''):
    (checks if ok else fails).append(name)
    print(('PASS ' if ok else 'FAIL ') + name + ((' ' + str(extra)) if extra else ''), flush=True)


class Q(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    html = (WEB / 'index.html').read_text(encoding='utf-8')
    size_html = len(html.encode('utf-8'))
    boot_files = ['data/curriculum.js', 'data/terrain-maps.js', 'data/habitat-d27b.js', 'data/habitat-d27c.js',
                  'app/explore-d27b.js', 'app/explore-d27c.js', 'app/motion-d27c.js', 'app/main.js', 'app/render.js']
    boot = sum((WEB / f).stat().st_size for f in boot_files)
    lazy = {p.name: p.stat().st_size for p in (WEB / 'data').glob('*.js')}
    ck('index.html still under 64KB', size_html < 64 * 1024, size_html)
    ck('boot payload under 1.6MB including the D27-C scripts', boot < 1_600_000, boot)
    d26 = [k for k in lazy if k not in ('curriculum.js', 'terrain-maps.js', 'habitat-d27b.js', 'habitat-d27c.js', 'scenery27c.js',
                                          'models28f.js', 'models28j.js', 'barracuda28j.js', 'recorded28i.js', 'recorded28j.js',
                                          'models29c.js', 'photos29c.js')]  # D29-C adds two lazy payloads
    ck('D26 lazy payload (9 files after the D28-J island-tree retirement, wild > 10MB)', len(d26) == 9 and lazy['wild.js'] > 10_000_000, len(d26))
    ck('CC0 scenery payload is lazy and small (< 1.2MB)', 0 < lazy.get('scenery27c.js', 0) < 1_200_000, lazy.get('scenery27c.js'))
    ck('index.html loads the D27-C scripts in order',
       html.index('data/habitat-d27c.js') < html.index('app/explore-d27c.js') < html.index('app/motion-d27c.js') < html.index('app/main.js'))

    # preflight (iOS/web parity, project identifiers, no upload) — japan edition only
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
        ck('boot with no page error', not errs, errs[:2])
        ev = p.evaluate

        # ---------- habitat catalogue ----------
        st = ev('(()=>{const s=habitatStatus27C();return {catalog:s.catalog,wild:s.wild,exhibits:s.exhibits,fail:s.fail,logs:s.logs}})()')
        ck('100 lessons keep a habitat record (76 wild + 24 exhibits)',
           st['wild'] == 76 and st['exhibits'] == 24 and st['catalog'] == 76, st)
        ck('no wild species left as "candidate"', ev('entries.filter(e=>e.habitatD27&&e.habitatD27.mode==="wild"&&e.habitatD27.status==="candidate").length===0'))
        ck('every wild species stands on one of its habitats', st['fail'] == 0, st['fail'])
        ck('every wild species has a habitat label', ev('entries.filter(e=>e.habitatD27&&e.habitatD27.mode==="wild").every(e=>!!e.habitatD27.label)'))
        ck('habitat note text shows the label and the fictional caveat',
           ev('(()=>{const e=entries.find(e=>e.id==="habu");return habitatNote27C(e).includes("生息環境")&&habitatNote27C(e).includes("架空")})()'))
        ck('exhibits stay exhibits', ev('entries.filter(e=>e.habitatD27&&e.habitatD27.mode==="exhibit").length===24'))
        ck('D28-C regional sites do not expand canonical curriculum',
           ev('["forest","town","beach","sea","mainland"].every(z=>sightingsForD28C(z).length>0)&&entries.every(e=>!e.sightingD28)'))
        ck('D28-C repeated sites respect collisions and habitat tags',
           ev('["forest","town","beach","sea","mainland"].every(z=>sightingsForD28C(z).every(e=>clearAtD26(z,e.x,e.z)&&e.habitatD27.habitats.some(h=>habitatAt27C(z,e.x,e.z).has(h))))'))
        ck('D28-C repeated sites share canonical questions',
           ev('["forest","town","beach","sea","mainland"].every(z=>sightingsForD28C(z).every(e=>JSON.stringify(questionsD12(e))===JSON.stringify(questionsD12(e.curriculumEntryD28))))'))
        ck('D28-C wildlife model budgets preserve marker coverage',
           ev('(()=>{const l=Array.from({length:30},(_,i)=>({x:5+i*.3,z:5}));return ["low","auto","high"].every((q,i)=>{const p=wildlifeDrawPlanD28C(l,5,5,q);return p.full.length===[5,8,12][i]&&p.full.length+p.markers.length===30})})()'))
        ck('D28-C museum and unreviewed overseas areas not populated',
           ev('!sightingsForD28C("museum").length&&!sightingsForD28C("asia_east").length'))

        ck('D28-B town sightings exist without expanding the curriculum',
           ev('townSightingsD28.length>=30&&new Set(townSightingsD28.map(e=>e.id)).size>=5&&entries.every(e=>!e.sightingD28)'))
        ck('D28-B town sightings clear of colliders and match habitat',
           ev('townSightingsD28.every(e=>clearAtD26(e.zone,e.x,e.z)&&e.habitatD27.habitats.some(h=>habitatAt27C(e.zone,e.x,e.z).has(h)))'))
        ck('D28-B original quiz questions are used for repeated sightings',
           ev('townSightingsD28.every(e=>JSON.stringify(questionsD12(e))===JSON.stringify(questionsD12(e.curriculumEntryD28)))'))
        ck('D28-B town entry has a nearby wildlife sighting',
           ev('townSightingsD28.some(e=>Math.hypot(e.x-5,e.z-5)<8)'))
        ck('D28-B town observation guides remain available after collection',
           ev('(()=>{const old={zone:S.zone,x:S.x,z:S.z,observed:S.observed};try{S.zone="town";S.x=75;S.z=75;S.observed=zoneEntriesD26("town").map(e=>e.id);return exploreHint27().includes(locale()==="ja"?"再観察":"Revisit")}finally{Object.assign(S,old)}})()'))

        if MODE != 'japan':
            ck('all 100 Japan lessons carry their habitat record in the dev build too',
               ev('Object.keys(HAB27).every(id=>{const e=entries.find(x=>x.id===id);return !!e&&!!e.habitatD27})'))
            ck('the 9 dev-only lessons add no habitat claim', ev('entries.filter(e=>!e.habitatD27).length===9'),
               ev('entries.filter(e=>!e.habitatD27).map(e=>e.id).slice(0,4)'))

        # ---------- substrate geometry ----------
        ck('streams exist in forest and mainland', ev('(()=>{const a=water27C("forest",92,28.2),b=water27C("mainland",114,29);return !!a&&!!b&&a.kind==="stream"&&b.kind==="stream"})()'))
        ck('stream channel is carved below the water surface',
           ev('groundY27C("forest",92,28.2)<-0.05&&groundY27C("forest",92,28.2)>-0.35'))
        ck('marsh pond exists', ev('(()=>{const p=GEO27C.ponds.forest;const w=water27C("forest",p.x,p.z);return !!w&&w.kind==="pond"})()'))
        ck('fallen logs are solid props in the land zones',
           ev('["forest","mainland","town","beach"].every(z=>Land.props(z).some(o=>o.kind==="log"))'),
           st['logs'])
        ck('logs are not inside the water', ev('["forest","mainland"].every(z=>logList27C(z).every(l=>!water27C(z,l.x,l.z)))'))
        ck('mossy stones and stumps are props too',
           ev('Land.props("forest").some(o=>o.kind==="mrock")||Land.props("mainland").some(o=>o.kind==="mrock")'))
        ck('beach has tide pools and a rocky shore',
           ev('(()=>{const q=GEO27C.pools[0];return !!water27C("beach",q.x,q.z)&&GEO27C.rocksBeach.length>=4})()'))
        ck('relief is flat at base camp and non-zero inland',
           ev('reliefD27C("forest",5,5)===0&&Math.abs(reliefD27C("forest",74,118))>0.15'),
           ev('reliefD27C("forest",74,118)'))
        ck('relief is flattened on the diagonal trail', ev('Math.abs(reliefD27C("mainland",120,120))<0.06'))
        ck('water keeps grass and decor out (no plants in the stream)',
           ev('(()=>{for(let t=0;t<1;t+=0.05){const q=polyPoint27C(GEO27C.streams.forest.pts,t);if(Land.hit("forest",q[0],q[1]))return false}return true})()'))

        # ---------- spacing / reachability / regression ----------
        ck('all entries clear of colliders and spaced >=3m',
           ev('entries.every(a=>clearAtD26(a.zone,a.x,a.z)&&entries.every(b=>a===b||a.zone!==b.zone||Math.hypot(a.x-b.x,a.z-b.z)>=3))'))
        ck('all 100 sites reachable from the UI', ev('entries.every(e=>{S.zone=e.zone;S.x=e.x;S.z=e.z;update();return near().id===e.id&&!$("observe").disabled&&!$("interact").disabled})'))
        if MODE == 'japan':
            ck('100 topics / 412 questions', ev('regionStatsD15().okinawa.topics+regionStatsD15().japan.topics===100&&regionStatsD15().okinawa.questions+regionStatsD15().japan.questions===412'))
            ck('Japan gate still closed', ev('!zones.asia_east&&!canTravelD18("asia_east",true)'))
        else:
            ck('development edition 109 lessons / 14 Asia stations',
               ev('curriculumStatusD12().active===109&&asiaStatusD18().stations===14'))
            ck('development keeps its own release flag', ev('releaseD18==="development"&&!!zones.asia_east&&!!zones.asia_coast'))
        spread = ev('''()=>{const o={};for(const z of ["forest","sea","town","beach","mainland"]){
          const l=zoneEntriesD26(z).map(e=>[e.x,e.z]);
          let minD=1e9;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)minD=Math.min(minD,Math.hypot(l[i][0]-l[j][0],l[i][1]-l[j][1]));
          o[z]={n:l.length,minD:Math.round(minD*100)/100,span:Math.round(Math.max(...l.map(e=>Math.max(e[0],e[1]))))};}
          return o}''')
        print('SPREAD', spread, flush=True)
        ck('creature spread kept (mainland > 120, sea > 80)', spread['mainland']['span'] > 120 and spread['sea']['span'] > 80, spread['mainland'])

        # D28-D: check waypoint plans, collision samples and discovery state.
        ck('D28-D wildlife waypoint paths stay clear',
           ev('(()=>{let n=0;for(const z of D27Z)for(const e of sightingsForD28C(z)){const s=roamStateD28D(e);if(!s)continue;n++;for(let i=0;i<=100;i++){const x=s.x+s.dx*i/100,p=s.z+s.dz*i/100;if(!clearAtD26(z,x,p))return false}}return n>=100})()'))
        ck('D28-D canonical curriculum never receives roaming state',
           ev('entries.every(e=>roamStateD28D(e)===null)'))
        ck('D28-D motion freezes near player and does not award discovery credit',
           ev('(()=>{const e=sightingsForD28C("forest").find(e=>roamStateD28D(e));if(!e)return false;const old={zone:S.zone,x:S.x,z:S.z,observed:S.observed,master:S.master,rp:S.rp},clock=lastRoamD28D,prev=noticeUntil;try{S.zone=e.zone;S.x=e.x;S.z=e.z;let x=e.x,z=e.z;advanceWildlifeD28D(performance.now());return e.x===x&&e.z===z&&S.rp===old.rp&&S.observed===old.observed}finally{Object.assign(S,old);lastRoamD28D=clock;noticeUntil=prev}})()'))
        ck('D28-D observation marker remains bounded',
           ev('D27Z.size===5&&[...D27Z].every(z=>sightingsForD28C(z).every(e=>{const m=sightingMarkerD28D(e,1000);return m.size>=.22&&m.size<=.311&&typeof m.color==="string"}))'))
        # D28-E: gait must track movement and be quiet during pauses.
        ck('D28-E gait quiet during rest, alternate legs while moving',
           ev('(()=>{const e=sightingsForD28C("town").find(e=>roamStateD28D(e));if(!e)return false;const s=roamStateD28D(e),old={rest:s.rest,lastMove:s.lastMove};try{s.rest=1;s.lastMove=1000;const a=gaitD28E(e,1000);s.rest=0;const b=gaitD28E(e,1000);return a.activity===0&&Math.abs(a.step(0))<=.12&&b.activity===1&&Math.abs(b.step(0)+b.step(1))<1e-9&&gaitD28E(e,1181).activity===0}finally{Object.assign(s,old)}})()'))
        ck('D28-E exhibits remain stationary and gait is finite',
           ev('entries.filter(e=>e.habitatD27?.mode==="exhibit").every(e=>gaitD28E(e,1000).activity===0)&&[...D27Z].every(z=>sightingsForD28C(z).every(e=>{const g=gaitD28E(e,5000);return Number.isFinite(g.phase)&&Number.isFinite(g.step(3))&&Math.abs(g.step(3))<=1}))'))
        # ---------- rendering ----------
        rows = []
        for zone in (['forest', 'mainland', 'town', 'beach', 'sea', 'museum'] if MODE == 'japan' else ['forest', 'mainland', 'asia_east']):
            p.evaluate('''z=>{const l=zoneEntriesD26(z);const e=l[Math.floor(l.length/2)];
              S.zone=z;S.x=e?e.x:5;S.z=e?e.z:5;S.quality="high";Ocean.reset();update()}''', zone)
            p.wait_for_function('(z)=>performanceStatus8().zone===z&&graphicsStatus().draws>0', arg=zone, timeout=60000)
            p.wait_for_timeout(600)
            r = None
            for _ in range(20):
                r = ev('({g:graphicsStatus(),err:document.querySelector("#world3d").getContext("webgl").getError()})')
                if r['g']['draws'] > 20 and r['err'] == 0:
                    break
                p.wait_for_timeout(250)
            ck(zone + ' WebGL draw without GL error', r['g']['renderer'] == 'WebGL' and r['g']['draws'] > 20 and r['err'] == 0,
               (r['g']['draws'], r['g']['triangles'], r['err'], errs[:1]))
            rows.append({'zone': zone, **r})

        # scenery draws at chosen spots
        def at(zone, x, z, name):
            p.evaluate('''o=>{S.zone=o.zone;S.x=o.x;S.z=o.z;S.quality="high";setViewYaw27C(0);Ocean.reset();update()}''',
                       {'zone': zone, 'x': x, 'z': z})
            p.wait_for_timeout(900)
            return ev('sceneryStatus27C()')

        s1 = at('forest', 92, 28.2, 'stream')
        ck('stream surface + banks drawn', s1['stream'] == 1, s1['stream'])
        s2 = at('forest', 38, 70, 'pond')
        ck('marsh pond drawn with reeds', s2['pond'] == 1 and s2['reed'] >= 1, (s2['pond'], s2['reed']))
        s3 = at('forest', 74, 118, 'forest')
        ck('understorey adds ferns and saplings', s3['fern'] + s3['sapling'] >= 3, (s3['fern'], s3['sapling']))
        lg = ev('(()=>{const l=logList27C("forest")[0];S.zone="forest";S.x=l.x;S.z=l.z+2.6;update();return [l.x,l.z]})()')
        p.wait_for_timeout(900)
        s4 = ev('sceneryStatus27C()')
        ck('fallen log drawn next to the player', s4['log'] >= 1, s4['log'])
        s5 = at('sea', 42.5, 55, 'reef')
        ck('coral garden drawn in the sea', s5['coral'] >= 1 or s5['fan'] >= 1, (s5['coral'], s5['fan']))
        s6 = at('beach', 58, 9.5, 'beach')
        ck('shoreline, foam and tide pools drawn', s6['shore'] == 1 and s6['pool'] >= 1, (s6['shore'], s6['pool']))

        # CC0 props (lazy payload)
        for _ in range(30):
            if ev('(()=>d27cStatus().loaded)()'):
                break
            p.wait_for_timeout(1000)
        dj = ev('(()=>d27cStatus())()')
        ck('CC0 scenery payload loaded (trunk/stump/roots/rocks/bed083/floor037)',
           dj['loaded'] and len(dj['keys']) == 6, dj['keys'])
        ev('(()=>{const l=logList27C("forest")[0];S.zone="forest";S.x=l.x-0.4;S.z=l.z+3.0;S.quality="high";update()})()')
        p.wait_for_timeout(1600)
        d2 = ev('(()=>d27cStatus().draws)()')
        ck('CC0 props actually drawn (trunk + bank ground)', d2['trunk'] >= 1 and d2['bank'] >= 1, d2)
        ck('CC0 prop models stay small (<= 6k triangles each)',
           ev('(()=>{const t=d27cStatus().tris;return ["trunk","stump","roots","rocks"].every(k=>t[k]&&t[k]<=6000)})()'), d2 and ev('(()=>d27cStatus().tris)()'))

        # ---------- motion ----------
        ms = ev('(()=>motionStatus27C())()')
        ck('every wild species has a motion profile', ms['moving'] >= 70, ms['moving'])
        ck('procedural poses change over time', ms['posesDiffer'])
        ck('motion stays bounded', ms['bounded'])
        ck('GLB motion modes assigned (crawl/swim/idle/threat)',
           ev('motionMode27C("star",false)===6&&motionMode27C("seasnake",false)===7&&motionMode27C("puffer",false)===7&&motionMode27C("puffer",true)===9&&motionMode27C("jp_flyagaric",false)===8'))
        ck('procedural body transform is applied (rotation/scale/bob)',
           ev('(()=>{const a=motionV27C({id:"habu",x:10,z:10},1200),b=motionV27C({id:"habu",x:10,z:10},5600);return Math.abs(a.yaw-b.yaw)>1e-3&&a.s>0.9&&a.s<1.2})()'))

        # onihitode still uses the converted GLB, with the crawl mode
        p.evaluate('''()=>{const e=entries.find(x=>x.id==="star");contactSeen.add(e.id);S.zone=e.zone;S.x=e.x+.6;S.z=e.z+.6;S.quality="high";Ocean.reset();update()}''')
        drawn = False
        for _ in range(20):
            p.wait_for_timeout(900)
            if ev('wildAssetStatus015D6().drawn.includes("star")'):
                drawn = True
                break
        ck('onihitode GLB still drawn', drawn)
        ck('onihitode model is the converted GLB', ev('wildAssetStatus015D6().models.star.tri===19994'))

        # ---------- 412-question regression ----------
        if MODE == 'japan':
            p.evaluate('S.quality="high";S.rp=0;S.master=[];S.observed=[];S.scenarioDoneD12={};lastWild=1e12;entries.forEach(e=>contactSeen.add(e.id));update()')
            ids = ev('entries.map(e=>e.id)')
            count, bad = 0, []
            for i in range(0, len(ids), 10):
                res = p.evaluate('''ids=>{let rows=[];for(const id of ids){let e=entries.find(x=>x.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update();
                  let a={id,ok:!$("observe").disabled&&!$("interact").disabled&&(isSea(e.zone)?!Ocean.hit(e.x,e.z,0):!Land.hit(e.zone,e.x,e.z))};
                  let qs=questionsD12(e);for(let k=-1;k<qs.length;k++){begin(e,false,k);const q=current.q||e;answer(q.correct);
                    if(!current.answered||!S.master.includes(e.id)||(k>=0&&!S.scenarioDoneD12[id]?.includes(k)))a.ok=false;close()}
                  rows.push(a)}return rows}''', ids[i:i + 10])
                for r in res:
                    count += 1
                    if not r['ok']:
                        bad.append(r['id'])
            ck('all 100 sites answer all 412 questions', count == 100 and not bad, bad[:4])
            ck('100 mastered / 3000 RP', ev('S.master.length===100&&S.rp===3000'))
        ck('no page error after the full run', not errs, errs[:3])
        p.close()
        b.close()
    srv.shutdown()
    (OUT / f'report-{MODE}.json').write_text(json.dumps({'pass': checks, 'fail': fails, 'fields': rows,
                                                         'spread': spread}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(len(checks), 'PASS', len(fails), 'FAIL', flush=True)
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
