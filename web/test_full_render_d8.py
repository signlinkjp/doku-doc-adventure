"""Run only after apply_d6.py succeeds on the exact D5 checkout. Actual game QA; not yet executed."""
import argparse, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
p=argparse.ArgumentParser();p.add_argument('repo',type=Path);p.add_argument('--out',type=Path,default=Path('D6-full-render-evidence'));args=p.parse_args();args.out.mkdir(exist_ok=True,parents=True)
html=(args.repo/'web/index.html').read_text();assert html==(args.repo/'ios/DokuDoc/Web/index.html').read_text()
checks=[];rows=[]
def ck(name,value):
 assert value,name
 checks.append(name);print('PASS',name,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 pg.set_content(html.replace('<script>',pre+'<script>',1));pg.wait_for_function('window.wildAssetStatus015D6 && window.scanStatus015D4 && graphicsStatus().rockReady && Object.values(scanStatus015D4().models).every(m=>m.ready)',timeout=30000)
 pg.evaluate('entries.forEach(e=>contactSeen.add(e.id))') # render-only fixture: suppress automatic training overlays
 ck('coral textures all uploaded',pg.evaluate('Object.values(scanStatus015D4().models).length===3 && Object.values(scanStatus015D4().models).every(m=>m.loaded===3 && !m.error)'))
 def evidence(name):
  pg.wait_for_function("performanceStatus8().zone===S.zone",timeout=20000);pg.wait_for_timeout(500);ck(name+' overlay closed',pg.locator('#overlay').is_hidden());g=pg.evaluate('graphicsStatus()');ck(name+' WebGL',g['renderer']=='WebGL' and g['draws']>0 and g['triangles']>0);ck(name+' no GL errors',pg.evaluate('document.querySelector("#world3d").getContext("webgl").getError()===0') and not err);f=args.out/(name+'.png');pg.screenshot(path=str(f));im=np.asarray(Image.open(f).convert('RGB'));ck(name+' image nonuniform',len(np.unique(im.reshape(-1,3),axis=0))>200);rows.append({'name':name,'graphics':g,'scan':pg.evaluate('scanStatus015D4()'),'wild':pg.evaluate('wildAssetStatus015D6()'),'perf':pg.evaluate('performanceStatus8()'),'assets8':pg.evaluate('assetStatus8()')})
 for zone in ['forest','town','beach','sea','reef','mainland','australia','amazon','museum']:
  pg.evaluate('(z)=>{S.pro=true;S.zone=z;S.x=5;S.z=5;S.quality="high";if(z==="museum"){S.master=entries.slice(0,16).map(e=>e.id);exhibitPage=0;}window.resetDepth();lastWild=1e12;update()}',zone);evidence(zone)
 for name in ['octo','stone','jelly']:
  pg.evaluate('(id)=>{const e=entries.find(e=>e.id===id);if(!e)throw Error(id);S.pro=true;S.zone=e.zone;S.x=e.x;S.z=e.z;S.quality="high";window.resetDepth();lastWild=1e12;update()}',name)
  pg.wait_for_function('(id)=>wildAssetStatus015D6().models[id].ready',arg=name,timeout=30000);pg.evaluate('Ocean.command(1.65);for(let i=0;i<80;i++)Ocean.step(.05,S.x,S.z,0,0);update()');pg.wait_for_function('(id)=>wildAssetStatus015D6().drawn.includes(id)',arg=name,timeout=15000);ck(name+' exact high-detail mesh submitted',pg.evaluate('(id)=>wildAssetStatus015D6().drawn.length===1 && wildAssetStatus015D6().drawn[0]===id',name));ck(name+' texture uploaded',pg.evaluate('(id)=>wildAssetStatus015D6().models[id].loaded===3',name));evidence('wild-'+name)
 seen={n for r in rows for n in r['scan']['drawn']};ck('all three coral scans submitted',seen=={'goniastrea','seriatopora','stylaster'});pg.evaluate('S.quality="low";update()');pg.wait_for_timeout(600);ck('low mode skips heavy wildlife and coral',pg.evaluate('wildAssetStatus015D6().draws===0 && scanStatus015D4().draws===0'));pg.evaluate('S.quality="auto";update()');pg.wait_for_timeout(500);ck('auto mode scan budget',pg.evaluate('wildAssetStatus015D6().draws===0 && scanStatus015D4().draws<=2'));ck('no page exceptions',not err)
 (args.out/'report.json').write_text(json.dumps({'checks':checks,'rows':rows},ensure_ascii=False,indent=2));b.close()
