from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).with_name('index.html'); checks=[]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    pre='<script>let mockData=null;Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
    page.set_content(p.read_text().replace('<script>',pre+'<script>',1));page.wait_for_timeout(300)
    def check(label, expr):
        assert page.evaluate(expr),label
        checks.append(label);print('PASS',label,flush=True)
    check('100m field constant','FIELD014B===100')
    for zone in ['forest','mainland','town','beach','australia','amazon']:
        check(zone+' outer movement bound',f'(()=>{{let p={{x:99.54,z:98}};for(let i=0;i<30;i++)p=Land.step("{zone}",p.x,p.z,1,0,.05);return Math.abs(p.x-99.55)<1e-6}})()')
        check(zone+' beyond old field',f'(()=>{{let p={{x:12,z:14}};for(let i=0;i<40;i++)p=Land.step("{zone}",p.x,p.z,1,0,.05);return p.x>13&&!Land.hit("{zone}",p.x,p.z)}})()')
    check('sea outer movement bound','(()=>{Ocean.reset();let p={x:99.54,z:98};for(let i=0;i<100;i++)p=Ocean.step(.05,p.x,p.z,1,0);return p.x===99.55})()')
    check('sea old boundary passable','(()=>{Ocean.reset();let p={x:11.54,z:5};for(let i=0;i<100;i++)p=Ocean.step(.05,p.x,p.z,1,0);return p.x>12})()')
    print('Renderer:',page.evaluate('graphicsStatus()'))
    assert not errors,errors
    print('PASS no JS errors');print(len(checks)+1,'checks passed');b.close()
