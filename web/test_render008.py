from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']);page=b.new_page(viewport={'width':844,'height':390});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
 page.set_content((p/'index.html').read_text().replace('<script>',pre+'<script>',1));page.wait_for_timeout(300)
 print('Renderer:',page.evaluate('hasWebGL()?"WebGL":has3D()?"Canvas perspective":"none"'))
 r=page.evaluate('''()=>{let checks=[];lastWild=1e12;if(is3DActive())$('view').click();for(const [i,e] of entries.entries()){S.zone=e.zone;S.x=e.x;S.z=e.z;update();observe();render3D(100000+i*200);let c=document.querySelector('canvas[data-model]');if(!c||c.dataset.rendered!=='true')throw Error('model not rendered '+e.id);let d=c.getContext('2d').getImageData(110,20,200,125).data,n=0;for(let k=0;k<d.length;k+=4){let r=d[k],g=d[k+1],b=d[k+2];if(Math.abs(r-32)+Math.abs(g-58)+Math.abs(b-64)>28&&Math.abs(r-54)+Math.abs(g-89)+Math.abs(b-83)>22)n++}if(n<=100)throw Error('insufficient pixels '+e.id+' '+n);checks.push(e.id+' '+n+' geometry pixels');$('done').click()}return checks}''')
 for x in r:print('PASS',x)
 assert not errors,errors
 print('PASS no JavaScript errors');print(f'{len(r)+1} checks passed');b.close()
