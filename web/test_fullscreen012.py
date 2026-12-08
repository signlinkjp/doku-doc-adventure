from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;html=(p/'index.html').read_text();checks=[]
def ck(n,c):
 assert c,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); page=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2,is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>let mockData=null;Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
 page.set_content(html.replace('<script>',pre+'<script>',1));page.wait_for_timeout(450)
 def ev(s):return page.evaluate(s)
 def menu(id):
  if page.locator('#quickMenu').is_hidden():page.click('#menuToggle')
  page.click(id)
 def fit():return ev('''()=>{const r=document.querySelector('.world').getBoundingClientRect();return Math.abs(r.width-innerWidth)<1&&Math.abs(r.height-innerHeight)<1&&r.x===0&&r.y===0&&document.documentElement.scrollHeight<=innerHeight+1}''')
 def controlsfit():return ev('''()=>[...document.querySelectorAll('#stick,#menuToggle,.actions button:not([hidden]),.map,.stats,.message')].every(n=>{let r=n.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.width>0&&r.height>0})''')
 ck('no startup errors',not errors);ck('all 69 lessons, 40 locales, 8 fields',ev('entries.length===69&&Object.keys(LOCALES).length===40&&Object.keys(zones).length===9'))
 ck('landscape edge-to-edge',fit());ck('landscape controls fit',controlsfit());ck('menu initially closed',page.locator('#quickMenu').is_hidden())
 page.screenshot(path=str(p/'preview-no012-landscape.png'))
 r=page.locator('#stick').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;d=r['width']*.35
 for dx,dy,dirs in [(1,0,['right']),(1,1,['down','right']),(0,1,['down']),(-1,1,['down','left']),(-1,0,['left']),(-1,-1,['left','up']),(0,-1,['up']),(1,-1,['right','up'])]:
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx*d,y+dy*d);ck('stick '+','.join(dirs),sorted(ev('Array.from(move)'))==dirs);page.mouse.up();ck('release '+','.join(dirs),ev('move.size===0'))
 page.mouse.move(x,y);page.mouse.down();ck('center dead zone',ev('move.size===0'));page.mouse.up()
 ev('S.x=5;S.z=5;lastWild=1e12');before=ev('[S.x,S.z]');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-d);page.wait_for_timeout(250);page.mouse.up();after=ev('[S.x,S.z]');ck('stick physically moves avatar',before!=after)
 before=ev('getCameraYaw()');page.mouse.move(420,180);page.mouse.down();page.mouse.move(490,180);page.mouse.up();ck('field drag rotates camera',abs(ev('getCameraYaw()')-before)>.1)
 session=page.context.new_cdp_session(page)
 def touch(kind,points):session.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':a,'y':b,'id':i} for i,a,b in points]})
 before=ev('getCameraYaw()');touch('touchStart',[(1,x,y-d)]);touch('touchStart',[(1,x,y-d),(2,400,180)]);touch('touchMove',[(1,x,y-d),(2,465,180)]);ck('two finger move and camera simultaneously',ev('move.has("up")') and abs(ev('getCameraYaw()')-before)>.1);touch('touchEnd',[]);ck('two finger release clears move',ev('move.size===0'))
 page.keyboard.down('w');ck('keyboard retained',ev('move.has("up")'));page.keyboard.up('w');ck('keyboard release',ev('move.size===0'))
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+d,y);ev('dokuSuspend()');ck('suspend releases pointer',ev('move.size===0&&stickPointer===null'));page.mouse.up()
 menu('#travel');ck('menu opens region modal',page.locator('#overlay').is_visible());page.click('[data-zone="sea"]');page.wait_for_timeout(200);ck('sea controls fit',controlsfit());ck('sea field fullscreen',fit());page.click('#dive');ck('dive retained',ev('getDepth()===.55'));page.wait_for_timeout(400);page.screenshot(path=str(p/'preview-no012-sea.png'))
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(250);ck('portrait edge-to-edge',fit());ck('portrait controls fit',controlsfit());ck('rotation preserves zone/depth target',ev('S.zone==="sea"&&getDepth()===.55&&move.size===0'));page.screenshot(path=str(p/'preview-no012-portrait.png'))
 menu('#doctor');ck('doctor still reachable',page.locator('#overlay').is_visible());page.click('#close');menu('#language');ck('40 selectable languages',page.locator('[data-locale]').count()==40);page.click('[data-locale="en"]');ck('English unchanged',page.locator('#observe').inner_text().endswith('Observe'));menu('#settings');ck('settings accessible',page.locator('#quality').is_visible());page.click('#close');page.click('#menuToggle');page.screenshot(path=str(p/'preview-no012-menu.png'));page.click('#menuToggle')
 page.set_viewport_size({'width':844,'height':390});ev("document.documentElement.style.setProperty('--native-left','47px');document.documentElement.style.setProperty('--native-right','47px');document.documentElement.style.setProperty('--native-bottom','21px')");page.wait_for_timeout(200);ck('safe inset HUD margin',ev('$("stick").getBoundingClientRect().left>=47&&$("menuToggle").getBoundingClientRect().right<=innerWidth-47&&fit===undefined') if False else ev('$("stick").getBoundingClientRect().left>=47&&$("menuToggle").getBoundingClientRect().right<=innerWidth-47'));ck('safe inset field still edge-to-edge',fit());ev("document.documentElement.removeAttribute('style')")
 page.set_viewport_size({'width':667,'height':320});page.wait_for_timeout(250);ck('small landscape full field',fit());ck('small landscape controls fit',controlsfit());ck('small sea controls clear minimap',ev('document.querySelector(".actions").getBoundingClientRect().top>=document.querySelector(".map").getBoundingClientRect().bottom')); ck('no JavaScript errors',not errors);print('Renderer:',ev('graphicsStatus()'),flush=True);print(len(checks),'checks passed',flush=True);b.close()
