from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,statistics
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
html=(root/'web/index.html').read_text();assert html==(root/'ios/DokuDoc/Web/index.html').read_text()
# Test-only hooks: exact same render function, compare cull disabled/enabled at identical camera/time.
anchor='window.render3D=t=>{render(t);preview(t)};'
assert html.count(anchor)==1
html=html.replace(anchor,anchor+'''window.d8Test=(t,disable=false)=>{let orig=outside8;try{if(disable)outside8=()=>false;prevRender=-1000;render(t);let p=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let hash=2166136261;for(const v of p)hash=Math.imul(hash^v,16777619);return {hash:hash>>>0,draws:stats015B.draws,triangles:stats015B.triangles,perf:performanceStatus8(),error:gl.getError()}}finally{outside8=orig}};window.d8AssetTest=(name)=>{prevRender=-1000;render(2000);let before=stats015B.draws;placeAsset8(name,S.x,.05,S.z,.7,0);gl.finish();return {draws:stats015B.draws-before,error:gl.getError()}};''')
checks=[];rows=[]
def ck(n,v):
 assert v,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content(html.replace('<script>','<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script><script>',1));p.wait_for_function('window.d8Test && graphicsStatus().rockReady',timeout=30000);p.evaluate('entries.forEach(e=>contactSeen.add(e.id));S.pro=true;lastWild=1e12;S.quality="high";update()')
 ck('lazy buffers not all allocated on GPU',p.evaluate('performanceStatus8().pending>0 && performanceStatus8().uploaded>0'))
 for zone in ['forest','town','beach','sea','reef','mainland','australia','amazon','museum']:
  p.evaluate('(z)=>{S.zone=z;S.x=5;S.z=5;if(z==="museum"){S.master=entries.slice(0,16).map(e=>e.id);exhibitPage=0}window.resetDepth();update()}',zone)
  r=p.evaluate('''()=>{let a=d8Test(1234,true),b=d8Test(1234,false);return {a,b,assets:assetStatus8().drawn}}''');ck(zone+' cull pixel hash identical',r['a']['hash']==r['b']['hash']);ck(zone+' GL error zero',r['a']['error']==0 and r['b']['error']==0 and not errors);ck(zone+' no more draws',r['b']['draws']<=r['a']['draws']);rows.append({'zone':zone,**r});print(zone,r['a']['draws'],r['b']['draws'],r['a']['triangles'],r['b']['triangles'],r['assets'],flush=True)
 p.evaluate('S.zone="forest";S.x=5;S.z=5;update()');models=p.evaluate('assetStatus8().models');ck('13 verified asset definitions',len(models)==13)
 for n in models:
  r=p.evaluate('n=>d8AssetTest(n)',n);ck(n+' direct scene submission',r['draws']>0 and r['error']==0)
 ck('no JS errors',not errors);b.close()
(out/'report.json').write_text(json.dumps({'checks':checks,'rows':rows},indent=2));print(len(checks),'PASS')
