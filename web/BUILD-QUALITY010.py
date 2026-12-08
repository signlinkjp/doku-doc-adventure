from pathlib import Path
import csv,json
p=Path(__file__).parent
s=(p/'index.no009.html').read_text()
def rep(a,b):
 global s
 assert a in s, a[:120]
 s=s.replace(a,b,1)
rows=list(csv.DictReader((p/'english010.tsv').open(),delimiter='\t'))
assert len(rows)==39 and len({r['id'] for r in rows})==39
extra={
'安全を確保し、監視員や救急機関に連絡する':'Ensure safety and contact lifeguards or emergency services',
'製品情報を確認し、中毒相談・救急機関の指示を受ける':'Identify the product and follow poison information or emergency service instructions',
'摂取・接触を中止し、速やかに医療へ相談する':'Stop ingestion or contact and promptly seek medical advice',
'生物の観察を続ける':'Continue observing the organism','負傷者を一人にして探索する':'Leave the injured person alone and continue exploring',
'事故状況を確認せず片付ける':'Clean up without checking what happened','本人を一人にして様子を見る':'Leave the person alone and wait',
'同じ食事・観察を続ける':'Continue the same meal or observation','体調の変化を放置する':'Ignore changes in health',
'二次事故を防ぎ、専門家に引き継ぐ。生物ごとの処置は現地の医療指示に従う。':'Prevent further incidents and hand over to professionals. Follow local medical instructions for organism-specific care.',
'製品や接触経路で対応が異なる。自己判断の処置を避け、専門家へ情報を伝える。':'Responses differ by product and exposure route. Avoid improvised treatment and provide information to professionals.',
'自然物でも安全とは限らない。症状が軽くても疑わしい場合は専門家に相談する。':'Natural substances are not necessarily safe. If poisoning is suspected, consult a professional even if symptoms seem mild.',
'安全を確保し、動きを抑えて現地の救急医療に連絡する':'Ensure safety, limit movement and contact local emergency medical services',
'安全な救助を要請し、現地の救急機関の指示を受ける':'Request safe rescue and follow local emergency service instructions',
'接触を中止し、安全を確保して医療・救急機関に相談する':'Stop contact, ensure safety and consult medical or emergency services',
'負傷者に走って移動してもらう':'Ask the injured person to run','ヘビを捕まえるため追いかける':'Chase the snake to capture it','生物を探すため潜り直す':'Dive again to search for the organism','負傷者を残して遊泳を続ける':'Leave the injured person and continue swimming','原因の生物を素手で探す':'Search for the organism with bare hands','症状を放置して探索を続ける':'Ignore symptoms and continue exploring',
'二次事故を防ぎ、現地の専門家に引き継ぐ。個別の応急処置は地域の医療指示に従う。':'Prevent further incidents and hand over to local professionals. Follow regional medical instructions for specific first aid.',
'海辺の探索中に危険生物と接触しました。安全を確保して救助を求めましょう。':'You encountered a hazardous organism while exploring the coast. Ensure safety and request rescue.',
'ヒント：安全の確保と専門家への早期連絡を優先。':'Hint: Prioritize safety and early contact with professionals.',
'描画品質':'Graphics quality','自動・標準':'Automatic / standard','軽量':'Low power','高品質':'High quality','描画負荷の調整。実機の性能は未確認です。':'Adjust rendering workload. Device performance is not yet verified.',
'教材の翻訳は原稿段階です。':'Lesson translations are drafts.'}
js='\n/* No.010 English lesson drafts, unchanged answer order. */\nconst english010='+json.dumps(rows,ensure_ascii=False)+';\nfor(const r of english010){const e=entries.find(e=>e.id===r.id);if(!e)throw Error("Missing translation ID: "+r.id);EN[e.info]=r.info+(e.scientific?" Scientific name / taxon: "+e.scientific:"");EN[e.scene]=r.scene;EN[lesson8Hints[r.id]]=r.hint;}\nObject.assign(EN,'+json.dumps(extra,ensure_ascii=False)+');\n'
rep('const locale=()=>',js+'const locale=()=>')
rep('English draft · New lessons may use Japanese · Not medically reviewed.','English lesson drafts: 69/69 · Not medically reviewed.')
rep('English: first 30 lessons translated; other lessons use Japanese draft details','English: all 69 lesson drafts')
rep('Other languages: main UI only; details use English or Japanese fallback.','Other languages: main UI only; details use English fallback (some interface text may remain Japanese).')
# add saved quality and settings selection
rep("locale:'ja',zone:'forest'","locale:'ja',quality:'auto',zone:'forest'")
rep('let storageOK=true;',"if(!['auto','low','high'].includes(S.quality))S.quality='auto';let storageOK=true;")
rep('<p class="muted">課金機能なし。PRO体験では上級を選べます。保存：','<label class="formrow">描画品質<select id="quality">${[[\'auto\',\'自動・標準\'],[\'low\',\'軽量\'],[\'high\',\'高品質\']].map(([v,n])=>`<option value="${v}" ${S.quality===v?\'selected\':\'\'}>${n}</option>`).join(\'\')}</select></label><p class="muted">描画負荷の調整。実機の性能は未確認です。</p><p class="muted">課金機能なし。PRO体験では上級を選べます。保存：')
rep("S.pro=p;S.difficulty=d;","S.pro=p;S.difficulty=d;S.quality=$('quality').value;")
# avoid drawing hidden 2D world each frame; preserve minimap by splitting it out, retain manual draw() semantics
rep('function draw(){let Z=zones[S.zone];','function draw(){if(!window.is3DActive?.())draw2D();drawMap()}function draw2D(){let Z=zones[S.zone];')
rep('objs.forEach(o=>o.draw());mc.fillStyle=', 'objs.forEach(o=>o.draw());}function drawMap(){let Z=zones[S.zone],[sx,sz]=Z.supply;mc.fillStyle=')
# throttle status/minimap work; force immediate state update on actions unchanged
rep('let lastSave=0,lastOceanZone=false;','let lastSave=0,lastOceanZone=false,lastHUD=-Infinity,last2D=-Infinity;')
rep('}draw();if(window.render3D)window.render3D(t);update();requestAnimationFrame(loop)', '}if(!window.is3DActive?.()&&t-last2D>=1000/30){draw2D();last2D=t}if(t-lastHUD>=100){drawMap();update();lastHUD=t}if(window.render3D)window.render3D(t);requestAnimationFrame(loop)')
# clip fully offscreen triangles before sorting and painting (no change to visible triangles)
rep('if(Math.abs(area)<.04)continue;triangles.push', 'if(Math.abs(area)<.04||pts.every(p=>p[0]<0)||pts.every(p=>p[0]>sw)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>sh))continue;triangles.push')
rep('if(soft&&t-prevRender<70)return;prevRender=t;let r=W.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1)',"const q=S.quality||'auto',interval=soft?(q==='low'?100:q==='high'?50:70):(q==='low'?1000/30:q==='high'?0:1000/45);if(t-prevRender<interval)return;prevRender=t;let r=W.getBoundingClientRect(),d=Math.min(q==='low'?1:q==='high'?2:1.5,devicePixelRatio||1)")
# independent access for tests and diagnostics; no actual FPS guarantee
rep('window.render3D=t=>{render(t);preview(t)};',"window.render3D=t=>{render(t);preview(t)};window.graphicsStatus=()=>({mode:S.quality,renderer:gl?'WebGL':'Canvas',width:canvas.width,height:canvas.height});")
# pointer/keyboard on visibility changes + save state
rep("window.addEventListener('pagehide',save);","window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{move.clear();if(document.hidden)save();else{last=performance.now();lastHUD=-Infinity;last2D=-Infinity;update()}});")
s=s.replace('v0.9.0','v0.10.0')
(p/'index.html').write_text(s)
