from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path(__file__).with_name('index.html')
checks=[]
def check(name, cond):
    assert cond, name
    checks.append(name)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    # Navigation is blocked by runtime policy; inject the exact HTML in a blank tab.
    # The browser origin is opaque, so use an explicitly mocked localStorage.
    def load(target, snapshot='null'):
        import json
        pre = '<script>let mockData='+json.dumps(snapshot)+'; Object.defineProperty(window,"localStorage",{value:{getItem:()=>mockData,setItem:(k,v)=>{mockData=v}}});</script>'
        target.set_content(p.read_text().replace('<script>','<script>'+ '</script>'+pre+'<script>',1));target.wait_for_timeout(300)
    load(page)
    page.evaluate("if(window.has3D?.()) document.getElementById('view').click()")
    check('初期画面・FREE',page.locator('#planBadge').inner_text().startswith('FREE'))
    before=page.evaluate('S.x');page.keyboard.down('ArrowUp');page.wait_for_timeout(550);page.keyboard.up('ArrowUp');check('キーボード移動',page.evaluate('S.x')<before-0.6)
    page.wait_for_timeout(100);check('接近で観察有効',page.locator('#observe').is_enabled());page.click('#observe');check('観察報酬',page.evaluate('S.rp')==10);page.click('#done')
    page.click('#interact');page.click('[data-answer="0"]');check('誤答 HP 低下',page.evaluate('S.hp')==75);page.click('#retry');page.click('#hint');check('ガイド消費',page.evaluate('S.stock.guide')==0);page.click('[data-answer="1"]');check('対応マスター・初回報酬',page.evaluate('S.master.includes("habu") && S.rp===40 && S.stock.beacon===1 && S.stock.guide===1'))
    page.click('#beacon');check('ビーコン消費',page.evaluate('S.stock.beacon')==0);page.click('#continue')
    page.click('#interact');page.click('[data-answer="1"]');check('重複報酬防止',page.evaluate('S.rp')==40);page.click('#continue')
    page.evaluate('S.x=5;S.z=7;update()');page.click('#supply');check('補給箱・再取得防止',page.evaluate('S.rp===55 && S.stock.beacon===1 && S.usedBoxes.includes("forest")') and page.locator('#supply').is_disabled())
    page.click('#bag');page.click('#exchange');check('ポイント交換',page.evaluate('S.rp')==35);page.click('#close')
    page.click('#settings');page.select_option('#diff','hard');page.click('#apply');check('FREE上級ロック',bool(page.locator('#settingsError').inner_text()));page.select_option('#pro','true');page.fill('#name','相方');page.select_option('#color','#46a7a2');page.click('#apply');check('PRO体験・アバター',page.evaluate('S.pro && S.difficulty==="hard" && S.avatar.name==="相方"'))
    # all remaining events via actual travel and observation, use deterministic positioning for event reachability
    for zone in ['forest','sea','town']:
      if page.evaluate('S.zone')!=zone:
        page.click('#travel');page.click(f'[data-zone="{zone}"]')
      for eid in page.evaluate(f'entries.filter(e=>e.zone==="{zone}" && ["fungi","jelly","star","octo","cleaner"].includes(e.id)).map(e=>e.id)'):
        page.evaluate('(id)=>{const e=entries.find(e=>e.id===id); S.x=e.x-.5;S.z=e.z;update()}',eid)
        page.click('#observe');page.click('#done');page.click('#interact');correct=page.evaluate('current.e.correct');page.click(f'[data-answer="{correct}"]');page.click('#continue');check('イベント完走 '+eid,page.evaluate('(id)=>S.master.includes(id)',eid))
    check('全6マスター',page.evaluate('S.master.length')==6)
    page.click('#museum');check('博物館6件解放',page.locator('#modalBody .tile').count()==30 and page.locator('#modalBody .tile').filter(has_text='対応マスター').count()==6);page.click('#close')
    snapshot=page.evaluate("mockData");page.close();page=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True);page.on("pageerror",lambda e:errors.append(str(e)));load(page,snapshot);page.evaluate("if(window.has3D?.()) document.getElementById('view').click()");check('保存復元（ストレージ模擬）',page.evaluate('S.master.length===6 && S.pro && S.avatar.name==="相方"'))
    page.evaluate('S.hp=50;S.x=7;S.z=5;update()');page.click('#interact');page.click('[data-answer="0"]');check('上級GAME OVER',page.locator('#modalTitle').inner_text().startswith('GAME OVER'));page.click('#continue');check('無料復帰',page.evaluate('S.hp')==100)
    check('モバイル横はみ出しなし',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    page.click('#travel');page.click('[data-zone="forest"]');page.evaluate('S.x=3.6;S.z=3.6;update()');page.keyboard.down('ArrowUp');page.wait_for_timeout(350);page.keyboard.up('ArrowUp');check('アバター接触イベント',page.locator('#modalTitle').inner_text()=='緊急！アバターの負傷');page.click('[data-answer="1"]');page.click('#continue');page.click('#travel');page.click('[data-zone="sea"]');page.wait_for_timeout(100)
    # New functionality; positions are set deterministically to test interaction reachability.
    check('30教材・5探索エリア',page.evaluate('entries.length===30 && Object.keys(zones).length===6'))
    for zone in ['forest','sea','town','beach','mainland']:
      if page.evaluate('S.zone')!=zone:
        page.click('#travel');page.click(f'[data-zone="{zone}"]')
      for eid in page.evaluate(f'entries.filter(e=>e.zone==="{zone}"&&!S.master.includes(e.id)).map(e=>e.id)'):
        page.evaluate('(id)=>{const e=entries.find(e=>e.id===id);S.x=e.x;S.z=e.z;update()}',eid)
        page.click('#observe');page.click('#done');page.click('#interact');correct=page.evaluate('current.e.correct');page.click(f'[data-answer="{correct}"]');page.click('#continue');check('追加イベント '+eid,page.evaluate('(id)=>S.master.includes(id)',eid))
    check('全30マスター',page.evaluate('S.master.length===30'))
    page.click('#bag');page.click('#boots');check('ブーツ取得・装着',page.evaluate('S.stock.boots===1&&S.equipped.boots'));page.click('#suit');check('スーツ取得・装着',page.evaluate('S.stock.suit===1&&S.equipped.suit'));page.click('#close')
    page.click('#museum');page.click('#enterMuseum');check('展示室移動',page.evaluate('S.zone==="museum"'));page.click('#travel');page.click('[data-zone="sea"]');page.click('#dive');check('潜水',page.evaluate('window.getDepth()>0'));page.click('#surface');check('浮上',page.evaluate('window.getDepth()===0'))
    yaw=page.evaluate('window.getCameraYaw()');page.click('#turnR');check('カメラ回転',page.evaluate('window.getCameraYaw()')>yaw)
    if page.evaluate('window.has3D()'):
      page.click('#view');page.wait_for_timeout(500);print('3D engine:',page.evaluate('window.hasWebGL()?"WebGL":"Canvas2D perspective mesh"'));check('3D描画キャンバス表示',page.locator('#world3d').is_visible());page.screenshot(path=str(p.with_name('preview.png')));page.click('#travel');page.click('[data-zone="forest"]');page.wait_for_timeout(250);page.screenshot(path=str(p.with_name('preview-forest.png')));page.click('#view');check('2Dフォールバック切替',not page.locator('#world3d').is_visible())
    else: print('SKIP WebGL描画（環境非対応）');page.screenshot(path=str(p.with_name('preview.png')))
    # New doctor flows on a fresh profile, preserving prior regression results.
    page.close();page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page.on('pageerror',lambda e:errors.append(str(e)));load(page)
    check('ブランド統一',page.locator('h1').inner_text().replace('\n',' ').startswith('DOKU DOC'))
    page.click('#coop');check('FREE協力モード案内', 'PRO限定' in page.locator('#modalBody').inner_text());page.click('#close')
    page.click('#doctor');check('博士キャラと探索ヒント',page.locator('.doctor img').count()==1 and '探索のヒント' in page.locator('#modalBody').inner_text());page.click('#docSupply');check('博士補給パス消費',page.evaluate('S.stock.docpass===0 && S.stock.guide===2 && S.stock.beacon===1'));check('補給パス重複防止',page.locator('#docSupply').is_disabled());page.screenshot(path=str(p.with_name('preview-doctor.png')));page.click('#close')
    page.evaluate('S.x=3.5;S.z=3.5;S.hp=15;S.stock.guide=0;update()');page.click('#interact');page.click('#doctorHint');check('アイテムなしでも博士ヒント無料',page.locator('#doctorText').inner_text()!='' and page.evaluate('S.stock.guide===0'));check('ヒント連打防止',page.locator('#doctorHint').is_disabled());page.click('#doctorHelp');check('博士救助・HP安定',page.evaluate('S.hp===40 && S.observed.includes("habu")'));check('博士救助でマスター報酬なし',page.evaluate('S.master.length===0 && S.rp===0'));page.screenshot(path=str(p.with_name('preview-rescue.png')));page.click('#docRetry');page.click('[data-answer="1"]');check('自力対応でマスター解放',page.evaluate('S.master.includes("habu")&&S.rp===30'));page.click('#continue')
    page.click('#settings');page.select_option('#pro','true');page.select_option('#skin','#70452f');page.select_option('#hat','#354b69');page.click('#apply');check('アバター新項目保存',page.evaluate('S.avatar.skin==="#70452f" && S.avatar.hat==="#354b69"'));page.click('#coop');check('PRO通信未実装を明示','オンライン対戦・接続はできません' in page.locator('#modalBody').inner_text());page.click('#close')
    check('全教材ID一意・選択肢妥当・出典設定',page.evaluate('new Set(entries.map(e=>e.id)).size===30&&entries.every(e=>e.correct>=0&&e.correct<e.choices.length&&sources[e.src])'))
    check('JavaScript実行エラーなし',not errors)
    b.close()
print('\n'.join('PASS '+x for x in checks));print(f'{len(checks)} checks passed')
