from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
root=Path(__file__).resolve().parents[1];out=root/'evidence-d21';out.mkdir(exist_ok=True);checks=[];rows=[]
def ck(n,v):
 print(('PASS ' if v else 'FAIL ')+n,flush=True);checks.append((n,bool(v)))
mode=sys.argv[1] if len(sys.argv)>1 else 'japan'
files={'japan':'index.html','development':'index.html'}
h=(root/'web'/files[mode]).read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_content(h,timeout=30000);p.wait_for_function('window.fieldQualityD21&&fieldQualityD21().materials.ready.length===3',timeout=20000);ck('three offline terrain maps loaded',p.evaluate('fieldQualityD21().materials.errors.length===0'));ck('WebGL boot',p.evaluate('graphicsStatus().renderer==="WebGL"'))
 ck('curriculum count',p.evaluate('regionStatsD15().okinawa.topics+regionStatsD15().japan.topics===100&&regionStatsD15().okinawa.questions+regionStatsD15().japan.questions===412'));ck('edition data',p.evaluate('entries.length===100&&asiaStationsD18.length===0' if mode=='japan' else 'entries.length===109&&asiaStationsD18.length===14'))
 zones=sys.argv[2:] or (['forest','mainland','town','beach','sea','museum'] if mode=='japan' else ['asia_east','asia_southeast','asia_coast'])
 for zone in zones:
  p.evaluate('(z)=>{S.zone=z;S.x=5;S.z=5;S.quality="high";S.pro=true;Ocean.reset();update()}',zone);p.wait_for_function('performanceStatus8().zone===S.zone&&graphicsStatus().draws>0',timeout=10000);p.wait_for_timeout(100);st=p.evaluate('({g:graphicsStatus(),f:fieldQualityD21(),err:document.querySelector("#world3d").getContext("webgl").getError()})');expected='sand' if zone in ['beach','sea','asia_coast'] else 'dirt' if zone in ['museum','town'] else 'forest';ck(zone+' texture and draw',st['f']['materials']['current']==expected and st['err']==0 and st['g']['draws']>0);rows.append({'zone':zone,**st});p.screenshot(path=str(out/(mode+'-'+zone+'.png')),timeout=15000)
 ck('no page exceptions',not err);b.close()
(out/(mode+'-'+zones[0]+'.json')).write_text(json.dumps({'checks':checks,'rows':rows,'errors':err},ensure_ascii=False,indent=2));print(sum(v for _,v in checks),'PASS',sum(not v for _,v in checks),'FAIL');sys.exit(any(not v for _,v in checks))
