import csv,json,re
from pathlib import Path
p=Path(__file__).parent
s=(p/'index.no007.html').read_text()
rows=list(csv.DictReader((p/'lessons008.tsv').open(),delimiter='\t'))
assert len(rows)==30
# Keep old layouts and stable existing IDs. Reserve clear spots in existing regions.
code=r'''
/* No.008: original educational drafts; fictional positions, not distribution maps. */
Object.assign(sources,{
 marine8:['沖縄の海の危険生物（マリンレジャー振興協会）','https://amp.okinawa/marine-dangerous-species/'],
 plant8:['厚生労働省：有毒植物による食中毒','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html'],
 natural8:['厚生労働省：自然毒のリスクプロファイル','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/'],
 home8:['日本中毒情報センター：家庭内の化学製品','https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/chemical-products/'],
 transfer8:['日本中毒情報センター：容器への移し替え事故','https://www.j-poison-ic.jp/general-public/accidents/pet-bottles/']
});
const newLessons=ROWS;
const lesson8Models={},lesson8Hints={},lesson8Behavior={};
for(const [i,r] of newLessons.entries()){
 const marine=r.src==='marine8',home=r.src==='home8'||r.src==='transfer8';
 const food=['puffer','shellfood','ciguatera','potato','gourd'].includes(r.id);
 const correctText=marine?'安全を確保し、監視員や救急機関に連絡する':home?'製品情報を確認し、中毒相談・救急機関の指示を受ける':'摂取・接触を中止し、速やかに医療へ相談する';
 const distract=marine?['生物の観察を続ける','負傷者を一人にして探索する']:home?['事故状況を確認せず片付ける','本人を一人にして様子を見る']:['同じ食事・観察を続ける','体調の変化を放置する'];
 const correct=i%3,choices=[...distract];choices.splice(correct,0,correctText);
 const why=marine?'二次事故を防ぎ、専門家に引き継ぐ。生物ごとの処置は現地の医療指示に従う。':home?'製品や接触経路で対応が異なる。自己判断の処置を避け、専門家へ情報を伝える。':'自然物でも安全とは限らない。症状が軽くても疑わしい場合は専門家に相談する。';
 let best=null,score=-1;for(let x=.8;x<=11.2;x+=.4)for(let z=.8;z<=11.2;z+=.4){if(Land.hit(r.zone,x,z)||r.zone==='sea'&&Ocean.hit(x,z,0))continue;let d=Math.min(Math.hypot(x-5,z-5),Math.hypot(x-5.85,z-6.55),Math.hypot(x-zones[r.zone].supply[0],z-zones[r.zone].supply[1]),...entries.filter(e=>e.zone===r.zone).map(e=>Math.hypot(x-e.x,z-e.z)));if(d>score){score=d;best=[x,z]}}
 if(!best||score<.7)throw Error('No clear position '+r.id);
 const e={id:r.id,zone:r.zone,name:r.name,icon:r.icon,x:best[0],z:best[1],info:r.info,scene:r.scene.trim(),choices,correct,why,src:r.src};entries.push(e);
 lesson8Models[r.id]=r.model;lesson8Hints[r.id]=r.hint;
 lesson8Behavior[r.id]=marine?(['onioko','smallstone'].includes(r.id)?'bottom-rest':r.id==='worm'?'creep':'fixed'):'fixed';
}
'''.replace('ROWS',json.dumps(rows,ensure_ascii=False))
s=s.replace('const initial=()=>',code+'\nconst initial=()=>',1)
s=s.replace('v0.7.0','v0.8.0')
# keep explicit fallback rather than fabricate translations; name translation only for new set
s=s.replace('const locale=()=>', 'for(const r of newLessons) EN[r.name]=r.en;\nconst locale=()=>',1)
s=s.replace('English: draft full lesson translation','English: first 30 lessons translated; new 30 use Japanese draft details')
s=s.replace('English draft · Educational content is not medically reviewed.','English draft · New lessons may use Japanese · Not medically reviewed.')
s=s.replace('function docHint(e){return ', 'function docHint(e){if(lesson8Hints[e.id])return lesson8Hints[e.id];return ',1)
s=s.replace("$('hintText').textContent='ヒント：安全の確保と専門家への早期連絡を優先。';", "$('hintText').textContent=lesson8Hints[e.id]||'ヒント：安全の確保と専門家への早期連絡を優先。';")
# enable self encounter for actual marine contact only, not food or household hazards
s=s.replace("let contactSeen=new Set();", "for(const r of newLessons.filter(r=>r.src==='marine8')) selfScenes[r.id]='海辺の探索中に危険生物と接触しました。安全を確保して救助を求めましょう。';let contactSeen=new Set();",1)
# new movement profiles: stationary animals, worm slight movement; old behavior remains.
s=s.replace("if(e.zone!==S.zone||!['🐍','🐟','🪼','🐙'].includes(e.icon)||e.id==='habu')continue;", "if(e.zone!==S.zone||e.id==='habu')continue;if(lesson8Behavior[e.id]){const [x,z]=anchors.get(e.id);if(lesson8Behavior[e.id]==='creep'&&Math.hypot(x-S.x,z-S.z)>2.3){const a=Ocean.status().clock*.25;const nx=x+Math.sin(a)*.12,nz=z+Math.cos(a)*.12;if(!Ocean.hit(nx,nz,0)){e.x=nx;e.z=nz}}continue;}if(!['🐍','🐟','🪼','🐙'].includes(e.icon))continue;")
s=s.replace("function detailed(e,t,x=e.x", "Object.assign(modelTypes,lesson8Models);\nfunction detailed(e,t,x=e.x",1)
# distinct simplified shapes for added categories
s=s.replace(" const dark='#25353b';", """ const dark='#25353b';
 if(type==='coral'||type==='algae'){let col=type==='algae'?'#587d51':'#c79f75';for(let i=0;i<7;i++){let a=i*2.4,h=type==='algae'?.10:.34+(i%3)*.12;L([Math.sin(a)*.12,.04,Math.cos(a)*.12],[Math.sin(a)*.37,h,Math.cos(a)*.37],.075,col);E(Math.sin(a)*.37,h,Math.cos(a)*.37,.18,.13,.18,col)}return}
 if(type==='worm'){for(let i=0;i<10;i++){let a=(i-5)*.085,b=Math.sin(i*.7+wave)*.08;E(a,.16,b,.13,.17,.19,'#a18169');for(let k of [-1,1])L([a,.15,b],[a,.22,b+k*.16],.025,'#d9bc98')}return}
 if(type==='puffer'){E(0,.31,0,.67,.58,.55,'#c2b899');E(.32,.35,0,.19,.17,.24,'#d1c5a9');for(let k of [-1,1])E(.23,.44,k*.19,.07,.08,.07,dark);Q(-.39,.31,0,.20,.23,.06,'#a3967d');return}
 if(type==='shell'){E(0,.17,0,.66,.28,.58,'#c7b195');for(let i=0;i<7;i++)L([0,.24,0],[Math.sin(i*.45)*.3,.12,Math.cos(i*.45)*.25],.03,'#8b796a');return}
 if(type==='food'){E(0,.17,0,.65,.32,.43,e.id==='gourd'?'#71905f':e.id==='soap'?'#b3ced0':'#b09a72');return}
""",1)
# museum display cap and page control for full collection; old grid still has every entry.
s=s.replace('function museum(){open(', 'let exhibitPage=0;function museumEntries(){return entries.filter(e=>S.master.includes(e.id)).slice(exhibitPage*16,exhibitPage*16+16)}\nfunction museum(){open(',1)
s=s.replace("${btn('enterMuseum','3D展示室へ入る','primary')}`);$('enterMuseum').onclick=()=>{S.zone='museum';", "<label>展示ページ <select id=\"exhibitPage\">${Array.from({length:Math.max(1,Math.ceil(S.master.length/16))},(_,i)=>`<option value=\"${i}\" ${i===exhibitPage?'selected':''}>${i+1}</option>`).join('')}</select></label>${btn('enterMuseum','3D展示室へ入る','primary')}`);$('enterMuseum').onclick=()=>{exhibitPage=Number($('exhibitPage').value);S.zone='museum';",1)
s=s.replace("if(S.zone==='museum')entries.filter(e=>S.master.includes(e.id)).forEach", "if(S.zone==='museum')museumEntries().forEach",1)
s=s.replace("of entries.filter(e=>S.master.includes(e.id)).entries()", "of museumEntries().entries()",1)
# fix representation of generic food hazard models in labels and explicit draft disclosure
s=s.replace('模式的な3Dモデル・ドラッグで回転（実物の識別には使えません）','模式的な3Dモデル・ドラッグで回転（実物の識別には使えません）')
(p/'index.html').write_text(s)
