from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json
p=Path(__file__).parent
checks=[]
def ck(name,ok):
 assert ok,name
 checks.append(name);print('PASS',name,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 pg.set_content((p/'index.html').read_text().replace('<script>',pre+'<script>',1));pg.wait_for_function('window.assetStatus015C2 && graphicsStatus().rockReady',timeout=20000)
 ck('WebGL active',pg.evaluate('hasWebGL()'))
 model=pg.evaluate('assetStatus015C2().models');ck('five actual decoded mesh triangle counts',model=={'palm':186,'tree':50,'leaf':32,'rock':16,'flower':74});print('MESH',model,flush=True)
 seen=set()
 for zone,x,z in [('forest',5,5),('forest',43,45),('town',5,5),('town',43,45),('beach',5,5),('sea',5,5),('sea',43,45),('reef',5,5)]:
  pg.evaluate('([z,x,y])=>{S.pro=true;S.zone=z;S.x=x;S.z=y;window.resetDepth();lastWild=1e12;update()}',[zone,x,z]);pg.wait_for_timeout(300)
  st=pg.evaluate('assetStatus015C2()');g=pg.evaluate('graphicsStatus()');seen.update(st['counts']);print(zone,x,z,json.dumps(st),json.dumps(g),flush=True)
  ck(f'{zone} {x},{z} imported geometry submitted',sum(st['counts'].values())>0 and g['renderer']=='WebGL')
  ck(f'{zone} {x},{z} no errors',pg.evaluate('document.querySelector("#world3d").getContext("webgl").getError()===0') and not err)
  pg.screenshot(path=str(p/f'preview-no015c2-{zone}-{x}.png'));im=Image.open(p/f'preview-no015c2-{zone}-{x}.png').convert('RGB');ck(f'{zone} {x},{z} nonblank',len(im.getcolors(im.width*im.height))>200)
 ck('all five imported meshes used',seen==set(model))
 pg.evaluate('S.quality="low";update()');pg.wait_for_timeout(250);ck('low sea decorative cap',pg.evaluate('Object.values(assetStatus015C2().counts).reduce((a,b)=>a+b,0)<=5'))
 pg.evaluate('S.zone="museum";S.x=5;S.z=5;update()');pg.wait_for_timeout(250);ck('museum unchanged no added decor',pg.evaluate('Object.keys(assetStatus015C2().counts).length===0'))
 ck('no page exceptions',not err);print(len(checks),'checks passed',flush=True);b.close()
