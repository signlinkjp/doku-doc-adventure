from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,time
root=Path(__file__).resolve().parent.parent;out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
h=(root/'web/index.html').read_text();anchor='window.render3D=t=>{render(t);preview(t)};';assert h.count(anchor)==1
# Exercise the real renderer and expose the exact sample collector, without shipping these hooks.
h=h.replace(anchor,anchor+'''window.d9Probe=(n)=>{let orig=outside8;try{outside8=()=>false;prevRender=-1000;render(1234);let before=stats015B.draws;let ok=drawAsset9(n,S.x,0,S.z,.8,0,1234);gl.finish();return {ok,draws:stats015B.draws-before,error:gl.getError(),atlas:assetStatus9().atlas[n]||null}}finally{outside8=orig}};window.d9SampleFinish=()=>{if(perfRun9)perfRun9.start-=30000};''')
checks=[];rows=[]
def ck(n,v):
 assert v,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content(h.replace('<script>','<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script><script>',1));p.wait_for_function('window.d9Probe && graphicsStatus().rockReady',timeout=40000);p.evaluate('entries.forEach(e=>contactSeen.add(e.id));S.pro=true;lastWild=1e12;S.quality="high";S.zone="forest";S.x=5;S.z=5;update()')
 m=p.evaluate('assetStatus9().models');ck('22 model definitions',len(m)==22)
 for n,d in m.items():
  r=p.evaluate('n=>d9Probe(n)',n)
  if d['atlas']:
   p.wait_for_function('(n)=>assetStatus9().atlas[n]?.ready',arg=n,timeout=20000);r=p.evaluate('n=>d9Probe(n)',n)
  ck(n+' actual geometry draw',r['ok'] and r['draws']>0 and r['error']==0);rows.append({'asset':n,**r})
 ck('atlas textures deduplicated to 2',p.evaluate('assetStatus9().atlasTextures===2'));ck('all atlas models ready',p.evaluate('Object.keys(assetStatus9().atlas).length===11&&Object.values(assetStatus9().atlas).every(a=>a.ready&&!a.error)'))
 p.evaluate('S.zone="sea";S.x=5;S.z=5;window.resetDepth();update()');p.wait_for_function('performanceStatus8().zone==="sea"');p.wait_for_timeout(700);ck('all 3 fish types normal scene',p.evaluate('Object.keys(assetStatus9().drawn).filter(n=>["fish2","fish3","manta"].includes(n)).length===3'));p.screenshot(path=str(out/'sea-fish.png'))
 # Actual settings controls, real samples; shorten only the timer gate for deterministic test.
 p.evaluate('settings()');ck('diagnostic controls visible',p.locator('#perfStart9').is_visible());p.locator('#perfStart9').click();p.wait_for_function('performanceReport9().running&&performanceReport9().samples>=3',timeout=20000);ck('collects rendered frames',p.evaluate('performanceReport9().samples>=3'));p.evaluate('d9SampleFinish()');p.wait_for_function('!performanceReport9().running&&performanceReport9().samples>=3',timeout=20000);report=p.evaluate('performanceReport9()');ck('report actual frame metrics',report['frameGapP95Ms']>0 and report['cpuSubmitP95Ms']>0 and report['maxDraws']>0);p.evaluate('settings()');ck('result visible in settings',str(report['samples']) in p.locator('#perfView9').inner_text());p.screenshot(path=str(out/'diagnostics.png'));p.locator('#close').click()
 p.evaluate('startPerformance9();S.quality="low";update()');p.wait_for_function('performanceReport9().aborted===true',timeout=15000);ck('quality change aborts measurement',p.evaluate('performanceReport9().aborted===true'));ck('low skips added models',p.evaluate('Object.keys(assetStatus9().drawn).length===0'));ck('no JS errors',not errors);b.close()
 (out/'report.json').write_text(json.dumps({'checks':checks,'assets':rows,'sample':report,'timerGateAccelerated':True},indent=2));print(len(checks),'PASS',flush=True)
