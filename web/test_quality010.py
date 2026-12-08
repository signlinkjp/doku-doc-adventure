from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, http.server, functools
p=Path(__file__).parent
html=(p/'index.html').read_text()
def load(page,snapshot=None):
 import json
 pre='<script>let mockData='+json.dumps(snapshot)+';Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
 page.set_content(html.replace('<script>',pre+'<script>',1));page.wait_for_timeout(300)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); page=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2,is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));load(page)
 checks=[]
 def ck(n,c):
  assert c,n
  checks.append(n); print('PASS',n,flush=True)
 ck('mock storage available',page.evaluate('storageOK&&localStorage.getItem("poison-world-001")===null'))
 result=page.evaluate('''()=>{let checks=[];const ck=(n,c)=>{if(!c)throw Error(n);checks.push(n)};S.locale='en';localizeStatic();lastWild=1e12;for(let e of entries){const fields=[e.name,e.info,e.scene,...e.choices,e.why,docHint(e)];ck('English draft coverage '+e.id,fields.every(t=>Object.hasOwn(EN,t)&&typeof EN[t]==='string'&&EN[t].length>0));S.zone=e.zone;S.x=e.x;S.z=e.z;S.pro=true;begin(e);ck('English choices and correct answer '+e.id,Array.from(document.querySelectorAll('[data-answer]')).every((b,i)=>b.textContent===`${i+1}. ${EN[e.choices[i]]}`)&&Number(document.querySelector(`[data-answer="${e.correct}"]`).dataset.answer)===e.correct);ck('English scene displayed '+e.id,$('modalBody').textContent.includes(EN[e.scene]));close()}S.zone='forest';S.x=5;S.z=5;S.pro=false;update();return checks}''')
 for c in result:checks.append(c);print('PASS',c,flush=True)
 page.evaluate('begin(entries[68]);$("doctorHint").click()');page.wait_for_timeout(120);ck('new English dynamic doctor hint',page.evaluate('$("doctorText").textContent===EN[docHint(entries[68])]'));page.screenshot(path=str(p/'preview-no010-english.png'));page.evaluate('document.querySelector(`[data-answer="${current.e.correct}"]`).click();$("continue").click()')
 def mode(m):
  page.evaluate('(q)=>{$("settings").click();$("quality").value=q;$("apply").click()}',m);page.wait_for_function('(m)=>{const r=W.getBoundingClientRect(),d=Math.min(m==="low"?1:m==="high"?2:1.5,devicePixelRatio||1),s=graphicsStatus();return s.width===Math.round(r.width*d)&&s.height===Math.round(r.height*d)}',arg=m,timeout=30000);return page.evaluate('graphicsStatus()')
 lo=mode('low');hi=mode('high');auto=mode('auto');print('DRAWING BUFFERS',lo,auto,hi,flush=True)
 ck('quality settings control resolution',lo['width']<auto['width']<hi['width'] and lo['height']<auto['height']<hi['height'])
 ck('low mode reduces render pixel count vs high',lo['width']*lo['height']<hi['width']*hi['height']*.35)
 page.evaluate('''()=>{window.count2D=0;window.countMap=0;const old2D=draw2D,oldMap=drawMap;draw2D=()=>{window.count2D++;old2D()};drawMap=()=>{window.countMap++;oldMap()}}''');page.wait_for_function('is3DActive()&&count2D===0&&countMap>0',timeout=30000)
 ck('no hidden 2D rendering in 3D mode',page.evaluate('is3DActive()&&count2D===0&&countMap>0'))
 page.evaluate('$("view").click()');page.wait_for_function('!is3DActive()&&count2D>0',timeout=30000);ck('2D fallback draws when selected',page.evaluate('!is3DActive()&&count2D>0'));page.evaluate('$("view").click()');page.wait_for_function('is3DActive()',timeout=30000)
 mode('low');page.evaluate('S.rp=123;S.locale="en";save()');snapshot=page.evaluate("mockData");page.close();page=b.new_page(viewport={"width":844,"height":390},device_scale_factor=2,is_mobile=True,has_touch=True);page.on("pageerror",lambda e:errors.append(str(e)));load(page,snapshot)
 ck('mock snapshot survives reload',page.evaluate('S.quality==="low"&&S.locale==="en"&&S.rp===123&&storageOK'))
 page.evaluate('$("settings").click()');page.screenshot(path=str(p/'preview-no010-settings.png'));page.evaluate('$("close").click()')
 page.set_viewport_size({'width':390,'height':844});page.wait_for_function('S.quality==="low"&&document.documentElement.scrollWidth<=innerWidth+1',timeout=30000);ck('portrait retains setting and no overflow',page.evaluate('S.quality==="low"&&document.documentElement.scrollWidth<=innerWidth+1'));page.screenshot(path=str(p/'preview-no010-portrait.png'))
 page.set_viewport_size({'width':844,'height':390});page.wait_for_function('document.documentElement.scrollWidth<=innerWidth+1&&S.rp===123',timeout=30000);ck('landscape returns without overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&S.rp===123'));page.screenshot(path=str(p/'preview-no010-landscape.png'))
 print('PAGE ERRORS',errors,flush=True);ck('no JS errors',not errors);print('Total',len(checks),'checks passed');b.close()

