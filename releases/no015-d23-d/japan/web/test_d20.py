from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib,base64,sys
root=Path(__file__).resolve().parents[1]; out=root/'evidence-d20';out.mkdir(exist_ok=True);checks=[];fail=[]
def ck(n,v):
 (checks if v else fail).append(n);print(('PASS ' if v else 'FAIL ')+n,flush=True)
def state(p,expr):return p.evaluate(expr)
ck('web/iOS identical',(root/'web/index.html').read_bytes()==(root/'ios/DokuDoc/Web/index.html').read_bytes())
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for mode,name in [('japan','index.html')]:
  if len(sys.argv)>1 and sys.argv[1]!=mode:continue
  p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True);err=[];p.on('pageerror',lambda e:(err.append(str(e)),print('PAGE ERROR',e,flush=True)))
  pre='<script>let mockData=null;let saveKey=null;Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{saveKey=k;mockData=v}}});</script>'
  h=(root/'web'/name).read_text();p.set_content(h.replace('<script>',pre+'<script>',1),timeout=60000);p.wait_for_function('window.asiaStatusD18&&window.graphicsStatus&&window.wildAssetStatus015D6',timeout=40000)
  ck(mode+' boot',not err);ck(mode+' domestic 100 topics / 412 questions',state(p,'regionStatsD15().okinawa.topics+regionStatsD15().japan.topics===100&&regionStatsD15().okinawa.questions+regionStatsD15().japan.questions===412'))
  p.evaluate('S.pro=false;travel()');ck(mode+' free gate',state(p,'!canTravelD18("asia_east",false)&&!canTravelD18("asia_coast",false)'))
  p.evaluate('close();S.pro=true;travel()')
  if mode=='development':
   ck('3 Asia fields / 14 research sites',state(p,'asiaStatusD18().fields===3&&asiaStatusD18().stations===14&&curriculumStatusD12().active===109&&!asiaStatusD18().clinicalQuizEnabled'))
   ck('all research sites collision free',state(p,'asiaStationsD18.every(e=>!Land.hit(e.zone,e.x,e.z))'))
   for zone in ['asia_east','asia_southeast','asia_coast']:
    p.evaluate('close();travel()');p.locator('[data-zone='+zone+']').click();ck(zone+' travel',state(p,'S.zone')==zone);p.evaluate('S.quality="high";update()');p.wait_for_function('performanceStatus8().zone===S.zone',timeout=30000);ck(zone+' WebGL draw',state(p,'graphicsStatus().renderer==="WebGL"&&graphicsStatus().draws>0'));p.screenshot(path=str(out/(zone+'.png')))
   for r in state(p,'asiaStationsD18.map(e=>({id:e.id,zone:e.zone,model:e.model||null}))'):
    p.evaluate('(id)=>{let e=asiaStationsD18.find(v=>v.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update()}',r['id']);ck(r['id']+' observation only',state(p,'!$("observe").disabled&&$("interact").disabled&&$("supply").disabled'))
    if r['model']:
     p.wait_for_function('(id)=>wildAssetStatus015D6().drawn.includes(id)',arg=r['model'],timeout=40000);ck(r['id']+' field PBR',state(p,'document.querySelector("#world3d").getContext("webgl").getError()===0'));p.screenshot(path=str(out/(r['id']+'-field.png')))
    p.evaluate('observe()');ck(r['id']+' reference modal',p.locator('#asiaReturnD18').count()==1)
    if r['model']:
     p.wait_for_function('document.querySelector("canvas[data-model]")?.dataset.previewMode7==="pbr"',timeout=40000);c=p.locator('canvas[data-model]');ck(r['id']+' PBR observation',c.get_attribute('data-rendered')=='true');(out/(r['id']+'-observation.png')).write_bytes(base64.b64decode(c.evaluate('(c)=>c.toDataURL("image/png").split(",")[1]')))
    p.evaluate('close()')
   ck('research no RP, observation, mastery or training',state(p,'S.rp===0&&S.observed.length===0&&S.master.length===0&&Object.keys(S.scenarioDoneD12).length===0'))
   p.evaluate('travel()');p.locator('[data-zone=forest]').click();ck('return to Japan',state(p,'S.zone==="forest"'))
  else:
   ck('Japan gate removes all foreign choices',p.locator('[data-zone=asia_coast],[data-zone=asia_east],[data-zone=amazon],[data-zone=reef],#asiaResearchD17').count()==0 and state(p,'!canTravelD18("asia_coast",true)&&!canTravelD18("amazon",true)&&entries.length===100'))
   ck('Japan Asia-only payload absent',state(p,'asiaStationsD18.length===0&&asiaRegistryD17.priorityCandidateSpecies.length===0&&!Object.hasOwn(wildAssetStatus015D6().models,"asia_kingcobra")'))
   p.evaluate('close();book()');ck('Japan guide 100 / no world option',p.locator('#modalBody .tile').count()==100 and p.locator('#bookRegionD15 option[value=world]').count()==0);p.evaluate('close()')
   # Exercise every domestic question, record every correct answer, check every site at anchor coordinates (not walk-path proof).
   p.evaluate('S.quality="low";S.rp=0;S.master=[];S.observed=[];S.scenarioDoneD12={};lastWild=1e12;entries.forEach(e=>contactSeen.add(e.id));update()')
   ids=state(p,'entries.map(e=>e.id)');counts=0
   for i in range(0,len(ids),10):
    result=p.evaluate('''ids=>{let rows=[];for(const id of ids){let e=entries.find(x=>x.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update();let a={id,near:near()?.id===id,access:!$("observe").disabled&&!$("interact").disabled,clear:isSea(e.zone)?!Ocean.hit(e.x,e.z,0):!Land.hit(e.zone,e.x,e.z),questions:[]};let qs=questionsD12(e);for(let k=-1;k<qs.length;k++){begin(e,false,k);const q=current.q||e;const good=Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length&&!!sources[q.src];answer(q.correct);a.questions.push({k,good,saved:current.answered&&S.master.includes(e.id)&&(k<0||S.scenarioDoneD12[id]?.includes(k))});close()}rows.push(a)}return rows}''',ids[i:i+10]);
    for r in result:
     ck(r['id']+' site access',r['near'] and r['access']);ck(r['id']+' anchor collision check',r['clear']);
     for q in r['questions']:
      ck(r['id']+' question '+str(q['k']),q['good'] and q['saved']);counts+=1
   ck('all 412 correct answer runs',counts==412);ck('100 mastered and reward exactly once',state(p,'S.master.length===100&&S.rp===3000&&Object.values(S.scenarioDoneD12).reduce((a,x)=>a+x.length,0)===312'));ck('isolated save key',state(p,'saveKey==="poison-world-001-japan-d20"'));p.evaluate('S.quality="high";close();update()')
   for id in ['d17_hornet','seasnake']:
    p.evaluate('(id)=>{let e=entries.find(e=>e.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;Ocean.reset();update()}',id)
    p.wait_for_function('(id)=>wildAssetStatus015D6().drawn.includes(id)',arg=id,timeout=40000);ck(id+' Japan field PBR',state(p,'document.querySelector("#world3d").getContext("webgl").getError()===0'));p.screenshot(path=str(out/(id+'-field.png')))
    p.evaluate('(id)=>openSpecimen7(entries.find(e=>e.id===id),"book")',id);p.wait_for_function('document.querySelector("canvas[data-model]")?.dataset.previewMode7==="pbr"',timeout=40000);c=p.locator('canvas[data-model]');ck(id+' Japan observation PBR',c.get_attribute('data-rendered')=='true');(out/(id+'-observation.png')).write_bytes(base64.b64decode(c.evaluate('(c)=>c.toDataURL("image/png").split(",")[1]')));p.evaluate('close()')
   ck('cache cap 3 / draw cap 1',state(p,'wildCacheD14().cached.length<=3&&wildAssetStatus015D6().draws<=1'))
  ck(mode+' no page exceptions',not err);p.close()
 b.close()
(out/('report-'+(sys.argv[1] if len(sys.argv)>1 else 'all')+'.json')).write_text(json.dumps({'pass':checks,'fail':fail},ensure_ascii=False,indent=2));print(len(checks),'PASS',len(fail),'FAIL',flush=True)
sys.exit(bool(fail))
