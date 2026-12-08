from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
p=Path(__file__).parent
out=p/'d5-render-evidence';out.mkdir(exist_ok=True)
checks=[]
def ck(name,ok):
 assert ok,name
 checks.append(name);print('PASS',name,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True)
 err=[];pg.on('pageerror',lambda e:err.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 html=(p/'index.html').read_text();ck('web and iOS bytes identical',(p/'index.html').read_bytes()==(p.parent/'ios/DokuDoc/Web/index.html').read_bytes())
 pg.set_content(html.replace('<script>',pre+'<script>',1))
 pg.wait_for_function('window.scanStatus015D4 && window.graphicsStatus && graphicsStatus().rockReady && Object.values(scanStatus015D4().models).every(m=>m.ready)',timeout=30000)
 ck('WebGL and all 9 texture uploads',pg.evaluate('hasWebGL() && !graphicsStatus().gpuError && Object.values(scanStatus015D4().models).every(m=>m.loaded===3 && !m.error)'))
 ck('new model cache',pg.evaluate('wildStatus015D5().octoFrames===16 && wildStatus015D5().jellyFrames===16'))
 records=[];seen=set()
 for zone in ['forest','town','beach','sea','reef','mainland','australia','amazon','museum']:
  pg.evaluate('(z)=>{S.pro=true;S.zone=z;S.x=5;S.z=5;S.quality="high";window.resetDepth();lastWild=1e12;update()}',zone)
  pg.wait_for_function('graphicsStatus().draws>0',timeout=10000)
  pg.wait_for_timeout(500)
  st=pg.evaluate('graphicsStatus()');ck(zone+' WebGL draw',st['renderer']=='WebGL' and st['triangles']>0)
  ck(zone+' no GL error',pg.evaluate('document.querySelector("#world3d").getContext("webgl").getError()===0') and not err)
  pg.screenshot(path=str(out/(zone+'.png')));records.append({'zone':zone,'graphics':st,'scan':pg.evaluate('scanStatus015D4()')})
 for zone in ['sea','reef']:
  pg.evaluate('(z)=>{S.zone=z;S.quality="high";update()}',zone)
  for i in range(min(3,pg.evaluate('Ocean.obstacles.length'))):
   pg.evaluate('(i)=>{let o=Ocean.obstacles[i];S.x=Math.max(.5,o.x-1);S.z=Math.max(.5,o.z-1);update()}',i)
   pg.wait_for_timeout(500)
   st=pg.evaluate('scanStatus015D4()');ck(zone+' scan '+str(i),st['draws']>0 and st['draws']<=3 and st['triangles']>0)
   ck(zone+' scan GL error '+str(i),pg.evaluate('document.querySelector("#world3d").getContext("webgl").getError()===0') and not err)
   pg.screenshot(path=str(out/(zone+'-scan-'+str(i)+'.png')))
 pg.evaluate('S.quality="low";update()');pg.wait_for_timeout(500);ck('low skips scan',pg.evaluate('scanStatus015D4().draws===0'))
 ck('no page errors',not err)
 (out/'report.json').write_text(json.dumps({'checks':checks,'records':records},ensure_ascii=False,indent=2))
 b.close()
