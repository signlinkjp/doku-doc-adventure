from playwright.sync_api import sync_playwright
from pathlib import Path
import json,re
p=Path(__file__).with_name('index.html'); checks=[]
def check(label,cond):
    assert cond,label
    checks.append(label)
def load(page,snapshot=None):
    pre='<script>let mockData='+json.dumps(snapshot)+';Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
    page.set_content(p.read_text().replace('<script>','<script></script>'+pre+'<script>',1));page.wait_for_timeout(100)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));load(page)
    page.evaluate('if(window.has3D?.()) document.getElementById("view").click()')
    check('40 locale rows',page.evaluate('Object.keys(LOCALES).length===40&&Object.values(LOCALES).every(a=>a.length===16&&a.every(Boolean))'))
    page.click('#menuToggle');page.click('#language');check('40 selectable languages',page.locator('[data-locale]').count()==40);page.click('[data-locale="en"]')
    check('English main UI',page.locator('#observe').inner_text()=='🔍 Observe' and page.locator('#settings').inner_text()=='⚙ Settings')
    check('English lesson text coverage all 30 (name/info/scene/choices/why)',page.evaluate('entries.slice(0,30).every(e=>[e.name,e.info,e.scene,...e.choices,e.why].every(t=>Object.hasOwn(EN,t)))'))
    check('English self encounter text coverage',page.evaluate('Object.entries(selfScenes).filter(([id])=>!lesson8Hints[id]).every(([id,t])=>Object.hasOwn(EN,t))'))
    page.evaluate('S.x=3.5;S.z=3.5;update()');page.click('#interact');check('English emergency screen',page.locator('#modalTitle').inner_text()=='Rescue simulation' and 'A companion was bitten' in page.locator('#modalBody').inner_text());check('English choices preserve correct index',page.locator('[data-answer="1"]').inner_text()=='2. Limit movement and promptly arrange rescue and medical care');page.click('#doctorHint');check('English doctor dynamic hint','professional help' in page.locator('#doctorText').inner_text());page.click('[data-answer="1"]');check('English result / reward',page.locator('#modalTitle').inner_text()=='Response successful!' and page.evaluate('S.master.includes("habu")&&S.rp===30'));page.screenshot(path=str(p.with_name('preview-en.png')));page.click('#continue')
    codes=page.evaluate('Object.keys(LOCALES)')
    for code in codes:
        page.click('#menuToggle');page.click('#language');page.click(f'[data-locale="{code}"]');check('locale switch / main labels / width '+code,page.evaluate('(code)=>S.locale===code&&document.documentElement.lang===code&&document.getElementById("observe").textContent==="🔍 "+LOCALES[code][4]&&document.documentElement.scrollWidth<=innerWidth',code))
    page.click('#menuToggle');page.click('#language');page.click('[data-locale="ar"]');page.click('#menuToggle');page.click('#settings');check('Arabic modal RTL',page.locator('.panel').get_attribute('dir')=='rtl');page.screenshot(path=str(p.with_name('preview-ar.png')));page.click('#close');check('fallback notice', 'UI preview' in page.locator('#localeNotice').inner_text());snapshot=page.evaluate('mockData');page.close()
    page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.on('pageerror',lambda e:errors.append(str(e)));load(page,snapshot);check('locale and progress restored (mock storage)',page.evaluate('S.locale==="ar"&&S.master.includes("habu")&&S.rp===30'));page.click('#menuToggle');page.click('#language');page.click('[data-locale="ja"]');check('Japanese round trip',page.locator('#observe').inner_text()=='🔍 観察' and page.locator('#localeNotice').is_hidden());page.click('#menuToggle');page.click('#language');page.screenshot(path=str(p.with_name('preview-languages.png')));page.click('[data-locale="en"]');page.click('#menuToggle');page.click('#settings');page.click('#reset');page.click('#confirmReset');check('reset retains locale',page.evaluate('S.locale==="en"&&S.rp===0&&S.master.length===0'));check('no JS errors',not errors);b.close()
print('\n'.join('PASS '+x for x in checks));print(f'{len(checks)} checks passed')
