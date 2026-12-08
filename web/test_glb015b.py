from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
p=Path(__file__).parent;checks=[]
def ck(n,c):
 assert c,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':900,'height':720});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content((p/'gpu-lab015b.html').read_text());
 for model,n in [('cliff-corner-rock',12),('ground-grass',2),('ground-riveropen',6)]:
  pg.select_option('#model',model);st=pg.evaluate('labStatus()');ck(model+' directly decoded GLB',st['triangles']==n and not st['error']);ck(model+' WebGL actual draw',st['renderer']=='WebGL' and st['draws']>0 and st['glError']==0);pg.screenshot(path=str(p/f'lab-no015b-{model}.png'));im=Image.open(p/f'lab-no015b-{model}.png').convert('RGB');ck(model+' nonblank canvas',len(im.crop((50,240,700,500)).getcolors(900*720))>1)
 pg.select_option('#model','cliff-corner-rock');before=pg.locator('#view').screenshot();pg.locator('#view').hover();pg.mouse.down();pg.mouse.move(500,390,steps=6);pg.mouse.move(650,390,steps=6);pg.mouse.up();after=pg.locator('#view').screenshot();ck('camera drag changes rendered image',before!=after)
 ck('bad magic rejected',pg.evaluate('()=>{try{decodeStaticGLB(new Uint8Array(24));return false}catch(e){return true}}'))
 ck('truncated sample rejected',pg.evaluate('()=>{try{decodeStaticGLB(Uint8Array.from(atob(samples["cliff-corner-rock"]),c=>c.charCodeAt(0)).slice(0,-4));return false}catch(e){return true}}'))
 ck('no JS errors',not errors);print(len(checks),'checks passed');b.close()
