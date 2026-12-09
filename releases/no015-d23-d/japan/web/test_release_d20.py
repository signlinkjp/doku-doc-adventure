from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
root=Path(__file__).resolve().parents[1];out=root/'evidence-d20';out.mkdir(exist_ok=True);h=(root/'web/japan-preview-d20.html' if (root/'web/japan-preview-d20.html').exists() else root/'web/index.html').read_text();checks=[]
def ck(n,v):
 assert v,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 snap={'version':1,'edition':'japan','zone':'mainland','x':5,'z':5,'hp':91,'rp':135,'observed':['habu','au_brown'],'master':['habu','asia_kingcobra'],'scenarioDoneD12':{'habu':[0],'au_brown':[0]},'avatar':{'name':'探検家D20'},'stock':{'guide':3},'usedBoxes':['reef','forest'],'locale':'en','quality':'high','pro':True}
 def load(snap):
  pre='<script>window.__dokuNativeSnapshot='+json.dumps(snap,ensure_ascii=False)+';window.bridgeD20=[];Object.defineProperty(window,"webkit",{value:{messageHandlers:{dokuSave:{postMessage:(x)=>{bridgeD20.push(JSON.parse(x));window.dokuSaveResult?.(true)}}}}});</script>'
  p.set_content(h.replace('<script>',pre+'<script>',1),timeout=60000);p.wait_for_function('window.fieldDetailStatusD20&&window.graphicsStatus',timeout=60000)
 load(snap)
 ck('Japan native restores edition-scoped snapshot',p.evaluate('S.zone==="mainland"&&S.rp===135&&S.hp===91&&S.avatar.name==="探検家D20"&&S.locale==="en"'))
 ck('foreign progress stripped',p.evaluate('S.observed.length===1&&S.master.length===1&&Object.keys(S.scenarioDoneD12).length===1&&S.usedBoxes.length===1'))
 ck('Japan runtime registry 6 zones',p.evaluate('Object.keys(zones).sort().join() === "beach,forest,mainland,museum,sea,town"&&Land.props("asia_east").length===0&&worldLessons.length===0&&asiaStationsD18.length===0&&entries.length===100'))
 ck('Japan exclusive model payload absent',p.evaluate('!Object.hasOwn(wildAssetStatus015D6().models,"asia_kingcobra")&&!Object.keys(wildAssetStatus015D6().models).some(k=>k.startsWith("d20_"))'))
 p.evaluate('travel()');ck('English travel UI & foreign gate',p.locator('[data-zone=asia_east],[data-zone=amazon],[data-zone=reef]').count()==0 and p.locator('[data-zone=forest]').count()==1);p.evaluate('close();book()');ck('English book 100 entries',p.locator('#modalBody .tile').count()==100);p.evaluate('close();S.locale="ja";S.quality="high";update()')
 rows=[]
 for zone in ['forest','mainland','town','beach','sea','museum']:
  p.evaluate('(zone)=>{S.zone=zone;S.x=5;S.z=5;S.quality="high";Ocean.reset();update()}',zone);p.wait_for_function('performanceStatus8().zone===S.zone&&graphicsStatus().draws>0',timeout=40000);p.wait_for_timeout(250);st=p.evaluate('({graphics:graphicsStatus(),floor:fieldDetailStatusD20(),forest:forestStatus7(),err:document.querySelector("#world3d").getContext("webgl").getError()})');ck(zone+' WebGL no error',st['graphics']['renderer']=='WebGL' and st['err']==0);ck(zone+' detail draw/cache bound',(st['floor']['draws']>0 if zone!='museum' else st['floor']['draws']==0) and st['floor']['cache']<=36 and st['floor']['draws']<=27);rows.append({'zone':zone,**st});p.screenshot(path=str(out/('japan-'+zone+'.png')))
 p.evaluate('S.zone="forest";S.quality="low";update()');p.wait_for_function('performanceStatus8().zone===S.zone&&fieldDetailStatusD20().draws===0',timeout=30000);ck('low mode disables additional floor geometry',p.evaluate('fieldDetailStatusD20().draws===0'))
 p.evaluate('S.rp=146;save()');ck('native bridge Japan tagged save',p.evaluate('bridgeD20.at(-1).edition==="japan"&&bridgeD20.at(-1).rp===146'))
 ck('English/native/field no page exceptions',not errs)
 p.close();p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1);p.on('pageerror',lambda e:errs.append(str(e)));load({**snap,'edition':'development','zone':'amazon','rp':9999});ck('development native snapshot rejected',p.evaluate('S.zone==="forest"&&S.rp===0'))
 ck('no exceptions on foreign snapshot rejection',not errs);b.close()
(out/'release-report.json').write_text(json.dumps({'pass':checks,'fields':rows},ensure_ascii=False,indent=2));print(len(checks),'PASS',flush=True)
