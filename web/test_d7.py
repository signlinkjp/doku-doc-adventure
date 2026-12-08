from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json,sys,hashlib
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'evidence-d7';out.mkdir(parents=True,exist_ok=True)
html=(root/'web/index.html').read_text();assert html==(root/'ios/DokuDoc/Web/index.html').read_text()
checks=[];records=[]
def ck(n,v):
 assert v,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 p.set_content(html.replace('<script>',pre+'<script>',1));ev=p.evaluate
 p.wait_for_function('window.inspectionStatus7 && graphicsStatus().rockReady',timeout=30000);ev('entries.forEach(e=>contactSeen.add(e.id));S.pro=true;lastWild=1e12;S.quality="high";S.zone="forest";S.x=5;S.z=5;update()');p.wait_for_function('forestStatus7().draws>0')
 ck('forest detailed canopy present and capped',ev('forestStatus7().draws<=6 && forestStatus7().triangles>2000'));p.screenshot(path=str(out/'forest.png'))
 ev('S.quality="low";update()');p.wait_for_function('forestStatus7().draws===0');ck('low forest fallback',ev('forestStatus7().draws===0'))
 def sample(id,origin):
  c=p.locator('canvas[data-model]');p.wait_for_function('(id)=>document.querySelector("canvas[data-model="+id+"]")?.dataset.previewMode7==="pbr"',arg=id,timeout=30000)
  ck(origin+' '+id+' actual PBR preview',ev('(id)=>inspectionStatus7().id===id&&inspectionStatus7().ready===3&&!inspectionStatus7().error',id));st=ev('inspectionStatus7()');p.wait_for_function('(n)=>inspectionStatus7().draws>n',arg=st['draws'],timeout=10000);ck(origin+' '+id+' redraw',ev('inspectionStatus7().draws')>st['draws']);c.screenshot(path=str(out/(origin+'-'+id+'.png')));im=Image.open(out/(origin+'-'+id+'.png')).convert('RGB');ck(origin+' '+id+' nonblank',len(im.getcolors(im.width*im.height))>100);records.append({'origin':origin,'id':id,'status':st})
 for id in ['octo','stone','jelly']:
  ev('(id)=>{let e=entries.find(e=>e.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update()}',id);p.locator('#observe').click();sample(id,'field')
  if id=='octo':
   before=ev('inspectionStatus7()');p.locator('[data-zoom7="1"]').click();ck('zoom in',ev('inspectionStatus7().zoom')>before['zoom']);p.locator('[data-zoom7="-1"]').click();ck('zoom out',abs(ev('inspectionStatus7().zoom')-1)<.01);box=p.locator('canvas[data-model]').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2;p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+45,y+20,steps=4);p.mouse.up();ck('orbit yaw and pitch',ev('inspectionStatus7().angle')!=before['angle'] and ev('inspectionStatus7().pitch')!=before['pitch']);p.locator('[data-zoom7="0"]').click();ck('reset zoom and orbit',ev('inspectionStatus7().zoom===1&&inspectionStatus7().angle===.65'))
  p.locator('#close').click();p.wait_for_function('inspectionStatus7().id===null');ck(id+' preview buffers released',ev('inspectionStatus7().ready===0'))
 ev('book()');p.locator('[data-specimen7="octo"]').click();sample('octo','book');p.locator('#specimenBack7').click();ck('return to book',p.locator('[data-specimen7="octo"]').count()==1);p.locator('#close').click()
 ev('S.master=["octo","jelly","stone"];museum()');p.locator('[data-exhibit7="stone"]').click();sample('stone','museum-list');p.locator('#specimenBack7').click();ck('museum list back',p.locator('#enterMuseum').count()==1);p.locator('#enterMuseum').click();ev('S.x=2;S.z=2;update()');ck('museum exhibit observation enabled',p.locator('#observe').is_enabled());before=ev('S.rp');p.locator('#observe').click();sample(ev('nearestExhibit7().id'),'museum-room');ck('museum observation grants no RP',ev('S.rp')==before);p.locator('#close').click()
 ev('S.zone="forest";S.x=5;S.z=5;openSpecimen7(entries.find(e=>e.id==="habu"),"museum")');p.wait_for_function('document.querySelector("canvas[data-model]")?.dataset.rendered==="true"');ck('schematic fallback for habu',ev('document.querySelector("canvas[data-model]").dataset.previewMode7==="schematic"'));p.locator('#close').click()
 ev('openSpecimen7(entries.find(e=>e.id==="jelly"),"museum")');p.set_viewport_size({'width':390,'height':844});sample('jelly','portrait');ck('portrait controls visible',p.locator('[data-zoom7="1"]').is_visible());p.locator('#close').click();p.wait_for_timeout(300);ck('no JS errors',not errors);ck('main context still valid',ev('document.querySelector("#world3d").getContext("webgl").getError()===0'));b.close()
(out/'report.json').write_text(json.dumps({'checks':checks,'records':records},ensure_ascii=False,indent=2));print(len(checks),'PASS')
