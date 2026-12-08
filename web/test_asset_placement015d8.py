from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
p=Path(__file__).parent
h=(p/'index.html').read_text();anchor='window.render3D=t=>{render(t);preview(t)};';assert h.count(anchor)==1
h=h.replace(anchor,anchor+'window.sampleAssets8=()=>{prevRender=-1000;render(1500);return assetStatus8().drawn};')
seen=set();rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':844,'height':390});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(h.replace('<script>','<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script><script>',1));pg.wait_for_function('window.sampleAssets8 && graphicsStatus().rockReady',timeout=30000)
 pg.evaluate('entries.forEach(e=>contactSeen.add(e.id));S.pro=true;lastWild=1e12;S.quality="high";update()');
 for z in ['forest','town','beach','sea','reef']:
  for x,y in [(5,5),(15,16),(43,45),(65,32),(88,80)]+([(2,17),(5,18),(8,18),(10,20),(14,25),(22,28),(32,35)] if z=='beach' else []):
   v=pg.evaluate('([z,x,y])=>{S.zone=z;S.x=x;S.z=y;window.resetDepth();return sampleAssets8()}',[z,x,y]);seen.update(v);rows.append({'zone':z,'x':x,'z':y,'drawn':v})
 assert not errors,errors
 print('actual ordinary placement',sorted(seen),len(seen),flush=True);b.close()
Path(sys.argv[1]).write_text(json.dumps({'seen':sorted(seen),'samples':rows},indent=2))
