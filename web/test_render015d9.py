from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390});err=[];p.on('pageerror',lambda e:err.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 p.set_content((root/'index.html').read_text().replace('<script>',pre+'<script>',1));p.wait_for_function('window.inspectionStatus7&&graphicsStatus().rockReady',timeout=40000);p.evaluate('lastWild=1e12;entries.forEach(e=>contactSeen.add(e.id));if(is3DActive())$("view").click()')
 ids=p.evaluate('entries.map(e=>e.id)');assert len(ids)==69
 for id in ids:
  p.evaluate('(id)=>openSpecimen7(entries.find(e=>e.id===id),"museum")',id)
  p.wait_for_function('(id)=>{let c=document.querySelector("canvas[data-model]");return c?.dataset.model===id&&c.dataset.rendered==="true"&&(["octo","stone","jelly"].includes(id)?c.dataset.previewMode7==="pbr":c.dataset.previewMode7==="schematic")}',arg=id,timeout=30000)
  # Entire actual responsive canvas, not the fixed 200x125 rectangle of the obsolete 008 test.
  r=p.evaluate('''()=>{let c=document.querySelector('canvas[data-model]'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,colors=new Set();for(let i=0;i<d.length;i+=16)colors.add((d[i]<<16)|(d[i+1]<<8)|d[i+2]);return {colors:colors.size,width:c.width,height:c.height,mode:c.dataset.previewMode7}}''')
  assert r['colors']>=5 and r['width']>=160 and r['height']>=120,(id,r);print('PASS',id,r,flush=True);p.evaluate('close()')
 assert not err,err;print('PASS no JavaScript errors',flush=True);b.close()
