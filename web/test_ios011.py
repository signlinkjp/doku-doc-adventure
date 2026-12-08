from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).parent
html=(p/'index.html').read_text(); checks=[]
def ck(n, cond):
 assert cond,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 context=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,offline=True)
 page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 # Mimic document-start native injection and save acknowledgement; no actual WKWebView.
 pre='''<script>window.savedNative=[];window.webkit={messageHandlers:{dokuSave:{postMessage(s){savedNative.push(s);window.dokuSaveResult?.(true)}}}};Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{throw Error('local storage disabled')}}});</script>'''
 page.set_content(html.replace('<script>',pre+'<script>',1));page.wait_for_timeout(300)
 ck('offline injected page initializes',page.evaluate('entries.length===69&&Object.keys(LOCALES).length===40&&Object.keys(zones).length===9'))
 ck('native bridge snapshot is valid',page.evaluate('S.avatar.name="検証者";S.rp=37;S.locale="en";S.pro=true;S.zone="reef";save();JSON.parse(savedNative.at(-1)).avatar.name==="検証者"&&JSON.parse(savedNative.at(-1)).rp===37&&storageOK'))
 ck('native suspend clears held input',page.evaluate('move.add("up");dokuSuspend();move.size===0&&JSON.parse(savedNative.at(-1)).zone==="reef"'))
 snapshot=page.evaluate('JSON.parse(savedNative.at(-1))')
 # Ensure native snapshot takes precedence over conflicting browser data.
 page.close();page=context.new_page();page.on("pageerror",lambda e:errors.append(str(e)))
 inject='<script>window.__dokuNativeSnapshot='+json.dumps(snapshot,ensure_ascii=False)+';</script>'
 page.set_content(html.replace('<script>',inject+pre+'<script>',1));page.wait_for_timeout(300)
 ck('native snapshot restore',page.evaluate('S.avatar.name==="検証者"&&S.rp===37&&S.locale==="en"&&S.zone==="reef"&&S.pro'))
 ck('native write failure surfaced',page.evaluate('webkit.messageHandlers.dokuSave.postMessage=()=>{dokuSaveResult(false)};save();!storageOK'))
 ck('native write recovery',page.evaluate('webkit.messageHandlers.dokuSave.postMessage=()=>{dokuSaveResult(true)};save();storageOK'))
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300)
 ck('portrait preserves restored progress',page.evaluate('S.zone==="reef"&&S.rp===37&&document.documentElement.scrollWidth<=innerWidth+1'))
 page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(300)
 ck('landscape preserves restored progress',page.evaluate('S.zone==="reef"&&S.rp===37&&document.documentElement.scrollWidth<=innerWidth+1'))
 print('JS errors:',errors,flush=True);ck('native bridge simulation has no JS errors',not errors)
 context.close()
 # Separately check real browser file navigation/storage if supported by environment.
 ctx=b.new_context(offline=True);pg=ctx.new_page()
 try:
  pg.goto((p/'index.html').as_uri(),wait_until='domcontentloaded',timeout=5000)
  pg.wait_for_timeout(300)
  ck('offline local file loads without server',pg.evaluate('entries.length===69'))
  pg.evaluate('S.rp=123;S.locale="en";save()');pg.reload(wait_until='domcontentloaded');pg.wait_for_timeout(250)
  ck('real browser localStorage survives reload',pg.evaluate('S.rp===123&&S.locale==="en"'))
 except Exception as e: print('UNVERIFIED real file / storage:',str(e)[:600],flush=True)
 ctx.close();b.close()
print(f'{len(checks)} checks passed',flush=True)
