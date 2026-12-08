from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import os,json
p=Path(__file__).parent
checks=[]
def ck(n,x):
 assert x,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 pg.set_content((p/'index.html').read_text().replace('<script>',pre+'<script>',1));pg.wait_for_function('window.graphicsStatus && graphicsStatus().rockReady',timeout=15000)
 ck('WebGL shader linked and texture uploaded',pg.evaluate('hasWebGL() && graphicsStatus().material==="GGX direct-light" && !graphicsStatus().gpuError'))
 print('GPU',pg.evaluate('''()=>{let g=document.querySelector('#world3d').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return {version:g.getParameter(g.VERSION),renderer:e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'unknown'}}'''),flush=True)
 for zone in ['forest','town','beach','sea','mainland','australia','amazon','reef','museum']:
  pg.evaluate('(z)=>{S.pro=true;S.zone=z;S.x=5;S.z=5;window.resetDepth();lastWild=1e12;update()}',zone)
  if zone in ['sea','reef']:pg.evaluate('Ocean.command(1.65);for(let i=0;i<80;i++)Ocean.step(.05,S.x,S.z,0,0);update()')
  pg.wait_for_timeout(200); st=pg.evaluate('graphicsStatus()');print(zone,json.dumps(st),flush=True)
  ck(zone+' actual WebGL draw calls',st['renderer']=='WebGL' and st['draws']>0 and st['triangles']>0)
  ck(zone+' no GL errors',pg.evaluate('document.querySelector("#world3d").getContext("webgl").getError()===0') and not errs)
  if zone in ['forest','town','sea','beach']:
   f=p/f'preview-no015b-{zone}.png';pg.screenshot(path=str(f));im=Image.open(f).convert('RGB');ck(zone+' screenshot nonblank',len(im.getcolors(im.width*im.height))>200)
 pg.evaluate('S.zone="sea";S.x=5;S.z=5;window.resetDepth();S.quality="high";update()');pg.wait_for_timeout(250)
 ck('rock texture active on main renderer',pg.evaluate('graphicsStatus().textured>0'))
 pg.evaluate('S.quality="low";update()');pg.wait_for_timeout(250);ck('low mode skips rock texture samples',pg.evaluate('graphicsStatus().textured===0'))
 pg.evaluate('S.quality="auto";update()');pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(250);ck('portrait WebGL dimensions',pg.evaluate('graphicsStatus().height>graphicsStatus().width'));pg.screenshot(path=str(p/'preview-no015b-portrait.png'))
 ck('no page exceptions',not errs);print(len(checks),'checks passed');b.close()
