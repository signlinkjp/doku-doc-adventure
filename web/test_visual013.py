from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
p=Path(__file__).parent; checks=[]
def ck(n,c):
 assert c,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']);page=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2,is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 page.set_content((p/'index.html').read_text().replace('<script>',pre+'<script>',1));page.wait_for_timeout(350)
 for zone in ['forest','mainland','town','beach','australia','amazon','sea','reef','museum']:
  page.evaluate('(z)=>{S.pro=true;S.zone=z;S.x=5;S.z=5;window.resetDepth();lastWild=1e12;update()}',zone)
  if zone in ['sea','reef']:
   page.evaluate('Ocean.command(1.65);for(let i=0;i<80;i++)Ocean.step(.05,S.x,S.z,0,0);update()')
  page.wait_for_timeout(350)
  ck(zone+' canvas dimensions',page.evaluate('graphicsStatus().width>0&&graphicsStatus().height>0&&is3DActive()'))
  ck(zone+' full viewport and no errors',not errors and page.evaluate('document.querySelector(".world").getBoundingClientRect().width===innerWidth&&document.querySelector(".world").getBoundingClientRect().height===innerHeight'))
  f=p/f'preview-no013-{zone}.png';page.screenshot(path=str(f));im=Image.open(f).convert('RGB');ck(zone+' screenshot is not blank',len(im.getcolors(im.width*im.height))>200)
 # camera rotation near terrain boundary, no input or position changes from renderer.
 page.evaluate('S.zone="forest";S.x=.46;S.z=.46;update();lastWild=1e12')
 for i in range(4):
  page.evaluate('$ ("turnR").click();$ ("turnR").click();$ ("turnR").click()');page.wait_for_timeout(150);ck(f'boundary camera rotation {i}',not errors and page.evaluate('S.x===.46&&S.z===.46'))
 page.evaluate('S.x=5;S.z=5;update();S.quality="low"');page.wait_for_timeout(350);low=page.evaluate('graphicsStatus()');page.evaluate('S.quality="high"');page.wait_for_timeout(350);hi=page.evaluate('graphicsStatus()');ck('quality buffer scaling retained',low['width']*low['height']<hi['width']*hi['height'])
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250);page.screenshot(path=str(p/'preview-no013-portrait.png'));ck('portrait viewport',page.evaluate('document.querySelector(".world").getBoundingClientRect().height===innerHeight'))
 ck('no JS errors',not errors);print('Renderer:',page.evaluate('graphicsStatus()'));print(len(checks),'checks passed');b.close()
