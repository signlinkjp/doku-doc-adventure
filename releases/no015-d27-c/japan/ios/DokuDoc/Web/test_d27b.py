from pathlib import Path
import re,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
checks=[]
def ck(n,v):
 checks.append((n,bool(v))); print(('PASS ' if v else 'FAIL ')+n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844}); errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 html=(root/'index.html').read_text(); paths=re.findall(r'<script src="([^"]+)"></script>',html)
 p.set_content(re.sub(r'<script src="[^"]+"></script>','',html));p.evaluate('window.requestAnimationFrame=()=>0;window.setInterval=()=>0')
 for f in paths[:-1]:
  print('LOAD',f,flush=True);p.add_script_tag(content=(root/f).read_text())
 ck('main loads with no page errors',not errs);print('errors',errs,flush=True)
 ev=p.evaluate
 ck('100 IDs exact',ev('entries.length===100&&entries.every(e=>HAB27[e.id])&&Object.keys(HAB27).length===100'))
 ck('412 questions retained',ev('entries.reduce((n,e)=>n+1+questionsD12(e).length,0)===412'))
 ck('Japan gate',ev('!zones.asia_east&&!canTravelD18("asia_east",true)'))
 ck('D26 extent & avatar',ev('fieldSizeD26("mainland")===240&&fieldSizeD26("sea")===160&&humanScaleD26("forest")===.65'))
 ck('all clear of colliders',ev('entries.every(e=>clearAtD26(e.zone,e.x,e.z))'))
 ck('all anchors spaced >=2',ev('entries.every(a=>entries.every(b=>a===b||a.zone!==b.zone||Math.hypot(a.x-b.x,a.z-b.z)>=2))'))
 ck('24 exhibits preserved',ev('entries.filter(e=>e.habitatD27.mode==="exhibit").length===24'))
 print('PLACEMENT',ev('Object.values(placement27).reduce((a,v)=>(a[v.status]=(a[v.status]||0)+1,a.moved=(a.moved||0)+Number(v.moved),a.unmatched=(a.unmatched||0)+Number(!v.matched),a),{})'),flush=True)
 print("BLOCKED",ev("entries.filter(e=>!clearAtD26(e.zone,e.x,e.z)).map(e=>[e.id,e.x,e.z])"));print("UNMATCHED",ev("Object.entries(placement27).filter(([k,v])=>v.status!=='candidate'&&!v.matched)"))
 ck('all supported or exhibit matches',ev('Object.values(placement27).filter(e=>e.status!=="candidate").every(e=>e.matched)'))
 ck('all sites UI reachable',ev('entries.every(e=>{S.zone=e.zone;S.x=e.x;S.z=e.z;update();return near().id===e.id&&!$("observe").disabled&&!$("interact").disabled})'))
 ck('non-contact observe and dedupe',ev('(()=>{const e=entries.find(e=>e.id==="habu");S.zone=e.zone;S.observed=[];S.rp=0;for(let a=0;a<6.28;a+=.3){S.x=e.x+4*Math.cos(a);S.z=e.z+4*Math.sin(a);if(!Land.hit(e.zone,S.x,S.z)&&observable27()?.id===e.id){observe();close();observe();close();return S.observed.length===1&&S.rp===10}}return false})()'))
 ck('far visibility rejected',ev('(()=>{const e=entries[0];S.zone=e.zone;S.x=e.x+8;S.z=e.z;return !visible27(e)})()'))
 ck('nearest post hint',ev('(()=>{S.zone="mainland";S.x=80;S.z=80;return nearestPost27("lab").distance>=0&&exploreHint27().includes("m")})()'))
 ck('all 412 training answers and progress',ev('(()=>{S.rp=0;S.master=[];S.observed=[];S.scenarioDoneD12={};let count=0;for(const e of entries){S.zone=e.zone;S.x=e.x;S.z=e.z;for(let k=-1;k<questionsD12(e).length;k++){begin(e,false,k);answer((current.q||e).correct);if(!current.answered||!S.master.includes(e.id)||(k>=0&&!S.scenarioDoneD12[e.id]?.includes(k)))return false;close();count++}}return count===412&&S.master.length===100&&S.rp===3000})()'))
 ck('line-of-sight blocks collision proxy',ev('(()=>{const o=Land.props("mainland").find(o=>o.kind==="lab");S.zone="mainland";S.x=o.x-2.4;S.z=o.z;return !visible27({zone:S.zone,x:o.x+2.4,z:o.z})})()'))
 ck('native save bridge keeps original edition & progress',ev('(()=>{let saved;window.webkit={messageHandlers:{dokuSave:{postMessage:v=>saved=JSON.parse(v)}}};save();delete window.webkit;return saved?.edition==="japan"&&saved.version===1&&saved.master.length===100&&saved.rp===3000})()'))
 ck('actual land movement step and bounds',ev('(()=>{S.zone="mainland";let p={x:239,z:239};for(let i=0;i<40;i++)p=Land.step(S.zone,p.x,p.z,1,1,.05);return p.x<=239.55&&p.z<=239.55&&p.x>200&&p.z>200})()'))
 ck('actual ocean movement step and bounds',ev('(()=>{S.zone="sea";Ocean.reset();let p={x:159,z:159};for(let i=0;i<40;i++)p=Ocean.step(.05,p.x,p.z,1,1);return p.x<=159.55&&p.z<=159.55})()'))
 try:
  p.add_script_tag(content=(root/paths[-1]).read_text());print('renderer errors',errs,flush=True);ck('renderer initializes',ev('typeof graphicsStatus==="function"')); print('graphics',ev('typeof graphicsStatus==="function"?graphicsStatus():null'),flush=True)
 except Exception as e: print('renderer blocker',str(e)[:500],flush=True)
 for zone in ['forest','town','beach','sea','mainland','museum']:
  try:
   result=ev('z=>{S.zone=z;S.x=5;S.z=5;S.quality="low";Ocean.reset();update();draw2D();drawMap();return true}',zone)
   ck(zone+' actual 2D/map draw',result)
  except Exception as e: print('draw error',str(e)[:200]);ck(zone+' actual 2D/map draw',False)
 ck('no page JS errors',not errs)
 b.close()
print(sum(v for _,v in checks),'PASS',sum(not v for _,v in checks),'FAIL',flush=True)
