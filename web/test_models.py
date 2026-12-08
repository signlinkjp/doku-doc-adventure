from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).with_name('index.html'); checks=[]
def check(label,cond):
    assert cond,label
    checks.append(label)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    pre='<script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{}}});</script>'
    page.set_content(p.read_text().replace('<script>','<script></script>'+pre+'<script>',1));page.wait_for_timeout(300)
    print('World engine:',page.evaluate('window.hasWebGL()?"WebGL":window.has3D()?"Canvas2D perspective mesh":"unavailable"'),flush=True)
    check('3D engine available',page.evaluate('window.has3D()'))
    check('30 model entries, all mapped',page.evaluate('Object.keys(modelCoverage()).length===30&&Object.values(modelCoverage()).every(Boolean)'))
    page.click('#view') # use 2D world while testing independent 3D model viewer
    for eid in page.evaluate('entries.map(e=>e.id)'):
        page.evaluate('(id)=>{const e=entries.find(e=>e.id===id);S.zone=e.zone;S.x=e.x;S.z=e.z;update();observe()}',eid)
        page.wait_for_selector('canvas[data-rendered=true]')
        # Detect actual non-background geometry in central region, not merely a DOM marker.
        pixels=page.evaluate('''()=>{let c=document.querySelector('canvas[data-model]'), d=c.getContext('2d').getImageData(110,20,200,125).data, n=0;for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(Math.abs(r-32)+Math.abs(g-58)+Math.abs(b-64)>28&&Math.abs(r-54)+Math.abs(g-89)+Math.abs(b-83)>22)n++}return n}''')
        check('Rendered geometry '+eid,pixels>100)
        if eid in ['habu','octo','lion','jelly','alocasia']:
            page.locator('canvas[data-model]').screenshot(path=str(p.with_name('model-'+eid+'.png')))
        page.click('#done')
    page.click('#doctor');page.wait_for_selector('canvas[data-rendered=true]'); check('Doctor 3D preview',page.locator('canvas[data-model=doctor]').count()==1); page.locator('canvas[data-model]').screenshot(path=str(p.with_name('model-doctor.png')))
    box=page.locator('canvas[data-model]').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2;old=page.evaluate('modelPreviewAngle()');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+50,y,steps=5);page.mouse.up();check('Model rotation drag',abs(page.evaluate('modelPreviewAngle()')-old)>.3)
    page.click('#close');page.evaluate('S.zone="forest";S.x=5;S.z=5;update()');page.click('#view');page.wait_for_timeout(500);page.screenshot(path=str(p.with_name('preview-no005-world.png')));check('3D world restored',page.locator('#world3d').is_visible());check('No JavaScript errors',not errors);b.close()
print('\n'.join('PASS '+x for x in checks));print(f'{len(checks)} checks passed')
