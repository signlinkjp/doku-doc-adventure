import sys,json,statistics,time
from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path(sys.argv[1]).read_text();out=Path(sys.argv[2]);rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content(html.replace('<script>','<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script><script>',1));p.wait_for_function('window.graphicsStatus && graphicsStatus().rockReady',timeout=30000)
 for zone in ['forest','town','sea']:
  p.evaluate('(z)=>{entries.forEach(e=>contactSeen.add(e.id));S.pro=true;S.zone=z;S.x=5;S.z=5;S.quality="high";window.resetDepth();lastWild=1e12;update()}',zone);p.wait_for_timeout(250)
  row=p.evaluate('''()=>{let g=document.querySelector('#world3d').getContext('webgl'),a=[],t=performance.now();for(let i=0;i<10;i++){let s=performance.now();window.render3D(t+i*40);g.finish();a.push(performance.now()-s)}return {samples:a.slice(2),stats:graphicsStatus(),performance:window.performanceStatus8?.()||null,error:g.getError()}}''');assert row['error']==0 and not errors,(row,errors);row['zone']=zone;row['median_ms']=statistics.median(row['samples']);rows.append(row);print(zone,row['median_ms'],row['stats']['draws'],row['stats']['triangles'],flush=True)
 b.close()
out.write_text(json.dumps(rows,indent=2))
