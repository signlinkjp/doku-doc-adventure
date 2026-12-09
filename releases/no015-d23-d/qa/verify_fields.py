from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
f=Path(sys.argv[1]);out=Path('/mnt/data/d23b/evidence');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']);page=b.new_page(viewport={'width':844,'height':390});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.evaluate("()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}});window.requestAnimationFrame=()=>0;}")
 page.set_content(f.read_text(),wait_until='domcontentloaded',timeout=15000);print('boot',page.evaluate('({g:graphicsStatus(),entry:entries.length})'),flush=True)
 for i,z in enumerate(sys.argv[2:]):
  r=page.evaluate('([z,t])=>{S.zone=z;S.x=5;S.z=5;S.quality="high";S.pro=true;Ocean.reset();update();window.render3D(t);return {g:graphicsStatus(),s:scenicStatusD23(),entry:entries.length}}',[z,1000+i*1000]);print(z,json.dumps(r,ensure_ascii=False),flush=True)
  try: page.screenshot(path=str(out/(f.stem+'-'+z+'.png')),timeout=3000)
  except Exception as e: print('screenshot error',z,str(e).splitlines()[0],flush=True)
 print('errors',errors,flush=True);b.close()
