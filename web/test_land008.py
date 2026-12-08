from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent; checks=[]
def check(n,v):
 assert v,n
 checks.append(n);print('PASS',n,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); page=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 pre='<script>let mockData=null;Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
 page.set_content(p.joinpath('index.html').read_text().replace('<script>',pre+'<script>',1));page.wait_for_timeout(600)
 def ev(s):return page.evaluate(s)
 def snap(n):page.screenshot(path=str(p/n))
 def fit():return ev('''()=>{let a=[...document.querySelectorAll('.brand,.stats,.world,.pad,.actions,.docline,.nav,.foot')];return a.every(e=>{let r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})}''')
 check('landscape layout active',ev('getComputedStyle(document.querySelector(".shell")).display==="grid"'))
 check('landscape no page overflow',fit())
 check('world useful height',ev('document.querySelector(".world").clientHeight>=150'))
 check('pad left, actions right',ev('document.querySelector(".pad").getBoundingClientRect().right<document.querySelector(".world").getBoundingClientRect().left&&document.querySelector(".actions").getBoundingClientRect().left>document.querySelector(".world").getBoundingClientRect().right'))
 snap('preview-no007-landscape-forest.png')
 for z in ['forest','mainland','town','beach']:
  check(z+' props',ev(f'Land.props("{z}").length>0'))
  check(z+' spawn clear',ev(f'!Land.hit("{z}",5,5)'))
  check(z+' objectives clear',ev(f'entries.filter(e=>e.zone==="{z}").every(e=>!Land.hit("{z}",e.x,e.z))&&!Land.hit("{z}",...zones["{z}"].supply)'))
  check(z+' collision center',ev(f'(()=>{{const o=Land.props("{z}")[0];return Land.hit("{z}",o.x,o.z)}})()'))
  check(z+' collision stops approach',ev(f'(()=>{{const o=Land.props("{z}")[0];let x=o.x-o.w/2-.28,z=o.z;for(let i=0;i<15;i++){{let a=Land.step("{z}",x,z,1,0,.05);x=a.x;z=a.z}}return !Land.hit("{z}",x,z)&&x<o.x}})()'))
 check('land objective reachability on quarter-unit grid',ev('''()=>['forest','mainland','town','beach'].every(zone=>{let q=[[20,20]],seen=new Set(['20,20']);for(let i=0;i<q.length;i++){let [x,z]=q[i];for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=z+dz,k=a+','+b;if(a<2||b<2||a>46||b>46||seen.has(k)||Land.hit(zone,a/4,b/4))continue;seen.add(k);q.push([a,b])}}return [...entries.filter(e=>e.zone===zone).map(e=>[e.x,e.z]),zones[zone].supply].every(([x,z])=>q.some(([a,b])=>Math.hypot(a/4-x,b/4-z)<.6))})'''))
 check('town clinic and lab',ev('Land.props("town").some(o=>o.kind==="clinic")&&Land.props("town").some(o=>o.kind==="lab")'))
 check('forest has tropical trees',ev('Land.props("forest").some(o=>o.kind==="palm")'))
 check('mainland has conifers',ev('Land.props("mainland").some(o=>o.kind==="pine")'))
 check('town roads marked',ev('Land.path("town",6,2)&&!Land.path("town",2,2)'))
 page.click('#travel');page.click('[data-zone="town"]');page.wait_for_timeout(250);snap('preview-no007-landscape-town.png');check('travel town',ev('S.zone==="town"'))
 page.click('#doctor');check('landscape doctor opens',page.locator('#overlay').is_visible());check('modal scroll fit',ev('document.querySelector(".panel").getBoundingClientRect().bottom<=innerHeight+1'));page.click('#close')
 page.click('#travel');page.click('[data-zone="sea"]');page.wait_for_timeout(250);check('sea buttons visible',page.locator('#dive').is_visible() and page.locator('#surface').is_visible());check('landscape sea fits',fit());check('all sea controls visible without scrolling',ev('''()=>{let r=document.querySelector('.actions').getBoundingClientRect();return [...document.querySelectorAll('.actions button:not([hidden])')].every(e=>{let b=e.getBoundingClientRect();return b.top>=r.top-1&&b.bottom<=r.bottom+1})}'''));page.click('#dive');check('dive target',ev('getDepth()===.55'));snap('preview-no007-landscape-sea.png')
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300);check('portrait enabled',ev('getComputedStyle(document.querySelector(".shell")).display!=="grid"'));check('portrait no horizontal overflow',ev('document.documentElement.scrollWidth<=innerWidth+1'));check('rotate retains ocean state',ev('S.zone==="sea"&&getDepth()===.55'));check('portrait orientation hint',page.locator('#orientationNote').is_visible());snap('preview-no007-portrait.png')
 page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(300);check('landscape reflow',fit());check('input cleared after rotate',ev('move.size===0'))
 page.click('#language');check('40 locales retained',page.locator('[data-locale]').count()==40);page.click('[data-locale="en"]');page.wait_for_timeout(150);check('english landscape label',page.locator('#observe').inner_text().endswith('Observe'));check('english no horizontal overflow',ev('document.documentElement.scrollWidth<=innerWidth+1'))
 check('no JS errors',not errors);print(f'{len(checks)} checks passed');b.close()
