from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path(__file__).with_name('index.html'); checks=[]
def check(n,c):
 assert c,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']);page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 page.set_content(p.read_text().replace('<script>','<script></script>'+pre+'<script>',1));page.wait_for_timeout(300)
 print('Renderer:',page.evaluate('hasWebGL()?"WebGL":has3D()?"Canvas perspective":"none"'),flush=True)
 check('Assets real triangle counts',page.evaluate('JSON.stringify(assetGeometryCounts())===JSON.stringify({"ground-grass":2,"ground-riveropen":6,"cliff-corner-rock":12})'))
 check('Land depth HUD hidden',page.locator('#oceanHUD').is_hidden())
 page.click('#menuToggle');page.click('#travel');page.click('[data-zone="sea"]');page.wait_for_timeout(300)
 check('Sea HUD visible',page.locator('#oceanHUD').is_visible());check('Sea starts at surface',page.evaluate('getOceanState().depth===0'))
 page.screenshot(path=str(p.with_name('preview-no006-surface.png')))
 # Deterministic exact physics tests, independent from browser animation cadence.
 checksjs=[('Depth target clamp','Ocean.reset();for(let i=0;i<20;i++)Ocean.command(.55);return Ocean.status().target===3'),('Continuous dive','Ocean.reset();Ocean.command(.55);Ocean.step(.05,5,5,0,0);return Ocean.status().depth>0&&Ocean.status().depth<.55'),('Bottom bound','Ocean.reset();Ocean.command(3);for(let i=0;i<80;i++)Ocean.step(.05,5,5,0,0);return Math.abs(Ocean.status().depth-3)<1e-6'),('Surface bound','Ocean.command(-100);for(let i=0;i<80;i++)Ocean.step(.05,5,5,0,0);return Ocean.status().depth===0'),('Swim acceleration','Ocean.reset();Ocean.step(.05,5,5,1,0);return Ocean.status().vx>0&&Ocean.status().vx<2.35'),('Water drag','let a=Ocean.status().vx;Ocean.step(.05,5,5,0,0);return Ocean.status().vx<a&&Ocean.status().vx>0'),('Map boundary','Ocean.reset();let p={x:99.54,z:98};for(let i=0;i<100;i++)p=Ocean.step(.05,p.x,p.z,1,0);return p.x===99.55'),('Reef collision horizontal','Ocean.reset();Ocean.command(3);for(let i=0;i<80;i++)Ocean.step(.05,2,4.9,0,0);let p={x:2,z:4.9};for(let i=0;i<60;i++)p=Ocean.step(.05,p.x,p.z,0,1);return p.z<=5.35&&!Ocean.hit(p.x,p.z,Ocean.height())'),('Reef collision vertical','Ocean.reset();Ocean.command(3);for(let i=0;i<80;i++)Ocean.step(.05,2,6,0,0);return Ocean.status().depth<3&&!Ocean.hit(2,6,Ocean.height())'),('Above reef passable','Ocean.reset();return !Ocean.hit(2,6,Ocean.height())'),('Depth-aware contact','Ocean.reset();let e=entries.find(e=>e.id==="star");return Ocean.hazardDistance(e,e.x,e.z)>2'),('Close underwater contact','Ocean.command(3);for(let i=0;i<80;i++)Ocean.step(.05,5,5,0,0);let e=entries.find(e=>e.id==="star");return Ocean.hazardDistance(e,e.x,e.z)<.2'),('Fish school eight','return Ocean.fish().length===8'),('Fish move with game clock','let f=Ocean.fish()[0];Ocean.step(.05,5,5,0,0);return Math.hypot(f.x-Ocean.fish()[0].x,f.z-Ocean.fish()[0].z)>0')]
 for name,code in checksjs:check(name,page.evaluate('()=>{'+code+'}'))
 page.evaluate('Ocean.reset();S.x=5;S.z=5;update()');page.click('#dive');check('Dive button target',page.evaluate('getDepth()===.55'));page.wait_for_timeout(1200);check('Actual dive advances',page.evaluate('getOceanState().depth>0'))
 page.evaluate('Ocean.command(3)');page.wait_for_timeout(2500);page.screenshot(path=str(p.with_name('preview-no006-dive.png')));check('Depth display updates',page.locator('#oceanHUD').inner_text()!='')
 page.click('#menuToggle');page.click('#doctor');before=page.evaluate('getOceanState().clock');page.wait_for_timeout(350);check('Simulation paused in modal',page.evaluate('getOceanState().clock')==before);page.click('#close')
 page.click('#menuToggle');page.click('#travel');page.click('[data-zone="forest"]');check('Travel resets depth',page.evaluate('getOceanState().depth===0&&getDepth()===0'));check('No JS errors',not errors);b.close()
print(f'{len(checks)} checks passed')
